(function (global) {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';

  var GATE_META = {
    AND: {
      name: 'AND',
      expr: 'Y = A · B',
      inputs: 2,
      evalFn: function (a, b) {
        return a & b ? 1 : 0;
      }
    },
    OR: {
      name: 'OR',
      expr: 'Y = A + B',
      inputs: 2,
      evalFn: function (a, b) {
        return a | b ? 1 : 0;
      }
    },
    NOT: {
      name: 'NOT',
      expr: 'Y = A̅',
      inputs: 1,
      evalFn: function (a) {
        return a ? 0 : 1;
      }
    },
    NAND: {
      name: 'NAND',
      expr: 'Y = (A · B)̅',
      inputs: 2,
      evalFn: function (a, b) {
        return a & b ? 0 : 1;
      }
    },
    NOR: {
      name: 'NOR',
      expr: 'Y = (A + B)̅',
      inputs: 2,
      evalFn: function (a, b) {
        return a | b ? 0 : 1;
      }
    },
    XOR: {
      name: 'XOR',
      expr: 'Y = A ⊕ B',
      inputs: 2,
      evalFn: function (a, b) {
        return a ^ b ? 1 : 0;
      }
    }
  };

  function svgEl(tag, attrs, text) {
    var el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        el.setAttribute(key, String(attrs[key]));
      });
    }
    if (text !== undefined && text !== null) {
      el.textContent = String(text);
    }
    return el;
  }

  function evaluateGate(type, a, b) {
    var meta = GATE_META[type];
    if (!meta) {
      throw new Error('Unsupported gate type: ' + type);
    }
    var bitA = a ? 1 : 0;
    var bitB = b ? 1 : 0;
    return meta.evalFn(bitA, bitB);
  }

  /**
   * Local pin anchor offsets inside the 96x60 symbol box.
   * Useful for auto-routing or connecting wires accurately.
   */
  function getGatePinOffsets(type) {
    if (type === 'NOT') {
      return {
        in1: { x: 0, y: 30 },
        out: { x: 96, y: 30 }
      };
    }
    return {
      in1: { x: 0, y: 18 },
      in2: { x: 0, y: 42 },
      out: { x: 96, y: 30 }
    };
  }

  /**
   * Builds standard ANSI/IEEE distinctive-shape logic gate SVG group
   * inside a local 96x60 coordinate box.
   */
  function createGateSymbolGroup(type, options) {
    var opts = options || {};
    var x = opts.x || 0;
    var y = opts.y || 0;
    var scale = opts.scale || 1;
    var in1Val = opts.in1Val ? 1 : 0;
    var in2Val = opts.in2Val ? 1 : 0;
    var inVals = Array.isArray(opts.inVals) ? opts.inVals : null;
    var outVal = opts.outVal ? 1 : 0;
    var isSelectedPath = Boolean(opts.isSelectedPath);
    var showInnerLabel = opts.showInnerLabel !== false;

    var g = svgEl('g', {
      transform: 'translate(' + x + ',' + y + ') scale(' + scale + ')',
      'data-gate-type': type
    });

    var highColor = '#22c55e';
    var lowColor = '#64748b';
    var bodyStroke = outVal ? '#22c55e' : isSelectedPath ? '#22d3ee' : '#94a3b8';
    var bodyFill = outVal ? '#102419' : isSelectedPath ? '#0e2430' : '#141d29';

    function stubColor(v) {
      return v ? highColor : lowColor;
    }

    // Input stubs drawn behind body so concave curves join cleanly
    if (type === 'NOT') {
      g.appendChild(
        svgEl('line', {
          x1: 0,
          y1: 30,
          x2: 20,
          y2: 30,
          stroke: stubColor(inVals ? inVals[0] : in1Val),
          'stroke-width': 2.5,
          'stroke-linecap': 'round',
          'data-port': 'in1'
        })
      );
    } else {
      var stubEndX = 18;
      if (type === 'OR' || type === 'NOR') {
        stubEndX = 22.5; // Extends slightly behind concave fill for clean join
      } else if (type === 'XOR') {
        stubEndX = 17.2; // Stops exactly on outer XOR arc without crossing gap
      }
      var listVals = inVals || [in1Val, in2Val];
      var stubYs = listVals.length === 4 ? [12, 24, 36, 48] : listVals.length === 3 ? [14, 30, 46] : [18, 42];
      for (var s = 0; s < stubYs.length; s += 1) {
        g.appendChild(
          svgEl('line', {
            x1: 0,
            y1: stubYs[s],
            x2: stubEndX,
            y2: stubYs[s],
            stroke: stubColor(listVals[s] ? 1 : 0),
            'stroke-width': 2.5,
            'stroke-linecap': 'round',
            'data-port': 'in' + (s + 1)
          })
        );
      }
    }

    // Output stub
    var outStartX = 66;
    if (type === 'NAND') outStartX = 77;
    else if (type === 'OR') outStartX = 68;
    else if (type === 'NOR') outStartX = 79;
    else if (type === 'XOR') outStartX = 72;
    else if (type === 'NOT') outStartX = 75;

    g.appendChild(
      svgEl('line', {
        x1: outStartX,
        y1: 30,
        x2: 96,
        y2: 30,
        stroke: stubColor(outVal),
        'stroke-width': 2.5,
        'stroke-linecap': 'round',
        'data-port': 'out'
      })
    );

    // Gate body geometry
    var bodyAttrs = {
      fill: bodyFill,
      stroke: bodyStroke,
      'stroke-width': 2.4,
      'stroke-linejoin': 'round',
      'data-role': 'gate-body'
    };

    if (type === 'AND' || type === 'NAND') {
      bodyAttrs.d = 'M 18 8 L 44 8 A 22 22 0 0 1 44 52 L 18 52 Z';
      g.appendChild(svgEl('path', bodyAttrs));
      if (type === 'NAND') {
        g.appendChild(
          svgEl('circle', {
            cx: 72,
            cy: 30,
            r: 5,
            fill: bodyFill,
            stroke: bodyStroke,
            'stroke-width': 2.3,
            'data-role': 'gate-bubble'
          })
        );
      }
    } else if (type === 'OR' || type === 'NOR') {
      bodyAttrs.d = 'M 16 8 Q 48 8 68 30 Q 48 52 16 52 Q 28 30 16 8 Z';
      g.appendChild(svgEl('path', bodyAttrs));
      if (type === 'NOR') {
        g.appendChild(
          svgEl('circle', {
            cx: 74,
            cy: 30,
            r: 5,
            fill: bodyFill,
            stroke: bodyStroke,
            'stroke-width': 2.3,
            'data-role': 'gate-bubble'
          })
        );
      }
    } else if (type === 'XOR') {
      g.appendChild(
        svgEl('path', {
          d: 'M 13 8 Q 25 30 13 52',
          fill: 'none',
          stroke: bodyStroke,
          'stroke-width': 2.4,
          'stroke-linecap': 'round',
          'data-role': 'gate-xor-arc'
        })
      );
      bodyAttrs.d = 'M 20 8 Q 52 8 72 30 Q 52 52 20 52 Q 32 30 20 8 Z';
      g.appendChild(svgEl('path', bodyAttrs));
    } else if (type === 'NOT') {
      bodyAttrs.d = 'M 20 10 L 64 30 L 20 50 Z';
      g.appendChild(svgEl('path', bodyAttrs));
      g.appendChild(
        svgEl('circle', {
          cx: 70,
          cy: 30,
          r: 5,
          fill: bodyFill,
          stroke: bodyStroke,
          'stroke-width': 2.3,
          'data-role': 'gate-bubble'
        })
      );
    }

    if (showInnerLabel) {
      var labelX = type === 'NOT' ? 35 : type === 'XOR' ? 44 : 40;
      g.appendChild(
        svgEl(
          'text',
          {
            x: labelX,
            y: 33.5,
            'text-anchor': 'middle',
            fill: outVal ? '#86efac' : '#cbd5e1',
            'font-family': 'ui-monospace, Menlo, Consolas, monospace',
            'font-size': type === 'NOT' ? '9' : '10.5',
            'font-weight': '700',
            'data-role': 'gate-label'
          },
          type
        )
      );
    }

    return g;
  }

  /**
   * Renders a standalone responsive SVG badge for a single gate symbol.
   */
  function renderStandaloneGateSVG(type, options) {
    var opts = options || {};
    var width = opts.width || 120;
    var height = opts.height || 72;
    var svg = svgEl('svg', {
      viewBox: '0 0 120 72',
      width: width,
      height: height,
      role: 'img',
      'aria-label': type + ' logic gate symbol'
    });
    svg.appendChild(
      createGateSymbolGroup(type, {
        x: 12,
        y: 6,
        scale: 1,
        in1Val: opts.in1Val || 0,
        in2Val: opts.in2Val || 0,
        outVal: opts.outVal || 0,
        showInnerLabel: opts.showInnerLabel !== false
      })
    );
    return svg;
  }

  /**
   * Evaluates a declarative circuit DAG given current input values.
   * spec: { inputs: [...], gates: [...], outputs: [...] }
   */
  function evaluateCircuit(spec, inputState) {
    var values = {};
    spec.inputs.forEach(function (inp) {
      values[inp.id] = inputState[inp.id] ? 1 : 0;
    });

    // Multi-pass topological resolution for arbitrary DAG depth
    var remaining = spec.gates.slice();
    var maxPasses = remaining.length + 2;
    var pass = 0;
    while (remaining.length > 0 && pass < maxPasses) {
      pass += 1;
      var nextRemaining = [];
      for (var i = 0; i < remaining.length; i += 1) {
        var gate = remaining[i];
        if (Array.isArray(gate.inputs)) {
          var allReady = gate.inputs.every(function (id) { return values[id] !== undefined; });
          if (allReady) {
            var bits = gate.inputs.map(function (id) { return values[id] ? 1 : 0; });
            if (gate.type === 'AND') values[gate.id] = bits.every(Boolean) ? 1 : 0;
            else if (gate.type === 'OR') values[gate.id] = bits.some(Boolean) ? 1 : 0;
            else if (gate.type === 'NAND') values[gate.id] = bits.every(Boolean) ? 0 : 1;
            else if (gate.type === 'NOR') values[gate.id] = bits.some(Boolean) ? 0 : 1;
            else if (gate.type === 'XOR') values[gate.id] = bits.reduce(function (a, b) { return a ^ b; }, 0);
          } else {
            nextRemaining.push(gate);
          }
        } else {
          var aReady = values[gate.in1] !== undefined;
          var bReady = gate.type === 'NOT' || values[gate.in2] !== undefined;
          if (aReady && bReady) {
            values[gate.id] = evaluateGate(gate.type, values[gate.in1], values[gate.in2]);
          } else {
            nextRemaining.push(gate);
          }
        }
      }
      remaining = nextRemaining;
    }

    spec.outputs.forEach(function (out) {
      values[out.id] = values[out.source] ? 1 : 0;
    });

    return values;
  }

  /**
   * Mounts a complete interactive circuit widget inside `container`.
   * Returns a controller `{ getInputs, setInputs, getValues }`.
   */
  function mountCircuit(container, spec, options) {
    var opts = options || {};
    var onChange = typeof opts.onChange === 'function' ? opts.onChange : null;

    var inputState = {};
    spec.inputs.forEach(function (inp) {
      if (opts.initialInputs && opts.initialInputs[inp.id] !== undefined) {
        inputState[inp.id] = opts.initialInputs[inp.id] ? 1 : 0;
      } else {
        inputState[inp.id] = inp.defaultValue ? 1 : 0;
      }
    });

    container.innerHTML = '';

    var frame = document.createElement('div');
    frame.className = 'circuit-board-frame';

    // Top accessible control bar
    var controlsBar = document.createElement('div');
    controlsBar.className = 'circuit-controls-bar';

    var toggleGroup = document.createElement('div');
    toggleGroup.className = 'input-toggle-group';

    var toggleButtons = {};
    spec.inputs.forEach(function (inp) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'input-switch-btn';
      btn.setAttribute('data-input-id', inp.id);
      btn.setAttribute('aria-pressed', inputState[inp.id] ? 'true' : 'false');
      btn.innerHTML =
        '<span>' +
        inp.label +
        (inp.pinLabel ? ' <small style="opacity:0.7">(' + inp.pinLabel + ')</small>' : '') +
        '</span>' +
        '<span class="switch-badge">' +
        inputState[inp.id] +
        '</span>';
      btn.addEventListener('click', function () {
        inputState[inp.id] = inputState[inp.id] ? 0 : 1;
        updateView();
      });
      toggleButtons[inp.id] = btn;
      toggleGroup.appendChild(btn);
    });

    var utilGroup = document.createElement('div');
    utilGroup.style.display = 'flex';
    utilGroup.style.gap = '8px';

    var cycleBtn = document.createElement('button');
    cycleBtn.type = 'button';
    cycleBtn.className = 'action-btn';
    cycleBtn.textContent = 'Next Row';
    cycleBtn.title = 'Cycle to next input combination';
    cycleBtn.addEventListener('click', function () {
      var n = spec.inputs.length;
      var currentInt = 0;
      for (var i = 0; i < n; i += 1) {
        currentInt = (currentInt << 1) | (inputState[spec.inputs[i].id] ? 1 : 0);
      }
      var nextInt = (currentInt + 1) % (1 << n);
      for (var j = 0; j < n; j += 1) {
        var shift = n - 1 - j;
        inputState[spec.inputs[j].id] = (nextInt >> shift) & 1;
      }
      updateView();
    });

    var resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'action-btn';
    resetBtn.textContent = 'Reset 0';
    resetBtn.addEventListener('click', function () {
      spec.inputs.forEach(function (inp) {
        inputState[inp.id] = 0;
      });
      updateView();
    });

    utilGroup.appendChild(cycleBtn);
    utilGroup.appendChild(resetBtn);
    controlsBar.appendChild(toggleGroup);
    controlsBar.appendChild(utilGroup);
    frame.appendChild(controlsBar);

    // SVG Canvas
    var vbW = spec.width || 560;
    var vbH = spec.height || 230;
    var svg = svgEl('svg', {
      viewBox: '0 0 ' + vbW + ' ' + vbH,
      class: 'circuit-svg',
      role: 'img',
      'aria-label': (spec.title || 'Interactive logic gate circuit')
    });

    // Glow filter definition
    var defs = svgEl('defs');
    var filter = svgEl('filter', {
      id: 'wire-glow-' + spec.id,
      filterUnits: 'userSpaceOnUse',
      x: -20,
      y: -20,
      width: vbW + 40,
      height: vbH + 40
    });
    filter.appendChild(svgEl('feGaussianBlur', { stdDeviation: '2.2', result: 'blur' }));
    var merge = svgEl('feMerge');
    merge.appendChild(svgEl('feMergeNode', { in: 'blur' }));
    merge.appendChild(svgEl('feMergeNode', { in: 'SourceGraphic' }));
    filter.appendChild(merge);
    defs.appendChild(filter);
    svg.appendChild(defs);

    // Subtle schematic grid backdrop inside SVG
    var bgRect = svgEl('rect', {
      x: 1,
      y: 1,
      width: vbW - 2,
      height: vbH - 2,
      rx: 8,
      fill: '#0a0f16',
      stroke: '#1e293b',
      'stroke-width': 1
    });
    svg.appendChild(bgRect);

    // Wire elements cache
    var wireRefs = [];
    (spec.wires || []).forEach(function (w) {
      var ptsStr = w.points
        .map(function (p) {
          return p[0] + ',' + p[1];
        })
        .join(' ');
      var line = svgEl('polyline', {
        points: ptsStr,
        fill: 'none',
        stroke: '#64748b',
        'stroke-width': 3,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        class: 'wire-path'
      });
      svg.appendChild(line);
      wireRefs.push({ spec: w, el: line });

      if (w.pinTag) {
        svg.appendChild(
          svgEl(
            'text',
            {
              x: w.pinTag.x,
              y: w.pinTag.y,
              'text-anchor': w.pinTag.anchor || 'middle',
              fill: '#94a3b8',
              'font-family': 'ui-monospace, Menlo, Consolas, monospace',
              'font-size': '10.5',
              'font-weight': '600'
            },
            w.pinTag.text
          )
        );
      }
    });

    // Optional junction dots
    var junctionRefs = [];
    (spec.junctions || []).forEach(function (j) {
      var dot = svgEl('circle', {
        cx: j.x,
        cy: j.y,
        r: 4,
        fill: '#64748b'
      });
      svg.appendChild(dot);
      junctionRefs.push({ spec: j, el: dot });
    });

    // Gate placeholders (updated dynamically by swapping/updating group)
    var gateLayer = svgEl('g', { 'data-layer': 'gates' });
    svg.appendChild(gateLayer);

    // Interactive Input Nodes in SVG
    var inputNodeRefs = {};
    spec.inputs.forEach(function (inp) {
      var labelLen = inp.label.length;
      var boxW = labelLen >= 3 ? 66 : labelLen === 2 ? 56 : 48;
      var leftX = 24 - boxW; // Keep right edge fixed at x=24 so wires connect cleanly
      var labelCenterX = leftX + (boxW - 22) / 2;

      var g = svgEl('g', {
        transform: 'translate(' + inp.x + ',' + inp.y + ')',
        class: 'circuit-input-node',
        tabindex: '0',
        role: 'button',
        'aria-label': 'Toggle input ' + inp.label
      });

      // Invisible generous touch hitbox
      g.appendChild(
        svgEl('rect', {
          x: leftX - 4,
          y: -26,
          width: boxW + 12,
          height: 52,
          fill: 'transparent'
        })
      );

      var box = svgEl('rect', {
        x: leftX,
        y: -20,
        width: boxW,
        height: 40,
        rx: 7,
        fill: '#141c27',
        stroke: '#475569',
        'stroke-width': 2,
        class: 'input-box-outline'
      });

      var nameText = svgEl(
        'text',
        {
          x: labelCenterX,
          y: 5,
          'text-anchor': 'middle',
          fill: '#cbd5e1',
          'font-family': 'ui-monospace, Menlo, Consolas, monospace',
          'font-size': labelLen >= 3 ? '12.5' : '14.5',
          'font-weight': '700'
        },
        inp.label
      );

      var valBg = svgEl('rect', {
        x: 2,
        y: -12,
        width: 17,
        height: 24,
        rx: 4,
        fill: '#334155'
      });

      var valText = svgEl(
        'text',
        {
          x: 10.5,
          y: 5.5,
          'text-anchor': 'middle',
          fill: '#e2e8f0',
          'font-family': 'ui-monospace, Menlo, Consolas, monospace',
          'font-size': '14.5',
          'font-weight': '700'
        },
        '0'
      );

      // Terminal pin dot at right edge
      var terminalDot = svgEl('circle', {
        cx: 24,
        cy: 0,
        r: 4,
        fill: '#64748b'
      });

      g.appendChild(box);
      g.appendChild(nameText);
      g.appendChild(valBg);
      g.appendChild(valText);
      g.appendChild(terminalDot);

      if (inp.pinLabel) {
        g.appendChild(
          svgEl(
            'text',
            {
              x: leftX + boxW / 2,
              y: 34,
              'text-anchor': 'middle',
              fill: '#94a3b8',
              'font-family': 'ui-monospace, Menlo, Consolas, monospace',
              'font-size': '11'
            },
            inp.pinLabel
          )
        );
      }

      function toggleInput() {
        inputState[inp.id] = inputState[inp.id] ? 0 : 1;
        updateView();
      }

      g.addEventListener('click', toggleInput);
      g.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          toggleInput();
        }
      });

      svg.appendChild(g);
      inputNodeRefs[inp.id] = {
        box: box,
        valBg: valBg,
        valText: valText,
        terminalDot: terminalDot
      };
    });

    // Output Probe / LED Nodes in SVG
    var outputNodeRefs = {};
    spec.outputs.forEach(function (out) {
      var outLen = out.label.length;
      var ringW = outLen >= 6 ? 90 : outLen >= 4 ? 82 : 72;
      var textX = outLen >= 6 ? 31 : outLen >= 4 ? 26 : 21;

      var g = svgEl('g', {
        transform: 'translate(' + out.x + ',' + out.y + ')'
      });

      var terminalDot = svgEl('circle', {
        cx: -26,
        cy: 0,
        r: 4,
        fill: '#64748b'
      });

      var outerRing = svgEl('rect', {
        x: -26,
        y: -22,
        width: ringW,
        height: 44,
        rx: 8,
        fill: '#141c27',
        stroke: '#475569',
        'stroke-width': 2
      });

      var ledCircle = svgEl('circle', {
        cx: -7,
        cy: 0,
        r: 9,
        fill: '#334155',
        stroke: '#475569',
        'stroke-width': 1.8
      });

      var outLabel = svgEl(
        'text',
        {
          x: textX,
          y: -3,
          'text-anchor': 'middle',
          fill: '#94a3b8',
          'font-family': 'ui-monospace, Menlo, Consolas, monospace',
          'font-size': outLen >= 5 ? '10' : '11',
          'font-weight': '700'
        },
        out.label
      );

      var outValText = svgEl(
        'text',
        {
          x: textX,
          y: 14,
          'text-anchor': 'middle',
          fill: '#e2e8f0',
          'font-family': 'ui-monospace, Menlo, Consolas, monospace',
          'font-size': '15',
          'font-weight': '700'
        },
        '0'
      );

      g.appendChild(outerRing);
      g.appendChild(terminalDot);
      g.appendChild(ledCircle);
      g.appendChild(outLabel);
      g.appendChild(outValText);

      if (out.pinLabel) {
        g.appendChild(
          svgEl(
            'text',
            {
              x: -26 + ringW / 2,
              y: 35,
              'text-anchor': 'middle',
              fill: '#94a3b8',
              'font-family': 'ui-monospace, Menlo, Consolas, monospace',
              'font-size': '11'
            },
            out.pinLabel
          )
        );
      }

      svg.appendChild(g);
      outputNodeRefs[out.id] = {
        outerRing: outerRing,
        ledCircle: ledCircle,
        outValText: outValText,
        terminalDot: terminalDot
      };
    });

    frame.appendChild(svg);

    // Bottom status bar (expression & live output readout)
    var exprBar = document.createElement('div');
    exprBar.className = 'circuit-expression-bar';
    var exprLeft = document.createElement('span');
    exprLeft.className = 'expr-pill';
    exprLeft.textContent = spec.expression || '';
    var exprRight = document.createElement('span');
    exprBar.appendChild(exprLeft);
    exprBar.appendChild(exprRight);
    frame.appendChild(exprBar);

    container.appendChild(frame);

    function updateView() {
      var values = evaluateCircuit(spec, inputState);

      // Update toggle buttons
      spec.inputs.forEach(function (inp) {
        var val = values[inp.id];
        var btn = toggleButtons[inp.id];
        btn.setAttribute('data-state', String(val));
        btn.setAttribute('aria-pressed', val ? 'true' : 'false');
        btn.querySelector('.switch-badge').textContent = String(val);

        var ref = inputNodeRefs[inp.id];
        ref.box.setAttribute('stroke', val ? '#22c55e' : '#475569');
        ref.box.setAttribute('fill', val ? '#0e2318' : '#141c27');
        ref.valBg.setAttribute('fill', val ? '#22c55e' : '#334155');
        ref.valText.setAttribute('fill', val ? '#052e16' : '#e2e8f0');
        ref.valText.textContent = String(val);
        ref.terminalDot.setAttribute('fill', val ? '#22c55e' : '#64748b');
      });

      // Update wires
      wireRefs.forEach(function (item) {
        var sig = values[item.spec.signal] ? 1 : 0;
        item.el.setAttribute('stroke', sig ? '#22c55e' : '#64748b');
        if (sig) {
          item.el.setAttribute('filter', 'url(#wire-glow-' + spec.id + ')');
        } else {
          item.el.removeAttribute('filter');
        }
      });

      // Update junctions
      junctionRefs.forEach(function (item) {
        var sig = values[item.spec.signal] ? 1 : 0;
        item.el.setAttribute('fill', sig ? '#22c55e' : '#64748b');
      });

      // Re-render gate symbols with live pin states
      gateLayer.innerHTML = '';
      spec.gates.forEach(function (gate) {
        var inVals = Array.isArray(gate.inputs)
          ? gate.inputs.map(function (id) { return values[id] ? 1 : 0; })
          : null;
        var in1Val = inVals ? inVals[0] : (values[gate.in1] ? 1 : 0);
        var in2Val = inVals ? (inVals[1] || 0) : (gate.type === 'NOT' ? 0 : (values[gate.in2] ? 1 : 0));
        var outVal = values[gate.id] ? 1 : 0;
        var isSelPath = typeof gate.selectedWhen === 'function' ? gate.selectedWhen(values) : false;
        var symbol = createGateSymbolGroup(gate.type, {
          x: gate.x,
          y: gate.y,
          scale: gate.scale || 1,
          in1Val: in1Val,
          in2Val: in2Val,
          inVals: inVals,
          outVal: outVal,
          isSelectedPath: isSelPath,
          showInnerLabel: gate.showInnerLabel !== false
        });
        gateLayer.appendChild(symbol);

        if (gate.caption) {
          var scale = gate.scale || 1;
          gateLayer.appendChild(
            svgEl(
              'text',
              {
                x: gate.x + 48 * scale,
                y: gate.y - 8,
                'text-anchor': 'middle',
                fill: '#94a3b8',
                'font-family': 'ui-monospace, Menlo, Consolas, monospace',
                'font-size': '10.5',
                'font-weight': '700'
              },
              gate.caption
            )
          );
        }
      });

      // Update output LEDs
      exprRight.innerHTML = '';
      var outPrefix = document.createElement('span');
      outPrefix.style.color = 'var(--text-secondary)';
      outPrefix.textContent = spec.outputs.length > 1 ? 'Outputs: ' : 'Output: ';
      exprRight.appendChild(outPrefix);

      spec.outputs.forEach(function (out, idx) {
        var val = values[out.id];
        var ref = outputNodeRefs[out.id];
        ref.outerRing.setAttribute('stroke', val ? '#22c55e' : '#475569');
        ref.outerRing.setAttribute('fill', val ? '#0e2318' : '#141c27');
        ref.ledCircle.setAttribute('fill', val ? '#22c55e' : '#334155');
        ref.ledCircle.setAttribute('stroke', val ? '#86efac' : '#475569');
        if (val) {
          ref.ledCircle.setAttribute('filter', 'url(#wire-glow-' + spec.id + ')');
        } else {
          ref.ledCircle.removeAttribute('filter');
        }
        ref.outValText.setAttribute('fill', val ? '#4ade80' : '#94a3b8');
        ref.outValText.textContent = String(val);
        ref.terminalDot.setAttribute('fill', val ? '#22c55e' : '#64748b');

        if (idx > 0) {
          var sep = document.createElement('span');
          sep.style.color = 'var(--text-muted)';
          sep.textContent = '  |  ';
          exprRight.appendChild(sep);
        }
        var itemSpan = document.createElement('span');
        itemSpan.style.fontWeight = '700';
        itemSpan.style.color = val ? '#4ade80' : '#94a3b8';
        itemSpan.textContent = out.label + ' = ' + (val ? '1 (HIGH)' : '0 (LOW)');
        exprRight.appendChild(itemSpan);
      });

      if (onChange) {
        onChange(Object.assign({}, inputState), values);
      }
    }

    updateView();

    return {
      getInputs: function () {
        return Object.assign({}, inputState);
      },
      setInputs: function (nextInputs) {
        spec.inputs.forEach(function (inp) {
          if (nextInputs[inp.id] !== undefined) {
            inputState[inp.id] = nextInputs[inp.id] ? 1 : 0;
          }
        });
        updateView();
      },
      getValues: function () {
        return evaluateCircuit(spec, inputState);
      }
    };
  }

  /**
   * Generates all 2^n rows for a given list of input descriptors and output descriptors.
   * outputs: [{ id: 'Y', label: 'Y', evalRow: (rowInputs) => 0 | 1 }]
   */
  function buildTruthTableRows(inputs, outputs) {
    var count = 1 << inputs.length;
    var rows = [];
    for (var i = 0; i < count; i += 1) {
      var rowInputs = {};
      for (var bit = 0; bit < inputs.length; bit += 1) {
        var shift = inputs.length - 1 - bit;
        rowInputs[inputs[bit].id] = (i >> shift) & 1;
      }
      var rowOutputs = {};
      outputs.forEach(function (out) {
        rowOutputs[out.id] = out.evalRow(rowInputs) ? 1 : 0;
      });
      rows.push({
        inputs: rowInputs,
        outputs: rowOutputs
      });
    }
    return rows;
  }

  /**
   * Mounts a live-highlighting truth table.
   * Returns `{ updateHighlight(currentInputs) }`.
   */
  function mountTruthTable(container, config) {
    var inputs = config.inputs;
    var outputs = config.outputs;
    var rows = config.rows || buildTruthTableRows(inputs, outputs);
    var onSelectRow = typeof config.onSelectRow === 'function' ? config.onSelectRow : null;

    container.innerHTML = '';

    var wrap = document.createElement('div');
    wrap.className = 'tt-wrap';

    var table = document.createElement('table');
    table.className = 'truth-table';

    var thead = document.createElement('thead');
    var headTr = document.createElement('tr');
    inputs.forEach(function (inp) {
      var th = document.createElement('th');
      th.textContent = inp.label;
      headTr.appendChild(th);
    });
    outputs.forEach(function (out) {
      var th = document.createElement('th');
      th.textContent = out.label;
      headTr.appendChild(th);
    });
    thead.appendChild(headTr);
    table.appendChild(thead);

    var tbody = document.createElement('tbody');
    var rowEls = [];

    rows.forEach(function (row) {
      var tr = document.createElement('tr');
      tr.tabIndex = 0;
      tr.title = 'Click to apply these inputs';

      inputs.forEach(function (inp) {
        var td = document.createElement('td');
        var v = row.inputs[inp.id];
        td.innerHTML = '<span class="bit-pill bit-' + v + '">' + v + '</span>';
        tr.appendChild(td);
      });

      outputs.forEach(function (out) {
        var td = document.createElement('td');
        var v = row.outputs[out.id];
        td.innerHTML = '<span class="bit-pill bit-' + v + '">' + v + '</span>';
        tr.appendChild(td);
      });

      function handleSelect() {
        if (onSelectRow) {
          onSelectRow(Object.assign({}, row.inputs));
        }
      }

      tr.addEventListener('click', handleSelect);
      tr.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          handleSelect();
        }
      });

      tbody.appendChild(tr);
      rowEls.push({ tr: tr, inputs: row.inputs });
    });

    table.appendChild(tbody);
    wrap.appendChild(table);
    container.appendChild(wrap);

    if (config.hint !== false) {
      var hint = document.createElement('p');
      hint.className = 'tt-hint';
      hint.textContent =
        config.hint || 'Tip: Toggle circuit inputs or click any row to test that state.';
      container.appendChild(hint);
    }

    function updateHighlight(currentInputs) {
      rowEls.forEach(function (entry) {
        var matches = inputs.every(function (inp) {
          return (currentInputs[inp.id] ? 1 : 0) === (entry.inputs[inp.id] ? 1 : 0);
        });
        entry.tr.classList.toggle('is-current-row', matches);
        if (matches) {
          entry.tr.setAttribute('aria-current', 'true');
        } else {
          entry.tr.removeAttribute('aria-current');
        }
      });
    }

    if (config.currentInputs) {
      updateHighlight(config.currentInputs);
    }

    return {
      updateHighlight: updateHighlight
    };
  }

  /**
   * Convenience builder for a standard single-gate interactive CircuitSpec
   * with real IC pin labels shown on the schematic leads.
   */
  function createSingleGateCircuitSpec(options) {
    var type = options.gateType;
    var pins = options.pins || {};
    var isNot = type === 'NOT';

    if (isNot) {
      return {
        id: options.id || 'gate-' + type.toLowerCase(),
        title: options.title || type + ' Gate Circuit',
        expression: options.expression || GATE_META[type].expr,
        width: 436,
        height: 184,
        inputs: [
          {
            id: 'A',
            label: 'A',
            pinLabel: pins.in1 || '',
            x: 58,
            y: 92,
            defaultValue: 0
          }
        ],
        gates: [
          {
            id: 'g1',
            type: type,
            caption: options.icCaption || '',
            x: 158,
            y: 56,
            scale: 1.2,
            in1: 'A'
          }
        ],
        outputs: [
          {
            id: 'Y',
            label: 'Y',
            pinLabel: pins.out || '',
            source: 'g1',
            x: 364,
            y: 92
          }
        ],
        wires: [
          {
            signal: 'A',
            points: [
              [82, 92],
              [158, 92]
            ]
          },
          {
            signal: 'g1',
            points: [
              [273.2, 92],
              [338, 92]
            ]
          }
        ]
      };
    }

    // 2-input gate scaled 1.2x -> box is 115.2 x 72, at (158, 72):
    // in1 = (158, 72 + 18*1.2) = (158, 93.6)
    // in2 = (158, 72 + 42*1.2) = (158, 122.4)
    // out = (158 + 96*1.2, 72 + 30*1.2) = (273.2, 108)
    return {
      id: options.id || 'gate-' + type.toLowerCase(),
      title: options.title || type + ' Gate Circuit',
      expression: options.expression || GATE_META[type].expr,
      width: 436,
      height: 214,
      inputs: [
        {
          id: 'A',
          label: 'A',
          pinLabel: pins.in1 || '',
          x: 58,
          y: 62,
          defaultValue: 0
        },
        {
          id: 'B',
          label: 'B',
          pinLabel: pins.in2 || '',
          x: 58,
          y: 152,
          defaultValue: 0
        }
      ],
      gates: [
        {
          id: 'g1',
          type: type,
          caption: options.icCaption || '',
          x: 158,
          y: 72,
          scale: 1.2,
          in1: 'A',
          in2: 'B'
        }
      ],
      outputs: [
        {
          id: 'Y',
          label: 'Y',
          pinLabel: pins.out || '',
          source: 'g1',
          x: 364,
          y: 108
        }
      ],
      wires: [
        {
          signal: 'A',
          points: [
            [82, 62],
            [122, 62],
            [122, 93.6],
            [158, 93.6]
          ]
        },
        {
          signal: 'B',
          points: [
            [82, 152],
            [122, 152],
            [122, 122.4],
            [158, 122.4]
          ]
        },
        {
          signal: 'g1',
          points: [
            [273.2, 108],
            [338, 108]
          ]
        }
      ]
    };
  }

  /**
   * Mounts a live-highlighting Karnaugh Map (2-var or 3-var Gray-coded).
   * config: { title, expression, altExpression, groupingNote, vars: ['A','B'] | ['A','B','Cin'], evalFn(inputs), currentInputs, onSelectCell(inputs) }
   */
  function mountKMap(container, config) {
    var vars = config.vars;
    var is3Var = vars.length === 3;
    var rowVar = vars[0];
    var colLabel = is3Var ? vars[1] + ' ' + vars[2] : vars[1];
    var colCodes = is3Var ? ['00', '01', '11', '10'] : ['0', '1'];
    var rowCodes = ['0', '1'];
    var onSelectCell = typeof config.onSelectCell === 'function' ? config.onSelectCell : null;

    container.innerHTML = '';

    var card = document.createElement('div');
    card.className = 'kmap-card';

    var head = document.createElement('div');
    head.className = 'kmap-head';
    head.innerHTML =
      '<div class="kmap-title">' +
      config.title +
      '</div>' +
      '<span class="expr-pill">' +
      config.expression +
      '</span>';
    card.appendChild(head);

    if (config.altExpression) {
      var altEl = document.createElement('div');
      altEl.className = 'kmap-alt-expr mono';
      altEl.textContent = config.altExpression;
      card.appendChild(altEl);
    }

    var wrap = document.createElement('div');
    wrap.className = 'kmap-table-wrap';

    var table = document.createElement('table');
    table.className = 'kmap-table';

    var thead = document.createElement('thead');
    var headRow = document.createElement('tr');
    var cornerTh = document.createElement('th');
    cornerTh.className = 'kmap-corner';
    cornerTh.innerHTML =
      '<span class="kmap-axis-col">' +
      colLabel +
      '</span><span class="kmap-axis-slash">/</span><span class="kmap-axis-row">' +
      rowVar +
      '</span>';
    headRow.appendChild(cornerTh);

    colCodes.forEach(function (cc) {
      var th = document.createElement('th');
      th.className = 'kmap-col-hdr';
      th.textContent = cc;
      headRow.appendChild(th);
    });
    thead.appendChild(headRow);
    table.appendChild(thead);

    var tbody = document.createElement('tbody');
    var cellEntries = [];

    rowCodes.forEach(function (rc) {
      var tr = document.createElement('tr');
      var rowTh = document.createElement('th');
      rowTh.className = 'kmap-row-hdr';
      rowTh.textContent = rowVar + '=' + rc;
      tr.appendChild(rowTh);

      colCodes.forEach(function (cc) {
        var cellInputs = {};
        cellInputs[vars[0]] = Number(rc);
        if (is3Var) {
          cellInputs[vars[1]] = Number(cc[0]);
          cellInputs[vars[2]] = Number(cc[1]);
        } else {
          cellInputs[vars[1]] = Number(cc);
        }

        var mintermIdx = is3Var
          ? cellInputs[vars[0]] * 4 + cellInputs[vars[1]] * 2 + cellInputs[vars[2]]
          : cellInputs[vars[0]] * 2 + cellInputs[vars[1]];
        var val = config.evalFn(cellInputs) ? 1 : 0;

        var td = document.createElement('td');
        td.className = 'kmap-cell ' + (val ? 'kmap-val-1' : 'kmap-val-0');
        td.tabIndex = 0;
        td.title = 'Click to apply ' + vars.map(function (v) { return v + '=' + cellInputs[v]; }).join(', ');
        td.innerHTML =
          '<span class="kmap-minterm">m' +
          mintermIdx +
          '</span>' +
          '<span class="kmap-bit">' +
          val +
          '</span>';

        function selectThisCell() {
          if (onSelectCell) {
            onSelectCell(Object.assign({}, cellInputs));
          }
        }
        td.addEventListener('click', selectThisCell);
        td.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            selectThisCell();
          }
        });

        tr.appendChild(td);
        cellEntries.push({ td: td, inputs: cellInputs });
      });

      tbody.appendChild(tr);
    });

    table.appendChild(tbody);
    wrap.appendChild(table);
    card.appendChild(wrap);

    if (config.groupingNote) {
      var note = document.createElement('div');
      note.className = 'kmap-note';
      note.textContent = config.groupingNote;
      card.appendChild(note);
    }

    container.appendChild(card);

    function updateHighlight(currentInputs) {
      cellEntries.forEach(function (entry) {
        var match = vars.every(function (v) {
          return (currentInputs[v] ? 1 : 0) === entry.inputs[v];
        });
        entry.td.classList.toggle('is-current-cell', match);
        if (match) {
          entry.td.setAttribute('aria-current', 'true');
        } else {
          entry.td.removeAttribute('aria-current');
        }
      });
    }

    if (config.currentInputs) {
      updateHighlight(config.currentInputs);
    }

    return {
      updateHighlight: updateHighlight
    };
  }

  global.DELabEngine = {
    GATE_META: GATE_META,
    svgEl: svgEl,
    evaluateGate: evaluateGate,
    getGatePinOffsets: getGatePinOffsets,
    createGateSymbolGroup: createGateSymbolGroup,
    renderStandaloneGateSVG: renderStandaloneGateSVG,
    evaluateCircuit: evaluateCircuit,
    mountCircuit: mountCircuit,
    buildTruthTableRows: buildTruthTableRows,
    mountTruthTable: mountTruthTable,
    mountKMap: mountKMap,
    createSingleGateCircuitSpec: createSingleGateCircuitSpec
  };
})(window);
