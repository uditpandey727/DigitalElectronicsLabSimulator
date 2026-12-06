(function (global) {
  'use strict';

  function standardPowerNets(chips, vccMap, gndMap) {
    var nets = [];
    chips.forEach(function (ch) {
      var vPin = (vccMap && vccMap[ch.ref]) || 14;
      var gPin = (gndMap && gndMap[ch.ref]) || 7;
      nets.push({
        id: 'vcc-' + ch.ref,
        name: 'VCC (' + ch.ref + ' ' + ch.ic + ')',
        colorType: 'vcc',
        fromText: '+5V Rail',
        toText: ch.ref + '.' + vPin + ' (VCC)',
        pins: [{ ref: ch.ref, pin: vPin }]
      });
      nets.push({
        id: 'gnd-' + ch.ref,
        name: 'GND (' + ch.ref + ' ' + ch.ic + ')',
        colorType: 'gnd',
        fromText: 'GND Rail',
        toText: ch.ref + '.' + gPin + ' (GND)',
        pins: [{ ref: ch.ref, pin: gPin }]
      });
    });
    return nets;
  }

  function getICMapVariants(expId, state, helpers) {
    var Engine = global.DELabEngine;

    /* =======================================================
       EXP 1: Basic Logic Gates (One chip at a time)
       ======================================================= */
    if (expId === 1) {
      var ics = ['7408', '7432', '7404', '7400', '7402', '7486'];
      var gateMap = { '7408': 'AND', '7432': 'OR', '7404': 'NOT', '7400': 'NAND', '7402': 'NOR', '7486': 'XOR' };
      return ics.map(function (code) {
        var gType = gateMap[code];
        var isNot = code === '7404';
        var isNor = code === '7402';
        var pinA = isNor ? 2 : 1;
        var pinB = isNor ? 3 : 2;
        var pinY = isNot ? 2 : isNor ? 1 : 3;

        var switches = [{ id: 'A', label: 'A' }];
        if (!isNot) switches.push({ id: 'B', label: 'B' });

        var nets = standardPowerNets([{ ref: 'U1', ic: code }]);
        nets.push({
          id: 'in-A',
          name: 'Input A',
          colorType: 'input',
          switchId: 'A',
          signalKey: 'A',
          fromText: 'Switch A',
          toText: 'U1.' + pinA + ' (1A)',
          pins: [{ ref: 'U1', pin: pinA }]
        });
        if (!isNot) {
          nets.push({
            id: 'in-B',
            name: 'Input B',
            colorType: 'input',
            switchId: 'B',
            signalKey: 'B',
            fromText: 'Switch B',
            toText: 'U1.' + pinB + ' (1B)',
            pins: [{ ref: 'U1', pin: pinB }]
          });
        }
        nets.push({
          id: 'out-Y',
          name: 'Output Y (' + gType + ')',
          colorType: 'output',
          ledId: 'Y',
          signalKey: 'Y',
          fromText: 'U1.' + pinY + ' (1Y)',
          toText: 'LED Y (via 330Ω → GND)',
          fromPin: { ref: 'U1', pin: pinY }
        });

        return {
          key: 'ic-' + code,
          label: 'IC ' + code + ' (' + gType + ')',
          title: 'Exp 1 — IC ' + code + ' (' + gType + ')',
          chips: [{ ref: 'U1', ic: code }],
          switches: switches,
          leds: [{ id: 'Y', label: 'Y' }],
          nets: nets,
          checkPrefix: 'exp1:' + code,
          onToggleInput: function (swId) {
            state.circuitInputs[swId] = state.circuitInputs[swId] ? 0 : 1;
          },
          evaluateSignals: function () {
            var a = state.circuitInputs.A ? 1 : 0;
            var b = state.circuitInputs.B ? 1 : 0;
            return {
              A: a,
              B: b,
              Y: Engine.evaluateGate(gType, a, b)
            };
          }
        };
      });
    }

    /* =======================================================
       EXP 2: NAND-Only (U1 = 7400)
       ======================================================= */
    if (expId === 2) {
      return [
        {
          key: 'NOT',
          label: 'NOT via 7400',
          title: 'Exp 2 — NOT from NAND (U1 = 7400)',
          chips: [{ ref: 'U1', ic: '7400' }],
          switches: [{ id: 'A', label: 'A' }],
          leds: [{ id: 'Y', label: 'Y' }],
          nets: standardPowerNets([{ ref: 'U1', ic: '7400' }]).concat([
            {
              id: 'in-A', name: 'Input A (tied)', colorType: 'input', switchId: 'A', signalKey: 'A',
              fromText: 'Switch A', toText: 'U1.1, U1.2 (tied)',
              pins: [{ ref: 'U1', pin: 1 }, { ref: 'U1', pin: 2 }]
            },
            {
              id: 'out-Y', name: 'Output Y = A̅', colorType: 'output', ledId: 'Y', signalKey: 'Y',
              fromText: 'U1.3 (1Y)', toText: 'LED Y (via 330Ω → GND)',
              fromPin: { ref: 'U1', pin: 3 }
            }
          ]),
          checkPrefix: 'exp2:not',
          onToggleInput: function (swId) { state.circuitInputs[swId] = state.circuitInputs[swId] ? 0 : 1; },
          evaluateSignals: function () {
            var a = state.circuitInputs.A ? 1 : 0;
            return { A: a, Y: a ? 0 : 1 };
          }
        },
        {
          key: 'AND',
          label: 'AND via 7400',
          title: 'Exp 2 — AND from NAND (U1 = 7400)',
          chips: [{ ref: 'U1', ic: '7400' }],
          switches: [{ id: 'A', label: 'A' }, { id: 'B', label: 'B' }],
          leds: [{ id: 'Y', label: 'Y' }],
          nets: standardPowerNets([{ ref: 'U1', ic: '7400' }]).concat([
            {
              id: 'in-A', name: 'Input A', colorType: 'input', switchId: 'A', signalKey: 'A',
              fromText: 'Switch A', toText: 'U1.1', pins: [{ ref: 'U1', pin: 1 }]
            },
            {
              id: 'in-B', name: 'Input B', colorType: 'input', switchId: 'B', signalKey: 'B',
              fromText: 'Switch B', toText: 'U1.2', pins: [{ ref: 'U1', pin: 2 }]
            },
            {
              id: 'n-mid', name: "(A·B)' (U1.3 → U1.4,5)", colorType: 'inter', signalKey: 'mid',
              fromText: 'U1.3 (1Y)', toText: 'U1.4, U1.5 (tied)',
              fromPin: { ref: 'U1', pin: 3 }, toPins: [{ ref: 'U1', pin: 4 }, { ref: 'U1', pin: 5 }]
            },
            {
              id: 'out-Y', name: 'Output Y = A·B', colorType: 'output', ledId: 'Y', signalKey: 'Y',
              fromText: 'U1.6 (2Y)', toText: 'LED Y (via 330Ω → GND)',
              fromPin: { ref: 'U1', pin: 6 }
            }
          ]),
          checkPrefix: 'exp2:and',
          onToggleInput: function (swId) { state.circuitInputs[swId] = state.circuitInputs[swId] ? 0 : 1; },
          evaluateSignals: function () {
            var a = state.circuitInputs.A ? 1 : 0;
            var b = state.circuitInputs.B ? 1 : 0;
            var mid = (a & b) ? 0 : 1;
            return { A: a, B: b, mid: mid, Y: mid ? 0 : 1 };
          }
        },
        {
          key: 'OR',
          label: 'OR via 7400',
          title: 'Exp 2 — OR from NAND (U1 = 7400)',
          chips: [{ ref: 'U1', ic: '7400' }],
          switches: [{ id: 'A', label: 'A' }, { id: 'B', label: 'B' }],
          leds: [{ id: 'Y', label: 'Y' }],
          nets: standardPowerNets([{ ref: 'U1', ic: '7400' }]).concat([
            {
              id: 'in-A', name: 'Input A (tied)', colorType: 'input', switchId: 'A', signalKey: 'A',
              fromText: 'Switch A', toText: 'U1.1, U1.2', pins: [{ ref: 'U1', pin: 1 }, { ref: 'U1', pin: 2 }]
            },
            {
              id: 'in-B', name: 'Input B (tied)', colorType: 'input', switchId: 'B', signalKey: 'B',
              fromText: 'Switch B', toText: 'U1.4, U1.5', pins: [{ ref: 'U1', pin: 4 }, { ref: 'U1', pin: 5 }]
            },
            {
              id: 'n-notA', name: "A̅ (U1.3 → U1.9)", colorType: 'inter', signalKey: 'notA',
              fromText: 'U1.3 (1Y)', toText: 'U1.9 (3A)',
              fromPin: { ref: 'U1', pin: 3 }, toPins: [{ ref: 'U1', pin: 9 }]
            },
            {
              id: 'n-notB', name: "B̅ (U1.6 → U1.10)", colorType: 'inter', signalKey: 'notB',
              fromText: 'U1.6 (2Y)', toText: 'U1.10 (3B)',
              fromPin: { ref: 'U1', pin: 6 }, toPins: [{ ref: 'U1', pin: 10 }]
            },
            {
              id: 'out-Y', name: 'Output Y = A + B', colorType: 'output', ledId: 'Y', signalKey: 'Y',
              fromText: 'U1.8 (3Y)', toText: 'LED Y (via 330Ω → GND)',
              fromPin: { ref: 'U1', pin: 8 }
            }
          ]),
          checkPrefix: 'exp2:or',
          onToggleInput: function (swId) { state.circuitInputs[swId] = state.circuitInputs[swId] ? 0 : 1; },
          evaluateSignals: function () {
            var a = state.circuitInputs.A ? 1 : 0;
            var b = state.circuitInputs.B ? 1 : 0;
            var notA = a ? 0 : 1;
            var notB = b ? 0 : 1;
            return { A: a, B: b, notA: notA, notB: notB, Y: (notA & notB) ? 0 : 1 };
          }
        }
      ];
    }

    /* =======================================================
       EXP 3: NOR-Only (U1 = 7402)
       ======================================================= */
    if (expId === 3) {
      return [
        {
          key: 'NOT',
          label: 'NOT via 7402',
          title: 'Exp 3 — NOT from NOR (U1 = 7402)',
          chips: [{ ref: 'U1', ic: '7402' }],
          switches: [{ id: 'A', label: 'A' }],
          leds: [{ id: 'Y', label: 'Y' }],
          nets: standardPowerNets([{ ref: 'U1', ic: '7402' }]).concat([
            {
              id: 'in-A', name: 'Input A (tied)', colorType: 'input', switchId: 'A', signalKey: 'A',
              fromText: 'Switch A', toText: 'U1.2, U1.3 (tied)',
              pins: [{ ref: 'U1', pin: 2 }, { ref: 'U1', pin: 3 }]
            },
            {
              id: 'out-Y', name: 'Output Y = A̅', colorType: 'output', ledId: 'Y', signalKey: 'Y',
              fromText: 'U1.1 (1Y)', toText: 'LED Y (via 330Ω → GND)',
              fromPin: { ref: 'U1', pin: 1 }
            }
          ]),
          checkPrefix: 'exp3:not',
          onToggleInput: function (swId) { state.circuitInputs[swId] = state.circuitInputs[swId] ? 0 : 1; },
          evaluateSignals: function () {
            var a = state.circuitInputs.A ? 1 : 0;
            return { A: a, Y: a ? 0 : 1 };
          }
        },
        {
          key: 'OR',
          label: 'OR via 7402',
          title: 'Exp 3 — OR from NOR (U1 = 7402)',
          chips: [{ ref: 'U1', ic: '7402' }],
          switches: [{ id: 'A', label: 'A' }, { id: 'B', label: 'B' }],
          leds: [{ id: 'Y', label: 'Y' }],
          nets: standardPowerNets([{ ref: 'U1', ic: '7402' }]).concat([
            {
              id: 'in-A', name: 'Input A', colorType: 'input', switchId: 'A', signalKey: 'A',
              fromText: 'Switch A', toText: 'U1.2', pins: [{ ref: 'U1', pin: 2 }]
            },
            {
              id: 'in-B', name: 'Input B', colorType: 'input', switchId: 'B', signalKey: 'B',
              fromText: 'Switch B', toText: 'U1.3', pins: [{ ref: 'U1', pin: 3 }]
            },
            {
              id: 'n-mid', name: "(A+B)' (U1.1 → U1.5,6)", colorType: 'inter', signalKey: 'mid',
              fromText: 'U1.1 (1Y)', toText: 'U1.5, U1.6 (tied)',
              fromPin: { ref: 'U1', pin: 1 }, toPins: [{ ref: 'U1', pin: 5 }, { ref: 'U1', pin: 6 }]
            },
            {
              id: 'out-Y', name: 'Output Y = A + B', colorType: 'output', ledId: 'Y', signalKey: 'Y',
              fromText: 'U1.4 (2Y)', toText: 'LED Y (via 330Ω → GND)',
              fromPin: { ref: 'U1', pin: 4 }
            }
          ]),
          checkPrefix: 'exp3:or',
          onToggleInput: function (swId) { state.circuitInputs[swId] = state.circuitInputs[swId] ? 0 : 1; },
          evaluateSignals: function () {
            var a = state.circuitInputs.A ? 1 : 0;
            var b = state.circuitInputs.B ? 1 : 0;
            var mid = (a | b) ? 0 : 1;
            return { A: a, B: b, mid: mid, Y: mid ? 0 : 1 };
          }
        },
        {
          key: 'AND',
          label: 'AND via 7402',
          title: 'Exp 3 — AND from NOR (U1 = 7402)',
          chips: [{ ref: 'U1', ic: '7402' }],
          switches: [{ id: 'A', label: 'A' }, { id: 'B', label: 'B' }],
          leds: [{ id: 'Y', label: 'Y' }],
          nets: standardPowerNets([{ ref: 'U1', ic: '7402' }]).concat([
            {
              id: 'in-A', name: 'Input A (tied)', colorType: 'input', switchId: 'A', signalKey: 'A',
              fromText: 'Switch A', toText: 'U1.2, U1.3', pins: [{ ref: 'U1', pin: 2 }, { ref: 'U1', pin: 3 }]
            },
            {
              id: 'in-B', name: 'Input B (tied)', colorType: 'input', switchId: 'B', signalKey: 'B',
              fromText: 'Switch B', toText: 'U1.5, U1.6', pins: [{ ref: 'U1', pin: 5 }, { ref: 'U1', pin: 6 }]
            },
            {
              id: 'n-notA', name: "A̅ (U1.1 → U1.8)", colorType: 'inter', signalKey: 'notA',
              fromText: 'U1.1 (1Y)', toText: 'U1.8 (3A)',
              fromPin: { ref: 'U1', pin: 1 }, toPins: [{ ref: 'U1', pin: 8 }]
            },
            {
              id: 'n-notB', name: "B̅ (U1.4 → U1.9)", colorType: 'inter', signalKey: 'notB',
              fromText: 'U1.4 (2Y)', toText: 'U1.9 (3B)',
              fromPin: { ref: 'U1', pin: 4 }, toPins: [{ ref: 'U1', pin: 9 }]
            },
            {
              id: 'out-Y', name: 'Output Y = A · B', colorType: 'output', ledId: 'Y', signalKey: 'Y',
              fromText: 'U1.10 (3Y)', toText: 'LED Y (via 330Ω → GND)',
              fromPin: { ref: 'U1', pin: 10 }
            }
          ]),
          checkPrefix: 'exp3:and',
          onToggleInput: function (swId) { state.circuitInputs[swId] = state.circuitInputs[swId] ? 0 : 1; },
          evaluateSignals: function () {
            var a = state.circuitInputs.A ? 1 : 0;
            var b = state.circuitInputs.B ? 1 : 0;
            var notA = a ? 0 : 1;
            var notB = b ? 0 : 1;
            return { A: a, B: b, notA: notA, notB: notB, Y: (notA | notB) ? 0 : 1 };
          }
        }
      ];
    }

    /* =======================================================
       EXP 4: Half Adder & Full Adder
       ======================================================= */
    if (expId === 4) {
      var haChips = [{ ref: 'U1', ic: '7486' }, { ref: 'U2', ic: '7408' }];
      var faChips = [{ ref: 'U1', ic: '7486' }, { ref: 'U2', ic: '7408' }, { ref: 'U3', ic: '7432' }];
      return [
        {
          key: 'half-adder',
          label: 'Half Adder (U1=7486, U2=7408)',
          title: 'Exp 4 — Half Adder IC Map',
          chips: haChips,
          switches: [{ id: 'A', label: 'A' }, { id: 'B', label: 'B' }],
          leds: [{ id: 'Sum', label: 'Sum' }, { id: 'Carry', label: 'Carry' }],
          nets: standardPowerNets(haChips).concat([
            {
              id: 'in-A', name: 'Input A', colorType: 'input', switchId: 'A', signalKey: 'A',
              fromText: 'Switch A', toText: 'U1.1, U2.1',
              pins: [{ ref: 'U1', pin: 1 }, { ref: 'U2', pin: 1 }]
            },
            {
              id: 'in-B', name: 'Input B', colorType: 'input', switchId: 'B', signalKey: 'B',
              fromText: 'Switch B', toText: 'U1.2, U2.2',
              pins: [{ ref: 'U1', pin: 2 }, { ref: 'U2', pin: 2 }]
            },
            {
              id: 'out-Sum', name: 'Sum (A ⊕ B)', colorType: 'output', ledId: 'Sum', signalKey: 'Sum',
              fromText: 'U1.3', toText: 'LED Sum (via 330Ω → GND)',
              fromPin: { ref: 'U1', pin: 3 }
            },
            {
              id: 'out-Carry', name: 'Carry (A · B)', colorType: 'output', ledId: 'Carry', signalKey: 'Carry',
              fromText: 'U2.3', toText: 'LED Carry (via 330Ω → GND)',
              fromPin: { ref: 'U2', pin: 3 }
            }
          ]),
          checkPrefix: 'exp4:ha',
          onToggleInput: function (swId) { state.circuitInputs[swId] = state.circuitInputs[swId] ? 0 : 1; },
          evaluateSignals: function () {
            var a = state.circuitInputs.A ? 1 : 0;
            var b = state.circuitInputs.B ? 1 : 0;
            return { A: a, B: b, Sum: a ^ b, Carry: a & b };
          }
        },
        {
          key: 'full-adder',
          label: 'Full Adder (U1=7486, U2=7408, U3=7432)',
          title: 'Exp 4 — Full Adder IC Map',
          chips: faChips,
          switches: [{ id: 'A', label: 'A' }, { id: 'B', label: 'B' }, { id: 'Cin', label: 'Cin' }],
          leds: [{ id: 'Sum', label: 'Sum' }, { id: 'Cout', label: 'Cout' }],
          nets: standardPowerNets(faChips).concat([
            {
              id: 'in-A', name: 'Input A', colorType: 'input', switchId: 'A', signalKey: 'A',
              fromText: 'Switch A', toText: 'U1.1, U2.1',
              pins: [{ ref: 'U1', pin: 1 }, { ref: 'U2', pin: 1 }]
            },
            {
              id: 'in-B', name: 'Input B', colorType: 'input', switchId: 'B', signalKey: 'B',
              fromText: 'Switch B', toText: 'U1.2, U2.2',
              pins: [{ ref: 'U1', pin: 2 }, { ref: 'U2', pin: 2 }]
            },
            {
              id: 'in-Cin', name: 'Input Cin', colorType: 'input', switchId: 'Cin', signalKey: 'Cin',
              fromText: 'Switch Cin', toText: 'U1.5, U2.5',
              pins: [{ ref: 'U1', pin: 5 }, { ref: 'U2', pin: 5 }]
            },
            {
              id: 'n-axb', name: 'A ⊕ B (U1.3 → U1.4, U2.4)', colorType: 'inter', signalKey: 'axb',
              fromText: 'U1.3', toText: 'U1.4, U2.4',
              fromPin: { ref: 'U1', pin: 3 }, toPins: [{ ref: 'U1', pin: 4 }, { ref: 'U2', pin: 4 }]
            },
            {
              id: 'n-ab', name: 'A·B (U2.3 → U3.1)', colorType: 'inter', signalKey: 'ab',
              fromText: 'U2.3', toText: 'U3.1',
              fromPin: { ref: 'U2', pin: 3 }, toPins: [{ ref: 'U3', pin: 1 }]
            },
            {
              id: 'n-caxb', name: 'Cin·(A⊕B) (U2.6 → U3.2)', colorType: 'inter', signalKey: 'caxb',
              fromText: 'U2.6', toText: 'U3.2',
              fromPin: { ref: 'U2', pin: 6 }, toPins: [{ ref: 'U3', pin: 2 }]
            },
            {
              id: 'out-Sum', name: 'Sum (A ⊕ B ⊕ Cin)', colorType: 'output', ledId: 'Sum', signalKey: 'Sum',
              fromText: 'U1.6', toText: 'LED Sum (via 330Ω → GND)',
              fromPin: { ref: 'U1', pin: 6 }
            },
            {
              id: 'out-Cout', name: 'Cout (A·B + Cin·(A⊕B))', colorType: 'output', ledId: 'Cout', signalKey: 'Cout',
              fromText: 'U3.3', toText: 'LED Cout (via 330Ω → GND)',
              fromPin: { ref: 'U3', pin: 3 }
            }
          ]),
          checkPrefix: 'exp4:fa',
          onToggleInput: function (swId) { state.circuitInputs[swId] = state.circuitInputs[swId] ? 0 : 1; },
          evaluateSignals: function () {
            var a = state.circuitInputs.A ? 1 : 0;
            var b = state.circuitInputs.B ? 1 : 0;
            var cin = state.circuitInputs.Cin ? 1 : 0;
            var axb = a ^ b;
            var ab = a & b;
            var caxb = cin & axb;
            return {
              A: a, B: b, Cin: cin, axb: axb, ab: ab, caxb: caxb,
              Sum: axb ^ cin, Cout: (ab | caxb) ? 1 : 0
            };
          }
        }
      ];
    }

    /* =======================================================
       EXP 5: Half Subtractor & Full Subtractor
       ======================================================= */
    if (expId === 5) {
      var hsChips = [{ ref: 'U1', ic: '7486' }, { ref: 'U2', ic: '7404' }, { ref: 'U3', ic: '7408' }];
      var fsChips = [{ ref: 'U1', ic: '7486' }, { ref: 'U2', ic: '7404' }, { ref: 'U3', ic: '7408' }, { ref: 'U4', ic: '7432' }];
      return [
        {
          key: 'half-subtractor',
          label: 'Half Subtractor (U1=7486, U2=7404, U3=7408)',
          title: 'Exp 5 — Half Subtractor IC Map',
          chips: hsChips,
          switches: [{ id: 'A', label: 'A' }, { id: 'B', label: 'B' }],
          leds: [{ id: 'Difference', label: 'Diff' }, { id: 'Borrow', label: 'Borrow' }],
          nets: standardPowerNets(hsChips).concat([
            {
              id: 'in-A', name: 'Input A', colorType: 'input', switchId: 'A', signalKey: 'A',
              fromText: 'Switch A', toText: 'U1.1, U2.1',
              pins: [{ ref: 'U1', pin: 1 }, { ref: 'U2', pin: 1 }]
            },
            {
              id: 'in-B', name: 'Input B', colorType: 'input', switchId: 'B', signalKey: 'B',
              fromText: 'Switch B', toText: 'U1.2, U3.2',
              pins: [{ ref: 'U1', pin: 2 }, { ref: 'U3', pin: 2 }]
            },
            {
              id: 'n-notA', name: "A' (U2.2 → U3.1)", colorType: 'inter', signalKey: 'notA',
              fromText: 'U2.2', toText: 'U3.1',
              fromPin: { ref: 'U2', pin: 2 }, toPins: [{ ref: 'U3', pin: 1 }]
            },
            {
              id: 'out-Diff', name: 'Difference (A ⊕ B)', colorType: 'output', ledId: 'Difference', signalKey: 'Difference',
              fromText: 'U1.3', toText: 'LED Difference (via 330Ω → GND)',
              fromPin: { ref: 'U1', pin: 3 }
            },
            {
              id: 'out-Borrow', name: "Borrow (A' · B)", colorType: 'output', ledId: 'Borrow', signalKey: 'Borrow',
              fromText: 'U3.3', toText: 'LED Borrow (via 330Ω → GND)',
              fromPin: { ref: 'U3', pin: 3 }
            }
          ]),
          checkPrefix: 'exp5:hs',
          onToggleInput: function (swId) { state.circuitInputs[swId] = state.circuitInputs[swId] ? 0 : 1; },
          evaluateSignals: function () {
            var a = state.circuitInputs.A ? 1 : 0;
            var b = state.circuitInputs.B ? 1 : 0;
            var notA = a ? 0 : 1;
            return { A: a, B: b, notA: notA, Difference: a ^ b, Borrow: notA & b };
          }
        },
        {
          key: 'full-subtractor',
          label: 'Full Subtractor (U1=7486, U2=7404, U3=7408, U4=7432)',
          title: 'Exp 5 — Full Subtractor IC Map',
          chips: fsChips,
          switches: [{ id: 'A', label: 'A' }, { id: 'B', label: 'B' }, { id: 'Bin', label: 'Bin' }],
          leds: [{ id: 'Difference', label: 'Diff' }, { id: 'Borrow', label: 'Borrow' }],
          nets: standardPowerNets(fsChips).concat([
            {
              id: 'in-A', name: 'Input A', colorType: 'input', switchId: 'A', signalKey: 'A',
              fromText: 'Switch A', toText: 'U1.1, U2.1',
              pins: [{ ref: 'U1', pin: 1 }, { ref: 'U2', pin: 1 }]
            },
            {
              id: 'in-B', name: 'Input B', colorType: 'input', switchId: 'B', signalKey: 'B',
              fromText: 'Switch B', toText: 'U1.2, U3.2',
              pins: [{ ref: 'U1', pin: 2 }, { ref: 'U3', pin: 2 }]
            },
            {
              id: 'in-Bin', name: 'Input Bin', colorType: 'input', switchId: 'Bin', signalKey: 'Bin',
              fromText: 'Switch Bin', toText: 'U1.5, U3.5',
              pins: [{ ref: 'U1', pin: 5 }, { ref: 'U3', pin: 5 }]
            },
            {
              id: 'n-axb', name: 'A ⊕ B (U1.3 → U1.4, U2.3)', colorType: 'inter', signalKey: 'axb',
              fromText: 'U1.3', toText: 'U1.4, U2.3',
              fromPin: { ref: 'U1', pin: 3 }, toPins: [{ ref: 'U1', pin: 4 }, { ref: 'U2', pin: 3 }]
            },
            {
              id: 'n-notA', name: "A' (U2.2 → U3.1)", colorType: 'inter', signalKey: 'notA',
              fromText: 'U2.2', toText: 'U3.1',
              fromPin: { ref: 'U2', pin: 2 }, toPins: [{ ref: 'U3', pin: 1 }]
            },
            {
              id: 'n-notAxb', name: "(A ⊕ B)' (U2.4 → U3.4)", colorType: 'inter', signalKey: 'notAxb',
              fromText: 'U2.4', toText: 'U3.4',
              fromPin: { ref: 'U2', pin: 4 }, toPins: [{ ref: 'U3', pin: 4 }]
            },
            {
              id: 'n-b1', name: "A'·B (U3.3 → U4.1)", colorType: 'inter', signalKey: 'b1',
              fromText: 'U3.3', toText: 'U4.1',
              fromPin: { ref: 'U3', pin: 3 }, toPins: [{ ref: 'U4', pin: 1 }]
            },
            {
              id: 'n-b2', name: "(A⊕B)'·Bin (U3.6 → U4.2)", colorType: 'inter', signalKey: 'b2',
              fromText: 'U3.6', toText: 'U4.2',
              fromPin: { ref: 'U3', pin: 6 }, toPins: [{ ref: 'U4', pin: 2 }]
            },
            {
              id: 'out-Diff', name: 'Difference (A ⊕ B ⊕ Bin)', colorType: 'output', ledId: 'Difference', signalKey: 'Difference',
              fromText: 'U1.6', toText: 'LED Difference (via 330Ω → GND)',
              fromPin: { ref: 'U1', pin: 6 }
            },
            {
              id: 'out-Borrow', name: "Borrow (A'·B + (A⊕B)'·Bin)", colorType: 'output', ledId: 'Borrow', signalKey: 'Borrow',
              fromText: 'U4.3', toText: 'LED Borrow (via 330Ω → GND)',
              fromPin: { ref: 'U4', pin: 3 }
            }
          ]),
          checkPrefix: 'exp5:fs',
          onToggleInput: function (swId) { state.circuitInputs[swId] = state.circuitInputs[swId] ? 0 : 1; },
          evaluateSignals: function () {
            var a = state.circuitInputs.A ? 1 : 0;
            var b = state.circuitInputs.B ? 1 : 0;
            var bin = state.circuitInputs.Bin ? 1 : 0;
            var axb = a ^ b;
            var notA = a ? 0 : 1;
            var notAxb = axb ? 0 : 1;
            var b1 = notA & b;
            var b2 = notAxb & bin;
            return {
              A: a, B: b, Bin: bin, axb: axb, notA: notA, notAxb: notAxb, b1: b1, b2: b2,
              Difference: axb ^ bin, Borrow: (b1 | b2) ? 1 : 0
            };
          }
        }
      ];
    }

    /* =======================================================
       EXP 6: 4-Bit Parallel Adder (U1 = 7483)
       ======================================================= */
    if (expId === 6) {
      var chips6 = [{ ref: 'U1', ic: '7483' }];
      return [
        {
          key: '7483',
          label: 'IC 7483 (4-Bit Parallel Adder)',
          title: 'Exp 6 — 4-Bit Parallel Adder (U1 = 7483)',
          chips: chips6,
          switches: [
            { id: 'A4', label: 'A4' }, { id: 'A3', label: 'A3' }, { id: 'A2', label: 'A2' }, { id: 'A1', label: 'A1' },
            { id: 'B4', label: 'B4' }, { id: 'B3', label: 'B3' }, { id: 'B2', label: 'B2' }, { id: 'B1', label: 'B1' },
            { id: 'C0', label: 'C0' }
          ],
          leds: [
            { id: 'C4', label: 'C4' }, { id: 'S4', label: 'S4' }, { id: 'S3', label: 'S3' }, { id: 'S2', label: 'S2' }, { id: 'S1', label: 'S1' }
          ],
          nets: standardPowerNets(chips6, { U1: 5 }, { U1: 12 }).concat([
            { id: 'in-A1', name: 'A1', colorType: 'input', switchId: 'A1', signalKey: 'A1', fromText: 'Switch A1', toText: 'U1.10', pins: [{ ref: 'U1', pin: 10 }] },
            { id: 'in-A2', name: 'A2', colorType: 'input', switchId: 'A2', signalKey: 'A2', fromText: 'Switch A2', toText: 'U1.8', pins: [{ ref: 'U1', pin: 8 }] },
            { id: 'in-A3', name: 'A3', colorType: 'input', switchId: 'A3', signalKey: 'A3', fromText: 'Switch A3', toText: 'U1.3', pins: [{ ref: 'U1', pin: 3 }] },
            { id: 'in-A4', name: 'A4', colorType: 'input', switchId: 'A4', signalKey: 'A4', fromText: 'Switch A4', toText: 'U1.1', pins: [{ ref: 'U1', pin: 1 }] },
            { id: 'in-B1', name: 'B1', colorType: 'input', switchId: 'B1', signalKey: 'B1', fromText: 'Switch B1', toText: 'U1.11', pins: [{ ref: 'U1', pin: 11 }] },
            { id: 'in-B2', name: 'B2', colorType: 'input', switchId: 'B2', signalKey: 'B2', fromText: 'Switch B2', toText: 'U1.7', pins: [{ ref: 'U1', pin: 7 }] },
            { id: 'in-B3', name: 'B3', colorType: 'input', switchId: 'B3', signalKey: 'B3', fromText: 'Switch B3', toText: 'U1.4', pins: [{ ref: 'U1', pin: 4 }] },
            { id: 'in-B4', name: 'B4', colorType: 'input', switchId: 'B4', signalKey: 'B4', fromText: 'Switch B4', toText: 'U1.16', pins: [{ ref: 'U1', pin: 16 }] },
            { id: 'in-C0', name: 'C0 (default GND)', colorType: 'input', switchId: 'C0', signalKey: 'C0', fromText: 'Switch C0 (default GND)', toText: 'U1.13', pins: [{ ref: 'U1', pin: 13 }] },
            { id: 'out-S1', name: 'S1', colorType: 'output', ledId: 'S1', signalKey: 'S1', fromText: 'U1.9', toText: 'LED S1 (via 330Ω → GND)', fromPin: { ref: 'U1', pin: 9 } },
            { id: 'out-S2', name: 'S2', colorType: 'output', ledId: 'S2', signalKey: 'S2', fromText: 'U1.6', toText: 'LED S2 (via 330Ω → GND)', fromPin: { ref: 'U1', pin: 6 } },
            { id: 'out-S3', name: 'S3', colorType: 'output', ledId: 'S3', signalKey: 'S3', fromText: 'U1.2', toText: 'LED S3 (via 330Ω → GND)', fromPin: { ref: 'U1', pin: 2 } },
            { id: 'out-S4', name: 'S4', colorType: 'output', ledId: 'S4', signalKey: 'S4', fromText: 'U1.15', toText: 'LED S4 (via 330Ω → GND)', fromPin: { ref: 'U1', pin: 15 } },
            { id: 'out-C4', name: 'C4 (Carry Out)', colorType: 'output', ledId: 'C4', signalKey: 'C4', fromText: 'U1.14', toText: 'LED C4 (via 330Ω → GND)', fromPin: { ref: 'U1', pin: 14 } }
          ]),
          checkPrefix: 'exp6:7483',
          onToggleInput: function (swId) {
            if (swId === 'C0') state.adder4.C0 = state.adder4.C0 ? 0 : 1;
            else if (swId[0] === 'A') state.adder4.A ^= (1 << (Number(swId[1]) - 1));
            else if (swId[0] === 'B') state.adder4.B ^= (1 << (Number(swId[1]) - 1));
          },
          evaluateSignals: function () {
            var r = helpers.compute7483(state.adder4.A, state.adder4.B, state.adder4.C0);
            return {
              A1: state.adder4.A & 1, A2: (state.adder4.A >> 1) & 1, A3: (state.adder4.A >> 2) & 1, A4: (state.adder4.A >> 3) & 1,
              B1: state.adder4.B & 1, B2: (state.adder4.B >> 1) & 1, B3: (state.adder4.B >> 2) & 1, B4: (state.adder4.B >> 3) & 1,
              C0: state.adder4.C0 ? 1 : 0,
              S1: r.stages[0].s, S2: r.stages[1].s, S3: r.stages[2].s, S4: r.stages[3].s, C4: r.C4
            };
          }
        }
      ];
    }

    /* =======================================================
       EXP 7: 4-Bit Adder / Subtractor (U1 = 7483, U2 = 7486)
       ======================================================= */
    if (expId === 7) {
      var chips7 = [{ ref: 'U1', ic: '7483' }, { ref: 'U2', ic: '7486' }];
      return [
        {
          key: 'addsub',
          label: 'U1=7483 + U2=7486',
          title: 'Exp 7 — 4-Bit Adder/Subtractor (U1 = 7483, U2 = 7486)',
          chips: chips7,
          switches: [
            { id: 'M', label: 'M' },
            { id: 'A4', label: 'A4' }, { id: 'A3', label: 'A3' }, { id: 'A2', label: 'A2' }, { id: 'A1', label: 'A1' },
            { id: 'B4', label: 'B4' }, { id: 'B3', label: 'B3' }, { id: 'B2', label: 'B2' }, { id: 'B1', label: 'B1' }
          ],
          leds: [
            { id: 'C4', label: 'C4' }, { id: 'S4', label: 'S4' }, { id: 'S3', label: 'S3' }, { id: 'S2', label: 'S2' }, { id: 'S1', label: 'S1' }
          ],
          nets: standardPowerNets(chips7, { U1: 5, U2: 14 }, { U1: 12, U2: 7 }).concat([
            {
              id: 'in-M', name: 'Mode M (+ C0)', colorType: 'input', switchId: 'M', signalKey: 'M',
              fromText: 'Switch M', toText: 'U2.2, U2.5, U2.10, U2.13, U1.13',
              pins: [{ ref: 'U2', pin: 2 }, { ref: 'U2', pin: 5 }, { ref: 'U2', pin: 10 }, { ref: 'U2', pin: 13 }, { ref: 'U1', pin: 13 }]
            },
            { id: 'in-A1', name: 'A1', colorType: 'input', switchId: 'A1', signalKey: 'A1', fromText: 'Switch A1', toText: 'U1.10', pins: [{ ref: 'U1', pin: 10 }] },
            { id: 'in-A2', name: 'A2', colorType: 'input', switchId: 'A2', signalKey: 'A2', fromText: 'Switch A2', toText: 'U1.8', pins: [{ ref: 'U1', pin: 8 }] },
            { id: 'in-A3', name: 'A3', colorType: 'input', switchId: 'A3', signalKey: 'A3', fromText: 'Switch A3', toText: 'U1.3', pins: [{ ref: 'U1', pin: 3 }] },
            { id: 'in-A4', name: 'A4', colorType: 'input', switchId: 'A4', signalKey: 'A4', fromText: 'Switch A4', toText: 'U1.1', pins: [{ ref: 'U1', pin: 1 }] },
            { id: 'in-B1', name: 'B1', colorType: 'input', switchId: 'B1', signalKey: 'B1', fromText: 'Switch B1', toText: 'U2.1', pins: [{ ref: 'U2', pin: 1 }] },
            { id: 'in-B2', name: 'B2', colorType: 'input', switchId: 'B2', signalKey: 'B2', fromText: 'Switch B2', toText: 'U2.4', pins: [{ ref: 'U2', pin: 4 }] },
            { id: 'in-B3', name: 'B3', colorType: 'input', switchId: 'B3', signalKey: 'B3', fromText: 'Switch B3', toText: 'U2.9', pins: [{ ref: 'U2', pin: 9 }] },
            { id: 'in-B4', name: 'B4', colorType: 'input', switchId: 'B4', signalKey: 'B4', fromText: 'Switch B4', toText: 'U2.12', pins: [{ ref: 'U2', pin: 12 }] },
            { id: 'n-bp1', name: 'B1 ⊕ M (U2.3 → U1.11)', colorType: 'inter', signalKey: 'bp1', fromText: 'U2.3', toText: 'U1.11', fromPin: { ref: 'U2', pin: 3 }, toPins: [{ ref: 'U1', pin: 11 }] },
            { id: 'n-bp2', name: 'B2 ⊕ M (U2.6 → U1.7)', colorType: 'inter', signalKey: 'bp2', fromText: 'U2.6', toText: 'U1.7', fromPin: { ref: 'U2', pin: 6 }, toPins: [{ ref: 'U1', pin: 7 }] },
            { id: 'n-bp3', name: 'B3 ⊕ M (U2.8 → U1.4)', colorType: 'inter', signalKey: 'bp3', fromText: 'U2.8', toText: 'U1.4', fromPin: { ref: 'U2', pin: 8 }, toPins: [{ ref: 'U1', pin: 4 }] },
            { id: 'n-bp4', name: 'B4 ⊕ M (U2.11 → U1.16)', colorType: 'inter', signalKey: 'bp4', fromText: 'U2.11', toText: 'U1.16', fromPin: { ref: 'U2', pin: 11 }, toPins: [{ ref: 'U1', pin: 16 }] },
            { id: 'out-S1', name: 'S1', colorType: 'output', ledId: 'S1', signalKey: 'S1', fromText: 'U1.9', toText: 'LED S1 (via 330Ω → GND)', fromPin: { ref: 'U1', pin: 9 } },
            { id: 'out-S2', name: 'S2', colorType: 'output', ledId: 'S2', signalKey: 'S2', fromText: 'U1.6', toText: 'LED S2 (via 330Ω → GND)', fromPin: { ref: 'U1', pin: 6 } },
            { id: 'out-S3', name: 'S3', colorType: 'output', ledId: 'S3', signalKey: 'S3', fromText: 'U1.2', toText: 'LED S3 (via 330Ω → GND)', fromPin: { ref: 'U1', pin: 2 } },
            { id: 'out-S4', name: 'S4', colorType: 'output', ledId: 'S4', signalKey: 'S4', fromText: 'U1.15', toText: 'LED S4 (via 330Ω → GND)', fromPin: { ref: 'U1', pin: 15 } },
            { id: 'out-C4', name: 'C4 (Carry Out)', colorType: 'output', ledId: 'C4', signalKey: 'C4', fromText: 'U1.14', toText: 'LED C4 (via 330Ω → GND)', fromPin: { ref: 'U1', pin: 14 } }
          ]),
          checkPrefix: 'exp7:addsub',
          onToggleInput: function (swId) {
            if (swId === 'M') state.addsub4.M = state.addsub4.M ? 0 : 1;
            else if (swId[0] === 'A') state.addsub4.A ^= (1 << (Number(swId[1]) - 1));
            else if (swId[0] === 'B') state.addsub4.B ^= (1 << (Number(swId[1]) - 1));
          },
          evaluateSignals: function () {
            var r = helpers.computeAddSub4(state.addsub4.A, state.addsub4.B, state.addsub4.M);
            return {
              M: state.addsub4.M ? 1 : 0,
              A1: state.addsub4.A & 1, A2: (state.addsub4.A >> 1) & 1, A3: (state.addsub4.A >> 2) & 1, A4: (state.addsub4.A >> 3) & 1,
              B1: state.addsub4.B & 1, B2: (state.addsub4.B >> 1) & 1, B3: (state.addsub4.B >> 2) & 1, B4: (state.addsub4.B >> 3) & 1,
              bp1: r.bMod & 1, bp2: (r.bMod >> 1) & 1, bp3: (r.bMod >> 2) & 1, bp4: (r.bMod >> 3) & 1,
              S1: r.stages[0].s, S2: r.stages[1].s, S3: r.stages[2].s, S4: r.stages[3].s, C4: r.C4
            };
          }
        }
      ];
    }

    /* =======================================================
       EXP 8: 2x1 MUX (Gates) & 4x1 MUX (Gates: 7404, 7408 x2, 7432)
       ======================================================= */
    if (expId === 8) {
      var mux2Chips = [{ ref: 'U1', ic: '7404' }, { ref: 'U2', ic: '7408' }, { ref: 'U3', ic: '7432' }];
      var mux4Chips = [
        { ref: 'U1', ic: '7404' },
        { ref: 'U2', ic: '7408' },
        { ref: 'U3', ic: '7408' },
        { ref: 'U4', ic: '7432' }
      ];
      return [
        {
          key: 'mux-2x1-gates',
          label: '2×1 MUX (Gates: 7404, 7408, 7432)',
          title: 'Exp 8 — 2×1 MUX Gate-Level IC Map',
          chips: mux2Chips,
          switches: [{ id: 'I0', label: 'I0' }, { id: 'I1', label: 'I1' }, { id: 'S', label: 'S' }],
          leds: [{ id: 'Y', label: 'Y' }],
          nets: standardPowerNets(mux2Chips).concat([
            {
              id: 'in-S', name: 'Select S', colorType: 'input', switchId: 'S', signalKey: 'S',
              fromText: 'Switch S', toText: 'U1.1, U2.5', pins: [{ ref: 'U1', pin: 1 }, { ref: 'U2', pin: 5 }]
            },
            {
              id: 'n-snot', name: "S' (U1.2 → U2.2)", colorType: 'inter', signalKey: 'snot',
              fromText: 'U1.2', toText: 'U2.2', fromPin: { ref: 'U1', pin: 2 }, toPins: [{ ref: 'U2', pin: 2 }]
            },
            {
              id: 'in-I0', name: 'Input I0', colorType: 'input', switchId: 'I0', signalKey: 'I0',
              fromText: 'Switch I0', toText: 'U2.1', pins: [{ ref: 'U2', pin: 1 }]
            },
            {
              id: 'in-I1', name: 'Input I1', colorType: 'input', switchId: 'I1', signalKey: 'I1',
              fromText: 'Switch I1', toText: 'U2.4', pins: [{ ref: 'U2', pin: 4 }]
            },
            {
              id: 'n-a0', name: "S'·I0 (U2.3 → U3.1)", colorType: 'inter', signalKey: 'a0',
              fromText: 'U2.3', toText: 'U3.1', fromPin: { ref: 'U2', pin: 3 }, toPins: [{ ref: 'U3', pin: 1 }]
            },
            {
              id: 'n-a1', name: 'S·I1 (U2.6 → U3.2)', colorType: 'inter', signalKey: 'a1',
              fromText: 'U2.6', toText: 'U3.2', fromPin: { ref: 'U2', pin: 6 }, toPins: [{ ref: 'U3', pin: 2 }]
            },
            {
              id: 'out-Y', name: 'Output Y', colorType: 'output', ledId: 'Y', signalKey: 'Y',
              fromText: 'U3.3', toText: 'LED Y (via 330Ω → GND)', fromPin: { ref: 'U3', pin: 3 }
            }
          ]),
          checkPrefix: 'exp8:2x1',
          onToggleInput: function (swId) {
            state.mux.gateInputs[swId] = state.mux.gateInputs[swId] ? 0 : 1;
          },
          evaluateSignals: function () {
            var gi = state.mux.gateInputs;
            var s = gi.S ? 1 : 0;
            var i0 = gi.I0 ? 1 : 0;
            var i1 = gi.I1 ? 1 : 0;
            var snot = s ? 0 : 1;
            var a0 = snot & i0;
            var a1 = s & i1;
            return { S: s, I0: i0, I1: i1, snot: snot, a0: a0, a1: a1, Y: (a0 | a1) ? 1 : 0 };
          }
        },
        {
          key: 'mux-4x1-gates',
          label: '4×1 MUX (Gates: U1=7404, U2=7408, U3=7408, U4=7432)',
          title: 'Exp 8 — 4×1 MUX Gate-Level IC Map',
          chips: mux4Chips,
          switches: [
            { id: 'S1', label: 'S1' }, { id: 'S0', label: 'S0' },
            { id: 'I0', label: 'I0' }, { id: 'I1', label: 'I1' }, { id: 'I2', label: 'I2' }, { id: 'I3', label: 'I3' }
          ],
          leds: [{ id: 'Y', label: 'Y' }],
          nets: standardPowerNets(mux4Chips).concat([
            {
              id: 'in-S0', name: 'Select S0', colorType: 'input', switchId: 'S0', signalKey: 'S0',
              fromText: 'Switch S0', toText: 'U1.1, U2.5, U2.13',
              pins: [{ ref: 'U1', pin: 1 }, { ref: 'U2', pin: 5 }, { ref: 'U2', pin: 13 }]
            },
            {
              id: 'in-S1', name: 'Select S1', colorType: 'input', switchId: 'S1', signalKey: 'S1',
              fromText: 'Switch S1', toText: 'U1.3, U2.9, U2.12',
              pins: [{ ref: 'U1', pin: 3 }, { ref: 'U2', pin: 9 }, { ref: 'U2', pin: 12 }]
            },
            { id: 'in-I0', name: 'Data I0', colorType: 'input', switchId: 'I0', signalKey: 'I0', fromText: 'Switch I0', toText: 'U3.2', pins: [{ ref: 'U3', pin: 2 }] },
            { id: 'in-I1', name: 'Data I1', colorType: 'input', switchId: 'I1', signalKey: 'I1', fromText: 'Switch I1', toText: 'U3.5', pins: [{ ref: 'U3', pin: 5 }] },
            { id: 'in-I2', name: 'Data I2', colorType: 'input', switchId: 'I2', signalKey: 'I2', fromText: 'Switch I2', toText: 'U3.10', pins: [{ ref: 'U3', pin: 10 }] },
            { id: 'in-I3', name: 'Data I3', colorType: 'input', switchId: 'I3', signalKey: 'I3', fromText: 'Switch I3', toText: 'U3.13', pins: [{ ref: 'U3', pin: 13 }] },
            {
              id: 'n-s0not', name: "S0' (U1.2 → U2.2, U2.10)", colorType: 'inter', signalKey: 's0not',
              fromText: 'U1.2', toText: 'U2.2, U2.10',
              fromPin: { ref: 'U1', pin: 2 }, toPins: [{ ref: 'U2', pin: 2 }, { ref: 'U2', pin: 10 }]
            },
            {
              id: 'n-s1not', name: "S1' (U1.4 → U2.1, U2.4)", colorType: 'inter', signalKey: 's1not',
              fromText: 'U1.4', toText: 'U2.1, U2.4',
              fromPin: { ref: 'U1', pin: 4 }, toPins: [{ ref: 'U2', pin: 1 }, { ref: 'U2', pin: 4 }]
            },
            {
              id: 'n-d0', name: "D0 = S1'·S0' (U2.3 → U3.1)", colorType: 'inter', signalKey: 'd0',
              fromText: 'U2.3', toText: 'U3.1', fromPin: { ref: 'U2', pin: 3 }, toPins: [{ ref: 'U3', pin: 1 }]
            },
            {
              id: 'n-d1', name: "D1 = S1'·S0 (U2.6 → U3.4)", colorType: 'inter', signalKey: 'd1',
              fromText: 'U2.6', toText: 'U3.4', fromPin: { ref: 'U2', pin: 6 }, toPins: [{ ref: 'U3', pin: 4 }]
            },
            {
              id: 'n-d2', name: "D2 = S1·S0' (U2.8 → U3.9)", colorType: 'inter', signalKey: 'd2',
              fromText: 'U2.8', toText: 'U3.9', fromPin: { ref: 'U2', pin: 8 }, toPins: [{ ref: 'U3', pin: 9 }]
            },
            {
              id: 'n-d3', name: 'D3 = S1·S0 (U2.11 → U3.12)', colorType: 'inter', signalKey: 'd3',
              fromText: 'U2.11', toText: 'U3.12', fromPin: { ref: 'U2', pin: 11 }, toPins: [{ ref: 'U3', pin: 12 }]
            },
            {
              id: 'n-t0', name: 'T0 = D0·I0 (U3.3 → U4.1)', colorType: 'inter', signalKey: 't0',
              fromText: 'U3.3', toText: 'U4.1', fromPin: { ref: 'U3', pin: 3 }, toPins: [{ ref: 'U4', pin: 1 }]
            },
            {
              id: 'n-t1', name: 'T1 = D1·I1 (U3.6 → U4.2)', colorType: 'inter', signalKey: 't1',
              fromText: 'U3.6', toText: 'U4.2', fromPin: { ref: 'U3', pin: 6 }, toPins: [{ ref: 'U4', pin: 2 }]
            },
            {
              id: 'n-t2', name: 'T2 = D2·I2 (U3.8 → U4.4)', colorType: 'inter', signalKey: 't2',
              fromText: 'U3.8', toText: 'U4.4', fromPin: { ref: 'U3', pin: 8 }, toPins: [{ ref: 'U4', pin: 4 }]
            },
            {
              id: 'n-t3', name: 'T3 = D3·I3 (U3.11 → U4.5)', colorType: 'inter', signalKey: 't3',
              fromText: 'U3.11', toText: 'U4.5', fromPin: { ref: 'U3', pin: 11 }, toPins: [{ ref: 'U4', pin: 5 }]
            },
            {
              id: 'n-or01', name: 'T0 + T1 (U4.3 → U4.9)', colorType: 'inter', signalKey: 'or01',
              fromText: 'U4.3', toText: 'U4.9', fromPin: { ref: 'U4', pin: 3 }, toPins: [{ ref: 'U4', pin: 9 }]
            },
            {
              id: 'n-or23', name: 'T2 + T3 (U4.6 → U4.10)', colorType: 'inter', signalKey: 'or23',
              fromText: 'U4.6', toText: 'U4.10', fromPin: { ref: 'U4', pin: 6 }, toPins: [{ ref: 'U4', pin: 10 }]
            },
            {
              id: 'out-Y', name: 'Output Y', colorType: 'output', ledId: 'Y', signalKey: 'Y',
              fromText: 'U4.8', toText: 'LED Y (via 330Ω → GND)', fromPin: { ref: 'U4', pin: 8 }
            }
          ]),
          checkPrefix: 'exp8:4x1gates',
          onToggleInput: function (swId) {
            state.mux.gateInputs[swId] = state.mux.gateInputs[swId] ? 0 : 1;
          },
          evaluateSignals: function () {
            var gi = state.mux.gateInputs;
            var s0 = gi.S0 ? 1 : 0;
            var s1 = gi.S1 ? 1 : 0;
            var i0 = gi.I0 ? 1 : 0;
            var i1 = gi.I1 ? 1 : 0;
            var i2 = gi.I2 ? 1 : 0;
            var i3 = gi.I3 ? 1 : 0;
            var s0not = s0 ? 0 : 1;
            var s1not = s1 ? 0 : 1;
            var d0 = s1not & s0not;
            var d1 = s1not & s0;
            var d2 = s1 & s0not;
            var d3 = s1 & s0;
            var t0 = d0 & i0;
            var t1 = d1 & i1;
            var t2 = d2 & i2;
            var t3 = d3 & i3;
            var or01 = (t0 | t1) ? 1 : 0;
            var or23 = (t2 | t3) ? 1 : 0;
            return {
              S0: s0, S1: s1, I0: i0, I1: i1, I2: i2, I3: i3,
              s0not: s0not, s1not: s1not,
              d0: d0, d1: d1, d2: d2, d3: d3,
              t0: t0, t1: t1, t2: t2, t3: t3,
              or01: or01, or23: or23, Y: (or01 | or23) ? 1 : 0
            };
          }
        }
      ];
    }

    /* =======================================================
       EXP 9: Decade / Johnson Counter (U1 = 4017)
       ======================================================= */
    if (expId === 9) {
      var chips9 = [{ ref: 'U1', ic: '4017' }];
      var basePower9 = standardPowerNets(chips9, { U1: 16 }, { U1: 8 });
      var commonOutputs9 = [
        { id: 'out-Q0', name: 'Q0 (Count 0)', colorType: 'output', ledId: 'Q0', signalKey: 'Q0', fromText: 'U1.3 (Q0)', toText: 'LED Q0 (via 330Ω → GND)', fromPin: { ref: 'U1', pin: 3 } },
        { id: 'out-Q1', name: 'Q1 (Count 1)', colorType: 'output', ledId: 'Q1', signalKey: 'Q1', fromText: 'U1.2 (Q1)', toText: 'LED Q1 (via 330Ω → GND)', fromPin: { ref: 'U1', pin: 2 } },
        { id: 'out-Q2', name: 'Q2 (Count 2)', colorType: 'output', ledId: 'Q2', signalKey: 'Q2', fromText: 'U1.4 (Q2)', toText: 'LED Q2 (via 330Ω → GND)', fromPin: { ref: 'U1', pin: 4 } },
        { id: 'out-Q3', name: 'Q3 (Count 3)', colorType: 'output', ledId: 'Q3', signalKey: 'Q3', fromText: 'U1.7 (Q3)', toText: 'LED Q3 (via 330Ω → GND)', fromPin: { ref: 'U1', pin: 7 } },
        { id: 'out-Q4', name: 'Q4 (Count 4)', colorType: 'output', ledId: 'Q4', signalKey: 'Q4', fromText: 'U1.10 (Q4)', toText: 'LED Q4 (via 330Ω → GND)', fromPin: { ref: 'U1', pin: 10 } },
        { id: 'out-Q5', name: 'Q5 (Count 5)', colorType: 'output', ledId: 'Q5', signalKey: 'Q5', fromText: 'U1.1 (Q5)', toText: 'LED Q5 (via 330Ω → GND)', fromPin: { ref: 'U1', pin: 1 } },
        { id: 'out-Q6', name: 'Q6 (Count 6)', colorType: 'output', ledId: 'Q6', signalKey: 'Q6', fromText: 'U1.5 (Q6)', toText: 'LED Q6 (via 330Ω → GND)', fromPin: { ref: 'U1', pin: 5 } },
        { id: 'out-Q7', name: 'Q7 (Count 7)', colorType: 'output', ledId: 'Q7', signalKey: 'Q7', fromText: 'U1.6 (Q7)', toText: 'LED Q7 (via 330Ω → GND)', fromPin: { ref: 'U1', pin: 6 } },
        { id: 'out-Q8', name: 'Q8 (Count 8)', colorType: 'output', ledId: 'Q8', signalKey: 'Q8', fromText: 'U1.9 (Q8)', toText: 'LED Q8 (via 330Ω → GND)', fromPin: { ref: 'U1', pin: 9 } },
        { id: 'out-Q9', name: 'Q9 (Count 9)', colorType: 'output', ledId: 'Q9', signalKey: 'Q9', fromText: 'U1.11 (Q9)', toText: 'LED Q9 (via 330Ω → GND)', fromPin: { ref: 'U1', pin: 11 } }
      ];
      var leds9 = [
        { id: 'Q0', label: 'Q0' }, { id: 'Q1', label: 'Q1' }, { id: 'Q2', label: 'Q2' }, { id: 'Q3', label: 'Q3' }, { id: 'Q4', label: 'Q4' },
        { id: 'Q5', label: 'Q5' }, { id: 'Q6', label: 'Q6' }, { id: 'Q7', label: 'Q7' }, { id: 'Q8', label: 'Q8' }, { id: 'Q9', label: 'Q9' }
      ];

      return [
        {
          key: 'count',
          label: 'Counting Mode (Pins 13, 15 → GND)',
          title: 'Exp 9 — IC 4017 Decade Counter Counting Wiring',
          diagramNote: 'CMOS chip: never leave pins 13, 14 and 15 floating. Live Mode Tip: Click CLK on the left to send a rising clock pulse and step Q0–Q9.',
          chips: chips9,
          switches: [{ id: 'CLK', label: 'CLK' }],
          leds: leds9,
          nets: basePower9.concat([
            {
              id: 'gnd-inh', name: 'CLK INHIBIT → GND', colorType: 'gnd',
              fromText: 'GND Rail', toText: 'U1.13 (CLK INHIBIT)',
              pins: [{ ref: 'U1', pin: 13 }]
            },
            {
              id: 'gnd-rst', name: 'RESET → GND (Counting)', colorType: 'gnd',
              fromText: 'GND Rail', toText: 'U1.15 (RESET)',
              pins: [{ ref: 'U1', pin: 15 }]
            },
            {
              id: 'in-CLK', name: 'Clock Input (Rising Edge)', colorType: 'input', switchId: 'CLK', signalKey: 'CLK',
              fromText: 'Clock Switch / Pulser', toText: 'U1.14 (CLK)',
              pins: [{ ref: 'U1', pin: 14 }]
            }
          ]).concat(commonOutputs9),
          checkPrefix: 'exp9:count',
          onToggleInput: function (swId) {
            if (swId === 'CLK') {
              helpers.step4017Clock();
            }
          },
          evaluateSignals: function () {
            var v = state.counter4017.reset ? 0 : state.counter4017.count;
            var res = { CLK: 1 };
            for (var i = 0; i < 10; i++) res['Q' + i] = (v === i) ? 1 : 0;
            return res;
          }
        },
        {
          key: 'reset',
          label: 'Reset Mode (Pin 15 → +5V)',
          title: 'Exp 9 — IC 4017 Asynchronous Reset-to-Q0 Wiring',
          diagramNote: 'CMOS chip: never leave pins 13, 14 and 15 floating. Reset Mode: Pin 15 (RESET) is tied to +5V (red) so Q0 stays HIGH (1) and Q1–Q9 stay LOW (0).',
          chips: chips9,
          switches: [{ id: 'CLK', label: 'CLK' }],
          leds: leds9,
          nets: basePower9.concat([
            {
              id: 'gnd-inh', name: 'CLK INHIBIT → GND', colorType: 'gnd',
              fromText: 'GND Rail', toText: 'U1.13 (CLK INHIBIT)',
              pins: [{ ref: 'U1', pin: 13 }]
            },
            {
              id: 'vcc-rst', name: 'RESET → +5V (Force Q0=1)', colorType: 'vcc',
              fromText: '+5V Rail', toText: 'U1.15 (RESET HIGH → Q0=1)',
              pins: [{ ref: 'U1', pin: 15 }]
            },
            {
              id: 'in-CLK', name: 'Clock Input', colorType: 'input', switchId: 'CLK', signalKey: 'CLK',
              fromText: 'Clock Switch / Pulser', toText: 'U1.14 (CLK)',
              pins: [{ ref: 'U1', pin: 14 }]
            }
          ]).concat(commonOutputs9),
          checkPrefix: 'exp9:reset',
          onToggleInput: function () { },
          evaluateSignals: function () {
            var res = { CLK: 0 };
            for (var i = 0; i < 10; i++) res['Q' + i] = (i === 0) ? 1 : 0;
            return res;
          }
        }
      ];
    }

    /* =======================================================
       EXP 10: 2x4 Line Decoder (U1=7404, U2=7411, U3=7411)
       ======================================================= */
    if (expId === 10) {
      var chips10 = [{ ref: 'U1', ic: '7404' }, { ref: 'U2', ic: '7411' }, { ref: 'U3', ic: '7411' }];
      return [
        {
          key: 'dec7411',
          label: 'U1=7404 + U2=7411 + U3=7411',
          title: 'Exp 10 — 2×4 Line Decoder (U1=7404, U2=7411, U3=7411)',
          diagramNote: 'Active-HIGH Decoder: Y0–Y3 each drive an LED through a 330Ω resistor to GND. Unused gates on U3 (7411) are left empty.',
          chips: chips10,
          switches: [{ id: 'E', label: 'E' }, { id: 'A1', label: 'A1' }, { id: 'A0', label: 'A0' }],
          leds: [
            { id: 'Y0', label: 'Y0' },
            { id: 'Y1', label: 'Y1' },
            { id: 'Y2', label: 'Y2' },
            { id: 'Y3', label: 'Y3' }
          ],
          nets: standardPowerNets(chips10).concat([
            {
              id: 'in-E', name: 'Enable E (Active-HIGH)', colorType: 'input', switchId: 'E', signalKey: 'E',
              fromText: 'Switch E', toText: 'U2.13, U2.5, U2.11, U3.13',
              pins: [{ ref: 'U2', pin: 13 }, { ref: 'U2', pin: 5 }, { ref: 'U2', pin: 11 }, { ref: 'U3', pin: 13 }]
            },
            {
              id: 'in-A1', name: 'Input A1 (MSB)', colorType: 'input', switchId: 'A1', signalKey: 'A1',
              fromText: 'Switch A1', toText: 'U1.1, U2.9, U3.1',
              pins: [{ ref: 'U1', pin: 1 }, { ref: 'U2', pin: 9 }, { ref: 'U3', pin: 1 }]
            },
            {
              id: 'in-A0', name: 'Input A0 (LSB)', colorType: 'input', switchId: 'A0', signalKey: 'A0',
              fromText: 'Switch A0', toText: 'U1.3, U2.4, U3.2',
              pins: [{ ref: 'U1', pin: 3 }, { ref: 'U2', pin: 4 }, { ref: 'U3', pin: 2 }]
            },
            {
              id: 'n-a1not', name: "A1' (U1.2 → U2.1, U2.3)", colorType: 'inter', signalKey: 'a1not',
              fromText: 'U1.2', toText: 'U2.1, U2.3',
              fromPin: { ref: 'U1', pin: 2 }, toPins: [{ ref: 'U2', pin: 1 }, { ref: 'U2', pin: 3 }]
            },
            {
              id: 'n-a0not', name: "A0' (U1.4 → U2.2, U2.10)", colorType: 'inter', signalKey: 'a0not',
              fromText: 'U1.4', toText: 'U2.2, U2.10',
              fromPin: { ref: 'U1', pin: 4 }, toPins: [{ ref: 'U2', pin: 2 }, { ref: 'U2', pin: 10 }]
            },
            { id: 'out-Y0', name: "Y0 (E·A1'·A0')", colorType: 'output', ledId: 'Y0', signalKey: 'Y0', fromText: 'U2.12', toText: 'LED Y0 (via 330Ω → GND)', fromPin: { ref: 'U2', pin: 12 } },
            { id: 'out-Y1', name: "Y1 (E·A1'·A0)", colorType: 'output', ledId: 'Y1', signalKey: 'Y1', fromText: 'U2.6', toText: 'LED Y1 (via 330Ω → GND)', fromPin: { ref: 'U2', pin: 6 } },
            { id: 'out-Y2', name: "Y2 (E·A1·A0')", colorType: 'output', ledId: 'Y2', signalKey: 'Y2', fromText: 'U2.8', toText: 'LED Y2 (via 330Ω → GND)', fromPin: { ref: 'U2', pin: 8 } },
            { id: 'out-Y3', name: 'Y3 (E·A1·A0)', colorType: 'output', ledId: 'Y3', signalKey: 'Y3', fromText: 'U3.12', toText: 'LED Y3 (via 330Ω → GND)', fromPin: { ref: 'U3', pin: 12 } }
          ]),
          checkPrefix: 'exp10:dec7411',
          onToggleInput: function (swId) {
            state.decoder10[swId] = state.decoder10[swId] ? 0 : 1;
          },
          evaluateSignals: function () {
            var e = state.decoder10.E ? 1 : 0;
            var a1 = state.decoder10.A1 ? 1 : 0;
            var a0 = state.decoder10.A0 ? 1 : 0;
            var outs = helpers.evalDecoderOutputs(e, a1, a0);
            return {
              E: e, A1: a1, A0: a0,
              a1not: a1 ? 0 : 1,
              a0not: a0 ? 0 : 1,
              Y0: outs[0], Y1: outs[1], Y2: outs[2], Y3: outs[3]
            };
          }
        }
      ];
    }

    return [];
  }

  global.DELabICMapSpecs = {
    getICMapVariants: getICMapVariants
  };
})(window);

