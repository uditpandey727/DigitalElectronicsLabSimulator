(function (global) {
  'use strict';

  function makeQuadStandardPins(gateName) {
    return [
      { pin: 1, name: '1A', role: 'input', gate: 1, desc: 'Gate 1 (' + gateName + ') Input A' },
      { pin: 2, name: '1B', role: 'input', gate: 1, desc: 'Gate 1 (' + gateName + ') Input B' },
      { pin: 3, name: '1Y', role: 'output', gate: 1, desc: 'Gate 1 (' + gateName + ') Output Y' },
      { pin: 4, name: '2A', role: 'input', gate: 2, desc: 'Gate 2 (' + gateName + ') Input A' },
      { pin: 5, name: '2B', role: 'input', gate: 2, desc: 'Gate 2 (' + gateName + ') Input B' },
      { pin: 6, name: '2Y', role: 'output', gate: 2, desc: 'Gate 2 (' + gateName + ') Output Y' },
      { pin: 7, name: 'GND', role: 'gnd', gate: null, desc: 'Ground reference (0V). Connect before applying inputs.' },
      { pin: 8, name: '3Y', role: 'output', gate: 3, desc: 'Gate 3 (' + gateName + ') Output Y' },
      { pin: 9, name: '3A', role: 'input', gate: 3, desc: 'Gate 3 (' + gateName + ') Input A' },
      { pin: 10, name: '3B', role: 'input', gate: 3, desc: 'Gate 3 (' + gateName + ') Input B' },
      { pin: 11, name: '4Y', role: 'output', gate: 4, desc: 'Gate 4 (' + gateName + ') Output Y' },
      { pin: 12, name: '4A', role: 'input', gate: 4, desc: 'Gate 4 (' + gateName + ') Input A' },
      { pin: 13, name: '4B', role: 'input', gate: 4, desc: 'Gate 4 (' + gateName + ') Input B' },
      { pin: 14, name: 'VCC', role: 'vcc', gate: null, desc: 'Positive power supply (+5V DC regulated for 74xx/74LSxx TTL).' }
    ];
  }

  /**
   * Verified strictly against user-provided IC DATA and TI 74LS datasheets.
   */
  var IC_CATALOG = {
    '7400': {
      code: '7400',
      fullName: '7400 — Quad 2-Input NAND Gate',
      shortTitle: 'Quad NAND',
      gateType: 'NAND',
      pinCount: 14,
      vccVoltage: '+5V (4.75V–5.25V)',
      note: 'Standard quad layout: inputs on pins 1–2, output on pin 3 for Gate 1.',
      pins: makeQuadStandardPins('NAND')
    },
    '7402': {
      code: '7402',
      fullName: '7402 — Quad 2-Input NOR Gate',
      shortTitle: 'Quad NOR',
      gateType: 'NOR',
      pinCount: 14,
      vccVoltage: '+5V (4.75V–5.25V)',
      warning: 'Reversed pinout alert! On 7402, Pin 1 is Output (1Y) and Pins 2, 3 are Inputs (1A, 1B) — opposite of 7400/7408/7432/7486.',
      note: 'Always double-check 7402 before powering on: outputs sit on pins 1, 4, 10, 13.',
      pins: [
        { pin: 1, name: '1Y', role: 'output', gate: 1, desc: 'Gate 1 (NOR) Output Y — NOTE: Pin 1 is an OUTPUT on 7402!' },
        { pin: 2, name: '1A', role: 'input', gate: 1, desc: 'Gate 1 (NOR) Input A' },
        { pin: 3, name: '1B', role: 'input', gate: 1, desc: 'Gate 1 (NOR) Input B' },
        { pin: 4, name: '2Y', role: 'output', gate: 2, desc: 'Gate 2 (NOR) Output Y' },
        { pin: 5, name: '2A', role: 'input', gate: 2, desc: 'Gate 2 (NOR) Input A' },
        { pin: 6, name: '2B', role: 'input', gate: 2, desc: 'Gate 2 (NOR) Input B' },
        { pin: 7, name: 'GND', role: 'gnd', gate: null, desc: 'Ground reference (0V). Connect to negative/ground rail.' },
        { pin: 8, name: '3A', role: 'input', gate: 3, desc: 'Gate 3 (NOR) Input A' },
        { pin: 9, name: '3B', role: 'input', gate: 3, desc: 'Gate 3 (NOR) Input B' },
        { pin: 10, name: '3Y', role: 'output', gate: 3, desc: 'Gate 3 (NOR) Output Y' },
        { pin: 11, name: '4A', role: 'input', gate: 4, desc: 'Gate 4 (NOR) Input A' },
        { pin: 12, name: '4B', role: 'input', gate: 4, desc: 'Gate 4 (NOR) Input B' },
        { pin: 13, name: '4Y', role: 'output', gate: 4, desc: 'Gate 4 (NOR) Output Y' },
        { pin: 14, name: 'VCC', role: 'vcc', gate: null, desc: 'Positive power supply (+5V DC regulated for 74xx/74LSxx TTL).' }
      ]
    },
    '7404': {
      code: '7404',
      fullName: '7404 — Hex Inverter (NOT Gate)',
      shortTitle: 'Hex NOT',
      gateType: 'NOT',
      pinCount: 14,
      vccVoltage: '+5V (4.75V–5.25V)',
      note: 'Contains 6 independent single-input inverters. Left side alternates A,Y downward; right side alternates Y,A upward.',
      pins: [
        { pin: 1, name: '1A', role: 'input', gate: 1, desc: 'Inverter 1 Input A' },
        { pin: 2, name: '1Y', role: 'output', gate: 1, desc: 'Inverter 1 Output Y (inverted 1A)' },
        { pin: 3, name: '2A', role: 'input', gate: 2, desc: 'Inverter 2 Input A' },
        { pin: 4, name: '2Y', role: 'output', gate: 2, desc: 'Inverter 2 Output Y (inverted 2A)' },
        { pin: 5, name: '3A', role: 'input', gate: 3, desc: 'Inverter 3 Input A' },
        { pin: 6, name: '3Y', role: 'output', gate: 3, desc: 'Inverter 3 Output Y (inverted 3A)' },
        { pin: 7, name: 'GND', role: 'gnd', gate: null, desc: 'Ground reference (0V). Connect to ground rail.' },
        { pin: 8, name: '4Y', role: 'output', gate: 4, desc: 'Inverter 4 Output Y (inverted 4A)' },
        { pin: 9, name: '4A', role: 'input', gate: 4, desc: 'Inverter 4 Input A' },
        { pin: 10, name: '5Y', role: 'output', gate: 5, desc: 'Inverter 5 Output Y (inverted 5A)' },
        { pin: 11, name: '5A', role: 'input', gate: 5, desc: 'Inverter 5 Input A' },
        { pin: 12, name: '6Y', role: 'output', gate: 6, desc: 'Inverter 6 Output Y (inverted 6A)' },
        { pin: 13, name: '6A', role: 'input', gate: 6, desc: 'Inverter 6 Input A' },
        { pin: 14, name: 'VCC', role: 'vcc', gate: null, desc: 'Positive power supply (+5V DC regulated for 74xx/74LSxx TTL).' }
      ]
    },
    '7408': {
      code: '7408',
      fullName: '7408 — Quad 2-Input AND Gate',
      shortTitle: 'Quad AND',
      gateType: 'AND',
      pinCount: 14,
      vccVoltage: '+5V (4.75V–5.25V)',
      note: 'Standard quad layout: inputs on pins 1–2, output on pin 3 for Gate 1.',
      pins: makeQuadStandardPins('AND')
    },
    '7432': {
      code: '7432',
      fullName: '7432 — Quad 2-Input OR Gate',
      shortTitle: 'Quad OR',
      gateType: 'OR',
      pinCount: 14,
      vccVoltage: '+5V (4.75V–5.25V)',
      note: 'Standard quad layout: inputs on pins 1–2, output on pin 3 for Gate 1.',
      pins: makeQuadStandardPins('OR')
    },
    '7486': {
      code: '7486',
      fullName: '7486 — Quad 2-Input XOR Gate',
      shortTitle: 'Quad XOR',
      gateType: 'XOR',
      pinCount: 14,
      vccVoltage: '+5V (4.75V–5.25V)',
      note: 'Standard quad layout: inputs on pins 1–2, output on pin 3 for Gate 1.',
      pins: makeQuadStandardPins('XOR')
    },
    '7483': {
      code: '7483',
      fullName: '7483 — 4-Bit Binary Full Adder',
      shortTitle: '4-Bit Adder',
      gateType: '4-BIT ADDER',
      pinCount: 16,
      vccVoltage: '+5V (4.75V–5.25V)',
      warning: 'Non-standard power pins! On IC 7483, Pin 5 is VCC (+5V) and Pin 12 is GND (NOT corner pins 16 & 8!).',
      note: 'Adds A4..A1 + B4..B1 + C0 to produce S4..S1 and C4 with internal carry look-ahead/ripple.',
      pins: [
        { pin: 1, name: 'A4', role: 'input', gate: 4, desc: 'Operand A Bit 4 (MSB)' },
        { pin: 2, name: 'S3', role: 'output', gate: 3, desc: 'Sum Output Bit 3' },
        { pin: 3, name: 'A3', role: 'input', gate: 3, desc: 'Operand A Bit 3' },
        { pin: 4, name: 'B3', role: 'input', gate: 3, desc: 'Operand B Bit 3' },
        { pin: 5, name: 'VCC', role: 'vcc', gate: null, desc: 'Positive power supply (+5V DC). NOTE: Pin 5, not Pin 16!' },
        { pin: 6, name: 'S2', role: 'output', gate: 2, desc: 'Sum Output Bit 2' },
        { pin: 7, name: 'B2', role: 'input', gate: 2, desc: 'Operand B Bit 2' },
        { pin: 8, name: 'A2', role: 'input', gate: 2, desc: 'Operand A Bit 2' },
        { pin: 9, name: 'S1', role: 'output', gate: 1, desc: 'Sum Output Bit 1 (LSB)' },
        { pin: 10, name: 'A1', role: 'input', gate: 1, desc: 'Operand A Bit 1 (LSB)' },
        { pin: 11, name: 'B1', role: 'input', gate: 1, desc: 'Operand B Bit 1 (LSB)' },
        { pin: 12, name: 'GND', role: 'gnd', gate: null, desc: 'Ground reference (0V). NOTE: Pin 12, not Pin 8!' },
        { pin: 13, name: 'C0', role: 'input', gate: 1, desc: 'Carry Input C0 (LSB carry-in)' },
        { pin: 14, name: 'C4', role: 'output', gate: 4, desc: 'Carry Output C4 (MSB carry-out)' },
        { pin: 15, name: 'S4', role: 'output', gate: 4, desc: 'Sum Output Bit 4 (MSB)' },
        { pin: 16, name: 'B4', role: 'input', gate: 4, desc: 'Operand B Bit 4 (MSB)' }
      ]
    },
    '7411': {
      code: '7411',
      fullName: '7411 — Triple 3-Input AND Gate',
      shortTitle: 'Triple 3-IN AND',
      gateType: 'AND',
      inputsPerGate: 3,
      pinCount: 14,
      vccVoltage: '+5V (4.75V–5.25V)',
      note: 'Contains three 3-input AND gates. Note Gate 1 spans Pins 1, 2 (left) and 13, 12 (right)!',
      pins: [
        { pin: 1, name: '1A', role: 'input', gate: 1, desc: 'Gate 1 (3-input AND) Input A' },
        { pin: 2, name: '1B', role: 'input', gate: 1, desc: 'Gate 1 (3-input AND) Input B' },
        { pin: 3, name: '2A', role: 'input', gate: 2, desc: 'Gate 2 (3-input AND) Input A' },
        { pin: 4, name: '2B', role: 'input', gate: 2, desc: 'Gate 2 (3-input AND) Input B' },
        { pin: 5, name: '2C', role: 'input', gate: 2, desc: 'Gate 2 (3-input AND) Input C' },
        { pin: 6, name: '2Y', role: 'output', gate: 2, desc: 'Gate 2 (3-input AND) Output Y' },
        { pin: 7, name: 'GND', role: 'gnd', gate: null, desc: 'Ground reference (0V).' },
        { pin: 8, name: '3Y', role: 'output', gate: 3, desc: 'Gate 3 (3-input AND) Output Y' },
        { pin: 9, name: '3A', role: 'input', gate: 3, desc: 'Gate 3 (3-input AND) Input A' },
        { pin: 10, name: '3B', role: 'input', gate: 3, desc: 'Gate 3 (3-input AND) Input B' },
        { pin: 11, name: '3C', role: 'input', gate: 3, desc: 'Gate 3 (3-input AND) Input C' },
        { pin: 12, name: '1Y', role: 'output', gate: 1, desc: 'Gate 1 (3-input AND) Output Y' },
        { pin: 13, name: '1C', role: 'input', gate: 1, desc: 'Gate 1 (3-input AND) Input C' },
        { pin: 14, name: 'VCC', role: 'vcc', gate: null, desc: 'Positive power supply (+5V DC).' }
      ]
    },
    '4017': {
      code: '4017',
      fullName: '4017 — CMOS Decade / Johnson Counter (10 Decoded Outputs)',
      shortTitle: 'Johnson Counter',
      gateType: 'DECADE',
      pinCount: 16,
      vccVoltage: '+5V (3V–15V CMOS)',
      warning: 'CMOS chip! Never leave input pins 13 (CLK INHIBIT), 14 (CLK), and 15 (RESET) floating.',
      note: '10 decoded outputs Q0–Q9 (one HIGH at a time). CO (Pin 12) is HIGH for Q0–Q4 and LOW for Q5–Q9.',
      pins: [
        { pin: 1, name: 'Q5', role: 'output', gate: null, desc: 'Decoded Output Q5 (HIGH on count 5)' },
        { pin: 2, name: 'Q1', role: 'output', gate: null, desc: 'Decoded Output Q1 (HIGH on count 1)' },
        { pin: 3, name: 'Q0', role: 'output', gate: null, desc: 'Decoded Output Q0 (HIGH on count 0 and on RESET)' },
        { pin: 4, name: 'Q2', role: 'output', gate: null, desc: 'Decoded Output Q2 (HIGH on count 2)' },
        { pin: 5, name: 'Q6', role: 'output', gate: null, desc: 'Decoded Output Q6 (HIGH on count 6)' },
        { pin: 6, name: 'Q7', role: 'output', gate: null, desc: 'Decoded Output Q7 (HIGH on count 7)' },
        { pin: 7, name: 'Q3', role: 'output', gate: null, desc: 'Decoded Output Q3 (HIGH on count 3)' },
        { pin: 8, name: 'VSS', role: 'gnd', gate: null, desc: 'VSS (GND): Ground reference (0V).' },
        { pin: 9, name: 'Q8', role: 'output', gate: null, desc: 'Decoded Output Q8 (HIGH on count 8)' },
        { pin: 10, name: 'Q4', role: 'output', gate: null, desc: 'Decoded Output Q4 (HIGH on count 4)' },
        { pin: 11, name: 'Q9', role: 'output', gate: null, desc: 'Decoded Output Q9 (HIGH on count 9)' },
        { pin: 12, name: 'CO', role: 'output', gate: null, desc: 'CO (Carry Out): HIGH during Q0–Q4, LOW during Q5–Q9 (1 pulse per 10 clocks)' },
        { pin: 13, name: 'CLK INHIBIT', role: 'input', gate: null, desc: 'CLK INHIBIT: Tie to GND to count; HIGH freezes counter' },
        { pin: 14, name: 'CLK', role: 'input', gate: null, desc: 'CLK: Rising-edge clock input (never leave floating)' },
        { pin: 15, name: 'RESET', role: 'input', gate: null, desc: 'RESET: Tie to GND to count; HIGH forces Q0 HIGH (all others LOW)' },
        { pin: 16, name: 'VDD', role: 'vcc', gate: null, desc: 'VDD (+5V): Positive supply voltage' }
      ]
    }
  };

  function roleBadgeMeta(role) {
    if (role === 'vcc') return { label: 'POWER (+5V)', cls: 'role-vcc', color: '#ef4444' };
    if (role === 'gnd') return { label: 'GROUND (0V)', cls: 'role-gnd', color: '#60a5fa' };
    if (role === 'output') return { label: 'OUTPUT PIN', cls: 'role-output', color: '#22c55e' };
    if (role === 'nc') return { label: 'NO CONNECT', cls: 'role-nc', color: '#64748b' };
    return { label: 'INPUT PIN', cls: 'role-input', color: '#22d3ee' };
  }

  function getPinByNumber(ic, pinNum) {
    for (var i = 0; i < ic.pins.length; i += 1) {
      if (ic.pins[i].pin === pinNum) return ic.pins[i];
    }
    return ic.pins[0];
  }

  /**
   * Mounts an interactive DIP IC Pinout SVG diagram + Inspector inside `container`.
   */
  function mountPinoutViewer(container, icCode, options) {
    var opts = options || {};
    var ic = IC_CATALOG[icCode];
    if (!ic) {
      container.textContent = 'IC data not found for ' + icCode;
      return;
    }

    var selectedPinNum = opts.initialPin || 1;
    var svgEl = global.DELabEngine.svgEl;

    container.innerHTML = '';

    // Optional alert banner (e.g., 7402 reversed pinout warning)
    if (ic.warning) {
      var warn = document.createElement('div');
      warn.className = 'callout callout-amber';
      warn.style.marginBottom = '14px';
      warn.innerHTML =
        '<div class="callout-title">Exam &amp; Lab Pinout Warning</div>' +
        '<div>' + ic.warning + '</div>';
      container.appendChild(warn);
    }

    var layout = document.createElement('div');
    layout.className = 'pinout-layout';

    // Left: DIP Package SVG Stage
    var stage = document.createElement('div');
    stage.className = 'dip-stage';

    var pinCount = ic.pinCount || 14;
    var halfCount = pinCount / 2;
    var extraH = (halfCount - 7) * 40;
    var vbW = 384;
    var vbH = 364 + extraH;

    var svg = svgEl('svg', {
      viewBox: '0 0 ' + vbW + ' ' + vbH,
      class: 'dip-svg',
      role: 'img',
      'aria-label': ic.fullName + ' ' + pinCount + '-pin DIP pinout diagram'
    });

    // Subtle board outline
    svg.appendChild(
      svgEl('rect', {
        x: 4,
        y: 4,
        width: vbW - 8,
        height: vbH - 8,
        rx: 10,
        fill: '#0a0f16',
        stroke: '#1e293b',
        'stroke-width': 1
      })
    );

    // Top label "TOP VIEW (Notch Up)"
    svg.appendChild(
      svgEl(
        'text',
        {
          x: vbW / 2,
          y: 20,
          'text-anchor': 'middle',
          fill: '#64748b',
          'font-family': 'ui-monospace, Menlo, Consolas, monospace',
          'font-size': '10',
          'letter-spacing': '0.08em'
        },
        'TOP VIEW · NOTCH AT TOP'
      )
    );

    // DIP IC Body (156px wide, centered at vbW/2 = 192 -> x=114..270)
    var bodyX = 114;
    var bodyW = 156;
    var bodyH = 306 + extraH;

    svg.appendChild(
      svgEl('rect', {
        x: bodyX,
        y: 30,
        width: bodyW,
        height: bodyH,
        rx: 8,
        fill: '#171f2b',
        stroke: '#475569',
        'stroke-width': 2
      })
    );

    // Inner bevel line
    svg.appendChild(
      svgEl('rect', {
        x: bodyX + 6,
        y: 36,
        width: bodyW - 12,
        height: bodyH - 12,
        rx: 5,
        fill: 'none',
        stroke: '#263244',
        'stroke-width': 1
      })
    );

    // Semicircular Notch at Top Center
    svg.appendChild(
      svgEl('path', {
        d: 'M ' + (vbW / 2 - 18) + ' 30 A 18 18 0 0 0 ' + (vbW / 2 + 18) + ' 30 Z',
        fill: '#0a0f16',
        stroke: '#475569',
        'stroke-width': 1.8
      })
    );

    // Pin 1 physical dot at top-left of package
    svg.appendChild(
      svgEl('circle', {
        cx: bodyX + 18,
        cy: 50,
        r: 4.5,
        fill: '#334155',
        stroke: '#94a3b8',
        'stroke-width': 1.2
      })
    );
    svg.appendChild(
      svgEl(
        'text',
        {
          x: bodyX + 27,
          y: 53.5,
          fill: '#94a3b8',
          'font-family': 'ui-monospace, Menlo, Consolas, monospace',
          'font-size': '9.5',
          'font-weight': '700'
        },
        'PIN 1'
      )
    );

    // Silkscreen text inside chip body
    var silkY = 162 + extraH / 2;
    svg.appendChild(
      svgEl(
        'text',
        {
          x: vbW / 2,
          y: silkY,
          'text-anchor': 'middle',
          fill: '#e2e8f0',
          'font-family': 'ui-monospace, Menlo, Consolas, monospace',
          'font-size': '21',
          'font-weight': '800',
          'letter-spacing': '0.05em'
        },
        'IC ' + ic.code
      )
    );

    svg.appendChild(
      svgEl(
        'text',
        {
          x: vbW / 2,
          y: silkY + 22,
          'text-anchor': 'middle',
          fill: '#94a3b8',
          'font-family': 'ui-monospace, Menlo, Consolas, monospace',
          'font-size': '11',
          'font-weight': '600'
        },
        ic.shortTitle.toUpperCase()
      )
    );

    svg.appendChild(
      svgEl(
        'text',
        {
          x: vbW / 2,
          y: silkY + 42,
          'text-anchor': 'middle',
          fill: '#64748b',
          'font-family': 'ui-monospace, Menlo, Consolas, monospace',
          'font-size': '10'
        },
        pinCount + '-PIN DIP'
      )
    );

    // Counter-clockwise indicator arrow at bottom
    var ccwY = 345 + extraH;
    svg.appendChild(
      svgEl('path', {
        d: 'M ' + (vbW / 2 - 32) + ' ' + ccwY + ' Q ' + vbW / 2 + ' ' + (ccwY + 11) + ' ' + (vbW / 2 + 32) + ' ' + ccwY,
        fill: 'none',
        stroke: '#475569',
        'stroke-width': 1.4
      })
    );
    svg.appendChild(
      svgEl('polygon', {
        points: (vbW / 2 + 34) + ',' + (ccwY - 1) + ' ' + (vbW / 2 + 26) + ',' + (ccwY - 3) + ' ' + (vbW / 2 + 28) + ',' + (ccwY + 4),
        fill: '#64748b'
      })
    );
    svg.appendChild(
      svgEl(
        'text',
        {
          x: vbW / 2,
          y: ccwY + 13,
          'text-anchor': 'middle',
          fill: '#64748b',
          'font-family': 'ui-monospace, Menlo, Consolas, monospace',
          'font-size': '9.2'
        },
        'NUMBERED COUNTER-CLOCKWISE'
      )
    );

    // Render pins counter-clockwise: 1..half on left (top->bottom), pinCount..half+1 on right (top->bottom)
    var pinNodes = {};
    var startY = 64;
    var stepY = 40;

    ic.pins.forEach(function (pinData) {
      var isLeft = pinData.pin <= halfCount;
      var rowIdx = isLeft ? pinData.pin - 1 : pinCount - pinData.pin;
      var cy = startY + rowIdx * stepY;

      var roleInfo = roleBadgeMeta(pinData.role);
      var group = svgEl('g', {
        class: 'dip-pin-group',
        tabindex: '0',
        role: 'button',
        'aria-label': 'Pin ' + pinData.pin + ' ' + pinData.name + ': ' + pinData.desc
      });

      // Touch hitbox
      group.appendChild(
        svgEl('rect', {
          x: isLeft ? 8 : 266,
          y: cy - 17,
          width: 110,
          height: 34,
          fill: 'transparent'
        })
      );

      // Metal pin lead
      var padX = isLeft ? bodyX - 38 : bodyX + bodyW;
      var pad = svgEl('rect', {
        x: padX,
        y: cy - 11,
        width: 38,
        height: 22,
        rx: 3,
        fill: '#1e293b',
        stroke: '#64748b',
        'stroke-width': 1.6,
        class: 'dip-pin-pad'
      });
      group.appendChild(pad);

      // Pin number inside metal pad
      var numText = svgEl(
        'text',
        {
          x: padX + 19,
          y: cy + 4.5,
          'text-anchor': 'middle',
          fill: '#e2e8f0',
          'font-family': 'ui-monospace, Menlo, Consolas, monospace',
          'font-size': '11.5',
          'font-weight': '700'
        },
        pinData.pin
      );
      group.appendChild(numText);

      // Pin function label outside pin (VCC, GND, Select, 1Y0, ...)
      var labelX = isLeft ? padX - 8 : padX + 46;
      var fnLabel = svgEl(
        'text',
        {
          x: labelX,
          y: cy + 4.5,
          'text-anchor': isLeft ? 'end' : 'start',
          fill: roleInfo.color,
          'font-family': 'ui-monospace, Menlo, Consolas, monospace',
          'font-size': pinData.name.length >= 9 ? '9.5' : pinData.name.length >= 6 ? '11' : '12.5',
          'font-weight': '700'
        },
        pinData.name
      );
      group.appendChild(fnLabel);

      // Tiny dot inside IC edge showing role color
      var innerDot = svgEl('circle', {
        cx: isLeft ? bodyX + 7 : bodyX + bodyW - 7,
        cy: cy,
        r: 3,
        fill: roleInfo.color,
        opacity: '0.75'
      });
      group.appendChild(innerDot);

      function selectThisPin() {
        selectedPinNum = pinData.pin;
        updateSelection();
      }

      group.addEventListener('click', selectThisPin);
      group.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          selectThisPin();
        }
      });

      svg.appendChild(group);
      pinNodes[pinData.pin] = {
        data: pinData,
        pad: pad,
        numText: numText,
        fnLabel: fnLabel,
        innerDot: innerDot
      };
    });

    stage.appendChild(svg);

    var tapHint = document.createElement('p');
    tapHint.className = 'tt-hint';
    tapHint.style.textAlign = 'center';
    tapHint.textContent = 'Tap any pin on the chip to inspect its function and sibling gate pins.';
    stage.appendChild(tapHint);

    layout.appendChild(stage);

    // Right: Pin Inspector Card
    var inspector = document.createElement('div');
    inspector.className = 'pin-inspector';

    var inspHead = document.createElement('div');
    inspHead.className = 'pin-inspector-head';

    var pinTitleEl = document.createElement('span');
    pinTitleEl.className = 'pin-number-badge';

    var roleBadgeEl = document.createElement('span');
    roleBadgeEl.className = 'pin-role-badge';

    inspHead.appendChild(pinTitleEl);
    inspHead.appendChild(roleBadgeEl);
    inspector.appendChild(inspHead);

    var descEl = document.createElement('div');
    descEl.style.fontSize = '0.95rem';
    descEl.style.color = 'var(--text-primary)';
    inspector.appendChild(descEl);

    var siblingBox = document.createElement('div');
    siblingBox.className = 'callout';
    inspector.appendChild(siblingBox);

    var gatePreviewBox = document.createElement('div');
    gatePreviewBox.className = 'theory-symbol-box';
    gatePreviewBox.style.justifyContent = 'space-between';
    gatePreviewBox.style.flexWrap = 'wrap';
    gatePreviewBox.style.gap = '10px';
    gatePreviewBox.style.padding = '10px 14px';
    inspector.appendChild(gatePreviewBox);

    var quickHeading = document.createElement('div');
    quickHeading.style.fontFamily = 'var(--font-mono)';
    quickHeading.style.fontSize = '0.75rem';
    quickHeading.style.color = 'var(--text-muted)';
    quickHeading.style.textTransform = 'uppercase';
    quickHeading.textContent = 'All ' + pinCount + ' Pins (Tap to highlight)';
    inspector.appendChild(quickHeading);

    var quickGrid = document.createElement('div');
    quickGrid.className = 'pin-table-mini';
    var quickBtns = {};

    // Order quick chips cleanly in DIP left-right pairs (1|N, 2|N-1, ...)
    for (var p = 1; p <= halfCount; p += 1) {
      [p, pinCount + 1 - p].forEach(function (pinIdx) {
        var pd = getPinByNumber(ic, pinIdx);
        var chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'pin-quick-chip';
        chip.innerHTML =
          '<span>P' + pd.pin + '</span><strong>' + pd.name + '</strong>';
        chip.addEventListener('click', function () {
          selectedPinNum = pd.pin;
          updateSelection();
        });
        quickBtns[pd.pin] = chip;
        quickGrid.appendChild(chip);
      });
    }
    inspector.appendChild(quickGrid);

    layout.appendChild(inspector);
    container.appendChild(layout);

    function updateSelection() {
      var activePin = getPinByNumber(ic, selectedPinNum);
      var activeRole = roleBadgeMeta(activePin.role);

      // Update SVG pads
      ic.pins.forEach(function (pd) {
        var ref = pinNodes[pd.pin];
        var isSelected = pd.pin === activePin.pin;
        var isSameGate =
          activePin.gate !== null && pd.gate === activePin.gate && pd.pin !== activePin.pin;

        if (isSelected) {
          ref.pad.setAttribute('fill', '#f59e0b');
          ref.pad.setAttribute('stroke', '#fde68a');
          ref.pad.setAttribute('stroke-width', '2.2');
          ref.numText.setAttribute('fill', '#111827');
          ref.innerDot.setAttribute('opacity', '1');
          ref.innerDot.setAttribute('r', '4.2');
        } else if (isSameGate) {
          ref.pad.setAttribute('fill', '#123022');
          ref.pad.setAttribute('stroke', '#22c55e');
          ref.pad.setAttribute('stroke-width', '1.8');
          ref.numText.setAttribute('fill', '#86efac');
          ref.innerDot.setAttribute('opacity', '1');
          ref.innerDot.setAttribute('r', '3.5');
        } else {
          ref.pad.setAttribute('fill', '#1e293b');
          ref.pad.setAttribute('stroke', '#64748b');
          ref.pad.setAttribute('stroke-width', '1.5');
          ref.numText.setAttribute('fill', '#e2e8f0');
          ref.innerDot.setAttribute('opacity', '0.7');
          ref.innerDot.setAttribute('r', '2.8');
        }

        if (quickBtns[pd.pin]) {
          quickBtns[pd.pin].classList.toggle('is-selected', isSelected);
        }
      });

      // Update Inspector Text
      pinTitleEl.textContent = 'PIN ' + activePin.pin + ' — ' + activePin.name;
      roleBadgeEl.className = 'pin-role-badge ' + activeRole.cls;
      roleBadgeEl.textContent = activeRole.label;
      descEl.textContent = activePin.desc;

      if (activePin.gate !== null) {
        var gatePins = ic.pins.filter(function (x) {
          return x.gate === activePin.gate;
        });
        var pinSummary = gatePins
          .map(function (gp) {
            return 'Pin ' + gp.pin + ' (' + gp.name + ')';
          })
          .join(' · ');

        siblingBox.className = 'callout callout-green';
        siblingBox.innerHTML =
          '<div class="callout-title">Section / Group ' +
          activePin.gate +
          ' Pins (Highlighted in Green on Chip)</div>' +
          '<div class="mono" style="font-size:0.84rem">' +
          pinSummary +
          '</div>';

        if (global.DELabEngine.GATE_META[ic.gateType]) {
          gatePreviewBox.style.display = 'flex';
          gatePreviewBox.innerHTML = '';
          var leftMeta = document.createElement('div');
          leftMeta.style.fontFamily = 'var(--font-mono)';
          leftMeta.style.fontSize = '0.8rem';
          leftMeta.innerHTML =
            '<div style="color:var(--text-primary);font-weight:700">' +
            ic.gateType +
            ' Gate #' +
            activePin.gate +
            '</div>' +
            '<div style="color:var(--text-secondary);margin-top:3px">' +
            ic.note +
            '</div>';
          gatePreviewBox.appendChild(leftMeta);
          gatePreviewBox.appendChild(
            global.DELabEngine.renderStandaloneGateSVG(ic.gateType, {
              width: 105,
              height: 62,
              outVal: activePin.role === 'output' ? 1 : 0
            })
          );
        } else {
          gatePreviewBox.style.display = 'none';
        }
      } else {
        var vccPinObj = ic.pins.filter(function (x) { return x.role === 'vcc'; })[0];
        var gndPinObj = ic.pins.filter(function (x) { return x.role === 'gnd'; })[0];
        var railTitle = activePin.role === 'nc' ? 'No Internal Connection' : 'Power Supply Rail';
        var railMsg = activePin.role === 'vcc'
          ? 'Recommended VCC: ' + ic.vccVoltage + ' on Pin ' + (vccPinObj ? vccPinObj.pin : '?') + '. Never exceed +5.5V on standard 74/74LS ICs.'
          : activePin.role === 'gnd'
            ? 'Ground pin (0V) on Pin ' + (gndPinObj ? gndPinObj.pin : '?') + '. All logic signals are referenced to this pin.'
            : 'Leave NC pins unconnected on the breadboard. ' + ic.note;
        siblingBox.className = 'callout';
        siblingBox.innerHTML =
          '<div class="callout-title" style="color:var(--text-secondary)">' + railTitle + '</div>' +
          '<div style="font-size:0.86rem">' +
          railMsg +
          '</div>';
        gatePreviewBox.style.display = 'none';
      }
    }

    updateSelection();
  }

  global.DELabPinout = {
    IC_CATALOG: IC_CATALOG,
    mountPinoutViewer: mountPinoutViewer
  };
})(window);
