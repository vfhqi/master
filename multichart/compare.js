/* compare.js v1.0: the Master Dashboard's Multi-stock Dashboard (10-Nov-2026, Ricardinho, Systems Architect; project SA - Master Dashboard).
   Richard, 10-Nov-2026: two stocks per screen, price and moving averages on the left, volume on the right, adapted from the six-panel view;
   a frozen header of short dropdowns; every stock in the chosen population listed on the right; full width, no scrolling.
   His answers: choices in different dropdowns narrow each other ("Q5 = B"); default order closest to target moving average ("Q6 = B").
   His changes to mock-up 1 (13:00): columns of equal width; the volume window follows the price chart at 1W, 1M and 3M, and keeps the
   volume default for longer zooms; no explanatory footer; a coloured callout on any stock where a capital deployment or an exit is in play.
   Data: populations.json (master-dashboard/scripts/build_multichart.py, nightly); each stock's Per-stock Dashboard file (the PMS site:
   ratings/pms/data/latest/ for a stock we hold, pms-universe/ for any other); the Master Dashboard's chart files (master/charts/).
   Drawing: the six-panel view's own code (chart-renderer-dashboard.js drawMasterChart; compare-vol.js, generated from onescreen.js drawVol). */
(function () {
  'use strict';
  var BASE = window.MC_BASE || '/';
  var HELD_URL = BASE + 'ratings/pms/data/latest/', UNI_URL = BASE + 'pms-universe/';
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  var dmy = function (s) { if (!s) return ''; var d = new Date(s + 'T00:00:00Z'); return d.getUTCDate() + '-' + MON[d.getUTCMonth()]; };
  /* MC-ANDOR-IPAD-v2: a percentage to one decimal place, negatives in brackets (Richard's rule): +0.5%, (2.1)% */
  var sp1 = function (d) { var a = Math.abs(d * 100).toFixed(1); return a === '0.0' ? '0.0%' : d > 0 ? '+' + a + '%' : '(' + a + ')%'; };   /* rounds exactly as the page did before (toFixed on the size), so only the sign's form changes */
  var fileOf = function (t) { return t.replace(/[.\/]/g, '_') + '.json'; };
  var P, S, META, DD = {}, DES = {}, LBL = {}, GK;

  /* ---------- 1W on the price chart: the shared renderer knows 1M to 5Y, so the slice for 1W (the last five sessions) is added here ---------- */
  var _slice = window.getChartSlice;
  if (typeof _slice === 'function') window.getChartSlice = function (chart, zoom) { return zoom === '1W' ? chart.slice(Math.max(0, chart.length - 5)) : _slice(chart, zoom); };

  /* ---------- settings kept in this browser ---------- */
  var KEY = 'mcSettings', st = { rel: true, grp: '', sort: 'tma', vol: 'L3M', zoom: '12M', scale: 'lin', band: 'off', bandSide: 'below', mas: null, sel: {}, mode: 'and' };   /* mode: AND or OR across the lists chosen (MC-ANDOR-IPAD-2026-11-26) */
  try { var o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o) for (var k in st) if (o[k] != null) st[k] = o[k]; } catch (e) { /* not kept */ }
  function save() { try { st.zoom = chartZoom; st.scale = chartScaleMode; if (typeof chartBand !== 'undefined') st.band = chartBand; if (typeof chartBandSide !== 'undefined') st.bandSide = chartBandSide; if (typeof chartBandOn !== 'undefined') st.bandOn = chartBandOn; st.mas = {}; ['ma5','ma10','ma20','ma50','ma100','ma150','ma200'].forEach(function (k) { st.mas[k] = !!chartVis[k]; }); localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* not kept */ } }
  /* MC-BANDS-2026-12-11 (Richard, 11-Dec-2026: "In the multi stock dashboard, change the toggles related to the bands around the MAs and the sell criteria in the same
     way as the per stock dashboard. Also, remove the relative price option. ALso, the volume L1M and L3M option can be removed"): one Band group, Off, Retest band or
     Sell Criteria (the band under the three Sell Criteria levels), drawn above and below each moving average; the three Sell Criteria line buttons; no relative price
     band; the volume window follows the price chart at 1W, 1M and 3M and is the last 3 months for longer zooms */
  if (typeof chartBandOn !== 'undefined' && (st.bandOn === 'sc' || st.bandOn === 'ma')) chartBandOn = st.bandOn;
  if (st.band !== 'off' && st.band !== 'retest') st.band = 'retest';
  chartZoom = st.zoom; chartScaleMode = st.scale; if (typeof chartBand !== 'undefined') chartBand = st.band || 'off';   /* MD-MA-BAND-2026-11-23 */ if (typeof chartBandSide !== 'undefined') chartBandSide = 'both';   /* MC-BANDS-2026-12-11: as the Per-stock Dashboard, the Retest band above and below each MA (was a Below only / Above and below choice) */
  ['obv', 'vol', 'vol20', 'vol50'].forEach(function (k) { chartVis[k] = false; });
  if (st.mas) for (var mk in st.mas) chartVis[mk] = !!st.mas[mk];
  /* the volume window: the price chart's at 1W, 1M and 3M; for longer zooms the volume default (L3M unless changed) */
  var FOLLOW = { '1W': 'L1W', '1M': 'L1M', '3M': 'L3M' };
  function volWin() { return FOLLOW[chartZoom] || 'L3M'; }   /* MC-BANDS-2026-12-11: the L1M / L3M choice removed; the last 3 months for 6M and longer */

  /* ---------- the designations: the Master Dashboard Overview's own list of 18 (build_dashboard.py, the registry with ratingPath and tabId) ---------- */
  /* MC-QC-2026-12-01: labels are the Master Dashboard's own page names (Richard 17 and 18-Nov: no Basing/Uptrend/Topping/Decline words; S2 Pullback, S2 Base) */
  var REG = [
    ['Stages', [['stage_1', 'Stage 1'], ['stage_2', 'Stage 2'], ['stage_3', 'Stage 3'], ['stage_4', 'Stage 4']]],
    ['Early-stage pre-test indicators', [['pulling_back', 'S2 Pullback'], ['basing', 'S2 Base'], ['collapsing', 'Collapsing']]],
    ['Late-stage capital qualification setups and tests', [['probing_bet_s1', 'S1 Speculative Bet'], ['probing_bet_s2', 'S2 Probing Bet'], ['healthy_retest', 'Retest'], ['vcp_deploy_s2', 'S2 VCP deploy'], ['speculative_bet_s3', 'S3 Speculative Bet'], ['speculative_bet_s4', 'S4 Speculative Bet']]],
    ['Bullish post-setup/tests technical behaviour', [['breakout', 'Breakout'], ['advancing', 'Advancing']]],
    ['Negative breaking through key MAs', [['breakdown_50D', 'Breaking through 50D MA'], ['breakdown_150D', 'Breaking through 150D MA'], ['breakdown_200D', 'Breaking through 200D MA']]]];
  REG.forEach(function (g) { g[1].forEach(function (x) { LBL[x[0]] = x[1]; }); });
  var GRADE = ['None', 'Possible', 'Plausible', 'Probable', 'Qualified'];

  /* ---------- the callouts (Richard, 10-Nov 13:00: "a visual coloured callout for any stock that is potentially triggering a
     "capital deployment" or "exit" being plausible (even if the page selected is not for one of those two drop downs)").
     Capital deployment: one of the four capital qualification tests a stock can be bought on (not the Stage 3 or Stage 4 Speculative bet) graded Probable or Qualified.
     (Plausible is left out: 651 of 1,358 stocks hold a Plausible or better on one of the six, so a callout there would mark half of every list.)
     Exit (live stocks only): the PMS book's own reading of what the rules do today; a SELL of any kind red, a stop-loss release window
     or a tranche within 5% of its nearer exit line amber. ---------- */
  /* Re-check 10-Nov 14:25: the Stage 3 and Stage 4 Speculative bet tests are left out of the green callout. POSITION-ENTRY-AND-EXIT-RULES section 1:
     "no Late Innings Speculative Bets (named, never bought)". Counting them made 121 of 183 green callouts, and one live stock (Helios Towers) green
     from a Stage 3 test alone. Both tests stay in the designation dropdown. */
  var CAP = REG[2][1].filter(function (x) { return !/^speculative_bet_s[34]$/.test(x[0]); });
  var capCache = {};
  function capOf(t) {
    if (capCache[t] !== undefined) return capCache[t];
    var hits = [];
    CAP.forEach(function (x) { var d = DES[x[0]], r = d && d.now[t]; if (r >= 3) hits.push({ r: r, lab: x[1] }); });
    hits.sort(function (a, b) { return b.r - a.r; });
    return (capCache[t] = hits.length ? hits : null);
  }
  function exitOf(t) { var e = S[t] && S[t].exit; return e && e.lvl ? e : null; }
  function mark(t) { var e = exitOf(t), c = capOf(t); return e ? e.lvl : c ? 'cap' : ''; }
  function calloutHTML(t) {
    var h = '', c = capOf(t), e = exitOf(t);
    if (e) h += '<span class="co ' + e.lvl + '" title="' + esc(e.full + (e.near ? '. Nearest exit line: ' + e.near[0].toFixed(1) + '% below the price (' + e.near[1] + ')' : '')) + '">' + (e.lvl === 'sell' ? 'Exit: ' : 'Exit watch: ') + esc(e.short) + '</span>';
    if (c) h += '<span class="co cap g' + c[0].r + '" title="' + esc(c.map(function (x) { return x.lab + ': ' + GRADE[x.r]; }).join('; ') + ' (the Master Dashboard\'s capital qualification tests that can lead to a purchase)') + '">Capital deployment: ' + esc(c[0].lab) + ', ' + GRADE[c[0].r] + (c.length > 1 ? ' +' + (c.length - 1) : '') + '</span>';
    return h;
  }

  /* ---------- the dropdowns ---------- */
  var ORDER = ['system', 'tsteps', 'iclass', 'live', 'watch', 'interest', 'priority', 'bespoke', 'range', 'pullback_retest', 'exit', 'events', 'ig'];   /* 'pullback_retest': S2 Pullback and Retest (Richard, 12-Nov-2026, D-MD-PBRT-1: in populations.json since then, shown from 26-Nov-2026) */   /* 'bespoke': Bespoke Lists (Richard, 23-Nov-2026, SA - Master Dashboard part 19) */   /* 'priority': Capital Deployment Priority (Richard, 19-Nov-2026, Message 135) */
  /* MD-MC-SYSTEM-2026-12-07: the Investment System's three groups first (Richard 7-Dec 05:28: "not updated to reflect the new lists"); short names in the bar, full name on hover */
  var SHORT = { system: 'System Lists', tsteps: 'Trade Setups by step', iclass: 'Investment Classification' };
  function selectHTML(g) {
    return '<select class="f" data-g="' + g.id + '" title="' + esc(g.label) + '"><option value="">' + esc(SHORT[g.id] || g.label) + '</option>' +
      g.options.map(function (o) { return '<option value="' + o.id + '" title="' + esc(o.label) + '">' + esc(g.id === 'system' ? o.label.replace('Primary List and Secondary/Backup List combined', 'Primary + Secondary/Backup') : o.label) + ' (' + o.tickers.length + ')</option>'; }).join('') + '</select>';
  }
  function desHTML() {
    var h = '<select class="f" id="f-des" title="Master Dashboard designation"><option value="">Master Dashboard designation</option>';
    REG.forEach(function (g) { h += '<optgroup label="' + esc(g[0]) + '">' + g[1].filter(function (x) { return DES[x[0]]; }).map(function (x) { return '<option value="' + x[0] + '">' + esc(x[1]) + '</option>'; }).join('') + '</optgroup>'; });
    return h + '</select><select class="f g" id="f-grade" title="Grade"><option value="3">Probable</option><option value="2">Plausible</option><option value="1">Possible</option><option value="4">Qualified</option><option value="2+">Plausible or better</option><option value="1+">Possible or better</option></select>' +
      '<label class="nw" title="Only stocks whose grade rose into this grade in the last 5 trading days (since ' + dmy(META.ago5) + ')"><input type="checkbox" id="f-new"> risen in last 5 days</label>';
  }
  function grpHTML() {
    return '<select class="f" id="f-gk" title="Groupings"><option value="">Groupings</option>' + Object.keys(GK).map(function (k) { return '<option value="' + k + '">' + k + ' (' + GK[k].length + ')</option>'; }).join('') + '</select>' +
      '<select class="f" id="f-gv" title="Choose one" disabled><option value="">choose one</option></select>';
  }
  function fillGroupValues() {
    var k = $('f-gk').value, sel = $('f-gv');
    if (!k) { sel.innerHTML = '<option value="">choose one</option>'; sel.disabled = true; return; }
    sel.disabled = false;
    var items = GK[k];
    if (k === 'Cohort') {   /* 486 Cohorts: listed under their Sector so the list can be scanned */
      var by = {}; items.forEach(function (o) { var p = o.label.split('|'); (by[p[0]] = by[p[0]] || []).push(o); });
      sel.innerHTML = '<option value="">choose a Cohort</option>' + Object.keys(by).sort().map(function (sec) { return '<optgroup label="' + esc(sec) + '">' + by[sec].map(function (o) { return '<option value="' + esc(o.id) + '">' + esc(o.label.split('|')[1]) + ' (' + o.tickers.length + ')</option>'; }).join('') + '</optgroup>'; }).join('');
    } else sel.innerHTML = '<option value="">choose ' + (k === 'Industry' ? 'an' : 'a') + ' ' + k + '</option>' + items.map(function (o) { return '<option value="' + esc(o.id) + '">' + esc(o.label) + ' (' + o.tickers.length + ')</option>'; }).join('');
  }

  /* ---------- the population: every choice made narrows it ---------- */
  /* LIST-LINK-2026-11-14 (SA - Master Dashboard, D-MD-TM-68): a list of stocks given in the address
     (?list=TICKER,TICKER,...&title=...) opens the page on exactly those stocks, so a report section or an Investment
     Classification tab can hand its stocks over in one click. The dropdowns still narrow it; Clear removes it. */
  var LINK = (function () { try { var q = new URLSearchParams(location.search), l = q.get('list'); if (!l) return null;
    var ts = l.split(',').map(function (x) { return x.trim(); }).filter(Boolean); return ts.length ? { tickers: ts, title: q.get('title') || 'the link' } : null; } catch (e) { return null; } })();
  /* MC-ANDOR-IPAD-2026-11-26 (Richard, 26-Nov-2026: "an AND / OR toggle, such that if I select ... RB IL A and HIGH PRIORITY, with AND it
     shows only stocks on both lists, and OR shows stocks on either list"). The lists are the list drop-downs and the Master Dashboard designation.
     AND: a stock must be on every list chosen (as before). OR: on any list chosen. A Grouping (Cohort, Sector or Industry) and a list opened
     from a link narrow the result under both. Under OR each stock's line in the right-hand list names, on hover, the chosen lists it is on. */
  var MEMB = {};
  function population() {
    var lists = [], narrow = [];
    if (LINK) { var known = LINK.tickers.filter(function (t) { return S[t]; });
      narrow.push({ ts: known, note: '<b>From the link:</b> ' + esc(LINK.title) + ' <span class="mut">(' + known.length + ' of ' + LINK.tickers.length + ' stocks' + (known.length < LINK.tickers.length ? '; the others are not in the populations file' : '') + ')</span>' }); }
    document.querySelectorAll('select.f[data-g]').forEach(function (s) {
      if (!s.value) return; var o = DD[s.dataset.g].options.filter(function (x) { return x.id === s.value; })[0]; if (!o) return;
      lists.push({ ts: o.tickers, name: DD[s.dataset.g].label + ': ' + o.label, note: '<b>' + esc(DD[s.dataset.g].label) + ':</b> ' + esc(o.label) + (o.note ? ' <span class="mut">(' + esc(o.note) + ')</span>' : '') });
    });
    var di = $('f-des').value;
    if (di && DES[di]) {
      var d = DES[di], g = $('f-grade').value, lo = parseInt(g, 10), plus = /\+$/.test(g), nw = $('f-new').checked;
      var ok = function (r) { return r != null && (plus ? r >= lo : r === lo); };   /* a stock absent from 'now' holds no grade (None) */
      var gtxt = $('f-grade').selectedOptions[0].textContent;
      lists.push({ ts: Object.keys(d.now).filter(function (t) { return ok(d.now[t]) && (!nw || !ok(d.ago5[t] || 0)); }), name: LBL[di] + ': ' + gtxt,
        note: '<b>' + esc(LBL[di]) + ':</b> ' + esc(gtxt) + (nw ? ', risen into it since ' + dmy(META.ago5) : '') });
    }
    var gv = $('f-gv').value;
    if (gv) { var gk = $('f-gk').value, go = GK[gk].filter(function (x) { return x.id === gv; })[0]; if (go) narrow.push({ ts: go.tickers, note: '<b>' + gk + ':</b> ' + esc(go.label.replace('|', ': ')) }); }
    var or = st.mode === 'or', pop = null, inter = function (ts) { var set = {}; ts.forEach(function (t) { set[t] = 1; }); pop = pop === null ? ts.slice() : pop.filter(function (t) { return set[t]; }); };
    MEMB = {};
    if (or && lists.length) { var seen = {}; pop = []; lists.forEach(function (l) { l.ts.forEach(function (t) { (MEMB[t] = MEMB[t] || []).push(l.name); if (!seen[t]) { seen[t] = 1; pop.push(t); } }); }); }
    else lists.forEach(function (l) { inter(l.ts); });
    narrow.forEach(function (l) { inter(l.ts); });
    var ln = lists.map(function (l) { return l.note; }), nn = narrow.map(function (l) { return l.note; }), notes;
    if (or && lists.length > 1) notes = (nn.length ? ['(' + ln.join(' <span class="or">or</span> ') + ')'] : [ln.join(' <span class="or">or</span> ')]).concat(nn);
    else notes = nn.slice(0, LINK ? 1 : 0).concat(ln, nn.slice(LINK ? 1 : 0));   /* the order shown before: the link, the lists, the Grouping */
    return { list: (pop || []).filter(function (t) { return S[t]; }), notes: notes, any: lists.length + narrow.length > 0, nLists: lists.length };
  }
  var SORTS = {
    tma: function (a, b) { var x = S[a].dist, y = S[b].dist; return (x == null ? 9 : Math.abs(x)) - (y == null ? 9 : Math.abs(y)); },
    rs: function (a, b) { return (S[b].rs == null ? -1 : S[b].rs) - (S[a].rs == null ? -1 : S[a].rs); },
    sec: function (a, b) { return (S[a].sec + S[a].n).localeCompare(S[b].sec + S[b].n); },
    res: function (a, b) { return (S[a].nr || '9999') < (S[b].nr || '9999') ? -1 : (S[a].nr || '9999') > (S[b].nr || '9999') ? 1 : 0; }
  };

  /* ---------- state ---------- */
  var POP = [], at = 0, LASTSEL = null;   /* MC-ANDOR-IPAD-2026-11-26: see population() */
  /* ---------- grouping the list (Richard, 11-Nov-2026 08:40, his answers to the 17:45 questions on "add option on RHS to list the stocks so they
     are grouped by their cohorts": Q1 = A, also Sector and Industry; Q2 = Concur, groups in Sector order then cohort number; Q3 = A, a cohort with one
     stock in the list is its own small group; Q4 = A, paging unchanged, two stocks at a time down the grouped list). Within a group the chosen order
     applies. Cohort names come from the Groupings dropdown's own Cohort entries ("Sector|number name"). ---------- */
  var COHN = {};
  function cohNames() { (P.dropdowns || []).forEach(function (g) { var c = g.kinds && g.kinds.Cohort; if (c) c.forEach(function (o) { var i = o.label.indexOf('|'); if (i > 0) { var r = o.label.slice(i + 1), sp = r.indexOf(' '); COHN[sp > 0 ? r.slice(0, sp) : r] = sp > 0 ? r.slice(sp + 1) : ''; } }); }); }
  var NUMCMP = function (a, b) { return String(a).localeCompare(String(b), 'en', { numeric: true }); };
  function grpOf(t) { var g = $('f-grp') ? $('f-grp').value : '', s = S[t]; return !g ? '' : g === 'coh' ? (s.sec || '') + '\u0001' + (s.coh || '') : g === 'sec' ? (s.sec || '') : (s.ind || ''); }
  function grpSort(list) { if (!$('f-grp') || !$('f-grp').value) return list; var idx = {}; list.forEach(function (t, i) { idx[t] = i; });
    return list.slice().sort(function (a, b) { var ga = grpOf(a), gb = grpOf(b); return ga === gb ? idx[a] - idx[b] : NUMCMP(ga, gb); }); }
  /* the empty-list button: clear every choice except the one just made (a choice in a new dropdown narrows the last one) */
  function keepLast() {
    var keepIds = LASTSEL.id === 'f-des' || LASTSEL.id === 'f-grade' ? ['f-des', 'f-grade'] : LASTSEL.id === 'f-gv' || LASTSEL.id === 'f-gk' ? ['f-gk', 'f-gv'] : [];
    document.querySelectorAll('select.f').forEach(function (s) { if (s !== LASTSEL && keepIds.indexOf(s.id) < 0 && s.id !== 'f-grade') s.value = ''; });
    if (keepIds[0] !== 'f-des') $('f-new').checked = false;
    if (keepIds[0] !== 'f-gk') fillGroupValues();
    refresh();
  }
  /* UI QC 11-Nov-2026: a dropdown never cuts off the choice it shows: each header dropdown widens to fit its chosen text (up to 260px) and
     returns to its own width when cleared */
  var _mc = document.createElement('canvas').getContext('2d');
  function fitSel(sel) { if (!sel || !sel.offsetParent) return; if (sel.dataset.w0 == null) sel.dataset.w0 = sel.getBoundingClientRect().width; var w0 = +sel.dataset.w0, cs = getComputedStyle(sel), o = sel.options[sel.selectedIndex];
    _mc.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily; var need = o ? _mc.measureText(o.text).width + 30 : 0; sel.style.width = need > w0 ? Math.min(320, Math.ceil(need)) + 'px' : ''; }
  function fitAll() { document.querySelectorAll('#os select.f').forEach(fitSel); }
  function refresh() {
    var p = population();
    POP = grpSort(p.list.slice().sort(SORTS[$('f-sort').value] || SORTS.tma));
    at = 0;
    $('notes').innerHTML = p.any ? p.notes.join(' <span class="and">and</span> ') : '<span class="mut">Choose a population from any dropdown; AND shows stocks on every list chosen, OR on any of them.</span>';
    $('notes').title = $('notes').textContent;   /* the whole line on hover when it is cut short */
    st.sel = {}; document.querySelectorAll('select.f').forEach(function (s) { st.sel[s.id || ('g:' + s.dataset.g)] = s.value; }); st.sel.fnew = $('f-new').checked; st.sort = $('f-sort').value; st.grp = $('f-grp') ? $('f-grp').value : ''; if ($('f-grp')) $('f-grp').classList.toggle('on', !!st.grp); save();
    document.querySelectorAll('select.f').forEach(function (s) { s.classList.toggle('on', !!s.value && s.id !== 'f-grade'); });
    fitAll(); show();
  }
  function list() {
    $('cnt').textContent = POP.length + (POP.length === 1 ? ' stock' : ' stocks');
    var gm = $('f-grp') ? $('f-grp').value : '', cnt = {}; if (gm) POP.forEach(function (t) { var g = grpOf(t); cnt[g] = (cnt[g] || 0) + 1; });
    var lastG = null, lastSec = null;
    function head(t) { if (!gm) return ''; var s = S[t], g = grpOf(t), h = ''; if (g === lastG) return ''; lastG = g;
      if (gm === 'coh') { if (s.sec !== lastSec) { lastSec = s.sec; var ns = POP.filter(function (x) { return S[x].sec === s.sec; }).length; h += '<div class="gs" title="' + esc(s.sec) + '"><span class="gt">' + esc(s.sec) + '</span><span class="gn">' + ns + '</span></div>'; }
        return h + '<div class="gh" title="' + esc('Cohort ' + s.coh + ' ' + (COHN[s.coh] || '')) + '"><span class="gt">' + esc(s.coh + ' ' + (COHN[s.coh] || '')) + '</span><span class="gn">' + cnt[g] + '</span></div>'; }
      return '<div class="gs" title="' + esc(g) + '"><span class="gt">' + esc(g || 'none') + '</span><span class="gn">' + cnt[g] + '</span></div>'; }
    $('lst').innerHTML = POP.map(function (t, i) {
      var s = S[t], d = s.dist, dc = d == null ? '' : (d >= -0.01 && d <= 0.03) ? 'nr' : d < 0 ? 'neg' : '', mk = mark(t);
      return head(t) + '<div class="it' + (i === at || (i === at + 1 && !PHONE()) ? ' cur' : '') + '" data-i="' + i + '" title="' + esc(s.n + ' (' + t + '), ' + s.sec + (d == null ? '' : '. Price ' + sp1(d) + ' against its target moving average (' + (s.tma || '50D') + (s.tma_assumed ? ', assumed: none set' : '') + ')') + (MEMB[t] ? '. On: ' + MEMB[t].join('; ') : '')) + '"><span class="no">' + (i + 1) + '</span><span class="mk ' + mk + '"></span><span class="nm">' + esc(s.n) + (s.held ? ' <span class="hd">held</span>' : '') + '</span><span class="dv ' + dc + '">' + (d == null ? '' : sp1(d) + '') + '</span></div>';
    }).join('') || (st.mode === 'or' && document.querySelectorAll('select.f.on').length ? '<div class="empty">No stock is on any of the lists chosen' + ($('f-gv').value || LINK ? ' within the Grouping or the link' : '') + '.</div>' : '') || (LASTSEL && document.querySelectorAll('select.f.on').length > 1
      ? '<div class="empty">No stock meets every choice. Choices in different dropdowns narrow each other.<br><button class="nb" id="keep1">Keep only the last choice</button></div>'
      : '<div class="empty">' + (document.querySelectorAll('select.f.on').length ? 'No stock in this list this week.' : 'Choose a population from any dropdown above.') + '</div>');
    var k1 = $('keep1'); if (k1) k1.onclick = keepLast;
    var c = $('lst').querySelector('.it.cur'); if (c && !(typeof PHONE === 'function' && PHONE())) c.scrollIntoView({ block: 'nearest' });   /* on a phone the list is part of the page: scrolling to it would move the page away from the charts */
  }
  function pager() {
    var n = POP.length;
    var ph = PHONE();   /* PHONE-PAGED-2026-12-05: one stock per screen on a phone */
    $('pg').textContent = n ? (at + 1) + (!ph && at + 1 < n ? '-' + (at + 2) : '') + ' of ' + n : '';
    $('prev').disabled = at <= 0; $('next').disabled = at + (ph ? 1 : 2) >= n;
    var b = document.getElementById('phbar'); if (b) { b.querySelector('.ph-pos').textContent = n ? (at + 1) + ' of ' + n : ''; b.querySelector('.ph-prev').disabled = at <= 0; b.querySelector('.ph-next').disabled = at + 1 >= n; }
  }

  /* ---------- each stock's data: its Per-stock Dashboard file and its chart file ---------- */
  var MODELS = {}, LOADING = {};
  function loadStock(t) {
    if (MODELS[t]) return Promise.resolve(MODELS[t]);
    if (LOADING[t]) return LOADING[t];
    var inline = window.MC_PMS && window.MC_PMS[t];
    var url = (S[t] && S[t].held ? HELD_URL : UNI_URL) + fileOf(t) + '?v=' + encodeURIComponent((META.built || '').slice(0, 10));
    var pData = inline ? Promise.resolve(JSON.parse(JSON.stringify(inline))) : fetch(url).then(function (r) { if (!r.ok) throw new Error('the Per-stock Dashboard file answered ' + r.status); return r.json(); });
    var pChart = new Promise(function (res) { loadChartData(t, function (rows) { res(rows); }); });
    LOADING[t] = Promise.all([pData, pChart]).then(function (x) {
      if (!x[1] || !x[1].length) throw new Error('no chart file');
      MODELS[t] = DASH.model(x[0]); delete LOADING[t]; return MODELS[t];
    }).catch(function (e) { delete LOADING[t]; throw e; });
    return LOADING[t];
  }

  /* ---------- the two rows ---------- */
  function strip(t) {
    var s = S[t], d = s.dist;
    var stg = s.s.map(function (r, i) { return r && r !== 'None' ? '<span class="sg s' + (i + 1) + '">Stage ' + (i + 1) + ' ' + r + '</span>' : ''; }).join('');
    return '<span class="nm">' + esc(s.n) + '</span><span class="tk">' + esc(t) + '</span>' + calloutHTML(t) +
      '<span class="more">' +
      (s.sys ? '<span class="pill" style="background:#e6f2ea;color:#1d4f3a;font-weight:700" title="Investment Approach, Signed Off Dec-26">' + esc(s.sys) + '</span>' : '') +   /* AL-2026-12-07 R5 */
      (s.held ? '<span class="pill held" title="' + esc((s.exit && s.exit.kind) || 'Held') + '">Held</span>' : '<span class="pill">Not held</span>') +
      (s.int ? '<span class="pill int">Interest ' + s.int + '</span>' : '') +
      /* MD-PRIORITY-PILL-2026-11-27 (Richard, 27-Nov-2026 14:35: "if the stock has been given a "priority", would that appear next to not held, Interest A, etc.?"): Notion's Capital Deployment Priority */
      (s.pri ? '<span class="pill pri p' + esc(String(s.pri).replace(/\s+/g, '').toLowerCase()) + '" title="Capital Deployment Priority, from Notion">Priority ' + esc(s.pri) + '</span>' : '') + stg +
      '<span class="kv">RS: stock <b>' + (s.rs == null ? 'n/a' : s.rs) + '</b>, sector ' + (s.srs == null ? 'n/a' : s.srs) + ', industry ' + (s.irs == null ? 'n/a' : s.irs) + '</span>' +
      '<span class="kv">' + s.tma + ' target' + (s.tma_assumed ? ' <i>(50D assumed)</i>' : '') + ': <b class="' + (d == null ? '' : d >= -0.01 && d <= 0.03 ? 'nr' : d < 0 ? 'neg' : '') + '">' + (d == null ? 'n/a' : sp1(d) + '') + '</b></span>' +
      (s.nr ? (s.nr <= META.asof ? '<span class="kv">Reported <b>' + dmy(s.nr) + '</b></span>' : '<span class="kv">Results <b>' + dmy(s.nr) + '</b> <span class="mut">' + esc((s.nrs || '').toLowerCase()) + '</span></span>') : '') +
      '<span class="mut secn">' + esc(s.sec) + '</span></span>';
  }
  var drawSeq = 0;
  /* ---------- the relative price band (Richard, 10-Nov-2026 17:04: "Do "B" for the Relative price onto the SP/MA chart. TY. Get the label into a smaller
     area taking up only one line, not two"; mock-up B of 14:46, "Lower band"). The relative price (the stock against the average of the universe's stocks of
     EUR 500m or more, the PMS Per-stock Dashboard's relative price panel) as a faint shaded area in the bottom quarter of the price chart, on its own scale,
     with its relative 200D MA on top, coloured by that MA's change over the month: green above 0, red at or below 0 (the sell rule's line). Drawn behind the
     candles and MAs (multiply), so the price chart reads first. One label line at the band's top left. Every stock's file carries rel, rma and slope. ---------- */
  function whenDrawn(cid, fn) { var n = 0; (function poll() { var L = window.PMS_CHART_LAYOUT && window.PMS_CHART_LAYOUT[cid]; if (L) { fn(); return; } if (++n < 100) setTimeout(poll, 50); })(); }
  function relBand(cid, m) {
    var L = window.PMS_CHART_LAYOUT && window.PMS_CHART_LAYOUT[cid], cv = document.getElementById(cid); if (!L || !cv || !m.daily) return;
    var DL = {}; m.daily.forEach(function (q) { DL[q.d] = q; });
    var rows = L.dates.map(function (d) { return DL[d] || null; }), n = rows.length, pad = L.pad, W = L.W, H = L.H, pw = W - pad.l - pad.r, ph = H - pad.t - pad.b, bw = pw / n;
    var rel = rows.map(function (q) { return q && q.rel != null ? q.rel : null; }), rma = rows.map(function (q) { return q && q.rma != null ? q.rma : null; }), slo = rows.map(function (q) { return q && q.slope != null ? q.slope : null; });
    var vv = rel.concat(rma).filter(function (v) { return v != null; }); if (vv.length < 2) return;
    var lo = Math.min.apply(null, vv), hi = Math.max.apply(null, vv), sp = (hi - lo) || 1, top = pad.t + ph * 0.75, bot = pad.t + ph - 2;
    var x = function (i) { return pad.l + i * bw + bw / 2; }, y = function (v) { return bot - (v - lo) / sp * (bot - top); };
    var GR = '26,127,55', RD = '207,34,46', ctx = cv.getContext('2d'), dpr = window.devicePixelRatio || 1;
    ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.beginPath(); ctx.rect(pad.l, pad.t, pw, ph); ctx.clip(); ctx.globalCompositeOperation = 'multiply';
    var i, st = false, last = -1; ctx.fillStyle = 'rgba(110,119,129,0.10)'; ctx.beginPath();
    for (i = 0; i < n; i++) { if (rel[i] == null) continue; if (!st) { ctx.moveTo(x(i), bot); st = true; } ctx.lineTo(x(i), y(rel[i])); last = i; }
    if (st) { ctx.lineTo(x(last), bot); ctx.closePath(); ctx.fill(); }
    ctx.lineCap = 'round';
    for (i = 1; i < n; i++) { if (rel[i] != null && rel[i - 1] != null) { ctx.strokeStyle = 'rgba(110,119,129,0.5)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x(i - 1), y(rel[i - 1])); ctx.lineTo(x(i), y(rel[i])); ctx.stroke(); } }
    /* the relative 200D MA dotted (UI QC 11-Nov-2026: a solid red line here read like the price chart's red 20D MA), one path per run of one colour */
    ctx.lineWidth = 2.4; ctx.setLineDash([0.1, 3.6]); var runC = null, runOpen = false;
    for (i = 0; i < n; i++) { if (rma[i] == null) { if (runOpen) ctx.stroke(); runOpen = false; continue; } var cc = 'rgba(' + (slo[i] != null && slo[i] <= 0 ? RD : GR) + ',0.6)';
      if (!runOpen) { ctx.beginPath(); ctx.strokeStyle = cc; ctx.moveTo(x(i), y(rma[i])); runOpen = true; runC = cc; continue; }
      ctx.lineTo(x(i), y(rma[i])); if (cc !== runC) { ctx.stroke(); ctx.beginPath(); ctx.strokeStyle = cc; ctx.moveTo(x(i), y(rma[i])); runC = cc; } }
    if (runOpen) ctx.stroke();
    ctx.setLineDash([]); ctx.globalCompositeOperation = 'source-over';
    var k0 = -1; for (i = 0; i < n; i++) if (rel[i] != null) { k0 = i; break; }
    var k2 = -1; for (i = n - 1; i >= 0; i--) if (rel[i] != null && rma[i] != null) { k2 = i; break; }
    if (k2 >= 0) {
      var fv = function (v) { return v >= 100 ? String(Math.round(v)) : v.toFixed(1); }, sv = slo[k2], sTxt = sv == null ? '' : (sv > 0 ? '+' + (sv * 100).toFixed(1) + '%' : '(' + Math.abs(sv * 100).toFixed(1) + ')%'   /* MC-ANDOR-IPAD-v3: his form (6.9)%, not (6.9%) */);
      var lagD = rows[k2] && L.dates[n - 1] && rows[k2].d < L.dates[n - 1] ? ' (' + dmy(rows[k2].d) + ')' : '', parts = [['Relative price' + lagD + ' ' + fv(rel[k2]), 'rgb(87,96,106)'], ['  ·  its 200D MA ' + fv(rma[k2]) + (sTxt ? ', ' + sTxt + ' over the month' : ''), 'rgb(' + (sv != null && sv <= 0 ? RD : GR) + ')']];
      ctx.font = '10px "Segoe UI",system-ui,sans-serif'; ctx.textAlign = 'left'; ctx.lineJoin = 'round'; var xx = pad.l + 4, yy = top - 3;
      var tw = parts.reduce(function (a, p) { return a + ctx.measureText(p[0]).width; }, 0); if (k0 > 0) xx = Math.max(pad.l + 4, Math.min(x(k0) + 4, pad.l + pw - 6 - tw));   /* the band starts where the stored history starts (about 13 months): the label sits at its start */
      ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(xx - 3, yy - 10, tw + 6, 13);
      parts.forEach(function (p) { ctx.strokeStyle = 'rgba(255,255,255,0.92)'; ctx.lineWidth = 3; ctx.strokeText(p[0], xx, yy); ctx.fillStyle = p[1]; ctx.fillText(p[0], xx, yy); xx += ctx.measureText(p[0]).width; });
      ctx.strokeStyle = 'rgba(110,119,129,0.25)'; ctx.lineWidth = 1; ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.moveTo(xx + 6, top + 0.5); ctx.lineTo(pad.l + pw, top + 0.5); ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.restore();
  }
  function drawRow(k, t, m) {
    var row = $('row' + k), pc = row.querySelector('.cp'), vc = row.querySelector('.vp .q4');
    pc.innerHTML = '<div id="cc' + k + '" class="cc"><canvas id="cv' + k + '" style="width:100%;display:block"></canvas></div>';
    var hh = pc.getBoundingClientRect().height;
    /* at 1W and 1M most moving averages sit off the price scale; their end labels stack outward from the plot's edge, so the plot
       gives them room there rather than letting the canvas cut them off */
    var sh = chartZoom === '1W' || chartZoom === '1M';
    /* a held stock's tranche dates: with 40px or more above the plot the renderer writes them there, clear of the price scale */
    var ov = DASH.overlayFor(m, true), top = sh || (ov && ov.marks && ov.marks.length) ? 46 : 22;
    /* PMS-DASH 22 (Richard, 10-Nov-2026 14:25: "dont waste the white space ... the annotations need to sit above the underlying y-axis labels, and make the
       chart area larger"): the values sit in the price scale's own column (malOver) and the margin is only the scale's width; the exit lines' names are
       written inside the plot's right edge on a white backing, as on the PMS Per-stock Dashboard. Was a 212px margin with a names column. */
    if (window.PMS_CHART_LAYOUT) delete window.PMS_CHART_LAYOUT['cv' + k];
    /* MC-CHART-TO-PAGE-DATE-2026-11-13 (Richard, 13-Nov-2026 19:10: Carlsberg up 0.25% today yet the chart's last candle red; 19:14: "I thought the
       attached says data updated today, but maybe its not in the multi stock page charts?"). The candles end at the page's own reading date (META.asof,
       the date in the header and of every reading in the stock's line), not at the stock's Per-stock Dashboard file's date: a held stock's file is
       built at 06:13 from the previous close and a stock not held at 22:50, so from the 17:33 build until then the chart stopped one day short of the
       header and the line above it. The relative price band and the volume panel come from that file and keep its date; where it is older the band's
       label names that date, and the volume panel shows its own dates. The later of the two dates is used, so a late populations build never shortens a chart. */
    var upto = META && META.asof && META.asof > m.asof ? META.asof : m.asof;
    drawMasterChart(t, { canvasId: 'cv' + k, containerId: 'cc' + k, height: Math.max(160, Math.floor(hh)), upto: upto, overlay: ov, pad: { t: top, r: 56, b: sh ? 50 : 28, l: 6 }, priceTicks: 10, malOver: true });
    if (k === 0) scCtl();   /* MC-BANDS-2026-12-11: the relative price band is no longer drawn (Richard: "remove the relative price option") */
    MCVOL.draw(vc, m, volWin());
  }
  function show() {
    var seq = ++drawSeq;
    pager(); list();
    [0, 1].forEach(function (k) {
      var row = $('row' + k), t = POP[at + k];
      row.className = 'row';
      if (k === 1 && PHONE()) { row.style.visibility = 'hidden'; return; }   /* PHONE-PAGED-2026-12-05: one stock per screen */
      if (!t) { row.style.visibility = 'hidden'; return; }
      row.style.visibility = 'visible';
      row.classList.add('mk-' + (mark(t) || 'none'));
      row.querySelector('.strip').innerHTML = strip(t);
      /* the strip never cuts a word: what does not fit is left out, from the end (the Sector first) */
      var more = row.querySelector('.strip .more'), kids = more ? Array.prototype.slice.call(more.children) : [];
      for (var q = kids.length - 1; q >= 0 && more.scrollWidth > more.clientWidth + 1; q--) kids[q].style.display = 'none';
      var pc = row.querySelector('.cp'), vc = row.querySelector('.vp .q4');
      if (MODELS[t]) { drawRow(k, t, MODELS[t]); return; }
      pc.innerHTML = '<div class="nod">Loading ' + esc(S[t].n) + '&hellip;</div>'; vc.innerHTML = '';
      loadStock(t).then(function (m) { if (seq === drawSeq) drawRow(k, t, m); })
        .catch(function (e) { if (seq !== drawSeq) return; pc.innerHTML = '<div class="nod">No chart for ' + esc(S[t].n) + ' (' + esc(t) + '): ' + esc(e.message) + '.</div>'; vc.innerHTML = ''; });
    });
    /* the next pair is fetched ahead, so the Down arrow shows it at once */
    (PHONE() ? [1, 2] : [2, 3]).forEach(function (k) { var t = POP[at + k]; if (t && !MODELS[t]) loadStock(t).catch(function () { /* shown when reached */ }); });
  }
  var PHONE = function () { return !!(window.matchMedia && window.matchMedia('(max-width:600px), (max-height:500px) and (max-width:1000px)').matches); };   /* PHONE-PORTRAIT-2026-12-05 */
  function go(n) { var mx = Math.max(0, POP.length - (PHONE() ? 1 : 2)); var to = Math.max(0, Math.min(mx, n)); if (to === at && $('row0').style.visibility === 'visible') return; at = to; show(); }
  function stepN() { return PHONE() ? 1 : 2; }   /* PHONE-PAGED-2026-12-05: one stock at a time on a phone, two on larger screens */

  /* ---------- PHONE-PAGED-2026-12-05: the five panels of a stock on a phone (1 the price chart, 2 to 5 the volume charts in their order) ----------
     The panel shown is kept in this browser, so the next stock opens on the same panel (Richard, 5-Dec-2026: "Good ideas. I concur."). Panels 2 to 5
     show the stock's name only, panel 1 its full line; the charts are redrawn when that changes the space they have. */
  var MPN = ['SP and MAs', 'Daily volume', 'Average volume, up against down days', 'Up days against down days', 'Volatility'], MP = 1;
  try { MP = parseInt(localStorage.getItem('mcPhonePanel'), 10) || 1; } catch (e) { /* none kept */ }
  if (MP < 1 || MP > 5) MP = 1;
  function setPanel(n) { var was = MP; MP = ((n - 1) % 5 + 5) % 5 + 1; var os = document.getElementById('os');
    for (var i = 1; i <= 5; i++) os.classList.toggle('mp' + i, i === MP);
    try { localStorage.setItem('mcPhonePanel', String(MP)); } catch (e) { /* not kept */ }
    var b = document.getElementById('phbar'); if (b) b.querySelector('.ph-panel').textContent = 'Panel ' + MP + ' of 5: ' + MPN[MP - 1] + '  \u203a';
    if (PHONE() && (was === 1) !== (MP === 1)) requestAnimationFrame(function () { redraw(); }); }
  window.MC_PHONE = { panel: function (d) { setPanel(MP + d); }, redraw: function () { requestAnimationFrame(function () { redraw(); }); } };

  /* ---------- the chart settings line: one set for both rows, kept for next time ---------- */
  function btns(host, list, cur, pick, dis) { host.innerHTML = list.map(function (k) { return '<button class="' + (k[0] === cur ? 'on' : '') + '" data-k="' + k[0] + '"' + (dis ? ' disabled' : '') + '>' + k[1] + '</button>'; }).join(''); host.onclick = function (e) { var b = e.target.closest('button'); if (b && !b.disabled) pick(b.dataset.k); }; }
  var MAS = [['ma5', '5D', '#8b0000'], ['ma10', '10D', '#e88a9a'], ['ma20', '20D', '#e74c3c'], ['ma50', '50D', '#ff8c00'], ['ma100', '100D', '#2ca02c'], ['ma150', '150D', '#1a5276'], ['ma200', '200D', '#4a3d9e']];
  function redraw() { (PHONE() ? [0] : [0, 1]).forEach(function (k) { var t = POP[at + k]; if (t && MODELS[t]) drawRow(k, t, MODELS[t]); }); }
  function controls() {
    btns($('andor'), [['and', 'AND'], ['or', 'OR']], st.mode === 'or' ? 'or' : 'and', function (k) { st.mode = k; controls(); refresh(); });   /* MC-ANDOR-IPAD-2026-11-26 */
    btns($('zoom'), ['1W', '1M', '3M', '6M', '12M', '2Y', '3Y', '5Y'].map(function (k) { return [k, k]; }), chartZoom, function (k) { chartZoom = k; save(); controls(); redraw(); });
    btns($('scale'), [['lin', 'LIN'], ['log', 'LOG']], chartScaleMode, function (k) { chartScaleMode = k; save(); controls(); redraw(); });
    if ($('band') && typeof chartBand !== 'undefined') btns($('band'), [['off', 'Off'], ['retest', 'Retest band'], ['sc', 'Sell Criteria']], (typeof chartBandOn !== 'undefined' && chartBandOn === 'sc') ? 'sc' : chartBand,
      function (k) { if (k === 'sc') chartBandOn = 'sc'; else { chartBandOn = 'ma'; chartBand = k; } save(); controls(); redraw(); });   /* MC-BANDS-2026-12-11: as the Per-stock Dashboard */
    $('mas').innerHTML = MAS.map(function (a) { var on = chartVis[a[0]]; return '<button class="ma' + (on ? ' on' : '') + '" data-k="' + a[0] + '" style="color:' + a[2] + ';border-color:' + (on ? a[2] : 'transparent') + '">' + a[1] + '</button>'; }).join('');
    $('mas').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; chartVis[b.dataset.k] = !chartVis[b.dataset.k]; save(); controls(); redraw(); };
    scCtl();
  }
  /* MC-BANDS-2026-12-11: the three Sell Criteria line buttons of the Per-stock Dashboard (dashboard.js DASH.scButtons): one choice for every stock, shared with it */
  function scCtl() { var h = $('scl'), t = POP && POP[at], m = t && MODELS[t]; if (!h) return;
    if (!m || !window.DASH || !DASH.scButtons) { h.innerHTML = ''; return; }
    h.innerHTML = DASH.scButtons(m).map(function (q) { return '<button class="ma' + (q.on ? ' on' : '') + '" data-sc="' + q.n + '" title="' + String(q.tip).replace(/"/g, '&quot;') + '" style="color:' + q.col + ';border-color:' + (q.on ? q.col : 'transparent') + '">' + q.name + '</button>'; }).join('');
    h.onclick = function (e) { var b = e.target.closest('button'); if (!b || !b.dataset.sc) return; DASH.scToggle(m, +b.dataset.sc); scCtl(); redraw(); }; }

  /* ---------- start ---------- */
  function start(pop) {
    P = pop; S = P.stocks; META = P.meta; GK = null;
    P.dropdowns.forEach(function (g) { DD[g.id] = g; if (g.kinds) GK = g.kinds; });
    P.designations.forEach(function (d) { DES[d.id] = d; });
    $('dds').innerHTML = ORDER.filter(function (id) { return DD[id] && (id !== 'bespoke' || (DD[id].options || []).length); }).map(function (id) { return selectHTML(DD[id]); }).join('') + desHTML() + grpHTML();
    $('asof').textContent = 'readings at the ' + dmy(META.asof) + ' close';
    $('asof').title = 'Populations built ' + META.built.replace('T', ' ').slice(0, 16) + ' from the Master Dashboard (' + META.universe + ' stocks), the Per-stock Dashboard files and the weekly lists. The % beside each name is the price against its target moving average (the 50-day where none is set in Notion).';
    document.querySelectorAll('select.f').forEach(function (s) { s.addEventListener('change', function () { LASTSEL = s; if (s.id === 'f-gk') fillGroupValues(); refresh(); }); });
    $('f-new').addEventListener('change', refresh);
    $('f-sort').addEventListener('change', refresh);
    if ($('f-grp')) $('f-grp').addEventListener('change', refresh);
    $('clear').onclick = function () { if (LINK) { LINK = null; try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) {} } document.querySelectorAll('select.f').forEach(function (s) { if (s.id !== 'f-grade') s.value = ''; }); $('f-new').checked = false; fillGroupValues(); refresh(); };
    /* AL-2026-12-07 (R15 partner button): the same stocks in the Per-stock Dashboard with its slide-out list */
    if ($('psd')) $('psd').onclick = function () { if (!POP.length) return; var t = POP[Math.max(0, Math.min(at, POP.length - 1))];
      window.open(BASE + 'ratings/pms/holding.html?t=' + encodeURIComponent(t) + '&tickers=' + encodeURIComponent(POP.join(',')) + '&title=' + encodeURIComponent('From the Multi-stock Dashboard (' + POP.length + ' stocks)'), '_blank', 'noopener'); };
    $('prev').onclick = function () { go(at - stepN()); }; $('next').onclick = function () { go(at + stepN()); };
    setPanel(MP);
    $('lst').onclick = function (e) { var it = e.target.closest('.it'); if (it) go(parseInt(it.dataset.i, 10)); };
    document.addEventListener('keydown', function (e) {
      if (/^(SELECT|INPUT)$/.test((document.activeElement || {}).tagName || '')) return;
      if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === 'ArrowRight') { go(at + stepN()); e.preventDefault(); }
      if (e.key === 'ArrowUp' || e.key === 'PageUp' || e.key === 'ArrowLeft') { go(at - stepN()); e.preventDefault(); }
    });
    /* a kept choice wins; otherwise it opens on the Ideas Bench, closest to its target moving average first */
    var kept = st.sel && Object.keys(st.sel).some(function (k) { return k !== 'fnew' && k !== 'f-grade' && st.sel[k]; });
    if (LINK) { /* LIST-LINK-2026-11-14: the linked list alone, no kept choice and no default */ }
    else if (kept) {
      document.querySelectorAll('select.f').forEach(function (s) { var k = s.id || ('g:' + s.dataset.g); if (st.sel[k] == null) return; if (s.id === 'f-gv') fillGroupValues(); s.value = st.sel[k]; if (s.value !== st.sel[k]) s.value = ''; });
      $('f-new').checked = !!st.sel.fnew;
    } else { var w = document.querySelector('select.f[data-g="watch"]'); if (w) w.value = 'w_bench'; }
    $('f-sort').value = SORTS[st.sort] ? st.sort : 'tma';
    cohNames(); if ($('f-grp')) $('f-grp').value = /^(coh|sec|ind)$/.test(st.grp || '') ? st.grp : '';
    controls(); refresh();
    /* PHONE-PORTRAIT-2026-12-05: on a phone, Safari's address bar showing or hiding while scrolling changes only the height; the charts are redrawn only when the width changes */
    var tm, lw0 = window.innerWidth, lh0 = window.innerHeight, ph0 = PHONE(); window.addEventListener('resize', function () { clearTimeout(tm); tm = setTimeout(function () { if (PHONE() && Math.abs(window.innerWidth - lw0) < 2 && Math.abs(window.innerHeight - lh0) < 40) return; lw0 = window.innerWidth; lh0 = window.innerHeight; if (PHONE() !== ph0) { ph0 = PHONE(); if (!ph0 && at > Math.max(0, POP.length - 2)) at = Math.max(0, POP.length - 2); show(); } else redraw(); }, 200); });   /* a change between phone and larger screen redraws both rows' pager and list */
    window.MC = { go: go, pop: function () { return POP; }, at: function () { return at; }, mark: mark };
  }
  fetch(BASE + 'ratings/pms/data/mechanical-volume-days.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { if (j && window.MCVOL && MCVOL.setMech) MCVOL.setMech(j); }).catch(function () { /* optional: only the hover note */ });
  (window.MC_POP ? Promise.resolve(window.MC_POP) : fetch('populations.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error('populations.json answered ' + r.status); return r.json(); }))
    .then(function (P) { window.MD_OFFERS = (P && P.offers) || {}; return start(P); })   /* SHOUT-2026-12-05: the stocks he may buy, for shout.js */
    .catch(function (e) { $('notes').innerHTML = '<span class="err">The populations could not be loaded (' + esc(e.message) + '). They are rebuilt with the Master Dashboard each evening.</span>'; });
})();
