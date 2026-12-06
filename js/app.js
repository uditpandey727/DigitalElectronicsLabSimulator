(function (global) {
  'use strict';

  var Engine = global.DELabEngine;
  var Circuits = global.DELabCircuits;
  var Pinout = global.DELabPinout;
  var ICMap = global.DELabICMap;
  var ICMapSpecs = global.DELabICMapSpecs;
  var Data = global.DELabExperiments;

  var state = {
    expId: 1,
    tabId: 'circuit',
    gateType: 'AND',
    universalTarget: { 2: 'NOT', 3: 'NOT' },
    universalMode: { 2: 'universal', 3: 'universal' },
    combinationalVariant: { 4: 'half-adder', 5: 'half-subtractor' },
    icCode: '7408',
    wiringKeyByExp: {
      1: 'quadStandard',
      2: 'not',
      3: 'not',
      4: 'ha',
      5: 'hs',
      6: 'ic7483',
      7: 'addsub',
      8: 'gate2x1',
      9: 'ic4017',
      10: 'dec7411'
    },
    circuitInputs: { A: 0, B: 0, Cin: 0, Bin: 0 },
    adder4: { A: 9, B: 7, C0: 0, inspectStage: 1 },
    addsub4: { A: 9, B: 5, M: 1 },
    mux: {
      size: '2x1',
      gateInputs: { I0: 0, I1: 1, I2: 1, I3: 0, S: 0, S1: 0, S0: 0 }
    },
    counter4017: {
      count: 0,
      clkInhibit: 0,
      reset: 0,
      autoRun: false,
      speedMs: 700,
      history: [{ val: 0, co: 1, tag: '0' }]
    },
    decoder10: {
      E: 1,
      A1: 0,
      A0: 0
    },
    checkedSteps: {},
    icMapKeyByExp: {},
    icMapLive: false,
    icMapChecked: {},
    openViva: {
      '1:0': true, '2:0': true, '3:0': true, '4:0': true, '5:0': true,
      '6:0': true, '7:0': true, '8:0': true, '9:0': true, '10:0': true
    }
  };

  var activeTimers = {
    rippleTimers: [],
    counterInterval: null
  };

  function clearActiveTimers() {
    while (activeTimers.rippleTimers.length > 0) {
      clearTimeout(activeTimers.rippleTimers.pop());
    }
    if (activeTimers.counterInterval !== null) {
      clearInterval(activeTimers.counterInterval);
      activeTimers.counterInterval = null;
    }
  }

  var dom = {};

  function getExperiment(id) {
    for (var i = 0; i < Data.EXPERIMENTS.length; i += 1) {
      if (Data.EXPERIMENTS[i].id === id) return Data.EXPERIMENTS[i];
    }
    return Data.EXPERIMENTS[0];
  }

  function getGateInfo(exp, gateType) {
    for (var i = 0; i < exp.gates.length; i += 1) {
      if (exp.gates[i].gateType === gateType) return exp.gates[i];
    }
    return exp.gates[0];
  }

  function getUniversalTarget(exp) {
    var desired = state.universalTarget[exp.id] || exp.targets[0].gateType;
    for (var i = 0; i < exp.targets.length; i += 1) {
      if (exp.targets[i].gateType === desired) return exp.targets[i];
    }
    return exp.targets[0];
  }

  function getCombinationalVariant(exp) {
    var desired = state.combinationalVariant[exp.id] || exp.variants[0].id;
    for (var i = 0; i < exp.variants.length; i += 1) {
      if (exp.variants[i].id === desired) return exp.variants[i];
    }
    return exp.variants[0];
  }

  function openSidebar() {
    dom.sidebar.classList.add('is-open');
    dom.backdrop.hidden = false;
    dom.sidebarToggle.setAttribute('aria-expanded', 'true');
  }

  function closeSidebar() {
    dom.sidebar.classList.remove('is-open');
    dom.backdrop.hidden = true;
    dom.sidebarToggle.setAttribute('aria-expanded', 'false');
  }

  function renderSidebar() {
    dom.expList.innerHTML = '';
    Data.EXPERIMENTS.forEach(function (exp) {
      var li = document.createElement('li');
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'exp-item-btn';
      if (exp.id === state.expId) btn.classList.add('is-active');
      if (!exp.ready) btn.classList.add('is-pending');
      btn.setAttribute('data-exp-id', String(exp.id));

      var num = document.createElement('span');
      num.className = 'exp-num';
      num.textContent = exp.id < 10 ? '0' + exp.id : String(exp.id);

      var meta = document.createElement('span');
      meta.className = 'exp-meta';

      var title = document.createElement('span');
      title.className = 'exp-item-title';
      title.textContent = exp.shortTitle;

      var sub = document.createElement('span');
      sub.className = 'exp-item-sub';
      sub.textContent = exp.ready ? (exp.sidebarSub || 'Ready') : 'Pending (Next Phase)';

      meta.appendChild(title);
      meta.appendChild(sub);
      btn.appendChild(num);
      btn.appendChild(meta);

      btn.addEventListener('click', function () {
        state.expId = exp.id;
        if (exp.ics && exp.ics.indexOf(state.icCode) === -1) {
          state.icCode = exp.ics[0];
        }
        closeSidebar();
        renderAll();
      });

      li.appendChild(btn);
      dom.expList.appendChild(li);
    });
  }

  function renderHeader(exp) {
    dom.mobileExpBadge.textContent = exp.code;
    var icHtml = (exp.ics || [])
      .map(function (ic) {
        return '<span class="ic-badge">IC ' + ic + '</span>';
      })
      .join('');

    dom.expHeader.innerHTML =
      '<div class="exp-header-top">' +
      '<span class="exp-kicker">' +
      exp.code +
      (exp.ready ? ' · Interactive Practical' : ' · Upcoming') +
      '</span>' +
      (icHtml ? '<div class="ic-chip-row">' + icHtml + '</div>' : '') +
      '</div>' +
      '<h2 class="exp-title">' +
      exp.title +
      '</h2>' +
      '<p class="exp-summary">' +
      exp.subtitle +
      '</p>';
  }

  function renderTabs(exp) {
    dom.tabsBar.innerHTML = '';
    if (!exp.ready) {
      dom.tabsBar.parentElement.style.display = 'none';
      return;
    }
    dom.tabsBar.parentElement.style.display = '';

    Data.TABS.forEach(function (tab) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.role = 'tab';
      btn.className = 'tab-btn';
      btn.setAttribute('aria-selected', tab.id === state.tabId ? 'true' : 'false');
      if (tab.id === state.tabId) btn.classList.add('is-active');
      btn.textContent = tab.label;

      btn.addEventListener('click', function () {
        state.tabId = tab.id;
        renderTabs(exp);
        renderTabPanel(exp);
      });

      dom.tabsBar.appendChild(btn);
    });
  }

  function renderPendingPanel(exp) {
    dom.tabPanel.innerHTML = '';
    var card = document.createElement('div');
    card.className = 'lab-card pending-card';
    card.innerHTML =
      '<span class="section-tag" style="margin-bottom:12px;display:inline-block">' +
      exp.code +
      '</span>' +
      '<h2>' +
      exp.title +
      ' — Coming in Next Phase</h2>' +
      '<p>Experiments 1 to 5 (Basic Gates, NAND/NOR Universal Realizations, Adders, and Subtractors) are currently active. Select any ready practical from the sidebar to explore.</p>';

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'primary-btn';
    btn.textContent = 'Open Experiment 1 (Basic Logic Gates)';
    btn.addEventListener('click', function () {
      state.expId = 1;
      state.icCode = '7408';
      renderAll();
    });
    card.appendChild(btn);
    dom.tabPanel.appendChild(card);
  }

  /* =========================================================
     Tab 1: Aim
     ========================================================= */
  function renderAimTab(exp) {
    var objCard = document.createElement('div');
    objCard.className = 'lab-card';
    objCard.innerHTML =
      '<div class="lab-card-header"><h3 class="section-title">Aim</h3><span class="section-tag">Practical Objective</span></div>' +
      '<p style="margin:0 0 14px;font-size:0.98rem;">' +
      exp.aim.objective +
      '</p>' +
      '<div class="callout callout-green">' +
      '<div class="callout-title">Key Learning Outcomes</div>' +
      '<ul style="margin:6px 0 0;padding-left:18px;display:flex;flex-direction:column;gap:5px;">' +
      exp.aim.outcomes
        .map(function (o) {
          return '<li>' + o + '</li>';
        })
        .join('') +
      '</ul></div>';
    dom.tabPanel.appendChild(objCard);

    var appCard = document.createElement('div');
    appCard.className = 'lab-card';
    appCard.innerHTML =
      '<div class="lab-card-header"><h3 class="section-title">Apparatus &amp; Components Required</h3><span class="section-tag">' +
      exp.ics.length +
      ' TTL IC' +
      (exp.ics.length > 1 ? 's' : '') +
      '</span></div>' +
      '<div class="tt-wrap"><table class="apparatus-table">' +
      '<thead><tr><th>Component</th><th>Specification</th><th>Qty</th></tr></thead>' +
      '<tbody>' +
      exp.aim.apparatus
        .map(function (row) {
          return (
            '<tr><td><strong>' +
            row.item +
            '</strong></td><td style="color:var(--text-secondary)">' +
            row.spec +
            '</td><td class="mono">' +
            row.qty +
            '</td></tr>'
          );
        })
        .join('') +
      '</tbody></table></div>';
    dom.tabPanel.appendChild(appCard);
  }

  /* =========================================================
     Tab 2: Theory
     ========================================================= */
  function renderTheoryTab(exp) {
    if (exp.kind === 'basic') {
      renderBasicTheoryTab(exp);
    } else if (exp.kind === 'universal') {
      renderUniversalTheoryTab(exp);
    } else if (exp.kind === 'combinational') {
      renderCombinationalTheoryTab(exp);
    } else if (exp.kind === 'adder4') {
      renderAdder4TheoryTab(exp);
    } else if (exp.kind === 'addsub4') {
      renderAddSub4TheoryTab(exp);
    } else if (exp.kind === 'mux') {
      renderMuxTheoryTab(exp);
    } else if (exp.kind === 'counter4017') {
      renderCounterTheoryTab(exp);
    } else if (exp.kind === 'decoder2x4') {
      renderDecoderTheoryTab(exp);
    }
  }

  function renderAdder4TheoryTab(exp) {
    var card = document.createElement('div');
    card.className = 'lab-card';
    card.innerHTML =
      '<div class="lab-card-header"><h3 class="section-title">4-Bit Parallel Addition Architecture (IC 7483)</h3><span class="section-tag">4 Full Adders</span></div>' +
      '<p style="margin:0 0 14px;font-size:0.95rem">' +
      exp.theory.intro +
      '</p>' +
      '<div class="grid-2" style="margin-bottom:14px">' +
      exp.theory.stages
        .map(function (st) {
          return (
            '<div class="callout">' +
            '<div style="font-weight:700;color:var(--logic-high-bright)">' +
            st.stage +
            '</div>' +
            '<div class="mono" style="font-size:0.8rem;color:var(--accent-cyan);margin:3px 0">' +
            st.pins +
            '</div>' +
            '<div class="mono" style="font-size:0.78rem;color:var(--text-secondary)">' +
            st.eq +
            '</div></div>'
          );
        })
        .join('') +
      '</div>' +
      '<div class="callout callout-green">' +
      '<div class="callout-title">Worked Ripple Example: 9 + 7 = 16</div>' +
      '<div>' +
      exp.theory.workedExample +
      '</div></div>';
    dom.tabPanel.appendChild(card);
  }

  function renderAddSub4TheoryTab(exp) {
    var card = document.createElement('div');
    card.className = 'lab-card';
    card.innerHTML =
      '<div class="lab-card-header"><h3 class="section-title">2’s Complement Adder / Subtractor Principle</h3><span class="section-tag">IC 7483 + IC 7486</span></div>' +
      '<p style="margin:0 0 14px;font-size:0.95rem">' +
      exp.theory.intro +
      '</p>' +
      '<div class="grid-2">' +
      exp.theory.rules
        .map(function (r, idx) {
          return (
            '<div class="callout ' +
            (idx >= 2 ? 'callout-amber' : 'callout-green') +
            '">' +
            '<div class="callout-title">' +
            r.title +
            '</div>' +
            '<div style="font-size:0.87rem;color:var(--text-secondary)">' +
            r.desc +
            '</div></div>'
          );
        })
        .join('') +
      '</div>';
    dom.tabPanel.appendChild(card);
  }

  function renderMuxTheoryTab(exp) {
    var card = document.createElement('div');
    card.className = 'lab-card';
    card.innerHTML =
      '<div class="lab-card-header"><h3 class="section-title">Multiplexer Theory &amp; Boolean Equations</h3><span class="section-tag">Data Selector</span></div>' +
      '<p style="margin:0 0 14px;font-size:0.95rem">' +
      exp.theory.intro +
      '</p>' +
      '<div class="grid-2">' +
      exp.theory.cards
        .map(function (c) {
          return (
            '<div class="theory-gate-card">' +
            '<div style="font-weight:700">' +
            c.title +
            '</div>' +
            '<div class="expr-pill" style="text-align:center">' +
            c.expr +
            '</div>' +
            '<p style="margin:0;font-size:0.86rem;color:var(--text-secondary)">' +
            c.desc +
            '</p></div>'
          );
        })
        .join('') +
      '</div>';
    dom.tabPanel.appendChild(card);
  }

  function renderCounterTheoryTab(exp) {
    var card = document.createElement('div');
    card.className = 'lab-card';
    card.innerHTML =
      '<div class="lab-card-header"><h3 class="section-title">IC 4017 CMOS Decade (Johnson) Counter Architecture</h3><span class="section-tag">1-of-10 Decoded Outputs</span></div>' +
      '<p style="margin:0 0 14px;font-size:0.95rem">' +
      exp.theory.intro +
      '</p>' +
      '<div class="callout callout-green">' +
      '<div class="callout-title">Key Operating, Reset &amp; CMOS Rules</div>' +
      '<ul style="margin:6px 0 0;padding-left:18px;display:flex;flex-direction:column;gap:6px;font-size:0.9rem">' +
      exp.theory.bullets
        .map(function (b) {
          return '<li>' + b + '</li>';
        })
        .join('') +
      '</ul></div>';
    dom.tabPanel.appendChild(card);
  }

  function renderDecoderTheoryTab(exp) {
    var card = document.createElement('div');
    card.className = 'lab-card';
    card.innerHTML =
      '<div class="lab-card-header"><h3 class="section-title">2×4 Line Decoder (IC 7404 + 2 × IC 7411)</h3><span class="section-tag">Active-HIGH Minterms</span></div>' +
      '<p style="margin:0 0 14px;font-size:0.95rem">' +
      exp.theory.intro +
      '</p>' +
      '<div class="grid-2" style="margin-bottom:14px">' +
      '<div class="theory-gate-card"><div style="font-weight:700">Y0 &amp; Y1 Equations (U2)</div><div class="expr-pill" style="text-align:center">Y0 = E·A1̅·A0̅ &nbsp;|&nbsp; Y1 = E·A1̅·A0</div><p style="margin:0;font-size:0.86rem;color:var(--text-secondary)">Y0 drives U2.12 and Y1 drives U2.6. When E = 0, both outputs are 0.</p></div>' +
      '<div class="theory-gate-card"><div style="font-weight:700">Y2 (U2) &amp; Y3 (U3) Equations</div><div class="expr-pill" style="text-align:center">Y2 = E·A1·A0̅ &nbsp;|&nbsp; Y3 = E·A1·A0</div><p style="margin:0;font-size:0.86rem;color:var(--text-secondary)">Y2 drives U2.8 and Y3 drives U3.12. Unused gates on U3 are left empty.</p></div>' +
      '</div>' +
      '<div class="callout callout-green">' +
      '<div class="callout-title">Key Design &amp; IC Pin Rules</div>' +
      '<ul style="margin:6px 0 0;padding-left:18px;display:flex;flex-direction:column;gap:6px;font-size:0.9rem">' +
      exp.theory.bullets
        .map(function (b) {
          return '<li>' + b + '</li>';
        })
        .join('') +
      '</ul></div>';
    dom.tabPanel.appendChild(card);
  }

  function renderBasicTheoryTab(exp) {
    var ttlCard = document.createElement('div');
    ttlCard.className = 'lab-card';
    ttlCard.innerHTML =
      '<div class="lab-card-header"><h3 class="section-title">5V TTL Logic Levels &amp; Universal Gates</h3><span class="section-tag">74xx / 74LSxx</span></div>' +
      '<div class="grid-2" style="margin-bottom:14px">' +
      exp.theory.ttlLevels
        .map(function (lvl) {
          return (
            '<div class="callout">' +
            '<div class="mono" style="font-weight:700;color:var(--text-primary)">' +
            lvl.label +
            '</div>' +
            '<div class="mono" style="font-size:0.84rem;color:var(--logic-high-bright);margin-top:2px">' +
            lvl.voltage +
            '</div>' +
            '<div style="font-size:0.82rem;color:var(--text-secondary);margin-top:3px">' +
            lvl.note +
            '</div></div>'
          );
        })
        .join('') +
      '</div>' +
      '<div class="callout callout-green">' +
      '<div class="callout-title">Why NAND (7400) &amp; NOR (7402) Are Universal Gates</div>' +
      '<div>' +
      exp.theory.universalNote +
      '</div></div>';
    dom.tabPanel.appendChild(ttlCard);

    var gatesCard = document.createElement('div');
    gatesCard.className = 'lab-card';
    gatesCard.innerHTML =
      '<div class="lab-card-header"><h3 class="section-title">All 6 Logic Gates at a Glance</h3><span class="section-tag">Standard ANSI/IEEE Symbols</span></div>';

    var grid = document.createElement('div');
    grid.className = 'grid-3';

    exp.gates.forEach(function (g) {
      var card = document.createElement('div');
      card.className = 'theory-gate-card';

      var head = document.createElement('div');
      head.style.display = 'flex';
      head.style.justifyContent = 'space-between';
      head.style.alignItems = 'center';
      head.innerHTML =
        '<div><strong style="font-size:1rem">' +
        g.gateType +
        '</strong> <span class="ic-badge">IC ' +
        g.ic +
        '</span></div>' +
        '<span class="mono" style="font-size:0.74rem;color:var(--text-muted)">' +
        g.category +
        '</span>';
      card.appendChild(head);

      var symBox = document.createElement('div');
      symBox.className = 'theory-symbol-box';
      symBox.appendChild(
        Engine.renderStandaloneGateSVG(g.gateType, {
          width: 132,
          height: 76,
          in1Val: 1,
          in2Val: g.gateType === 'AND' || g.gateType === 'NAND' ? 1 : 0,
          outVal: g.gateType === 'NAND' || g.gateType === 'NOR' || g.gateType === 'NOT' ? 0 : 1
        })
      );
      card.appendChild(symBox);

      var expr = document.createElement('div');
      expr.className = 'expr-pill';
      expr.style.textAlign = 'center';
      expr.textContent = g.expr;
      card.appendChild(expr);

      var desc = document.createElement('p');
      desc.style.margin = '0';
      desc.style.fontSize = '0.86rem';
      desc.style.color = 'var(--text-secondary)';
      desc.textContent = g.summary;
      card.appendChild(desc);

      var pinFoot = document.createElement('div');
      pinFoot.className = 'mono';
      pinFoot.style.fontSize = '0.75rem';
      pinFoot.style.color = g.ic === '7402' ? 'var(--accent-amber)' : 'var(--text-muted)';
      pinFoot.textContent =
        g.gateType === 'NOT'
          ? 'Gate 1: ' + g.pins.in1 + ' → ' + g.pins.out
          : 'Gate 1: ' + g.pins.in1 + ', ' + g.pins.in2 + ' → ' + g.pins.out;
      card.appendChild(pinFoot);

      grid.appendChild(card);
    });

    gatesCard.appendChild(grid);
    dom.tabPanel.appendChild(gatesCard);
  }

  function renderUniversalTheoryTab(exp) {
    var introCard = document.createElement('div');
    introCard.className = 'lab-card';
    introCard.innerHTML =
      '<div class="lab-card-header"><h3 class="section-title">Universal Gate Principle (' +
      exp.universalGate +
      ' · IC ' +
      exp.universalIc +
      ')</h3><span class="section-tag">De Morgan’s Laws</span></div>' +
      '<p style="margin:0 0 14px;font-size:0.95rem;">' +
      exp.theory.intro +
      '</p>' +
      '<div class="grid-3">' +
      exp.theory.cards
        .map(function (c) {
          return (
            '<div class="theory-gate-card">' +
            '<div style="font-weight:700;font-size:0.96rem">' +
            c.title +
            '</div>' +
            '<div class="expr-pill" style="text-align:center">' +
            c.formula +
            '</div>' +
            '<p style="margin:0;font-size:0.86rem;color:var(--text-secondary)">' +
            c.desc +
            '</p></div>'
          );
        })
        .join('') +
      '</div>';
    dom.tabPanel.appendChild(introCard);

    var symCard = document.createElement('div');
    symCard.className = 'lab-card';
    symCard.innerHTML =
      '<div class="lab-card-header"><h3 class="section-title">Target Gates vs ' +
      exp.universalGate +
      ' Gate Count</h3><span class="section-tag">Single IC ' +
      exp.universalIc +
      '</span></div>';
    var grid = document.createElement('div');
    grid.className = 'grid-3';

    exp.targets.forEach(function (t) {
      var card = document.createElement('div');
      card.className = 'theory-gate-card';
      card.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center">' +
        '<strong>' +
        t.gateType +
        ' Gate</strong>' +
        '<span class="ic-badge">' +
        t.gatesUsed +
        ' × ' +
        exp.universalGate +
        '</span></div>';
      var sym = document.createElement('div');
      sym.className = 'theory-symbol-box';
      sym.appendChild(Engine.renderStandaloneGateSVG(t.gateType, { width: 120, height: 68, outVal: 1 }));
      card.appendChild(sym);

      var deriv = document.createElement('div');
      deriv.className = 'mono';
      deriv.style.fontSize = '0.79rem';
      deriv.style.color = 'var(--logic-high-bright)';
      deriv.textContent = t.univExpr;
      card.appendChild(deriv);

      var text = document.createElement('p');
      text.style.margin = '0';
      text.style.fontSize = '0.84rem';
      text.style.color = 'var(--text-secondary)';
      text.textContent = t.derivation;
      card.appendChild(text);

      grid.appendChild(card);
    });
    symCard.appendChild(grid);
    dom.tabPanel.appendChild(symCard);
  }

  function renderCombinationalTheoryTab(exp) {
    var introCard = document.createElement('div');
    introCard.className = 'lab-card';
    introCard.innerHTML =
      '<div class="lab-card-header"><h3 class="section-title">Theory &amp; Boolean Expressions</h3><span class="section-tag">Arithmetic Combinational Logic</span></div>' +
      '<p style="margin:0 0 14px;font-size:0.95rem;">' +
      exp.theory.intro +
      '</p>' +
      '<div class="grid-2">' +
      exp.theory.highlights
        .map(function (h) {
          return (
            '<div class="callout callout-green">' +
            '<div class="callout-title">' +
            h.label +
            '</div>' +
            '<div class="mono" style="font-weight:700;color:var(--text-primary);margin:4px 0">' +
            h.expr +
            '</div>' +
            '<div style="font-size:0.85rem;color:var(--text-secondary)">' +
            h.detail +
            '</div></div>'
          );
        })
        .join('') +
      '</div>';
    dom.tabPanel.appendChild(introCard);

    // Show K-Maps for each variant right in Theory too
    exp.variants.forEach(function (variant) {
      var kmCard = document.createElement('div');
      kmCard.className = 'lab-card';
      kmCard.innerHTML =
        '<div class="lab-card-header"><h3 class="section-title">' +
        variant.label +
        ' — K-Maps &amp; Simplified Boolean Expressions</h3><span class="section-tag">' +
        variant.icSummary +
        '</span></div>';

      var kmGrid = document.createElement('div');
      kmGrid.className = 'kmap-grid';
      variant.kmaps.forEach(function (km) {
        var host = document.createElement('div');
        Engine.mountKMap(host, {
          title: km.title,
          vars: km.vars,
          expression: km.expression,
          altExpression: km.altExpression,
          groupingNote: km.groupingNote,
          evalFn: km.evalFn,
          currentInputs: state.circuitInputs
        });
        kmGrid.appendChild(host);
      });
      kmCard.appendChild(kmGrid);
      dom.tabPanel.appendChild(kmCard);
    });
  }

  /* =========================================================
     Tab 3: Circuit (Interactive)
     ========================================================= */
  function renderCircuitTab(exp) {
    if (exp.kind === 'basic') {
      renderBasicCircuitTab(exp);
    } else if (exp.kind === 'universal') {
      renderUniversalCircuitTab(exp);
    } else if (exp.kind === 'combinational') {
      renderCombinationalCircuitTab(exp);
    } else if (exp.kind === 'adder4') {
      renderAdder4CircuitTab(exp);
    } else if (exp.kind === 'addsub4') {
      renderAddSub4CircuitTab(exp);
    } else if (exp.kind === 'mux') {
      renderMuxCircuitTab(exp);
    } else if (exp.kind === 'counter4017') {
      renderCounterCircuitTab(exp);
    } else if (exp.kind === 'decoder2x4') {
      renderDecoderCircuitTab(exp);
    }
  }

  function renderBasicCircuitTab(exp) {
    var selectorCard = document.createElement('div');
    selectorCard.className = 'lab-card';
    selectorCard.innerHTML =
      '<div class="lab-card-header"><h3 class="section-title">Select Gate to Simulate</h3>' +
      '<span class="section-tag">Live SVG Engine · Green = 1, Grey = 0</span></div>';

    var bar = document.createElement('div');
    bar.className = 'selector-bar';
    exp.gates.forEach(function (g) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pill-btn' + (g.gateType === state.gateType ? ' is-active' : '');
      btn.innerHTML = '<span>' + g.gateType + '</span><span class="pill-code">' + g.ic + '</span>';
      btn.addEventListener('click', function () {
        state.gateType = g.gateType;
        state.icCode = g.ic;
        renderTabPanel(exp);
      });
      bar.appendChild(btn);
    });
    selectorCard.appendChild(bar);
    dom.tabPanel.appendChild(selectorCard);

    var activeGate = getGateInfo(exp, state.gateType);

    var workspaceCard = document.createElement('div');
    workspaceCard.className = 'lab-card';
    var wsHeader = document.createElement('div');
    wsHeader.className = 'lab-card-header';
    wsHeader.innerHTML =
      '<h3 class="section-title">' +
      activeGate.gateType +
      ' Gate Simulator <span class="ic-badge">IC ' +
      activeGate.ic +
      '</span></h3>';

    var jumpPinBtn = document.createElement('button');
    jumpPinBtn.type = 'button';
    jumpPinBtn.className = 'action-btn';
    jumpPinBtn.textContent = 'Inspect IC ' + activeGate.ic + ' Pinout →';
    jumpPinBtn.addEventListener('click', function () {
      state.icCode = activeGate.ic;
      state.tabId = 'pinout';
      renderTabs(exp);
      renderTabPanel(exp);
    });
    wsHeader.appendChild(jumpPinBtn);
    workspaceCard.appendChild(wsHeader);

    var layout = document.createElement('div');
    layout.className = 'circuit-layout';
    var circuitMount = document.createElement('div');
    var tableWrap = document.createElement('div');
    layout.appendChild(circuitMount);
    layout.appendChild(tableWrap);
    workspaceCard.appendChild(layout);

    var noteCallout = document.createElement('div');
    noteCallout.className = activeGate.ic === '7402' ? 'callout callout-amber' : 'callout callout-green';
    noteCallout.style.marginTop = '14px';
    noteCallout.innerHTML =
      '<div class="callout-title">' +
      (activeGate.ic === '7402' ? 'Pinout Alert (IC 7402)' : 'Breadboard Tip (IC ' + activeGate.ic + ')') +
      '</div><div>' +
      activeGate.labNote +
      '</div>';
    workspaceCard.appendChild(noteCallout);
    dom.tabPanel.appendChild(workspaceCard);

    var isNot = activeGate.gateType === 'NOT';
    var ttInputs = isNot ? [{ id: 'A', label: 'A' }] : [{ id: 'A', label: 'A' }, { id: 'B', label: 'B' }];

    var ttController = Engine.mountTruthTable(tableWrap, {
      inputs: ttInputs,
      outputs: [
        {
          id: 'Y',
          label: activeGate.expr,
          evalRow: function (row) {
            return Engine.evaluateGate(activeGate.gateType, row.A, row.B);
          }
        }
      ],
      currentInputs: state.circuitInputs,
      onSelectRow: function (rowInputs) {
        circuitController.setInputs(rowInputs);
      }
    });

    var spec = Engine.createSingleGateCircuitSpec({
      id: 'exp1-' + activeGate.gateType.toLowerCase(),
      gateType: activeGate.gateType,
      expression: activeGate.expr,
      icCaption: activeGate.icCaption,
      pins: activeGate.pins
    });

    var circuitController = Engine.mountCircuit(circuitMount, spec, {
      initialInputs: state.circuitInputs,
      onChange: function (newInputs) {
        Object.keys(newInputs).forEach(function (k) {
          state.circuitInputs[k] = newInputs[k];
        });
        ttController.updateHighlight(state.circuitInputs);
      }
    });
  }

  function renderUniversalCircuitTab(exp) {
    var target = getUniversalTarget(exp);
    var mode = state.universalMode[exp.id] || 'universal'; // 'universal' | 'standard'
    var isUniversal = mode === 'universal';

    var selectorCard = document.createElement('div');
    selectorCard.className = 'lab-card';
    selectorCard.innerHTML =
      '<div class="lab-card-header"><h3 class="section-title">Select Target Gate &amp; Realization Mode</h3>' +
      '<span class="section-tag">Compare Standard vs ' +
      exp.universalGate +
      '-Only</span></div>';

    var targetBar = document.createElement('div');
    targetBar.className = 'selector-bar';
    exp.targets.forEach(function (t) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pill-btn' + (t.gateType === target.gateType ? ' is-active' : '');
      btn.innerHTML =
        '<span>' +
        t.gateType +
        ' Gate</span><span class="pill-code">' +
        t.gatesUsed +
        ' × ' +
        exp.universalGate +
        '</span>';
      btn.addEventListener('click', function () {
        state.universalTarget[exp.id] = t.gateType;
        renderTabPanel(exp);
      });
      targetBar.appendChild(btn);
    });
    selectorCard.appendChild(targetBar);

    // Standard vs Universal Toggle Row
    var modeRow = document.createElement('div');
    modeRow.className = 'mode-switch-row';

    var segWrap = document.createElement('div');
    segWrap.className = 'segmented-toggle';
    segWrap.setAttribute('role', 'group');
    segWrap.setAttribute('aria-label', 'Circuit implementation mode');

    var btnUniv = document.createElement('button');
    btnUniv.type = 'button';
    btnUniv.className = 'seg-btn' + (isUniversal ? ' is-active' : '');
    btnUniv.textContent = exp.universalGate + '-Only (IC ' + exp.universalIc + ')';
    btnUniv.addEventListener('click', function () {
      state.universalMode[exp.id] = 'universal';
      renderTabPanel(exp);
    });

    var btnStd = document.createElement('button');
    btnStd.type = 'button';
    btnStd.className = 'seg-btn' + (!isUniversal ? ' is-active-amber' : '');
    btnStd.textContent = 'Standard ' + target.gateType + ' (IC ' + target.stdIc + ')';
    btnStd.addEventListener('click', function () {
      state.universalMode[exp.id] = 'standard';
      renderTabPanel(exp);
    });

    segWrap.appendChild(btnUniv);
    segWrap.appendChild(btnStd);

    var modeMeta = document.createElement('span');
    modeMeta.className = 'mono';
    modeMeta.style.fontSize = '0.8rem';
    modeMeta.style.color = isUniversal ? 'var(--logic-high-bright)' : '#fbbf24';
    modeMeta.textContent = isUniversal
      ? 'Showing ' + target.gatesUsed + ' × ' + exp.universalGate + ' gates (IC ' + exp.universalIc + ')'
      : 'Showing native ' + target.gateType + ' gate (IC ' + target.stdIc + ')';

    modeRow.appendChild(segWrap);
    modeRow.appendChild(modeMeta);
    selectorCard.appendChild(modeRow);
    dom.tabPanel.appendChild(selectorCard);

    // Workspace Card
    var wsCard = document.createElement('div');
    wsCard.className = 'lab-card';
    var wsHeader = document.createElement('div');
    wsHeader.className = 'lab-card-header';
    var activeIc = isUniversal ? exp.universalIc : target.stdIc;
    wsHeader.innerHTML =
      '<h3 class="section-title">' +
      target.gateType +
      ' Gate — ' +
      (isUniversal ? exp.universalGate + '-Only Realization' : 'Standard IC') +
      ' <span class="ic-badge">IC ' +
      activeIc +
      '</span></h3>';

    var jumpBtn = document.createElement('button');
    jumpBtn.type = 'button';
    jumpBtn.className = 'action-btn';
    jumpBtn.textContent = 'Inspect IC ' + activeIc + ' Pinout →';
    jumpBtn.addEventListener('click', function () {
      state.icCode = activeIc;
      state.tabId = 'pinout';
      renderTabs(exp);
      renderTabPanel(exp);
    });
    wsHeader.appendChild(jumpBtn);
    wsCard.appendChild(wsHeader);

    var layout = document.createElement('div');
    layout.className = 'circuit-layout';
    var circuitMount = document.createElement('div');
    var tableWrap = document.createElement('div');
    layout.appendChild(circuitMount);
    layout.appendChild(tableWrap);
    wsCard.appendChild(layout);

    var callout = document.createElement('div');
    callout.className = 'callout ' + (exp.universalIc === '7402' && isUniversal ? 'callout-amber' : 'callout-green');
    callout.style.marginTop = '14px';
    callout.innerHTML =
      '<div class="callout-title">Boolean Proof &amp; Lab Note</div>' +
      '<div class="mono" style="font-size:0.84rem;margin-bottom:4px;color:var(--text-primary)">' +
      (isUniversal ? target.univExpr : target.stdExpr) +
      '</div>' +
      '<div style="font-size:0.88rem;color:var(--text-secondary)">' +
      target.derivation +
      ' ' +
      target.labNote +
      '</div>';
    wsCard.appendChild(callout);
    dom.tabPanel.appendChild(wsCard);

    var isNot = target.gateType === 'NOT';
    var ttInputs = isNot ? [{ id: 'A', label: 'A' }] : [{ id: 'A', label: 'A' }, { id: 'B', label: 'B' }];

    var ttController = Engine.mountTruthTable(tableWrap, {
      inputs: ttInputs,
      outputs: [
        {
          id: 'Y',
          label: target.stdExpr,
          evalRow: function (row) {
            return Engine.evaluateGate(target.gateType, row.A, row.B);
          }
        }
      ],
      currentInputs: state.circuitInputs,
      onSelectRow: function (rowInputs) {
        circuitController.setInputs(rowInputs);
      },
      hint: 'Both Standard and ' + exp.universalGate + '-Only modes produce this exact truth table.'
    });

    var spec = isUniversal
      ? target.buildUniversalSpec()
      : Circuits.buildStandardCompareSpec(target.gateType);

    var circuitController = Engine.mountCircuit(circuitMount, spec, {
      initialInputs: state.circuitInputs,
      onChange: function (newInputs) {
        Object.keys(newInputs).forEach(function (k) {
          state.circuitInputs[k] = newInputs[k];
        });
        ttController.updateHighlight(state.circuitInputs);
      }
    });
  }

  function renderCombinationalCircuitTab(exp) {
    var variant = getCombinationalVariant(exp);

    var selectorCard = document.createElement('div');
    selectorCard.className = 'lab-card';
    selectorCard.innerHTML =
      '<div class="lab-card-header"><h3 class="section-title">Select Circuit Mode</h3>' +
      '<span class="section-tag">' +
      variant.icSummary +
      '</span></div>';

    var bar = document.createElement('div');
    bar.className = 'selector-bar';
    exp.variants.forEach(function (v) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pill-btn' + (v.id === variant.id ? ' is-active' : '');
      btn.innerHTML =
        '<span>' +
        v.label +
        '</span><span class="pill-code">' +
        v.inputs.map(function (i) { return i.label; }).join(', ') +
        '</span>';
      btn.addEventListener('click', function () {
        state.combinationalVariant[exp.id] = v.id;
        renderTabPanel(exp);
      });
      bar.appendChild(btn);
    });
    selectorCard.appendChild(bar);
    dom.tabPanel.appendChild(selectorCard);

    // Schematic Card
    var wsCard = document.createElement('div');
    wsCard.className = 'lab-card';
    var wsHeader = document.createElement('div');
    wsHeader.className = 'lab-card-header';
    wsHeader.innerHTML =
      '<h3 class="section-title">' +
      variant.label +
      ' Interactive Circuit</h3><span class="section-tag">' +
      variant.subtitle +
      '</span>';
    wsCard.appendChild(wsHeader);

    var circuitMount = document.createElement('div');
    var tableWrap = document.createElement('div');

    // Keep 2-input circuits side-by-side and 3-input full circuits cleanly stacked for readability
    if (variant.inputs.length <= 2) {
      var layout = document.createElement('div');
      layout.className = 'circuit-layout';
      layout.appendChild(circuitMount);
      layout.appendChild(tableWrap);
      wsCard.appendChild(layout);
    } else {
      wsCard.appendChild(circuitMount);
      var subGrid = document.createElement('div');
      subGrid.style.marginTop = '16px';
      subGrid.appendChild(tableWrap);
      wsCard.appendChild(subGrid);
    }

    dom.tabPanel.appendChild(wsCard);

    // Live K-Maps & Boolean Expressions Card
    var kmCard = document.createElement('div');
    kmCard.className = 'lab-card';
    kmCard.innerHTML =
      '<div class="lab-card-header"><h3 class="section-title">' +
      variant.label +
      ' — Boolean Expressions &amp; Live K-Maps</h3>' +
      '<span class="section-tag">Click any K-Map cell to test inputs</span></div>';

    var kmGrid = document.createElement('div');
    kmGrid.className = 'kmap-grid';
    kmCard.appendChild(kmGrid);
    dom.tabPanel.appendChild(kmCard);

    var kmapControllers = [];
    variant.kmaps.forEach(function (km) {
      var host = document.createElement('div');
      var kmCtrl = Engine.mountKMap(host, {
        title: km.title,
        vars: km.vars,
        expression: km.expression,
        altExpression: km.altExpression,
        groupingNote: km.groupingNote,
        evalFn: km.evalFn,
        currentInputs: state.circuitInputs,
        onSelectCell: function (cellInputs) {
          circuitController.setInputs(cellInputs);
        }
      });
      kmapControllers.push(kmCtrl);
      kmGrid.appendChild(host);
    });

    var ttController = Engine.mountTruthTable(tableWrap, {
      inputs: variant.inputs,
      outputs: variant.outputs,
      currentInputs: state.circuitInputs,
      onSelectRow: function (rowInputs) {
        circuitController.setInputs(rowInputs);
      }
    });

    var circuitController = Engine.mountCircuit(circuitMount, variant.buildSpec(), {
      initialInputs: state.circuitInputs,
      onChange: function (newInputs) {
        Object.keys(newInputs).forEach(function (k) {
          state.circuitInputs[k] = newInputs[k];
        });
        ttController.updateHighlight(state.circuitInputs);
        kmapControllers.forEach(function (kc) {
          kc.updateHighlight(state.circuitInputs);
        });
      }
    });
  }

  /* =========================================================
     Tab 4: Truth Table
     ========================================================= */
  function renderTruthTableTab(exp) {
    if (exp.kind === 'basic') {
      renderBasicTruthTableTab(exp);
    } else if (exp.kind === 'universal') {
      renderUniversalTruthTableTab(exp);
    } else if (exp.kind === 'combinational') {
      renderCombinationalTruthTableTab(exp);
    } else if (exp.kind === 'adder4') {
      renderAdder4TruthTableTab(exp);
    } else if (exp.kind === 'addsub4') {
      renderAddSub4TruthTableTab(exp);
    } else if (exp.kind === 'mux') {
      renderMuxTruthTableTab(exp);
    } else if (exp.kind === 'counter4017') {
      renderCounterTruthTableTab(exp);
    } else if (exp.kind === 'decoder2x4') {
      renderDecoderTruthTableTab(exp);
    }
  }

  /* =========================================================
     Helpers for Exp 6-10 Shared Widgets
     ========================================================= */
  function toBits4(num) {
    var v = ((num % 16) + 16) % 16;
    return [
      (v >> 3) & 1, // bit 4 (MSB)
      (v >> 2) & 1, // bit 3
      (v >> 1) & 1, // bit 2
      v & 1         // bit 1 (LSB)
    ];
  }

  function toBin4Str(num) {
    return toBits4(num).join('');
  }

  function buildBitBankControl(labelPrefix, value, pinMap, onChange) {
    var panel = document.createElement('div');
    panel.className = 'operand-panel';

    var head = document.createElement('div');
    head.className = 'operand-header';
    var titleEl = document.createElement('strong');
    titleEl.textContent = labelPrefix + ' (' + toBin4Str(value) + '₂)';

    var pickerWrap = document.createElement('label');
    pickerWrap.className = 'num-picker-wrap';
    pickerWrap.innerHTML = '<span>Dec (0–15):</span>';
    var numInput = document.createElement('input');
    numInput.type = 'number';
    numInput.min = '0';
    numInput.max = '15';
    numInput.className = 'num-input';
    numInput.value = String(value);
    numInput.addEventListener('input', function () {
      var parsed = parseInt(numInput.value, 10);
      if (isNaN(parsed)) return;
      if (parsed < 0) parsed = 0;
      if (parsed > 15) parsed = 15;
      onChange(parsed);
    });
    pickerWrap.appendChild(numInput);

    head.appendChild(titleEl);
    head.appendChild(pickerWrap);
    panel.appendChild(head);

    var bank = document.createElement('div');
    bank.className = 'bit-bank';
    var bits = toBits4(value);
    var bitBtns = [];

    for (var i = 0; i < 4; i += 1) {
      (function (idx) {
        var bitNum = 4 - idx; // 4, 3, 2, 1
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'bit-toggle-btn';
        btn.setAttribute('data-state', String(bits[idx]));
        btn.innerHTML =
          '<span class="bit-toggle-name">' +
          labelPrefix +
          bitNum +
          (pinMap && pinMap[bitNum] ? ' (P' + pinMap[bitNum] + ')' : '') +
          '</span><span class="bit-toggle-val">' +
          bits[idx] +
          '</span>';
        btn.addEventListener('click', function () {
          var nextVal = value ^ (1 << (3 - idx));
          onChange(nextVal);
        });
        bitBtns.push(btn);
        bank.appendChild(btn);
      })(i);
    }
    panel.appendChild(bank);

    return {
      el: panel,
      sync: function (newVal) {
        value = newVal;
        titleEl.textContent = labelPrefix + ' (' + toBin4Str(newVal) + '₂)';
        if (String(numInput.value) !== String(newVal)) {
          numInput.value = String(newVal);
        }
        var nb = toBits4(newVal);
        bitBtns.forEach(function (btn, idx) {
          btn.setAttribute('data-state', String(nb[idx]));
          btn.querySelector('.bit-toggle-val').textContent = String(nb[idx]);
        });
      }
    };
  }

  function makeLedPill(label, pinTag, val, isSelectedLine) {
    var pill = document.createElement('div');
    pill.className = 'led-pill' + (isSelectedLine ? ' is-selected-line' : '');
    pill.setAttribute('data-state', String(val ? 1 : 0));
    pill.innerHTML =
      '<span class="led-bulb"></span>' +
      '<span class="led-label">' +
      label +
      (pinTag ? ' <small style="opacity:0.7">(' + pinTag + ')</small>' : '') +
      '</span>' +
      '<span class="led-bit">' +
      (val ? 1 : 0) +
      '</span>' +
      (isSelectedLine ? '<span class="selected-line-tag">Selected</span>' : '');
    return pill;
  }

  /* =========================================================
     EXP 6: 4-Bit Parallel Adder (IC 7483)
     ========================================================= */
  function compute7483(A, B, C0) {
    var stages = [];
    var carry = C0 ? 1 : 0;
    for (var i = 0; i < 4; i += 1) {
      var ai = (A >> i) & 1;
      var bi = (B >> i) & 1;
      var sumBit = ai ^ bi ^ carry;
      var nextCarry = (ai & bi) | (carry & (ai ^ bi));
      stages.push({
        stageNum: i + 1,
        a: ai,
        b: bi,
        cin: carry,
        s: sumBit,
        cout: nextCarry
      });
      carry = nextCarry;
    }
    var sum4 =
      (stages[3].s << 3) |
      (stages[2].s << 2) |
      (stages[1].s << 1) |
      stages[0].s;
    return {
      stages: stages,
      S: sum4,
      C4: carry,
      total: (carry << 4) | sum4
    };
  }

  function renderAdder4CircuitTab(exp) {
    var svgEl = Engine.svgEl;
    var ctrlCard = document.createElement('div');
    ctrlCard.className = 'lab-card';
    ctrlCard.innerHTML =
      '<div class="lab-card-header"><h3 class="section-title">IC 7483 — 4-Bit Parallel Adder Controls</h3>' +
      '<span class="section-tag">A4..A1 + B4..B1 + C0</span></div>';

    var presetRow = document.createElement('div');
    presetRow.className = 'selector-bar';
    presetRow.style.marginBottom = '12px';
    [
      { label: 'Example: 9 + 7 (= 16)', a: 9, b: 7, c0: 0 },
      { label: '5 + 3 (= 8)', a: 5, b: 3, c0: 0 },
      { label: '15 + 15 + 1 (= 31)', a: 15, b: 15, c0: 1 },
      { label: 'Reset 0 + 0', a: 0, b: 0, c0: 0 }
    ].forEach(function (pr) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'action-btn';
      btn.textContent = pr.label;
      btn.addEventListener('click', function () {
        state.adder4.A = pr.a;
        state.adder4.B = pr.b;
        state.adder4.C0 = pr.c0;
        refreshAdder4(true);
      });
      presetRow.appendChild(btn);
    });

    var replayBtn = document.createElement('button');
    replayBtn.type = 'button';
    replayBtn.className = 'pill-btn is-active';
    replayBtn.textContent = 'Animate Carry Ripple (1 → 4)';
    replayBtn.addEventListener('click', function () {
      triggerRippleAnimation();
    });
    presetRow.appendChild(replayBtn);
    ctrlCard.appendChild(presetRow);

    var opGrid = document.createElement('div');
    opGrid.className = 'grid-2';

    var bankA = buildBitBankControl('A', state.adder4.A, { 4: 1, 3: 3, 2: 8, 1: 10 }, function (v) {
      state.adder4.A = v;
      refreshAdder4(true);
    });
    var bankB = buildBitBankControl('B', state.adder4.B, { 4: 16, 3: 4, 2: 7, 1: 11 }, function (v) {
      state.adder4.B = v;
      refreshAdder4(true);
    });
    opGrid.appendChild(bankA.el);
    opGrid.appendChild(bankB.el);
    ctrlCard.appendChild(opGrid);

    var c0Row = document.createElement('div');
    c0Row.style.marginTop = '12px';
    c0Row.style.display = 'flex';
    c0Row.style.alignItems = 'center';
    c0Row.style.justifyContent = 'space-between';
    c0Row.style.flexWrap = 'wrap';
    c0Row.style.gap = '10px';

    var c0Btn = document.createElement('button');
    c0Btn.type = 'button';
    c0Btn.className = 'input-switch-btn';
    c0Btn.innerHTML = '<span>Carry-In C0 <small style="opacity:0.7">(Pin 13)</small></span><span class="switch-badge">0</span>';
    c0Btn.addEventListener('click', function () {
      state.adder4.C0 = state.adder4.C0 ? 0 : 1;
      refreshAdder4(true);
    });

    var rippleStatus = document.createElement('span');
    rippleStatus.className = 'mono';
    rippleStatus.style.fontSize = '0.82rem';
    rippleStatus.style.color = 'var(--text-secondary)';

    c0Row.appendChild(c0Btn);
    c0Row.appendChild(rippleStatus);
    ctrlCard.appendChild(c0Row);
    dom.tabPanel.appendChild(ctrlCard);

    // Chip SVG + LEDs Card
    var chipCard = document.createElement('div');
    chipCard.className = 'lab-card';
    chipCard.innerHTML =
      '<div class="lab-card-header"><h3 class="section-title">Inside IC 7483 — 4 Cascaded Full Adders</h3>' +
      '<span class="section-tag">VCC Pin 5 · GND Pin 12</span></div>';

    var svgWrap = document.createElement('div');
    svgWrap.className = 'circuit-board-frame';
    svgWrap.style.marginBottom = '14px';
    chipCard.appendChild(svgWrap);

    var ledBank = document.createElement('div');
    ledBank.className = 'led-bank';
    ledBank.style.marginBottom = '14px';
    chipCard.appendChild(ledBank);

    var decBanner = document.createElement('div');
    decBanner.className = 'decimal-banner';
    chipCard.appendChild(decBanner);

    dom.tabPanel.appendChild(chipCard);

    var stageBoxes = [];
    var carryArrows = [];

    function draw7483Svg(res, activeStage) {
      svgWrap.innerHTML = '';
      stageBoxes = [];
      carryArrows = [];
      var svg = svgEl('svg', {
        viewBox: '0 0 740 242',
        class: 'circuit-svg',
        role: 'img',
        'aria-label': 'IC 7483 internal 4 full adder stages with ripple carry'
      });

      svg.appendChild(
        svgEl('rect', {
          x: 8, y: 8, width: 724, height: 226, rx: 10,
          fill: '#0a0f16', stroke: '#334155', 'stroke-width': 1.8
        })
      );
      svg.appendChild(
        svgEl('text', {
          x: 24, y: 28,
          fill: '#94a3b8', 'font-family': 'ui-monospace, Menlo, Consolas, monospace',
          'font-size': '11', 'font-weight': '700'
        }, 'IC 7483 INTERNAL ARCHITECTURE · CARRY RIPPLES STAGE 1 → 2 → 3 → 4')
      );

      var aPins = [10, 8, 3, 1];
      var bPins = [11, 7, 4, 16];
      var sPins = [9, 6, 2, 15];

      // C0 entry wire into Stage 1
      var c0Color = state.adder4.C0 ? '#22c55e' : '#64748b';
      svg.appendChild(svgEl('line', { x1: 18, y1: 120, x2: 72, y2: 120, stroke: c0Color, 'stroke-width': 3 }));
      svg.appendChild(svgEl('text', { x: 42, y: 112, 'text-anchor': 'middle', fill: c0Color, 'font-family': 'ui-monospace, Menlo, Consolas, monospace', 'font-size': '10.5', 'font-weight': '700' }, 'C0=' + state.adder4.C0));
      svg.appendChild(svgEl('text', { x: 42, y: 135, 'text-anchor': 'middle', fill: '#64748b', 'font-family': 'ui-monospace, Menlo, Consolas, monospace', 'font-size': '9.5' }, 'Pin 13'));

      for (var i = 0; i < 4; i += 1) {
        var st = res.stages[i];
        var bx = 72 + i * 160;
        var by = 68;
        var bw = 114;
        var bh = 104;
        var isPulse = activeStage === st.stageNum;

        // Top inputs Ai, Bi
        var ax = bx + 34;
        var bxx = bx + 80;
        var aCol = st.a ? '#22c55e' : '#64748b';
        var bCol = st.b ? '#22c55e' : '#64748b';

        svg.appendChild(svgEl('line', { x1: ax, y1: 42, x2: ax, y2: by, stroke: aCol, 'stroke-width': 2.6 }));
        svg.appendChild(svgEl('text', { x: ax, y: 39, 'text-anchor': 'middle', fill: aCol, 'font-family': 'ui-monospace, Menlo, Consolas, monospace', 'font-size': '10.5', 'font-weight': '700' }, 'A' + st.stageNum + '(' + aPins[i] + ')=' + st.a));

        svg.appendChild(svgEl('line', { x1: bxx, y1: 56, x2: bxx, y2: by, stroke: bCol, 'stroke-width': 2.6 }));
        svg.appendChild(svgEl('text', { x: bxx, y: 53, 'text-anchor': 'middle', fill: bCol, 'font-family': 'ui-monospace, Menlo, Consolas, monospace', 'font-size': '10.5', 'font-weight': '700' }, 'B' + st.stageNum + '(' + bPins[i] + ')=' + st.b));

        // FA Block Box
        var box = svgEl('rect', {
          x: bx, y: by, width: bw, height: bh, rx: 8,
          fill: isPulse ? '#241c0d' : (st.cout ? '#0f2419' : '#141d29'),
          stroke: isPulse ? '#f59e0b' : (st.cout ? '#22c55e' : '#475569'),
          'stroke-width': isPulse ? 2.8 : 2
        });
        svg.appendChild(box);
        stageBoxes.push(box);

        svg.appendChild(svgEl('text', {
          x: bx + bw / 2, y: by + 24, 'text-anchor': 'middle',
          fill: isPulse ? '#fbbf24' : '#e2e8f0', 'font-family': 'ui-monospace, Menlo, Consolas, monospace',
          'font-size': '13', 'font-weight': '800'
        }, 'FA ' + st.stageNum + (i === 0 ? ' (LSB)' : i === 3 ? ' (MSB)' : '')));

        svg.appendChild(svgEl('text', {
          x: bx + bw / 2, y: by + 48, 'text-anchor': 'middle',
          fill: '#94a3b8', 'font-family': 'ui-monospace, Menlo, Consolas, monospace',
          'font-size': '10.5'
        }, st.a + ' + ' + st.b + ' + ' + st.cin));

        svg.appendChild(svgEl('text', {
          x: bx + bw / 2, y: by + 70, 'text-anchor': 'middle',
          fill: st.s ? '#4ade80' : '#cbd5e1', 'font-family': 'ui-monospace, Menlo, Consolas, monospace',
          'font-size': '11.5', 'font-weight': '700'
        }, 'S' + st.stageNum + '=' + st.s + '  C' + st.stageNum + '=' + st.cout));

        // Bottom Sum output Si
        var sCol = st.s ? '#22c55e' : '#64748b';
        svg.appendChild(svgEl('line', { x1: bx + bw / 2, y1: by + bh, x2: bx + bw / 2, y2: 204, stroke: sCol, 'stroke-width': 2.8 }));
        svg.appendChild(svgEl('text', {
          x: bx + bw / 2, y: 220, 'text-anchor': 'middle',
          fill: sCol, 'font-family': 'ui-monospace, Menlo, Consolas, monospace',
          'font-size': '11', 'font-weight': '700'
        }, 'S' + st.stageNum + ' (Pin ' + sPins[i] + ') = ' + st.s));

        // Carry arrow to next stage or C4
        var cCol = isPulse ? '#f59e0b' : (st.cout ? '#22c55e' : '#64748b');
        var arrowX1 = bx + bw;
        var arrowX2 = i < 3 ? bx + 160 : 716;
        var carryLine = svgEl('line', { x1: arrowX1, y1: 120, x2: arrowX2, y2: 120, stroke: cCol, 'stroke-width': isPulse ? 4 : 2.8 });
        svg.appendChild(carryLine);
        carryArrows.push(carryLine);

        svg.appendChild(svgEl('text', {
          x: (arrowX1 + arrowX2) / 2, y: 112, 'text-anchor': 'middle',
          fill: cCol, 'font-family': 'ui-monospace, Menlo, Consolas, monospace',
          'font-size': '10.5', 'font-weight': '700'
        }, i < 3 ? 'C' + st.stageNum + '=' + st.cout : 'C4=' + st.cout));

        if (i === 3) {
          svg.appendChild(svgEl('text', {
            x: (arrowX1 + arrowX2) / 2, y: 135, 'text-anchor': 'middle',
            fill: '#64748b', 'font-family': 'ui-monospace, Menlo, Consolas, monospace', 'font-size': '9.5'
          }, 'Pin 14'));
        }
      }
      svgWrap.appendChild(svg);
    }

    function refreshAdder4(animate) {
      clearActiveTimers();
      bankA.sync(state.adder4.A);
      bankB.sync(state.adder4.B);
      c0Btn.setAttribute('data-state', String(state.adder4.C0));
      c0Btn.querySelector('.switch-badge').textContent = String(state.adder4.C0);

      var res = compute7483(state.adder4.A, state.adder4.B, state.adder4.C0);

      // Update LEDs (C4, S4, S3, S2, S1)
      ledBank.innerHTML = '';
      ledBank.appendChild(makeLedPill('C4', 'Pin 14', res.C4));
      ledBank.appendChild(makeLedPill('S4', 'Pin 15', res.stages[3].s));
      ledBank.appendChild(makeLedPill('S3', 'Pin 2', res.stages[2].s));
      ledBank.appendChild(makeLedPill('S2', 'Pin 6', res.stages[1].s));
      ledBank.appendChild(makeLedPill('S1', 'Pin 9', res.stages[0].s));

      decBanner.innerHTML =
        '<div><div style="font-size:0.78rem;color:var(--text-muted)">DECIMAL EQUATION</div>' +
        '<div class="decimal-big">' +
        state.adder4.A +
        ' + ' +
        state.adder4.B +
        (state.adder4.C0 ? ' + 1 (C0)' : '') +
        ' = ' +
        res.total +
        '</div></div>' +
        '<div style="text-align:right"><div style="font-size:0.78rem;color:var(--text-muted)">7483 OUTPUT BITS</div>' +
        '<div style="font-size:1.05rem;font-weight:700;color:var(--text-primary)">C4=' +
        res.C4 +
        ', S=' +
        toBin4Str(res.S) +
        '₂</div></div>';

      if (animate) {
        triggerRippleAnimation();
      } else {
        rippleStatus.textContent = 'Steady state settled (Stage 1 → 4)';
        draw7483Svg(res, null);
      }
    }

    function triggerRippleAnimation() {
      clearActiveTimers();
      var res = compute7483(state.adder4.A, state.adder4.B, state.adder4.C0);
      [1, 2, 3, 4].forEach(function (stNum, idx) {
        var t = setTimeout(function () {
          rippleStatus.textContent =
            'Rippling Carry: Stage ' +
            stNum +
            ' (C' +
            stNum +
            ' = ' +
            res.stages[stNum - 1].cout +
            ')';
          draw7483Svg(res, stNum);
        }, idx * 180);
        activeTimers.rippleTimers.push(t);
      });
      var doneT = setTimeout(function () {
        rippleStatus.textContent = 'Carry ripple complete (C4 = ' + res.C4 + ', S = ' + toBin4Str(res.S) + ')';
        draw7483Svg(res, null);
      }, 4 * 180 + 80);
      activeTimers.rippleTimers.push(doneT);
    }

    refreshAdder4(false);
  }

  function renderAdder4TruthTableTab(exp) {
    var card1 = document.createElement('div');
    card1.className = 'lab-card';
    card1.innerHTML =
      '<div class="lab-card-header"><h3 class="section-title">Stage-by-Stage Full Adder Truth Table</h3>' +
      '<span class="section-tag">Inspect Current 7483 Stage</span></div>';

    var stageBar = document.createElement('div');
    stageBar.className = 'selector-bar';
    stageBar.style.marginBottom = '12px';

    var res = compute7483(state.adder4.A, state.adder4.B, state.adder4.C0);
    var ttHost = document.createElement('div');

    [1, 2, 3, 4].forEach(function (stNum) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pill-btn' + (state.adder4.inspectStage === stNum ? ' is-active' : '');
      btn.textContent = 'Stage ' + stNum + (stNum === 1 ? ' (LSB)' : stNum === 4 ? ' (MSB)' : '');
      btn.addEventListener('click', function () {
        state.adder4.inspectStage = stNum;
        renderTabPanel(exp);
      });
      stageBar.appendChild(btn);
    });
    card1.appendChild(stageBar);

    var curStage = res.stages[state.adder4.inspectStage - 1];
    Engine.mountTruthTable(ttHost, {
      inputs: [
        { id: 'A', label: 'A' + curStage.stageNum },
        { id: 'B', label: 'B' + curStage.stageNum },
        { id: 'Cin', label: 'C' + (curStage.stageNum - 1) }
      ],
      outputs: [
        { id: 'S', label: 'S' + curStage.stageNum, evalRow: function (r) { return r.A ^ r.B ^ r.Cin; } },
        { id: 'Cout', label: 'C' + curStage.stageNum, evalRow: function (r) { return (r.A & r.B) | (r.Cin & (r.A ^ r.B)); } }
      ],
      currentInputs: { A: curStage.a, B: curStage.b, Cin: curStage.cin },
      hint: 'Highlighted row matches Stage ' + curStage.stageNum + ' of your current A=' + state.adder4.A + ', B=' + state.adder4.B + ' inputs.'
    });
    card1.appendChild(ttHost);
    dom.tabPanel.appendChild(card1);

    // Sample 4-bit verification table
    var card2 = document.createElement('div');
    card2.className = 'lab-card';
    card2.innerHTML =
      '<div class="lab-card-header"><h3 class="section-title">4-Bit Addition Observation Table (Click to Load)</h3><span class="section-tag">IC 7483</span></div>';

    var vectors = [
      { a: 0, b: 0, c0: 0 },
      { a: 5, b: 3, c0: 0 },
      { a: 9, b: 7, c0: 0 },
      { a: 12, b: 6, c0: 0 },
      { a: 15, b: 1, c0: 0 },
      { a: 15, b: 15, c0: 1 }
    ];
    var wrap = document.createElement('div');
    wrap.className = 'tt-wrap';
    var tbl = document.createElement('table');
    tbl.className = 'truth-table';
    tbl.innerHTML =
      '<thead><tr><th>A (Dec)</th><th>A4..A1</th><th>B (Dec)</th><th>B4..B1</th><th>C0</th><th>C4</th><th>S4..S1</th><th>Sum (Dec)</th></tr></thead><tbody></tbody>';
    var tbody = tbl.querySelector('tbody') || tbl.children[1];
    vectors.forEach(function (v) {
      var r = compute7483(v.a, v.b, v.c0);
      var tr = document.createElement('tr');
      if (state.adder4.A === v.a && state.adder4.B === v.b && state.adder4.C0 === v.c0) {
        tr.classList.add('is-current-row');
      }
      tr.innerHTML =
        '<td>' + v.a + '</td><td>' + toBin4Str(v.a) + '</td><td>' + v.b + '</td><td>' + toBin4Str(v.b) + '</td>' +
        '<td><span class="bit-pill bit-' + v.c0 + '">' + v.c0 + '</span></td>' +
        '<td><span class="bit-pill bit-' + r.C4 + '">' + r.C4 + '</span></td>' +
        '<td>' + toBin4Str(r.S) + '</td><td><strong>' + r.total + '</strong></td>';
      tr.addEventListener('click', function () {
        state.adder4.A = v.a;
        state.adder4.B = v.b;
        state.adder4.C0 = v.c0;
        state.tabId = 'circuit';
        renderTabs(exp);
        renderTabPanel(exp);
      });
      tbody.appendChild(tr);
    });
    wrap.appendChild(tbl);
    card2.appendChild(wrap);
    dom.tabPanel.appendChild(card2);
  }

  /* =========================================================
     EXP 7: 4-Bit Adder / Subtractor (IC 7483 + IC 7486)
     ========================================================= */
  function computeAddSub4(A, B, M) {
    var bMod = M ? (B ^ 0xF) : B;
    var res = compute7483(A, bMod, M ? 1 : 0);
    var resultText;
    var explanation;
    if (M === 0) {
      resultText = '+' + res.total;
      explanation = 'M = 0 (Add): C4×16 + S = ' + (res.C4 * 16) + ' + ' + res.S + ' = ' + res.total;
    } else if (res.C4 === 1) {
      resultText = '+' + res.S;
      explanation = 'M = 1, C4 = 1 → Positive result: read S directly = ' + toBin4Str(res.S) + '₂ = +' + res.S;
    } else {
      var onesComp = res.S ^ 0xF;
      var twosComp = (onesComp + 1) & 0xF;
      var mag = twosComp === 0 ? 16 : twosComp;
      resultText = '−' + mag;
      explanation =
        'M = 1, C4 = 0 → Negative result: 2’s complement of S (' +
        toBin4Str(res.S) +
        ' → ' +
        toBin4Str(onesComp) +
        ' + 1 = ' +
        toBin4Str(twosComp) +
        ') with minus sign = −' +
        mag;
    }
    return {
      bMod: bMod,
      C4: res.C4,
      S: res.S,
      stages: res.stages,
      total: res.total,
      resultText: resultText,
      explanation: explanation
    };
  }

  function renderAddSub4CircuitTab(exp) {
    var svgEl = Engine.svgEl;
    var ctrlCard = document.createElement('div');
    ctrlCard.className = 'lab-card';
    ctrlCard.innerHTML =
      '<div class="lab-card-header"><h3 class="section-title">4-Bit Adder / Subtractor Controls (7483 + 7486)</h3>' +
      '<span class="section-tag">M = 0 Add · M = 1 Subtract</span></div>';

    // Mode Toggle + Worked Examples
    var topBar = document.createElement('div');
    topBar.className = 'circuit-controls-bar';

    var modeSeg = document.createElement('div');
    modeSeg.className = 'segmented-toggle';
    var btnAdd = document.createElement('button');
    btnAdd.type = 'button';
    btnAdd.className = 'seg-btn';
    btnAdd.textContent = 'M = 0 · ADD (A + B)';
    btnAdd.addEventListener('click', function () {
      state.addsub4.M = 0;
      refreshAddSub();
    });

    var btnSub = document.createElement('button');
    btnSub.type = 'button';
    btnSub.className = 'seg-btn';
    btnSub.textContent = 'M = 1 · SUBTRACT (A − B)';
    btnSub.addEventListener('click', function () {
      state.addsub4.M = 1;
      refreshAddSub();
    });
    modeSeg.appendChild(btnAdd);
    modeSeg.appendChild(btnSub);

    var presetGrp = document.createElement('div');
    presetGrp.style.display = 'flex';
    presetGrp.style.flexWrap = 'wrap';
    presetGrp.style.gap = '8px';
    [
      { label: 'Worked: 9 − 5 (+4)', a: 9, b: 5, m: 1 },
      { label: 'Worked: 5 − 9 (−4)', a: 5, b: 9, m: 1 },
      { label: '9 + 5 (= 14)', a: 9, b: 5, m: 0 }
    ].forEach(function (pr) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'action-btn';
      b.textContent = pr.label;
      b.addEventListener('click', function () {
        state.addsub4.A = pr.a;
        state.addsub4.B = pr.b;
        state.addsub4.M = pr.m;
        refreshAddSub();
      });
      presetGrp.appendChild(b);
    });

    topBar.appendChild(modeSeg);
    topBar.appendChild(presetGrp);
    ctrlCard.appendChild(topBar);

    var opGrid = document.createElement('div');
    opGrid.className = 'grid-2';
    var bankA = buildBitBankControl('A', state.addsub4.A, { 4: 1, 3: 3, 2: 8, 1: 10 }, function (v) {
      state.addsub4.A = v;
      refreshAddSub();
    });
    var bankB = buildBitBankControl('B', state.addsub4.B, null, function (v) {
      state.addsub4.B = v;
      refreshAddSub();
    });
    opGrid.appendChild(bankA.el);
    opGrid.appendChild(bankB.el);
    ctrlCard.appendChild(opGrid);
    dom.tabPanel.appendChild(ctrlCard);

    // Schematic + Intermediate XOR stage + Outputs + Result Panel
    var stageCard = document.createElement('div');
    stageCard.className = 'lab-card';
    stageCard.innerHTML =
      '<div class="lab-card-header"><h3 class="section-title">Live Data Path: IC 7486 (XOR) → IC 7483 (Adder)</h3>' +
      '<span class="section-tag">B′ = B ⊕ M &amp; C0 = M</span></div>';

    var svgBox = document.createElement('div');
    svgBox.className = 'circuit-board-frame';
    svgBox.style.marginBottom = '14px';
    stageCard.appendChild(svgBox);

    var panelsGrid = document.createElement('div');
    panelsGrid.className = 'grid-2';
    panelsGrid.style.marginBottom = '14px';

    var xorOutPanel = document.createElement('div');
    xorOutPanel.className = 'operand-panel';
    var xorOutHead = document.createElement('div');
    xorOutHead.className = 'mono';
    xorOutHead.style.fontSize = '0.84rem';
    xorOutHead.style.fontWeight = '700';
    xorOutPanel.appendChild(xorOutHead);
    var xorLeds = document.createElement('div');
    xorLeds.className = 'led-bank';
    xorOutPanel.appendChild(xorLeds);

    var adderOutPanel = document.createElement('div');
    adderOutPanel.className = 'operand-panel';
    var adderOutHead = document.createElement('div');
    adderOutHead.className = 'mono';
    adderOutHead.style.fontSize = '0.84rem';
    adderOutHead.style.fontWeight = '700';
    adderOutPanel.appendChild(adderOutHead);
    var adderLeds = document.createElement('div');
    adderLeds.className = 'led-bank';
    adderOutPanel.appendChild(adderLeds);

    panelsGrid.appendChild(xorOutPanel);
    panelsGrid.appendChild(adderOutPanel);
    stageCard.appendChild(panelsGrid);

    var resultBanner = document.createElement('div');
    resultBanner.className = 'decimal-banner';
    stageCard.appendChild(resultBanner);

    var ruleBox = document.createElement('div');
    ruleBox.className = 'callout';
    ruleBox.style.marginTop = '12px';
    stageCard.appendChild(ruleBox);

    dom.tabPanel.appendChild(stageCard);

    function drawAddSubSvg(r) {
      svgBox.innerHTML = '';
      var M = state.addsub4.M ? 1 : 0;
      var mCol = M ? '#22c55e' : '#64748b';
      var svg = svgEl('svg', {
        viewBox: '0 0 680 254',
        class: 'circuit-svg',
        role: 'img',
        'aria-label': '4-bit Adder Subtractor showing 7486 XOR gates feeding 7483'
      });
      svg.appendChild(svgEl('rect', { x: 4, y: 4, width: 672, height: 246, rx: 8, fill: '#0a0f16', stroke: '#1e293b' }));

      // Mode M rail on left
      svg.appendChild(svgEl('rect', { x: 18, y: 18, width: 88, height: 32, rx: 6, fill: M ? '#0e2318' : '#141c27', stroke: mCol, 'stroke-width': 2 }));
      svg.appendChild(svgEl('text', { x: 62, y: 38, 'text-anchor': 'middle', fill: M ? '#4ade80' : '#cbd5e1', 'font-family': 'ui-monospace, Menlo, Consolas, monospace', 'font-size': '12', 'font-weight': '700' }, 'M = ' + M));

      // M line down to C0
      svg.appendChild(svgEl('polyline', { points: '62,50 62,226 436,226', fill: 'none', stroke: mCol, 'stroke-width': 2.6 }));
      svg.appendChild(svgEl('text', { x: 250, y: 218, 'text-anchor': 'middle', fill: mCol, 'font-family': 'ui-monospace, Menlo, Consolas, monospace', 'font-size': '10.5', 'font-weight': '700' }, 'C0 (Pin 13) = M = ' + M));

      // 4 XOR gates (7486)
      var xorPins = [
        { inM: 12, inB: 13, out: 11, b7483: 16 },
        { inM: 9, inB: 10, out: 8, b7483: 4 },
        { inM: 4, inB: 5, out: 6, b7483: 7 },
        { inM: 1, inB: 2, out: 3, b7483: 11 }
      ];
      var bBits = toBits4(state.addsub4.B);
      var bpBits = toBits4(r.bMod);

      for (var i = 0; i < 4; i += 1) {
        var gy = 26 + i * 48;
        var bitIdx = 4 - i; // 4, 3, 2, 1
        var bVal = bBits[i];
        var bpVal = bpBits[i];
        var bCol = bVal ? '#22c55e' : '#64748b';
        var bpCol = bpVal ? '#22c55e' : '#64748b';

        // M tap to XOR in1
        svg.appendChild(svgEl('polyline', { points: '62,' + (gy + 11) + ' 204,' + (gy + 11), fill: 'none', stroke: mCol, 'stroke-width': 2.2 }));
        svg.appendChild(svgEl('circle', { cx: 62, cy: gy + 11, r: 3.5, fill: mCol }));

        // B input to XOR in2
        svg.appendChild(svgEl('line', { x1: 146, y1: gy + 25, x2: 204, y2: gy + 25, stroke: bCol, 'stroke-width': 2.2 }));
        svg.appendChild(svgEl('text', { x: 140, y: gy + 29, 'text-anchor': 'end', fill: bCol, 'font-family': 'ui-monospace, Menlo, Consolas, monospace', 'font-size': '11', 'font-weight': '700' }, 'B' + bitIdx + '=' + bVal));

        // XOR gate scaled 0.6
        svg.appendChild(
          Engine.createGateSymbolGroup('XOR', {
            x: 204, y: gy, scale: 0.6,
            in1Val: M, in2Val: bVal, outVal: bpVal, showInnerLabel: false
          })
        );
        svg.appendChild(svgEl('text', { x: 233, y: gy + 22, 'text-anchor': 'middle', fill: '#cbd5e1', 'font-family': 'ui-monospace, Menlo, Consolas, monospace', 'font-size': '8.5', 'font-weight': '700' }, '7486'));

        // Wire from XOR out (204 + 96*0.6 = 261.6, gy + 18) to 7483 block (x=436)
        svg.appendChild(svgEl('line', { x1: 261.6, y1: gy + 18, x2: 436, y2: gy + 18, stroke: bpCol, 'stroke-width': 2.6 }));
        svg.appendChild(svgEl('text', {
          x: 348, y: gy + 12, 'text-anchor': 'middle',
          fill: bpCol, 'font-family': 'ui-monospace, Menlo, Consolas, monospace', 'font-size': '10.5', 'font-weight': '700'
        }, 'B′' + bitIdx + '=' + bpVal + ' → Pin ' + xorPins[i].b7483));
      }

      // IC 7483 Block
      svg.appendChild(svgEl('rect', { x: 436, y: 20, width: 152, height: 214, rx: 8, fill: '#141d29', stroke: '#475569', 'stroke-width': 2 }));
      svg.appendChild(svgEl('text', { x: 512, y: 50, 'text-anchor': 'middle', fill: '#e2e8f0', 'font-family': 'ui-monospace, Menlo, Consolas, monospace', 'font-size': '15', 'font-weight': '800' }, 'IC 7483'));
      svg.appendChild(svgEl('text', { x: 512, y: 72, 'text-anchor': 'middle', fill: '#94a3b8', 'font-family': 'ui-monospace, Menlo, Consolas, monospace', 'font-size': '11' }, 'A = ' + toBin4Str(state.addsub4.A) + ' (' + state.addsub4.A + ')'));
      svg.appendChild(svgEl('text', { x: 512, y: 92, 'text-anchor': 'middle', fill: '#94a3b8', 'font-family': 'ui-monospace, Menlo, Consolas, monospace', 'font-size': '11' }, 'B′ = ' + toBin4Str(r.bMod)));
      svg.appendChild(svgEl('text', { x: 512, y: 112, 'text-anchor': 'middle', fill: mCol, 'font-family': 'ui-monospace, Menlo, Consolas, monospace', 'font-size': '11' }, 'C0 = ' + M));
      svg.appendChild(svgEl('line', { x1: 454, y1: 126, x2: 570, y2: 126, stroke: '#334155', 'stroke-width': 1.2 }));
      svg.appendChild(svgEl('text', { x: 512, y: 150, 'text-anchor': 'middle', fill: r.C4 ? '#4ade80' : '#94a3b8', 'font-family': 'ui-monospace, Menlo, Consolas, monospace', 'font-size': '12.5', 'font-weight': '700' }, 'C4 = ' + r.C4));
      svg.appendChild(svgEl('text', { x: 512, y: 174, 'text-anchor': 'middle', fill: '#e2e8f0', 'font-family': 'ui-monospace, Menlo, Consolas, monospace', 'font-size': '13', 'font-weight': '800' }, 'S = ' + toBin4Str(r.S)));
      svg.appendChild(svgEl('text', { x: 512, y: 204, 'text-anchor': 'middle', fill: '#fbbf24', 'font-family': 'ui-monospace, Menlo, Consolas, monospace', 'font-size': '14', 'font-weight': '800' }, 'Result: ' + r.resultText));

      // Output arrows right of 7483
      var c4Col = r.C4 ? '#22c55e' : '#64748b';
      svg.appendChild(svgEl('line', { x1: 588, y1: 64, x2: 654, y2: 64, stroke: c4Col, 'stroke-width': 2.6 }));
      svg.appendChild(svgEl('text', { x: 622, y: 56, 'text-anchor': 'middle', fill: c4Col, 'font-family': 'ui-monospace, Menlo, Consolas, monospace', 'font-size': '10.5', 'font-weight': '700' }, 'C4(14)=' + r.C4));

      svg.appendChild(svgEl('line', { x1: 588, y1: 140, x2: 654, y2: 140, stroke: r.S ? '#22c55e' : '#64748b', 'stroke-width': 2.6 }));
      svg.appendChild(svgEl('text', { x: 622, y: 132, 'text-anchor': 'middle', fill: '#cbd5e1', 'font-family': 'ui-monospace, Menlo, Consolas, monospace', 'font-size': '10.5', 'font-weight': '700' }, 'S4..S1'));
      svg.appendChild(svgEl('text', { x: 622, y: 156, 'text-anchor': 'middle', fill: '#94a3b8', 'font-family': 'ui-monospace, Menlo, Consolas, monospace', 'font-size': '10' }, toBin4Str(r.S)));

      svgBox.appendChild(svg);
    }

    function refreshAddSub() {
      btnAdd.className = 'seg-btn' + (state.addsub4.M === 0 ? ' is-active' : '');
      btnSub.className = 'seg-btn' + (state.addsub4.M === 1 ? ' is-active-amber' : '');
      bankA.sync(state.addsub4.A);
      bankB.sync(state.addsub4.B);

      var r = computeAddSub4(state.addsub4.A, state.addsub4.B, state.addsub4.M);
      drawAddSubSvg(r);

      xorOutHead.textContent =
        'XOR-Modified B′ Bits (7486 outputs: B ⊕ ' +
        state.addsub4.M +
        ' = ' +
        toBin4Str(r.bMod) +
        '₂)';
      xorLeds.innerHTML = '';
      var bp = toBits4(r.bMod);
      xorLeds.appendChild(makeLedPill('B′4', '7486 P11', bp[0]));
      xorLeds.appendChild(makeLedPill('B′3', '7486 P8', bp[1]));
      xorLeds.appendChild(makeLedPill('B′2', '7486 P6', bp[2]));
      xorLeds.appendChild(makeLedPill('B′1', '7486 P3', bp[3]));

      adderOutHead.textContent = 'IC 7483 Raw Outputs (C4 = ' + r.C4 + ', S = ' + toBin4Str(r.S) + '₂)';
      adderLeds.innerHTML = '';
      adderLeds.appendChild(makeLedPill('C4', 'P14', r.C4));
      adderLeds.appendChild(makeLedPill('S4', 'P15', r.stages[3].s));
      adderLeds.appendChild(makeLedPill('S3', 'P2', r.stages[2].s));
      adderLeds.appendChild(makeLedPill('S2', 'P6', r.stages[1].s));
      adderLeds.appendChild(makeLedPill('S1', 'P9', r.stages[0].s));

      var opStr = state.addsub4.M === 0
        ? state.addsub4.A + ' + ' + state.addsub4.B
        : state.addsub4.A + ' − ' + state.addsub4.B;
      resultBanner.innerHTML =
        '<div><div style="font-size:0.78rem;color:var(--text-muted)">FINAL SIGNED / UNSIGNED RESULT</div>' +
        '<div class="decimal-big">' +
        opStr +
        ' = ' +
        r.resultText +
        '</div></div>' +
        '<div style="text-align:right"><div style="font-size:0.78rem;color:var(--text-muted)">SIGN / CARRY STATUS</div>' +
        '<div style="font-weight:700;color:' +
        (state.addsub4.M === 1 && r.C4 === 0 ? '#fbbf24' : '#4ade80') +
        '">' +
        (state.addsub4.M === 0 ? 'Add Mode (M=0)' : r.C4 === 1 ? 'C4=1 → Positive (+S)' : 'C4=0 → Negative (−2’s Comp)') +
        '</div></div>';

      ruleBox.className = state.addsub4.M === 1 && r.C4 === 0 ? 'callout callout-amber' : 'callout callout-green';
      ruleBox.innerHTML =
        '<div class="callout-title">Step-by-Step Interpretation</div><div>' +
        r.explanation +
        '</div>';
    }

    refreshAddSub();
  }

  function renderAddSub4TruthTableTab(exp) {
    var c1 = document.createElement('div');
    c1.className = 'lab-card';
    c1.innerHTML =
      '<div class="lab-card-header"><h3 class="section-title">XOR Controlled-Inverter Table (7486: B′ = B ⊕ M)</h3><span class="section-tag">Live Sync</span></div>';
    var ttHost = document.createElement('div');
    c1.appendChild(ttHost);
    var b1 = state.addsub4.B & 1;
    Engine.mountTruthTable(ttHost, {
      inputs: [{ id: 'M', label: 'Mode (M)' }, { id: 'B', label: 'Bi' }],
      outputs: [{ id: 'Bp', label: 'B′i = Bi ⊕ M', evalRow: function (r) { return r.M ^ r.B; } }],
      currentInputs: { M: state.addsub4.M, B: b1 },
      hint: 'Highlighted row matches current Mode M and LSB B1.'
    });
    dom.tabPanel.appendChild(c1);

    var c2 = document.createElement('div');
    c2.className = 'lab-card';
    c2.innerHTML =
      '<div class="lab-card-header"><h3 class="section-title">Worked Examples &amp; Test Cases (Click to Load)</h3><span class="section-tag">Includes 9−5 and 5−9</span></div>';

    var cases = [
      { m: 0, a: 9, b: 5 },
      { m: 1, a: 9, b: 5 },
      { m: 1, a: 5, b: 9 },
      { m: 1, a: 7, b: 7 },
      { m: 1, a: 12, b: 4 },
      { m: 1, a: 2, b: 11 }
    ];
    var wrap = document.createElement('div');
    wrap.className = 'tt-wrap';
    var tbl = document.createElement('table');
    tbl.className = 'truth-table';
    tbl.innerHTML =
      '<thead><tr><th>M</th><th>Op</th><th>A</th><th>B</th><th>B′ = B⊕M</th><th>C0</th><th>C4</th><th>S4..S1</th><th>Result</th></tr></thead><tbody></tbody>';
    var tbody = tbl.querySelector('tbody') || tbl.children[1];
    cases.forEach(function (cs) {
      var r = computeAddSub4(cs.a, cs.b, cs.m);
      var tr = document.createElement('tr');
      if (state.addsub4.M === cs.m && state.addsub4.A === cs.a && state.addsub4.B === cs.b) {
        tr.classList.add('is-current-row');
      }
      tr.innerHTML =
        '<td><span class="bit-pill bit-' + cs.m + '">' + cs.m + '</span></td>' +
        '<td>' + (cs.m ? 'SUB' : 'ADD') + '</td>' +
        '<td>' + cs.a + ' (' + toBin4Str(cs.a) + ')</td>' +
        '<td>' + cs.b + ' (' + toBin4Str(cs.b) + ')</td>' +
        '<td>' + toBin4Str(r.bMod) + '</td>' +
        '<td><span class="bit-pill bit-' + cs.m + '">' + cs.m + '</span></td>' +
        '<td><span class="bit-pill bit-' + r.C4 + '">' + r.C4 + '</span></td>' +
        '<td>' + toBin4Str(r.S) + '</td>' +
        '<td><strong>' + r.resultText + '</strong></td>';
      tr.addEventListener('click', function () {
        state.addsub4.M = cs.m;
        state.addsub4.A = cs.a;
        state.addsub4.B = cs.b;
        state.tabId = 'circuit';
        renderTabs(exp);
        renderTabPanel(exp);
      });
      tbody.appendChild(tr);
    });
    wrap.appendChild(tbl);
    c2.appendChild(wrap);
    dom.tabPanel.appendChild(c2);
  }

  /* =========================================================
     EXP 8: 2x1 MUX (7404/7408/7432) & 4x1 MUX (7404, 7411 x2, 7432)
     ========================================================= */
  function renderMuxCircuitTab(exp) {
    var selectorCard = document.createElement('div');
    selectorCard.className = 'lab-card';
    selectorCard.innerHTML =
      '<div class="lab-card-header"><h3 class="section-title">Select Multiplexer Size (Gate-Level)</h3>' +
      '<span class="section-tag">4×1 uses 7404, 7411 × 2 &amp; 7432 · Active Path Highlighted</span></div>';

    var sizeBar = document.createElement('div');
    sizeBar.className = 'selector-bar';
    [
      { id: '2x1', label: '2×1 MUX', code: 'S → I0, I1' },
      { id: '4x1', label: '4×1 MUX', code: 'S1,S0 → U2,U3 (7411) → U4' }
    ].forEach(function (sz) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pill-btn' + (state.mux.size === sz.id ? ' is-active' : '');
      btn.innerHTML = '<span>' + sz.label + '</span><span class="pill-code">' + sz.code + '</span>';
      btn.addEventListener('click', function () {
        state.mux.size = sz.id;
        renderTabPanel(exp);
      });
      sizeBar.appendChild(btn);
    });
    selectorCard.appendChild(sizeBar);
    dom.tabPanel.appendChild(selectorCard);

    renderMuxGateView(exp);
  }

  function renderMuxGateView(exp) {
    var is2x1 = state.mux.size === '2x1';
    var wsCard = document.createElement('div');
    wsCard.className = 'lab-card';
    wsCard.innerHTML =
      '<div class="lab-card-header"><h3 class="section-title">' +
      (is2x1 ? '2×1 MUX (Gate-Level: 7404, 7408, 7432)' : '4×1 MUX (Gate-Level: U1=7404, U2=7411, U3=7411, U4=7432)') +
      '</h3><span class="section-tag">Active Select Path Highlighted</span></div>';

    var pathBanner = document.createElement('div');
    pathBanner.className = 'callout callout-green';
    pathBanner.style.marginBottom = '12px';

    var circuitMount = document.createElement('div');
    var tableWrap = document.createElement('div');

    if (is2x1) {
      var layout = document.createElement('div');
      layout.className = 'circuit-layout';
      layout.appendChild(circuitMount);
      layout.appendChild(tableWrap);
      wsCard.appendChild(pathBanner);
      wsCard.appendChild(layout);
    } else {
      wsCard.appendChild(pathBanner);
      wsCard.appendChild(circuitMount);
      var sub = document.createElement('div');
      sub.style.marginTop = '14px';
      sub.appendChild(tableWrap);
      wsCard.appendChild(sub);
    }
    dom.tabPanel.appendChild(wsCard);

    var spec = is2x1 ? Circuits.buildMux2x1Spec() : Circuits.buildMux4x1Spec();
    var ttInputs = is2x1
      ? [{ id: 'S', label: 'S' }, { id: 'I0', label: 'I0' }, { id: 'I1', label: 'I1' }]
      : [{ id: 'S1', label: 'S1' }, { id: 'S0', label: 'S0' }];

    var ttCtrl = Engine.mountTruthTable(tableWrap, {
      inputs: ttInputs,
      outputs: is2x1
        ? [{ id: 'Y', label: 'Y = S̅I0 + SI1', evalRow: function (r) { return r.S ? r.I1 : r.I0; } }]
        : [{ id: 'Y', label: 'Selected Input', evalRow: function (r) { return state.mux.gateInputs['I' + ((r.S1 << 1) | r.S0)] ? 1 : 0; } }],
      currentInputs: state.mux.gateInputs,
      onSelectRow: function (row) {
        cCtrl.setInputs(row);
      },
      hint: is2x1 ? 'Click any row or toggle S, I0, I1.' : 'Click a row to switch (S1, S0); toggle I0–I3 on the schematic to verify routing.'
    });

    var mux4PinPaths = [
      { term: 'S1̅·S0̅·I0', gate: 'U2 Gate 1 (1,2,13→12)', tPin: 'U2.12', orIn: 'U4.1', orMid: 'U4.3' },
      { term: 'S1̅·S0·I1', gate: 'U2 Gate 2 (3,4,5→6)', tPin: 'U2.6', orIn: 'U4.2', orMid: 'U4.3' },
      { term: 'S1·S0̅·I2', gate: 'U2 Gate 3 (9,10,11→8)', tPin: 'U2.8', orIn: 'U4.4', orMid: 'U4.6' },
      { term: 'S1·S0·I3', gate: 'U3 Gate 1 (1,2,13→12)', tPin: 'U3.12', orIn: 'U4.5', orMid: 'U4.6' }
    ];

    var cCtrl = Engine.mountCircuit(circuitMount, spec, {
      initialInputs: state.mux.gateInputs,
      onChange: function (vals) {
        Object.keys(vals).forEach(function (k) {
          state.mux.gateInputs[k] = vals[k];
        });
        var selIdx = is2x1 ? (vals.S ? 1 : 0) : ((vals.S1 << 1) | vals.S0);
        var selName = 'I' + selIdx;
        var selBit = vals[selName] ? 1 : 0;
        if (is2x1) {
          pathBanner.innerHTML =
            '<div class="callout-title">Active Data Path</div>' +
            '<div class="mono" style="font-size:0.88rem">Select S = ' +
            vals.S +
            ' → Routing <strong>' +
            selName +
            ' (' +
            selBit +
            ')</strong> through enabled AND gate to <strong>Y = ' +
            selBit +
            '</strong></div>';
        } else {
          var pInfo = mux4PinPaths[selIdx];
          pathBanner.innerHTML =
            '<div class="callout-title">Active Data Path — Select (S1, S0) = ' + vals.S1 + vals.S0 + '₂</div>' +
            '<div class="mono" style="font-size:0.88rem">' +
            'Active 7411 Gate: <strong>' + pInfo.gate + '</strong> → <strong>T' + selIdx + ' = ' + pInfo.term + ' = ' + selBit + '</strong> (' + pInfo.tPin + ') → OR (' + pInfo.orIn + ' → ' + pInfo.orMid + ' → U4.8) → <strong>Y = ' + selBit + '</strong>' +
            '</div>';
        }

        if (!is2x1) {
          ttCtrl = Engine.mountTruthTable(tableWrap, {
            inputs: ttInputs,
            outputs: [{ id: 'Y', label: 'Y (= I' + selIdx + ')', evalRow: function (r) { return state.mux.gateInputs['I' + ((r.S1 << 1) | r.S0)] ? 1 : 0; } }],
            currentInputs: state.mux.gateInputs,
            onSelectRow: function (row) { cCtrl.setInputs(row); },
            hint: 'Click a row to switch (S1, S0); toggle I0–I3 on the schematic to verify routing.'
          });
        } else {
          ttCtrl.updateHighlight(state.mux.gateInputs);
        }
      }
    });
  }

  function renderMuxTruthTableTab() {
    var gi = state.mux.gateInputs;
    var active2Idx = gi.S ? 1 : 0;
    var active4Idx = (gi.S1 << 1) | gi.S0;
    var c1 = document.createElement('div');
    c1.className = 'lab-card';
    c1.innerHTML =
      '<div class="lab-card-header"><h3 class="section-title">2×1 &amp; 4×1 MUX Functional Truth Tables</h3><span class="section-tag">4×1 MUX: 7404, 7411 × 2 &amp; 7432</span></div>' +
      '<div class="grid-2">' +
      '<div><h4 style="margin:0 0 8px">2×1 MUX (Y = S̅·I0 + S·I1)</h4>' +
      '<div class="tt-wrap"><table class="truth-table"><thead><tr><th>Select (S)</th><th>Enabled Term</th><th>Output Y</th></tr></thead><tbody>' +
      '<tr class="' + (active2Idx === 0 ? 'is-current-row' : '') + '"><td><span class="bit-pill bit-0">0</span></td><td class="mono">S̅·I0</td><td><strong>I0</strong> (= ' + gi.I0 + ')</td></tr>' +
      '<tr class="' + (active2Idx === 1 ? 'is-current-row' : '') + '"><td><span class="bit-pill bit-1">1</span></td><td class="mono">S·I1</td><td><strong>I1</strong> (= ' + gi.I1 + ')</td></tr>' +
      '</tbody></table></div></div>' +
      '<div><h4 style="margin:0 0 8px">4×1 MUX (U1=7404, U2=7411, U3=7411, U4=7432)</h4>' +
      '<div class="tt-wrap"><table class="truth-table"><thead><tr><th>S1</th><th>S0</th><th>Active 7411 Gate</th><th>Enabled Term</th><th>Output Y (U4.8)</th></tr></thead><tbody>' +
      [
        { s1: 0, s0: 0, g: 'U2 G1 (1,2,13→12)', t: 'T0 (U2.12)=S1̅·S0̅·I0', inp: 'I0' },
        { s1: 0, s0: 1, g: 'U2 G2 (3,4,5→6)', t: 'T1 (U2.6)=S1̅·S0·I1', inp: 'I1' },
        { s1: 1, s0: 0, g: 'U2 G3 (9,10,11→8)', t: 'T2 (U2.8)=S1·S0̅·I2', inp: 'I2' },
        { s1: 1, s0: 1, g: 'U3 G1 (1,2,13→12)', t: 'T3 (U3.12)=S1·S0·I3', inp: 'I3' }
      ].map(function (row, idx) {
        return (
          '<tr class="' + (active4Idx === idx ? 'is-current-row' : '') + '">' +
          '<td><span class="bit-pill bit-' + row.s1 + '">' + row.s1 + '</span></td>' +
          '<td><span class="bit-pill bit-' + row.s0 + '">' + row.s0 + '</span></td>' +
          '<td class="mono">' + row.g + '</td>' +
          '<td class="mono">' + row.t + '</td>' +
          '<td><strong>' + row.inp + '</strong> (= ' + gi[row.inp] + ')</td>' +
          '</tr>'
        );
      }).join('') +
      '</tbody></table></div></div>' +
      '</div>';
    dom.tabPanel.appendChild(c1);
  }

  /* =========================================================
     EXP 9: Decade / Johnson Counter (IC 4017)
     ========================================================= */
  var Q_PINS_4017 = [3, 2, 4, 7, 10, 1, 5, 6, 9, 11];

  function pushCounter4017History(val, tag) {
    var entry = {
      val: val,
      co: val <= 4 ? 1 : 0,
      tag: tag || String(val)
    };
    state.counter4017.history.push(entry);
    if (state.counter4017.history.length > 12) {
      state.counter4017.history.shift();
    }
  }

  function apply4017ControlRules() {
    var c = state.counter4017;
    if (c.reset === 1) {
      c.count = 0;
      return 'RST';
    }
    if (c.clkInhibit === 1) {
      return 'INH';
    }
    return 'COUNT';
  }

  function step4017Clock() {
    var mode = apply4017ControlRules();
    if (mode === 'COUNT') {
      state.counter4017.count = (state.counter4017.count + 1) % 10;
    }
    pushCounter4017History(state.counter4017.count, mode === 'COUNT' ? 'CLK↑' : mode);
  }

  function renderCounterCircuitTab(exp) {
    var svgEl = Engine.svgEl;
    var c = state.counter4017;

    var ctrlCard = document.createElement('div');
    ctrlCard.className = 'lab-card';
    ctrlCard.innerHTML =
      '<div class="lab-card-header"><h3 class="section-title">IC 4017 — Clock, Auto-Run &amp; Control Inputs</h3>' +
      '<span class="section-tag">10 Decoded States (Q0 → Q9 → Q0)</span></div>';

    var bar = document.createElement('div');
    bar.className = 'circuit-controls-bar';

    var leftBtns = document.createElement('div');
    leftBtns.className = 'input-toggle-group';

    var clkBtn = document.createElement('button');
    clkBtn.type = 'button';
    clkBtn.className = 'primary-btn';
    clkBtn.textContent = 'Clock Pulse (Pin 14 ↑)';
    clkBtn.addEventListener('click', function () {
      step4017Clock();
      syncCounterView();
    });

    var autoBtn = document.createElement('button');
    autoBtn.type = 'button';
    autoBtn.className = 'pill-btn';
    autoBtn.addEventListener('click', function () {
      c.autoRun = !c.autoRun;
      configureAutoRun();
      syncCounterView();
    });

    var resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'action-btn';
    resetBtn.textContent = 'Reset (Q0=1)';
    resetBtn.addEventListener('click', function () {
      c.clkInhibit = 0;
      c.reset = 0;
      c.count = 0;
      pushCounter4017History(0, 'RST');
      syncCounterView();
    });

    leftBtns.appendChild(clkBtn);
    leftBtns.appendChild(autoBtn);
    leftBtns.appendChild(resetBtn);

    var speedWrap = document.createElement('label');
    speedWrap.className = 'speed-control';
    var speedLabel = document.createElement('span');
    var speedSlider = document.createElement('input');
    speedSlider.type = 'range';
    speedSlider.min = '200';
    speedSlider.max = '1400';
    speedSlider.step = '100';
    speedSlider.value = String(c.speedMs);
    speedSlider.className = 'speed-slider';
    speedSlider.addEventListener('input', function () {
      c.speedMs = Number(speedSlider.value);
      speedLabel.textContent = 'Speed: ' + c.speedMs + 'ms';
      if (c.autoRun) configureAutoRun();
    });
    speedLabel.textContent = 'Speed: ' + c.speedMs + 'ms';
    speedWrap.appendChild(speedLabel);
    speedWrap.appendChild(speedSlider);

    bar.appendChild(leftBtns);
    bar.appendChild(speedWrap);
    ctrlCard.appendChild(bar);

    var pinRow = document.createElement('div');
    pinRow.className = 'input-toggle-group';
    var ctrlPins = [
      { key: 'clkInhibit', label: 'CLK INHIBIT (P13)' },
      { key: 'reset', label: 'RESET (P15)' }
    ];
    ctrlPins.forEach(function (cp) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'input-switch-btn';
      b.innerHTML = '<span>' + cp.label + '</span><span class="switch-badge">0</span>';
      b.addEventListener('click', function () {
        c[cp.key] = c[cp.key] ? 0 : 1;
        var mode = apply4017ControlRules();
        if (mode !== 'COUNT') pushCounter4017History(c.count, mode);
        syncCounterView();
      });
      cp.btn = b;
      pinRow.appendChild(b);
    });
    ctrlCard.appendChild(pinRow);

    var statusNote = document.createElement('div');
    statusNote.className = 'callout callout-green';
    statusNote.style.marginTop = '12px';
    ctrlCard.appendChild(statusNote);

    var cmosNote = document.createElement('div');
    cmosNote.className = 'callout callout-amber';
    cmosNote.style.marginTop = '10px';
    cmosNote.innerHTML =
      '<div class="callout-title">CMOS Handling Warning</div>' +
      '<div><strong>CMOS chip: never leave pins 13, 14 and 15 floating.</strong> Tie CLK INHIBIT (Pin 13) and RESET (Pin 15) solidly to GND (+5V for reset) and drive CLK (Pin 14) from a defined logic signal.</div>';
    ctrlCard.appendChild(cmosNote);
    dom.tabPanel.appendChild(ctrlCard);

    // Output Card: Big Digit + 10 LEDs (0-9) + CO + Live Timing Diagram
    var dispCard = document.createElement('div');
    dispCard.className = 'lab-card';
    dispCard.innerHTML =
      '<div class="lab-card-header"><h3 class="section-title">Decoded 1-of-10 Outputs (LEDs 0–9) &amp; Carry Out (CO)</h3>' +
      '<span class="section-tag">VDD Pin 16 (+5V) · VSS Pin 8 (GND)</span></div>';

    var hero = document.createElement('div');
    hero.className = 'bcd-counter-hero';
    hero.style.marginBottom = '16px';

    var digitBox = document.createElement('div');
    digitBox.className = 'bcd-digit-display';
    var digitNum = document.createElement('div');
    digitNum.className = 'bcd-digit-num';
    var digitSub = document.createElement('div');
    digitSub.className = 'bcd-digit-sub';
    digitBox.appendChild(digitNum);
    digitBox.appendChild(digitSub);

    var rightCol = document.createElement('div');
    var ledBank = document.createElement('div');
    ledBank.className = 'led-bank';
    ledBank.style.marginBottom = '12px';
    var coBar = document.createElement('div');
    coBar.className = 'decimal-banner';
    rightCol.appendChild(ledBank);
    rightCol.appendChild(coBar);

    hero.appendChild(digitBox);
    hero.appendChild(rightCol);
    dispCard.appendChild(hero);

    var timingTitle = document.createElement('h4');
    timingTitle.style.margin = '0 0 8px';
    timingTitle.textContent = 'Live Timing Diagram — CLK, Q0–Q9 & CO (Last 12 Cycles)';
    dispCard.appendChild(timingTitle);
    var timingWrap = document.createElement('div');
    timingWrap.className = 'timing-svg-wrap';
    dispCard.appendChild(timingWrap);
    dom.tabPanel.appendChild(dispCard);

    // State Table Card
    var stCard = document.createElement('div');
    stCard.className = 'lab-card';
    stCard.innerHTML =
      '<div class="lab-card-header"><h3 class="section-title">IC 4017 State Table (Click Any Row to Jump)</h3><span class="section-tag">Exactly One Output HIGH</span></div>';
    var stateTableHost = document.createElement('div');
    stCard.appendChild(stateTableHost);
    dom.tabPanel.appendChild(stCard);

    var stateTableCtrl = mount4017StateTable(stateTableHost, function (val) {
      c.reset = 0;
      c.clkInhibit = 0;
      c.count = val;
      pushCounter4017History(val, 'JMP');
      syncCounterView();
    });

    function configureAutoRun() {
      if (activeTimers.counterInterval !== null) {
        clearInterval(activeTimers.counterInterval);
        activeTimers.counterInterval = null;
      }
      if (c.autoRun) {
        activeTimers.counterInterval = setInterval(function () {
          step4017Clock();
          syncCounterView();
        }, c.speedMs);
      }
    }

    function drawTimingDiagram() {
      timingWrap.innerHTML = '';
      var hist = c.history;
      var slotW = 38;
      var startX = 82;
      var vbW = startX + Math.max(hist.length, 6) * slotW + 16;
      var stepY = 23;
      var topY = 38;
      var tracks = [{ label: 'CLK (P14)', type: 'clk', color: '#22d3ee' }];
      for (var q = 0; q < 10; q += 1) {
        tracks.push({ label: 'Q' + q + ' (P' + Q_PINS_4017[q] + ')', qIdx: q, color: '#22c55e' });
      }
      tracks.push({ label: 'CO (P12)', type: 'co', color: '#f59e0b' });

      var vbH = topY + (tracks.length - 1) * stepY + 14;
      var svg = svgEl('svg', { viewBox: '0 0 ' + vbW + ' ' + vbH, class: 'timing-svg', role: 'img', 'aria-label': 'IC 4017 live 10-output timing waveforms' });
      svg.appendChild(svgEl('rect', { x: 0, y: 0, width: vbW, height: vbH, rx: 6, fill: '#080c12' }));

      hist.forEach(function (h, idx) {
        var x = startX + idx * slotW;
        svg.appendChild(svgEl('line', { x1: x, y1: 18, x2: x, y2: vbH - 8, stroke: '#1e293b', 'stroke-dasharray': '3 3' }));
        svg.appendChild(svgEl('text', {
          x: x + slotW / 2, y: 14, 'text-anchor': 'middle',
          fill: idx === hist.length - 1 ? '#4ade80' : '#94a3b8',
          'font-family': 'ui-monospace, Menlo, Consolas, monospace', 'font-size': '10', 'font-weight': '700'
        }, 'Q' + h.val));
      });

      tracks.forEach(function (tr, idx) {
        var yBase = topY + idx * stepY;
        var isCurrentQ = tr.qIdx !== undefined && tr.qIdx === c.count;
        svg.appendChild(svgEl('text', {
          x: 8, y: yBase - 2,
          fill: tr.type === 'co' ? '#fbbf24' : (isCurrentQ ? '#4ade80' : '#cbd5e1'),
          'font-family': 'ui-monospace, Menlo, Consolas, monospace',
          'font-size': '10',
          'font-weight': '700'
        }, tr.label));

        var pts = [];
        var hHigh = yBase - 14;
        var hLow = yBase;

        if (tr.type === 'clk') {
          hist.forEach(function (_, hIdx) {
            var x0 = startX + hIdx * slotW;
            var xm = x0 + slotW * 0.45;
            var x1 = x0 + slotW;
            pts.push(x0 + ',' + hLow);
            pts.push(xm + ',' + hLow);
            pts.push(xm + ',' + hHigh);
            pts.push(x1 + ',' + hHigh);
          });
        } else {
          hist.forEach(function (h, hIdx) {
            var x0 = startX + hIdx * slotW;
            var x1 = x0 + slotW;
            var highBit = tr.type === 'co' ? h.co : (h.val === tr.qIdx ? 1 : 0);
            var y = highBit ? hHigh : hLow;
            if (hIdx > 0) {
              var prevBit = tr.type === 'co' ? hist[hIdx - 1].co : (hist[hIdx - 1].val === tr.qIdx ? 1 : 0);
              var prevY = prevBit ? hHigh : hLow;
              if (prevY !== y) pts.push(x0 + ',' + prevY);
            }
            pts.push(x0 + ',' + y);
            pts.push(x1 + ',' + y);
          });
        }

        if (pts.length > 0) {
          svg.appendChild(svgEl('polyline', {
            points: pts.join(' '),
            fill: 'none',
            stroke: tr.color,
            'stroke-width': isCurrentQ ? 2.6 : 1.9,
            'stroke-linejoin': 'round'
          }));
        }
      });

      timingWrap.appendChild(svg);
    }

    function syncCounterView() {
      var mode = apply4017ControlRules();
      var v = c.count;
      var co = v <= 4 ? 1 : 0;

      autoBtn.className = 'pill-btn' + (c.autoRun ? ' is-active' : '');
      autoBtn.textContent = c.autoRun ? 'Auto-Run: ON' : 'Auto-Run: OFF';

      ctrlPins.forEach(function (cp) {
        cp.btn.setAttribute('data-state', String(c[cp.key]));
        cp.btn.querySelector('.switch-badge').textContent = String(c[cp.key]);
      });

      if (mode === 'RST') {
        statusNote.className = 'callout callout-amber';
        statusNote.innerHTML =
          '<div class="callout-title">Asynchronous Reset Active (Pin 15 RESET = 1)</div>' +
          '<div>RESET HIGH forces <strong>Q0 (Pin 3) = 1</strong>, all other outputs Q1–Q9 = 0, and CO (Pin 12) = 1. Set Pin 15 back to 0 (GND) to resume counting.</div>';
      } else if (mode === 'INH') {
        statusNote.className = 'callout callout-amber';
        statusNote.innerHTML =
          '<div class="callout-title">Clock Inhibited (Pin 13 CLK INHIBIT = 1)</div>' +
          '<div>Counter is frozen at <strong>Q' + v + ' (Pin ' + Q_PINS_4017[v] + ')</strong>. Clock pulses on Pin 14 are ignored until Pin 13 returns to 0 (GND).</div>';
      } else {
        statusNote.className = 'callout callout-green';
        statusNote.innerHTML =
          '<div class="callout-title">Counting Mode (Pins 13 &amp; 15 tied to GND)</div>' +
          '<div>Each rising clock edge on Pin 14 steps the single HIGH output Q0 → Q1 → ... → Q9 → Q0. Currently <strong>Q' + v + ' (Pin ' + Q_PINS_4017[v] + ') = 1</strong>.</div>';
      }

      digitNum.textContent = String(v);
      digitSub.textContent = 'Q' + v + ' (Pin ' + Q_PINS_4017[v] + ') · CO=' + co;

      ledBank.innerHTML = '';
      for (var i = 0; i < 10; i += 1) {
        var val = (v === i) ? 1 : 0;
        ledBank.appendChild(makeLedPill(String(i), 'Q' + i + ' · P' + Q_PINS_4017[i], val, val === 1));
      }

      coBar.innerHTML =
        '<div><div style="font-size:0.76rem;color:var(--text-muted)">CARRY OUT · PIN 12 (CO)</div>' +
        '<div style="font-size:0.9rem;font-weight:700;color:var(--text-primary)">' +
        (co ? 'HIGH during Q0–Q4 (First 5 pulses)' : 'LOW during Q5–Q9 (Next 5 pulses)') +
        '</div></div>' +
        '<div class="decimal-big" style="color:' + (co ? 'var(--logic-high-bright)' : '#fbbf24') + '">CO = ' + co + '</div>';

      drawTimingDiagram();
      stateTableCtrl.update(v);
    }

    if (c.autoRun) configureAutoRun();
    syncCounterView();
  }

  function mount4017StateTable(host, onPickVal) {
    host.innerHTML = '';
    var wrap = document.createElement('div');
    wrap.className = 'tt-wrap';
    var tbl = document.createElement('table');
    tbl.className = 'truth-table';
    var qHeaders = [];
    for (var i = 0; i < 10; i += 1) {
      qHeaders.push('<th>Q' + i + '<br><small>P' + Q_PINS_4017[i] + '</small></th>');
    }
    tbl.innerHTML =
      '<thead><tr><th>Count</th>' + qHeaders.join('') + '<th>CO (P12)</th></tr></thead><tbody></tbody>';
    var tbody = tbl.querySelector('tbody') || tbl.children[1];
    var rows = [];

    for (var n = 0; n < 10; n += 1) {
      (function (num) {
        var co = num <= 4 ? 1 : 0;
        var tr = document.createElement('tr');
        var qCells = [];
        for (var j = 0; j < 10; j += 1) {
          var b = j === num ? 1 : 0;
          qCells.push('<td><span class="bit-pill bit-' + b + '">' + b + '</span></td>');
        }
        tr.innerHTML =
          '<td><strong>' + num + '</strong></td>' +
          qCells.join('') +
          '<td><span class="bit-pill bit-' + co + '">' + co + '</span></td>';
        if (onPickVal) {
          tr.addEventListener('click', function () { onPickVal(num); });
        }
        tbody.appendChild(tr);
        rows.push({ val: num, tr: tr });
      })(n);
    }
    wrap.appendChild(tbl);
    host.appendChild(wrap);

    return {
      update: function (curVal) {
        rows.forEach(function (r) {
          r.tr.classList.toggle('is-current-row', r.val === curVal);
        });
      }
    };
  }

  function renderCounterTruthTableTab() {
    var c1 = document.createElement('div');
    c1.className = 'lab-card';
    c1.innerHTML =
      '<div class="lab-card-header"><h3 class="section-title">IC 4017 Decade Output Sequence (Q0–Q9 &amp; CO)</h3><span class="section-tag">Click Row to Set State</span></div>';
    var host1 = document.createElement('div');
    c1.appendChild(host1);
    var stCtrl = mount4017StateTable(host1, function (val) {
      state.counter4017.reset = 0;
      state.counter4017.count = val;
      pushCounter4017History(val, 'JMP');
      stCtrl.update(val);
    });
    stCtrl.update(state.counter4017.count);
    dom.tabPanel.appendChild(c1);

    var c2 = document.createElement('div');
    c2.className = 'lab-card';
    c2.innerHTML =
      '<div class="lab-card-header"><h3 class="section-title">4017 Control Truth Table (CLK, CLK INHIBIT, RESET)</h3><span class="section-tag">Pins 13, 14, 15</span></div>' +
      '<div class="tt-wrap"><table class="truth-table">' +
      '<thead><tr><th>CLK (P14)</th><th>CLK INHIBIT (P13)</th><th>RESET (P15)</th><th>Operation / Outputs</th></tr></thead>' +
      '<tbody>' +
      '<tr><td><strong>↑ (Rising)</strong></td><td><span class="bit-pill bit-0">0</span></td><td><span class="bit-pill bit-0">0</span></td><td><strong>Count Advances</strong> (Q0 → Q1 → ... → Q9 → Q0)</td></tr>' +
      '<tr><td>X</td><td><span class="bit-pill bit-1">1</span></td><td><span class="bit-pill bit-0">0</span></td><td><strong>Counter Frozen</strong> (Holds current Qk HIGH)</td></tr>' +
      '<tr><td>X</td><td>X</td><td><span class="bit-pill bit-1">1</span></td><td><strong>Asynchronous Reset</strong> (Q0 = 1, Q1–Q9 = 0, CO = 1)</td></tr>' +
      '</tbody></table></div>' +
      '<div class="callout callout-amber" style="margin-top:12px"><strong>CMOS chip: never leave pins 13, 14 and 15 floating.</strong></div>';
    dom.tabPanel.appendChild(c2);
  }

  /* =========================================================
     EXP 10: 2x4 Line Decoder (IC 7404 + 2 x IC 7411)
     ========================================================= */
  var DECODER_OUT_PINS = ['U2.12', 'U2.6', 'U2.8', 'U3.12'];

  function evalDecoderOutputs(E, A1, A0) {
    if (!E) return [0, 0, 0, 0];
    var idx = (A1 << 1) | A0;
    return [0, 1, 2, 3].map(function (i) { return i === idx ? 1 : 0; });
  }

  function mountDecoderTruthTable(host, onSelect) {
    host.innerHTML = '';
    var wrap = document.createElement('div');
    wrap.className = 'tt-wrap';
    var tbl = document.createElement('table');
    tbl.className = 'truth-table';
    tbl.innerHTML =
      '<thead><tr><th>E</th><th>A1 (MSB)</th><th>A0 (LSB)</th><th>Y0</th><th>Y1</th><th>Y2</th><th>Y3</th><th>Selected Line</th></tr></thead><tbody></tbody>';
    var tbody = tbl.querySelector('tbody') || tbl.children[1];

    var specRows = [
      { E: 0, A1: undefined, A0: undefined, outs: [0, 0, 0, 0], label: 'Disabled (All 0)' },
      { E: 1, A1: 0, A0: 0, outs: [1, 0, 0, 0], label: 'Y0 = 1 (U2.12)' },
      { E: 1, A1: 0, A0: 1, outs: [0, 1, 0, 0], label: 'Y1 = 1 (U2.6)' },
      { E: 1, A1: 1, A0: 0, outs: [0, 0, 1, 0], label: 'Y2 = 1 (U2.8)' },
      { E: 1, A1: 1, A0: 1, outs: [0, 0, 0, 1], label: 'Y3 = 1 (U3.12)' }
    ];

    var rowRefs = specRows.map(function (sr) {
      var tr = document.createElement('tr');
      tr.innerHTML =
        '<td><span class="bit-pill bit-' + sr.E + '">' + sr.E + '</span></td>' +
        '<td>' + (sr.A1 === undefined ? 'X' : '<span class="bit-pill bit-' + sr.A1 + '">' + sr.A1 + '</span>') + '</td>' +
        '<td>' + (sr.A0 === undefined ? 'X' : '<span class="bit-pill bit-' + sr.A0 + '">' + sr.A0 + '</span>') + '</td>' +
        sr.outs.map(function (o) { return '<td><span class="bit-pill bit-' + o + '">' + o + '</span></td>'; }).join('') +
        '<td><strong>' + sr.label + '</strong></td>';
      if (onSelect) {
        tr.addEventListener('click', function () {
          onSelect({ E: sr.E, A1: sr.A1, A0: sr.A0 });
        });
      }
      tbody.appendChild(tr);
      return { sr: sr, tr: tr };
    });

    wrap.appendChild(tbl);
    host.appendChild(wrap);

    return {
      update: function (cur) {
        rowRefs.forEach(function (ref) {
          var match = cur.E === 0
            ? ref.sr.E === 0
            : (ref.sr.E === 1 && ref.sr.A1 === cur.A1 && ref.sr.A0 === cur.A0);
          ref.tr.classList.toggle('is-current-row', match);
        });
      }
    };
  }

  function renderDecoderCircuitTab() {
    var d = state.decoder10;
    var card = document.createElement('div');
    card.className = 'lab-card';
    card.innerHTML =
      '<div class="lab-card-header"><h3 class="section-title">2×4 Line Decoder (U1=7404, U2=7411, U3=7411)</h3>' +
      '<span class="section-tag">Active-HIGH Enable E &amp; Outputs Y0–Y3</span></div>';

    var selBanner = document.createElement('div');
    selBanner.className = 'callout callout-green';
    selBanner.style.marginBottom = '12px';
    card.appendChild(selBanner);

    var circuitMount = document.createElement('div');
    circuitMount.style.marginBottom = '12px';
    card.appendChild(circuitMount);

    var ledBank = document.createElement('div');
    ledBank.className = 'led-bank';
    ledBank.style.marginBottom = '14px';
    card.appendChild(ledBank);

    var tableWrap = document.createElement('div');
    card.appendChild(tableWrap);

    var noteBox = document.createElement('div');
    noteBox.className = 'callout';
    noteBox.style.marginTop = '14px';
    noteBox.innerHTML =
      '<div class="callout-title" style="color:var(--accent-cyan)">Hardware Mapping (U1=7404, U2=7411, U3=7411)</div>' +
      '<div style="font-size:0.87rem;color:var(--text-secondary)">Y0–Y2 use all three 3-input AND gates of U2 (pins 12, 6, 8) and Y3 uses Gate 1 of U3 (pin 12). Unused gates on U3 are left empty. Each output drives an LED via 330Ω to GND.</div>';
    card.appendChild(noteBox);
    dom.tabPanel.appendChild(card);

    var ttCtrl = mountDecoderTruthTable(tableWrap, function (row) {
      var next = {
        E: row.E,
        A1: row.A1 === undefined ? d.A1 : row.A1,
        A0: row.A0 === undefined ? d.A0 : row.A0
      };
      cCtrl.setInputs(next);
    });

    var cCtrl = Engine.mountCircuit(circuitMount, Circuits.buildDecoder2x4GateSpec(), {
      initialInputs: { E: d.E, A1: d.A1, A0: d.A0 },
      onChange: function (vals) {
        d.E = vals.E;
        d.A1 = vals.A1;
        d.A0 = vals.A0;
        var outs = evalDecoderOutputs(d.E, d.A1, d.A0);
        var selIdx = d.E ? ((d.A1 << 1) | d.A0) : -1;

        if (!d.E) {
          selBanner.className = 'callout callout-amber';
          selBanner.innerHTML =
            '<div class="callout-title">Decoder Disabled (E = 0)</div>' +
            '<div class="mono">E = 0 forces every 3-input AND gate (U2 &amp; U3) LOW — outputs <strong>Y0 = Y1 = Y2 = Y3 = 0</strong>.</div>';
        } else {
          selBanner.className = 'callout callout-green';
          selBanner.innerHTML =
            '<div class="callout-title">Selected Output Line (Active HIGH)</div>' +
            '<div class="mono">E=1, A1=' + d.A1 + ', A0=' + d.A0 + ' (A1A0=' + d.A1 + d.A0 + '₂ = ' + selIdx + ') → <strong>Y' + selIdx + ' (' + DECODER_OUT_PINS[selIdx] + ') = 1</strong>, all other outputs = 0</div>';
        }

        ledBank.innerHTML = '';
        outs.forEach(function (val, idx) {
          ledBank.appendChild(makeLedPill('Y' + idx, DECODER_OUT_PINS[idx], val, idx === selIdx));
        });

        ttCtrl.update(d);
      }
    });
  }

  function renderDecoderTruthTableTab() {
    var d = state.decoder10;
    var ctrlCard = document.createElement('div');
    ctrlCard.className = 'lab-card';
    ctrlCard.innerHTML =
      '<div class="lab-card-header"><h3 class="section-title">2×4 Decoder Truth Table (With Enable E)</h3><span class="section-tag">IC 7404 + 2 × IC 7411</span></div>';

    var ttCtrl;
    var eqCtrl;

    var barEl = document.createElement('div');
    barEl.className = 'circuit-controls-bar';
    var grpEl = document.createElement('div');
    grpEl.className = 'input-toggle-group';

    var btns = {};
    [
      { key: 'E', label: 'Enable E' },
      { key: 'A1', label: 'A1 (MSB)' },
      { key: 'A0', label: 'A0 (LSB)' }
    ].forEach(function (item) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'input-switch-btn';
      b.innerHTML = '<span>' + item.label + '</span><span class="switch-badge">0</span>';
      b.addEventListener('click', function () {
        d[item.key] = d[item.key] ? 0 : 1;
        syncBarToDecoder();
      });
      btns[item.key] = b;
      grpEl.appendChild(b);
    });

    var nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'action-btn';
    nextBtn.textContent = 'Next Input Row';
    nextBtn.addEventListener('click', function () {
      var cur = (d.E << 2) | (d.A1 << 1) | d.A0;
      var nxt = (cur + 1) & 7;
      d.E = (nxt >> 2) & 1;
      d.A1 = (nxt >> 1) & 1;
      d.A0 = nxt & 1;
      syncBarToDecoder();
    });

    barEl.appendChild(grpEl);
    barEl.appendChild(nextBtn);

    function syncBarToDecoder() {
      ['E', 'A1', 'A0'].forEach(function (k) {
        btns[k].setAttribute('data-state', String(d[k]));
        btns[k].querySelector('.switch-badge').textContent = String(d[k]);
      });
      if (ttCtrl) ttCtrl.update(d);
      if (eqCtrl) eqCtrl.updateHighlight({ E: d.E, A1: d.A1, A0: d.A0 });
    }

    ctrlCard.appendChild(barEl);

    var grid = document.createElement('div');
    grid.className = 'grid-2';

    var leftBox = document.createElement('div');
    leftBox.innerHTML = '<h4 style="margin:0 0 8px">Condensed Table (Includes E = 0 Row)</h4>';
    var host1 = document.createElement('div');
    leftBox.appendChild(host1);
    ttCtrl = mountDecoderTruthTable(host1, function (row) {
      d.E = row.E;
      if (row.A1 !== undefined) d.A1 = row.A1;
      if (row.A0 !== undefined) d.A0 = row.A0;
      syncBarToDecoder();
    });

    var rightBox = document.createElement('div');
    rightBox.innerHTML = '<h4 style="margin:0 0 8px">Full 8-Row Truth Table (E, A1, A0)</h4>';
    var host2 = document.createElement('div');
    rightBox.appendChild(host2);
    eqCtrl = Engine.mountTruthTable(host2, {
      inputs: [{ id: 'E', label: 'E' }, { id: 'A1', label: 'A1' }, { id: 'A0', label: 'A0' }],
      outputs: [
        { id: 'Y0', label: 'Y0', evalRow: function (r) { return (r.E && !r.A1 && !r.A0) ? 1 : 0; } },
        { id: 'Y1', label: 'Y1', evalRow: function (r) { return (r.E && !r.A1 && r.A0) ? 1 : 0; } },
        { id: 'Y2', label: 'Y2', evalRow: function (r) { return (r.E && r.A1 && !r.A0) ? 1 : 0; } },
        { id: 'Y3', label: 'Y3', evalRow: function (r) { return (r.E && r.A1 && r.A0) ? 1 : 0; } }
      ],
      currentInputs: { E: d.E, A1: d.A1, A0: d.A0 },
      onSelectRow: function (row) {
        d.E = row.E;
        d.A1 = row.A1;
        d.A0 = row.A0;
        syncBarToDecoder();
      },
      hint: 'Every E = 0 row produces Y0 = Y1 = Y2 = Y3 = 0.'
    });

    grid.appendChild(leftBox);
    grid.appendChild(rightBox);
    ctrlCard.appendChild(grid);
    dom.tabPanel.appendChild(ctrlCard);
    syncBarToDecoder();
  }

  function makeGlobalInputControlBar(inputDefs, onUpdate) {
    var controls = document.createElement('div');
    controls.className = 'circuit-controls-bar';

    var inputGrp = document.createElement('div');
    inputGrp.className = 'input-toggle-group';

    var buttons = {};
    inputDefs.forEach(function (def) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'input-switch-btn';
      btn.setAttribute('data-state', String(state.circuitInputs[def.id] ? 1 : 0));
      btn.innerHTML =
        '<span>Input ' +
        def.label +
        '</span><span class="switch-badge">' +
        (state.circuitInputs[def.id] ? 1 : 0) +
        '</span>';
      btn.addEventListener('click', function () {
        state.circuitInputs[def.id] = state.circuitInputs[def.id] ? 0 : 1;
        syncButtons();
        onUpdate();
      });
      buttons[def.id] = btn;
      inputGrp.appendChild(btn);
    });

    var nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'action-btn';
    nextBtn.textContent = 'Next Input Row';
    nextBtn.addEventListener('click', function () {
      var n = inputDefs.length;
      var cur = 0;
      for (var i = 0; i < n; i += 1) {
        cur = (cur << 1) | (state.circuitInputs[inputDefs[i].id] ? 1 : 0);
      }
      var nxt = (cur + 1) % (1 << n);
      for (var j = 0; j < n; j += 1) {
        state.circuitInputs[inputDefs[j].id] = (nxt >> (n - 1 - j)) & 1;
      }
      syncButtons();
      onUpdate();
    });

    controls.appendChild(inputGrp);
    controls.appendChild(nextBtn);

    function syncButtons() {
      inputDefs.forEach(function (def) {
        var val = state.circuitInputs[def.id] ? 1 : 0;
        buttons[def.id].setAttribute('data-state', String(val));
        buttons[def.id].querySelector('.switch-badge').textContent = String(val);
      });
    }

    return { el: controls, syncButtons: syncButtons };
  }

  function renderBasicTruthTableTab(exp) {
    var topCard = document.createElement('div');
    topCard.className = 'lab-card';
    topCard.innerHTML =
      '<div class="lab-card-header"><h3 class="section-title">Master Truth Table Comparison</h3>' +
      '<span class="section-tag">Synchronized Live Highlights</span></div>';

    var tableControllers = [];
    var barCtrl = makeGlobalInputControlBar([{ id: 'A', label: 'A' }, { id: 'B', label: 'B' }], function () {
      tableControllers.forEach(function (c) { c.updateHighlight(state.circuitInputs); });
    });
    topCard.appendChild(barCtrl.el);

    var masterWrap = document.createElement('div');
    topCard.appendChild(masterWrap);
    dom.tabPanel.appendChild(topCard);

    function applyRow(row) {
      state.circuitInputs.A = row.A;
      if (row.B !== undefined) state.circuitInputs.B = row.B;
      barCtrl.syncButtons();
      tableControllers.forEach(function (c) { c.updateHighlight(state.circuitInputs); });
    }

    tableControllers.push(
      Engine.mountTruthTable(masterWrap, {
        inputs: [{ id: 'A', label: 'A' }, { id: 'B', label: 'B' }],
        outputs: [
          { id: 'AND', label: 'AND (7408)', evalRow: function (r) { return Engine.evaluateGate('AND', r.A, r.B); } },
          { id: 'OR', label: 'OR (7432)', evalRow: function (r) { return Engine.evaluateGate('OR', r.A, r.B); } },
          { id: 'NAND', label: 'NAND (7400)', evalRow: function (r) { return Engine.evaluateGate('NAND', r.A, r.B); } },
          { id: 'NOR', label: 'NOR (7402)', evalRow: function (r) { return Engine.evaluateGate('NOR', r.A, r.B); } },
          { id: 'XOR', label: 'XOR (7486)', evalRow: function (r) { return Engine.evaluateGate('XOR', r.A, r.B); } },
          { id: 'NOT', label: 'NOT A (7404)', evalRow: function (r) { return Engine.evaluateGate('NOT', r.A); } }
        ],
        currentInputs: state.circuitInputs,
        onSelectRow: applyRow,
        hint: 'Toggle A/B above or click any row to highlight matching outputs across all 6 ICs.'
      })
    );

    var gridCard = document.createElement('div');
    gridCard.className = 'lab-card';
    gridCard.innerHTML =
      '<div class="lab-card-header"><h3 class="section-title">Individual Gate Truth Tables</h3><span class="section-tag">Click Any Row</span></div>';
    var grid = document.createElement('div');
    grid.className = 'grid-3';

    exp.gates.forEach(function (g) {
      var miniCard = document.createElement('div');
      miniCard.className = 'theory-gate-card';
      miniCard.innerHTML =
        '<div style="display:flex;align-items:center;justify-content:space-between">' +
        '<div><strong>' + g.gateType + '</strong> <span class="ic-badge">IC ' + g.ic + '</span></div>' +
        '<span class="mono" style="font-size:0.78rem;color:var(--text-secondary)">' + g.expr + '</span></div>';
      var ttHost = document.createElement('div');
      miniCard.appendChild(ttHost);

      var isNot = g.gateType === 'NOT';
      tableControllers.push(
        Engine.mountTruthTable(ttHost, {
          inputs: isNot ? [{ id: 'A', label: 'A' }] : [{ id: 'A', label: 'A' }, { id: 'B', label: 'B' }],
          outputs: [{ id: 'Y', label: 'Y', evalRow: function (r) { return Engine.evaluateGate(g.gateType, r.A, r.B); } }],
          currentInputs: state.circuitInputs,
          hint: false,
          onSelectRow: applyRow
        })
      );
      grid.appendChild(miniCard);
    });

    gridCard.appendChild(grid);
    dom.tabPanel.appendChild(gridCard);
  }

  function renderUniversalTruthTableTab(exp) {
    var topCard = document.createElement('div');
    topCard.className = 'lab-card';
    topCard.innerHTML =
      '<div class="lab-card-header"><h3 class="section-title">Universal Gate Truth Table Verification</h3>' +
      '<span class="section-tag">' + exp.universalGate + '-Only (IC ' + exp.universalIc + ')</span></div>';

    var tableControllers = [];
    var barCtrl = makeGlobalInputControlBar([{ id: 'A', label: 'A' }, { id: 'B', label: 'B' }], function () {
      tableControllers.forEach(function (c) { c.updateHighlight(state.circuitInputs); });
    });
    topCard.appendChild(barCtrl.el);

    var masterWrap = document.createElement('div');
    topCard.appendChild(masterWrap);
    dom.tabPanel.appendChild(topCard);

    function applyRow(row) {
      state.circuitInputs.A = row.A;
      if (row.B !== undefined) state.circuitInputs.B = row.B;
      barCtrl.syncButtons();
      tableControllers.forEach(function (c) { c.updateHighlight(state.circuitInputs); });
    }

    tableControllers.push(
      Engine.mountTruthTable(masterWrap, {
        inputs: [{ id: 'A', label: 'A' }, { id: 'B', label: 'B' }],
        outputs: exp.targets.map(function (t) {
          return {
            id: t.gateType,
            label: t.gateType + ' (' + t.gatesUsed + '×' + exp.universalGate + ')',
            evalRow: function (r) { return Engine.evaluateGate(t.gateType, r.A, r.B); }
          };
        }),
        currentInputs: state.circuitInputs,
        onSelectRow: applyRow
      })
    );

    var gridCard = document.createElement('div');
    gridCard.className = 'lab-card';
    gridCard.innerHTML =
      '<div class="lab-card-header"><h3 class="section-title">Individual ' +
      exp.universalGate +
      ' Realization Tables</h3><span class="section-tag">Click Any Row</span></div>';
    var grid = document.createElement('div');
    grid.className = 'grid-3';

    exp.targets.forEach(function (t) {
      var miniCard = document.createElement('div');
      miniCard.className = 'theory-gate-card';
      miniCard.innerHTML =
        '<div style="display:flex;align-items:center;justify-content:space-between">' +
        '<div><strong>' + t.gateType + '</strong> <span class="ic-badge">' + t.gatesUsed + '×' + exp.universalGate + '</span></div>' +
        '<span class="mono" style="font-size:0.76rem;color:var(--text-secondary)">' + t.stdExpr + '</span></div>';
      var ttHost = document.createElement('div');
      miniCard.appendChild(ttHost);

      var isNot = t.gateType === 'NOT';
      tableControllers.push(
        Engine.mountTruthTable(ttHost, {
          inputs: isNot ? [{ id: 'A', label: 'A' }] : [{ id: 'A', label: 'A' }, { id: 'B', label: 'B' }],
          outputs: [{ id: 'Y', label: 'Y', evalRow: function (r) { return Engine.evaluateGate(t.gateType, r.A, r.B); } }],
          currentInputs: state.circuitInputs,
          hint: false,
          onSelectRow: applyRow
        })
      );
      grid.appendChild(miniCard);
    });

    gridCard.appendChild(grid);
    dom.tabPanel.appendChild(gridCard);
  }

  function renderCombinationalTruthTableTab(exp) {
    var thirdVar = exp.variants[1].inputs[2]; // Cin or Bin
    var inputDefs = [{ id: 'A', label: 'A' }, { id: 'B', label: 'B' }, thirdVar];

    var ctrlCard = document.createElement('div');
    ctrlCard.className = 'lab-card';
    ctrlCard.innerHTML =
      '<div class="lab-card-header"><h3 class="section-title">Interactive Truth Tables &amp; K-Maps</h3>' +
      '<span class="section-tag">Live Sync Across Half &amp; Full Circuits</span></div>';

    var syncTargets = [];
    var barCtrl = makeGlobalInputControlBar(inputDefs, function () {
      syncTargets.forEach(function (t) { t.updateHighlight(state.circuitInputs); });
    });
    ctrlCard.appendChild(barCtrl.el);
    dom.tabPanel.appendChild(ctrlCard);

    function applyInputs(row) {
      Object.keys(row).forEach(function (k) {
        state.circuitInputs[k] = row[k] ? 1 : 0;
      });
      barCtrl.syncButtons();
      syncTargets.forEach(function (t) { t.updateHighlight(state.circuitInputs); });
    }

    exp.variants.forEach(function (variant) {
      var card = document.createElement('div');
      card.className = 'lab-card';
      card.innerHTML =
        '<div class="lab-card-header"><h3 class="section-title">' +
        variant.label +
        '</h3><span class="section-tag">' +
        variant.icSummary +
        '</span></div>';

      var ttHost = document.createElement('div');
      ttHost.style.marginBottom = '16px';
      card.appendChild(ttHost);

      syncTargets.push(
        Engine.mountTruthTable(ttHost, {
          inputs: variant.inputs,
          outputs: variant.outputs,
          currentInputs: state.circuitInputs,
          onSelectRow: applyInputs
        })
      );

      var kmGrid = document.createElement('div');
      kmGrid.className = 'kmap-grid';
      variant.kmaps.forEach(function (km) {
        var host = document.createElement('div');
        syncTargets.push(
          Engine.mountKMap(host, {
            title: km.title,
            vars: km.vars,
            expression: km.expression,
            altExpression: km.altExpression,
            groupingNote: km.groupingNote,
            evalFn: km.evalFn,
            currentInputs: state.circuitInputs,
            onSelectCell: applyInputs
          })
        );
        kmGrid.appendChild(host);
      });
      card.appendChild(kmGrid);
      dom.tabPanel.appendChild(card);
    });
  }

  /* =========================================================
     Tab 5: IC Pinout
     ========================================================= */
  function renderPinoutTab(exp) {
    if (exp.ics.indexOf(state.icCode) === -1) {
      state.icCode = exp.ics[0];
    }

    var selectorCard = document.createElement('div');
    selectorCard.className = 'lab-card';
    selectorCard.innerHTML =
      '<div class="lab-card-header"><h3 class="section-title">Select DIP IC</h3>' +
      '<span class="section-tag">Notch at Top · Pin 1 Top-Left · CCW</span></div>';

    var bar = document.createElement('div');
    bar.className = 'selector-bar';
    exp.ics.forEach(function (code) {
      var ic = Pinout.IC_CATALOG[code];
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pill-btn' + (code === state.icCode ? ' is-active' : '');
      btn.innerHTML = '<span>IC ' + code + '</span><span class="pill-code">' + ic.gateType + '</span>';
      btn.addEventListener('click', function () {
        state.icCode = code;
        renderTabPanel(exp);
      });
      bar.appendChild(btn);
    });
    selectorCard.appendChild(bar);
    dom.tabPanel.appendChild(selectorCard);

    var viewerCard = document.createElement('div');
    viewerCard.className = 'lab-card';
    var activeIc = Pinout.IC_CATALOG[state.icCode] || Pinout.IC_CATALOG[exp.ics[0]];
    var vccObj = activeIc.pins.filter(function (p) { return p.role === 'vcc'; })[0];
    var gndObj = activeIc.pins.filter(function (p) { return p.role === 'gnd'; })[0];
    var vHead = document.createElement('div');
    vHead.className = 'lab-card-header';
    vHead.innerHTML =
      '<h3 class="section-title">' +
      activeIc.fullName +
      '</h3><span class="section-tag">' +
      (activeIc.pinCount || 14) +
      '-Pin DIP · VCC Pin ' +
      (vccObj ? vccObj.pin : '?') +
      ' · GND Pin ' +
      (gndObj ? gndObj.pin : '?') +
      '</span>';
    viewerCard.appendChild(vHead);

    var mountEl = document.createElement('div');
    viewerCard.appendChild(mountEl);
    dom.tabPanel.appendChild(viewerCard);

    Pinout.mountPinoutViewer(mountEl, activeIc.code, { initialPin: 1 });
  }

  /* =========================================================
     Tab 6: Wiring Steps
     ========================================================= */
  function renderWiringTab(exp) {
    var familyMap = exp.wiringByFamily || exp.wiringByMode;
    var keys = Object.keys(familyMap);
    var activeKey = state.wiringKeyByExp[exp.id];
    if (!activeKey || !familyMap[activeKey]) {
      activeKey = keys[0];
      state.wiringKeyByExp[exp.id] = activeKey;
    }

    var familyCard = document.createElement('div');
    familyCard.className = 'lab-card';
    familyCard.innerHTML =
      '<div class="lab-card-header"><h3 class="section-title">Step-by-Step Breadboard Wiring</h3><span class="section-tag">Interactive Checklist</span></div>';

    var bar = document.createElement('div');
    bar.className = 'selector-bar';
    keys.forEach(function (famKey) {
      var fam = familyMap[famKey];
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pill-btn' + (famKey === activeKey ? ' is-active' : '');
      btn.textContent = fam.label;
      btn.addEventListener('click', function () {
        state.wiringKeyByExp[exp.id] = famKey;
        renderTabPanel(exp);
      });
      bar.appendChild(btn);
    });
    familyCard.appendChild(bar);

    var activeFam = familyMap[activeKey];
    var subNote = document.createElement('p');
    subNote.className = 'mono';
    subNote.style.margin = '12px 0 14px';
    subNote.style.fontSize = '0.82rem';
    subNote.style.color = 'var(--text-secondary)';
    subNote.textContent = 'Applies to: ' + activeFam.ics;
    familyCard.appendChild(subNote);

    var list = document.createElement('ul');
    list.className = 'step-list';
    activeFam.steps.forEach(function (step, idx) {
      var key = exp.id + ':' + activeKey + ':' + idx;
      var isDone = Boolean(state.checkedSteps[key]);

      var li = document.createElement('li');
      var label = document.createElement('label');
      label.className = 'step-item' + (isDone ? ' is-checked' : '');

      var cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.className = 'step-checkbox';
      cb.checked = isDone;
      cb.addEventListener('change', function () {
        state.checkedSteps[key] = cb.checked;
        label.classList.toggle('is-checked', cb.checked);
      });

      var body = document.createElement('div');
      body.innerHTML =
        '<div class="step-num">STEP ' +
        (idx + 1) +
        '</div>' +
        '<div style="font-weight:700;margin-bottom:2px">' +
        step.title +
        '</div>' +
        '<div style="font-size:0.88rem;color:var(--text-secondary)">' +
        step.detail +
        '</div>';

      label.appendChild(cb);
      label.appendChild(body);
      li.appendChild(label);
      list.appendChild(li);
    });
    familyCard.appendChild(list);
    dom.tabPanel.appendChild(familyCard);

    var powerSummaryLines = (exp.ics || []).map(function (code) {
      var icInfo = Pinout.IC_CATALOG[code];
      if (!icInfo) return '';
      var vPin = icInfo.pins.filter(function (p) { return p.role === 'vcc'; })[0];
      var gPin = icInfo.pins.filter(function (p) { return p.role === 'gnd'; })[0];
      return (
        'IC ' +
        code +
        ' (' +
        icInfo.pinCount +
        '-pin): ' +
        (vPin ? vPin.name : 'VCC') +
        ' = Pin ' +
        (vPin ? vPin.pin : '?') +
        ' (+5V), ' +
        (gPin ? gPin.name : 'GND') +
        ' = Pin ' +
        (gPin ? gPin.pin : '?')
      );
    }).filter(Boolean).join('<br>');

    var extraCheck1 = exp.id === 9
      ? '<li>Are CLK INHIBIT (Pin 13) and RESET (Pin 15) tied firmly (CMOS chip: never leave pins 13, 14 and 15 floating)?</li>'
      : exp.id === 10
        ? '<li>Is active-HIGH Enable E set to 1 (+5V) when testing decoded outputs Y0–Y3?</li>'
        : '<li>Are active-low Enable / Strobe / Reset pins tied to GND when expected?</li>';
    var extraCheck2 = exp.id === 10
      ? '<li>Are unused gates on U3 (7411) left empty/unwired while U1/U2 inputs stay driven?</li>'
      : '<li>Are unused inputs tied properly (never left floating in TTL)?</li>';

    var bbCard = document.createElement('div');
    bbCard.className = 'lab-card';
    bbCard.innerHTML =
      '<div class="lab-card-header"><h3 class="section-title">Breadboard Power &amp; Troubleshooting</h3><span class="section-tag">Verify Pin Numbers First</span></div>' +
      '<div class="grid-2">' +
      '<div class="callout">' +
      '<div class="callout-title" style="color:var(--logic-high-bright)">Power Pins for This Experiment’s ICs</div>' +
      '<p style="margin:6px 0 8px;font-size:0.86rem;color:var(--text-secondary)">Straddle every IC across the central breadboard trench. Always connect power before signals:</p>' +
      '<div class="mono" style="font-size:0.8rem;line-height:1.65;color:var(--text-primary)">' +
      powerSummaryLines +
      '</div></div>' +
      '<div class="callout callout-amber">' +
      '<div class="callout-title">Output Stuck? Check These 4 Things</div>' +
      '<ul style="margin:6px 0 0;padding-left:18px;font-size:0.85rem;color:var(--text-secondary);display:flex;flex-direction:column;gap:4px;">' +
      '<li>Did you wire BOTH VCC/VDD (+5V) and GND/VSS (0V) to the exact pins above?</li>' +
      '<li>Is the notch facing the same direction on all ICs on the board?</li>' +
      extraCheck1 +
      extraCheck2 +
      '</ul></div></div>';
    dom.tabPanel.appendChild(bbCard);
  }

  /* =========================================================
     Tab 7: Viva Q&A
     ========================================================= */
  function renderVivaTab(exp) {
    var card = document.createElement('div');
    card.className = 'lab-card';

    var header = document.createElement('div');
    header.className = 'lab-card-header';
    header.innerHTML =
      '<h3 class="section-title">Viva Voce Q&amp;A (' + exp.viva.length + ' Questions)</h3>';

    var controls = document.createElement('div');
    controls.style.display = 'flex';
    controls.style.gap = '8px';

    var expandBtn = document.createElement('button');
    expandBtn.type = 'button';
    expandBtn.className = 'action-btn';
    expandBtn.textContent = 'Show All';
    expandBtn.addEventListener('click', function () {
      exp.viva.forEach(function (_, idx) {
        state.openViva[exp.id + ':' + idx] = true;
      });
      renderTabPanel(exp);
    });

    var collapseBtn = document.createElement('button');
    collapseBtn.type = 'button';
    collapseBtn.className = 'action-btn';
    collapseBtn.textContent = 'Hide All';
    collapseBtn.addEventListener('click', function () {
      exp.viva.forEach(function (_, idx) {
        delete state.openViva[exp.id + ':' + idx];
      });
      renderTabPanel(exp);
    });

    controls.appendChild(expandBtn);
    controls.appendChild(collapseBtn);
    header.appendChild(controls);
    card.appendChild(header);

    var list = document.createElement('div');
    list.className = 'viva-list';
    exp.viva.forEach(function (item, idx) {
      var vKey = exp.id + ':' + idx;
      var isOpen = Boolean(state.openViva[vKey]);
      var vCard = document.createElement('div');
      vCard.className = 'viva-card';

      var qBtn = document.createElement('button');
      qBtn.type = 'button';
      qBtn.className = 'viva-question-btn';
      qBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      qBtn.innerHTML =
        '<span><span class="mono" style="color:var(--logic-high-bright);margin-right:8px">Q' +
        (idx + 1) +
        '.</span>' +
        item.q +
        '</span>' +
        '<span class="viva-chevron">' +
        (isOpen ? '− HIDE' : '+ ANSWER') +
        '</span>';

      var ans = document.createElement('div');
      ans.className = 'viva-answer';
      ans.hidden = !isOpen;
      ans.textContent = item.a;

      qBtn.addEventListener('click', function () {
        var next = !state.openViva[vKey];
        state.openViva[vKey] = next;
        ans.hidden = !next;
        qBtn.setAttribute('aria-expanded', next ? 'true' : 'false');
        qBtn.querySelector('.viva-chevron').textContent = next ? '− HIDE' : '+ ANSWER';
      });

      vCard.appendChild(qBtn);
      vCard.appendChild(ans);
      list.appendChild(vCard);
    });

    card.appendChild(list);
    dom.tabPanel.appendChild(card);
  }

  /* =========================================================
     Tab 5b: IC Map (Inter-IC Breadboard Wiring & Netlist)
     ========================================================= */
  function renderICMapTab(exp) {
    var variants = ICMapSpecs.getICMapVariants(exp.id, state, {
      compute7483: compute7483,
      computeAddSub4: computeAddSub4,
      step4017Clock: step4017Clock,
      evalDecoderOutputs: evalDecoderOutputs
    });
    if (!variants || variants.length === 0) return;

    var activeKey = state.icMapKeyByExp[exp.id];
    var activeVariant = variants[0];
    if (activeKey) {
      for (var i = 0; i < variants.length; i += 1) {
        if (variants[i].key === activeKey) {
          activeVariant = variants[i];
          break;
        }
      }
    } else {
      state.icMapKeyByExp[exp.id] = activeVariant.key;
    }

    if (variants.length > 1) {
      var selCard = document.createElement('div');
      selCard.className = 'lab-card';
      selCard.innerHTML =
        '<div class="lab-card-header"><h3 class="section-title">Select Breadboard Circuit / IC</h3>' +
        '<span class="section-tag">Complete DIP Pin-to-Pin Wiring</span></div>';

      var bar = document.createElement('div');
      bar.className = 'selector-bar';
      variants.forEach(function (v) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pill-btn' + (v.key === activeVariant.key ? ' is-active' : '');
        btn.textContent = v.label;
        btn.addEventListener('click', function () {
          state.icMapKeyByExp[exp.id] = v.key;
          renderTabPanel(exp);
        });
        bar.appendChild(btn);
      });
      selCard.appendChild(bar);
      dom.tabPanel.appendChild(selCard);
    }

    var mapCard = document.createElement('div');
    mapCard.className = 'lab-card';
    var chipSummary = activeVariant.chips
      .map(function (c) { return c.ref + '=' + c.ic; })
      .join(' · ');
    mapCard.innerHTML =
      '<div class="lab-card-header"><h3 class="section-title">' +
      activeVariant.title +
      '</h3><span class="section-tag">' +
      chipSummary +
      '</span></div>';

    var mountEl = document.createElement('div');
    mapCard.appendChild(mountEl);
    dom.tabPanel.appendChild(mapCard);

    ICMap.mountICMap(mountEl, activeVariant, {
      initialLive: state.icMapLive,
      checkedMap: state.icMapChecked,
      onLiveToggle: function (nextLive) {
        state.icMapLive = nextLive;
      },
      onToggleInput: function (swId) {
        if (typeof activeVariant.onToggleInput === 'function') {
          activeVariant.onToggleInput(swId);
        }
      }
    });
  }

  function renderTabPanel(exp) {
    clearActiveTimers();
    dom.tabPanel.innerHTML = '';
    if (!exp.ready) {
      renderPendingPanel(exp);
      return;
    }

    if (state.tabId === 'aim') renderAimTab(exp);
    else if (state.tabId === 'theory') renderTheoryTab(exp);
    else if (state.tabId === 'circuit') renderCircuitTab(exp);
    else if (state.tabId === 'truth-table') renderTruthTableTab(exp);
    else if (state.tabId === 'pinout') renderPinoutTab(exp);
    else if (state.tabId === 'ic-map') renderICMapTab(exp);
    else if (state.tabId === 'wiring') renderWiringTab(exp);
    else if (state.tabId === 'viva') renderVivaTab(exp);
  }

  function renderAll() {
    var exp = getExperiment(state.expId);
    renderSidebar();
    renderHeader(exp);
    renderTabs(exp);
    renderTabPanel(exp);
  }

  function init() {
    dom.sidebar = document.getElementById('sidebar');
    dom.sidebarToggle = document.getElementById('sidebar-toggle');
    dom.sidebarClose = document.getElementById('sidebar-close');
    dom.backdrop = document.getElementById('sidebar-backdrop');
    dom.mobileExpBadge = document.getElementById('mobile-exp-badge');
    dom.expList = document.getElementById('exp-list');
    dom.expHeader = document.getElementById('exp-header');
    dom.tabsBar = document.getElementById('tabs-bar');
    dom.tabPanel = document.getElementById('tab-panel');

    dom.sidebarToggle.addEventListener('click', openSidebar);
    dom.sidebarClose.addEventListener('click', closeSidebar);
    dom.backdrop.addEventListener('click', closeSidebar);
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && dom.sidebar.classList.contains('is-open')) {
        closeSidebar();
      }
    });

    renderAll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
