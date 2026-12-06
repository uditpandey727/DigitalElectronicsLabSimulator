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
      sidebarSub: 'Ready · 6 Gates · 6 ICs',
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
      sidebarSub: 'Ready · NAND Only (7400)',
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
      sidebarSub: 'Ready · NOR Only (7402)',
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
      sidebarSub: 'Ready · Half & Full Adder',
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
      sidebarSub: 'Ready · Half & Full Subtractor',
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
      sidebarSub: 'Ready · 4-Bit Adder (7483)',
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
      sidebarSub: 'Ready · Adder/Subtractor (7483+7486)',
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
      sidebarSub: 'Ready · 2:1 & 4:1 MUX + 74157/153',
      code: 'EXP 08',
      title: '2×1 and 4×1 Multiplexer (Gates + 74157 / 74153)',
      shortTitle: '2×1 & 4×1 Multiplexer',
      subtitle: 'Build 2×1 and 4×1 multiplexers from basic gates (7404, 7408, 7432) and compare with MSI ICs 74157 & 74153.',
      ready: true,
      ics: ['74157', '74153', '7404', '7408', '7432'],
      aim: {
        objective:
          'To design and verify 2×1 and 4×1 multiplexers using basic logic gates (7404 NOT, 7408 AND, 7432 OR) and compare them with MSI multiplexer ICs 74157 (quad 2:1) and 74153 (dual 4:1).',
        outcomes: [
          'Route a selected data input (I0–I3) to output Y using select lines S (or S1, S0).',
          'Verify gate-level equations Y = S̅·I0 + S·I1 (2×1) and Y = S1̅S0̅I0 + S1̅S0I1 + S1S0̅I2 + S1S0I3 (4×1).',
          'Test active-low Strobe/Enable inputs on IC 74157 (Pin 15) and IC 74153 (Pin 1).'
        ],
        apparatus: [
          { item: 'Digital IC Trainer Kit / Breadboard', spec: '+5V DC supply, toggle switches & LED', qty: '1' },
          { item: 'IC 7404, 7408, 7432', spec: 'For gate-level 2×1 & 4×1 MUX construction', qty: '1 each' },
          { item: 'IC 74157 (Quad 2:1 MUX)', spec: '16-pin DIP (VCC = Pin 16, GND = Pin 8)', qty: '1' },
          { item: 'IC 74153 (Dual 4:1 MUX)', spec: '16-pin DIP (VCC = Pin 16, GND = Pin 8)', qty: '1' }
        ]
      },
      theory: {
        intro:
          'A Multiplexer (MUX) is a data selector that routes one of 2ⁿ data inputs onto a single output line Y based on n select inputs. Only one AND gate in the gate-level sum-of-products network is enabled at a time.',
        cards: [
          { title: '2×1 MUX (Gate-Level)', expr: 'Y = S̅·I0 + S·I1', desc: 'When S = 0, upper AND passes I0; when S = 1, lower AND passes I1. Built with 1 NOT (7404) + 2 AND (7408) + 1 OR (7432).' },
          { title: '4×1 MUX (Gate-Level)', expr: 'Y = S1̅S0̅I0 + S1̅S0I1 + S1S0̅I2 + S1S0I3', desc: 'Select (S1, S0) = 00, 01, 10, 11 enables exactly one of the four 3-input AND paths into the final OR gate.' },
          { title: 'IC 74157 (Quad 2:1)', expr: '1Y = G̅̅ · (S̅·1A + S·1B)', desc: 'Four 2:1 MUXes sharing Select (Pin 1) and active-low Strobe (Pin 15). When Strobe = 1, all Y outputs stay 0.' },
          { title: 'IC 74153 (Dual 4:1)', expr: '1Y = 1G̅̅ · (B̅A̅·1C0 + B̅A·1C1 + BA̅·1C2 + BA·1C3)', desc: 'Two 4:1 MUXes sharing B (MSB, Pin 2) and A (LSB, Pin 14), with active-low enable 1G (Pin 1).' }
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
        ic74157: {
          label: 'IC 74157 (Quad 2:1 MUX)',
          ics: 'IC 74157 (16-pin DIP)',
          steps: [
            { title: 'Power FIRST', detail: 'Connect pin 16 to +5V (VCC) and pin 8 to GND (0V).' },
            { title: 'Wire Select, Strobe & Data Inputs', detail: 'Connect Strobe (pin 15) to GND (active-low enable). Connect Select S to pin 1, 1A to pin 2, and 1B to pin 3.' },
            { title: 'Connect Output', detail: 'Connect 1Y (pin 4) to Output LED Y. Verify S=0 passes 1A and S=1 passes 1B.' }
          ]
        },
        ic74153: {
          label: 'IC 74153 (Dual 4:1 MUX)',
          ics: 'IC 74153 (16-pin DIP)',
          steps: [
            { title: 'Power FIRST', detail: 'Connect pin 16 to +5V (VCC) and pin 8 to GND (0V).' },
            { title: 'Wire Enable & Select Inputs', detail: 'Connect 1G (pin 1, active low) to GND. Connect Select B (MSB) to pin 2 and Select A (LSB) to pin 14.' },
            { title: 'Wire 4 Data Inputs (1C0–1C3)', detail: 'Connect 1C0→pin 6, 1C1→pin 5, 1C2→pin 4, and 1C3→pin 3.' },
            { title: 'Connect Output', detail: 'Connect 1Y (pin 7) to Output LED Y and verify BA = 00..11 selects 1C0..1C3.' }
          ]
        }
      },
      viva: [
        { q: 'Why is a Multiplexer called a "data selector" or parallel-to-serial converter?', a: 'Because it selects one of many parallel input lines using select bits and routes that single bit to one output line Y.' },
        { q: 'How many select lines are needed for a 16×1 Multiplexer?', a: '4 select lines, since 2⁴ = 16.' },
        { q: 'What happens on IC 74157 if Strobe (Pin 15) is connected to +5V (HIGH)?', a: 'Strobe is active-low, so pulling Pin 15 HIGH disables the chip and forces all outputs 1Y..4Y to 0 regardless of inputs.' },
        { q: 'On IC 74153, which pin is the MSB select and which is the LSB select?', a: 'Pin 2 (B) is the MSB select and Pin 14 (A) is the LSB select.' },
        { q: 'How many 2-input AND and OR gates are needed if building a 4×1 MUX strictly with 2-input ICs (7408, 7432)?', a: 'Each 3-input AND takes two 2-input ANDs (8 total for 4 channels), and the 4-input OR takes three 2-input ORs (plus 2 NOTs from 7404).' },
        { q: 'Can a 4×1 MUX implement any 3-variable Boolean function without extra gates?', a: 'Yes (or any 2-variable function by tying I0–I3 to 0/1, and any 3-variable function by feeding the 3rd variable C or C̅ to I0–I3).' },
        { q: 'Why are IC 74157 and 74153 useful compared to wiring discrete 7404/7408/7432 gates?', a: 'They pack four 2:1 MUXes (74157) or two 4:1 MUXes (74153) with built-in active-low enable/strobe into a single 16-pin chip.' },
        { q: 'How can you build an 8×1 MUX using IC 74153 (dual 4:1 MUX)?', a: 'Feed A and B to pins 14 and 2, feed the 3rd select bit C to 1G and C̅ to 2G, and OR outputs 1Y (pin 7) and 2Y (pin 9).' }
      ]
    },
    {
      id: 9,
      kind: 'counter7490',
      sidebarSub: 'Ready · BCD Counter (7490)',
      code: 'EXP 09',
      title: 'MOD-10 / Decade / BCD Counter (IC 7490)',
      shortTitle: 'MOD-10 BCD Counter',
      subtitle: 'Step through BCD states 0000 to 1001 (0–9) with live LEDs, big decimal digit, state table & live timing waveforms.',
      ready: true,
      ics: ['7490'],
      aim: {
        objective:
          'To wire and verify IC 7490 as a MOD-10 (decade / BCD) ripple counter counting from 0000 (0) to 1001 (9) and resetting automatically to 0000 on the 10th clock pulse.',
        outcomes: [
          'Cascade the internal ÷2 (INA→QA) and ÷5 (INB→QB,QC,QD) sections by connecting QA (Pin 12) to INB (Pin 1).',
          'Configure asynchronous reset pins R0(1), R0(2), R9(1), R9(2) properly for counting vs reset-to-0000.',
          'Read BCD outputs QD QC QB QA (Pins 11, 8, 9, 12) and interpret their timing waveforms.'
        ],
        apparatus: [
          { item: 'Digital IC Trainer Kit / Breadboard', spec: '+5V supply, debounced clock pulser, 4 LEDs', qty: '1' },
          { item: 'IC 7490 (Decade Counter)', spec: '14-pin DIP (VCC = Pin 5, GND = Pin 10, NC = Pins 4, 13)', qty: '1' },
          { item: 'Patch Cords / Jumper Wires', spec: 'Single-strand / pin-to-pin', qty: 'As req.' }
        ]
      },
      theory: {
        intro:
          'IC 7490 contains two separate counters: a MOD-2 (÷2) section clocked at INA (Pin 14) with output QA (Pin 12), and a MOD-5 (÷5) section clocked at INB (Pin 1) with outputs QB (Pin 9), QC (Pin 8), and QD (Pin 11). Both toggle on the falling (HIGH→LOW) clock edge.',
        bullets: [
          'BCD (MOD-10) Wiring: Connect Clock → Pin 14 (INA) and jumper Pin 12 (QA) → Pin 1 (INB). The ÷2 output clocks the ÷5 counter, giving 2 × 5 = 10 states (0000 to 1001).',
          'Normal Counting Mode: Tie R0(1) (Pin 2), R0(2) (Pin 3), R9(1) (Pin 6), and R9(2) (Pin 7) to GND (Logic 0).',
          'Asynchronous Reset to 0000: Making BOTH R0(1) and R0(2) HIGH (while at least one R9 is LOW) immediately clears QD QC QB QA = 0000 regardless of the clock.',
          'Non-Standard Power Pins: Pin 5 is VCC (+5V) and Pin 10 is GND (0V). Pins 4 and 13 are NC (no connection).'
        ]
      },
      wiringByMode: {
        ic7490: {
          label: 'IC 7490 (MOD-10 BCD Counter)',
          ics: 'IC 7490 (14-pin DIP)',
          steps: [
            { title: 'Power FIRST (Non-corner pins!)', detail: 'Connect pin 5 to +5V (VCC) and pin 10 to GND (0V). Leave pins 4 and 13 unconnected (NC).' },
            { title: 'Ground Reset & Set-9 Inputs', detail: 'Connect R0(1) (pin 2), R0(2) (pin 3), R9(1) (pin 6), and R9(2) (pin 7) to GND for normal counting. (For manual reset, take pins 2 & 3 HIGH while R9 stays LOW.)' },
            { title: 'Cascade QA to INB & Wire Clock', detail: 'Jumper QA (pin 12) directly to INB (pin 1). Connect the debounced Clock Pulse output to INA (pin 14).' },
            { title: 'Connect BCD Output LEDs (QD–QA)', detail: 'Connect QD (MSB, pin 11), QC (pin 8), QB (pin 9), and QA (LSB, pin 12) to 4 LEDs and pulse the clock 0→9→0.' }
          ]
        }
      },
      viva: [
        { q: 'Why is IC 7490 called a Decade or MOD-10 counter?', a: 'Because it counts through 10 distinct states (0000 to 1001 in BCD, i.e., 0 to 9) and returns to 0000 on the 10th clock pulse.' },
        { q: 'What are the VCC and GND pin numbers on IC 7490?', a: 'Pin 5 is VCC (+5V) and Pin 10 is GND (0V); Pins 4 and 13 are NC.' },
        { q: 'Why do we jumper Pin 12 (QA) to Pin 1 (INB)?', a: 'Pin 14→Pin 12 is an internal ÷2 counter and Pin 1→Pins 9,8,11 is a ÷5 counter; cascading QA into INB forms a 2 × 5 = 10 BCD counter.' },
        { q: 'How do you reset IC 7490 to 0000 at any time?', a: 'Make BOTH R0(1) (Pin 2) and R0(2) (Pin 3) HIGH (1) while at least one R9 pin (6 or 7) is LOW (0).' },
        { q: 'What happens if BOTH R9(1) (Pin 6) and R9(2) (Pin 7) are made HIGH?', a: 'The counter asynchronously sets to BCD 9 (QD QC QB QA = 1001), overriding R0.' },
        { q: 'On which clock edge does IC 7490 change state?', a: 'On the negative-going (falling, HIGH-to-LOW) edge of the clock pulse.' },
        { q: 'Why must a mechanical pushbutton be debounced when clocking Pin 14?', a: 'Contact bounce generates dozens of fast falling edges per press, making the counter skip several digits at once.' },
        { q: 'If the clock frequency at INA is 10 kHz, what is the frequency at QD (Pin 11)?', a: '1 kHz (10 kHz divided by 10), because QD completes one full cycle every 10 input pulses.' }
      ]
    },
    {
      id: 10,
      kind: 'decoder2x4',
      sidebarSub: 'Ready · 2×4 Decoder (74139)',
      code: 'EXP 10',
      title: '2×4 Line Decoder (IC 74139 + Gate-Level)',
      shortTitle: '2×4 Line Decoder',
      subtitle: 'Decode 2-bit input (B, A) with active-low enable E onto active-low outputs Y0–Y3 (74139) and compare with active-high gate decoder.',
      ready: true,
      ics: ['74139', '7404', '7408'],
      aim: {
        objective:
          'To verify the operation of a 2-to-4 line decoder using IC 74139 (active-low outputs and active-low enable) and compare it with an active-high gate-level decoder (4 AND + 2 NOT gates).',
        outcomes: [
          'Decode binary inputs B (MSB) and A (LSB) into 4 mutually exclusive output lines Y0–Y3.',
          'Observe active-low behavior on 74139: when E (1G) = 0, the selected output goes 0 while unselected outputs stay 1; when E = 1, all outputs stay 1.',
          'Contrast active-low MSI decoders (74139) with active-high gate-level AND decoders (7404 + 7408).'
        ],
        apparatus: [
          { item: 'Digital IC Trainer Kit / Breadboard', spec: '+5V DC supply, 3 switches (E, B, A), 4 LEDs', qty: '1' },
          { item: 'IC 74139 (Dual 2-to-4 Line Decoder)', spec: '16-pin DIP (VCC = Pin 16, GND = Pin 8)', qty: '1' },
          { item: 'IC 7404 (Hex NOT) + IC 7408 (Quad AND)', spec: 'For active-high gate-level version', qty: '1 each' }
        ]
      },
      theory: {
        intro:
          'A 2-to-4 Decoder converts a 2-bit binary code (B = MSB, A = LSB) into one of 4 output lines (Y0–Y3). IC 74139 uses NAND-based active-low outputs controlled by an active-low enable 1G (E), whereas a basic AND-gate decoder produces active-high outputs.',
        comparison: [
          { aspect: 'Output Polarity', ic74139: 'Active-Low (selected Yk = 0, others = 1)', gates: 'Active-High (selected Yk = 1, others = 0)' },
          { aspect: 'Enable Pin', ic74139: '1G (Pin 1) active-low: E = 1 forces ALL outputs = 1', gates: 'No enable in basic 4-AND + 2-NOT circuit (always active)' },
          { aspect: 'Boolean Form', ic74139: 'Yk = (E̅ · mk)̅  (NAND stage)', gates: 'Y0=B̅A̅, Y1=B̅A, Y2=BA̅, Y3=BA (AND stage)' },
          { aspect: 'Practical Use', ic74139: 'Drives active-low Chip Select (CS̅) on RAM, ROM & MUX chips', gates: 'Teaches minterm generation directly from SOP logic' }
        ]
      },
      wiringByMode: {
        ic74139: {
          label: 'IC 74139 (Active-Low 2:4 Decoder)',
          ics: 'IC 74139 (16-pin DIP)',
          steps: [
            { title: 'Power FIRST', detail: 'Connect pin 16 to +5V (VCC) and pin 8 to GND (0V).' },
            { title: 'Connect Enable & Select Inputs', detail: 'Connect Enable switch E (1G, active low) to pin 1, Select A (LSB) to pin 2, and Select B (MSB) to pin 3.' },
            { title: 'Connect Active-Low Outputs (Y0–Y3)', detail: 'Connect 1Y0 (pin 4), 1Y1 (pin 5), 1Y2 (pin 6), and 1Y3 (pin 7) to 4 LEDs. With E = 0, the selected output LED turns OFF (0) while the other 3 stay ON (1).' }
          ]
        },
        gates: {
          label: 'Gate-Level 2:4 Decoder (7404 + 7408)',
          ics: 'IC 7404 (2 NOT) + IC 7408 (4 AND)',
          steps: [
            { title: 'Power FIRST on BOTH ICs', detail: 'Connect pin 14 to +5V and pin 7 to GND on both IC 7404 and IC 7408.' },
            { title: 'Wire Inputs & Inverters', detail: 'Connect B (MSB) → 7404 pin 1 (1A → B̅ on pin 2) and A (LSB) → 7404 pin 3 (2A → A̅ on pin 4).' },
            { title: 'Wire 4 AND Minterms (7408)', detail: 'G1 (Y0=B̅·A̅): pins 1←B̅, 2←A̅; G2 (Y1=B̅·A): pins 4←B̅, 5←A; G3 (Y2=B·A̅): pins 9←B, 10←A̅; G4 (Y3=B·A): pins 12←B, 13←A.' },
            { title: 'Connect Active-High Outputs (Y0–Y3)', detail: 'Connect pins 3 (Y0), 6 (Y1), 8 (Y2), and 11 (Y3) of IC 7408 to 4 LEDs. Only the selected output lights up (1).' }
          ]
        }
      },
      viva: [
        { q: 'What does "active-low output" mean on IC 74139?', a: 'When a line is selected and enabled, its voltage goes to Logic 0 (LOW), while all unselected lines remain at Logic 1 (HIGH).' },
        { q: 'What happens to 1Y0–1Y3 on IC 74139 when Enable 1G (Pin 1) is HIGH (1)?', a: 'The decoder is disabled, so ALL four outputs 1Y0, 1Y1, 1Y2, 1Y3 stay HIGH (1) regardless of A and B.' },
        { q: 'Which output goes LOW when 1G = 0, B (MSB) = 1, and A (LSB) = 0?', a: 'Binary BA = 10₂ = 2, so 1Y2 (Pin 6) goes 0 while 1Y0, 1Y1, 1Y3 remain 1.' },
        { q: 'How does the gate-level 2×4 decoder (4 AND + 2 NOT) differ from IC 74139?', a: 'The gate-level version produces active-high outputs (selected line = 1, others = 0) and lacks the active-low enable gating.' },
        { q: 'Why do commercial TTL decoders like 74139 and 74138 prefer active-low outputs?', a: 'NAND gates in TTL switch faster and sink current better than AND gates, and most memory/peripheral Chip-Select (CS̅) pins are active-low.' },
        { q: 'How many 2-to-4 decoders inside one IC 74139, and how can you build a 3-to-8 decoder with them?', a: 'Two independent 2:4 decoders. Feed inputs A, B to both sections, connect C to 2G and C̅ (or C directly via an inverter) to 1G and 2G.' },
        { q: 'What is the difference between a Decoder and a Demultiplexer?', a: 'A decoder with an enable input acts as a demultiplexer: feed the data bit into the enable pin E and route it to the output selected by B, A.' },
        { q: 'How can you implement a Full Adder sum or any 2-variable function using a 74139?', a: 'Because 74139 generates active-low minterms m̅0..m̅3, connecting selected outputs into a NAND gate produces the sum-of-minterms SOP function.' }
      ]
    }
  ];

  global.DELabExperiments = {
    TABS: TABS,
    EXPERIMENTS: EXPERIMENTS
  };
})(window);
