(function (global) {
  'use strict';

  var TABS = [
    { id: 'aim', label: 'Aim' },
    { id: 'theory', label: 'Theory' },
    { id: 'circuit', label: 'Circuit (Interactive)' },
    { id: 'truth-table', label: 'Truth Table' },
    { id: 'pinout', label: 'IC Pinout' },
    { id: 'ic-map', label: 'IC Map' },
    { id: 'wiring', label: 'Wiring Steps' },
    { id: 'viva', label: 'Viva Q&A' }
  ];

  var EXP1_GATES = [
    {
      gateType: 'AND',
      ic: '7408',
      category: 'Basic Gate',
      expr: 'Y = A · B',
      icCaption: 'IC 7408 · Gate 1',
      pins: { in1: 'Pin 1 (1A)', in2: 'Pin 2 (1B)', out: 'Pin 3 (1Y)' },
      summary: 'Output is HIGH (1) only when ALL inputs are HIGH (1).',
      labNote: 'Quad 2-input AND IC. Connect Pin 14 to +5V and Pin 7 to GND.'
    },
    {
      gateType: 'OR',
      ic: '7432',
      category: 'Basic Gate',
      expr: 'Y = A + B',
      icCaption: 'IC 7432 · Gate 1',
      pins: { in1: 'Pin 1 (1A)', in2: 'Pin 2 (1B)', out: 'Pin 3 (1Y)' },
      summary: 'Output is HIGH (1) when ANY input is HIGH (1); LOW only when all inputs are 0.',
      labNote: 'Quad 2-input OR IC. Same pin layout as 7408 and 7400.'
    },
    {
      gateType: 'NOT',
      ic: '7404',
      category: 'Basic Gate',
      expr: 'Y = A̅',
      icCaption: 'IC 7404 · Inv 1',
      pins: { in1: 'Pin 1 (1A)', out: 'Pin 2 (1Y)' },
      summary: 'Inverts the single input: 0 becomes 1, and 1 becomes 0.',
      labNote: 'Hex Inverter IC (6 inverters inside). Uses Pin 1 (in) and Pin 2 (out) for Inverter 1.'
    },
    {
      gateType: 'NAND',
      ic: '7400',
      category: 'Universal Gate',
      expr: 'Y = (A · B)̅',
      icCaption: 'IC 7400 · Gate 1',
      pins: { in1: 'Pin 1 (1A)', in2: 'Pin 2 (1B)', out: 'Pin 3 (1Y)' },
      summary: 'Inverted AND: Output is LOW (0) only when BOTH inputs are HIGH (1).',
      labNote: 'Universal gate — any Boolean function (AND, OR, NOT, XOR) can be built using only 7400 ICs.'
    },
    {
      gateType: 'NOR',
      ic: '7402',
      category: 'Universal Gate',
      expr: 'Y = (A + B)̅',
      icCaption: 'IC 7402 · Gate 1',
      pins: { in1: 'Pin 2 (1A)', in2: 'Pin 3 (1B)', out: 'Pin 1 (1Y)' },
      summary: 'Inverted OR: Output is HIGH (1) only when BOTH inputs are LOW (0).',
      labNote: 'Careful! Unlike 7400/7408/7432/7486, Pin 1 on 7402 is OUTPUT (1Y), and Pins 2 & 3 are INPUTS (1A, 1B).'
    },
    {
      gateType: 'XOR',
      ic: '7486',
      category: 'Exclusive Gate',
      expr: 'Y = A ⊕ B',
      icCaption: 'IC 7486 · Gate 1',
      pins: { in1: 'Pin 1 (1A)', in2: 'Pin 2 (1B)', out: 'Pin 3 (1Y)' },
      summary: 'Output is HIGH (1) when the two inputs are DIFFERENT (0,1 or 1,0).',
      labNote: 'Also called an inequality detector or modulo-2 adder (used in Half Adder Sum).'
    }
  ];

  var EXPERIMENTS = [
    {
      id: 1,
      kind: 'basic',
      sidebarSub: '6 Gates · 6 ICs',
      code: 'EXP 01',
      title: 'Basic Logic Gates & ICs',
      shortTitle: 'Basic Logic Gates',
      subtitle: 'Verify truth tables of AND, OR, NOT, NAND, NOR & XOR gates using 74xx TTL ICs.',
      ready: true,
      ics: ['7400', '7402', '7404', '7408', '7432', '7486'],
      gates: EXP1_GATES,
      aim: {
        objective:
          'To study the logic symbols, pin configurations, and truth tables of basic gates (AND, OR, NOT), universal gates (NAND, NOR), and the exclusive-OR gate (XOR), and verify their operation using standard 14-pin 74-series TTL ICs.',
        outcomes: [
          'Identify Pin 1, VCC (Pin 14), and GND (Pin 7) on any 14-pin DIP IC using the top notch.',
          'Wire and test Gate 1 of ICs 7408, 7432, 7404, 7400, 7402, and 7486 on a breadboard or digital trainer kit.',
          'Spot the reversed pinout of IC 7402 (NOR) vs standard quad gate ICs (7400, 7408, 7432, 7486).'
        ],
        apparatus: [
          { item: 'Digital IC Trainer Kit / Solderless Breadboard', spec: 'With +5V DC supply, toggle switches & LEDs', qty: '1' },
          { item: 'IC 7408 (Quad 2-Input AND)', spec: '14-pin DIP, TTL +5V', qty: '1' },
          { item: 'IC 7432 (Quad 2-Input OR)', spec: '14-pin DIP, TTL +5V', qty: '1' },
          { item: 'IC 7404 (Hex Inverter / NOT)', spec: '14-pin DIP, TTL +5V', qty: '1' },
          { item: 'IC 7400 (Quad 2-Input NAND)', spec: '14-pin DIP, TTL +5V', qty: '1' },
          { item: 'IC 7402 (Quad 2-Input NOR)', spec: '14-pin DIP, TTL +5V', qty: '1' },
          { item: 'IC 7486 (Quad 2-Input XOR)', spec: '14-pin DIP, TTL +5V', qty: '1' },
          { item: 'Patch Cords / Jumper Wires', spec: 'Single-strand / pin-to-pin', qty: 'As req.' },
          { item: '330 Ω Resistors + LEDs (if bare breadboard)', spec: 'Current limiting for output LED', qty: '1–2' }
        ]
      },
      theory: {
        ttlLevels: [
          { label: 'Logic 0 (LOW)', voltage: '0.0V to 0.8V (input) / ≤ 0.4V (output)', note: 'Connected to GND rail' },
          { label: 'Logic 1 (HIGH)', voltage: '2.0V to 5.0V (input) / ≥ 2.4V (output)', note: 'Connected to +5V VCC rail' },
          { label: 'Supply VCC (Pin 14)', voltage: '+5.0V DC (±5%, 4.75V–5.25V)', note: 'Never exceed 5.5V on 74/74LS' },
          { label: 'Floating Input (TTL)', voltage: 'Reads as Logic 1 (HIGH)', note: 'Always tie test inputs to 0V or +5V!' }
        ],
        universalNote:
          'NAND (7400) and NOR (7402) are called Universal Gates because any basic gate (AND, OR, NOT) and therefore any combinational or sequential digital circuit can be constructed using only NAND gates or only NOR gates.'
      },
      wiringByFamily: {
        quadStandard: {
          label: '7408 / 7432 / 7400 / 7486 (Standard Quad)',
          ics: '7408 (AND), 7432 (OR), 7400 (NAND), 7486 (XOR)',
          steps: [
            { title: 'Place IC across center trench', detail: 'Turn OFF power. Align the IC notch toward the top/left reference and press the 14-pin DIP across the breadboard center divider so opposite pins are isolated.' },
            { title: 'Wire power rails FIRST', detail: 'Connect Pin 14 (top-right) to +5V VCC rail and Pin 7 (bottom-left) to GND (0V) rail.' },
            { title: 'Wire Logic Inputs (Gate 1)', detail: 'Connect Input Switch A to Pin 1 (1A) and Input Switch B to Pin 2 (1B).' },
            { title: 'Wire Output Indicator', detail: 'Connect Pin 3 (1Y) to an LED indicator on the trainer kit (or LED anode → Pin 3, cathode → 330 Ω resistor → GND).' },
            { title: 'Power ON & Verify Truth Table', detail: 'Switch ON +5V supply. Test A,B = 00, 01, 10, 11 and confirm the LED matches the truth table.' }
          ]
        },
        quadNor: {
          label: '7402 NOR (Reversed Pinout!)',
          ics: '7402 (Quad 2-Input NOR)',
          steps: [
            { title: 'Place IC 7402 across center trench', detail: 'Turn OFF power. Confirm chip marking reads 7402/74LS02 and orient the notch at the top.' },
            { title: 'Wire power rails FIRST', detail: 'Connect Pin 14 to +5V VCC and Pin 7 to GND (0V).' },
            { title: 'Wire Logic Inputs (Pins 2 & 3!)', detail: 'Unlike 7400/7408, connect Input Switch A to Pin 2 (1A) and Input Switch B to Pin 3 (1B).' },
            { title: 'Wire Output Indicator (Pin 1!)', detail: 'Connect Pin 1 (1Y) to the output LED indicator. Do NOT connect a switch to Pin 1—that shorts the output!' },
            { title: 'Power ON & Verify NOR Table', detail: 'Switch ON +5V. Output LED should glow ONLY when A = 0 and B = 0.' }
          ]
        },
        hexNot: {
          label: '7404 NOT (Hex Inverter)',
          ics: '7404 (Hex Inverter)',
          steps: [
            { title: 'Place IC 7404 across center trench', detail: 'Turn OFF power. Orient the notch at the top across the breadboard center gap.' },
            { title: 'Wire power rails FIRST', detail: 'Connect Pin 14 to +5V VCC and Pin 7 to GND (0V).' },
            { title: 'Wire Single Input (Inverter 1)', detail: 'Connect Input Switch A to Pin 1 (1A). Only one input is needed per NOT gate.' },
            { title: 'Wire Output Indicator', detail: 'Connect Pin 2 (1Y) to the output LED indicator.' },
            { title: 'Power ON & Verify Inversion', detail: 'Switch ON +5V. When A = 0, LED turns ON (Y = 1); when A = 1, LED turns OFF (Y = 0).' }
          ]
        }
      },
      viva: [
        {
          q: 'Which gates are called Basic Gates, and which are Universal Gates?',
          a: 'AND (7408), OR (7432), and NOT (7404) are Basic Gates. NAND (7400) and NOR (7402) are Universal Gates because any Boolean function or basic gate can be realized using only NAND gates or only NOR gates.'
        },
        {
          q: 'Why is the pinout of IC 7402 (NOR) different from 7400, 7408, 7432, and 7486?',
          a: 'On 7400/7408/7432/7486, Gate 1 uses Pin 1 (1A), Pin 2 (1B), Pin 3 (1Y). On IC 7402 (NOR), Pin 1 is Output (1Y) and Pins 2, 3 are Inputs (1A, 1B), mirroring across the chip (Pins 8, 9 are inputs and Pin 10 is output for Gate 3). This comes from the internal silicon layout of early TTL NOR cells—and examiners love asking about it!'
        },
        {
          q: 'How do you identify Pin 1 and count pins on a 14-pin DIP IC?',
          a: 'Hold the IC looking down at the top with the semicircular notch facing up (or away from you). Pin 1 is at the top-left (often also marked with a dot). Count straight down the left side (1 to 7), then cross to the bottom-right and count upward counter-clockwise (8 to 14). Pin 7 is GND and Pin 14 is VCC.'
        },
        {
          q: 'What are the standard logic voltage levels for 5V TTL ICs (74xx / 74LSxx)?',
          a: 'Recommended VCC is +5V (4.75V–5.25V). An input voltage ≤ 0.8V is recognized as Logic 0 (LOW), and ≥ 2.0V is recognized as Logic 1 (HIGH). Output LOW is ≤ 0.4V and Output HIGH is ≥ 2.4V.'
        },
        {
          q: 'What happens if an input pin on a 74xx TTL IC is left open (floating)?',
          a: 'In TTL logic, an unconnected (floating) input behaves like a Logic 1 (HIGH) because of the input multi-emitter transistor structure. However, it picks up noise easily—always tie test inputs explicitly to 0V or +5V.'
        },
        {
          q: 'How many gates are inside IC 7404 vs IC 7400?',
          a: 'IC 7404 (Hex Inverter) has 6 independent 1-input NOT gates (Pins 1–6 and 8–13). IC 7400 (Quad NAND) has 4 independent 2-input NAND gates.'
        },
        {
          q: 'How can you use a 2-input NAND gate (7400) or NOR gate (7402) as a NOT gate?',
          a: 'Tie both inputs together (1A connected to 1B) and feed signal A to both. For NAND: (A · A)̅ = A̅. For NOR: (A + A)̅ = A̅. Alternatively, for NAND tie the unused input to +5V (VCC), and for NOR tie the unused input to GND (0V).'
        },
        {
          q: 'Why is XOR (7486) called an inequality detector or modulo-2 adder?',
          a: 'An XOR gate outputs 1 only when its two inputs differ (0,1 or 1,0) and outputs 0 when they are equal (0,0 or 1,1). It also produces the Sum bit of binary addition without carry (0+0=0, 0+1=1, 1+0=1, 1+1=0).'
        },
        {
          q: 'What is the difference between 7400, 74LS00, and 74HC00?',
          a: 'They share the same pinout and logic function, but use different technologies: 74xx is standard TTL, 74LSxx is Low-Power Schottky TTL (faster, less power, +5V only), and 74HCxx is High-Speed CMOS (works from 2V–6V, ultra-low static power, floating inputs must NEVER be left open).'
        },
        {
          q: 'Why do we put a ~330 Ω resistor in series with an LED at an IC output?',
          a: 'To limit the current through the LED and protect the IC output stage from excessive current draw, while keeping the output voltage within valid TTL thresholds.'
        }
      ]
    },
    {
      id: 2,
      kind: 'universal',
      universalIc: '7400',
      universalGate: 'NAND',
      sidebarSub: 'NAND Only (7400)',
      code: 'EXP 02',
      title: 'Basic Gates Using Only NAND (IC 7400)',
      shortTitle: 'Gates via NAND (7400)',
      subtitle: 'Realize NOT, AND, and OR gates using only IC 7400 NAND gates and compare against standard ICs.',
      ready: true,
      ics: ['7400', '7404', '7408', '7432'],
      targets: [
        {
          gateType: 'NOT',
          stdIc: '7404',
          gatesUsed: 1,
          stdExpr: 'Y = A̅',
          univExpr: 'Y = (A · A)̅ = A̅',
          derivation: 'Tie both inputs (1A and 1B) of a 7400 NAND gate together to A. Since A · A = A, inverting gives A̅.',
          labNote: 'Only 1 of the 4 NAND gates inside a 7400 IC is needed to build a NOT gate.',
          buildUniversalSpec: function () {
            return global.DELabCircuits.buildTiedNotSpec({
              id: 'exp2-nand-not',
              title: 'NOT Gate using NAND (IC 7400)',
              gateType: 'NAND',
              caption: '7400 G1 (1,2→3)',
              pinIn: 'Pins 1 & 2 (1A,1B)',
              pinOut: 'Pin 3 (1Y)',
              expression: 'NAND-as-NOT:  Y = (A · A)̅ = A̅'
            });
          }
        },
        {
          gateType: 'AND',
          stdIc: '7408',
          gatesUsed: 2,
          stdExpr: 'Y = A · B',
          univExpr: 'Y = ((A · B)̅ · (A · B)̅)̅ = A · B',
          derivation: 'Gate 1 produces (A · B)̅. Gate 2 acts as a NAND inverter (tied inputs) to cancel the bar, yielding A · B.',
          labNote: 'Requires 2 NAND gates in cascade inside a single IC 7400: Pin 3 (1Y) connects into Pins 4 & 5 (2A, 2B).',
          buildUniversalSpec: function () {
            return global.DELabCircuits.buildTwoGateUniversalSpec({
              id: 'exp2-nand-and',
              title: 'AND Gate using NAND (IC 7400)',
              gateType: 'NAND',
              pinA: 'Pin 1 (1A)',
              pinB: 'Pin 2 (1B)',
              cap1: '7400 G1 (1,2→3)',
              cap2: '7400 G2 (4,5→6)',
              pinOut: 'Pin 6 (2Y)',
              expression: 'NAND-as-AND:  Y = ((A · B)̅)̅ = A · B'
            });
          }
        },
        {
          gateType: 'OR',
          stdIc: '7432',
          gatesUsed: 3,
          stdExpr: 'Y = A + B',
          univExpr: 'Y = (A̅ · B̅)̅ = A + B',
          derivation: 'By De Morgan’s Law, A + B = (A̅ · B̅)̅. Invert A with Gate 1, invert B with Gate 2, and NAND both inverted signals in Gate 3.',
          labNote: 'Uses 3 gates on one IC 7400. Note Gate 3 pins: 3A=Pin 9, 3B=Pin 10, 3Y=Pin 8.',
          buildUniversalSpec: function () {
            return global.DELabCircuits.buildThreeGateDeMorganSpec({
              id: 'exp2-nand-or',
              title: 'OR Gate using NAND (IC 7400)',
              gateType: 'NAND',
              pinA: 'Pins 1,2 (1A,1B)',
              pinB: 'Pins 4,5 (2A,2B)',
              cap1: '7400 G1 (1,2→3)',
              cap2: '7400 G2 (4,5→6)',
              cap3: '7400 G3 (9,10→8)',
              pinOut: 'Pin 8 (3Y)',
              expression: 'NAND-as-OR (De Morgan):  Y = (A̅ · B̅)̅ = A + B'
            });
          }
        }
      ],
      aim: {
        objective:
          'To realize and verify the basic logic gates (NOT, AND, and OR) using only 2-input NAND gates (IC 7400), demonstrating why NAND is a Universal Gate.',
        outcomes: [
          'Build a NOT gate using 1 NAND gate, an AND gate using 2 NAND gates, and an OR gate using 3 NAND gates.',
          'Apply De Morgan’s theorem (A + B = (A̅ · B̅)̅) and double negation ((X̅)̅ = X) on real hardware.',
          'Compare the universal NAND circuits directly against standard 7404, 7408, and 7432 gates.'
        ],
        apparatus: [
          { item: 'Digital IC Trainer Kit / Breadboard', spec: '+5V DC supply, toggle switches & LEDs', qty: '1' },
          { item: 'IC 7400 (Quad 2-Input NAND)', spec: '14-pin DIP, TTL +5V (primary IC)', qty: '1' },
          { item: 'IC 7404 / 7408 / 7432 (optional)', spec: 'For side-by-side standard gate verification', qty: '1 each' },
          { item: 'Patch Cords / Jumper Wires', spec: 'Single-strand / pin-to-pin', qty: 'As req.' }
        ]
      },
      theory: {
        intro:
          'A Universal Gate can implement every Boolean function without needing any other gate type. IC 7400 contains four 2-input NAND gates, which is enough to build NOT (1 gate), AND (2 gates), and OR (3 gates) on a single chip.',
        cards: [
          {
            title: 'NOT from NAND (1 Gate)',
            formula: 'Y = (A · A)̅ = A̅',
            desc: 'Tying both inputs of a NAND gate together forces A · A = A, so the output becomes A̅. (Alternatively, tie the second input to +5V.)'
          },
          {
            title: 'AND from NAND (2 Gates)',
            formula: 'Y = ((A · B)̅)̅ = A · B',
            desc: 'The first NAND gives (A · B)̅. Feeding that output into a second NAND-as-NOT gate cancels the inversion.'
          },
          {
            title: 'OR from NAND (3 Gates)',
            formula: 'Y = (A̅ · B̅)̅ = A + B',
            desc: 'Invert A and B using two NAND-inverters, then feed A̅ and B̅ into a third NAND gate (De Morgan’s first law).'
          }
        ]
      },
      wiringByMode: {
        not: {
          label: 'NOT via 7400 (1 Gate)',
          ics: 'IC 7400 (Gate 1)',
          steps: [
            { title: 'Power IC 7400', detail: 'Place IC 7400 across center trench. Wire Pin 14 to +5V and Pin 7 to GND.' },
            { title: 'Tie Gate 1 inputs together', detail: 'Short Pin 1 (1A) and Pin 2 (1B) together with a short jumper, and connect Input Switch A to them.' },
            { title: 'Read Output', detail: 'Connect Pin 3 (1Y) to the LED indicator. Verify LED glows when A = 0 and turns OFF when A = 1.' }
          ]
        },
        and: {
          label: 'AND via 7400 (2 Gates)',
          ics: 'IC 7400 (Gates 1 & 2)',
          steps: [
            { title: 'Power IC 7400', detail: 'Wire Pin 14 to +5V and Pin 7 to GND.' },
            { title: 'Wire Gate 1 (NAND)', detail: 'Connect Input A to Pin 1 (1A) and Input B to Pin 2 (1B).' },
            { title: 'Cascade Gate 1 into Gate 2 (Inverter)', detail: 'Connect Pin 3 (1Y) to Pin 4 (2A), and jumper Pin 4 (2A) to Pin 5 (2B).' },
            { title: 'Read AND Output', detail: 'Connect Pin 6 (2Y) to the LED indicator. LED glows ONLY when A = 1 and B = 1.' }
          ]
        },
        or: {
          label: 'OR via 7400 (3 Gates)',
          ics: 'IC 7400 (Gates 1, 2 & 3)',
          steps: [
            { title: 'Power IC 7400', detail: 'Wire Pin 14 to +5V and Pin 7 to GND.' },
            { title: 'Build A̅ on Gate 1', detail: 'Tie Pin 1 (1A) & Pin 2 (1B) together and connect Input A. Output A̅ appears on Pin 3 (1Y).' },
            { title: 'Build B̅ on Gate 2', detail: 'Tie Pin 4 (2A) & Pin 5 (2B) together and connect Input B. Output B̅ appears on Pin 6 (2Y).' },
            { title: 'Combine on Gate 3', detail: 'Wire Pin 3 (1Y) → Pin 9 (3A) and Pin 6 (2Y) → Pin 10 (3B). Connect output LED to Pin 8 (3Y).' }
          ]
        }
      },
      viva: [
        { q: 'Why is the NAND gate called a Universal Gate?', a: 'Because NOT, AND, and OR (and therefore every Boolean function or combinational/sequential logic circuit) can be implemented using only NAND gates.' },
        { q: 'How many minimum 2-input NAND gates are required to build NOT, AND, OR, and NOR?', a: 'NOT = 1, AND = 2, OR = 3, NOR = 4 (3 for OR + 1 to invert the output).' },
        { q: 'State De Morgan’s Theorem used to build an OR gate from NAND gates.', a: '(A̅ · B̅)̅ = A̿ + B̿ = A + B. Inverting both inputs first and feeding them to a NAND gate acts as an OR gate (also called a bubbled-AND gate).' },
        { q: 'What are the two ways to turn a 2-input NAND gate into a NOT gate?', a: 'Either tie both inputs together (A·A)̅ = A̅, or connect one input to +5V (Logic 1) because (A·1)̅ = A̅.' },
        { q: 'Can all three circuits (NOT, AND, OR) be tested on a single 7400 IC without adding a second chip?', a: 'Yes! One 7400 has 4 independent NAND gates, and even the OR realization only needs 3 gates.' },
        { q: 'Does a NAND-realized AND gate have the same propagation delay as a 7408 AND gate?', a: 'No—because the NAND version passes through 2 stages in series, its propagation delay is roughly twice that of a single NAND stage, though its steady-state truth table is identical.' }
      ]
    },
    {
      id: 3,
      kind: 'universal',
      universalIc: '7402',
      universalGate: 'NOR',
      sidebarSub: 'NOR Only (7402)',
      code: 'EXP 03',
      title: 'Basic Gates Using Only NOR (IC 7402)',
      shortTitle: 'Gates via NOR (7402)',
      subtitle: 'Realize NOT, OR, and AND gates using only IC 7402 NOR gates and compare against standard ICs.',
      ready: true,
      ics: ['7402', '7404', '7408', '7432'],
      targets: [
        {
          gateType: 'NOT',
          stdIc: '7404',
          gatesUsed: 1,
          stdExpr: 'Y = A̅',
          univExpr: 'Y = (A + A)̅ = A̅',
          derivation: 'Tie both inputs (1A = Pin 2 and 1B = Pin 3) of a 7402 NOR gate together to A. Since A + A = A, output Pin 1 (1Y) is A̅.',
          labNote: 'Reminder for IC 7402: Inputs are Pins 2 & 3, and Output is Pin 1 (reversed compared to 7400)!',
          buildUniversalSpec: function () {
            return global.DELabCircuits.buildTiedNotSpec({
              id: 'exp3-nor-not',
              title: 'NOT Gate using NOR (IC 7402)',
              gateType: 'NOR',
              caption: '7402 G1 (2,3→1)',
              pinIn: 'Pins 2 & 3 (1A,1B)',
              pinOut: 'Pin 1 (1Y)',
              expression: 'NOR-as-NOT:  Y = (A + A)̅ = A̅'
            });
          }
        },
        {
          gateType: 'OR',
          stdIc: '7432',
          gatesUsed: 2,
          stdExpr: 'Y = A + B',
          univExpr: 'Y = ((A + B)̅ + (A + B)̅)̅ = A + B',
          derivation: 'Gate 1 produces (A + B)̅ on Pin 1 (1Y). Gate 2 inverts it using Pins 5 & 6 tied together, producing A + B on Pin 4 (2Y).',
          labNote: 'Uses 2 NOR gates in cascade on IC 7402: connect Pin 1 (1Y) into Pins 5 & 6 (2A, 2B), read output at Pin 4 (2Y).',
          buildUniversalSpec: function () {
            return global.DELabCircuits.buildTwoGateUniversalSpec({
              id: 'exp3-nor-or',
              title: 'OR Gate using NOR (IC 7402)',
              gateType: 'NOR',
              pinA: 'Pin 2 (1A)',
              pinB: 'Pin 3 (1B)',
              cap1: '7402 G1 (2,3→1)',
              cap2: '7402 G2 (5,6→4)',
              pinOut: 'Pin 4 (2Y)',
              expression: 'NOR-as-OR:  Y = ((A + B)̅)̅ = A + B'
            });
          }
        },
        {
          gateType: 'AND',
          stdIc: '7408',
          gatesUsed: 3,
          stdExpr: 'Y = A · B',
          univExpr: 'Y = (A̅ + B̅)̅ = A · B',
          derivation: 'By De Morgan’s Law, A · B = (A̅ + B̅)̅. Invert A with Gate 1, invert B with Gate 2, and NOR them in Gate 3.',
          labNote: 'Careful with 7402 Gate 3 pins: 3A=Pin 8, 3B=Pin 9, and Output 3Y=Pin 10!',
          buildUniversalSpec: function () {
            return global.DELabCircuits.buildThreeGateDeMorganSpec({
              id: 'exp3-nor-and',
              title: 'AND Gate using NOR (IC 7402)',
              gateType: 'NOR',
              pinA: 'Pins 2,3 (1A,1B)',
              pinB: 'Pins 5,6 (2A,2B)',
              cap1: '7402 G1 (2,3→1)',
              cap2: '7402 G2 (5,6→4)',
              cap3: '7402 G3 (8,9→10)',
              pinOut: 'Pin 10 (3Y)',
              expression: 'NOR-as-AND (De Morgan):  Y = (A̅ + B̅)̅ = A · B'
            });
          }
        }
      ],
      aim: {
        objective:
          'To realize and verify the basic logic gates (NOT, OR, and AND) using only 2-input NOR gates (IC 7402), demonstrating that NOR is also a Universal Gate.',
        outcomes: [
          'Build a NOT gate using 1 NOR gate, an OR gate using 2 NOR gates, and an AND gate using 3 NOR gates.',
          'Apply De Morgan’s theorem (A · B = (A̅ + B̅)̅) on a breadboard using IC 7402.',
          'Wire IC 7402 accurately without falling for the Pin 1 output trap.'
        ],
        apparatus: [
          { item: 'Digital IC Trainer Kit / Breadboard', spec: '+5V DC supply, toggle switches & LEDs', qty: '1' },
          { item: 'IC 7402 (Quad 2-Input NOR)', spec: '14-pin DIP, TTL +5V (primary IC)', qty: '1' },
          { item: 'IC 7404 / 7408 / 7432 (optional)', spec: 'For side-by-side standard gate verification', qty: '1 each' },
          { item: 'Patch Cords / Jumper Wires', spec: 'Single-strand / pin-to-pin', qty: 'As req.' }
        ]
      },
      theory: {
        intro:
          'Like NAND, NOR is a complete Universal Gate. Notice the duality with Experiment 2: with NOR, OR takes 2 gates and AND takes 3 gates (the exact opposite gate counts of NAND!).',
        cards: [
          {
            title: 'NOT from NOR (1 Gate)',
            formula: 'Y = (A + A)̅ = A̅',
            desc: 'Tying both inputs of a NOR gate together gives (A + A)̅ = A̅. (Or tie the unused input to GND / Logic 0, since (A + 0)̅ = A̅.)'
          },
          {
            title: 'OR from NOR (2 Gates)',
            formula: 'Y = ((A + B)̅)̅ = A + B',
            desc: 'The first NOR gives (A + B)̅, and the second NOR-as-NOT gate restores A + B.'
          },
          {
            title: 'AND from NOR (3 Gates)',
            formula: 'Y = (A̅ + B̅)̅ = A · B',
            desc: 'Invert A and B using two NOR-inverters, then NOR both inverted signals (De Morgan’s second law / bubbled-OR).'
          }
        ]
      },
      wiringByMode: {
        not: {
          label: 'NOT via 7402 (1 Gate)',
          ics: 'IC 7402 (Gate 1)',
          steps: [
            { title: 'Power IC 7402', detail: 'Place IC 7402 across center trench. Wire Pin 14 to +5V and Pin 7 to GND.' },
            { title: 'Tie Gate 1 inputs (Pins 2 & 3!)', detail: 'Short Pin 2 (1A) and Pin 3 (1B) together and connect Input Switch A.' },
            { title: 'Read Output on Pin 1', detail: 'Connect Pin 1 (1Y) to the output LED. Do NOT wire a switch to Pin 1.' }
          ]
        },
        or: {
          label: 'OR via 7402 (2 Gates)',
          ics: 'IC 7402 (Gates 1 & 2)',
          steps: [
            { title: 'Power IC 7402', detail: 'Wire Pin 14 to +5V and Pin 7 to GND.' },
            { title: 'Wire Gate 1 (NOR)', detail: 'Connect Input A to Pin 2 (1A) and Input B to Pin 3 (1B). Output (A+B)̅ comes out of Pin 1 (1Y).' },
            { title: 'Cascade into Gate 2 (Inverter)', detail: 'Wire Pin 1 (1Y) → Pin 5 (2A) and short Pin 5 (2A) to Pin 6 (2B).' },
            { title: 'Read OR Output', detail: 'Connect Pin 4 (2Y) to the LED indicator. LED glows whenever A=1 OR B=1.' }
          ]
        },
        and: {
          label: 'AND via 7402 (3 Gates)',
          ics: 'IC 7402 (Gates 1, 2 & 3)',
          steps: [
            { title: 'Power IC 7402', detail: 'Wire Pin 14 to +5V and Pin 7 to GND.' },
            { title: 'Build A̅ on Gate 1', detail: 'Tie Pin 2 (1A) & Pin 3 (1B) together to Input A. A̅ is on Pin 1 (1Y).' },
            { title: 'Build B̅ on Gate 2', detail: 'Tie Pin 5 (2A) & Pin 6 (2B) together to Input B. B̅ is on Pin 4 (2Y).' },
            { title: 'Combine on Gate 3', detail: 'Wire Pin 1 (1Y) → Pin 8 (3A) and Pin 4 (2Y) → Pin 9 (3B). Connect output LED to Pin 10 (3Y).' }
          ]
        }
      },
      viva: [
        { q: 'How many minimum 2-input NOR gates are needed to realize NOT, OR, AND, and NAND?', a: 'NOT = 1, OR = 2, AND = 3, NAND = 4 (3 for AND + 1 to invert output).' },
        { q: 'State the De Morgan law that turns a NOR gate into an AND gate.', a: '(A̅ + B̅)̅ = A̿ · B̿ = A · B. Inverting both inputs first makes a NOR gate behave as an AND gate.' },
        { q: 'If you tie one input of a 2-input NOR gate to Logic 1 (+5V), does it act as an inverter?', a: 'No! (A + 1)̅ = 1̅ = 0 (always LOW). To make a NOR gate act as a NOT gate, tie the unused input to Logic 0 (GND), or tie both inputs together.' },
        { q: 'What is the most common lab wiring mistake on IC 7402?', a: 'Assuming Pins 1 & 2 are inputs and Pin 3 is output (like 7400/7408/7432/7486). On 7402, Pin 1 is 1Y (Output), and Pins 2 & 3 are 1A & 1B (Inputs).' },
        { q: 'Compare Exp 2 (NAND) vs Exp 3 (NOR): which gate count flips?', a: 'NAND builds AND in 2 gates and OR in 3 gates; NOR builds OR in 2 gates and AND in 3 gates — a direct result of Boolean duality.' }
      ]
    },
    {
      id: 4,
      kind: 'combinational',
      sidebarSub: ' Half & Full Adder',
      code: 'EXP 04',
      title: 'Half Adder & Full Adder',
      shortTitle: 'Half & Full Adder',
      subtitle: 'Design, simulate, and verify Half Adder (A, B) and Full Adder (A, B, Cin) with live Sum, Carry, Boolean expressions & K-Maps.',
      ready: true,
      ics: ['7486', '7408', '7432'],
      variants: [
        {
          id: 'half-adder',
          label: 'Half Adder',
          subtitle: '2-bit binary addition (A + B) without carry-in',
          icSummary: 'IC 7486 (1 XOR) + IC 7408 (1 AND)',
          inputs: [
            { id: 'A', label: 'A' },
            { id: 'B', label: 'B' }
          ],
          outputs: [
            { id: 'Sum', label: 'Sum', evalRow: function (r) { return (r.A ^ r.B) ? 1 : 0; } },
            { id: 'Carry', label: 'Carry', evalRow: function (r) { return (r.A & r.B) ? 1 : 0; } }
          ],
          buildSpec: function () { return global.DELabCircuits.buildHalfAdderSpec(); },
          kmaps: [
            {
              title: 'K-Map for Sum (S)',
              vars: ['A', 'B'],
              expression: 'Sum = A̅B + AB̅ = A ⊕ B',
              altExpression: 'Minterms: Σm(1, 2)',
              evalFn: function (r) { return (r.A ^ r.B) ? 1 : 0; },
              groupingNote: '1s sit at m1 (A=0, B=1) and m2 (A=1, B=0) diagonally — no adjacent pairs can be grouped, giving XOR.'
            },
            {
              title: 'K-Map for Carry (C)',
              vars: ['A', 'B'],
              expression: 'Carry = A · B',
              altExpression: 'Minterm: Σm(3)',
              evalFn: function (r) { return (r.A & r.B) ? 1 : 0; },
              groupingNote: 'Only one 1 sits at m3 (A=1, B=1), directly yielding Carry = A · B.'
            }
          ]
        },
        {
          id: 'full-adder',
          label: 'Full Adder',
          subtitle: '3-input binary addition (A + B + Cin) with Sum & Carry-out',
          icSummary: 'IC 7486 (2 XOR) + IC 7408 (2 AND) + IC 7432 (1 OR)',
          inputs: [
            { id: 'A', label: 'A' },
            { id: 'B', label: 'B' },
            { id: 'Cin', label: 'Cin' }
          ],
          outputs: [
            { id: 'Sum', label: 'Sum', evalRow: function (r) { return (r.A ^ r.B ^ r.Cin) ? 1 : 0; } },
            { id: 'Carry', label: 'Carry', evalRow: function (r) { return ((r.A & r.B) | (r.Cin & (r.A ^ r.B))) ? 1 : 0; } }
          ],
          buildSpec: function () { return global.DELabCircuits.buildFullAdderSpec(); },
          kmaps: [
            {
              title: 'K-Map for Sum (S)',
              vars: ['A', 'B', 'Cin'],
              expression: 'Sum = A ⊕ B ⊕ Cin',
              altExpression: 'SOP: A̅B̅Cin + A̅BCin̅ + AB̅Cin̅ + ABCin  |  Σm(1, 2, 4, 7)',
              evalFn: function (r) { return (r.A ^ r.B ^ r.Cin) ? 1 : 0; },
              groupingNote: 'Checkerboard pattern at m1, m2, m4, m7 — no adjacent pairs exist, simplifying algebraically to A ⊕ B ⊕ Cin.'
            },
            {
              title: 'K-Map for Carry (Cout)',
              vars: ['A', 'B', 'Cin'],
              expression: 'Carry = A·B + B·Cin + A·Cin',
              altExpression: 'Lab Gate Form: Carry = A·B + Cin·(A ⊕ B)  |  Σm(3, 5, 6, 7)',
              evalFn: function (r) { return ((r.A & r.B) | (r.Cin & (r.A ^ r.B))) ? 1 : 0; },
              groupingNote: 'Three 2-cell pairs overlap at m7: (m7,m6) = A·B, (m3,m7) = B·Cin, and (m5,m7) = A·Cin.'
            }
          ]
        }
      ],
      aim: {
        objective:
          'To design, construct, and verify the truth tables of a Half Adder (inputs A, B) and a Full Adder (inputs A, B, Cin) using 7486 (XOR), 7408 (AND), and 7432 (OR) TTL ICs.',
        outcomes: [
          'Derive Sum and Carry expressions using Karnaugh Maps (2-variable and 3-variable).',
          'Verify Half Adder operation (Sum = A ⊕ B, Carry = A · B).',
          'Construct a Full Adder from two Half Adders and one OR gate to handle Carry-in (Cin).'
        ],
        apparatus: [
          { item: 'Digital IC Trainer Kit / Breadboard', spec: '+5V DC supply, 3 input switches, 2 LEDs', qty: '1' },
          { item: 'IC 7486 (Quad 2-Input XOR)', spec: '14-pin DIP (uses 1 gate for HA, 2 for FA)', qty: '1' },
          { item: 'IC 7408 (Quad 2-Input AND)', spec: '14-pin DIP (uses 1 gate for HA, 2 for FA)', qty: '1' },
          { item: 'IC 7432 (Quad 2-Input OR)', spec: '14-pin DIP (uses 1 gate for FA Carry)', qty: '1' },
          { item: 'Patch Cords / Jumper Wires', spec: 'Single-strand / pin-to-pin', qty: 'As req.' }
        ]
      },
      theory: {
        intro:
          'Binary adders perform arithmetic addition on digital bits. A Half Adder adds two single bits (A and B) but cannot accept a carry from a previous bit stage; a Full Adder adds three bits (A, B, and Cin) so adders can be cascaded into multi-bit ripple-carry adders.',
        highlights: [
          { label: 'Half Adder', expr: 'Sum = A ⊕ B   |   Carry = A · B', detail: 'Uses 1 XOR (7486) + 1 AND (7408). Output Carry is 1 only when 1 + 1 = 10₂.' },
          { label: 'Full Adder', expr: 'Sum = A ⊕ B ⊕ Cin   |   Carry = A·B + Cin·(A ⊕ B)', detail: 'Built from 2 Half Adders + 1 OR gate (2 XOR, 2 AND, 1 OR). Carry is 1 whenever at least two of the three inputs are 1.' }
        ]
      },
      wiringByMode: {
        ha: {
          label: 'Half Adder (7486 + 7408)',
          ics: 'IC 7486 (Gate 1) + IC 7408 (Gate 1)',
          steps: [
            { title: 'Power BOTH ICs', detail: 'Mount 7486 and 7408 across the breadboard trench. Connect Pin 14 of BOTH to +5V and Pin 7 of BOTH to GND.' },
            { title: 'Wire Inputs A and B', detail: 'Connect Switch A → 7486 Pin 1 (1A) and 7408 Pin 1 (1A). Connect Switch B → 7486 Pin 2 (1B) and 7408 Pin 2 (1B).' },
            { title: 'Connect Output LEDs', detail: 'Connect 7486 Pin 3 (1Y) to the Sum LED, and 7408 Pin 3 (1Y) to the Carry LED.' },
            { title: 'Verify 4 Rows', detail: 'Test 00, 01, 10, 11. Note Sum=1 for 01/10 and Carry=1 only for 11.' }
          ]
        },
        fa: {
          label: 'Full Adder (7486 + 7408 + 7432)',
          ics: 'IC 7486 (G1,G2) + IC 7408 (G1,G2) + IC 7432 (G1)',
          steps: [
            { title: 'Power ALL THREE ICs', detail: 'Mount 7486, 7408, and 7432. Wire Pin 14 (+5V) and Pin 7 (GND) on all three chips.' },
            { title: 'Stage 1 (Half Adder 1: A, B)', detail: 'Connect A → 7486 Pin 1 & 7408 Pin 1; B → 7486 Pin 2 & 7408 Pin 2. Signal (A ⊕ B) is on 7486 Pin 3.' },
            { title: 'Stage 2 (Sum XOR)', detail: 'Connect 7486 Pin 3 → 7486 Pin 4 (2A) and Switch Cin → 7486 Pin 5 (2B). Connect 7486 Pin 6 (2Y) to Sum LED.' },
            { title: 'Stage 2 (Carry AND + OR)', detail: 'Connect 7486 Pin 3 → 7408 Pin 4 (2A) and Cin → 7408 Pin 5 (2B). Feed 7408 Pin 3 (1Y) → 7432 Pin 2 (1B) and 7408 Pin 6 (2Y) → 7432 Pin 1 (1A).' },
            { title: 'Connect Carry LED & Test 8 Rows', detail: 'Connect 7432 Pin 3 (1Y) to Carry LED. Test all 8 combinations from 000 to 111.' }
          ]
        }
      },
      viva: [
        { q: 'Why is a Half Adder called a "Half" Adder?', a: 'Because it adds only two bits (A and B) and has no Carry-in (Cin) input, so it can only add the least significant bit (LSB) and cannot be cascaded for multi-bit addition.' },
        { q: 'How can you construct a Full Adder using Half Adders?', a: 'Using two Half Adders and one OR gate: HA1 adds A + B producing S1 and C1; HA2 adds S1 + Cin producing final Sum and C2; the OR gate combines C1 + C2 to produce Carry-out.' },
        { q: 'Why does the Full Adder Carry K-Map give A·B + B·Cin + A·Cin, while the 2-HA circuit uses A·B + Cin·(A ⊕ B)?', a: 'They are algebraically equivalent! Expanding A·B + Cin·(A̅B + AB̅) = A·B + A̅BCin + AB̅Cin; absorbing with A·B gives A·B + B·Cin + A·Cin, saving an extra AND/OR input.' },
        { q: 'When is the Carry output of a Full Adder equal to 1?', a: 'Whenever two or all three inputs (A, B, Cin) are 1 — i.e., a majority function (minterms m3, m5, m6, m7).' },
        { q: 'How many 2-input NAND gates are needed to build a Half Adder?', a: '5 NAND gates (4 NAND gates for XOR Sum, and tapping the first NAND output into a 5th NAND inverter for Carry = A·B).' },
        { q: 'How many Full Adders are needed to build a 4-bit parallel binary adder (like 7483)?', a: '4 Full Adders cascaded (ripple carry), or 1 Half Adder for the LSB and 3 Full Adders for the remaining 3 bits.' }
      ]
    },
    {
      id: 5,
      kind: 'combinational',
      sidebarSub: 'Half & Full Subtractor',
      code: 'EXP 05',
      title: 'Half Subtractor & Full Subtractor',
      shortTitle: 'Half & Full Subtractor',
      subtitle: 'Design, simulate, and verify Half Subtractor (A − B) and Full Subtractor (A − B − Bin) with live Diff, Borrow, Boolean expressions & K-Maps.',
      ready: true,
      ics: ['7486', '7404', '7408', '7432'],
      variants: [
        {
          id: 'half-subtractor',
          label: 'Half Subtractor',
          subtitle: '2-bit binary subtraction (A − B) without borrow-in',
          icSummary: 'IC 7486 (1 XOR) + IC 7404 (1 NOT) + IC 7408 (1 AND)',
          inputs: [
            { id: 'A', label: 'A' },
            { id: 'B', label: 'B' }
          ],
          outputs: [
            { id: 'Diff', label: 'Diff', evalRow: function (r) { return (r.A ^ r.B) ? 1 : 0; } },
            { id: 'Borrow', label: 'Borrow', evalRow: function (r) { return ((!r.A) & r.B) ? 1 : 0; } }
          ],
          buildSpec: function () { return global.DELabCircuits.buildHalfSubtractorSpec(); },
          kmaps: [
            {
              title: 'K-Map for Difference (D)',
              vars: ['A', 'B'],
              expression: 'Diff = A̅B + AB̅ = A ⊕ B',
              altExpression: 'Minterms: Σm(1, 2)',
              evalFn: function (r) { return (r.A ^ r.B) ? 1 : 0; },
              groupingNote: 'Identical to Half Adder Sum: 1s sit diagonally at m1 (0,1) and m2 (1,0), yielding A ⊕ B.'
            },
            {
              title: 'K-Map for Borrow (Bout)',
              vars: ['A', 'B'],
              expression: 'Borrow = A̅ · B',
              altExpression: 'Minterm: Σm(1)',
              evalFn: function (r) { return ((!r.A) & r.B) ? 1 : 0; },
              groupingNote: 'Borrow occurs ONLY when subtracting 1 from 0 (A=0, B=1 → m1), giving Borrow = A̅ · B.'
            }
          ]
        },
        {
          id: 'full-subtractor',
          label: 'Full Subtractor',
          subtitle: '3-input binary subtraction (A − B − Bin) with Diff & Borrow-out',
          icSummary: 'IC 7486 (2 XOR) + IC 7404 (2 NOT) + IC 7408 (2 AND) + IC 7432 (1 OR)',
          inputs: [
            { id: 'A', label: 'A' },
            { id: 'B', label: 'B' },
            { id: 'Bin', label: 'Bin' }
          ],
          outputs: [
            { id: 'Diff', label: 'Diff', evalRow: function (r) { return (r.A ^ r.B ^ r.Bin) ? 1 : 0; } },
            { id: 'Borrow', label: 'Borrow', evalRow: function (r) { return (((!r.A) & r.B) | ((!(r.A ^ r.B)) & r.Bin)) ? 1 : 0; } }
          ],
          buildSpec: function () { return global.DELabCircuits.buildFullSubtractorSpec(); },
          kmaps: [
            {
              title: 'K-Map for Difference (D)',
              vars: ['A', 'B', 'Bin'],
              expression: 'Diff = A ⊕ B ⊕ Bin',
              altExpression: 'SOP: A̅B̅Bin + A̅BBin̅ + AB̅Bin̅ + ABBin  |  Σm(1, 2, 4, 7)',
              evalFn: function (r) { return (r.A ^ r.B ^ r.Bin) ? 1 : 0; },
              groupingNote: 'Diagonal checkerboard at m1, m2, m4, m7 — identical to Full Adder Sum: Diff = A ⊕ B ⊕ Bin.'
            },
            {
              title: 'K-Map for Borrow (Bout)',
              vars: ['A', 'B', 'Bin'],
              expression: 'Borrow = A̅·B + A̅·Bin + B·Bin',
              altExpression: 'Lab Gate Form: Borrow = A̅·B + (A ⊕ B)̅·Bin  |  Σm(1, 2, 3, 7)',
              evalFn: function (r) { return (((!r.A) & r.B) | ((!(r.A ^ r.B)) & r.Bin)) ? 1 : 0; },
              groupingNote: 'Three 2-cell pairs meet at m3: (m1,m3) = A̅·Bin, (m3,m2) = A̅·B, and (m3,m7) = B·Bin.'
            }
          ]
        }
      ],
      aim: {
        objective:
          'To design, construct, and verify the truth tables of a Half Subtractor (A − B) and a Full Subtractor (A − B − Bin) using 7486 (XOR), 7404 (NOT), 7408 (AND), and 7432 (OR) ICs.',
        outcomes: [
          'Derive Difference and Borrow expressions using 2-variable and 3-variable Karnaugh Maps.',
          'Observe why Difference matches Adder Sum (A ⊕ B and A ⊕ B ⊕ Bin) while Borrow inverts the minuend A.',
          'Build a Full Subtractor from two Half Subtractors and one OR gate.'
        ],
        apparatus: [
          { item: 'Digital IC Trainer Kit / Breadboard', spec: '+5V DC supply, 3 input switches, 2 LEDs', qty: '1' },
          { item: 'IC 7486 (Quad 2-Input XOR)', spec: '14-pin DIP (uses 1 gate for HS, 2 for FS)', qty: '1' },
          { item: 'IC 7404 (Hex Inverter / NOT)', spec: '14-pin DIP (uses 1 inv for HS, 2 for FS)', qty: '1' },
          { item: 'IC 7408 (Quad 2-Input AND)', spec: '14-pin DIP (uses 1 gate for HS, 2 for FS)', qty: '1' },
          { item: 'IC 7432 (Quad 2-Input OR)', spec: '14-pin DIP (uses 1 gate for FS Borrow)', qty: '1' },
          { item: 'Patch Cords / Jumper Wires', spec: 'Single-strand / pin-to-pin', qty: 'As req.' }
        ]
      },
      theory: {
        intro:
          'Binary subtractors compute A − B (Half Subtractor) or A − B − Bin (Full Subtractor), where A is the minuend, B is the subtrahend, and Bin is the borrow-in from the lower-order bit. Whenever B + Bin exceeds A, Borrow-out (Bout) becomes 1.',
        highlights: [
          { label: 'Half Subtractor', expr: 'Diff = A ⊕ B   |   Borrow = A̅ · B', detail: 'Same XOR gate for Difference as Half Adder, plus a NOT gate on A feeding the AND gate for Borrow.' },
          { label: 'Full Subtractor', expr: 'Diff = A ⊕ B ⊕ Bin   |   Borrow = A̅·B + (A ⊕ B)̅·Bin', detail: 'Two Half Subtractors + one OR gate. Notice the only structural difference from a Full Adder is the two NOT inverters before the AND gates!' }
        ]
      },
      wiringByMode: {
        hs: {
          label: 'Half Subtractor (7486 + 7404 + 7408)',
          ics: 'IC 7486 (G1) + IC 7404 (Inv1) + IC 7408 (G1)',
          steps: [
            { title: 'Power ALL THREE ICs', detail: 'Wire Pin 14 (+5V) and Pin 7 (GND) on 7486, 7404, and 7408.' },
            { title: 'Wire Difference (7486)', detail: 'Connect Switch A → 7486 Pin 1 and Switch B → 7486 Pin 2. Connect 7486 Pin 3 to Diff LED.' },
            { title: 'Invert A & Compute Borrow', detail: 'Connect Switch A → 7404 Pin 1 (1A). Wire 7404 Pin 2 (1Y) → 7408 Pin 1 (1A), and Switch B → 7408 Pin 2 (1B).' },
            { title: 'Connect Borrow LED & Verify', detail: 'Connect 7408 Pin 3 (1Y) to Borrow LED. Verify Borrow=1 ONLY when A=0, B=1.' }
          ]
        },
        fs: {
          label: 'Full Subtractor (7486 + 7404 + 7408 + 7432)',
          ics: '7486 (G1,G2) + 7404 (Inv1,2) + 7408 (G1,G2) + 7432 (G1)',
          steps: [
            { title: 'Power ALL FOUR ICs', detail: 'Wire Pin 14 (+5V) and Pin 7 (GND) on 7486, 7404, 7408, and 7432.' },
            { title: 'Half Subtractor 1 (A, B)', detail: 'A → 7486 Pin 1 & 7404 Pin 1; B → 7486 Pin 2 & 7408 Pin 2; 7404 Pin 2 → 7408 Pin 1. First diff (A⊕B) is on 7486 Pin 3; first borrow (A̅·B) is on 7408 Pin 3.' },
            { title: 'Half Subtractor 2 (Diff)', detail: 'Wire 7486 Pin 3 → 7486 Pin 4 and Bin → 7486 Pin 5. Connect 7486 Pin 6 to Diff LED.' },
            { title: 'Half Subtractor 2 (Borrow)', detail: 'Wire 7486 Pin 3 → 7404 Pin 3 (2A), then 7404 Pin 4 (2Y) → 7408 Pin 4 (2A), and Bin → 7408 Pin 5 (2B).' },
            { title: 'Combine Borrows on 7432', detail: 'Wire 7408 Pin 3 → 7432 Pin 1 and 7408 Pin 6 → 7432 Pin 2. Connect 7432 Pin 3 to Borrow LED and test 000–111.' }
          ]
        }
      },
      viva: [
        { q: 'What is the only hardware difference between a Half Adder and a Half Subtractor?', a: 'A Half Subtractor places a NOT gate (7404) on input A before the AND gate so Borrow = A̅ · B instead of Carry = A · B. Both use the exact same XOR gate for Sum / Difference.' },
        { q: 'Write the simplified Boolean expressions for a Full Subtractor from its K-Maps.', a: 'Diff = A ⊕ B ⊕ Bin;  Borrow (Bout) = A̅·B + A̅·Bin + B·Bin (equivalently A̅·B + (A ⊕ B)̅·Bin for two Half Subtractors + OR).' },
        { q: 'Why does Full Subtractor give Diff = 1 and Borrow = 1 when A=0, B=0, Bin=1?', a: 'Computing 0 − 0 − 1 = −1 requires borrowing 2 (binary 10₂) from the next higher bit: (2 + 0) − 0 − 1 = 1, so Diff = 1 and Borrow = 1.' },
        { q: 'What happens when A=0, B=1, Bin=1?', a: 'Borrowing 2 gives (2 + 0) − 1 − 1 = 0, so Diff = 0 and Borrow = 1.' },
        { q: 'In real CPUs, how is binary subtraction usually implemented without dedicated subtractor ICs?', a: 'Using a 2’s complement Adder/Subtractor: invert the B bits with XOR gates controlled by a Sub mode pin (set Cin = 1) and reuse a Full Adder!' }
      ]
    },
    {
      id: 6,
      kind: 'adder4',
      sidebarSub: ' 4-Bit Adder (7483)',
      code: 'EXP 06',
      title: '4-Bit Parallel Binary Adder (IC 7483)',
      shortTitle: '4-Bit Parallel Adder',
      subtitle: 'Add two 4-bit binary numbers A4..A1 and B4..B1 with carry-in C0 using IC 7483, with animated carry ripple.',
      ready: true,
      ics: ['7483'],
      aim: {
        objective:
          'To design, wire, and verify a 4-bit parallel binary adder using IC 7483 (4-bit full adder), observing sum outputs S4..S1, carry-out C4, and carry propagation from stage 1 to stage 4.',
        outcomes: [
          'Connect IC 7483 safely using its non-corner power pins (Pin 5 = VCC, Pin 12 = GND).',
          'Add any two 4-bit numbers (0–15) plus carry-in C0 and verify S4..S1 and C4.',
          'Trace how carry ripples from LSB stage 1 (A1, B1, C0) through stages 2 and 3 to MSB stage 4 (S4, C4).'
        ],
        apparatus: [
          { item: 'Digital IC Trainer Kit / Breadboard', spec: '+5V DC supply, 9 input switches, 5 LEDs', qty: '1' },
          { item: 'IC 7483 (4-Bit Binary Full Adder)', spec: '16-pin DIP (VCC = Pin 5, GND = Pin 12)', qty: '1' },
          { item: 'Patch Cords / Jumper Wires', spec: 'Single-strand / pin-to-pin', qty: 'As req.' }
        ]
      },
      theory: {
        intro:
          'IC 7483 integrates four full adders inside one 16-pin package to add two 4-bit words A = A4A3A2A1 and B = B4B3B2B1 plus an initial carry C0. Each full-adder stage computes a sum bit Si and passes a carry bit Ci to the next higher stage.',
        stages: [
          { stage: 'Stage 1 (LSB)', pins: 'A1(10), B1(11), C0(13) → S1(9), internal C1', eq: 'S1 = A1 ⊕ B1 ⊕ C0,  C1 = A1·B1 + C0·(A1 ⊕ B1)' },
          { stage: 'Stage 2', pins: 'A2(8), B2(7), C1 → S2(6), internal C2', eq: 'S2 = A2 ⊕ B2 ⊕ C1,  C2 = A2·B2 + C1·(A2 ⊕ B2)' },
          { stage: 'Stage 3', pins: 'A3(3), B3(4), C2 → S3(2), internal C3', eq: 'S3 = A3 ⊕ B3 ⊕ C2,  C3 = A3·B3 + C2·(A3 ⊕ B3)' },
          { stage: 'Stage 4 (MSB)', pins: 'A4(1), B4(16), C3 → S4(15), C4(14)', eq: 'S4 = A4 ⊕ B4 ⊕ C3,  C4 = A4·B4 + C3·(A4 ⊕ B4)' }
        ],
        workedExample:
          'Example 9 + 7 (C0 = 0): A = 1001₂ (9), B = 0111₂ (7). Stage 1: 1+1+0 = 0, C1=1. Stage 2: 0+1+1 = 0, C2=1. Stage 3: 0+1+1 = 0, C3=1. Stage 4: 1+0+1 = 0, C4=1 → Output C4 = 1, S4..S1 = 0000 (10000₂ = 16).'
      },
      wiringByMode: {
        ic7483: {
          label: 'IC 7483 (4-Bit Parallel Adder)',
          ics: 'IC 7483 (16-pin DIP)',
          steps: [
            { title: 'Power FIRST (Check non-corner pins!)', detail: 'Place IC 7483 across the breadboard trench. Connect pin 5 to +5V (VCC) and pin 12 to GND (0V).' },
            { title: 'Connect Carry-In C0', detail: 'Connect Carry-in switch C0 (set to 0 for pure A + B) to pin 13.' },
            { title: 'Connect Operand A inputs (A1–A4)', detail: 'Connect A1 (LSB) to pin 10, A2 to pin 8, A3 to pin 3, and A4 (MSB) to pin 1.' },
            { title: 'Connect Operand B inputs (B1–B4)', detail: 'Connect B1 (LSB) to pin 11, B2 to pin 7, B3 to pin 4, and B4 (MSB) to pin 16.' },
            { title: 'Connect Sum & Carry Outputs', detail: 'Connect S1 (pin 9), S2 (pin 6), S3 (pin 2), S4 (pin 15), and Carry-out C4 (pin 14) to 5 LED indicators.' }
          ]
        }
      },
      viva: [
        { q: 'Which pins supply power (VCC and GND) to IC 7483?', a: 'Pin 5 is VCC (+5V) and Pin 12 is GND (0V) — unlike most 16-pin ICs that use Pin 16 and Pin 8.' },
        { q: 'What is the maximum decimal sum a single 7483 can output?', a: 'When A = 15 (1111), B = 15 (1111), and C0 = 1, the sum is 31 (C4 = 1, S4..S1 = 1111).' },
        { q: 'What does C4 = 1 indicate in unsigned 4-bit addition?', a: 'That the sum is 16 or greater (carry/overflow out of the 4-bit range 0–15), with C4 having weight 16.' },
        { q: 'Explain ripple-carry delay in a 4-bit parallel adder.', a: 'Each stage i depends on carry Ci-1 from the previous stage, so the worst-case carry must ripple sequentially through stages 1 → 2 → 3 → 4.' },
        { q: 'How does IC 7483 speed up carry propagation in real silicon?', a: 'Internal 7483/74LS83 uses fast carry look-ahead logic across the 4 stages while functionally behaving like 4 cascaded full adders.' },
        { q: 'What should you connect to Pin 13 (C0) when performing ordinary 4-bit addition?', a: 'Connect Pin 13 (C0) to GND (Logic 0); leaving it floating in TTL acts like Logic 1 and adds an unwanted +1.' },
        { q: 'How would you build an 8-bit parallel adder using two 7483 ICs?', a: 'Connect C4 (Pin 14) of the lower 4-bit 7483 directly into C0 (Pin 13) of the upper 4-bit 7483.' },
        { q: 'For 9 + 7 with C0 = 0, why are all four sum LEDs S4..S1 equal to 0?', a: 'Because 9 + 7 = 16 = 10000₂: the carry ripples all the way to C4 = 1 while S4 S3 S2 S1 = 0000.' }
      ]
    },
    {
      id: 7,
      kind: 'addsub4',
      sidebarSub: 'Adder/Subtractor (7483+7486)',
      code: 'EXP 07',
      title: '4-Bit Adder / Subtractor (IC 7483 + IC 7486)',
      shortTitle: '4-Bit Adder/Subtractor',
      subtitle: 'Switch between 4-bit Addition (M=0) and 2’s-Complement Subtraction (M=1) using IC 7483 and quad XOR IC 7486.',
      ready: true,
      ics: ['7483', '7486'],
      aim: {
        objective:
          'To construct and verify a 4-bit binary Adder/Subtractor circuit using IC 7483 and IC 7486 (quad XOR), controlled by a single mode switch M (M=0 for Add, M=1 for Subtract).',
        outcomes: [
          'Use XOR gates (7486) as programmable inverters controlled by mode line M (B ⊕ 0 = B; B ⊕ 1 = B̅).',
          'Perform 2’s complement subtraction A − B = A + B̅ + 1 by feeding M into both the XOR gates and C0 (Pin 13).',
          'Interpret C4 = 1 (positive result S directly) vs C4 = 0 (negative result = −(2’s complement of S)).'
        ],
        apparatus: [
          { item: 'Digital IC Trainer Kit / Breadboard', spec: '+5V DC supply, 9 switches (A4..A1, B4..B1, M), 5 LEDs', qty: '1' },
          { item: 'IC 7483 (4-Bit Binary Full Adder)', spec: '16-pin DIP (VCC = Pin 5, GND = Pin 12)', qty: '1' },
          { item: 'IC 7486 (Quad 2-Input XOR Gate)', spec: '14-pin DIP (VCC = Pin 14, GND = Pin 7)', qty: '1' },
          { item: 'Patch Cords / Jumper Wires', spec: 'Single-strand / pin-to-pin', qty: 'As req.' }
        ]
      },
      theory: {
        intro:
          'A single 4-bit adder (IC 7483) can perform both addition and subtraction when each B input passes through an XOR gate (IC 7486) controlled by Mode switch M, and M is also fed into Carry-in C0.',
        rules: [
          { title: 'Mode M = 0 (Addition: A + B)', desc: 'Each XOR outputs Bi ⊕ 0 = Bi (unchanged), and C0 = 0. IC 7483 computes A + B + 0. Final unsigned value = C4×16 + S.' },
          { title: 'Mode M = 1 (Subtraction: A − B)', desc: 'Each XOR outputs Bi ⊕ 1 = B̅i (1’s complement of B), and C0 = 1 adds +1 to form the 2’s complement: A + (B̅ + 1) = A − B.' },
          { title: 'Positive Result Rule (M = 1, C4 = 1)', desc: 'When A ≥ B, end-around carry C4 = 1. Ignore C4; the result is positive (+S directly). Worked example 9 − 5: 1001 + 1010 + 1 = 1 0100 → C4 = 1, S = 0100 = +4.' },
          { title: 'Negative Result Rule (M = 1, C4 = 0)', desc: 'When A < B, C4 = 0 and S is in 2’s complement form. Take the 2’s complement of S and add a minus sign. Worked example 5 − 9: 0101 + 0110 + 1 = 0 1100 → C4 = 0, S = 1100 → 2’s comp(1100) = 0100 → −4.' }
        ]
      },
      wiringByMode: {
        addsub: {
          label: 'IC 7483 + IC 7486 (4-Bit Adder/Subtractor)',
          ics: 'IC 7483 (16-pin) + IC 7486 (14-pin)',
          steps: [
            { title: 'Power FIRST on BOTH ICs', detail: 'Connect IC 7483 pin 5 to +5V and pin 12 to GND. Connect IC 7486 pin 14 to +5V and pin 7 to GND.' },
            { title: 'Wire Mode Control M', detail: 'Connect Mode switch M to IC 7483 C0 (pin 13) AND to one input of all four XOR gates on IC 7486 (pins 1, 4, 9, 12).' },
            { title: 'Wire Operand B through IC 7486 to IC 7483', detail: 'Connect B1→7486 pin 2, B2→pin 5, B3→pin 10, B4→pin 13. Connect XOR outputs 7486 pin 3→7483 B1 (pin 11), pin 6→B2 (pin 7), pin 8→B3 (pin 4), pin 11→B4 (pin 16).' },
            { title: 'Wire Operand A to IC 7483', detail: 'Connect A1→7483 pin 10, A2→pin 8, A3→pin 3, and A4→pin 1.' },
            { title: 'Connect Sum & Carry LEDs', detail: 'Connect S1 (pin 9), S2 (pin 6), S3 (pin 2), S4 (pin 15), and C4 (pin 14) to 5 LED indicators. Test M=0 (9+5) and M=1 (9−5, 5−9).' }
          ]
        }
      },
      viva: [
        { q: 'Why do we use XOR gates (7486) on the B inputs instead of NOT gates?', a: 'An XOR gate acts as a controlled inverter: B ⊕ 0 = B for addition, and B ⊕ 1 = B̅ for subtraction.' },
        { q: 'Why is the Mode line M also connected to Carry-in C0 (Pin 13)?', a: 'When M = 1, the XOR gates give the 1’s complement B̅; setting C0 = 1 adds 1 to convert it into the 2’s complement (B̅ + 1), yielding A − B.' },
        { q: 'In subtract mode (M = 1), what does C4 = 1 mean?', a: 'C4 = 1 means A ≥ B (no borrow needed). Discard C4 and read S4..S1 directly as a positive binary result.' },
        { q: 'In subtract mode (M = 1), what does C4 = 0 mean?', a: 'C4 = 0 means A < B (result is negative). The true negative magnitude is −(2’s complement of S).' },
        { q: 'Trace 9 − 5 on this circuit.', a: 'A=1001, B=0101, M=1 → B̅=1010, C0=1 → 1001 + 1010 + 1 = 1 0100 → C4=1, S=0100 (+4).' },
        { q: 'Trace 5 − 9 on this circuit.', a: 'A=0101, B=1001, M=1 → B̅=0110, C0=1 → 0101 + 0110 + 1 = 0 1100 → C4=0, S=1100 → 2’s comp(1100) = 0100 → −4.' },
        { q: 'What does the circuit output when M = 1 and A = B (e.g. 6 − 6)?', a: '0110 + 1001 + 1 = 1 0000 → C4 = 1 and S = 0000, giving +0.' },
        { q: 'How many XOR gates are inside one IC 7486, and is one IC enough for 4 bits?', a: 'IC 7486 contains 4 independent 2-input XOR gates, which matches the 4 bits B1..B4 exactly.' }
      ]
    },
    {
      id: 8,
      kind: 'mux',
      sidebarSub: '2:1 & 4:1 MUX (7411)',
      code: 'EXP 08',
      title: '2×1 and 4×1 Multiplexer (7404, 7411, 7432)',
      shortTitle: '2×1 & 4×1 Multiplexer',
      subtitle: 'Build 2×1 and 4×1 multiplexers from gates, implementing the 4×1 MUX with triple 3-input AND ICs (7411), 7404, and 7432.',
      ready: true,
      ics: ['7404', '7411', '7432'],
      aim: {
        objective:
          'To design and verify 2×1 and 4×1 multiplexers from logic gates, using triple 3-input AND gates (IC 7411 × 2), Hex NOT (IC 7404), and Quad OR (IC 7432) for the 4×1 MUX.',
        outcomes: [
          'Route a selected data input (I0–I1 or I0–I3) to output Y using select lines S or (S1, S0).',
          'Verify Y = S̅·I0 + S·I1 (2×1) and the 3-input minterm SOP expression Y = S1̅S0̅I0 + S1̅S0I1 + S1S0̅I2 + S1S0I3 (4×1) using U1=7404, U2=7411, U3=7411, U4=7432.',
          'Trace active 3-input AND product terms T0–T3 and the OR tree (U4 = 7432) for all select combinations (00, 01, 10, 11).'
        ],
        apparatus: [
          { item: 'Digital IC Trainer Kit / Breadboard', spec: '+5V DC supply, toggle switches & LED + 330Ω resistor', qty: '1' },
          { item: 'IC 7404 (Hex NOT)', spec: '14-pin DIP (VCC = Pin 14, GND = Pin 7)', qty: '1' },
          { item: 'IC 7411 (Triple 3-Input AND)', spec: '14-pin DIP (U2 & U3 for 4×1 MUX, VCC = Pin 14, GND = Pin 7)', qty: '2' },
          { item: 'IC 7432 (Quad 2-Input OR)', spec: '14-pin DIP (VCC = Pin 14, GND = Pin 7)', qty: '1' }
        ]
      },
      theory: {
        intro:
          'A Multiplexer (MUX) is a data selector that routes one of 2ⁿ data inputs onto a single output line Y based on n select inputs. In a 4×1 MUX, each product term needs a 3-input AND gate (IC 7411) combining two select literals and one data bit before ORing on IC 7432.',
        cards: [
          { title: '2×1 MUX (Gate-Level)', expr: 'Y = S̅·I0 + S·I1', desc: 'When S = 0, upper AND passes I0; when S = 1, lower AND passes I1 into the 7432 OR gate.' },
          { title: '4×1 MUX Expression', expr: 'Y = S1̅S0̅I0 + S1̅S0I1 + S1S0̅I2 + S1S0I3', desc: 'Select (S1, S0) = 00, 01, 10, 11 enables exactly one 3-input AND gate (T0–T3), passing its Ik directly to Y.' },
          { title: 'Stage 1 & 2: NOT + 3-Input ANDs (U1, U2, U3)', expr: 'T0=S1̅S0̅I0, T1=S1̅S0I1, T2=S1S0̅I2, T3=S1S0I3', desc: 'U1 (7404) gives S0̅ (Pin 2) & S1̅ (Pin 4). U2 (7411) builds T0 (U2.12), T1 (U2.6), T2 (U2.8); U3 (7411) Gate 1 builds T3 (U3.12) while its other two gates stay unused.' },
          { title: 'Stage 3: 4-Term OR Tree (U4 = 7432)', expr: 'Y = (T0 + T1) + (T2 + T3)', desc: 'U4 gates combine U2.12+U2.6 → U4.3 and U2.8+U3.12 → U4.6, then U4.9+U4.10 outputs Y at U4.8.' }
        ]
      },
      wiringByMode: {
        gate2x1: {
          label: 'Gate-Level 2×1 MUX (7404+7408+7432)',
          ics: 'IC 7404 + IC 7408 + IC 7432',
          steps: [
            { title: 'Power FIRST on all 3 ICs', detail: 'Connect pin 14 to +5V and pin 7 to GND on 7404, 7408, and 7432.' },
            { title: 'Wire Select & Inverter', detail: 'Connect Select switch S to 7404 pin 1 (1A) and 7408 pin 5 (2B). Wire 7404 pin 2 (1Y = S̅) to 7408 pin 2 (1B).' },
            { title: 'Wire Data Inputs I0, I1', detail: 'Connect Data I0 to 7408 pin 1 (1A) and Data I1 to 7408 pin 4 (2A).' },
            { title: 'Combine on OR & Connect Output Y', detail: 'Connect 7408 pin 3 (1Y) → 7432 pin 1 (1A) and 7408 pin 6 (2Y) → 7432 pin 2 (1B). Connect 7432 pin 3 (1Y) to Output LED Y.' }
          ]
        },
        gate4x1: {
          label: 'Gate-Level 4×1 MUX (U1=7404, U2=7411, U3=7411, U4=7432)',
          ics: 'U1=7404, U2=7411, U3=7411, U4=7432',
          steps: [
            { title: 'Power FIRST on U1, U2, U3 & U4', detail: 'Connect pin 14 (+5V VCC) and pin 7 (GND) on U1 (7404), U2 (7411), U3 (7411), and U4 (7432).' },
            { title: 'Wire Select Switches, Data Switches & U1 Inverters', detail: 'Connect S0 → U1.1, U2.4, U3.2 (so U1.2 = S0̅) and S1 → U1.3, U2.9, U3.1 (so U1.4 = S1̅). Wire data switches I0 → U2.13, I1 → U2.5, I2 → U2.11, and I3 → U3.13.' },
            { title: 'Wire 3-Input AND Gates U2 & U3 (7411)', detail: 'Connect U1.4 (S1̅) → U2.1, U2.3 and U1.2 (S0̅) → U2.2, U2.10. Outputs are T0 at U2.12, T1 at U2.6, T2 at U2.8, and T3 at U3.12 (leave U3 gates 2 & 3 unused).' },
            { title: 'Wire OR Tree U4 (7432) & Output LED Y', detail: 'Connect U2.12→U4.1 & U2.6→U4.2 (U4.3), U2.8→U4.4 & U3.12→U4.5 (U4.6), jumper U4.3→U4.9 & U4.6→U4.10, and connect U4.8 (Y) → LED Y via 330Ω resistor to GND.' }
          ]
        }
      },
      viva: [
        { q: 'What does a Multiplexer (MUX) do?', a: 'A Multiplexer acts as a digital data selector: it uses select lines to pick one of 2ⁿ parallel data inputs and route that single bit to one output line Y.' },
        { q: 'Why is a 3-input AND gate (IC 7411) needed in the 4×1 MUX circuit?', a: 'Each product term (S1̅S0̅I0, S1̅S0I1, S1S0̅I2, S1S0I3) multiplies three signals together: S1 or S1̅, S0 or S0̅, and its data input Ik. A 3-input AND gate (7411) computes each term in a single gate.' },
        { q: 'How many select lines would an 8×1 MUX need?', a: '3 select lines (S2, S1, S0), since 2³ = 8 data inputs require a 3-bit binary address.' },
        { q: 'Why does the 4×1 MUX require TWO IC 7411 chips (U2 and U3)?', a: 'Each IC 7411 provides three 3-input AND gates, while our 4×1 MUX needs four 3-input AND gates (T0–T2 on U2, T3 on U3 Gate 1, leaving U3 gates 2 and 3 unused).' },
        { q: 'Trace which gate is active and how I2 reaches Y when (S1, S0) = 10.', a: 'U2 Gate 3 (pins 9=S1=1, 10=S0̅=1, 11=I2) outputs T2 = I2 at U2.8 (while T0=T1=T3=0), passing through U4.4 → U4.6 → U4.10 → U4.8 (Y = I2).' },
        { q: 'How are the four product terms T0–T3 combined on U4 (IC 7432)?', a: 'Two 2-input OR gates form U4.3 = T0 + T1 and U4.6 = T2 + T3, and a third OR gate combines U4.9 + U4.10 → Y at U4.8.' },
        { q: 'On IC 7411, why is Gate 1 input 1C on Pin 13 instead of Pin 3?', a: 'Gate 1 spans the corner across power/pins: 1A=Pin 1, 1B=Pin 2, 1C=Pin 13, and 1Y=Pin 12 (so Pin 13 sits next to VCC Pin 14).' },
        { q: 'How can a 4×1 MUX implement a 3-variable Boolean function without extra gates?', a: 'Connect two variables to S1, S0 and tie each data input I0–I3 to 0, 1, C, or C̅ according to the function’s truth-table pairs.' }
      ]
    },
    {
      id: 9,
      kind: 'counter4017',
      sidebarSub: 'Decade Counter (4017)',
      code: 'EXP 09',
      title: 'Decade / Johnson Counter (IC 4017)',
      shortTitle: 'Decade Counter (4017)',
      subtitle: 'Step a 1-of-10 decoded sequence Q0–Q9 on rising clock edges using CMOS IC 4017 with Carry Out (CO), big digit & live waveforms.',
      ready: true,
      ics: ['4017'],
      aim: {
        objective:
          'To wire and verify CMOS IC 4017 as a decade (Johnson) counter that steps a single HIGH output sequentially across Q0–Q9 on rising clock edges.',
        outcomes: [
          'Wire power (VDD = Pin 16, VSS = Pin 8) and tie CMOS control inputs (CLK INHIBIT Pin 13, CLK Pin 14, RESET Pin 15) safely without leaving any input floating.',
          'Observe 1-of-10 one-hot decoded outputs Q0–Q9 driving LEDs through 330Ω current-limiting resistors.',
          'Verify Carry Out (CO, Pin 12) stays HIGH during Q0–Q4 and LOW during Q5–Q9 to cascade multi-digit counters (00–99).'
        ],
        apparatus: [
          { item: 'Digital IC Trainer Kit / Breadboard', spec: '+5V DC supply, debounced clock pulser, 10 LEDs + 330Ω resistors', qty: '1' },
          { item: 'IC 4017 (CMOS Decade Johnson Counter)', spec: '16-pin DIP (VDD = Pin 16, VSS/GND = Pin 8)', qty: '1' },
          { item: 'Patch Cords / Jumper Wires', spec: 'Single-strand / pin-to-pin', qty: 'As req.' }
        ]
      },
      theory: {
        intro:
          'IC 4017 is a 16-pin CMOS 5-stage Johnson (twisted-ring) counter combined with a built-in 1-of-10 decoder. Exactly ONE output among Q0–Q9 is HIGH (1) at any instant; each rising clock edge shifts that HIGH level Q0 → Q1 → ... → Q9 → Q0.',
        bullets: [
          'Clock (CLK, Pin 14) & CLK INHIBIT (Pin 13): Output advances on the rising (LOW→HIGH) edge of Pin 14 when Pin 13 = 0 and Pin 15 = 0. Making CLK INHIBIT = 1 freezes the counter.',
          'Asynchronous RESET (Pin 15): Taking Pin 15 HIGH (+5V) immediately forces Q0 = 1 and Q1–Q9 = 0 regardless of the clock. Tie Pin 15 to GND (0V) for normal counting.',
          'Carry Out (CO, Pin 12): Stays HIGH (1) for counts Q0–Q4 and goes LOW (0) for Q5–Q9, delivering one rising edge per 10 clock pulses (on Q9→Q0) to clock a second 4017 stage.',
          'CMOS chip: never leave pins 13, 14 and 15 floating — high-impedance CMOS inputs pick up electrical noise if left unconnected and cause erratic skipping or false resets.'
        ]
      },
      wiringByMode: {
        ic4017: {
          label: 'IC 4017 (CMOS Decade Johnson Counter)',
          ics: 'IC 4017 (16-pin DIP)',
          steps: [
            { title: 'Power FIRST (VDD & VSS)', detail: 'Connect pin 16 (VDD) to +5V and pin 8 (VSS) to GND.' },
            { title: 'Wire Control & Clock Inputs (No Floating Pins!)', detail: 'Connect CLK INHIBIT (pin 13) to GND, RESET (pin 15) to GND for counting (or +5V to reset to Q0), and debounced Clock to CLK (pin 14). CMOS chip: never leave pins 13, 14 and 15 floating.' },
            { title: 'Connect Output LEDs Q0–Q9 (+ 330Ω Resistors)', detail: 'Wire Q0(pin 3), Q1(pin 2), Q2(pin 4), Q3(pin 7), Q4(pin 10), Q5(pin 1), Q6(pin 5), Q7(pin 6), Q8(pin 9), and Q9(pin 11) each through a 330Ω resistor to an LED → GND. CO (pin 12) stays HIGH during Q0–Q4 and LOW during Q5–Q9.' }
          ]
        }
      },
      viva: [
        { q: 'Why is IC 4017 called a Johnson counter?', a: 'Internally it uses a 5-stage twisted-ring (Johnson) shift register where the inverted output of the 5th flip-flop feeds back to the 1st stage, producing 10 unique glitch-free states decoded into Q0–Q9.' },
        { q: 'Why is IC 4017 called a decade counter?', a: 'Because it cycles through 10 distinct decoded states (Q0 through Q9) before returning to Q0 on the 10th rising clock pulse, dividing input frequency by 10.' },
        { q: 'What does CO (Carry Out, Pin 12) do?', a: 'CO stays HIGH (1) for states Q0–Q4 (first 5 clocks) and LOW (0) for Q5–Q9 (next 5 clocks), providing a ÷10 square wave with one rising edge every 10 input clocks on the Q9→Q0 transition.' },
        { q: 'What is the difference between IC 4017 and IC 7490?', a: 'IC 4017 (CMOS) gives 10 one-hot decoded outputs (Q0–Q9, rising-edge clock, active-HIGH reset), whereas IC 7490 (TTL) gives 4-bit binary BCD outputs (QD QC QB QA, falling-edge clock, gated reset).' },
        { q: 'How do you cascade two IC 4017s to count from 00 to 99?', a: 'Feed the clock into the Units 4017 (Pin 14) and connect Units CO (Pin 12) to the Tens 4017 CLK (Pin 14), with both CLK INHIBIT pins tied to GND and both RESET pins tied together; every Q9→Q0 wrap makes CO rise and advance the Tens digit.' },
        { q: 'Why must pins 13 (CLK INHIBIT), 14 (CLK), and 15 (RESET) never be left floating on IC 4017?', a: 'Because CMOS inputs have extremely high input impedance; floating pins act like antennas for stray fields, causing random resets, frozen counts, or erratic stepping.' },
        { q: 'What happens if RESET (Pin 15) is taken HIGH (+5V)?', a: 'The counter immediately resets asynchronously to Q0 = 1 with Q1–Q9 = 0 and CO = 1, regardless of the clock input.' },
        { q: 'What happens if CLK INHIBIT (Pin 13) is held HIGH (+5V)?', a: 'The clock input at Pin 14 is blocked and the counter freezes on its current output until Pin 13 returns to GND.' }
      ]
    },
    {
      id: 10,
      kind: 'decoder2x4',
      sidebarSub: '2×4 Decoder (7404+7411)',
      code: 'EXP 10',
      title: '2×4 Line Decoder (ICs 7404 & 7411 × 2)',
      shortTitle: '2×4 Line Decoder',
      subtitle: 'Decode 2-bit input A1 (MSB), A0 (LSB) with active-HIGH enable E onto active-HIGH outputs Y0–Y3 using 7404 and two 7411 ICs.',
      ready: true,
      ics: ['7404', '7411'],
      aim: {
        objective:
          'To design and verify an active-HIGH 2-to-4 line decoder with active-HIGH enable E using IC 7404 (Hex NOT) and two IC 7411 (Triple 3-Input AND) chips.',
        outcomes: [
          'Invert A1 (MSB) and A0 (LSB) using U1 (7404) and generate four 3-input minterm products using U2 and U3 (7411).',
          'Verify Boolean equations Y0 = E·A1̅·A0̅, Y1 = E·A1̅·A0, Y2 = E·A1·A0̅, Y3 = E·A1·A0 with active-HIGH outputs.',
          'Observe that E = 0 forces all outputs Y0–Y3 to 0, while E = 1 illuminates exactly the addressed output LED.'
        ],
        apparatus: [
          { item: 'Digital IC Trainer Kit / Breadboard', spec: '+5V DC supply, 3 toggle switches (E, A1, A0), 4 LEDs + 330Ω resistors', qty: '1' },
          { item: 'IC 7404 (Hex NOT)', spec: '14-pin DIP (VCC = Pin 14, GND = Pin 7)', qty: '1' },
          { item: 'IC 7411 (Triple 3-Input AND)', spec: '14-pin DIP (VCC = Pin 14, GND = Pin 7)', qty: '2' }
        ]
      },
      theory: {
        intro:
          'A 2-to-4 Line Decoder activates one of four mutually exclusive active-HIGH output lines (Y0–Y3) corresponding to the 2-bit binary input A1 (MSB) and A0 (LSB), enabled when E = 1. Each output uses a 3-input AND gate (IC 7411) combining E with the true or complemented inputs.',
        bullets: [
          'Enable Control (E, Active-HIGH): When E = 0, every 3-input AND gate receives a 0, forcing all four outputs Y0 = Y1 = Y2 = Y3 = 0 regardless of A1 and A0.',
          'Inverters (U1 = 7404): A1 connects to U1.1 (output U1.2 = A1̅) and A0 connects to U1.3 (output U1.4 = A0̅).',
          'Three-Input AND Minterms (U2, U3 = 7411): Each 7411 chip holds three 3-input AND gates, so U2 produces Y0 (Pin 12), Y1 (Pin 6), and Y2 (Pin 8), while U3 produces Y3 (Pin 12) and leaves its unused gates empty.',
          'Active-HIGH Outputs: Y0–Y3 each connect through a 330Ω resistor to an LED → GND, lighting up the single decoded line HIGH (1).'
        ]
      },
      wiringByMode: {
        dec7411: {
          label: 'Gate-Level 2×4 Decoder (U1=7404, U2=7411, U3=7411)',
          ics: 'IC 7404 + 2 × IC 7411',
          steps: [
            { title: 'Power FIRST on U1, U2 & U3', detail: 'Connect pin 14 to +5V (VCC) and pin 7 to GND (0V) on U1 (7404), U2 (7411), and U3 (7411).' },
            { title: 'Wire Inputs & Inverters (U1 = 7404)', detail: 'Connect E to U2.13, U2.5, U2.11, and U3.13. Connect A1 (MSB) → U1.1, U2.9, U3.1 (so U1.2 = A1̅) and A0 (LSB) → U1.3, U2.4, U3.2 (so U1.4 = A0̅).' },
            { title: 'Wire 3-Input AND Gates (U2 & U3 = 7411)', detail: 'On U2: wire U1.2→U2.1 & U2.3, and U1.4→U2.2 & U2.10 (giving Y0 at U2.12, Y1 at U2.6, Y2 at U2.8). On U3: wire A1→U3.1, A0→U3.2, E→U3.13 (Y3 at U3.12); leave unused gates on U3 empty.' },
            { title: 'Connect Active-HIGH Output LEDs (Y0–Y3)', detail: 'Connect U2.12 (Y0), U2.6 (Y1), U2.8 (Y2), and U3.12 (Y3) each through a 330Ω resistor to an LED → GND. With E = 1, only the selected output lights up (1).' }
          ]
        }
      },
      viva: [
        { q: 'What happens to outputs Y0–Y3 when active-HIGH Enable E = 0?', a: 'Since E feeds one input of every 3-input AND gate in U2 and U3, setting E = 0 forces all outputs Y0, Y1, Y2, and Y3 to 0 regardless of A1 and A0.' },
        { q: 'Write the Boolean expression for each output Y0–Y3.', a: 'Y0 = E·A1̅·A0̅, Y1 = E·A1̅·A0, Y2 = E·A1·A0̅, and Y3 = E·A1·A0.' },
        { q: 'Why does this 2×4 decoder require TWO IC 7411 chips (U2 and U3)?', a: 'Each IC 7411 contains only three 3-input AND gates, whereas generating 4 enabled outputs Y0–Y3 requires four 3-input AND gates (3 on U2 + 1 on U3).' },
        { q: 'Which output turns ON when E = 1, A1 (MSB) = 1, and A0 (LSB) = 0, and on which IC pin?', a: 'Binary A1A0 = 10₂ = 2, so Y2 at U2.8 goes HIGH (1) while Y0, Y1, and Y3 remain 0.' },
        { q: 'What should be done with the remaining two 3-input AND gates on IC U3 (7411)?', a: 'They are not needed for the 4-output decoder, so those unused gates on U3 are left empty/unwired.' },
        { q: 'On IC 7411, which pins belong to Gate 1 (used for Y0 on U2 and Y3 on U3)?', a: 'Pin 1 (1A), Pin 2 (1B), and Pin 13 (1C) are the three inputs, and Pin 12 (1Y) is the output.' },
        { q: 'How does a 2×4 decoder relate to combinational logic synthesis?', a: 'When E = 1, outputs Y0–Y3 generate all four minterms m0–m3 of (A1, A0), so ORing chosen outputs with an IC 7432 realizes any 2-variable Boolean function.' },
        { q: 'What is the difference between a 2×4 Decoder and a 1×4 Demultiplexer?', a: 'They share the same gate structure: treating E as the single serial data input D and (A1, A0) as select lines routes D to the selected output line Yk.' }
      ]
    }
  ];

  global.DELabExperiments = {
    TABS: TABS,
    EXPERIMENTS: EXPERIMENTS
  };
})(window);
