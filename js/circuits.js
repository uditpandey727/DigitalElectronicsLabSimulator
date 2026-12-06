(function (global) {
  'use strict';

  var Engine = global.DELabEngine;

  /**
   * Helper for 1-gate NOT realization using either NAND (7400) or NOR (7402)
   * by tying both inputs together.
   */
  function buildTiedNotSpec(options) {
    var gateType = options.gateType; // 'NAND' | 'NOR'
    return {
      id: options.id,
      title: options.title,
      expression: options.expression,
      width: 456,
      height: 196,
      inputs: [
        { id: 'A', label: 'A', pinLabel: options.pinIn, x: 64, y: 98, defaultValue: 0 }
      ],
      gates: [
        { id: 'g1', type: gateType, caption: options.caption, x: 172, y: 68, scale: 1, in1: 'A', in2: 'A' }
      ],
      outputs: [
        { id: 'Y', label: 'Y', pinLabel: options.pinOut, source: 'g1', x: 374, y: 98 }
      ],
      junctions: [
        { signal: 'A', x: 132, y: 98 }
      ],
      wires: [
        { signal: 'A', points: [[88, 98], [132, 98]] },
        { signal: 'A', points: [[132, 98], [132, 86], [172, 86]] },
        { signal: 'A', points: [[132, 98], [132, 110], [172, 110]] },
        { signal: 'g1', points: [[268, 98], [348, 98]] }
      ]
    };
  }

  /**
   * 2-gate cascade: (A op B) followed by tied inverter using same universal gate.
   * NAND -> AND, NOR -> OR
   */
  function buildTwoGateUniversalSpec(options) {
    var gateType = options.gateType; // 'NAND' | 'NOR'
    return {
      id: options.id,
      title: options.title,
      expression: options.expression,
      width: 520,
      height: 210,
      inputs: [
        { id: 'A', label: 'A', pinLabel: options.pinA, x: 64, y: 64, defaultValue: 0 },
        { id: 'B', label: 'B', pinLabel: options.pinB, x: 64, y: 146, defaultValue: 0 }
      ],
      gates: [
        { id: 'g1', type: gateType, caption: options.cap1, x: 138, y: 74, scale: 1, in1: 'A', in2: 'B' },
        { id: 'g2', type: gateType, caption: options.cap2, x: 294, y: 74, scale: 1, in1: 'g1', in2: 'g1' }
      ],
      outputs: [
        { id: 'Y', label: 'Y', pinLabel: options.pinOut, source: 'g2', x: 454, y: 104 }
      ],
      junctions: [
        { signal: 'g1', x: 264, y: 104 }
      ],
      wires: [
        { signal: 'A', points: [[88, 64], [112, 64], [112, 92], [138, 92]] },
        { signal: 'B', points: [[88, 146], [112, 146], [112, 116], [138, 116]] },
        { signal: 'g1', points: [[234, 104], [264, 104]] },
        { signal: 'g1', points: [[264, 104], [264, 92], [294, 92]] },
        { signal: 'g1', points: [[264, 104], [264, 116], [294, 116]] },
        { signal: 'g2', points: [[390, 104], [428, 104]] }
      ]
    };
  }

  /**
   * 3-gate De Morgan realization: invert A, invert B, feed into 3rd gate.
   * NAND -> OR, NOR -> AND
   */
  function buildThreeGateDeMorganSpec(options) {
    var gateType = options.gateType; // 'NAND' | 'NOR'
    return {
      id: options.id,
      title: options.title,
      expression: options.expression,
      width: 530,
      height: 236,
      inputs: [
        { id: 'A', label: 'A', pinLabel: options.pinA, x: 64, y: 60, defaultValue: 0 },
        { id: 'B', label: 'B', pinLabel: options.pinB, x: 64, y: 170, defaultValue: 0 }
      ],
      gates: [
        { id: 'g1', type: gateType, caption: options.cap1, x: 138, y: 30, scale: 1, in1: 'A', in2: 'A' },
        { id: 'g2', type: gateType, caption: options.cap2, x: 138, y: 140, scale: 1, in1: 'B', in2: 'B' },
        { id: 'g3', type: gateType, caption: options.cap3, x: 296, y: 85, scale: 1, in1: 'g1', in2: 'g2' }
      ],
      outputs: [
        { id: 'Y', label: 'Y', pinLabel: options.pinOut, source: 'g3', x: 460, y: 115 }
      ],
      junctions: [
        { signal: 'A', x: 112, y: 60 },
        { signal: 'B', x: 112, y: 170 }
      ],
      wires: [
        { signal: 'A', points: [[88, 60], [112, 60]] },
        { signal: 'A', points: [[112, 60], [112, 48], [138, 48]] },
        { signal: 'A', points: [[112, 60], [112, 72], [138, 72]] },
        { signal: 'B', points: [[88, 170], [112, 170]] },
        { signal: 'B', points: [[112, 170], [112, 158], [138, 158]] },
        { signal: 'B', points: [[112, 170], [112, 182], [138, 182]] },
        { signal: 'g1', points: [[234, 60], [266, 60], [266, 103], [296, 103]] },
        { signal: 'g2', points: [[234, 170], [266, 170], [266, 127], [296, 127]] },
        { signal: 'g3', points: [[392, 115], [434, 115]] }
      ]
    };
  }

  function buildHalfAdderSpec() {
    return {
      id: 'exp4-half-adder',
      title: 'Half Adder Circuit (7486 + 7408)',
      expression: 'Sum = A ⊕ B   |   Carry = A · B',
      width: 472,
      height: 224,
      inputs: [
        { id: 'A', label: 'A', pinLabel: '7486/08 Pin 1', x: 64, y: 64, defaultValue: 0 },
        { id: 'B', label: 'B', pinLabel: '7486/08 Pin 2', x: 64, y: 172, defaultValue: 0 }
      ],
      gates: [
        { id: 'gSum', type: 'XOR', caption: '7486 G1 (1,2→3)', x: 180, y: 46, scale: 1, in1: 'A', in2: 'B' },
        { id: 'gCarry', type: 'AND', caption: '7408 G1 (1,2→3)', x: 180, y: 130, scale: 1, in1: 'A', in2: 'B' }
      ],
      outputs: [
        { id: 'Sum', label: 'Sum', pinLabel: '7486 Pin 3', source: 'gSum', x: 382, y: 76 },
        { id: 'Carry', label: 'Carry', pinLabel: '7408 Pin 3', source: 'gCarry', x: 382, y: 160 }
      ],
      junctions: [
        { signal: 'A', x: 118, y: 64 },
        { signal: 'B', x: 142, y: 172 }
      ],
      wires: [
        { signal: 'A', points: [[88, 64], [180, 64]] },
        { signal: 'A', points: [[118, 64], [118, 148], [180, 148]] },
        { signal: 'B', points: [[88, 172], [180, 172]] },
        { signal: 'B', points: [[142, 172], [142, 88], [180, 88]] },
        { signal: 'gSum', points: [[276, 76], [356, 76]] },
        { signal: 'gCarry', points: [[276, 160], [356, 160]] }
      ]
    };
  }

  function buildFullAdderSpec() {
    return {
      id: 'exp4-full-adder',
      title: 'Full Adder Circuit (7486 + 7408 + 7432)',
      expression: 'Sum = A ⊕ B ⊕ Cin   |   Carry = A·B + Cin·(A ⊕ B)',
      width: 690,
      height: 282,
      inputs: [
        { id: 'A', label: 'A', pinLabel: '7486/08 Pin 1', x: 66, y: 52, defaultValue: 0 },
        { id: 'B', label: 'B', pinLabel: '7486/08 Pin 2', x: 66, y: 166, defaultValue: 0 },
        { id: 'Cin', label: 'Cin', pinLabel: '7486/08 Pin 5', x: 66, y: 234, defaultValue: 0 }
      ],
      gates: [
        { id: 'gXor1', type: 'XOR', caption: '7486 G1 (1,2→3)', x: 160, y: 34, scale: 1, in1: 'A', in2: 'B' },
        { id: 'gAnd1', type: 'AND', caption: '7408 G1 (1,2→3)', x: 160, y: 124, scale: 1, in1: 'A', in2: 'B' },
        { id: 'gXor2', type: 'XOR', caption: '7486 G2 (4,5→6)', x: 332, y: 46, scale: 1, in1: 'gXor1', in2: 'Cin' },
        { id: 'gAnd2', type: 'AND', caption: '7408 G2 (4,5→6)', x: 332, y: 130, scale: 1, in1: 'gXor1', in2: 'Cin' },
        { id: 'gOr1', type: 'OR', caption: '7432 G1 (1,2→3)', x: 472, y: 162, scale: 1, in1: 'gAnd2', in2: 'gAnd1' }
      ],
      outputs: [
        { id: 'Sum', label: 'Sum', pinLabel: '7486 Pin 6', source: 'gXor2', x: 616, y: 76 },
        { id: 'Carry', label: 'Carry', pinLabel: '7432 Pin 3', source: 'gOr1', x: 616, y: 192 }
      ],
      junctions: [
        { signal: 'A', x: 108, y: 52 },
        { signal: 'B', x: 126, y: 166 },
        { signal: 'gXor1', x: 286, y: 64 },
        { signal: 'Cin', x: 306, y: 172 }
      ],
      wires: [
        { signal: 'A', points: [[90, 52], [160, 52]] },
        { signal: 'A', points: [[108, 52], [108, 142], [160, 142]] },
        { signal: 'B', points: [[90, 166], [160, 166]] },
        { signal: 'B', points: [[126, 166], [126, 76], [160, 76]] },
        { signal: 'gXor1', points: [[256, 64], [332, 64]] },
        { signal: 'gXor1', points: [[286, 64], [286, 148], [332, 148]] },
        { signal: 'Cin', points: [[90, 234], [306, 234], [306, 88], [332, 88]] },
        { signal: 'Cin', points: [[306, 172], [332, 172]] },
        { signal: 'gAnd1', points: [[256, 154], [270, 154], [270, 204], [472, 204]] },
        { signal: 'gAnd2', points: [[428, 160], [450, 160], [450, 180], [472, 180]] },
        { signal: 'gXor2', points: [[428, 76], [590, 76]] },
        { signal: 'gOr1', points: [[568, 192], [590, 192]] }
      ]
    };
  }

  function buildHalfSubtractorSpec() {
    return {
      id: 'exp5-half-subtractor',
      title: 'Half Subtractor Circuit (7486 + 7404 + 7408)',
      expression: 'Diff = A ⊕ B   |   Borrow = A̅ · B',
      width: 516,
      height: 224,
      inputs: [
        { id: 'A', label: 'A', pinLabel: '7486/04 Pin 1', x: 64, y: 62, defaultValue: 0 },
        { id: 'B', label: 'B', pinLabel: '7486/08 Pin 2', x: 64, y: 174, defaultValue: 0 }
      ],
      gates: [
        { id: 'gNot1', type: 'NOT', caption: '7404 Inv1 (1→2)', x: 118, y: 120, scale: 1, in1: 'A' },
        { id: 'gDiff', type: 'XOR', caption: '7486 G1 (1,2→3)', x: 252, y: 44, scale: 1, in1: 'A', in2: 'B' },
        { id: 'gBorrow', type: 'AND', caption: '7408 G1 (1,2→3)', x: 252, y: 132, scale: 1, in1: 'gNot1', in2: 'B' }
      ],
      outputs: [
        { id: 'Diff', label: 'Diff', pinLabel: '7486 Pin 3', source: 'gDiff', x: 422, y: 74 },
        { id: 'Borrow', label: 'Borrow', pinLabel: '7408 Pin 3', source: 'gBorrow', x: 422, y: 162 }
      ],
      junctions: [
        { signal: 'A', x: 100, y: 62 },
        { signal: 'B', x: 230, y: 174 }
      ],
      wires: [
        { signal: 'A', points: [[88, 62], [252, 62]] },
        { signal: 'A', points: [[100, 62], [100, 150], [118, 150]] },
        { signal: 'gNot1', points: [[214, 150], [252, 150]] },
        { signal: 'B', points: [[88, 174], [252, 174]] },
        { signal: 'B', points: [[230, 174], [230, 86], [252, 86]] },
        { signal: 'gDiff', points: [[348, 74], [396, 74]] },
        { signal: 'gBorrow', points: [[348, 162], [396, 162]] }
      ]
    };
  }

  function buildFullSubtractorSpec() {
    return {
      id: 'exp5-full-subtractor',
      title: 'Full Subtractor Circuit (7486 + 7404 + 7408 + 7432)',
      expression: 'Diff = A ⊕ B ⊕ Bin   |   Borrow = A̅·B + (A ⊕ B)̅·Bin',
      width: 822,
      height: 300,
      inputs: [
        { id: 'A', label: 'A', pinLabel: '7486/04 Pin 1', x: 66, y: 52, defaultValue: 0 },
        { id: 'B', label: 'B', pinLabel: '7486/08 Pin 2', x: 66, y: 170, defaultValue: 0 },
        { id: 'Bin', label: 'Bin', pinLabel: '7486/08 Pin 5', x: 66, y: 248, defaultValue: 0 }
      ],
      gates: [
        { id: 'gNot1', type: 'NOT', caption: '7404 Inv1 (1→2)', x: 112, y: 116, scale: 1, in1: 'A' },
        { id: 'gXor1', type: 'XOR', caption: '7486 G1 (1,2→3)', x: 234, y: 34, scale: 1, in1: 'A', in2: 'B' },
        { id: 'gAnd1', type: 'AND', caption: '7408 G1 (1,2→3)', x: 234, y: 128, scale: 1, in1: 'gNot1', in2: 'B' },
        { id: 'gXor2', type: 'XOR', caption: '7486 G2 (4,5→6)', x: 412, y: 46, scale: 1, in1: 'gXor1', in2: 'Bin' },
        { id: 'gNot2', type: 'NOT', caption: '7404 Inv2 (3→4)', x: 364, y: 186, scale: 1, in1: 'gXor1' },
        { id: 'gAnd2', type: 'AND', caption: '7408 G2 (4,5→6)', x: 488, y: 198, scale: 1, in1: 'gNot2', in2: 'Bin' },
        { id: 'gOr1', type: 'OR', caption: '7432 G1 (1,2→3)', x: 606, y: 174, scale: 1, in1: 'gAnd1', in2: 'gAnd2' }
      ],
      outputs: [
        { id: 'Diff', label: 'Diff', pinLabel: '7486 Pin 6', source: 'gXor2', x: 748, y: 76 },
        { id: 'Borrow', label: 'Borrow', pinLabel: '7432 Pin 3', source: 'gOr1', x: 748, y: 204 }
      ],
      junctions: [
        { signal: 'A', x: 98, y: 52 },
        { signal: 'B', x: 220, y: 170 },
        { signal: 'gXor1', x: 346, y: 64 },
        { signal: 'Bin', x: 354, y: 248 }
      ],
      wires: [
        { signal: 'A', points: [[90, 52], [234, 52]] },
        { signal: 'A', points: [[98, 52], [98, 146], [112, 146]] },
        { signal: 'gNot1', points: [[208, 146], [234, 146]] },
        { signal: 'B', points: [[90, 170], [234, 170]] },
        { signal: 'B', points: [[220, 170], [220, 76], [234, 76]] },
        { signal: 'gXor1', points: [[330, 64], [412, 64]] },
        { signal: 'gXor1', points: [[346, 64], [346, 216], [364, 216]] },
        { signal: 'gNot2', points: [[460, 216], [488, 216]] },
        { signal: 'Bin', points: [[90, 248], [474, 248], [474, 240], [488, 240]] },
        { signal: 'Bin', points: [[354, 248], [354, 88], [412, 88]] },
        { signal: 'gAnd1', points: [[330, 158], [592, 158], [592, 192], [606, 192]] },
        { signal: 'gAnd2', points: [[584, 228], [594, 228], [594, 216], [606, 216]] },
        { signal: 'gXor2', points: [[508, 76], [722, 76]] },
        { signal: 'gOr1', points: [[702, 204], [722, 204]] }
      ]
    };
  }

  /**
   * Builds standard single-gate equivalent spec for Exp 2 / Exp 3 comparison toggle.
   */
  function buildStandardCompareSpec(gateType) {
    var map = {
      NOT: {
        icCaption: 'IC 7404 · Inv 1 (Standard)',
        pins: { in1: 'Pin 1 (1A)', out: 'Pin 2 (1Y)' },
        expression: 'Standard NOT:  Y = A̅'
      },
      AND: {
        icCaption: 'IC 7408 · Gate 1 (Standard)',
        pins: { in1: 'Pin 1 (1A)', in2: 'Pin 2 (1B)', out: 'Pin 3 (1Y)' },
        expression: 'Standard AND:  Y = A · B'
      },
      OR: {
        icCaption: 'IC 7432 · Gate 1 (Standard)',
        pins: { in1: 'Pin 1 (1A)', in2: 'Pin 2 (1B)', out: 'Pin 3 (1Y)' },
        expression: 'Standard OR:  Y = A + B'
      }
    };
    var cfg = map[gateType];
    return Engine.createSingleGateCircuitSpec({
      id: 'std-' + gateType.toLowerCase(),
      gateType: gateType,
      icCaption: cfg.icCaption,
      pins: cfg.pins,
      expression: cfg.expression
    });
  }

  function buildMux2x1Spec() {
    return {
      id: 'exp8-mux-2x1',
      title: '2×1 Multiplexer (7404 + 7408 + 7432)',
      expression: "Y = S̅·I0 + S·I1",
      width: 594,
      height: 244,
      inputs: [
        { id: 'I0', label: 'I0', pinLabel: '7408 Pin 1', x: 64, y: 48, defaultValue: 0 },
        { id: 'I1', label: 'I1', pinLabel: '7408 Pin 4', x: 64, y: 150, defaultValue: 1 },
        { id: 'S', label: 'S', pinLabel: 'Select', x: 64, y: 204, defaultValue: 0 }
      ],
      gates: [
        { id: 'gNotS', type: 'NOT', caption: '7404 Inv1 (1→2)', x: 132, y: 72, scale: 1, in1: 'S' },
        { id: 'gAnd0', type: 'AND', caption: '7408 G1 (1,2→3)', x: 272, y: 30, scale: 1, in1: 'I0', in2: 'gNotS', selectedWhen: function (v) { return !v.S; } },
        { id: 'gAnd1', type: 'AND', caption: '7408 G2 (4,5→6)', x: 272, y: 132, scale: 1, in1: 'I1', in2: 'S', selectedWhen: function (v) { return !!v.S; } },
        { id: 'gOr', type: 'OR', caption: '7432 G1 (1,2→3)', x: 412, y: 81, scale: 1, in1: 'gAnd0', in2: 'gAnd1' }
      ],
      outputs: [
        { id: 'Y', label: 'Y', pinLabel: '7432 Pin 3', source: 'gOr', x: 546, y: 111 }
      ],
      junctions: [
        { signal: 'S', x: 106, y: 204 }
      ],
      wires: [
        { signal: 'I0', points: [[88, 48], [272, 48]] },
        { signal: 'I1', points: [[88, 150], [272, 150]] },
        { signal: 'S', points: [[88, 204], [252, 204], [252, 174], [272, 174]] },
        { signal: 'S', points: [[106, 204], [106, 102], [132, 102]] },
        { signal: 'gNotS', points: [[228, 102], [252, 102], [252, 72], [272, 72]] },
        { signal: 'gAnd0', points: [[368, 60], [390, 60], [390, 99], [412, 99]] },
        { signal: 'gAnd1', points: [[368, 162], [390, 162], [390, 123], [412, 123]] },
        { signal: 'gOr', points: [[508, 111], [520, 111]] }
      ]
    };
  }

  function buildMux4x1Spec() {
    return {
      id: 'exp8-mux-4x1',
      title: '4×1 Multiplexer (Gate-Level)',
      expression: "Y = S1̅·S0̅·I0 + S1̅·S0·I1 + S1·S0̅·I2 + S1·S0·I3",
      width: 740,
      height: 474,
      inputs: [
        { id: 'I0', label: 'I0', x: 64, y: 38, defaultValue: 1 },
        { id: 'I1', label: 'I1', x: 64, y: 124, defaultValue: 0 },
        { id: 'I2', label: 'I2', x: 64, y: 210, defaultValue: 1 },
        { id: 'I3', label: 'I3', x: 64, y: 296, defaultValue: 0 },
        { id: 'S1', label: 'S1', pinLabel: 'MSB', x: 64, y: 356, defaultValue: 0 },
        { id: 'S0', label: 'S0', pinLabel: 'LSB', x: 64, y: 422, defaultValue: 0 }
      ],
      gates: [
        { id: 'gNotS1', type: 'NOT', caption: '7404 Inv1', x: 120, y: 326, scale: 1, in1: 'S1' },
        { id: 'gNotS0', type: 'NOT', caption: '7404 Inv2', x: 120, y: 392, scale: 1, in1: 'S0' },
        { id: 'gAnd0', type: 'AND', caption: 'S1̅·S0̅·I0', x: 340, y: 24, scale: 1, inputs: ['I0', 'gNotS1', 'gNotS0'], selectedWhen: function (v) { return !v.S1 && !v.S0; } },
        { id: 'gAnd1', type: 'AND', caption: 'S1̅·S0·I1', x: 340, y: 110, scale: 1, inputs: ['I1', 'gNotS1', 'S0'], selectedWhen: function (v) { return !v.S1 && !!v.S0; } },
        { id: 'gAnd2', type: 'AND', caption: 'S1·S0̅·I2', x: 340, y: 196, scale: 1, inputs: ['I2', 'S1', 'gNotS0'], selectedWhen: function (v) { return !!v.S1 && !v.S0; } },
        { id: 'gAnd3', type: 'AND', caption: 'S1·S0·I3', x: 340, y: 282, scale: 1, inputs: ['I3', 'S1', 'S0'], selectedWhen: function (v) { return !!v.S1 && !!v.S0; } },
        { id: 'gOr', type: 'OR', caption: '4-In OR (7432)', x: 520, y: 153, scale: 1, inputs: ['gAnd0', 'gAnd1', 'gAnd2', 'gAnd3'] }
      ],
      outputs: [
        { id: 'Y', label: 'Y', source: 'gOr', x: 682, y: 183 }
      ],
      junctions: [
        { signal: 'S1', x: 98, y: 356 },
        { signal: 'S0', x: 98, y: 422 },
        { signal: 'gNotS1', x: 242, y: 140 },
        { signal: 'S1', x: 266, y: 312 },
        { signal: 'gNotS0', x: 290, y: 242 },
        { signal: 'S0', x: 314, y: 328 }
      ],
      wires: [
        { signal: 'I0', points: [[88, 38], [340, 38]] },
        { signal: 'I1', points: [[88, 124], [340, 124]] },
        { signal: 'I2', points: [[88, 210], [340, 210]] },
        { signal: 'I3', points: [[88, 296], [340, 296]] },
        // S1 & S1'
        { signal: 'S1', points: [[88, 356], [120, 356]] },
        { signal: 'S1', points: [[98, 356], [98, 390], [266, 390], [266, 226], [340, 226]] },
        { signal: 'S1', points: [[266, 312], [340, 312]] },
        { signal: 'gNotS1', points: [[216, 356], [242, 356], [242, 54], [340, 54]] },
        { signal: 'gNotS1', points: [[242, 140], [340, 140]] },
        // S0 & S0'
        { signal: 'S0', points: [[88, 422], [120, 422]] },
        { signal: 'S0', points: [[98, 422], [98, 456], [314, 456], [314, 156], [340, 156]] },
        { signal: 'S0', points: [[314, 328], [340, 328]] },
        { signal: 'gNotS0', points: [[216, 422], [290, 422], [290, 70], [340, 70]] },
        { signal: 'gNotS0', points: [[290, 242], [340, 242]] },
        // AND outputs -> 4-input OR
        { signal: 'gAnd0', points: [[436, 54], [496, 54], [496, 165], [520, 165]] },
        { signal: 'gAnd1', points: [[436, 140], [478, 140], [478, 177], [520, 177]] },
        { signal: 'gAnd2', points: [[436, 226], [478, 226], [478, 189], [520, 189]] },
        { signal: 'gAnd3', points: [[436, 312], [496, 312], [496, 201], [520, 201]] },
        { signal: 'gOr', points: [[616, 183], [656, 183]] }
      ]
    };
  }

  function buildDecoder2x4GateSpec() {
    return {
      id: 'exp10-dec-gates',
      title: '2×4 Line Decoder (4 AND + 2 NOT, Active-High)',
      expression: 'Y0 = B̅·A̅  |  Y1 = B̅·A  |  Y2 = B·A̅  |  Y3 = B·A',
      width: 572,
      height: 368,
      inputs: [
        { id: 'B', label: 'B', pinLabel: 'MSB (7404)', x: 64, y: 200, defaultValue: 0 },
        { id: 'A', label: 'A', pinLabel: 'LSB (7404)', x: 64, y: 300, defaultValue: 0 }
      ],
      gates: [
        { id: 'gNotB', type: 'NOT', caption: '7404 Inv1', x: 116, y: 170, scale: 1, in1: 'B' },
        { id: 'gNotA', type: 'NOT', caption: '7404 Inv2', x: 116, y: 270, scale: 1, in1: 'A' },
        { id: 'gY0', type: 'AND', caption: '7408 G1 (B̅·A̅)', x: 326, y: 22, scale: 1, in1: 'gNotB', in2: 'gNotA' },
        { id: 'gY1', type: 'AND', caption: '7408 G2 (B̅·A)', x: 326, y: 102, scale: 1, in1: 'gNotB', in2: 'A' },
        { id: 'gY2', type: 'AND', caption: '7408 G3 (B·A̅)', x: 326, y: 182, scale: 1, in1: 'B', in2: 'gNotA' },
        { id: 'gY3', type: 'AND', caption: '7408 G4 (B·A)', x: 326, y: 262, scale: 1, in1: 'B', in2: 'A' }
      ],
      outputs: [
        { id: 'Y0', label: 'Y0', source: 'gY0', x: 492, y: 52 },
        { id: 'Y1', label: 'Y1', source: 'gY1', x: 492, y: 132 },
        { id: 'Y2', label: 'Y2', source: 'gY2', x: 492, y: 212 },
        { id: 'Y3', label: 'Y3', source: 'gY3', x: 492, y: 292 }
      ],
      junctions: [
        { signal: 'B', x: 96, y: 200 },
        { signal: 'gNotB', x: 232, y: 120 },
        { signal: 'B', x: 256, y: 280 },
        { signal: 'A', x: 96, y: 300 },
        { signal: 'gNotA', x: 280, y: 224 },
        { signal: 'A', x: 304, y: 304 }
      ],
      wires: [
        // B & B'
        { signal: 'B', points: [[88, 200], [116, 200]] },
        { signal: 'B', points: [[96, 200], [96, 244], [256, 244], [256, 200], [326, 200]] },
        { signal: 'B', points: [[256, 244], [256, 280], [326, 280]] },
        { signal: 'gNotB', points: [[212, 200], [232, 200], [232, 40], [326, 40]] },
        { signal: 'gNotB', points: [[232, 120], [326, 120]] },
        // A & A'
        { signal: 'A', points: [[88, 300], [116, 300]] },
        { signal: 'A', points: [[96, 300], [96, 344], [304, 344], [304, 144], [326, 144]] },
        { signal: 'A', points: [[304, 304], [326, 304]] },
        { signal: 'gNotA', points: [[212, 300], [280, 300], [280, 64], [326, 64]] },
        { signal: 'gNotA', points: [[280, 224], [326, 224]] },
        // Outputs
        { signal: 'gY0', points: [[422, 52], [466, 52]] },
        { signal: 'gY1', points: [[422, 132], [466, 132]] },
        { signal: 'gY2', points: [[422, 212], [466, 212]] },
        { signal: 'gY3', points: [[422, 292], [466, 292]] }
      ]
    };
  }

  global.DELabCircuits = {
    buildTiedNotSpec: buildTiedNotSpec,
    buildTwoGateUniversalSpec: buildTwoGateUniversalSpec,
    buildThreeGateDeMorganSpec: buildThreeGateDeMorganSpec,
    buildStandardCompareSpec: buildStandardCompareSpec,
    buildHalfAdderSpec: buildHalfAdderSpec,
    buildFullAdderSpec: buildFullAdderSpec,
    buildHalfSubtractorSpec: buildHalfSubtractorSpec,
    buildFullSubtractorSpec: buildFullSubtractorSpec,
    buildMux2x1Spec: buildMux2x1Spec,
    buildMux4x1Spec: buildMux4x1Spec,
    buildDecoder2x4GateSpec: buildDecoder2x4GateSpec
  };
})(window);

