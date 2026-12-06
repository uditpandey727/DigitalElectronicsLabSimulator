(function (global) {
  'use strict';

  var COLOR_META = {
    vcc: { label: 'Red (+5V)', hex: '#ef4444', swatchClass: 'swatch-red' },
    gnd: { label: 'Black (GND)', hex: '#090d12', swatchClass: 'swatch-black' },
    input: { label: 'Blue (Switch)', hex: '#3b82f6', swatchClass: 'swatch-blue' },
    output: { label: 'Green (LED)', hex: '#22c55e', swatchClass: 'swatch-green' },
    inter: { label: 'Orange (IC–IC)', hex: '#f97316', swatchClass: 'swatch-orange' }
  };

  function getPinCoords(chipBox, pinNum) {
    var half = chipBox.pinCount / 2;
    var isLeft = pinNum <= half;
    var rowIdx = isLeft ? pinNum - 1 : chipBox.pinCount - pinNum;
    var cy = chipBox.y + 24 + rowIdx * chipBox.pinStep;
    var padX = isLeft ? chipBox.x - 22 : chipBox.x + chipBox.w;
    var tipX = isLeft ? padX : padX + 22;
    return {
      isLeft: isLeft,
      rowIdx: rowIdx,
      side: isLeft ? 'left' : 'right',
      dir: isLeft ? -1 : 1,
      padX: padX,
      tipX: tipX,
      y: cy
    };
  }

  function ptsToString(pts) {
    return pts
      .map(function (p) {
        return Math.round(p[0] * 10) / 10 + ',' + Math.round(p[1] * 10) / 10;
      })
      .join(' ');
  }

  /**
   * Computes obstacle-free orthogonal polyline paths & junction dots for every net.
   */
  function routeAllNets(spec, chipBoxes, switchCoords, ledCoords, vccRailY, gndRailY, topBaseY, botBaseY) {
    var chipByRef = {};
    chipBoxes.forEach(function (cb) {
      chipByRef[cb.ref] = cb;
    });

    // Track corridor slot offsets per chip-side so parallel drops/stubs stay separate
    var sideCounters = {};
    function nextSideOffset(ref, side, step) {
      var k = ref + ':' + side;
      var idx = sideCounters[k] || 0;
      sideCounters[k] = idx + 1;
      return (idx % 8) * (step || 5);
    }

    var topLaneIdx = 0;
    var botLaneIdx = 0;
    function nextTopLane() {
      var y = topBaseY + topLaneIdx * 7;
      topLaneIdx += 1;
      return y;
    }
    function nextBotLane() {
      var y = botBaseY + botLaneIdx * 7;
      botLaneIdx += 1;
      return y;
    }

    var routedNets = [];

    spec.nets.forEach(function (net) {
      var segments = [];
      var junctions = [];
      var touchedPins = [];

      function addPinRef(ref, pin) {
        touchedPins.push(ref + '.' + pin);
      }

      if (net.colorType === 'vcc') {
        net.pins.forEach(function (tp) {
          var cb = chipByRef[tp.ref];
          var pc = getPinCoords(cb, tp.pin);
          addPinRef(tp.ref, tp.pin);
          var off = 14 + nextSideOffset(tp.ref, pc.side, 6);
          var cx = pc.tipX + pc.dir * off;
          segments.push([[pc.tipX, pc.y], [cx, pc.y], [cx, vccRailY]]);
          junctions.push([cx, vccRailY]);
        });
      } else if (net.colorType === 'gnd') {
        net.pins.forEach(function (tp) {
          var cb = chipByRef[tp.ref];
          var pc = getPinCoords(cb, tp.pin);
          addPinRef(tp.ref, tp.pin);
          var off = 14 + nextSideOffset(tp.ref, pc.side, 6);
          var cx = pc.tipX + pc.dir * off;
          segments.push([[pc.tipX, pc.y], [cx, pc.y], [cx, gndRailY]]);
          junctions.push([cx, gndRailY]);
        });
      } else if (net.colorType === 'input') {
        var swPos = switchCoords[net.switchId];
        var swBusX = swPos.x + 12 + nextSideOffset('SW', 'right', 5);
        var pins = net.pins;

        // Fast check: if all targets are on U1 left side
        var allU1Left = pins.every(function (tp) {
          var cb = chipByRef[tp.ref];
          return cb.index === 0 && getPinCoords(cb, tp.pin).isLeft;
        });

        if (allU1Left) {
          var minY = swPos.y;
          var maxY = swPos.y;
          pins.forEach(function (tp) {
            var pc = getPinCoords(chipByRef[tp.ref], tp.pin);
            addPinRef(tp.ref, tp.pin);
            if (pc.y < minY) minY = pc.y;
            if (pc.y > maxY) maxY = pc.y;
            segments.push([[swBusX, pc.y], [pc.tipX, pc.y]]);
            if (pins.length > 1) junctions.push([swBusX, pc.y]);
          });
          segments.push([[swPos.x, swPos.y], [swBusX, swPos.y]]);
          if (minY !== maxY) {
            segments.push([[swBusX, minY], [swBusX, maxY]]);
          }
        } else {
          // Use clean upper or lower highway lane to reach any chip/side without crossing chip bodies
          var firstPc = getPinCoords(chipByRef[pins[0].ref], pins[0].pin);
          var useBottom = firstPc.rowIdx >= chipByRef[pins[0].ref].pinCount / 4;
          var laneY = useBottom ? nextBotLane() : nextTopLane();
          segments.push([[swPos.x, swPos.y], [swBusX, swPos.y], [swBusX, laneY]]);

          var maxCorrX = swBusX;
          pins.forEach(function (tp) {
            var cb = chipByRef[tp.ref];
            var pc = getPinCoords(cb, tp.pin);
            addPinRef(tp.ref, tp.pin);
            var corrX = pc.tipX + pc.dir * (14 + nextSideOffset(tp.ref, pc.side, 6));
            if (corrX > maxCorrX) maxCorrX = corrX;
            segments.push([[corrX, laneY], [corrX, pc.y], [pc.tipX, pc.y]]);
            if (pins.length > 1) junctions.push([corrX, laneY]);
          });
          segments.push([[swBusX, laneY], [maxCorrX, laneY]]);
        }
      } else if (net.colorType === 'inter') {
        var srcCb = chipByRef[net.fromPin.ref];
        var srcPc = getPinCoords(srcCb, net.fromPin.pin);
        addPinRef(net.fromPin.ref, net.fromPin.pin);

        // Check if all pins are on the same chip & same side
        var sameSideSameChip = net.toPins.every(function (tp) {
          var cb = chipByRef[tp.ref];
          return cb.ref === srcCb.ref && getPinCoords(cb, tp.pin).side === srcPc.side;
        });

        // Check if source is right side of chip i and all targets are left side of chip i+1
        var adjacentGap = !srcPc.isLeft && net.toPins.every(function (tp) {
          var cb = chipByRef[tp.ref];
          return cb.index === srcCb.index + 1 && getPinCoords(cb, tp.pin).isLeft;
        });

        if (sameSideSameChip) {
          var corrX = srcPc.tipX + srcPc.dir * (16 + nextSideOffset(srcCb.ref, srcPc.side, 7));
          var ys = [srcPc.y];
          segments.push([[srcPc.tipX, srcPc.y], [corrX, srcPc.y]]);
          net.toPins.forEach(function (tp) {
            var pc = getPinCoords(chipByRef[tp.ref], tp.pin);
            addPinRef(tp.ref, tp.pin);
            ys.push(pc.y);
            segments.push([[corrX, pc.y], [pc.tipX, pc.y]]);
            if (net.toPins.length > 1) junctions.push([corrX, pc.y]);
          });
          segments.push([[corrX, Math.min.apply(null, ys)], [corrX, Math.max.apply(null, ys)]]);
        } else if (adjacentGap) {
          var gapX = srcPc.tipX + 20 + nextSideOffset(srcCb.ref, 'right', 6);
          var gys = [srcPc.y];
          segments.push([[srcPc.tipX, srcPc.y], [gapX, srcPc.y]]);
          net.toPins.forEach(function (tp) {
            var pc = getPinCoords(chipByRef[tp.ref], tp.pin);
            addPinRef(tp.ref, tp.pin);
            gys.push(pc.y);
            segments.push([[gapX, pc.y], [pc.tipX, pc.y]]);
            if (net.toPins.length > 1) junctions.push([gapX, pc.y]);
          });
          segments.push([[gapX, Math.min.apply(null, gys)], [gapX, Math.max.apply(null, gys)]]);
        } else {
          // Highway routing between arbitrary chips/sides
          var srcCorrX = srcPc.tipX + srcPc.dir * (14 + nextSideOffset(srcCb.ref, srcPc.side, 6));
          var useBot = srcPc.rowIdx >= srcCb.pinCount / 4;
          var hLaneY = useBot ? nextBotLane() : nextTopLane();
          segments.push([[srcPc.tipX, srcPc.y], [srcCorrX, srcPc.y], [srcCorrX, hLaneY]]);

          var xs = [srcCorrX];
          net.toPins.forEach(function (tp) {
            var cb = chipByRef[tp.ref];
            var pc = getPinCoords(cb, tp.pin);
            addPinRef(tp.ref, tp.pin);
            var tCorrX = pc.tipX + pc.dir * (14 + nextSideOffset(cb.ref, pc.side, 6));
            xs.push(tCorrX);
            segments.push([[tCorrX, hLaneY], [tCorrX, pc.y], [pc.tipX, pc.y]]);
            if (net.toPins.length > 1) junctions.push([tCorrX, hLaneY]);
          });
          segments.push([[Math.min.apply(null, xs), hLaneY], [Math.max.apply(null, xs), hLaneY]]);
        }
      } else if (net.colorType === 'output') {
        var oCb = chipByRef[net.fromPin.ref];
        var oPc = getPinCoords(oCb, net.fromPin.pin);
        addPinRef(net.fromPin.ref, net.fromPin.pin);
        var ledPos = ledCoords[net.ledId];

        var isLastChipRight = oCb.index === chipBoxes.length - 1 && !oPc.isLeft;
        if (isLastChipRight) {
          var turnX = oPc.tipX + 16 + nextSideOffset(oCb.ref, 'right', 6);
          segments.push([[oPc.tipX, oPc.y], [turnX, oPc.y], [turnX, ledPos.y], [ledPos.x, ledPos.y]]);
        } else {
          var oCorrX = oPc.tipX + oPc.dir * (14 + nextSideOffset(oCb.ref, oPc.side, 6));
          var oBot = oPc.rowIdx >= oCb.pinCount / 4;
          var oLaneY = oBot ? nextBotLane() : nextTopLane();
          var ledApproachX = ledPos.x - 16 - nextSideOffset('LED', 'left', 5);
          segments.push([
            [oPc.tipX, oPc.y],
            [oCorrX, oPc.y],
            [oCorrX, oLaneY],
            [ledApproachX, oLaneY],
            [ledApproachX, ledPos.y],
            [ledPos.x, ledPos.y]
          ]);
        }
      }

      routedNets.push({
        net: net,
        segments: segments,
        junctions: junctions,
        touchedPins: touchedPins
      });
    });

    return {
      routedNets: routedNets,
      usedTopHeight: topLaneIdx * 7 + 16,
      usedBotHeight: botLaneIdx * 7 + 16
    };
  }

  /**
   * Mounts the complete IC Map view (SVG DIP wiring diagram + Legend + Live toggle + Netlist table).
   */
  function mountICMap(container, spec, options) {
    var opts = options || {};
    var svgEl = global.DELabEngine.svgEl;
    var IC_CATALOG = global.DELabPinout.IC_CATALOG;

    var liveMode = Boolean(opts.initialLive);
    var checkedMap = opts.checkedMap || {};
    var onCheckChange = typeof opts.onCheckChange === 'function' ? opts.onCheckChange : null;
    var onLiveToggle = typeof opts.onLiveToggle === 'function' ? opts.onLiveToggle : null;
    var onToggleInput = typeof opts.onToggleInput === 'function' ? opts.onToggleInput : null;
    var evaluateSignals = typeof spec.evaluateSignals === 'function' ? spec.evaluateSignals : null;

    var pinnedNetId = null;
    var hoveredNetId = null;

    container.innerHTML = '';

    // 1. Top Toolbar: Wire Color Legend + Live Mode Toggle + Clear Checks
    var toolbar = document.createElement('div');
    toolbar.className = 'icmap-toolbar';

    var legend = document.createElement('div');
    legend.className = 'icmap-legend';
    legend.innerHTML =
      '<span class="wire-swatch"><span class="swatch-line swatch-red"></span>+5V (VCC)</span>' +
      '<span class="wire-swatch"><span class="swatch-line swatch-black"></span>GND (0V)</span>' +
      '<span class="wire-swatch"><span class="swatch-line swatch-blue"></span>Switch Input</span>' +
      '<span class="wire-swatch"><span class="swatch-line swatch-orange"></span>IC–IC Wire</span>' +
      '<span class="wire-swatch"><span class="swatch-line swatch-green"></span>Output LED</span>';

    var rightCtrls = document.createElement('div');
    rightCtrls.style.display = 'flex';
    rightCtrls.style.flexWrap = 'wrap';
    rightCtrls.style.gap = '8px';
    rightCtrls.style.alignItems = 'center';

    var liveBtn = document.createElement('button');
    liveBtn.type = 'button';
    liveBtn.className = 'pill-btn' + (liveMode ? ' is-active' : '');
    liveBtn.setAttribute('aria-pressed', liveMode ? 'true' : 'false');
    liveBtn.innerHTML =
      '<span>Live Signals</span><span class="pill-code">' + (liveMode ? 'ON' : 'OFF') + '</span>';

    rightCtrls.appendChild(liveBtn);
    toolbar.appendChild(legend);
    toolbar.appendChild(rightCtrls);
    container.appendChild(toolbar);

    // Optional banner note (e.g. Exp 10 active-low warning)
    if (spec.diagramNote) {
      var noteBox = document.createElement('div');
      noteBox.className = 'callout callout-amber';
      noteBox.style.marginBottom = '12px';
      noteBox.innerHTML =
        '<div class="callout-title">Breadboard Note</div><div>' + spec.diagramNote + '</div>';
      container.appendChild(noteBox);
    }

    // Active / Hovered Net Readout Banner
    var netBanner = document.createElement('div');
    netBanner.className = 'icmap-net-banner';
    netBanner.style.marginBottom = '12px';
    netBanner.textContent = 'Hover or click any wire or netlist row to highlight the full net and connected pins.';
    container.appendChild(netBanner);

    // SVG Stage
    var svgScroll = document.createElement('div');
    svgScroll.className = 'icmap-svg-scroll';
    svgScroll.style.marginBottom = '16px';
    container.appendChild(svgScroll);

    // Netlist Card Section
    var netlistHeader = document.createElement('div');
    netlistHeader.className = 'lab-card-header';
    netlistHeader.style.marginBottom = '10px';
    var progressSpan = document.createElement('span');
    progressSpan.className = 'section-tag';
    var clearChecksBtn = document.createElement('button');
    clearChecksBtn.type = 'button';
    clearChecksBtn.className = 'action-btn';
    clearChecksBtn.textContent = 'Clear Checkmarks';

    var leftTitle = document.createElement('div');
    leftTitle.style.display = 'flex';
    leftTitle.style.alignItems = 'center';
    leftTitle.style.gap = '10px';
    leftTitle.innerHTML = '<h4 style="margin:0;font-size:1rem">Breadboard Netlist</h4>';
    leftTitle.appendChild(progressSpan);

    netlistHeader.appendChild(leftTitle);
    netlistHeader.appendChild(clearChecksBtn);
    container.appendChild(netlistHeader);

    var netWrap = document.createElement('div');
    netWrap.className = 'tt-wrap';
    var netTable = document.createElement('table');
    netTable.className = 'netlist-table';
    netTable.innerHTML =
      '<thead><tr><th style="width:42px">Done</th><th>Signal / Net</th><th>From (IC Pin)</th><th>→</th><th>To (IC Pin / Switch / LED)</th><th>Wire Color</th></tr></thead><tbody></tbody>';
    var netTbody = netTable.querySelector('tbody') || netTable.children[1];
    netWrap.appendChild(netTable);
    container.appendChild(netWrap);

    // Calculate layout dimensions dynamically for 1..4 chips
    var chipCount = spec.chips.length;
    var maxPinsPerSide = 0;
    spec.chips.forEach(function (ch) {
      var info = IC_CATALOG[ch.ic];
      var half = (info ? info.pinCount : 14) / 2;
      if (half > maxPinsPerSide) maxPinsPerSide = half;
    });

    // Estimate highway space & LED/switch column height so 10-LED 4017 fits cleanly
    var swCount = spec.switches.length;
    var ledCount = spec.leds.length;
    var estTopH = Math.max(76, Math.ceil(spec.nets.length * 0.65) * 7 + 26);
    var estBotH = Math.max(76, Math.ceil(spec.nets.length * 0.65) * 7 + 26);
    var vccRailY = 26;
    var topBaseY = vccRailY + 14;
    var chipY = vccRailY + estTopH + 14;
    var pinStep = 28;
    var maxChipH = maxPinsPerSide * pinStep + 26;
    var minSwH = swCount > 1 ? (swCount - 1) * 34 + 32 : 0;
    var minLedH = ledCount > 1 ? (ledCount - 1) * 34 + 32 : 0;
    var colSpanH = Math.max(maxChipH, minSwH, minLedH);
    var botBaseY = chipY + colSpanH + 16;
    var gndRailY = botBaseY + estBotH + 8;
    var vbH = gndRailY + 28;

    var chipW = 128;
    var chipPitch = 308;
    var firstChipX = 244;
    var lastChipRight = firstChipX + (chipCount - 1) * chipPitch + chipW;
    var ledX = lastChipRight + 112;
    var vbW = ledX + 206;

    var chipBoxes = spec.chips.map(function (ch, idx) {
      var info = IC_CATALOG[ch.ic];
      var pCount = info ? info.pinCount : 14;
      var half = pCount / 2;
      return {
        index: idx,
        ref: ch.ref,
        ic: ch.ic,
        info: info,
        pinCount: pCount,
        x: firstChipX + idx * chipPitch,
        y: chipY,
        w: chipW,
        h: half * pinStep + 26,
        pinStep: pinStep
      };
    });

    // Position Switches cleanly along left column
    var switchCoords = {};
    var availH = colSpanH;
    var swSpanStart = chipY + 14;
    var swStep = swCount > 1 ? Math.min(40, (availH - 28) / (swCount - 1)) : 0;
    spec.switches.forEach(function (sw, idx) {
      var sy = swCount === 1 ? chipY + maxChipH / 2 : swSpanStart + idx * swStep;
      switchCoords[sw.id] = { x: 112, y: sy, sw: sw };
    });

    // Position LEDs + 330Ω Resistors cleanly along right column
    var ledCoords = {};
    var ledStep = ledCount > 1 ? Math.min(44, (availH - 28) / (ledCount - 1)) : 0;
    spec.leds.forEach(function (ld, idx) {
      var ly = ledCount === 1 ? chipY + maxChipH / 2 : swSpanStart + idx * ledStep;
      ledCoords[ld.id] = { x: ledX, y: ly, led: ld };
    });

    var routing = routeAllNets(spec, chipBoxes, switchCoords, ledCoords, vccRailY, gndRailY, topBaseY, botBaseY);

    // Build SVG
    var svg = svgEl('svg', {
      viewBox: '0 0 ' + vbW + ' ' + vbH,
      class: 'icmap-svg',
      role: 'img',
      'aria-label': spec.title + ' breadboard wiring IC Map'
    });

    var bgRect = svgEl('rect', {
      x: 2, y: 2, width: vbW - 4, height: vbH - 4, rx: 10,
      fill: '#080c12', stroke: '#1e293b', 'stroke-width': 1.5
    });
    bgRect.addEventListener('click', function () {
      if (pinnedNetId) {
        pinnedNetId = null;
        updateHighlight();
      }
    });
    svg.appendChild(bgRect);

    // +5V VCC Rail (Top)
    svg.appendChild(svgEl('line', { x1: 18, y1: vccRailY, x2: vbW - 18, y2: vccRailY, stroke: '#ef4444', 'stroke-width': 3.5 }));
    svg.appendChild(svgEl('text', { x: 22, y: vccRailY - 7, fill: '#f87171', 'font-family': 'ui-monospace, Menlo, Consolas, monospace', 'font-size': '11', 'font-weight': '800' }, '+5V VCC RAIL'));

    // GND Rail (Bottom) — black core with crisp jacket stroke
    svg.appendChild(svgEl('line', { x1: 18, y1: gndRailY, x2: vbW - 18, y2: gndRailY, stroke: '#64748b', 'stroke-width': 5.5 }));
    svg.appendChild(svgEl('line', { x1: 18, y1: gndRailY, x2: vbW - 18, y2: gndRailY, stroke: '#05070a', 'stroke-width': 3.2 }));
    svg.appendChild(svgEl('text', { x: 22, y: gndRailY + 16, fill: '#94a3b8', 'font-family': 'ui-monospace, Menlo, Consolas, monospace', 'font-size': '11', 'font-weight': '800' }, 'GND (0V) RAIL'));

    // Wire Layer (behind pin pads/switches/LEDs? No, draw chips first, then wires, then pins/switches/LEDs so terminals look soldered!)
    // Step A: Draw Chip Bodies (DIP with top notch & pin 1 dot)
    var pinPadRefs = {}; // key: "U1.3" -> { pad, numText }
    chipBoxes.forEach(function (cb) {
      var cg = svgEl('g');
      // Chip title above body
      cg.appendChild(
        svgEl('text', {
          x: cb.x + cb.w / 2, y: cb.y - 8, 'text-anchor': 'middle',
          fill: '#e2e8f0', 'font-family': 'ui-monospace, Menlo, Consolas, monospace',
          'font-size': '12.5', 'font-weight': '800'
        }, cb.ref + ' · IC ' + cb.ic)
      );

      // DIP plastic body
      cg.appendChild(
        svgEl('rect', {
          x: cb.x, y: cb.y, width: cb.w, height: cb.h, rx: 6,
          fill: '#151d29', stroke: '#475569', 'stroke-width': 2
        })
      );

      // Notch at top
      var midX = cb.x + cb.w / 2;
      cg.appendChild(
        svgEl('path', {
          d: 'M ' + (midX - 13) + ' ' + cb.y + ' A 13 13 0 0 0 ' + (midX + 13) + ' ' + cb.y + ' Z',
          fill: '#080c12', stroke: '#475569', 'stroke-width': 1.5
        })
      );

      // Pin 1 indicator dot at top-left
      cg.appendChild(svgEl('circle', { cx: cb.x + 12, cy: cb.y + 12, r: 3.2, fill: '#94a3b8' }));

      // IC short name vertically/centered
      cg.appendChild(
        svgEl('text', {
          x: midX, y: cb.y + cb.h / 2 + 4, 'text-anchor': 'middle',
          fill: '#475569', 'font-family': 'ui-monospace, Menlo, Consolas, monospace',
          'font-size': '11', 'font-weight': '800'
        }, cb.ic)
      );

      svg.appendChild(cg);
    });

    // Step B: Wire Layer
    var wireGroupRefs = {}; // netId -> { group, lines, jacketLines, junctions, net }
    routing.routedNets.forEach(function (rn) {
      var net = rn.net;
      var g = svgEl('g', {
        class: 'icmap-wire-group',
        'data-net-id': net.id
      });

      var jacketLines = [];
      var lines = [];
      var jDots = [];

      rn.segments.forEach(function (pts) {
        var ptsStr = ptsToString(pts);
        // Invisible generous hover/click hitbox
        g.appendChild(svgEl('polyline', {
          points: ptsStr, fill: 'none', stroke: 'transparent', 'stroke-width': 11, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'
        }));

        var jacket = svgEl('polyline', {
          points: ptsStr, fill: 'none',
          stroke: net.colorType === 'gnd' ? '#64748b' : 'transparent',
          'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'
        });
        g.appendChild(jacket);
        jacketLines.push(jacket);

        var line = svgEl('polyline', {
          points: ptsStr, fill: 'none',
          stroke: COLOR_META[net.colorType].hex,
          'stroke-width': 2.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'
        });
        g.appendChild(line);
        lines.push(line);
      });

      rn.junctions.forEach(function (pt) {
        var dot = svgEl('circle', {
          cx: pt[0], cy: pt[1], r: 3.6,
          fill: net.colorType === 'gnd' ? '#94a3b8' : COLOR_META[net.colorType].hex
        });
        g.appendChild(dot);
        jDots.push(dot);
      });

      g.addEventListener('mouseenter', function () {
        hoveredNetId = net.id;
        updateHighlight();
      });
      g.addEventListener('mouseleave', function () {
        if (hoveredNetId === net.id) {
          hoveredNetId = null;
          updateHighlight();
        }
      });
      g.addEventListener('click', function (ev) {
        ev.stopPropagation();
        pinnedNetId = pinnedNetId === net.id ? null : net.id;
        updateHighlight();
      });

      svg.appendChild(g);
      wireGroupRefs[net.id] = {
        group: g,
        lines: lines,
        jacketLines: jacketLines,
        jDots: jDots,
        net: net,
        touchedPins: rn.touchedPins
      };
    });

    // Step C: Draw DIP Metal Pin Pads + Pin Numbers + Inner Pin Function Labels
    chipBoxes.forEach(function (cb) {
      if (!cb.info) return;
      cb.info.pins.forEach(function (pd) {
        var pc = getPinCoords(cb, pd.pin);
        var pad = svgEl('rect', {
          x: pc.padX, y: pc.y - 9, width: 22, height: 18, rx: 2.5,
          fill: '#1e293b', stroke: '#64748b', 'stroke-width': 1.4
        });
        var numTxt = svgEl('text', {
          x: pc.padX + 11, y: pc.y + 3.8, 'text-anchor': 'middle',
          fill: '#e2e8f0', 'font-family': 'ui-monospace, Menlo, Consolas, monospace',
          'font-size': '10', 'font-weight': '700'
        }, pd.pin);

        var labelColor = pd.role === 'vcc' ? '#f87171' : pd.role === 'gnd' ? '#94a3b8' : pd.role === 'output' ? '#4ade80' : '#38bdf8';
        var fnTxt = svgEl('text', {
          x: pc.isLeft ? cb.x + 7 : cb.x + cb.w - 7,
          y: pc.y + 3.5,
          'text-anchor': pc.isLeft ? 'start' : 'end',
          fill: labelColor,
          'font-family': 'ui-monospace, Menlo, Consolas, monospace',
          'font-size': pd.name.length >= 8 ? '7.0' : pd.name.length >= 5 ? '8.2' : '9.2',
          'font-weight': '700'
        }, pd.name);

        svg.appendChild(pad);
        svg.appendChild(numTxt);
        svg.appendChild(fnTxt);
        pinPadRefs[cb.ref + '.' + pd.pin] = { pad: pad, numTxt: numTxt };
      });
    });

    // Step D: Draw Input Switches (Left Column)
    var switchRefs = {};
    spec.switches.forEach(function (sw) {
      var pos = switchCoords[sw.id];
      var g = svgEl('g', {
        class: 'icmap-switch-node',
        tabindex: '0',
        role: 'button',
        'aria-label': 'Toggle switch ' + sw.label
      });
      var box = svgEl('rect', {
        x: 20, y: pos.y - 14, width: 92, height: 28, rx: 6,
        fill: '#141c27', stroke: '#3b82f6', 'stroke-width': 1.8
      });
      var lbl = svgEl('text', {
        x: 54, y: pos.y + 4, 'text-anchor': 'middle',
        fill: '#e2e8f0', 'font-family': 'ui-monospace, Menlo, Consolas, monospace',
        'font-size': sw.label.length >= 4 ? '10' : '11.5', 'font-weight': '700'
      }, sw.label);
      var statePill = svgEl('rect', {
        x: 86, y: pos.y - 9, width: 20, height: 18, rx: 4, fill: '#1e293b'
      });
      var stateTxt = svgEl('text', {
        x: 96, y: pos.y + 4, 'text-anchor': 'middle',
        fill: '#93c5fd', 'font-family': 'ui-monospace, Menlo, Consolas, monospace',
        'font-size': '10.5', 'font-weight': '800'
      }, 'SW');

      g.appendChild(box);
      g.appendChild(lbl);
      g.appendChild(statePill);
      g.appendChild(stateTxt);

      function handleSwitchClick() {
        if (!liveMode) {
          liveMode = true;
          updateLiveButton();
        }
        if (onToggleInput) {
          onToggleInput(sw.id);
        }
        refreshSignals();
      }
      g.addEventListener('click', handleSwitchClick);
      g.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          handleSwitchClick();
        }
      });

      svg.appendChild(g);
      switchRefs[sw.id] = { box: box, statePill: statePill, stateTxt: stateTxt };
    });

    // Step E: Draw Output LEDs + 330Ω Resistors (Right Column)
    var ledRefs = {};
    spec.leds.forEach(function (ld) {
      var pos = ledCoords[ld.id];
      var g = svgEl('g');

      // LED circle & outer housing
      var housing = svgEl('rect', {
        x: pos.x, y: pos.y - 14, width: 74, height: 28, rx: 6,
        fill: '#141c27', stroke: '#22c55e', 'stroke-width': 1.6
      });
      var bulb = svgEl('circle', {
        cx: pos.x + 15, cy: pos.y, r: 7.5,
        fill: '#1e293b', stroke: '#64748b', 'stroke-width': 1.5
      });
      var lbl = svgEl('text', {
        x: pos.x + 48, y: pos.y + 4, 'text-anchor': 'middle',
        fill: '#e2e8f0', 'font-family': 'ui-monospace, Menlo, Consolas, monospace',
        'font-size': ld.label.length >= 5 ? '9.5' : '11', 'font-weight': '700'
      }, ld.label);

      // Wire from LED to 330Ω resistor
      var resX = pos.x + 92;
      g.appendChild(housing);
      g.appendChild(bulb);
      g.appendChild(lbl);
      g.appendChild(svgEl('line', { x1: pos.x + 74, y1: pos.y, x2: resX, y2: pos.y, stroke: '#64748b', 'stroke-width': 2 }));

      // 330Ω Zig-Zag Resistor Symbol
      var zigPts = [
        [resX, pos.y],
        [resX + 5, pos.y - 6],
        [resX + 11, pos.y + 6],
        [resX + 17, pos.y - 6],
        [resX + 23, pos.y + 6],
        [resX + 29, pos.y - 6],
        [resX + 34, pos.y]
      ];
      g.appendChild(svgEl('polyline', {
        points: ptsToString(zigPts), fill: 'none', stroke: '#f59e0b', 'stroke-width': 2, 'stroke-linejoin': 'round'
      }));
      g.appendChild(svgEl('text', {
        x: resX + 17, y: pos.y - 9, 'text-anchor': 'middle',
        fill: '#fbbf24', 'font-family': 'ui-monospace, Menlo, Consolas, monospace',
        'font-size': '8.8', 'font-weight': '700'
      }, '330Ω'));

      // Return terminal: +5V for Active-Low Exp 10 LEDs, GND for all standard LEDs
      var retCol = ld.activeLow ? '#ef4444' : '#64748b';
      var retTxt = ld.activeLow ? '+5V' : 'GND';
      g.appendChild(svgEl('line', { x1: resX + 34, y1: pos.y, x2: resX + 52, y2: pos.y, stroke: retCol, 'stroke-width': 2 }));
      g.appendChild(svgEl('text', {
        x: resX + 56, y: pos.y + 4,
        fill: ld.activeLow ? '#f87171' : '#94a3b8',
        'font-family': 'ui-monospace, Menlo, Consolas, monospace',
        'font-size': '10', 'font-weight': '800'
      }, retTxt));

      svg.appendChild(g);
      ledRefs[ld.id] = { housing: housing, bulb: bulb, lbl: lbl, led: ld };
    });

    svgScroll.appendChild(svg);

    // Step F: Populate Netlist Table Rows
    var rowRefs = {};
    var checkboxes = [];

    function updateProgress() {
      var doneCount = 0;
      spec.nets.forEach(function (n) {
        if (checkedMap[spec.checkPrefix + ':' + n.id]) doneCount += 1;
      });
      progressSpan.textContent = doneCount + ' / ' + spec.nets.length + ' wired';
    }

    spec.nets.forEach(function (net) {
      var tr = document.createElement('tr');
      tr.className = 'netlist-row';
      tr.setAttribute('data-net-id', net.id);

      var checkKey = spec.checkPrefix + ':' + net.id;
      var isWired = Boolean(checkedMap[checkKey]);
      if (isWired) tr.classList.add('is-wired');

      var tdCheck = document.createElement('td');
      var cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.className = 'step-checkbox';
      cb.checked = isWired;
      cb.setAttribute('aria-label', 'Mark ' + net.name + ' wired');
      cb.addEventListener('click', function (ev) { ev.stopPropagation(); });
      cb.addEventListener('change', function () {
        checkedMap[checkKey] = cb.checked;
        tr.classList.toggle('is-wired', cb.checked);
        updateProgress();
        if (onCheckChange) onCheckChange(checkKey, cb.checked);
      });
      tdCheck.appendChild(cb);
      checkboxes.push({ cb: cb, tr: tr, key: checkKey });

      var cMeta = COLOR_META[net.colorType];
      var tdName = document.createElement('td');
      tdName.innerHTML = '<strong>' + net.name + '</strong>';

      var tdFrom = document.createElement('td');
      tdFrom.textContent = net.fromText;

      var tdArrow = document.createElement('td');
      tdArrow.textContent = '→';
      tdArrow.style.color = 'var(--text-muted)';

      var tdTo = document.createElement('td');
      tdTo.textContent = net.toText;

      var tdColor = document.createElement('td');
      tdColor.innerHTML =
        '<span class="color-tag"><span class="swatch-line ' +
        cMeta.swatchClass +
        '" style="width:14px"></span>' +
        cMeta.label +
        '</span>';

      tr.appendChild(tdCheck);
      tr.appendChild(tdName);
      tr.appendChild(tdFrom);
      tr.appendChild(tdArrow);
      tr.appendChild(tdTo);
      tr.appendChild(tdColor);

      tr.addEventListener('mouseenter', function () {
        hoveredNetId = net.id;
        updateHighlight();
      });
      tr.addEventListener('mouseleave', function () {
        if (hoveredNetId === net.id) {
          hoveredNetId = null;
          updateHighlight();
        }
      });
      tr.addEventListener('click', function () {
        pinnedNetId = pinnedNetId === net.id ? null : net.id;
        updateHighlight();
      });

      netTbody.appendChild(tr);
      rowRefs[net.id] = tr;
    });

    clearChecksBtn.addEventListener('click', function () {
      checkboxes.forEach(function (item) {
        item.cb.checked = false;
        item.tr.classList.remove('is-wired');
        delete checkedMap[item.key];
        if (onCheckChange) onCheckChange(item.key, false);
      });
      updateProgress();
    });

    function updateLiveButton() {
      liveBtn.className = 'pill-btn' + (liveMode ? ' is-active' : '');
      liveBtn.setAttribute('aria-pressed', liveMode ? 'true' : 'false');
      liveBtn.querySelector('.pill-code').textContent = liveMode ? 'ON' : 'OFF';
    }

    liveBtn.addEventListener('click', function () {
      liveMode = !liveMode;
      updateLiveButton();
      if (onLiveToggle) onLiveToggle(liveMode);
      refreshSignals();
    });

    function updateHighlight() {
      var activeId = hoveredNetId || pinnedNetId;

      // Reset pin pads first
      Object.keys(pinPadRefs).forEach(function (pk) {
        pinPadRefs[pk].pad.setAttribute('fill', '#1e293b');
        pinPadRefs[pk].pad.setAttribute('stroke', '#64748b');
        pinPadRefs[pk].pad.setAttribute('stroke-width', '1.4');
        pinPadRefs[pk].numTxt.setAttribute('fill', '#e2e8f0');
      });

      Object.keys(wireGroupRefs).forEach(function (nid) {
        var ref = wireGroupRefs[nid];
        var isActive = activeId === nid;
        ref.group.classList.toggle('is-highlighted', isActive);
        ref.group.classList.toggle('is-dimmed', Boolean(activeId) && !isActive);

        if (rowRefs[nid]) {
          rowRefs[nid].classList.toggle('is-highlighted', isActive);
        }

        ref.lines.forEach(function (line) {
          line.setAttribute('stroke-width', isActive ? '4.2' : '2.6');
        });
        ref.jacketLines.forEach(function (jLine) {
          if (isActive) {
            jLine.setAttribute('stroke', '#f59e0b');
            jLine.setAttribute('stroke-width', '7');
          } else {
            jLine.setAttribute('stroke', ref.net.colorType === 'gnd' ? '#64748b' : 'transparent');
            jLine.setAttribute('stroke-width', '5');
          }
        });

        if (isActive) {
          ref.touchedPins.forEach(function (pk) {
            if (pinPadRefs[pk]) {
              pinPadRefs[pk].pad.setAttribute('fill', '#f59e0b');
              pinPadRefs[pk].pad.setAttribute('stroke', '#fde68a');
              pinPadRefs[pk].pad.setAttribute('stroke-width', '2');
              pinPadRefs[pk].numTxt.setAttribute('fill', '#111827');
            }
          });
        }
      });

      if (activeId && wireGroupRefs[activeId]) {
        var activeNet = wireGroupRefs[activeId].net;
        netBanner.className = 'icmap-net-banner has-active';
        netBanner.textContent =
          'Active Net: ' +
          activeNet.name +
          '   |   ' +
          activeNet.fromText +
          ' → ' +
          activeNet.toText +
          (pinnedNetId === activeId ? '   (Pinned — click again to clear)' : '');
      } else {
        netBanner.className = 'icmap-net-banner';
        netBanner.textContent =
          liveMode
            ? 'Live Mode ON: Signal wires show green (1) / grey (0). Click left switches to toggle inputs, or click any wire to inspect its net.'
            : 'Wiring Mode:(+5V red, GND black, input blue, IC–IC orange, LED green). Hover or click any wire to highlight';
      }
    }

    function refreshSignals() {
      var sigVals = liveMode && evaluateSignals ? evaluateSignals() : null;

      // Update switch visuals
      spec.switches.forEach(function (sw) {
        var ref = switchRefs[sw.id];
        if (sigVals && sigVals[sw.id] !== undefined) {
          var v = sigVals[sw.id] ? 1 : 0;
          ref.box.setAttribute('stroke', v ? '#22c55e' : '#64748b');
          ref.box.setAttribute('fill', v ? '#0e2318' : '#141c27');
          ref.statePill.setAttribute('fill', v ? '#22c55e' : '#334155');
          ref.stateTxt.setAttribute('fill', v ? '#052e16' : '#e2e8f0');
          ref.stateTxt.textContent = String(v);
        } else {
          ref.box.setAttribute('stroke', '#3b82f6');
          ref.box.setAttribute('fill', '#141c27');
          ref.statePill.setAttribute('fill', '#1e293b');
          ref.stateTxt.setAttribute('fill', '#93c5fd');
          ref.stateTxt.textContent = 'SW';
        }
      });

      // Update wire colors (green/grey in Live mode for signal wires; red/black/blue/green/orange in Wiring mode)
      Object.keys(wireGroupRefs).forEach(function (nid) {
        var ref = wireGroupRefs[nid];
        var net = ref.net;
        var strokeHex = COLOR_META[net.colorType].hex;
        var dotHex = net.colorType === 'gnd' ? '#94a3b8' : strokeHex;

        if (sigVals && net.colorType !== 'vcc' && net.colorType !== 'gnd') {
          var sigKey = net.signalKey || net.switchId || net.ledId || net.id;
          var bit = sigVals[sigKey] ? 1 : 0;
          strokeHex = bit ? '#22c55e' : '#64748b';
          dotHex = strokeHex;
        }

        ref.lines.forEach(function (l) { l.setAttribute('stroke', strokeHex); });
        ref.jDots.forEach(function (d) { d.setAttribute('fill', dotHex); });
      });

      // Update LED indicators
      spec.leds.forEach(function (ld) {
        var ref = ledRefs[ld.id];
        if (sigVals && sigVals[ld.id] !== undefined) {
          var bit = sigVals[ld.id] ? 1 : 0;
          var ledLit = ld.activeLow ? bit === 0 : bit === 1;
          ref.housing.setAttribute('stroke', ledLit ? '#22c55e' : '#475569');
          ref.bulb.setAttribute('fill', ledLit ? '#22c55e' : '#1e293b');
          ref.bulb.setAttribute('stroke', ledLit ? '#bbf7d0' : '#475569');
        } else {
          ref.housing.setAttribute('stroke', '#22c55e');
          ref.bulb.setAttribute('fill', '#1e293b');
          ref.bulb.setAttribute('stroke', '#64748b');
        }
      });

      updateHighlight();
    }

    updateProgress();
    refreshSignals();

    return {
      refreshSignals: refreshSignals
    };
  }

  global.DELabICMap = {
    COLOR_META: COLOR_META,
    mountICMap: mountICMap
  };
})(window);
