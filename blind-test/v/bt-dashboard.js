/* dashboard.js: Blind Test copy of the Per-stock Dashboard file (md5 1e4d96f548a8fc1baf4571a3211f2460), patched by b5_vendor.py. DO NOT EDIT BY HAND. */
/* dashboard.js: the PMS Per-stock Dashboard, version 1 (9-Oct-2026, Systems Architect, session 2).
   Built to Richard's choices of 9-Oct-2026 (decisions D-BB-11 to D-BB-33 in projects/SA - Position Management System/decisions.md):
   Treatment 4 with his seven additions; the Master Dashboard chart with the exit levels; Treatment B for volume under it on one time axis;
   the sell-side lines on one chart with a right-hand axis for a series of oddly larger range; Treatment C for peers; the valuation
   charts with the colour bands; the sliding overlay; the six-panel summary view. No profit and loss anywhere (Message 88; D-BB-28).
   READ, NEVER RECOMPUTE: every criterion reading, threshold, level and loss figure comes from the data file, which takes them from the
   Framework 14 reader. The page only draws, and decides colours ("met", "within reach", "clear") from the reader's own readings. */
/* version 2 (27-Oct-2026, Richard's rebuild, D-PMS-V4-33 to V4-57): one column, his items only, in his order; the agreed charts
   reused unchanged except where he asked: negative numbers in brackets everywhere; quarters and years marked on the time axes;
   the consensus charts one per measure in one column; analyst ratings above the target price chart; Net Upgrade Breadth as
   stacked counts behind the line; the peer table edited. */
/* version 2.1 (28-Oct-2026, Richard's minor changes, D-PMS-V4-91 onwards): items 3 to 5 on one basis with no gap, a clearer time axis
   and each chart starting at its first reading; Net Upgrade Breadth named in full, its zero line, its dark blue line with each reading
   written; item 8 with numbers, trend arrows and today's value first, and a key in plain words; item 9 side by side and reordered;
   item 10 added. */
/* version 2.2 (2-Nov-2026, D-PMS-V4-132; Richard's words in RICHARD-VERBATIM-2026-11-02-POSITION-ENTRY-AND-EXIT-RULES-SUMMARY-CHANGES-
   AND-ANSWERS.md): MA SLs are retired for Middle Innings Core Investments (no rows, lines or texts; the six Sell Criteria alone);
   an Speculative Bet's tranches are sold by the 10-day stop-loss rule (the MA and the stop-loss, the MA less the tranche's
   buffer_pct), each drawn as two lines; the cases the rules left to Richard are retired (only "data to check" remains); Sell
   Criterion 4 is written breadth first; a Speculative Bet's next add carries the reader's tranche_size_why. */
(function () {
  'use strict';
  var C = {
    ink: '#1f2328', ink2: '#656d76', ink3: '#8b949e', border: '#d0d7de', grid: '#eaeef2', surface: '#ffffff', bg2: '#f6f8fa',
    stock: '#0969da', sector: '#bf3989', industry: '#1a7f37', price: '#1f2328', rel: '#0969da', ma: '#8b949e',
    red: '#cf222e', redFill: 'rgba(207,34,46,0.10)', amber: '#9a6700', neutral: '#8b949e', entry: '#8250df',
    eps: '#0969da', ebitda: '#bf3989', sales: '#1a7f37', tp: '#1f2328'
  };
  window.DC = C;
  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  function txt(parent, x, y, s, attrs) { attrs = attrs || {}; var halo = attrs.halo; delete attrs.halo; var base = { x: x, y: y, 'font-size': 11, fill: C.ink2, 'font-family': 'Segoe UI, system-ui, sans-serif' }; for (var k in attrs) base[k] = attrs[k]; var t = el('text', base, parent); if (halo) { t.setAttribute('stroke', C.surface); t.setAttribute('stroke-width', 3); t.setAttribute('paint-order', 'stroke'); t.setAttribute('stroke-linejoin', 'round'); } t.textContent = s; return t; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function D(s) { return new Date(s + 'T00:00:00Z'); }
  function fmtD(s) { if (!s) return 'n/a'; return BT.d(s); }
  function fmtDY(s) { if (!s) return 'n/a'; return BT.d(s); }
  function addDays(s, n) { var d = D(s); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  /* Richard, 27-Oct-2026 (D-PMS-V4-36): "Always display negative numbers as (X) not -X" */
  function br(sv) { sv = String(sv); return /^-/.test(sv) && !/^-0(\.0*)?%?$/.test(sv) ? '(' + sv.slice(1) + ')' : sv.replace(/^-/, ''); }
  function sg(v, sv) { return v > 0 ? '+' + sv : br((v < 0 ? '-' : '') + sv); }
  function pct0(v) { return v == null ? 'n/a' : br(Math.round(v * 100) + '%'); }
  function pctS(v) { return v == null ? 'n/a' : sg(Math.round(v * 100), Math.abs(Math.round(v * 100)) + '%'); }
  function sgn(v, dp) { return v == null ? 'n/a' : sg(+v.toFixed(dp == null ? 1 : dp), Math.abs(v).toFixed(dp == null ? 1 : dp)); }
  function pctI(v) { return v == null ? 'n/a' : sg(v, Math.abs(v) + '%'); }
  function intS(v) { return v == null ? 'n/a' : sg(v, String(Math.abs(v))); }
  function ratingColor(g) { return { A: '#C0DD97', B: '#EAF3DE', C: '#FAEEDA', D: '#F5C4B3', F: '#F7C1C1' }[g] || '#eaeef2'; }
  function fmtVol(v) { if (v == null) return 'n/a'; var a = Math.abs(v); return a >= 1e9 ? (v / 1e9).toFixed(1) + 'B' : a >= 1e6 ? (v / 1e6).toFixed(1) + 'M' : a >= 1e3 ? Math.round(v / 1e3) + 'K' : String(Math.round(v)); }
  function lastOnOrBefore(arr, key, d) { var r = null; for (var i = 0; i < arr.length; i++) { if (arr[i][key] <= d) r = arr[i]; else break; } return r; }
  function monthTicks(d0, d1) { var out = [], a = D(d0), b = D(d1), y = a.getUTCFullYear(), m = a.getUTCMonth() + 1; for (;;) { if (m > 11) { m = 0; y++; } var t = new Date(Date.UTC(y, m, 1)); if (t > b) break; out.push(t.toISOString().slice(0, 10)); m++; } return out; }
  /* round 2 (17-Oct-2026): round axis numbers, so every scale reads at a glance */
  function niceTicks(lo, hi, n) { if (!(hi > lo)) return [lo]; var raw = (hi - lo) / Math.max(1, n || 4), p = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / p, st = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p, out = []; for (var v = Math.ceil(lo / st) * st; v <= hi + st * 1e-9; v += st) out.push(+v.toFixed(10)); return out; }
  function fmtN0(v) { var a = Math.abs(v); if (Math.abs(v - Math.round(v)) < 1e-9) return Math.round(v).toLocaleString('en-GB'); return a >= 1000 ? Math.round(v).toLocaleString('en-GB') : a >= 100 ? v.toFixed(0) : a >= 10 ? v.toFixed(1) : a >= 1 ? v.toFixed(2) : v.toFixed(3); }
  function fmtN(v) { if (v == null) return 'n/a'; return br(fmtN0(v)); }
  function monthLabels(svg, pts, H, mode) {
    pts.forEach(function (o, i) { var d = D(o.d), mo = d.getUTCMonth(), q = mo % 3 === 0; if (mode === 'quarter' && !q) return;
      txt(svg, o.x, H - 18, mode === 'initial' ? MON[mo][0] : MON[mo], { 'text-anchor': 'middle', 'font-size': 10, fill: q ? C.ink2 : C.ink3, 'font-weight': q ? 600 : 400 });
      if (mo === 0 || (i === 0 && mo <= 9)) txt(svg, o.x, H - 4, String(d.getUTCFullYear()), { 'text-anchor': (i === 0 && mo !== 0) ? 'start' : 'middle', 'font-size': 10, fill: C.ink, 'font-weight': 700 }); });
  }
  function isQuarterStart(s) { var mo = D(s).getUTCMonth(); return mo % 3 === 0; }
  /* 9-Oct-2026 re-check: say so on the page when the readings are older than the last weekday, or a holding failed to build.
     The page never shows old readings as if they were current, and never drops a holding silently. */
  function warnBanner(M, name) {
    var out = [], now = new Date(), d = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
    do { d.setUTCDate(d.getUTCDate() - 1); } while (d.getUTCDay() === 0 || d.getUTCDay() === 6);
    var prevWk = d.toISOString().slice(0, 10);
    if (M && M.asof && M.asof < prevWk) out.push('These readings are as at ' + fmtDY(M.asof) + ', older than the last weekday (' + fmtDY(prevWk) + '): the nightly update has not run since. Check the Framework 14 reader and this page\'s nightly job before acting on them.');
    if (M && M.failed && M.failed.length) out.push('No page could be built in the last update for: ' + M.failed.map(function (x) { return esc((M.failed_names || {})[x] || x); }).join(', ') + '. ' + (M.failed.length === 1 ? 'It is' : 'They are') + ' missing from the list below, not cleared.');
    return out.length ? '<div class="err">' + out.join('<br>') + '</div>' : '';
  }
  /* THREE-CLASSES-2026-11-12 (D-PMS-V4-175): a holding's class from its tranches' own classes (reading.tranches[].kind and
     bet_stage), by Richard's names of 11-Nov-2026; a holding with no tranche class falls back to the old probing flag. */
  function classOf(R, probingFlag) {
    /* SIX-NAMES-2026-11-14 (D-MD-TM-61): the six Investment Classifications of the rules of 13-Nov-2026, from
       pms-data/held-classifications.json through the extract; the tranche classes below are the fallback. */
    var hc = R && R.held_classification;
    if (hc && hc.name) return { key: hc.key, label: hc.name, group: hc.name + 's' };
    var ks = {}, names = { core: 'Core Investment', probing: 'Early S2 Speculative Bet', S1: 'S1 Speculative Bet', S3: 'S3 Speculative Bet' };
    ((R && R.tranches) || []).forEach(function (x) { var k = x.kind || x.type; if (k === 'speculative') k = (x.bet_stage === 'S3') ? 'S3' : 'S1'; if (names[k]) ks[k] = 1; });
    var got = ['core', 'probing', 'S1', 'S3'].filter(function (k) { return ks[k]; });
    if (!got.length) got = [probingFlag ? 'probing' : 'core'];
    return { key: got[0], label: got.length === 1 ? names[got[0]] : 'Mixed: ' + got.map(function (k) { return names[k]; }).join(' and '), group: names[got[0]] + 's' };
  }
  window.DU = { classOf: classOf, warnBanner: warnBanner, fmtD: fmtD, fmtDY: fmtDY, esc: esc, pctS: pctS, pct0: pct0, pctI: pctI, intS: intS, br: br, sgn: sgn, ratingColor: ratingColor, fmtVol: fmtVol };

  /* ------------------------------------------------------------------ a stacked time chart (SVG), one level deeper on hover */
  /* PMSD-MONTHVALS-2026-11-18 (Richard, 18-Nov-2026, on panel 4: "for each month on the charts, show the numerical value as well as the line. And next to each
     numerical value, in small writing, show the % MoM increase (1 decimal place). For ONE PAGE and LONGER VIEW"): each line's value at each month-end (the
     last reading of each calendar month; the month still running is left to the line's end label) with its change on the month-end before, 1 decimal place,
     negative in brackets, green rising, red falling; beside the value where a month is wide enough, else under it; above the point, else below it; a label
     that would touch another is left out (the hover still gives every value). */
  function monthPts(pts, d0, d1) { var by = {}, ks = []; (pts || []).forEach(function (q) { if (q.v == null) return; var k = q.d.slice(0, 7); if (!by[k]) ks.push(k); by[k] = q; }); ks.sort();
    var out = [], last = ks.length ? by[ks[ks.length - 1]] : null, nextM = function (k) { var y_ = +k.slice(0, 4), mo = +k.slice(5, 7); return mo === 12 ? (y_ + 1) + '-01' : y_ + '-' + (mo < 9 ? '0' : '') + (mo + 1); };
    ks.forEach(function (k, i) { var q = by[k]; if (q === last && addDays(q.d, 4).slice(0, 7) === k) return; if (q.d < d0 || q.d > d1) return; var pr = i && nextM(ks[i - 1]) === k ? by[ks[i - 1]] : null; out.push({ d: q.d, v: q.v, mom: pr && pr.v ? (q.v - pr.v) / Math.abs(pr.v) : null }); });
    return out; }
  function mvLabels(g, list, b) {
    var occ = (b.occ || []).slice(), hit = function (r) { return occ.some(function (o) { return r[0] < o[2] && r[2] > o[0] && r[1] < o[3] && r[3] > o[1]; }); };
    /* PMSD-P4-0DP-2026-11-19 (Richard, 19-Nov-2026, Message 131: "Move to no decimal place"): b.dp 0 writes the change to no decimal place */
    var dp = b.dp == null ? 1 : b.dp, fsV = b.small ? 9 : 10, fsP = b.small ? (dp ? 7.5 : 8.5) : 8.5, pc = function (c) { var v = Math.round(c * Math.pow(10, dp + 2)) / Math.pow(10, dp); return v > 0 ? '+' + v.toFixed(dp) + '%' : v < 0 ? '(' + Math.abs(v).toFixed(dp) + '%)' : (0).toFixed(dp) + '%'; };
    list.slice().sort(function (a, c) { return a.x - c.x; }).forEach(function (q) {
      if (q.x < b.x0 + (b.skipL || 0) || q.x > b.x1 - (b.skipR || 0)) return;
      var pt = q.mom == null ? '' : pc(q.mom), wV = q.v.length * fsV * 0.6, wP = pt.length * fsP * 0.58, side = !!b.side, w = side ? wV + 3 + wP : Math.max(wV, wP), hg = side ? fsV + 2 : fsV + fsP + 3;
      var tops = [q.y - 5 - hg, q.y + 5];
      for (var i = 0; i < 2; i++) { var top = tops[i], x0 = Math.max(b.x0 + 1, Math.min(b.x1 - w - 1, q.x - w / 2)), r = [x0, top, x0 + w, top + hg];
        if (top < b.y0 || top + hg > b.y1 || hit(r)) continue;
        occ.push([r[0] - 3, r[1] - 1, r[2] + 3, r[3] + 1]);
        var col = q.mom == null ? C.ink3 : q.mom >= 0.0005 ? '#1a7f37' : q.mom <= -0.0005 ? '#cf222e' : '#6e7781';
        if (side) { txt(g, x0, top + fsV, q.v, { 'font-size': fsV, 'font-weight': 700, fill: q.c, halo: true }); if (pt) txt(g, x0 + wV + 3, top + fsV, pt, { 'font-size': fsP, fill: col, halo: true }); }
        else { txt(g, x0 + w / 2, top + fsV, q.v, { 'font-size': fsV, 'font-weight': 700, fill: q.c, halo: true, 'text-anchor': 'middle' }); if (pt) txt(g, x0 + w / 2, top + fsV + fsP + 1, pt, { 'font-size': fsP, fill: col, halo: true, 'text-anchor': 'middle' }); }
        break; }
    });
  }
  function stack(container, opts) {
    var W = opts.width || container.clientWidth || 900, L = opts.left || 48, R = opts.right == null ? 150 : opts.right, gap = 24;
    var d0 = opts.d0, d1 = opts.d1;
    /* round 2: each pane's title sits in its own band directly on top of its pane, with clear space above (Richard, image 2) */
    var TB = function (p) { return p.title ? 22 : 0; };
    var T = 6 + TB(opts.panels[0]);
    /* round 3 (Richard, image 7: "each month listed and quarters and years more clearly indicated"): every month is labelled,
       by its first letter where months are close together, with the year on its own row */
    /* 27-Oct-2026: monthly data (month-end readings) can put each month's gridline and label on its month-end (opts.monthEnd), so a reading sits on its own month's label */
    var ME = !!opts.monthEnd, ticks = ME ? monthTicks(d0, addDays(d1, 1)).map(function (t) { return addDays(t, -1); }).filter(function (t) { return t >= d0 && t <= d1; }) : monthTicks(d0, d1), pxm = (W - L - R) / Math.max(1, ticks.length + 0.5);
    /* 28-Oct-2026 (Richard: "Improve readability of x-axis on consensus estimate charts; far too unclear"): opts.axis 'my' writes
       each month as Richard writes it, "Jun-25", on one row, larger and darker, quarter-ends in bold; each quarter-end only when
       the months are close together */
    var mode = opts.axis === 'my' ? 'my' : opts.tickEvery ? 'every' : pxm >= 26 ? 'abbr' : pxm >= 8 ? 'initial' : 'quarter';
    var H = opts.panels.reduce(function (a, p, i) { return a + p.h + gap + (i ? TB(p) : 0); }, T) + 18 + (mode === 'every' ? 0 : mode === 'my' ? 4 : 12);
    var svg = el('svg', { width: W, height: H, viewBox: '0 0 ' + W + ' ' + H, style: 'display:block;max-width:100%;font-family:Segoe UI,system-ui,sans-serif' }, container);
    var span = D(d1) - D(d0) || 1;
    var x = function (s) { return L + (D(s) - D(d0)) / span * (W - L - R); };
    var y0 = T;
    opts.panels.forEach(function (p, pi) {
      if (pi && p.title) y0 += TB(p);
      var g = el('g', { transform: 'translate(0,' + y0 + ')' }, svg);
      var lo = p.yDomain[0], hi = p.yDomain[1], lo2 = p.yDomain2 ? p.yDomain2[0] : null, hi2 = p.yDomain2 ? p.yDomain2[1] : null;
      var y = function (v) { return p.h - (v - lo) / (hi - lo) * p.h; };
      var y2 = function (v) { return p.h - (v - lo2) / (hi2 - lo2) * p.h; };
      if (p.bg) el('rect', { x: L, y: 0, width: W - L - R, height: p.h, fill: p.bg }, g);   /* 29-Oct-2026: the chart's trend, as a tint (items 4 and 5) */
      var yt = p.yTicks || niceTicks(lo, hi, p.h > 120 ? 4 : 3);
      yt.forEach(function (v) { el('line', { x1: L, x2: W - R, y1: y(v), y2: y(v), stroke: C.grid, 'stroke-width': 1 }, g); txt(g, L - 6, Math.max(10, Math.min(p.h - 1, y(v) + 4)), (p.yFmt || fmtN)(v), { 'text-anchor': 'end', 'font-size': 10, fill: C.ink3 }); });
      if (p.yDomain2) (p.yTicks2 || niceTicks(lo2, hi2, 3)).forEach(function (v) { txt(g, W - R + 4, Math.max(10, Math.min(p.h - 1, y2(v) + 4)), (p.yFmt2 || fmtN)(v), { 'font-size': 10, fill: C.ink3 }); });
      /* round 2: thin month lines, thicker quarter-end lines (Richard, image 4) */
      /* 27-Oct-2026 (Richard: "make the quarters and years more clearly called out (subtly/elegantly)"): a month line, a firmer quarter line, a darker year line */
      ticks.forEach(function (t) { var tb = ME ? addDays(t, 1) : t, yr = D(tb).getUTCMonth() === 0, q = isQuarterStart(tb); el('line', { x1: x(t), x2: x(t), y1: 0, y2: p.h, stroke: yr ? '#8c959f' : q ? '#c4cbd3' : C.grid, 'stroke-width': yr ? 1.3 : 1 }, g); });
      (p.thresholds || []).forEach(function (th) {
        if (th.zone === 'below') el('rect', { x: L, y: y(th.v), width: W - L - R, height: Math.max(0, p.h - y(th.v)), fill: th.fill || C.redFill }, g);
        if (th.zone === 'above') el('rect', { x: L, y: 0, width: W - L - R, height: Math.max(0, y(th.v)), fill: th.fill || C.redFill }, g);
      });
      var mkOcc = [];   /* the tranche labels' boxes, kept clear by the month-end values below */
      var mkBoxes = [];   /* PMSD-EVERY-TRANCHE-2026-11-18: a marker's label takes the first row where it does not touch another's */
      (p.markers || opts.markers || []).forEach(function (m, mi) { if (m.d < d0 || m.d > d1) return; el('line', { x1: x(m.d), x2: x(m.d), y1: 0, y2: p.h, stroke: m.color || C.entry, 'stroke-width': 1, 'stroke-dasharray': '3 3' }, g); if (pi === 0 && m.label) { var lw = String(m.label).length * 5.6 + 6, lx = x(m.d) + 3; if (lx + lw > W - R + 4) lx = x(m.d) - 3 - lw; var row = 0; while (row < 4 && mkBoxes.some(function (b) { return b.r === row && !(lx + lw < b.a || lx > b.b); })) row++; if (row < 4) { mkBoxes.push({ r: row, a: lx, b: lx + lw }); mkOcc.push([lx - 2, 11 * row, lx + lw + 2, 11 + 11 * row + 3]); txt(g, lx, 11 + 11 * row, m.label, { fill: m.color || C.entry, 'font-size': 10, halo: true }); } } });
      var ends = [];
      p.series.forEach(function (s) {
        var yy = s.axis === 'right' ? y2 : y;
        var pts = (s.pts || []).filter(function (q) { return q.v !== null && q.v !== undefined && q.d >= d0 && q.d <= d1; });
        if (s.kind === 'stacked') {
          /* 27-Oct-2026 (Richard, D-PMS-V4-34): counts as a coloured stacked area, the number written in each band at each reading */
          var sp = s.pts.filter(function (q) { return q.d >= d0 && q.d <= d1; }), segs = [], cur = [];
          sp.forEach(function (q, i) { if (i && (D(q.d) - D(sp[i - 1].d)) / 864e5 > (s.gap || 45)) { segs.push(cur); cur = []; } cur.push(q); }); if (cur.length) segs.push(cur);
          segs.forEach(function (seg) {
            var base = seg.map(function () { return 0; });
            s.layers.forEach(function (Ly) {
              var top = seg.map(function (q, i) { return base[i] + (q[Ly.k] || 0); });
              if (seg.length === 1) { var cx0 = x(seg[0].d); el('rect', { x: cx0 - 7, y: yy(top[0]), width: 14, height: Math.max(0, yy(base[0]) - yy(top[0])), fill: Ly.color }, g); }
              else { var dpa = ''; seg.forEach(function (q, i) { dpa += (i ? 'L' : 'M') + x(q.d).toFixed(1) + ',' + yy(top[i]).toFixed(1); }); for (var bi = seg.length - 1; bi >= 0; bi--) dpa += 'L' + x(seg[bi].d).toFixed(1) + ',' + yy(base[bi]).toFixed(1); el('path', { d: dpa + 'Z', fill: Ly.color, stroke: 'none' }, g); }
              /* 28-Oct-2026 (Richard: "Colour code the numbers ... that indicate the counts for raising/no change/cutting"): each count in its band's own colour (Ly.num) */
              if (s.numbers) seg.forEach(function (q, i) { var v = q[Ly.k] || 0; if (!v || q.lab === false) return; var ya = yy(base[i]), yb = yy(top[i]); if (ya - yb < 10) return; txt(g, Math.max(L + 5, Math.min(W - R - 5, x(q.d))), (ya + yb) / 2 + 4, String(v), { 'text-anchor': 'middle', 'font-size': Ly.num ? 10.5 : 9.5, 'font-weight': 700, fill: Ly.num || Ly.ink || C.ink, halo: true }); });
              base = top;
            });
          });
          if (s.endLabels && sp.length) { var lq = sp[sp.length - 1], cb = 0; s.layers.forEach(function (Ly) { var v = lq[Ly.k] || 0; ends.push({ x: p.labelEdge ? W - R + 6 : x(lq.d) + 6, y: yy(cb + v / 2) + 4, t: Ly.label + ' ' + (s.endFmt ? s.endFmt(v) : v), c: Ly.ink || C.ink2 }); cb += v; }); }
        }
        else if (s.kind === 'hline') { el('line', { x1: L, x2: W - R, y1: yy(s.v), y2: yy(s.v), stroke: s.color, 'stroke-width': s.w || 1.3 }, g); }
        else if (s.kind === 'bar') { var bw = s.bw || 4; pts.forEach(function (q) { var a = yy(Math.min(q.v, s.cap || q.v)), z = yy(0); el('rect', { x: x(q.d) - bw / 2 + (s.off || 0), y: Math.min(a, z), width: bw, height: Math.abs(z - a) || 1, fill: s.color }, g); }); }
        else if (s.kind === 'dots') { pts.forEach(function (q) { el('circle', { cx: x(q.d), cy: yy(q.v), r: s.r || 3.5, fill: s.hollow ? C.surface : s.color, stroke: s.hollow ? s.color : C.surface, 'stroke-width': 1.5 }, g); }); }
        else if (pts.length) {
          var dp = ''; pts.forEach(function (q, i) { var brk = !i || (s.gap && (D(q.d) - D(pts[i - 1].d)) / 864e5 > s.gap); dp += (brk ? 'M' : 'L') + x(q.d).toFixed(1) + ',' + yy(q.v).toFixed(1); });
          if (s.gap) pts.forEach(function (q, i) { var lone = (!i || (D(q.d) - D(pts[i - 1].d)) / 864e5 > s.gap) && (i === pts.length - 1 || (D(pts[i + 1].d) - D(q.d)) / 864e5 > s.gap); if (lone) el('circle', { cx: x(q.d), cy: yy(q.v), r: 2.6, fill: s.color }, g); });
          el('path', { d: dp, fill: 'none', stroke: s.color, 'stroke-width': s.w || 1.6, 'stroke-dasharray': s.dash || '', 'stroke-linejoin': 'round', 'stroke-linecap': 'round', opacity: s.opacity || 1 }, g);
          /* 28-Oct-2026: a dot on chosen readings (s.dotAt), and the reading written above each point (s.ptLabel, Richard: "Put the % above each reading") */
          if (s.dotAt) pts.forEach(function (q) { if (s.dotAt(q)) el('circle', { cx: x(q.d), cy: yy(q.v), r: s.dotR || 3.2, fill: s.color, stroke: C.surface, 'stroke-width': 1.2 }, g); });
          if (s.ptLabel) pts.forEach(function (q) { var lb = s.ptLabel(q); if (!lb) return; txt(g, Math.max(L + 12, Math.min(W - R - 12, x(q.d))), Math.max(9, yy(q.v) - 7), lb, { 'text-anchor': 'middle', 'font-size': 9.5, 'font-weight': 700, fill: s.color, halo: true }); });
          if (s.endLabel) { var q = pts[pts.length - 1]; ends.push({ x: p.labelEdge ? W - R + 6 : x(q.d) + 6, y: yy(q.v) + 4, t: s.endLabel, c: s.color }); }
        }
      });
      /* PMSD-MONTHVALS-2026-11-18: the month-end values, on the lines that ask for them (s.mvals) */
      var mvl = [], nMon = Math.max(1, (D(d1) - D(d0)) / 864e5 / 30.4); p.series.forEach(function (s) { if (!s.mvals) return; var yy = s.axis === 'right' ? y2 : y; monthPts(s.pts, d0, d1).forEach(function (q) { mvl.push({ x: x(q.d), y: yy(q.v), v: (s.fmt || fmtN)(q.v), mom: q.mom, c: s.color }); }); });
      if (mvl.length) mvLabels(g, mvl, { x0: L, x1: W - R, y0: 2, y1: p.h - 2, side: (W - L - R) / nMon >= 64, skipR: 6, occ: mkOcc });
      /* round 2: end labels pushed apart so two lines ending close together never print on top of each other */
      var gapE = p.labelGap || 12; ends.forEach(function (e) { e.y = Math.max(10, e.y); }); ends.sort(function (a, b) { return a.y - b.y; }); for (var ei = 1; ei < ends.length; ei++) if (ends[ei].y - ends[ei - 1].y < gapE) ends[ei].y = ends[ei - 1].y + gapE;
      if (ends.length && ends[ends.length - 1].y > p.h + 8) { var sh = ends[ends.length - 1].y - (p.h + 8); ends.forEach(function (e) { e.y -= sh; }); for (var ej = ends.length - 2; ej >= 0; ej--) if (ends[ej + 1].y - ends[ej].y < gapE) ends[ej].y = ends[ej + 1].y - gapE; }
      ends.forEach(function (e) { txt(g, e.x, e.y, e.t, { fill: e.c, 'font-size': p.labelSize || 10.5, 'font-weight': 600, halo: true }); });
      (p.thresholds || []).forEach(function (th) { if (th.noline) return; el('line', { x1: L, x2: W - R, y1: y(th.v), y2: y(th.v), stroke: th.color, 'stroke-width': 1.2, 'stroke-dasharray': '5 3' }, g); if (th.label) txt(g, L + 4, y(th.v) - 3, th.label, { fill: th.color, 'font-size': 10, halo: true }); });
      (p.rightLabels || []).forEach(function (rl) { txt(g, W - R + 8, Math.max(10, Math.min(p.h - 2, y(rl.v))) + 4 + (rl.dy || 0), rl.text, { fill: rl.color || C.ink2, 'font-size': 10.5, 'font-weight': 600 }); });
      if (p.title) { el('rect', { x: L, y: y0 - 20, width: W - L - R, height: 19, fill: C.bg2 }, svg); el('line', { x1: L, x2: L, y1: y0 - 20, y2: y0 - 1, stroke: C.ink3, 'stroke-width': 3 }, svg); txt(svg, L + 7, y0 - 6, p.title, { fill: C.ink, 'font-size': p.title.length > 120 ? 10.5 : 11.5, 'font-weight': 600 }); }
      el('line', { x1: L, x2: W - R, y1: p.h, y2: p.h, stroke: C.border }, g);
      y0 += p.h + gap;
    });
    /* round 2: every month labelled where there is room (else each quarter), with the year on January and on the first label */
    if (mode === 'my') { var stepM = pxm >= 46 ? 1 : pxm >= 28 ? 2 : 3;   /* 29-Oct-2026 (Richard, 17-Oct: "each month listed"): from 28 pixels a month, every month is named, the quarter-ends with their year */
      ticks.forEach(function (t) { var dt = D(t), mo = dt.getUTCMonth(), qe = ME ? mo % 3 === 2 : mo % 3 === 0; if (stepM === 3 && !qe) return;
        txt(svg, x(t), H - 7, MON[mo] + (stepM === 1 || qe ? '-' + String(dt.getUTCFullYear()).slice(2) : ''), { 'text-anchor': 'middle', 'font-size': stepM === 2 ? 10 : 11, fill: qe ? C.ink : C.ink2, 'font-weight': qe ? 650 : 400 }); }); }
    else if (mode === 'every') { var every = opts.tickEvery, firstLab = true;
      ticks.forEach(function (t) { var d = D(t); if (d.getUTCMonth() % every !== 0) return; var yr = d.getUTCMonth() === 0 || firstLab; firstLab = false; txt(svg, x(t), H - 6, MON[d.getUTCMonth()] + (yr ? ' ' + d.getUTCFullYear() : ''), { 'text-anchor': 'middle', 'font-size': 10, fill: yr ? C.ink2 : C.ink3, 'font-weight': yr ? 600 : 400 }); }); }
    else monthLabels(svg, ticks.map(function (t) { return { x: x(t), d: t }; }), H, mode);
    var cross = el('line', { x1: 0, x2: 0, y1: T, y2: H - 18, stroke: C.ink3, 'stroke-width': 1, 'stroke-dasharray': '2 2', opacity: 0 }, svg);
    var tip = document.createElement('div'); tip.className = 'tip'; tip.style.display = 'none'; container.style.position = 'relative'; container.appendChild(tip);
    svg.addEventListener('mousemove', function (ev) {
      var r = svg.getBoundingClientRect(), px = (ev.clientX - r.left) * (W / r.width);
      if (px < L || px > W - R) { cross.setAttribute('opacity', 0); tip.style.display = 'none'; return; }
      var t = new Date(D(d0).getTime() + (px - L) / (W - L - R) * span).toISOString().slice(0, 10);
      cross.setAttribute('x1', px); cross.setAttribute('x2', px); cross.setAttribute('opacity', 1);
      var h = '<b>' + fmtDY(t) + '</b>';
      opts.panels.forEach(function (p) { p.series.forEach(function (s) { if (!s.label) return; if (s.kind === 'stacked') { var sq = s.pts.filter(function (q) { return q.d <= t; }); if (!sq.length) return; var lq = sq[sq.length - 1]; h += '<div>' + esc(s.label) + ' <span class="mut">(' + fmtD(lq.d) + ')</span>: ' + s.layers.map(function (Ly) { return '<span style="color:' + (Ly.tip || '#fff') + '">' + esc(Ly.label) + ' ' + (lq[Ly.k] || 0) + (s.unit || '') + '</span>'; }).join(', ') + '</div>'; return; } var pts = s.pts.filter(function (q) { return q.v != null && q.d <= t; }); if (!pts.length) return; var q = pts[pts.length - 1]; h += '<div><span style="color:' + s.color + '">&#9679;</span> ' + esc(s.label) + ': ' + esc((s.fmt || String)(q.v)) + (q.d !== t ? ' <span class="mut">(' + fmtD(q.d) + ')</span>' : '') + '</div>'; }); });
      tip.innerHTML = h; tip.style.display = 'block'; tip.style.left = Math.max(0, Math.min(ev.clientX - r.left + 14, r.width - 290)) + 'px'; tip.style.top = (ev.clientY - r.top + 10) + 'px';
    });
    svg.addEventListener('mouseleave', function () { cross.setAttribute('opacity', 0); tip.style.display = 'none'; });
    return svg;
  }

  /* ------------------------------------------------------------------ the distance ladder: one row per Sell Criterion, nearest first.
     28-Oct-2026 (Richard): "Put numbers above the "dots""; "show an arrow displaying the direction of movement in the criteria/check
     in question, and colour code (dark red/grey/green) accordingly, to communicate the "trend""; "today's value ... should be most
     prominent visual but its the opposite. Fix it". Today's value is now the large filled dot with the largest number; the reading
     the rule decides on is a ring; the arrow under the track runs from the last month-end's reading to today's value (D-PMS-V4-101). */
  var TREND = { away: '#1a7f37', towards: '#a40e26', flat: '#8b949e' };
  var ME_COL = { m3: '#9aabbf', m1: '#6a819c', m0: '#3b5675' };   /* the three month-ends, oldest palest, on every row */
  var NOREAD = { C1: 'No Industry RS reading on the day this rule reads it.', C2: 'No reading: the relative 200D MA needs at least 150 days of prices.',
    C3s: 'No Sector RS reading at the month-end.', C34: 'No Stock RS reading at the month-end: Stock RS needs about a year (253 sessions) of prices.',
    C4b: 'No Net Upgrade Breadth reading at the month-end.', C5: 'No reading: the 52-week high of relative price needs about 200 days of prices.' };
  function stateCol(st) { return st === 'fires' ? C.red : st === 'near' ? C.amber : st === 'info' ? C.neutral : C.ink; }
  function markOf(r, k) { return r.marks.filter(function (q) { return q.kind === k; })[0] || null; }
  function todayMark(r) { var t = markOf(r, 'today'); if (t && t.v != null) return t; var l = markOf(r, 'latest'); return (r.ruleIsToday && l && l.v != null) ? l : null; }
  function trendOf(r) {
    var a = markOf(r, 'tf') || markOf(r, 'm1'), b = todayMark(r) || markOf(r, 'latest');
    if (!a || !b || a.v == null || b.v == null) return null;
    var dv = b.v - a.v, away = r.triggerSide === 'below' ? dv > 0 : dv < 0;
    return { from: a.v, to: b.v, dv: dv, kind: Math.abs(dv) < 0.03 * (r.hi - r.lo) ? 'flat' : away ? 'away' : 'towards' };
  }
  function ladder(container, rows, opts) {
    opts = opts || {}; var W = opts.width || container.clientWidth || 900, LW = opts.labelWidth || 330, RW = opts.rightWidth || 300, rh = 100;
    var H = rows.length * rh + 6;
    var svg = el('svg', { width: W, height: H, viewBox: '0 0 ' + W + ' ' + H, style: 'display:block;max-width:100%;font-family:Segoe UI,system-ui,sans-serif' }, container);
    rows.forEach(function (r, i) {
      var top = 3 + i * rh, yT = top + 66, x0 = LW, x1 = W - RW;
      var x = function (v) { return x0 + (Math.max(r.lo, Math.min(r.hi, v)) - r.lo) / (r.hi - r.lo) * (x1 - x0); };
      var g = el('g', {}, svg);
      el('rect', { x: 0, y: top, width: W, height: rh, fill: i % 2 ? C.bg2 : C.surface }, g);
      var words = r.label.split(' '), l1 = [], l2 = []; words.forEach(function (w) { ((l1.join(' ') + ' ' + w).length <= 46 && !l2.length ? l1 : l2).push(w); });
      txt(g, 10, top + 27, l1.join(' '), { fill: C.ink, 'font-size': 12, 'font-weight': 600 });
      if (l2.length) txt(g, 10, top + 41, l2.join(' '), { fill: C.ink, 'font-size': 12, 'font-weight': 600 });
      if (r.sub) txt(g, 10, top + (l2.length ? 55 : 41), r.sub, { fill: C.ink3, 'font-size': 10 });
      var info = r.state === 'info', zc = info ? C.neutral : C.red, nf = r.nfmt || r.fmt || String;
      el('line', { x1: x0, x2: x1, y1: yT, y2: yT, stroke: C.border, 'stroke-width': 6, 'stroke-linecap': 'round' }, g);
      var zx0 = r.triggerSide === 'below' ? x0 : x(r.trigger), zx1 = r.triggerSide === 'below' ? x(r.trigger) : x1;
      el('line', { x1: zx0, x2: zx1, y1: yT, y2: yT, stroke: zc, 'stroke-width': 6, 'stroke-linecap': 'round', opacity: 0.35 }, g);
      el('line', { x1: x(r.trigger), x2: x(r.trigger), y1: yT - 10, y2: yT + 10, stroke: zc, 'stroke-width': 2 }, g);
      txt(g, x(r.trigger), yT + 31, 'sells at ' + (r.fmt || String)(r.trigger), { 'text-anchor': 'middle', 'font-size': 9.5, fill: zc });
      if (r.trigger2 != null) { el('line', { x1: x(r.trigger2), x2: x(r.trigger2), y1: yT - 10, y2: yT + 10, stroke: zc, 'stroke-width': 2, 'stroke-dasharray': '3 2' }, g); txt(g, x(r.trigger2), yT + 31, 'and at ' + (r.fmt || String)(r.trigger2), { 'text-anchor': 'middle', 'font-size': 9.5, fill: zc }); }
      var en = markOf(r, 'entry'), la = markOf(r, 'latest');
      if (en && la && en.v != null && la.v != null) el('line', { x1: x(en.v), x2: x(la.v), y1: yT, y2: yT, stroke: C.ink2, 'stroke-width': 1.5 }, g);
      /* the trend arrow, under the track: from the previous month-end's reading to today's value */
      var tr = trendOf(r);
      if (tr) {
        var ax0 = x(tr.from), ax1 = x(tr.to), ac = TREND[tr.kind], ya = yT + 16, sg_ = ax1 >= ax0 ? 1 : -1, ag = el('g', {}, g);
        el('title', {}, ag).textContent = 'From ' + nf(tr.from) + ' at the ' + fmtD(r.m1d || '') + ' month-end to ' + nf(tr.to) + ' today: ' + (tr.kind === 'flat' ? 'little change' : tr.kind === 'away' ? 'moving away from the selling zone' : 'moving towards the selling zone');
        if (Math.abs(ax1 - ax0) >= 11) { el('line', { x1: ax0, x2: ax1 - sg_ * 7, y1: ya, y2: ya, stroke: ac, 'stroke-width': 2.6, 'stroke-linecap': 'round' }, ag); el('path', { d: 'M' + ax1.toFixed(1) + ',' + ya + ' l' + (-sg_ * 9) + ',-5.5 l0,11 Z', fill: ac }, ag); }
        else el('line', { x1: ax1 - 7, x2: ax1 + 7, y1: ya, y2: ya, stroke: ac, 'stroke-width': 2.6, 'stroke-linecap': 'round' }, ag);
      }
      /* the dots, today's value drawn last and largest; each with its number above it */
      /* 29-Oct-2026 (Richard, 09:07: "For the 2x grey dots, put the date (e.g. 30-Jun, 31-Aug) above/near each dot's number, and colour them
         slightly differently universally. Show the last 2 month end values in a similar manner"): each month-end dot carries its date and its
         own colour on every row, darker for a later month-end (ME_COL); the last month-end is added on every row; on a row read at the
         month-end it is the ring that decides the sale, which now carries its date too */
      var tm = todayMark(r), labs = [], meRule = /^(C3s|C34|C4b|C5)$/.test(r.id), dOf = opts.me || {};
      ['m3', 'm1', 'm0', 'entry', 'latest', 'today'].forEach(function (k) {
        var q = markOf(r, k); if (!q || q.v == null) return;
        if (k === 'latest' && q === tm) return;
        if (k === 'm0' && meRule) return;
        var cx = x(q.v);
        if (k === 'entry') { el('circle', { cx: cx, cy: yT, r: 5.5, fill: C.surface, stroke: C.entry, 'stroke-width': 2 }, g); labs.push({ x: cx, t: nf(q.v), pri: 2, col: C.entry, fs: 10, fw: 600 }); }
        else if (k === 'latest') { var lc = stateCol(r.state); el('circle', { cx: cx, cy: yT, r: 5.5, fill: C.surface, stroke: lc, 'stroke-width': 2.4 }, g); labs.push({ x: cx, t: nf(q.v) + (meRule && dOf.m0 ? ' (' + fmtD(dOf.m0) + ')' : ''), pri: 1, col: lc, fs: 10.5, fw: 650 }); }
        else { el('circle', { cx: cx, cy: yT, r: 4, fill: ME_COL[k], stroke: C.surface, 'stroke-width': 1 }, g); labs.push({ x: cx, num: nf(q.v), dts: dOf[k] ? [fmtD(dOf[k])] : [], t: nf(q.v) + (dOf[k] ? ' (' + fmtD(dOf[k]) + ')' : ''), pri: 3, col: ME_COL[k], fs: 10, fw: 600 }); }
      });
      if (tm) { var tc = stateCol(r.todayState || r.state), tx = x(tm.v);
        el('circle', { cx: tx, cy: yT, r: 9, fill: tc, stroke: C.surface, 'stroke-width': 2.2 }, g);
        el('circle', { cx: tx, cy: yT, r: 11, fill: 'none', stroke: tc, 'stroke-width': 1, opacity: 0.45 }, g);
        labs.push({ x: tx, t: nf(tm.v), pri: 0, col: tc, fs: 13, fw: 750 }); }
      /* the numbers: today's first and nearest its dot; the rest on the first row above where they do not overlap */
      var tiers = [yT - 15, yT - 27, yT - 38, yT - 49, yT - 60], placed = [[], [], [], [], []];
      /* two month-end dots with the same number on the same spot share one label, with both dates (Alfen's Industry RS) */
      var mel = labs.filter(function (lb) { return lb.num != null; }), keep = [];
      mel.forEach(function (lb) { var o = keep.filter(function (k) { return k.num === lb.num && Math.abs(k.x - lb.x) < 6; })[0]; if (o) { o.dts = o.dts.concat(lb.dts); o.t = o.num + ' (' + o.dts.join(', ') + ')'; } else keep.push(lb); });
      labs = labs.filter(function (lb) { return lb.num == null; }).concat(keep);
      labs.sort(function (a, b) { return a.pri - b.pri; }).forEach(function (lb) {
        lb.w = String(lb.t).length * lb.fs * 0.6 + 6;
        lb.x = Math.max(x0 + lb.w / 2 - 4, Math.min(x1 - lb.w / 2 + 4, lb.x));   /* placed where it will be written, so the overlap test is true */
        /* the same number on the same spot is written once (Alfen's Industry RS: 59 at purchase and at two month-ends) */
        if (placed.some(function (tier) { return tier.some(function (o) { return o.t === lb.t && Math.abs(o.x - lb.x) < 6; }); })) return;
        var ti = 0; for (; ti < tiers.length; ti++) { if (!placed[ti].some(function (o) { return Math.abs(o.x - lb.x) < (o.w + lb.w) / 2; })) break; }
        if (ti >= tiers.length) { /* every row of labels is taken here: put it on the top row, beside the labels already there */
          ti = tiers.length - 1; var R_ = placed[ti].reduce(function (a, o) { return Math.max(a, o.x + o.w / 2); }, -1e9), L_ = placed[ti].reduce(function (a, o) { return Math.min(a, o.x - o.w / 2); }, 1e9);
          lb.x = R_ + 6 + lb.w / 2 <= x1 + 4 ? R_ + 6 + lb.w / 2 : L_ - 6 - lb.w / 2; }
        placed[ti].push(lb);
        txt(g, Math.max(x0 + lb.w / 2 - 4, Math.min(x1 - lb.w / 2 + 4, lb.x)), tiers[ti] - (lb.pri === 0 && ti === 0 ? 1 : 0), String(lb.t), { 'text-anchor': 'middle', 'font-size': lb.fs, 'font-weight': lb.fw, fill: lb.col, halo: true });
      });
      var col = stateCol(r.state);
      /* round 3 (17-Oct-2026): the right-hand readings are short sentences, wrapped to the column */
      var wrap = function (s, n) { var out = [], cur = ''; String(s || '').split(' ').forEach(function (w) { if ((cur + ' ' + w).trim().length > n && cur) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }); if (cur) out.push(cur); return out; };
      var n1 = Math.floor((RW - 16) / 6.4), n2 = Math.floor((RW - 16) / 5.3), ty = top + 19;
      var l1s = wrap(r.text, n1).slice(0, 3), l2s = wrap(info ? 'Information only: the 10-day stop-loss rule decides the sale.' : r.text2, n2).slice(0, Math.max(2, 5 - l1s.length));
      l1s.forEach(function (l) { txt(g, x1 + 12, ty, l, { fill: col, 'font-size': 11.5, 'font-weight': 700 }); ty += 13; });
      l2s.forEach(function (l) { txt(g, x1 + 12, ty, l, { fill: info ? C.neutral : C.ink2, 'font-size': 10 }); ty += 12; });
    });
    return svg;
  }
  /* the key under the ladder, in plain words with the actual dates (Richard: "three month-ends back, then the previous month-end"
     and "the reading the rule acts on (red when met, amber when within reach)" were unclear) */
  function ladderKey(m) {
    var d = function (s) { return s ? fmtDY(s) : 'n/a'; }, t1 = m.tranches.length ? m.tranches.slice().sort(function (a, b) { return a.tranche_number - b.tranche_number; })[0] : null;
    var sw = function (inner) { return '<span class="lk">' + inner + '</span>'; };
    return [
      sw('<svg width="26" height="22"><circle cx="13" cy="11" r="8" fill="#1f2328" stroke="#fff" stroke-width="2"/><circle cx="13" cy="11" r="10" fill="none" stroke="#1f2328" stroke-width="1" opacity=".45"/></svg><span><b>Today\'s value</b> (' + d(m.asof) + '), the large dot with the large number: <b style="color:' + C.red + '">red</b> if today\'s readings would give a sell signal, <b style="color:' + C.amber + '">amber</b> if close, black if no sell signal</span>'),
      sw('<svg width="26" height="22"><circle cx="13" cy="11" r="5.5" fill="#fff" stroke="#1f2328" stroke-width="2.4"/></svg><span><b>The reading that decides a sale:</b> Friday ' + d(m.lastFriday) + ' for a row read each Friday; the ' + d(m.lastME) + ' month-end for a row read at the month-end. Coloured as above. For a tranche\'s 10-day stop-loss rule row and the 30% level row the rule reads each day\'s close, so today\'s value is the deciding reading</span>'),
      sw('<svg width="34" height="22"><circle cx="6" cy="11" r="4" fill="' + ME_COL.m3 + '"/><circle cx="17" cy="11" r="4" fill="' + ME_COL.m1 + '"/><circle cx="28" cy="11" r="4" fill="' + ME_COL.m0 + '"/></svg><span><b>Month-end dots, each with its date:</b> the readings at the ' + d(m.me3) + ' (palest), ' + d(m.me1) + ' and ' + d(m.me0) + ' (darkest) month-ends. On a row read at the month-end, the ' + d(m.me0) + ' reading is the ring that decides a sale, so it is shown as the ring, with its date</span>'),
      t1 ? sw('<svg width="26" height="22"><circle cx="13" cy="11" r="5.5" fill="#fff" stroke="' + C.entry + '" stroke-width="2"/></svg><span><b>Purple ring:</b> the reading when tranche 1 was bought' + (t1 ? ' (' + d(t1.entry_date) + ')' : '') + '</span>') : '',
      sw('<svg width="26" height="22"><line x1="3" x2="17" y1="11" y2="11" stroke="' + TREND.away + '" stroke-width="2.6"/><path d="M24,11 l-8,-5 l0,10 Z" fill="' + TREND.away + '"/></svg><span><b>Arrow:</b> the move from the ' + d(m.trendFrom) + ' month-end to today: <b style="color:' + TREND.away + '">green</b> away from the selling zone, <b style="color:' + TREND.towards + '">dark red</b> towards it, <b style="color:' + TREND.flat + '">grey</b> little change (under 3% of the row\'s scale)</span>'),
      sw('<svg width="26" height="22"><line x1="3" x2="23" y1="11" y2="11" stroke="rgba(207,34,46,.35)" stroke-width="6" stroke-linecap="round"/></svg><span><b>Red band:</b> the selling zone, up to the red line that sells</span>')
    ].join('');
  }

  /* ------------------------------------------------------------------ PMS-SLCHARTS-2026-11-14: item 10, "Distance from SLs", as charts
     (Richard, 13-Nov-2026 12:37 UK: "rather than showing as a line bar for each SL, show on a relevant chart. E.g. RS Stop Losses, show on
     one RS chart. Then a 200D MA Rel chart. Then a SP chart for Rel against 52W Rel high, etc."; "They can show the L3M on x-axis by
     default but can be toggle-able (all with same toggle). You can show all the current visual info on these new charts; so they are just
     a change in display, not adding/removing content"; "Get the entire "10. Distance from SLs" ... to fit onto one page, no scrolling";
     D-MD-TM-11). The rows are the ladder's own (m.rows), plus the 200-day line rule's row on every stock (row200; Question 3 = A), so
     every reading, colour and sentence is the ladder's; each row's marks now sit on a time chart of its own measure. One time switch for
     all five charts: L1M, L3M (the default), L6M, L1Y. The ladder (ladder, ladderKey) stays in this file, unused, as a fallback. */
  var SL_WIN = { L1M: 31, L3M: 92, L6M: 183, L1Y: 366 };
  window.PMS_SL_WIN = window.PMS_SL_WIN || 'L3M';
  function slAt(a, d) { var v = null; for (var i = 0; i < (a || []).length; i++) { if (a[i][0] <= d) v = a[i][1]; else break; } return v; }
  /* the 200-day line rule (D-PMS-V4-168), measured as the ladder measures a Speculative Bet's stop-loss: the close against the stop-loss */
  function row200(m) {
    var C2 = m.H.core200, R2 = (m.H.reading || {}).core_200d || {};
    if (!C2 || !C2.pts || !C2.pts.length) return null;
    var rule = !!C2.rule_for_this_holding, dl = function (d) { return lastOnOrBefore(m.daily, 'd', d); };
    var dAbove = function (d) { if (!d) return null; var s = slAt(C2.pts, d), c = dl(d); return (s != null && c && c.c) ? (c.c - s) / c.c : null; };
    var cNow = (dl(m.asof) || {}).c, now = dAbove(m.asof);
    var maNow = C2.ma_level != null ? C2.ma_level : slAt(C2.ma_pts, m.asof), stNow = C2.stop_level != null ? C2.stop_level : slAt(C2.pts, m.asof);
    var aboveMa = (maNow != null && cNow) ? (cNow - maNow) / cNow : null, bw = bufWords(C2.buffer_pct) || '6%';
    var st = !rule ? 'info' : C2.state === 'exit_confirmed' ? 'fires' : (C2.state === 'triggered' || (aboveMa != null && aboveMa <= 0.03)) ? 'near' : 'clear';
    var t1 = m.tranches.slice().sort(function (a, b) { return a.tranche_number - b.tranche_number; })[0];
    var text = !rule ? (now == null ? 'No reading.' : 'The share price is ' + Math.round(Math.abs(now) * 100) + '% ' + (now >= 0 ? 'above' : 'below') + ' the 200-day line\'s stop-loss.')
      : C2.state === 'exit_confirmed' ? 'Sell signal: exit confirmed' + (R2.exit_confirmed_date ? ' on ' + fmtD(R2.exit_confirmed_date) : '') + (R2.session_due ? '; the rule sells every Core tranche at the Tuesday session of ' + fmtD(R2.session_due) + '.' : '.')
      : C2.state === 'triggered' ? 'Testing, day ' + (C2.day_of_run != null ? C2.day_of_run : '?') + ' of 10: it closed at or below the 200D MA, and the 10-day stop-loss rule decides.'
      : now == null ? 'No reading.' : 'The share price can fall a further ' + Math.round(now * 100) + '% before it reaches the stop-loss.';
    return { id: 'L200', label: 'The 200-day line rule: the share price against the absolute 200D MA less ' + bw, sub: rule ? 'the 10-day stop-loss rule on the 200-day line; sells every Core tranche' : 'information: not this class\'s selling rule',
      lo: -0.2, hi: 0.3, trigger: 0, triggerSide: 'below', fmt: pct0, nfmt: pct0, state: st, todayState: st, ruleIsToday: true, m1d: m.trendFrom, dist: now == null ? 9 : now / 0.5,
      marks: [{ v: t1 ? dAbove(t1.entry_date) : null, kind: 'entry' }, { v: dAbove(m.me3), kind: 'm3' }, { v: dAbove(m.me1), kind: 'm1' }, { v: dAbove(m.me0), kind: 'm0' }, { v: dAbove(m.trendFrom), kind: 'tf' }, { v: now, kind: 'latest' }],
      text: text, text2: rule ? 'The 200D MA is ' + (maNow != null ? fpx(maNow) : 'n/a') + ' and the stop-loss ' + (stNow != null ? fpx(stNow) : 'n/a') + (aboveMa != null ? '; the price is ' + Math.round(Math.abs(aboveMa) * 100) + '% ' + (aboveMa > 0 ? 'above' : 'at or below') + ' the MA.' : '.')
        : 'Information only: the 200-day line rule is not a selling rule for this holding' + (m.core ? ' (a Core Investment is sold only by Sell Criteria 1, 2 and 3)' : '') + '. Its stop-loss is ' + (stNow != null ? fpx(stNow) : 'n/a') + ', the 200D MA ' + (maNow != null ? fpx(maNow) : 'n/a') + '.' };
  }
  var SL_ORDER = { fires: 0, near: 1, clear: 2, info: 3 };
  function slWrap(s, n) { var out = [], cur = ''; String(s || '').split(' ').forEach(function (w) { if ((cur + ' ' + w).trim().length > n && cur) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }); if (cur) out.push(cur); return out; }
  function slTri(g, ax, ay, up, col) { el('path', { d: up ? 'M' + (ax - 4.5) + ',' + (ay + 3.5) + ' l4.5,-8 l4.5,8 Z' : 'M' + (ax - 4.5) + ',' + (ay - 4.5) + ' l4.5,8 l4.5,-8 Z', fill: col }, g); }
  /* today's number beside its large dot: to its left on its own line first, else above or below, never on top of another label */
  function slTodayLab(put, g, tx, tyy, t_, tc, tr, X1) {
    var w_ = String(t_).length * 7.3 + 4 + (tr ? 13 : 0);
    [[tx - 13 - w_ / 2, tyy + 4.5], [tx - 4 - w_ / 2, tyy - 11], [tx - 4 - w_ / 2, tyy + 22], [tx - 13 - w_ / 2, tyy - 22], [tx - 13 - w_ / 2, tyy + 30]].some(function (c) {
      var xl = Math.min(X1 - w_ / 2 - 1, c[0]), yy = c[1]; if (!put(xl, yy, w_, 13)) return false;
      txt(g, xl - (tr ? 6.5 : 0), yy, String(t_), { 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 750, fill: tc, halo: true });
      if (tr) slTri(g, xl + w_ / 2 - 6, yy - 5, tr.dv > 0, TREND[tr.kind]);
      return true; });
  }
  function slCharts(host, m, opts) {
    opts = opts || {}; host.innerHTML = '';
    var win = SL_WIN[window.PMS_SL_WIN] ? window.PMS_SL_WIN : 'L3M', d1 = m.asof, d0 = addDays(d1, -SL_WIN[win]), dPre = addDays(d0, -12);
    /* the one time switch, above the five charts */
    var bar = opts.barHost || document.createElement('div'); bar.className = 'slbar'; if (!opts.barHost) host.appendChild(bar);
    bar.innerHTML = '<span class="mut">Time on every chart:</span>';
    Object.keys(SL_WIN).forEach(function (k) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = k; b.className = 'slw' + (k === win ? ' on' : ''); b.setAttribute('data-slw', k);
      b.title = k === 'L3M' ? 'The last 3 months (the default)' : 'The last ' + { L1M: 'month', L6M: '6 months', L1Y: 'year' }[k];
      b.onclick = function () { window.PMS_SL_WIN = k; slCharts(host, m, opts); }; bar.appendChild(b);
    });
    var W = opts.width || host.clientWidth || 1100, LW = W >= 1150 ? 176 : 138, RW = Math.min(470, Math.round(W * 0.34)), L = LW + 44, X1 = W - RW - 16;
    var span = (D(d1) - D(d0)) || 1, x = function (s) { return L + (D(s) - D(d0)) / span * (X1 - L); };
    var inW = function (d) { return !!d && d >= d0 && d <= d1; };
    var R_ = {}; m.rows.forEach(function (r) { R_[r.id] = r; });
    var r200 = m.core ? null : row200(m), e0 = m.e,   /* AL-2026-12-07: the 200-day line rule is retired for a Core Investment (Part A rule 26): no row */ t1 = m.tranches.slice().sort(function (a, b) { return a.tranche_number - b.tranche_number; })[0];
    var ser = function (arr, k) { return arr.filter(function (q) { return q[k] != null && q.d >= dPre; }).map(function (q) { return { d: q.d, v: q[k] }; }); };
    var serP = function (a) { return (a || []).filter(function (q) { return q[0] >= dPre; }).map(function (q) { return { d: q[0], v: q[1] }; }); };
    var rsW = m.rs.filter(function (q) { return q.k !== 'o'; });
    var minN = function (a, b) { var v = [a, b].filter(function (z) { return z != null; }); return v.length ? Math.min.apply(null, v) : null; };
    var SSm = (m.H.ss || {}).metrics || {}, bdS = {}, bdP = {};
    ((SSm.sales || {}).breadth_daily || []).forEach(function (q) { if (q.v != null) bdS[q.d] = q.v; }); ((SSm.tp || {}).breadth_daily || []).forEach(function (q) { if (q.v != null) bdP[q.d] = q.v; });
    var nubD = Object.keys(bdS).concat(Object.keys(bdP)).filter(function (d, i, a) { return a.indexOf(d) === i; }).sort().map(function (d) { return { d: d, v: minN(bdS[d], bdP[d]), s: bdS[d], p: bdP[d] }; }).filter(function (q) { return q.v != null; });
    var nubM = m.nub.map(function (q) { return { d: q.d, v: minN(q.sales, q.tp), s: q.sales, p: q.tp }; }).filter(function (q) { return q.v != null; });
    var pc = function (v) { return v == null ? 'n/a' : br((v * 100).toFixed(1) + '%'); };
    var c1 = m.c('C1') || {}, c2 = m.c('C2') || {}, c3 = m.c('C3') || {}, c4 = m.c('C4') || {}, c5 = m.c('C5') || {};
    /* the date of each row's reading that decides (the ring): a Friday or a month-end, as the rule reads it */
    var readDay = { C1: c1.reading_day, C2: c2.reading_day, C3s: c3.reading_day, C34: c3.reading_day, C4b: c4.reading_day, C5: c5.reading_day };
    var P = [];
    P.push({ k: 'rs', title: 'Relative strength', sub: m.partA ? 'Sector RS and Stock RS at the month-end (Sell Criteria 1 and 2); Industry RS for information' : 'Industry RS read each Friday; Sector RS and Stock RS at the month-end; each sells the whole holding', rows: ['C1', 'C3s', 'C34'], h: 146,
      series: [{ pts: ser(rsW, 'ind'), color: C.industry, label: 'Industry RS', fmt: String }, { pts: ser(rsW, 'sec'), color: C.sector, label: 'Sector RS', fmt: String }, { pts: ser(rsW, 's'), color: C.stock, label: 'Stock RS', fmt: String }],
      rowColor: { C1: C.industry, C3s: C.sector, C34: C.stock }, dom: [0, 100], ticks: [0, 30, 50, 70, 100], yFmt: String, zone: m.partA ? null : { v: 30 },
      lines: [{ v: 70, color: C.stock, label: 'Stock RS 70: sells with Sector RS below 50' }, { v: 50, color: C.sector, label: 'Sector RS 50: sells with Stock RS below 70; Stock RS 50: sells with SS Breadth below zero' }].concat(m.partA ? [] : [{ v: 30, color: C.industry, label: 'Industry RS 30: sells' }]) });
    P.push({ k: 'c2', title: 'The relative 200D MA: its change over the month', sub: (R_.C2 || {}).sub, rows: ['C2'], h: 68,
      series: [{ pts: ser(m.daily, 'slope'), color: C.ma, w: 1.8, label: 'Change over the month', fmt: pc }], rowColor: { C2: '#57606a' }, yFmt: function (v) { return br(Math.round(v * 1000) / 10 + '%'); }, zone: { v: 0 }, lines: [{ v: 0, color: C.red, label: '0: sells at 0 or below' }] });
    P.push({ k: 'c5', title: 'Relative price against its 52-week high', sub: (R_.C5 || {}).sub, rows: ['C5'], h: 68,
      series: [{ pts: ser(m.daily, 'rdh'), color: C.rel, w: 1.8, label: 'Relative price against its 52-week high', fmt: pct0 }], rowColor: { C5: C.rel }, yFmt: pct0, zone: { v: -0.25 }, lines: [{ v: -0.25, color: C.red, label: '25% below the high: sells when more than 25% below' }], capHi: 0.02 });
    if (m.partA) P = P.filter(function (q) { return q.k !== 'c2' && q.k !== 'c5'; });   /* AL-2026-12-07: old Sell Criteria 2 and 5 are retired for a Core Investment (Part A rule 26) */
    P.push({ k: 'c4b', title: 'Net Upgrade Breadth, the weaker of the two counts', sub: (R_.C4b || {}).sub, rows: ['C4b'], h: 68,
      series: [{ pts: nubD.filter(function (q) { return q.d >= dPre; }), color: C.tp, w: 1.6, label: 'Each stored weekday, the weaker of the two', fmt: pctS },
        { pts: nubM.filter(function (q) { return q.d >= addDays(d0, -40); }), color: C.tp, w: 1.2, dash: '4 3', label: 'Month-end reading, the weaker of the two', fmt: pctS, dots: true }],
      rowColor: { C4b: C.tp }, dom: [-1, 1], ticks: [-1, -0.5, 0, 0.5, 1], yFmt: pctS, zone: { v: 0 }, lines: [{ v: 0, color: C.red, label: '0: sells below zero, with Stock RS below 50' }] });
    /* the share price, its 30% levels and stop-loss lines; its rules (the 30% level, the 200-day line rule, a Speculative Bet's tranches) read each day's close */
    var pxRows = ['C6', 'L200'].concat(m.rows.filter(function (r) { return /^MA/.test(r.id); }).map(function (r) { return r.id; })).filter(function (id) { return id === 'L200' ? !!r200 : !!R_[id]; });
    var pxSer = [{ pts: ser(m.daily, 'c'), color: C.price, w: 1.8, label: 'Share price', fmt: fpx }];
    var lvg = {}; (m.H.levels || []).forEach(function (lv) { var k = lv.level.toFixed(4); (lvg[k] = lvg[k] || []).push(lv); });
    Object.keys(lvg).forEach(function (k) { var g = lvg[k], trs = g.map(function (z) { return z.tranche; }).sort(function (a, b) { return a - b; }), longest = g.slice().sort(function (a, b) { return b.pts.length - a.pts.length; })[0];
      var cs30 = trs.map(trCol);   /* PMSD-ITEM10-TRANCHE-COLOURS-2026-11-18 (Richard, 18-Nov-2026, "Q5 = Yes"): in each tranche's colour, alternating where shared */
      pxSer.push({ pts: serP(longest.pts), color: cs30[0], colors: cs30, ink: cs30[0], pri: (R_.C6 && R_.C6.state === 'info') ? 4 : 1, w: 1.6, dash: '3 3', label: '30% level, ' + trList(trs), fmt: fpx, end: fpx(g[0].level) + ': 30% level, ' + trList(trs) }); });
    if (r200) { var C2s = m.H.core200;
      pxSer.push({ pts: serP(C2s.ma_pts), color: MA_COL[200], pri: C2s.rule_for_this_holding ? 1 : 3, w: 1.3, label: 'The absolute 200D MA', fmt: fpx, end: fpx(C2s.ma_pts[C2s.ma_pts.length - 1][1]) + ': 200D MA' });
      pxSer.push({ pts: serP(C2s.pts), color: lighten(MA_COL[200], 0.7), ink: MA_COL[200], pri: C2s.rule_for_this_holding ? 0 : 3, w: 1.5, dash: '6 4', label: 'The 200-day line\'s stop-loss', fmt: fpx, end: fpx(C2s.pts[C2s.pts.length - 1][1]) + ': its stop-loss' + (C2s.rule_for_this_holding ? '' : ' (information)') }); }
    if (m.betLines) { var sgp = {};
      (m.H.stops || []).forEach(function (s) { var k = (s.stop_level || 0).toFixed(4) + '|' + s.stop_ma; (sgp[k] = sgp[k] || []).push(s); });
      Object.keys(sgp).forEach(function (k) { var g = sgp[k], lg = g.slice().sort(function (a, b) { return (b.pts || []).length - (a.pts || []).length; })[0], per = parseInt(g[0].stop_ma, 10), mc = MA_COL[per] || C.red;
        var trs = g.map(function (s) { var tr = m.tranches.filter(function (z) { return z.slot_label === s.type; })[0] || m.tranches.filter(function (z) { return z.entry_date === s.entry_date; })[0]; return tr ? tr.tranche_number : '?'; }).sort();
        var lp = (lg.line_pts || lg.pts || []), lm = (lg.line_ma_pts || lg.ma_pts || []);
        if (lm.length) pxSer.push({ pts: serP(lm), color: mc, pri: 0, w: 1.3, label: 'The ' + maName(g[0].stop_ma) + ', ' + trList(trs), fmt: fpx, end: fpx(lm[lm.length - 1][1]) + ': ' + maName(g[0].stop_ma) });
        var csl = trs.filter(function (t) { return t !== '?'; }).map(trCol);   /* PMSD-ITEM10-TRANCHE-COLOURS-2026-11-18: the stop-loss in its tranche's colour, as on chart 1 */
        if (lp.length) pxSer.push({ pts: serP(lp), color: csl[0] || mc, colors: csl.length > 1 ? csl : null, ink: csl[0] || mc, pri: 0, w: 1.6, dash: '6 4', label: 'The stop-loss, ' + trList(trs), fmt: fpx, end: fpx(lp[lp.length - 1][1]) + ': stop-loss, ' + trList(trs) }); }); }
    P.push({ k: 'px', title: 'The share price, its 30% levels and stop-loss lines', sub: 'each rule on this chart reads each day\'s close', rows: pxRows, h: Math.max(108, pxRows.length * 40), series: pxSer, price: true, yFmt: fpx });
    var rowOf = function (id) { return id === 'L200' ? r200 : R_[id]; };
    var n1 = Math.floor((RW - 36) / 6.35), n2 = Math.floor((RW - 36) / 6.25), n3 = Math.floor((RW - 36) / 5.4);
    var lastT2 = null, linesOf = function (r) {
      var col = stateCol(r.todayState || r.state), inf = r.state === 'info', out = [];
      slWrap(r.label, n1).slice(0, 2).forEach(function (l) { out.push({ t: l, fs: 10.5, fw: 650, c: C.ink }); });
      slWrap(r.text, n2).slice(0, 2).forEach(function (l) { out.push({ t: l, fs: 10.5, fw: 700, c: inf ? C.neutral : col }); });
      var t2n = String(r.text2 || '').replace(/[Tt]ranches? [0-9, and]+/g, '#');
      if (/^MA/.test(r.id) && t2n && t2n === lastT2) t2n = null; else lastT2 = t2n;   /* a second tranche on the same MA and stop-loss: its numbers are the first's, said once */
      if ((!inf || r.id === 'L200') && t2n !== null) slWrap(r.text2, n3).slice(0, 2).forEach(function (l) { out.push({ t: l, fs: 10, fw: 400, c: inf ? C.neutral : C.ink2 }); });
      return out; };
    P.forEach(function (p) { p.R = p.rows.map(rowOf).filter(Boolean).sort(function (a, b) { return (SL_ORDER[a.todayState || a.state] - SL_ORDER[b.todayState || b.state]) || (a.dist - b.dist); });
      p.urg = p.R.length ? p.R[0] : null; p.uk = p.urg ? SL_ORDER[p.urg.todayState || p.urg.state] * 100 + (p.urg.dist == null ? 9 : p.urg.dist) : 999;
      p.L = p.R.map(linesOf); var nl = p.L.reduce(function (a, x) { return a + x.length; }, 0);
      p.h = Math.max(p.h, Math.ceil(9 + (nl - 1) * 11.5 + 3.5 * (p.R.length - 1) + 3 - 14));
      if (p.k !== 'px' && p.R.every(function (r) { return r.state === 'info'; })) p.sub = 'Information only: the 10-day stop-loss rule decides the sale'; });
    P = P.filter(function (p) { return p.R.length; }).sort(function (a, b) { return a.uk - b.uk; });   /* nearest first, as the ladder was */
    var GAP = 22, TOP = 6;
    /* PMSD-SL-FULLHEIGHT-2026-11-18 (Richard, 17-Nov-2026: "Make 10. Distance from SLs take up the full height of a screen. It makes the charts easier to read"):
       the page passes the height one screen leaves once the section's title, time buttons and key are counted (opts.fitH); each chart grows in proportion to fill it */
    if (opts.fitH) { var sumH = P.reduce(function (a, p) { return a + p.h; }, 0), avail = opts.fitH - TOP - GAP * P.length + 8; if (avail > sumH) P.forEach(function (p) { p.h = Math.floor(p.h * avail / sumH); }); }
    var H = TOP + P.reduce(function (a, p) { return a + p.h + GAP; }, 0) - 8;
    /* PMSD-SL-LINKS-2026-11-18 (Richard, 17-Nov-2026: "For this section, for each test, and same for section 11, include a hyperlink to take me up to the relevant section above to see the item in focus in more depth") */
    var SLUP = { rs: ['#s2rs', '3. RS'], c2: ['#relma', '1. SP and MAs: the relative 200D MA'], c5: ['#s2', '2. Volume: relative price against its 52W high'], c4b: ['#s5', '6. Net Upgrade Breadth'], px: ['#s1', '1. SP and MAs'] };
    var svg = el('svg', { width: W, height: H, viewBox: '0 0 ' + W + ' ' + H, style: 'display:block;max-width:100%;font-family:Segoe UI,system-ui,sans-serif' }, host);
    var y0 = TOP, hov = [];
    P.forEach(function (p) {
      var g = el('g', { transform: 'translate(0,' + y0 + ')' }, svg), h = p.h;
      /* the scale: fixed for RS and Net Upgrade Breadth; else the window's own range, with the line that sells always in view */
      var vals = []; p.series.forEach(function (s) { s.pts.forEach(function (q) { if (q.d >= d0 && q.d <= d1 && q.v != null) vals.push(q.v); }); });
      (p.lines || []).forEach(function (ln) { vals.push(ln.v); });
      if (!p.price) p.R.forEach(function (r) { r.marks.forEach(function (q) { if (q.v == null) return; var dq = q.kind === 'm3' ? m.me3 : q.kind === 'm1' ? m.me1 : q.kind === 'm0' ? m.me0 : q.kind === 'tf' ? null : q.kind === 'entry' ? 'pin' : m.asof; if (dq === 'pin' || inW(dq)) vals.push(q.v); }); });
      if (p.price && t1) { var cE = lastOnOrBefore(m.daily, 'd', t1.entry_date); if (cE && cE.c != null && !inW(t1.entry_date)) vals.push(cE.c); }
      var lo = p.dom ? p.dom[0] : Math.min.apply(null, vals), hi = p.dom ? p.dom[1] : Math.max.apply(null, vals);
      if (!p.dom) { var pad_ = (hi - lo) * 0.1 || Math.abs(hi) * 0.05 || 0.01; lo -= pad_; hi += pad_; if (p.capHi != null) hi = Math.min(hi, p.capHi); }
      var y = function (v) { return h - (Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo) * h; };
      var col0 = p.urg ? stateCol(p.urg.todayState || p.urg.state) : C.ink3;
      /* left: the chart's name and how its rules read; a bar in the colour of its nearest rule */
      el('rect', { x: 0, y: -4, width: 3, height: h + 8, fill: col0 }, g);
      var ty = 12, tBox = []; slWrap(p.title, LW > 150 ? 24 : 19).slice(0, 3).forEach(function (l) { txt(g, 10, ty, l, { fill: C.ink, 'font-size': 12, 'font-weight': 650 }); tBox.push([10, ty - 11, 10 + l.length * 7.6, ty + 3]); ty += 14; });
      var UP = SLUP[p.k], upL = UP ? slWrap('\u2191 see ' + UP[1], LW > 150 ? 27 : 21) : [];
      ty += 2; slWrap(p.sub, LW > 150 ? 31 : 25).slice(0, Math.max(1, Math.floor((h + 14 - ty - upL.length * 13) / 12))).forEach(function (l) { txt(g, 10, ty, l, { fill: C.ink3, 'font-size': 10 }); ty += 12; });
      if (UP) { var a_ = el('a', { href: UP[0], 'class': 'uplink' }, g); upL.forEach(function (l, li) { txt(a_, 10, Math.max(ty + 4, h + 6 - (upL.length - 1 - li) * 13) + (li ? 0 : 0), l, { fill: C.stock, 'font-size': 10.5, 'font-weight': 600, 'text-decoration': 'underline' }); }); }
      /* the chart: gridlines, months (Fridays on L1M), the selling zone, the lines that sell */
      el('rect', { x: L, y: 0, width: X1 - L, height: h, fill: C.surface, stroke: C.border }, g);
      /* QC 18-Nov-2026: a scale number that would print on the chart's name (a long first line) is left out */
      (p.ticks || niceTicks(lo, hi, h > 120 ? 4 : 3)).forEach(function (v) { if (v < lo - 1e-9 || v > hi + 1e-9) return; el('line', { x1: L, x2: X1, y1: y(v), y2: y(v), stroke: C.grid }, g); var tl = (p.yFmt || fmtN)(v), tyv = Math.max(9, Math.min(h, y(v) + 4)), tw = String(tl).length * 5.6; if (tBox.some(function (b) { return L - 6 - tw < b[2] + 8 && tyv - 9 < b[3] && tyv + 2 > b[1]; })) return; txt(g, L - 6, tyv, tl, { 'text-anchor': 'end', 'font-size': 9.5, fill: C.ink3 }); });
      var tks = [];
      if (SL_WIN[win] <= 31) { for (var dd = d0; dd <= d1; dd = addDays(dd, 1)) if (D(dd).getUTCDay() === 5) tks.push({ d: dd, t: fmtD(dd), strong: false }); }
      else monthTicks(d0, d1).forEach(function (t) { var mo = D(t).getUTCMonth(); if (SL_WIN[win] > 200 && mo % 2 && mo !== 0) { tks.push({ d: t, t: '', strong: false }); return; } tks.push({ d: t, t: MON[mo] + (mo === 0 ? '-' + String(D(t).getUTCFullYear()).slice(2) : ''), strong: mo === 0 }); });
      tks.forEach(function (tk) { if (tk.d < d0 || tk.d > d1) return; el('line', { x1: x(tk.d), x2: x(tk.d), y1: 0, y2: h, stroke: tk.strong ? '#8c959f' : C.grid }, g); if (tk.t && x(tk.d) < X1 - 40) txt(g, x(tk.d) + (SL_WIN[win] <= 31 ? 0 : 3), h + 12, tk.t, { 'text-anchor': SL_WIN[win] <= 31 ? 'middle' : 'start', 'font-size': 9.5, fill: C.ink3 }); });
      txt(g, X1, h + 12, fmtD(d1), { 'text-anchor': 'end', 'font-size': 9.5, fill: C.ink2, 'font-weight': 600 });
      var info = p.R.every(function (r) { return r.state === 'info'; });
      if (p.zone) el('rect', { x: L, y: y(p.zone.v), width: X1 - L, height: Math.max(0, h - y(p.zone.v)), fill: info ? 'rgba(139,148,158,0.10)' : C.redFill }, g);
      (p.lines || []).forEach(function (ln) { el('line', { x1: L, x2: X1, y1: y(ln.v), y2: y(ln.v), stroke: info ? C.neutral : ln.color, 'stroke-width': 1.3, 'stroke-dasharray': '5 3' }, g); });
      /* the series, each drawn from just before the window's first day so the line starts at the edge */
      p.series.forEach(function (s) {
        var pts = s.pts.filter(function (q) { return q.v != null; }), clip = pts.filter(function (q, i) { return (q.d >= d0 || (pts[i + 1] && pts[i + 1].d >= d0)) && q.d <= d1; });
        if (!clip.length) return;
        var dp = ''; clip.forEach(function (q, i) { var xa = x(q.d); if (xa < L && clip[i + 1]) { var xb = x(clip[i + 1].d), f = (L - xa) / ((xb - xa) || 1); dp += 'M' + L.toFixed(1) + ',' + y(q.v + (clip[i + 1].v - q.v) * f).toFixed(1); return; } dp += (dp ? 'L' : 'M') + Math.max(L, xa).toFixed(1) + ',' + y(q.v).toFixed(1); });
        if (s.colors && s.colors.length > 1) {   /* PMSD-ITEM10-TRANCHE-COLOURS-2026-11-18: a line shared by several tranches, in alternating dashes of each colour */
          var segL = 6, nC = s.colors.length;
          s.colors.forEach(function (cc, ci) { el('path', { d: dp, fill: 'none', stroke: cc, 'stroke-width': s.w || 1.6, 'stroke-dasharray': segL + ' ' + (segL * (nC - 1) + 0.01), 'stroke-dashoffset': String(-ci * segL), 'stroke-linejoin': 'round' }, g); });
        } else el('path', { d: dp, fill: 'none', stroke: s.color, 'stroke-width': s.w || 1.6, 'stroke-dasharray': s.dash || '', 'stroke-linejoin': 'round' }, g);
        if (s.dots) clip.forEach(function (q) { if (q.d >= d0) el('circle', { cx: x(q.d), cy: y(q.v), r: 2.4, fill: s.color }, g); });
      });
      /* labels never overprint: each is placed in the first free spot, else left out (its number is in the dot's title) */
      var boxes = [], put = function (x_, y_, w_, h_) { var b = { a: x_ - w_ / 2, b: x_ + w_ / 2, c: y_ - h_, d: y_ + 2 }; if (b.c < -2 || b.d > h + 2 || b.a < L - 2 || b.b > X1 + 2) return false; if (boxes.some(function (o) { return !(b.b < o.a || b.a > o.b || b.d < o.c || b.c > o.d); })) return false; boxes.push(b); return true; };
      var marksTodo = [];
      /* each row's marks on its own line: today's large dot first, then the ring that decides, the purple ring at purchase, the month-end dots */
      var markOn = function (r, colS) {
        var tm = todayMark(r), meRule = /^(C3s|C34|C4b|C5)$/.test(r.id), nf = r.nfmt || r.fmt || String, tdD = (markOf(r, 'today') || {}).d || m.asof;
        var lab = function (xc, yc, t_, col, fs, fw, alts) { var w_ = String(t_).length * fs * 0.58 + 4; xc = Math.max(L + w_ / 2 + 1, Math.min(X1 - w_ / 2 - 1, xc)); (alts || [-9, 15, -20, 26]).some(function (dy) { var yy = yc + dy; if (!put(xc, yy, w_, fs)) return false; txt(g, xc, yy, String(t_), { 'text-anchor': 'middle', 'font-size': fs, 'font-weight': fw, fill: col, halo: true }); return true; }); };
        if (tm) marksTodo.push({ pri: 0, f: function () { var tc = stateCol(r.todayState || r.state), tx = x(inW(tdD) ? tdD : d1), tyy = y(tm.v), tr = trendOf(r);
          el('circle', { cx: tx, cy: tyy, r: 9.5, fill: 'none', stroke: tc, 'stroke-width': 1, opacity: 0.45 }, g);
          var c_ = el('circle', { cx: tx, cy: tyy, r: 7, fill: tc, stroke: C.surface, 'stroke-width': 2 }, g);
          el('title', {}, c_).textContent = r.label + ': ' + nf(tm.v) + ' today (' + fmtDY(tdD) + ')' + (tr ? '; from ' + nf(tr.from) + ' at the ' + fmtD(r.m1d || '') + ' month-end: ' + (tr.kind === 'flat' ? 'little change' : tr.kind === 'away' ? 'moving away from the selling zone' : 'moving towards the selling zone') : '');
          slTodayLab(put, g, tx, tyy, nf(tm.v), tc, tr, X1); } });
        var la = markOf(r, 'latest'), lD = r.ruleIsToday ? m.asof : readDay[r.id];
        if (la && la.v != null && la !== tm && inW(lD) && !(tm && lD === tdD && Math.abs(la.v - tm.v) < 1e-9)) marksTodo.push({ pri: 1, f: function () { var lc = stateCol(r.state);
          var c_ = el('circle', { cx: x(lD), cy: y(la.v), r: 5.5, fill: C.surface, stroke: lc, 'stroke-width': 2.4 }, g); el('title', {}, c_).textContent = r.label + ': ' + nf(la.v) + ' on ' + fmtDY(lD) + ', the reading that decides a sale';
          lab(x(lD), y(la.v), nf(la.v), lc, 10.5, 700); } });
        var en = markOf(r, 'entry'), enD = /^MA/.test(r.id) ? ((m.tranches.filter(function (z) { return 'MA' + z.tranche_number === r.id; })[0] || {}).entry_date) : ((e0 && e0.grid_day) || (t1 && t1.entry_date));
        if (en && en.v != null && enD) marksTodo.push({ pri: 2, f: function () { var iw = inW(enD), ex = iw ? x(enD) : L, ey = y(en.v);
          var c_ = el('circle', { cx: ex, cy: ey, r: 5, fill: C.surface, stroke: C.entry, 'stroke-width': 2 }, g); el('title', {}, c_).textContent = r.label + ': ' + nf(en.v) + ' when ' + (/^MA/.test(r.id) ? 'the tranche' : 'tranche 1') + ' was bought (' + fmtDY(enD) + ')' + (iw ? '' : '; the purchase is before the time shown, so the ring sits on the left edge');
          lab(ex + (iw ? 0 : 18), ey, (iw ? '' : '◂ ') + nf(en.v), C.entry, 9.5, 600, iw ? null : [4, -7, 15]); } });
        [['m3', m.me3], ['m1', m.me1], ['m0', m.me0]].forEach(function (a) { var q = markOf(r, a[0]); if (!q || q.v == null || !inW(a[1])) return; if (a[0] === 'm0' && meRule) return; marksTodo.push({ pri: 3, f: function () {
          var c_ = el('circle', { cx: x(a[1]), cy: y(q.v), r: 3.6, fill: colS, stroke: C.surface, 'stroke-width': 1.2 }, g); el('title', {}, c_).textContent = r.label + ': ' + nf(q.v) + ' at the ' + fmtDY(a[1]) + ' month-end';
          lab(x(a[1]), y(q.v), nf(q.v), colS, 9.5, 600); } }); });
      };
      if (!p.price) p.R.forEach(function (r) { markOn(r, p.rowColor[r.id] || C.ink2); });
      else {
        /* on the share price, the marks sit on the close; each mark's title gives every rule's distance on that day */
        var cAt = function (d) { var q = lastOnOrBefore(m.daily, 'd', d); return q ? q.c : null; };
        var nameOf = function (r) { return r.id === 'C6' ? 'the nearest tranche\'s 30% level' : r.id === 'L200' ? 'the 200-day line\'s stop-loss' : r.label.split(':')[0] + '\'s stop-loss'; };
        var allD = function (k) { return p.R.map(function (r) { var q = markOf(r, k) || (k === 'today' ? markOf(r, 'latest') : null); return q && q.v != null ? nameOf(r) + ' ' + Math.round(Math.abs(q.v) * 100) + '% ' + (q.v >= 0 ? 'below' : 'above') + ' the close' : null; }).filter(Boolean).join('; '); };
        var ur = p.urg, tc = stateCol(ur.todayState || ur.state), trU = trendOf(ur), vT = cAt(m.asof);
        if (vT != null) marksTodo.push({ pri: 0, f: function () { var tx = x(m.asof), tyy = y(vT);
          el('circle', { cx: tx, cy: tyy, r: 9.5, fill: 'none', stroke: tc, 'stroke-width': 1, opacity: 0.45 }, g);
          var cT = el('circle', { cx: tx, cy: tyy, r: 7, fill: tc, stroke: C.surface, 'stroke-width': 2 }, g); el('title', {}, cT).textContent = 'Close today (' + fmtDY(m.asof) + ') ' + fpx(vT) + ': ' + allD('today');
          slTodayLab(put, g, tx, tyy, fpx(vT), tc, trU, X1); } });
        m.tranches.forEach(function (tr_) { var dE = tr_.entry_date, v = cAt(dE); if (!dE || v == null || !inW(dE)) return; marksTodo.push({ pri: 2, f: function () {
          var c_ = el('circle', { cx: x(dE), cy: y(v), r: 5, fill: C.surface, stroke: C.entry, 'stroke-width': 2 }, g); el('title', {}, c_).textContent = 'Tranche ' + tr_.tranche_number + ' bought ' + fmtDY(dE) + ' (close ' + fpx(v) + ')'; } }); });
        if (t1 && !inW(t1.entry_date)) { var vE = cAt(t1.entry_date); if (vE != null) marksTodo.push({ pri: 2, f: function () { var c0 = el('circle', { cx: L, cy: y(vE), r: 5, fill: C.surface, stroke: C.entry, 'stroke-width': 2 }, g); el('title', {}, c0).textContent = 'Tranche 1 bought ' + fmtDY(t1.entry_date) + ' at a close of ' + fpx(vE) + ': before the time shown, so the ring sits on the left edge';
          var t_ = '◂ ' + fpx(vE), w_ = t_.length * 5.6 + 4; [4, -9, 15].some(function (dy) { if (!put(L + 6 + w_ / 2, y(vE) + dy, w_, 10)) return false; txt(g, L + 6 + w_ / 2, y(vE) + dy, t_, { 'text-anchor': 'middle', 'font-size': 9.5, 'font-weight': 600, fill: C.entry, halo: true }); return true; }); } }); }
        [['m3', m.me3], ['m1', m.me1], ['m0', m.me0]].forEach(function (a) { if (!inW(a[1])) return; var v = cAt(a[1]); if (v == null) return; marksTodo.push({ pri: 3, f: function () {
          var c_ = el('circle', { cx: x(a[1]), cy: y(v), r: 3.6, fill: C.price, stroke: C.surface, 'stroke-width': 1.2 }, g); el('title', {}, c_).textContent = 'Close ' + fpx(v) + ' at the ' + fmtDY(a[1]) + ' month-end: ' + allD(a[0]);
          var t_ = fpx(v), w_ = t_.length * 5.6 + 4; [-9, 15].some(function (dy) { if (!put(x(a[1]), y(v) + dy, w_, 10)) return false; txt(g, x(a[1]), y(v) + dy, t_, { 'text-anchor': 'middle', 'font-size': 9.5, 'font-weight': 600, fill: C.ink2, halo: true }); return true; }); } }); });
      }
      marksTodo.sort(function (a, b) { return a.pri - b.pri; }).forEach(function (t) { t.f(); });
      /* then the names of the lines that sell (left edge) and of the share price chart's lines (right end), where there is room */
      (p.lines || []).forEach(function (ln) { var t_ = ln.label, w_ = t_.length * 5.4 + 8; if (w_ > X1 - L - 70) { t_ = t_.split(';')[0]; w_ = t_.length * 5.4 + 8; }
        var yy = y(ln.v) - 3; if (!put(L + 4 + w_ / 2, yy, w_, 10)) { yy = y(ln.v) + 11; if (!put(L + 4 + w_ / 2, yy, w_, 10)) return; }
        txt(g, L + 4, yy, t_, { fill: info ? C.neutral : ln.color, 'font-size': 9.5, 'font-weight': 600, halo: true }); });
      /* the lines of the rule that sells this holding are named first: a Speculative Bet's MA and stop-loss, a Core holding's 200-day line, then the 30% levels */
      if (p.price) p.series.slice(1).map(function (s, i) { return { s: s, k: (s.pri == null ? 5 : s.pri) * 100 + i }; }).sort(function (a, b) { return a.k - b.k; }).map(function (o) { return o.s; }).forEach(function (s) { var lq = s.pts.filter(function (q) { return q.d <= d1; }).pop(); if (!lq || !s.end || lq.d < d0) return; var w_ = s.end.length * 5.3 + 6, yy = y(lq.v) - 3, xr = X1 - 22 - w_ / 2;
        if (!put(xr, yy, w_, 10)) { yy = y(lq.v) + 11; if (!put(xr, yy, w_, 10)) return; } txt(g, X1 - 22, yy, s.end, { 'text-anchor': 'end', fill: s.ink || s.color, 'font-size': 9.5, 'font-weight': 600, halo: true }); });
      /* right: each row's own sentences, nearest first, in the ladder's words and colours; the panel is tall enough for all of them */
      var ry = 9;
      p.R.forEach(function (r, ri) {
        el('circle', { cx: X1 + 22, cy: ry - 4, r: 4, fill: stateCol(r.todayState || r.state) }, g);
        p.L[ri].forEach(function (l) { txt(g, X1 + 32, ry, l.t, { fill: l.c, 'font-size': l.fs, 'font-weight': l.fw }); ry += 11.5; });
        ry += 3.5;
      });
      p.textBottom = ry;
      hov.push({ p: p, top: y0, h: h });
      y0 += h + GAP;
    });
    /* the hover: the date, and each line's value on it */
    var cross = el('line', { x1: 0, x2: 0, y1: 0, y2: H, stroke: C.ink3, 'stroke-dasharray': '2 2', opacity: 0 }, svg);
    var tip = document.createElement('div'); tip.className = 'tip'; tip.style.display = 'none'; host.style.position = 'relative'; host.appendChild(tip);
    svg.addEventListener('mousemove', function (ev) {
      var rc = svg.getBoundingClientRect(), px = (ev.clientX - rc.left) * (W / rc.width), py = (ev.clientY - rc.top) * (H / rc.height);
      var hp = hov.filter(function (o) { return py >= o.top - 4 && py <= o.top + o.h + 4; })[0];
      if (!hp || px < L || px > X1) { tip.style.display = 'none'; cross.setAttribute('opacity', 0); return; }
      var t = new Date(D(d0).getTime() + (px - L) / (X1 - L) * span).toISOString().slice(0, 10);
      cross.setAttribute('x1', px); cross.setAttribute('x2', px); cross.setAttribute('y1', hp.top); cross.setAttribute('y2', hp.top + hp.h); cross.setAttribute('opacity', 1);
      var hh = '<b>' + fmtDY(t) + '</b>';
      hp.p.series.forEach(function (s) { var q = s.pts.filter(function (z) { return z.d <= t; }).pop(); if (!q) return; hh += '<div><span style="color:' + (s.color === C.price || s.color === C.tp ? '#fff' : s.color) + '">●</span> ' + esc(s.label) + ' <span class="mut">(' + fmtD(q.d) + ')</span>: ' + esc((s.fmt || String)(q.v)) + (q.s !== undefined ? ' <span class="mut">(sales estimates ' + pctS(q.s) + ', target prices ' + pctS(q.p) + ')</span>' : '') + '</div>'; });
      tip.innerHTML = hh; tip.style.display = 'block'; tip.style.left = Math.max(0, Math.min(ev.clientX - rc.left + 14, rc.width - 320)) + 'px'; tip.style.top = (ev.clientY - rc.top + 10) + 'px';
    });
    svg.addEventListener('mouseleave', function () { tip.style.display = 'none'; cross.setAttribute('opacity', 0); });
    window.__PMS_SL_LAYOUT = P.map(function (p) { return { k: p.k, h: p.h, rows: p.R.map(function (r) { return r.id; }), textBottom: p.textBottom }; });
    return svg;
  }
  /* the key under item 10, in plain words with the actual dates */
  function slKey(m) {
    var d = function (s) { return s ? fmtDY(s) : 'n/a'; }, t1 = m.tranches.length ? m.tranches.slice().sort(function (a, b) { return a.tranche_number - b.tranche_number; })[0] : null;
    var sw = function (inner) { return '<span class="lk">' + inner + '</span>'; };
    return [
      sw('<svg width="26" height="22"><circle cx="13" cy="11" r="7" fill="#1f2328" stroke="#fff" stroke-width="2"/><circle cx="13" cy="11" r="9.5" fill="none" stroke="#1f2328" stroke-width="1" opacity=".45"/></svg><span><b>Today\'s value</b> (' + d(m.asof) + '), the large dot and number: <b style="color:' + C.red + '">red</b> would give a sell signal today, <b style="color:' + C.amber + '">amber</b> close, black clear</span>'),
      sw('<svg width="26" height="22"><path d="M8,15 l5,-9 l5,9 Z" fill="' + TREND.away + '"/></svg><span><b>Triangle:</b> the move since the ' + d(m.trendFrom) + ' month-end: <b style="color:' + TREND.away + '">green</b> away from the selling zone, <b style="color:' + TREND.towards + '">dark red</b> towards it, <b style="color:' + TREND.flat + '">grey</b> little change</span>'),
      sw('<svg width="26" height="22"><circle cx="13" cy="11" r="5.5" fill="#fff" stroke="#1f2328" stroke-width="2.4"/></svg><span><b>Ring:</b> the reading that decides a sale: Friday ' + d(m.lastFriday) + ', or the ' + d(m.lastME) + ' month-end. On the share price chart the rules read each day\'s close, so today\'s dot decides</span>'),
      sw('<svg width="26" height="22"><circle cx="5" cy="11" r="3.2" fill="' + C.industry + '"/><circle cx="13" cy="11" r="3.2" fill="' + C.sector + '"/><circle cx="21" cy="11" r="3.2" fill="' + C.stock + '"/></svg><span><b>Month-end dots</b> in their line\'s colour (' + fmtD(m.me3) + ', ' + fmtD(m.me1) + ', ' + fmtD(m.me0) + ' where shown); point at a dot for its date</span>'),
      t1 ? sw('<svg width="26" height="22"><circle cx="13" cy="11" r="5" fill="#fff" stroke="' + C.entry + '" stroke-width="2"/></svg><span><b>Purple ring:</b> the reading when tranche 1 was bought (' + d(t1.entry_date) + '); ◂ on the left edge when earlier than the time shown</span>') : '',
      sw('<svg width="26" height="22"><rect x="2" y="8" width="22" height="9" fill="rgba(207,34,46,.14)"/><line x1="2" x2="24" y1="8" y2="8" stroke="' + C.red + '" stroke-width="1.3" stroke-dasharray="5 3"/></svg><span><b>Dashed line, red band:</b> the line that sells and the selling zone (grey: information only for this class)</span>'),
      sw('<svg width="26" height="22"><line x1="2" x2="24" y1="7" y2="7" stroke="' + trCol(1) + '" stroke-width="1.6" stroke-dasharray="3 3"/>' + (m.partA ? '' : '<line x1="2" x2="24" y1="16" y2="16" stroke="' + trCol(2) + '" stroke-width="1.6" stroke-dasharray="6 4"/>') + '</svg><span><b>Share price chart:</b> short dashes, each tranche\'s 30% level (30% below its highest close since bought); ' + (m.partA ? '' : 'long dashes, a tranche\'s stop-loss; ') + 'each in its tranche\'s colour, as on item 1, and in alternating dashes of each colour where tranches share a line</span>')
    ].join('');
  }

  /* ------------------------------------------------------------------ the 10-day stop-loss rule, Speculative Bets only
     2-Nov-2026 (D-PMS-V4-132; Richard: MA SLs on a Core Investment, "we should retire this concept from the PMS please"): a Middle
     Innings Core Investment has no MA SL rows, lines or words; the data carries none (H.stops is empty, each tranche's ma_sl null).
     A Speculative Bet's tranche has two levels, the MA Richard chose (any length) and the stop-loss (the MA less its buffer_pct, 6% by
     default). The cases the rules left to Richard are retired ("Q4 = A"); the reader flags only an exit dated on or before the
     purchase, as data to check. */
  var DATA_CHECK = 'the exit is dated on or before the purchase: data to check';
  function bufWords(b) { return b == null ? '' : (Math.round(b * 1000) / 10) + '%'; }
  function maName(x) { return x === '200D' ? 'absolute 200D MA' : String(x || '') + ' MA'; }
  function maTranches(m) {
    if (!m.betLines) return [];
    return (m.H.stops || []).map(function (s) {
      var tr = m.tranches.filter(function (x) { return x.slot_label === s.type; })[0] || m.tranches.filter(function (x) { return x.entry_date === s.entry_date; })[0] || {};
      var ma = tr.ma_sl || {}, dm = /EXIT CONFIRMED (\d{4}-\d{2}-\d{2})/.exec(s.label || ''), dr = /day (\d+) of (\d+)/i.exec(s.label || '');
      return { s: s, n: tr.tranche_number || '?', entry: tr.entry_date || s.entry_date, state: s.state, date: ma.exit_confirmed_date || (dm ? dm[1] : null),
        due: tr.ma_sl_session_due || null, dataCheck: (tr.ma_sl_open_cases || []).indexOf('data') >= 0, known: !!tr.ma_sl_status, pct: ma.pct_above_stop,
        day: s.day_of_run != null ? s.day_of_run : ma.day_of_run != null ? ma.day_of_run : (dr ? +dr[1] : null), buf: s.buffer_pct != null ? s.buffer_pct : ma.buffer_pct };
    }).sort(function (a, b) { return a.n - b.n; });
  }
  function testWords(t) { return 'testing, day ' + (t.day != null ? t.day : '?') + ' of 10'; }
  function trList(ns) { ns = ns.map(String); return (ns.length > 1 ? 'tranches ' + ns.slice(0, -1).join(', ') + ' and ' + ns[ns.length - 1] : 'tranche ' + ns[0]); }
  /* the sale date(s) the rule set, grouped by date; a date already past is said as such (Alfen: 18-Aug and 1-Sep) */
  function dueWords(xs, asof) {
    var g = {}; xs.forEach(function (x) { (g[x.d] = g[x.d] || []).push(x.n); });
    var ds = Object.keys(g).sort(), past = ds.every(function (d) { return d < asof; });
    if (past) return 'The rule\'s sale fell due at the Tuesday session of ' + ds.map(function (d) { return fmtD(d) + ' (' + trList(g[d]) + ')'; }).join(' and of ') + ', and has not been made.';
    return 'The rule sells ' + ds.map(function (d) { return trList(g[d]) + ' at the Tuesday session of ' + fmtD(d); }).join(' and ') + '.';
  }
  function maRowText(t, now) {
    if (t.state === 'exit_confirmed') {
      var w = 'Exit confirmed on ' + fmtD(t.date) + ', not yet sold';
      if (t.due) return 'Sell signal: ' + w + '; the rule\'s sale ' + (t.due < (window.__PMS_ASOF || '9') ? 'fell due' : 'falls due') + ' at the Tuesday session of ' + fmtD(t.due) + '.';
      if (t.dataCheck) return w + '; ' + DATA_CHECK + '.';
      return w + '.';
    }
    if (t.state === 'triggered') return 'Tranche ' + t.n + ' is ' + testWords(t) + ': it closed at or below its MA, and the 10-day stop-loss rule decides.';
    return now == null ? 'No reading.' : 'Tranche ' + t.n + ' can fall a further ' + Math.round(now * 100) + '% before it reaches its stop-loss.';
  }
  /* one or two sentences, action first: what the 10-day stop-loss rule says for a Speculative Bet */
  function maWords(m, bold) {
    var T = maTranches(m), ex = T.filter(function (t) { return t.state === 'exit_confirmed'; }), hit = T.filter(function (t) { return t.state === 'triggered'; });
    var b = function (s) { return bold ? '<b>' + s + '</b>' : s; }, out = [];
    if (!T.length) return '';
    if (!ex.length) { if (hit.length) return b(hit.map(function (t) { return 'Tranche ' + t.n + ' is ' + testWords(t); }).join('; ') + ' under the 10-day stop-loss rule (a close at or below its MA).');
      var nr = T.filter(function (t) { return t.pct != null; }).sort(function (a, b) { return a.pct - b.pct; })[0];
      return 'Every tranche is above its MA and its stop-loss' + (nr ? '; the nearest, tranche ' + nr.n + ', is ' + Math.round(nr.pct) + '% above its stop-loss.' : '.'); }
    out.push(trList(ex.map(function (t) { return t.n; })).replace(/^t/, 'T') + (ex.length > 1 ? ' have' : ' has') + ' a confirmed exit under the 10-day stop-loss rule (' + ex.map(function (t) { return fmtD(t.date); }).join(', ') + ') and ' + (ex.length > 1 ? 'are' : 'is') + ' not yet sold.');
    var due = ex.filter(function (t) { return t.due; }), chk = ex.filter(function (t) { return t.dataCheck; });
    if (due.length) out.push(dueWords(due.map(function (t) { return { n: t.n, d: t.due }; }), m.asof));
    if (chk.length) out.push('For ' + trList(chk.map(function (t) { return t.n; })) + ', ' + DATA_CHECK + '.');
    if (!ex[0].known) out.push('The rule sells ' + (ex.length > 1 ? 'them' : 'it') + ' at the next Tuesday session.');
    return b(out.join(' '));
  }

  /* ------------------------------------------------------------------ the model: the data file turned into what the panels draw */
  var PA_WORDS = { C3: 'Sell Criterion 1, Sector RS below 50 and Stock RS below 70', C4: 'Sell Criterion 2, SS Sales or SS PT Net Upgrade Breadth below zero and Stock RS below 50', C6: 'Sell Criterion 3, the close 30% or more below the highest close since the New Investment, with Stock RS below 70' };
  function SIXN(m) { return m.partA ? 'Sell Criteria 1, 2 and 3' : 'the six Sell Criteria'; }
  var CRIT_WORDS = { C1: 'Industry RS below 30', C2: 'The relative 200D MA falling over the month', C3: 'Sector RS below 50 and Stock RS below 70', C4: 'SS Sales or SS PT Net Upgrade Breadth below zero AND Stock RS below 50', C5: 'Relative price more than 25% below its 52-week high', C6: 'A tranche 30% below its highest close since purchase, with Stock RS below 70' };
  /* 28-Oct-2026: a universe file (scripts/pms_dashboard_universe.py, extract --compact) writes daily and volume as columns and rows */
  function expandCols(Hd) { ['daily', 'volume'].forEach(function (k) { var x = Hd[k]; if (x && !Array.isArray(x) && x.cols && x.rows) Hd[k] = x.rows.map(function (r) { var o = {}; x.cols.forEach(function (c, i) { o[c] = r[i]; }); return o; }); });
    /* 7-Nov-2026 (D-PMS-V4-157; Richard: "Every SS Upgrade breadth chart and the underlying ... need to have daily data for last few months"):
       the extract (1.10) writes the daily sell-side series of a universe file as columns and rows too (ss2.daily, ss.years_daily), and
       ss2.daily.tp_mean carries the Average PT on the back-filled weekdays the live daily file lacks: they join the PT line here, in the
       page only (the files the APM PMS Q&A SOP reads are unchanged), and only where the live daily PT line is itself joined */
    var cx = function (x) { return (x && !Array.isArray(x) && x.cols && x.rows) ? x.rows.map(function (r) { var o = {}; x.cols.forEach(function (c, i) { o[c] = r[i]; }); return o; }) : x; };
    var D2 = (Hd.ss2 || {}).daily, YD = (Hd.ss || {}).years_daily, k2, y2;
    if (D2) for (k2 in D2) D2[k2] = cx(D2[k2]);
    if (YD) for (k2 in YD) for (y2 in YD[k2]) YD[k2][y2] = cx(YD[k2][y2]);
    var tp = ((Hd.ss || {}).metrics || {}).tp, tm = D2 && D2.tp_mean;
    if (tp && tp.join && tm && tm.length) { var have = {}; (tp.daily || []).forEach(function (q) { have[q.d] = 1; });
      tp.daily = (tp.daily || []).concat(tm.filter(function (q) { return !have[q.d]; })).sort(function (p, q) { return p.d < q.d ? -1 : p.d > q.d ? 1 : 0; }); } }
  /* 7-Nov-2026 (D-PMS-V4-157): the full page's sell-side charts show every stored weekday for recent months, as the one-screen view does:
     the stored month-ends before the first daily reading, then the daily readings. A daily reading carries lab = true (its numbers and dot
     are drawn) only when it is the last reading of its month or the latest one, so a twelve-month chart is not crowded with numbers */
  function dayMerge(monthly, daily) {
    var dl = (daily || []).filter(function (q) { var w = new Date(q.d + 'T00:00:00Z').getUTCDay(); return w > 0 && w < 6; });
    if (!dl.length) return (monthly || []).slice();
    var f = dl[0].d;
    return (monthly || []).filter(function (q) { return q.d < f; }).concat(dl.map(function (q, i) { var o = {}; for (var k in q) o[k] = q[k]; o.src = 'daily';
      o.lab = i === dl.length - 1 || dl[i + 1].d.slice(0, 7) !== q.d.slice(0, 7); return o; }));
  }
  /* 30-Oct-2026 (D-PMS-V4-124; Richard 16:32: the holdings page said "no signal" and "Yes" to an add for Arteche while the APM
     PMS Q&A SOP note said "Arteche will very probably sell in full at the Tue 3-Nov session"): the LOOK-AHEAD, one function for both
     pages. For each Sell Criterion not giving a sell signal at its last reading, it asks whether today's daily reading is already past
     its line, and names the reading day that would act on it (each Friday for Industry RS and the relative 200D MA; the month-end for
     the rest). nubToday is the weaker of the latest daily revenue and PT Net Upgrade Breadth counts (the per-stock page has it; the
     holdings page passes null, so the Stock RS with Net Upgrade Breadth test is looked ahead on the per-stock page only). */
  function nextFriday(asof) { var d = D(asof); while (d.getUTCDay() !== 5) d = new Date(d.getTime() + 864e5); return d.toISOString().slice(0, 10); }
  function monthEndOf(asof) { var d = D(asof), e = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)); while (e.getUTCDay() === 0 || e.getUTCDay() === 6) e = new Date(e.getTime() - 864e5); return e.toISOString().slice(0, 10); }
  function lookAhead(R, asof, nubToday) {
    if (!R || !R.criteria || !asof) return [];
    var c = {}; R.criteria.forEach(function (x) { c[x.id] = x; }); var out = [], fr = nextFriday(asof), me = monthEndOf(asof);
    var add = function (id, words, day) { if (c[id].reading_day && c[id].reading_day >= day) return; /* the formal reading for that day has been taken: it decides, not the look-ahead */ out.push({ id: id, words: words, day: day, near: (D(day) - D(asof)) / 864e5 <= 7, when: day === me ? 'the ' + fmtD(day) + ' month-end reading' : 'the Friday ' + fmtD(day) + ' reading' }); };
    if (c.C1 && !c.C1.fires && c.C1.today != null && c.C1.today < 30) add('C1', 'Industry RS is ' + c.C1.today + ', below 30', fr);
    if (c.C2 && !c.C2.fires && c.C2.today != null && c.C2.today <= 0) add('C2', 'the relative 200D MA is ' + (c.C2.today < 0 ? 'falling' : 'flat') + ' over the month', fr);
    var t3 = (c.C3 && c.C3.today) || {};
    if (c.C3 && !c.C3.fires && t3.sector_rs != null && t3.sector_rs < 50 && t3.stock_rs < 70) add('C3', 'Sector RS is ' + t3.sector_rs + ', below 50, with Stock RS ' + t3.stock_rs + ', below 70', me);
    if (c.C4 && !c.C4.fires && nubToday != null && t3.stock_rs != null && t3.stock_rs < 50 && nubToday < 0) add('C4', 'Net Upgrade Breadth is below zero AND Stock RS is ' + t3.stock_rs + ', below 50', me);
    if (c.C5 && !c.C5.fires && c.C5.today != null && c.C5.today < -0.25) add('C5', 'relative price is ' + Math.round(-c.C5.today * 100) + '% below its 52W high', me);
    return out;
  }
  function aheadWords(A, asof) {
    if (!A || !A.length) return '';
    var g = {}; A.forEach(function (a) { (g[a.when] = g[a.when] || []).push(a.words); });
    return 'On the latest daily readings (' + fmtD(asof) + '), ' + Object.keys(g).map(function (w) { return g[w].join(', and ') + ': a sell signal if still so at ' + w; }).join('; ') + '.';
  }
  /* 31-Oct-2026 re-check (D-PMS-V4-126): "likely" only when the reading day is within a week; a month-end reading weeks away is only "if still so" */
  function aheadPill(A) { if (!A || !A.length) return ''; var a0 = A.slice().sort(function (p, q) { return p.day < q.day ? -1 : 1; })[0]; return (a0.near ? 'SELL SIGNAL LIKELY AT ' : 'SELL SIGNAL IF STILL SO AT ') + a0.when.replace(/^the /, '').replace(' reading', '').toUpperCase(); }
  /* the add words with a look-ahead, one copy for the per-stock page and the holdings list page */
  function aheadAddWords(A, add) { var a0 = A.slice().sort(function (p, q) { return p.day < q.day ? -1 : 1; })[0];
    return '<b>Yes today, but not if ' + (a0.near ? 'the expected' : 'that') + ' sell signal comes:</b> the rule allows a next add of ' + add.next_add_pct + '% of capital now, but on the latest daily readings ' + A.map(function (a) { return a.words; }).join(', and ') + ', which would give a sell signal at ' + a0.when + ' and stop adds.'; }
  function model(Hd) {
    expandCols(Hd);
    var R = Hd.reading, m = { H: Hd, R: R };
    m.t = Hd.ticker; m.name = Hd.name; m.ind = Hd.industry; m.sec = Hd.sector; m.coh = Hd.cohort_name || Hd.cohort;
    /* BET-IN-CORE-2026-11-19 (D-PMS-V4-183; Richard, 18-Nov-2026): m.probing = the Sell Criteria are information only (a holding classified under one of the four
       non-Core classifications); m.betLines = it holds Speculative Bet tranches whose own lines are drawn. Before this one flag did both, so the
       Sell Criteria of Avanza, Carlsberg, Helios Towers and Hilton Food were greyed as information only although they sell those Core Investments. */
    m.betLines = !!Hd.probing; m.probing = (Hd.sell_info_only === undefined || Hd.sell_info_only === null) ? !!Hd.probing : !!Hd.sell_info_only;
    m.status = (R.held_classification && R.held_classification.name) || classOf(R, m.probing).label;   /* Richard's six names first; D-PMS-V4-175 fallback from the tranches */ m.oneOff = !!R.one_off_in_out_link; m.order = R.order_state || '';
    /* 28-Oct-2026 (Richard: "I want to be able to per-stock dashboard for any stock in our universe"; Watson's Q2 = A, D-PMS-V4-102): a stock
       we do not hold has Sell Criteria 1 to 5 read as if held (the Master Dashboard's own readings), and no tranche, MA SL, 30% or item 10 rows */
    m.notHeld = !!R.not_held;
    /* AL-2026-12-07 (Part A, Investment Approach, Signed Off Dec-26): m.core = a Core Investment; m.partA = Part A's three Sell Criteria are the ones shown (a Core Investment, or a stock not held, which would be bought as one) */
    m.core = !!(Hd.system && Hd.system.category === 'Core Investment'); m.plan = (Hd.system && Hd.system.plan) || null; m.partA = m.core || m.notHeld;
    m.asof = Hd._meta.asof; window.__PMS_ASOF = m.asof; m.lastFriday = Hd._meta.last_friday; m.lastME = Hd._meta.last_month_end;
    m.daily = Hd.daily; m.rs = Hd.rs; m.nub = Hd.nub; m.tranches = R.tranches || [];
    m.e = Hd.at_entry.length ? Hd.at_entry[0] : null;
    m.d0 = m.daily[0].d; m.d1 = m.asof;
    m.est = R.est_max_loss_pct_of_capital; m.estNearer = R.est_loss_nearer_pct_of_capital;
    m.c = function (id) { return R.criteria.filter(function (x) { return x.id === id; })[0]; };
    m.fired = R.criteria.filter(function (c) { return c.fires; }).map(function (c) { return c.id; });
    m.trFired = m.tranches.filter(function (x) { return x.state !== 'no trigger'; });
    m.metCount = m.fired.length + (m.trFired.length ? 1 : 0);
    if (m.partA) { m.fired = m.fired.filter(function (id) { return id === 'C3' || id === 'C4'; });
      var pm = (m.plan && m.plan.sell_criteria_met) || null; if (pm) m.fired = pm.filter(function (id) { return id === 'C3' || id === 'C4'; });
      m.metCount = m.fired.length + ((pm ? pm.indexOf('C6') >= 0 : m.trFired.length) ? 1 : 0); }
    var me = m.rs.filter(function (q) { return q.k === 'me'; }).map(function (q) { return q.d; });
    m.me3 = me.length >= 4 ? me[me.length - 4] : null; m.me1 = me.length >= 2 ? me[me.length - 2] : null;
    /* 29-Oct-2026 08:33 (Richard: "Q3 = B", D-PMS-V4-104; replaces 28-Oct's "from the last month-end"): the trend arrow starts at the last
       month-end at least 14 calendar days before today's reading, else the month-end before it, so it always covers two to six weeks */
    m.me0 = me.length ? me[me.length - 1] : null; m.trendFrom = null;
    for (var tk = me.length - 1; tk >= 0; tk--) { if ((Date.parse(m.asof) - Date.parse(me[tk])) / 864e5 >= 14) { m.trendFrom = me[tk]; break; } }
    var fridayFor = function (d) { var f = m.rs.filter(function (q) { return (q.k === 'fr' || q.k === 'me') && q.d <= d; }); return f.length ? f[f.length - 1] : null; };
    var rsAt = function (d) { return m.rs.filter(function (q) { return q.d === d; })[0] || lastOnOrBefore(m.rs, 'd', d); };
    var dailyAt = function (d) { return lastOnOrBefore(m.daily, 'd', d); };
    var nubAt = function (d) { var n = m.nub.filter(function (q) { return q.d <= d; }); return n.length ? n[n.length - 1] : null; };
    var minNub = function (n) { if (!n) return null; var a = [n.sales, n.tp].filter(function (v) { return v != null; }); return a.length ? Math.min.apply(null, a) : null; };
    var near = function (v, trig, band) { return v != null && (v - trig) <= band; };
    /* 29-Oct-2026 (D-PMS-V4-118; Richard on Carlsberg's 200D MA item, "CHECK IF THIS IS CORRECT"): the relative 200D MA's change
       over the month is "close" to its sell line only at +0.1% or below, or when falling fast enough (today against the last
       Friday reading) to reach 0 by the next Friday. The old 1-point band showed Carlsberg at +0.31% and rising as red. */
    var c2near = function (v) { var c = (Hd.reading.criteria || []).filter(function (x) { return x.id === 'C2'; })[0] || {};
      return v != null && (v <= 0.001 || (c.today != null && c.value != null && c.today < c.value && 2 * c.today - c.value <= 0)); };
    var e = m.e, info = m.probing;
    var f1 = function (d, k) { var q = d ? fridayFor(d) : null; return q ? q[k] : null; };
    m.rows = [];
    var c1 = m.c('C1'), c2 = m.c('C2'), c3 = m.c('C3'), c4 = m.c('C4'), c5 = m.c('C5');
    m.rows.push({ id: 'C1', label: 'Industry RS below 30', sub: 'read each Friday; sells the whole holding', lo: 0, hi: 99, trigger: 30, triggerSide: 'below', state: info ? 'info' : c1.fires ? 'fires' : near(c1.value, 30, 10) ? 'near' : 'clear',
      marks: [{ v: e ? e.ind : null, kind: 'entry', label: 'bought' }, { v: f1(m.me3, 'ind'), kind: 'm3' }, { v: f1(m.me1, 'ind'), kind: 'm1' }, { v: f1(m.me0, 'ind'), kind: 'm0' }, { v: f1(m.trendFrom, 'ind'), kind: 'tf' }, { v: c1.value, kind: 'latest' }, { v: c1.today, kind: 'today' }],
      text: c1.fires ? 'Sell signal: Industry RS was ' + c1.value + ' on ' + fmtD(c1.reading_day) + '.' : 'Industry RS was ' + c1.value + ' on ' + fmtD(c1.reading_day) + ', ' + (c1.value - 30) + ' points above 30.', text2: e ? 'It was ' + e.ind + ' when tranche 1 was bought.' : '' });
    var sl = function (d) { var q = d ? fridayFor(d) : null; var x = q ? dailyAt(q.d) : null; return x ? x.slope : null; };
    m.rows.push({ id: 'C2', label: 'The relative 200D MA: change over the month', sub: 'read each Friday; sells at 0 or below', lo: -0.04, hi: 0.08, trigger: 0, triggerSide: 'below', fmt: function (v) { return br((v * 100).toFixed(1) + '%'); }, state: info ? 'info' : c2.fires ? 'fires' : c2near(c2.value) ? 'near' : 'clear',
      marks: [{ v: e ? e.slope : null, kind: 'entry', label: 'bought' }, { v: sl(m.me3), kind: 'm3' }, { v: sl(m.me1), kind: 'm1' }, { v: sl(m.me0), kind: 'm0' }, { v: sl(m.trendFrom), kind: 'tf' }, { v: c2.value, kind: 'latest' }, { v: c2.today, kind: 'today' }],
      text: (c2.fires ? 'Sell signal: the average ' : 'No sell signal: the average ') + (Math.abs(c2.value) < 0.0005 ? 'was flat (a change of less than 0.1%)' : (c2.value >= 0 ? 'rose ' : 'fell ') + Math.abs(c2.value * 100).toFixed(1) + '%') + ' over the month to ' + fmtD(c2.reading_day) + '.', text2: e && e.slope != null ? 'When tranche 1 was bought, it had ' + (e.slope >= 0 ? 'risen ' : 'fallen ') + Math.abs(e.slope * 100).toFixed(1) + '% over the month.' : '' });
    var v3 = c3.value, s3met = v3.sector_rs != null && v3.sector_rs < 50, s3other = v3.stock_rs != null && v3.stock_rs < 70;   /* 29-Oct-2026 re-check: a missing reading is never "below" a line */
    var r3 = function (d, k) { var q = d ? rsAt(d) : null; return q ? q[k] : null; };
    m.rows.push({ id: 'C3s', label: 'Sector RS below 50 (sells with Stock RS below 70)', sub: 'read at the month-end; sells the whole holding', lo: 0, hi: 99, trigger: 50, triggerSide: 'below', state: info ? 'info' : c3.fires ? 'fires' : (s3met || s3other || near(v3.sector_rs, 50, 10)) ? 'near' : 'clear',
      marks: [{ v: e ? e.sec : null, kind: 'entry', label: 'bought' }, { v: r3(m.me3, 'sec'), kind: 'm3' }, { v: r3(m.me1, 'sec'), kind: 'm1' }, { v: r3(m.me0, 'sec'), kind: 'm0' }, { v: r3(m.trendFrom, 'sec'), kind: 'tf' }, { v: v3.sector_rs, kind: 'latest' }, { v: (c3.today || {}).sector_rs, kind: 'today' }],
      text: c3.fires ? 'Sell signal: Sector RS was ' + v3.sector_rs + ' and Stock RS ' + v3.stock_rs + ' at the ' + fmtD(c3.reading_day) + ' month-end.' : s3met ? 'Sector RS was ' + v3.sector_rs + ' at the ' + fmtD(c3.reading_day) + ' month-end, below 50, but ' + (v3.stock_rs == null ? 'Stock RS has no reading.' : 'Stock RS ' + v3.stock_rs + ' was not below 70.') : 'Sector RS was ' + v3.sector_rs + ' at the ' + fmtD(c3.reading_day) + ' month-end, ' + (v3.sector_rs - 50) + ' above 50.', text2: e ? 'It was ' + e.sec + ' when tranche 1 was bought.' : '' });
    m.rows.push({ id: 'C34', label: 'Stock RS: 70 line (sells with Sector RS below 50); 50 line (sells with SS Breadth below zero)', sub: 'read at the month-end; sells the whole holding', lo: 0, hi: 99, trigger: 70, trigger2: 50, triggerSide: 'below', state: info ? 'info' : (c3.fires || c4.fires) ? 'fires' : (s3other || near(v3.stock_rs, 70, 10)) ? 'near' : 'clear',
      marks: [{ v: e ? e.s : null, kind: 'entry', label: 'bought' }, { v: r3(m.me3, 's'), kind: 'm3' }, { v: r3(m.me1, 's'), kind: 'm1' }, { v: r3(m.me0, 's'), kind: 'm0' }, { v: r3(m.trendFrom, 's'), kind: 'tf' }, { v: v3.stock_rs, kind: 'latest' }, { v: (c3.today || {}).stock_rs, kind: 'today' }],
      text: 'Stock RS was ' + v3.stock_rs + ' at the ' + fmtD(c3.reading_day) + ' month-end, ' + (v3.stock_rs < 50 ? 'below both lines.' : v3.stock_rs < 70 ? 'below 70 but above 50.' : (v3.stock_rs - 70) + ' above 70.'), text2: e ? 'It was ' + e.s + ' when tranche 1 was bought.' : '' });
    var v4 = c4.value || {}, b4 = minNub({ sales: v4.ss_sales_nub100, tp: v4.ss_pt_nub100 });
    m.rows.push({ id: 'C4b', label: 'Net Upgrade Breadth, the weaker of the two counts (sells with Stock RS below 50)', sub: 'read at the month-end on the 100-day count', lo: -1, hi: 1, trigger: 0, triggerSide: 'below', fmt: function (v) { return pctS(v); }, state: info ? 'info' : c4.fires ? 'fires' : (b4 != null && b4 <= 0.1) ? 'near' : 'clear',
      marks: [{ v: e ? minNub(nubAt(e.grid_day)) : null, kind: 'entry', label: 'bought' }, { v: m.me3 ? minNub(nubAt(m.me3)) : null, kind: 'm3' }, { v: m.me1 ? minNub(nubAt(m.me1)) : null, kind: 'm1' }, { v: m.me0 ? minNub(nubAt(m.me0)) : null, kind: 'm0' }, { v: m.trendFrom ? minNub(nubAt(m.trendFrom)) : null, kind: 'tf' }, { v: b4, kind: 'latest' }],
      text: v4.analyst_data === false ? 'No analyst data was held at the ' + fmtD(c4.reading_day) + ' month-end.' : (c4.fires ? 'Sell signal: ' : '') + 'Net Upgrade Breadth was ' + (v4.ss_sales_nub100 == null ? 'not available' : pctS(v4.ss_sales_nub100)) + ' on sales estimates and ' + (v4.ss_pt_nub100 == null ? 'not available' : pctS(v4.ss_pt_nub100)) + ' on target prices at the ' + fmtD(c4.reading_day) + ' month-end.',
      text2: v4.stock_rs == null ? 'Stock RS has no reading, so this rule cannot sell.' : 'Stock RS was ' + v4.stock_rs + (v4.stock_rs < 50 ? ', below 50, so this rule can sell.' : ', above 50, so this rule cannot sell yet.') });
    var dl = dailyAt(m.asof) || {}, cl = dl.c;
    var rd = function (d) { var q = d ? dailyAt(d) : null; return q ? q.rdh : null; };
    m.rows.push({ id: 'C5', label: 'Relative price against its 52-week high (sells more than 25% below)', sub: 'read at the month-end; sells the whole holding', lo: -0.5, hi: 0, trigger: -0.25, triggerSide: 'below', fmt: function (v) { return pct0(v); }, state: info ? 'info' : c5.fires ? 'fires' : near(c5.value, -0.25, 0.05) ? 'near' : 'clear',
      marks: [{ v: e ? e.rdh : null, kind: 'entry', label: 'bought' }, { v: rd(m.me3), kind: 'm3' }, { v: rd(m.me1), kind: 'm1' }, { v: rd(m.me0), kind: 'm0' }, { v: rd(m.trendFrom), kind: 'tf' }, { v: c5.value, kind: 'latest' }, { v: c5.today, kind: 'today' }],
      text: (c5.fires ? 'Sell signal: relative price was ' : 'No sell signal: relative price was ') + Math.round(-c5.value * 100) + '% below its 52-week high at the ' + fmtD(c5.reading_day) + ' month-end.', text2: (dl.trig && cl) ? (dl.trig <= cl ? 'Today the share price is ' + Math.round((cl - dl.trig) / cl * 100) + '% above the price at which this rule sells, about ' + Math.round(dl.trig) + '.' : 'Today the share price is ' + Math.round((dl.trig - cl) / dl.trig * 100) + '% below the price at which this rule sells, about ' + Math.round(dl.trig) + '.') : '' });
    if (m.tranches.length) {
      var coreA = !!(Hd.system && Hd.system.category === 'Core Investment');   /* AJ-2026-12-07: Part A Sell Criterion 3 is measured from the New Investment (the earliest tranche), on the whole holding */
      var tr = coreA ? m.tranches.slice().sort(function (a, b) { return (a.tranche_number || 0) - (b.tranche_number || 0); })[0]
                     : m.tranches.slice().sort(function (a, b) { return a.distance_to_level_pct - b.distance_to_level_pct; })[0];
      var lv = (Hd.levels.filter(function (x) { return x.tranche === tr.tranche_number; })[0] || { pts: [] }).pts;
      var fallAt = function (d) { if (!d) return null; var q = null; for (var i = 0; i < lv.length; i++) { if (lv[i][0] <= d) q = lv[i]; else break; } var c = dailyAt(d); return (q && c && c.c) ? (c.c - q[1]) / c.c : null; };
      var lt = tr.distance_to_level_pct / 100;
      m.rows.push({ id: 'C6', label: coreA ? 'Sell Criterion 3: the share price against its level, 30% below the highest close since the New Investment' : 'The 30% level: the share price against the nearest tranche\'s level, 30% below its highest close since it was bought', sub: coreA ? 'a close below it, with Stock RS below 70, sells the whole holding (read daily)' : 'a close below it, with Stock RS below 70, sells that tranche', lo: -0.1, hi: 0.35, trigger: 0, triggerSide: 'below', fmt: function (v) { return pct0(v); }, state: info ? 'info' : tr.state !== 'no trigger' ? 'fires' : lt <= 0.10 ? 'near' : 'clear',
        marks: [{ v: 0.30, kind: 'entry', label: 'bought' }, { v: fallAt(m.me3), kind: 'm3' }, { v: fallAt(m.me1), kind: 'm1' }, { v: fallAt(m.me0), kind: 'm0' }, { v: fallAt(m.trendFrom), kind: 'tf' }, { v: lt, kind: 'latest' }],
        text: (function () { if (tr.state === 'no trigger') return 'The share price can fall a further ' + Math.round(tr.distance_to_level_pct) + '% before it reaches tranche ' + tr.tranche_number + '\'s 30% level' + ((Hd.levels.filter(function (x) { return x.tranche === tr.tranche_number; })[0] || {}).level != null ? ', ' + fpx(Hd.levels.filter(function (x) { return x.tranche === tr.tranche_number; })[0].level) : '') + '.'; var rel = /close >= ([0-9.]+)/.exec(tr.state), td = tr.trigger && tr.trigger.day; if (info) return 'Tranche ' + tr.tranche_number + ' fell below its 30% level' + (td ? ' on ' + fmtD(td) : '') + '; for a Speculative Bet this is information only.'; return 'Triggered' + (td ? ' on ' + fmtD(td) : '') + ': tranche ' + tr.tranche_number + ' is in its release window, sold after a close at or above ' + (rel ? (+rel[1]).toFixed(2) : 'its release price') + ' or on the 63rd trading day.'; })(),
        text2: (tr.state !== 'no trigger' ? 'The price is ' + Math.round(tr.distance_to_level_pct) + '% above the 30% level; ' : '') + 'Stock RS today is ' + tr.stock_rs_today + '.' });
    }
    /* 2-Nov-2026 (D-PMS-V4-132): one row per Speculative Bet tranche under the 10-day stop-loss rule (a Core Investment has
       none); the rule's verdict is the alignment calculation script's (H.stops), the sale date and data check the Framework 14 reader's.
       The row measures the price against the stop-loss; it is "near" while testing or within 3% of the MA. */
    maTranches(m).forEach(function (t) {
      var s = t.s, pts = s.pts || [], mpts = s.ma_pts || [];
      var at = function (a, d) { var v = null; for (var i = 0; i < a.length; i++) { if (a[i][0] <= d) v = a[i][1]; else break; } return v; };
      var dAbove = function (d) { if (!d) return null; var st = at(pts, d), c = dailyAt(d); return (st != null && c && c.c) ? (c.c - st) / c.c : null; };
      var now = dAbove(m.asof), maNow = s.ma_level != null ? s.ma_level : at(mpts, m.asof), cNow = (dailyAt(m.asof) || {}).c;
      var aboveMa = (maNow != null && cNow) ? (cNow - maNow) / cNow : null, bw = bufWords(t.buf);
      var st = t.state === 'exit_confirmed' ? 'fires' : (t.state === 'triggered' || (aboveMa != null && aboveMa <= 0.03)) ? 'near' : 'clear';
      m.rows.push({ id: 'MA' + t.n, label: 'Tranche ' + t.n + ': the ' + maName(s.stop_ma) + ' and its stop-loss' + (bw ? ' (the MA less ' + bw + ')' : ''), sub: 'the 10-day stop-loss rule; sells this tranche', lo: -0.2, hi: 0.3, trigger: 0, triggerSide: 'below', fmt: function (v) { return pct0(v); }, state: st,
        marks: [{ v: dAbove(t.entry), kind: 'entry', label: 'bought' }, { v: dAbove(m.me3), kind: 'm3' }, { v: dAbove(m.me1), kind: 'm1' }, { v: dAbove(m.me0), kind: 'm0' }, { v: dAbove(m.trendFrom), kind: 'tf' }, { v: now, kind: 'latest' }],
        text: maRowText(t, now), text2: 'The MA is ' + (maNow != null ? fpx(maNow) : 'n/a') + ' and the stop-loss ' + (s.stop_level != null ? fpx(+s.stop_level) : 'n/a') + (now != null ? '; the price is ' + Math.round(Math.abs(now) * 100) + '% ' + (now >= 0 ? 'above' : 'below') + ' the stop-loss' + (aboveMa != null ? ' and ' + Math.round(Math.abs(aboveMa) * 100) + '% ' + (aboveMa > 0 ? 'above' : 'at or below') + ' the MA.' : '.') : '.') });
    });
    /* AJ-2026-12-07 (Richard 06:48: "REMOVE "RULES" RELATED TO CAPITAL DEPLOYMENT"; Part A rule 26): a Core Investment's exit section shows only
       Part A's three Sell Criteria (Sector RS with Stock RS, Net Upgrade Breadth with Stock RS, the 30% level from the New Investment) */
    if (m.partA) m.rows = m.rows.filter(function (r) { return ['C3s', 'C34', 'C4b', 'C6'].indexOf(r.id) >= 0; });
    /* 28-Oct-2026 (Richard: "today's value ... should be most prominent visual"): today's value is the large mark; its colour says
       whether the Sell Criterion would be met on today's readings (red), is close (amber) or is clear (black). Net Upgrade Breadth
       gets a today's value too: the weaker of the latest daily 100-day counts for sales estimates and target prices (the same
       counts the month-end rule reads). A Speculative Bet's 10-day stop-loss rule rows and the 30% level row read each day's close, so their deciding reading is today's. */
    var c3t_ = c3.today || {}, SSm = (Hd.ss || {}).metrics || {}, lastBD = function (k) { var a = ((SSm[k] || {}).breadth_daily || []).filter(function (q) { return q.v != null; }); return a.length ? a[a.length - 1] : null; };
    var bS = lastBD('sales'), bP = lastBD('tp'), bT = minNub({ sales: bS ? bS.v : null, tp: bP ? bP.v : null }), bTd = [bS, bP].filter(Boolean).map(function (q) { return q.d; }).sort().pop() || null;
    var stT = c3t_.stock_rs, seT = c3t_.sector_rs;
    var lt = function (a, b) { return a != null && b != null && a < b; };   /* 29-Oct-2026 re-check: null is never below a line */
    var tState = {
      C1: function (v) { return v < 30 ? 'fires' : near(v, 30, 10) ? 'near' : 'clear'; },
      C2: function (v) { return v <= 0 ? 'fires' : c2near(v) ? 'near' : 'clear'; },
      C3s: function (v) { return (v < 50 && lt(stT, 70)) ? 'fires' : (v < 50 || lt(stT, 70) || near(v, 50, 10)) ? 'near' : 'clear'; },
      C34: function (v) { return ((v < 70 && lt(seT, 50)) || (v < 50 && bT != null && bT < 0)) ? 'fires' : (v < 70 || near(v, 70, 10)) ? 'near' : 'clear'; },
      C4b: function (v) { return (v < 0 && stT != null && stT < 50) ? 'fires' : v <= 0.1 ? 'near' : 'clear'; },
      C5: function (v) { return v < -0.25 ? 'fires' : near(v, -0.25, 0.05) ? 'near' : 'clear'; }
    };
    m.todayBreadth = { v: bT, d: bTd };
    m.rows.forEach(function (r) {
      r.m1d = m.trendFrom;
      if (m.notHeld && r.sub) r.sub = r.sub.replace('sells the whole holding', 'would sell a holding');
      if (r.id === 'C2') r.nfmt = function (v) { return br((v * 100).toFixed(1) + '%'); };
      if (r.id === 'C4b' && bT != null) r.marks.push({ v: bT, kind: 'today', d: bTd });
      if (r.id === 'C6' || /^MA/.test(r.id)) { r.ruleIsToday = true; r.todayState = r.state; return; }
      if (r.state === 'info') { r.todayState = 'info'; return; }
      var t = r.marks.filter(function (q) { return q.kind === 'today'; })[0];
      if (t && t.v != null && tState[r.id]) r.todayState = tState[r.id](t.v);
      /* 29-Oct-2026 re-check (Ashtead and six other recent listings): no reading on the rule's day is said plainly, never as a number */
      var la_ = r.marks.filter(function (q) { return q.kind === 'latest'; })[0];
      if (!la_ || la_.v == null) { r.state = 'clear'; r.noReading = true; r.text = NOREAD[r.id] || 'No reading on the day this rule reads it.'; r.text2 = ''; }
    });
    var order = { fires: 0, near: 1, clear: 2, info: 3 };
    /* 18-Oct-2026 re-check: "nearest first" now means nearest, measured as the distance from the reading the rule acts on to the
       line that sells, as a share of the row's scale (before, rows of the same colour kept their build order) */
    m.rows.forEach(function (r) { var la = r.marks.filter(function (q) { return q.kind === 'latest'; })[0]; r.dist = (la && la.v != null) ? (la.v - r.trigger) / (r.hi - r.lo) : 9; });
    /* a two-part Sell Criterion is only as near as its further part */
    var rsD = function (v, line) { return v == null ? 9 : (v - line) / 99; }, nubD = (b4 == null ? 9 : b4 / 2);
    m.rows.forEach(function (r) {
      if (r.id === 'C3s') r.dist = Math.max(rsD(v3.sector_rs, 50), rsD(v3.stock_rs, 70));
      if (r.id === 'C4b') r.dist = Math.max(nubD, rsD(v4.stock_rs, 50));
      if (r.id === 'C34') r.dist = Math.min(Math.max(rsD(v3.stock_rs, 70), rsD(v3.sector_rs, 50)), Math.max(rsD(v3.stock_rs, 50), nubD));
    });
    m.rowsSorted = m.rows.slice().sort(function (a, b) { return (order[a.state] - order[b.state]) || (a.dist - b.dist); });
    m.nearestRow = m.rows.filter(function (r) { return r.state === 'near' || r.state === 'clear'; }).sort(function (a, b) { return a.dist - b.dist; })[0] || m.rows[0];
    m.ahead = m.probing ? [] : lookAhead(R, m.asof, bT).filter(function (a) { return !m.partA || a.id === 'C3' || a.id === 'C4'; });
    m.earlyText = aheadWords(m.ahead, m.asof);
    return m;
  }

  /* ------------------------------------------------------------------ text pieces */
  function stateWords(m) {
    if (m.core) { var po = (m.plan && m.plan.order_state) || '';
      if (/^SELL/.test(po)) return po;
      return m.ahead && m.ahead.length ? 'No sell signal yet at the last readings of Sell Criteria 1, 2 and 3. ' + m.earlyText : 'No sell signal from Sell Criteria 1, 2 and 3 of the Investment Approach, Signed Off Dec-26.'; }
    if (m.probing) return m.status + ': the 10-day stop-loss rule decides the sale. ' + maWords(m) + ' The six Sell Criteria are shown for information.';
    var ma = (m.betLines && !m.probing && maWords(m)) ? ' Its Speculative Bet tranches, each also on its own line under the 10-day stop-loss rule: ' + maWords(m).replace(/^./, function (c) { return c.toLowerCase(); }) : '';   /* 2-Nov-2026: MA SLs are retired for a full Core tranche; BET-IN-CORE-2026-11-19: a Bet tranche inside a Core Investment keeps its own line */
    var o = m.R.order_state_criteria != null ? m.R.order_state_criteria : m.order;
    if (/^AWAITING/.test(o)) return 'AWAITING REPLACEMENT: ' + m.metCount + ' of ' + SIXN(m) + ' ' + (m.metCount === 1 ? 'gives a sell signal' : 'give a sell signal') + '; it is sold when a replacement is bought, under your one-off in/out link.' + ma;
    if (/^SELL/.test(o)) return o + ma;
    if (o === 'no signal' || !o) return (ma ? ma.slice(1) + ' ' : '') + (m.ahead && m.ahead.length ? 'No sell signal yet at ' + SIXN(m) + '\'s last readings. ' + m.earlyText : 'No sell signal from any of ' + SIXN(m) + '.');
    return o + ma;
  }
  /* 31-Oct-2026 re-check (D-PMS-V4-126): the per-stock page's header had no order line, so after the 30-Oct month-end Arteche's page
     said nowhere at the top that the rules sell it on Tuesday 3-Nov, while items 11 and 12, written on the 29-Oct readings, still said
     "no sell signal" and "the rules allow an add". One line now says what the rules do today, from the readings, with the add room. */
  var ME_TESTS = { C3: 1, C4: 1, C5: 1 };
  function firedWords(m) {
    return m.fired.map(function (id) { var c = m.c(id), w = (m.partA && PA_WORDS[id]) || CRIT_WORDS[id] || id; if (!(m.partA && PA_WORDS[id])) w = w.replace(/^(Relative|The|A) /, function (s) { return s.toLowerCase(); });   /* Sector RS, Stock RS and Industry RS keep their capitals */
      return w + ' (' + (ME_TESTS[id] ? 'the ' + fmtD(c.reading_day) + ' month-end reading' : 'the Friday ' + fmtD(c.reading_day) + ' reading') + ')'; }).join('; ');
  }
  function orderLine(m) {
    if (m.notHeld) return '';
    var o = m.R.order_state_criteria != null ? m.R.order_state_criteria : m.order, tue = (/(\d{4}-\d{2}-\d{2})/.exec(o || '') || [])[1], pill = '', words;
    if (m.probing) words = esc(stateWords(m));
    else if (/^AWAITING/.test(o) && m.fired.length) { pill = 'AWAITING REPLACEMENT'; words = '<b>Sell signal:</b> ' + esc(firedWords(m)) + '. It is held under your one-off in/out link, so the rules sell it when its replacement is bought.'; }
    else if (/^SELL/.test(o) && m.fired.length) { pill = 'SELL ON TUESDAY' + (tue ? ' ' + fmtD(tue).toUpperCase() : ''); words = '<b>Sell signal:</b> ' + esc(firedWords(m)) + '. The rules sell the whole holding at the Tuesday ' + (tue ? fmtD(tue) + ' ' : '') + 'session.'; }
    else if (/^(SELL|AWAITING)/.test(o)) { pill = /^AWAITING/.test(o) ? 'AWAITING REPLACEMENT' : 'SELL ON TUESDAY'; words = esc(o); }
    else if (m.ahead && m.ahead.length) { pill = aheadPill(m.ahead); words = '<b>No sell signal yet</b> at ' + SIXN(m) + '\'s last readings. ' + esc(m.earlyText); }
    else words = '<b>No sell signal</b> from any of ' + SIXN(m) + '.';
    return '<div class="sub orderline">' + (pill ? '<span class="pill red">' + esc(pill) + '</span> ' : '') + words + '</div>' +
      '<div class="sub">Room to add: ' + roomWords(m, m.R.add_rule || {}) + '</div>';
  }
  /* items 11 and 12 are written at a run, on that day's readings; when a Friday or month-end reading has been taken since, say so above
     them, with what that reading gives, so the written text can never stand alone against today's readings */
  function writtenBefore(m, wr) {
    if (!wr || m.notHeld) return '';
    var days = {}; m.R.criteria.forEach(function (c) { if (c.reading_day && c.reading_day > wr) days[c.reading_day] = 1; });
    var dl = Object.keys(days).sort(); if (!dl.length) return '';
    var f = firedWords(m), n = m.fired.length, o = m.R.order_state_criteria != null ? m.R.order_state_criteria : m.order, tue = (/(\d{4}-\d{2}-\d{2})/.exec(o || '') || [])[1];
    var gives = m.probing ? (n ? (n === 1 ? 'would give a sell signal' : 'would give sell signals') + ' for a Core Investment (information only for ' + (/^[AEIOU]/.test(m.status) ? 'an ' : 'a ') + m.status + '): ' + f : 'would give no sell signal even for a Core Investment')
      : n ? (n === 1 ? 'give a sell signal: ' : 'give sell signals: ') + f + (/^AWAITING/.test(o) ? '. It is held under your one-off in/out link, so the rules sell it when its replacement is bought' : /^SELL/.test(o) ? '. The rules sell the whole holding at the Tuesday ' + (tue ? fmtD(tue) + ' ' : '') + 'session' : '')
      : 'give no sell signal from ' + SIXN(m) + '';
    return '<div class="wbefore" style="border-left:3px solid ' + C.amber + ';background:rgba(191,135,0,0.08);padding:6px 10px;margin:2px 0 10px;font-size:13px;line-height:1.45">' +
      '<b>Written before the ' + dl.map(function (d) { return fmtD(d); }).join(' and ') + ' readings.</b> The ' + dl.map(function (d) { return fmtD(d); }).join(' and ') + ' readings ' + esc(gives) + '. ' +
      'Where this text differs from the top of the page or item 10 (Distance from SLs), those show today\'s readings.</div>';
  }
  /* item 12's two rule items are coloured from today's readings for a Core Investment (the writer's colour is for the day it was written) */
  function ruleColour(m, it) {
    if (m.probing || !it || !it.criterion) return it.id;
    if (/^The rules: no sell signal/.test(it.criterion)) return m.metCount ? 'red' : (m.ahead && m.ahead.length ? 'grey' : 'green');
    if (/^The rules: room below/.test(it.criterion)) { var r = (m.R.add_rule || {}).room_pct; return r == null ? it.id : r >= 1.67 ? 'green' : r > 0 ? 'grey' : 'red'; }
    return it.id;
  }
  function oneLine(m) {
    var stop = (m.H.stops && m.H.stops[0]) ? String(m.H.stops[0].label || '').replace(/(\d{4})-(\d{2})-(\d{2})/g, function (s) { return fmtD(s); }).replace(/^[A-Z ]+(?= )/, function (s) { return s.toLowerCase(); }) : '';
    var lose = m.core ? ' ' + coreLoseWords(m) : ' What we could lose: ' + (m.estNearer != null ? Math.max(0, m.estNearer).toFixed(2) : 'n/a') + '% of capital.';
    if (m.probing) return m.name + ' is ' + (/^[AEIOU]/.test(m.status) ? 'an ' : 'a ') + m.status + ', so the 10-day stop-loss rule decides the sale. ' + maWords(m) + lose;
    var nr = m.nearestRow, ex = !!m.betLines;   /* 2-Nov-2026: MA SLs are retired for a full Core tranche; BET-IN-CORE-2026-11-19: a Bet tranche's own line is named */
    return (ex ? maWords(m) + ' ' : '') + (m.metCount ? m.metCount + ' of ' + SIXN(m) + ' ' + (m.metCount === 1 ? 'gives a sell signal' : 'give a sell signal') + (/^AWAITING/.test(m.order) ? '; it is held under your one-off in/out link until a replacement is bought.' : '.') : 'No sell signal from any of ' + SIXN(m) + '. ' + (m.earlyText || 'Nearest to selling: ' + (nr ? nr.text : ''))) + lose;
  }

  function below(v) { return v == null ? 'n/a against' : Math.round(Math.abs(v) * 100) + '% ' + (v < 0 ? 'below' : 'above'); }
  /* round 3 (17-Oct-2026): the holding page said "yes" to an add for a Speculative Bet whose stop exit is confirmed (IMCD, D'Ieteren);
     the front page was fixed in round 2, this fixes the holding page. The data's add rule does not yet know about stop exits. */
  function coreLoseWords(m) { var p = m.plan || {}, f = p.pct_fall_to_sell_criterion_3_level, z = m.R.size_pct;
    return (f != null && z != null) ? 'What we could lose: ' + (z * f / 100).toFixed(2) + '% of AUM if the price falls to the Sell Criterion 3 level (' + fpx(p.sell_criterion_3_level) + ', ' + f.toFixed(1) + '% below the last close).' : 'What we could lose: n/a.'; }
  function roomWords(m, add) {
    if (m.core) { var pl = m.plan || {};   /* Part A rule 20: about 2.5% of AUM, 10% or more above the New Investment, a new Trade Setup inside its purchase window, a Filter passed today, at most two adds, never above 15% */
      if (pl.add_allowed === true) return '<b>Yes today:</b> an add of about 2.5% of AUM is allowed (Part A rule 20); the decision is yours.';
      if (pl.add_allowed === false) return '<b>No:</b> ' + esc((pl.add_not_allowed_because || []).join('; ')) + '.';
      return '<b>Not known:</b> no reading from the daily calculation.'; }
    var sx = m.betLines && !/MA SL/.test(add.why || '') ? /EXIT CONFIRMED (\d{4}-\d{2}-\d{2})/.exec((m.H.stops && m.H.stops[0] && m.H.stops[0].label) || '') : null;
    if (sx) return '<b>No:</b> its exit under the 10-day stop-loss rule was confirmed on ' + fmtD(sx[1]) + ', so the rule allows no add.';
    if (/MA SL is not intact/.test(add.why || '')) return '<b>No:</b> a tranche is testing its MA or has a confirmed exit under the 10-day stop-loss rule, so the rule allows no add to a Speculative Bet.';
    if (add.allowed === null && /no MA SL reading/.test(add.why || '')) return '<b>Not known:</b> a tranche has no reading under the 10-day stop-loss rule.';
    if (add.allowed && m.ahead && m.ahead.length) return aheadAddWords(m.ahead, add);
    if (add.allowed) return '<b>Yes:</b> the rule allows a next add of ' + add.next_add_pct + '% of capital (' + (add.room_pct != null ? add.room_pct.toFixed(2) : 'n/a') + '% of room below its ' + add.limit_pct + '% limit' + (add.tranche_size_why ? '; tranche size: ' + esc(add.tranche_size_why) : '') + ').';
    if (/Sell Criterion has fired/.test(add.why || '')) return '<b>No:</b> a Sell Criterion gives a sell signal, so the rule allows no add.';
    return '<b>No:</b> it holds ' + esc(String(add.why || '').split(';')[0].replace(/ \(.*\)$/, '')) + '.';
  }
  /* AL-2026-12-07 (R5, Richard 5:21 UK): the List and the Trade Setup step in the page header */
  function listWords(sy) { if (!sy || !sy.list) return ''; return (sy.list === 'Primary' ? 'Primary List' : 'Secondary/Backup List') + ' &middot; ' + (sy.step && sy.step !== 'none' ? sy.step : 'no Trade Setup step') + (sy.trade ? ' &middot; ' + sy.trade : '') + (sy.window_sessions_left != null ? ' &middot; ' + sy.window_sessions_left + ' session' + (sy.window_sessions_left === 1 ? '' : 's') + ' left in the purchase window' : ''); }
  window.PMS_LIST_WORDS = listWords;
  function renderHeader(el_, m) {
    var R = m.R, e = m.e, now = m.H.at_now || null;
    var pill = m.probing ? 'blue' : /^AWAITING|^SELL|^MA SL/.test(m.order) || m.metCount || (m.ahead && m.ahead.length) ? 'red' : 'grey';
    var c3 = m.c('C3'), c1 = m.c('C1'), c5 = m.c('C5');
    var add = R.add_rule || {};
    el_.innerHTML =
      '<div><h1>' + esc(m.name) + ' <span class="mut" style="font-size:12px;font-weight:400">' + esc(m.t) + '</span></h1>' +
      '<div class="sub">' + esc(m.ind) + ' &middot; ' + esc(m.sec) + '</div>' +
      (listWords(m.H.system) ? '<div class="sub" style="font-weight:600;color:#1d4f3a">' + listWords(m.H.system) + '</div>' : '') +
      '<div class="sub mut">Cohort: ' + esc(m.coh || 'no named cohort') + '</div>' +
      '<div style="margin-top:8px"><span class="pill ' + pill + '">' + esc(m.status) + '</span> ' + (m.oneOff ? '<span class="pill grey">held under your one-off in/out link</span>' : '') + '</div>' +
      '<div class="kv" style="margin-top:6px"><span class="k">Order sheet</span><span class="v">' + esc(stateWords(m)) + '</span></div></div>' +
      '<div class="kv"><span class="k">Position</span><span class="v"><span class="big">' + R.size_pct.toFixed(1) + '%</span> of capital now in ' + m.tranches.length + ' tranche' + (m.tranches.length === 1 ? '' : 's') + (R.ubs_weight_pct != null ? ' <span class="mut">(UBS: ' + R.ubs_weight_pct.toFixed(2) + '% on ' + fmtDY(R.ubs_asof) + (R.ubs_diff_pp != null && Math.abs(R.ubs_diff_pp) >= 0.3 ? '; the PMS book differs from UBS by ' + Math.abs(R.ubs_diff_pp).toFixed(2) + ' points on that date' : '') + ')</span>' : '') + '</span>' +
      '<span class="k">Tranches</span><span class="v">' + m.tranches.map(function (tr) { return 'tranche ' + tr.tranche_number + ': ' + tr.size_pct.toFixed(1) + '% now (' + (tr.entry_size_pct != null ? tr.entry_size_pct.toFixed(2) : '?') + '% at entry), bought ' + fmtDY(tr.entry_date) + (tr.entry_date_caution ? ' <span class="mut">(record start, not necessarily the purchase date)</span>' : ''); }).join('<br>') + '</span>' +
      '<span class="k">Room to add</span><span class="v">' + roomWords(m, add) + '</span></div>' +
      (m.core ? '<div class="kv"><span class="k">What we could lose (% of AUM)</span><span class="v">' + esc(coreLoseWords(m).replace(/^What we could lose: /, '')) + '</span>' :
      '<div class="kv"><span class="k">What we could lose (% of capital)</span><span class="v"><span class="big">' + (m.estNearer != null ? Math.max(0, m.estNearer).toFixed(2) : 'n/a') + '%</span> if the price falls to each tranche\'s nearer exit level; ' + (m.est != null ? Math.max(0, m.est).toFixed(2) : 'n/a') + '% if it falls to the 30% levels only.' + (m.est < 0 ? ' <span class="mut">The price is already below a 30% level.</span>' : '') + '</span>') +
      '<span class="k">Readings when tranche 1 was bought (' + (e ? fmtDY(e.entry_date) : 'n/a') + ')</span><span class="v">' + (e ? 'Stock RS ' + e.s + ', Sector RS ' + e.sec + ' and Industry RS ' + e.ind + '; relative price ' + below(e.rdh) + ' its 52-week high.' : 'n/a') + '</span>' +
      '<span class="k">Readings today (' + fmtD(m.asof) + ')</span><span class="v">Stock RS ' + (c3.today || {}).stock_rs + ', Sector RS ' + (c3.today || {}).sector_rs + ' and Industry RS ' + c1.today + '; relative price ' + below(c5.today) + ' its 52-week high.</span></div>';
  }

  function renderFund(el_, m) {
    var H = m.H, nx = H.next_results, T = H.tilts, parts = [];
    parts.push('<span><span class="k">Next results</span>' + (nx ? fmtDY(nx.date) + ' <span class="mut">(' + esc((nx.status || '').toLowerCase()) + ', the earnings calendar)</span>' : '<span class="mut">no date in the earnings calendar</span>') + '</span>');
    if (T) {
      var one = function (lab, x, missing) {
        if (!x) return lab + ' <span class="mut">' + missing + '</span>';
        var why = (x.why || '').slice(0, 600) + (x.matched_by === 'code' ? ' [Matched by its code: the target table names this row "' + x.key + '".]' : '');
        return lab + ' <span class="tilt" title="' + esc(why) + '">' + esc(x.tilt) + '</span>' + esc(x.word || '');
      };
      var dt = (T.file || '').replace(/^fff-target-|\.json$/g, '');
      parts.push('<span><span class="k">Portfolio Fitness for Fighting target tilts (' + esc(fmtDY(dt)) + ')</span>' +
        one('industry', T.industry, 'no row') + ' &middot; ' + one('sector', T.sector, 'no row for this sector in the target table') + ' &middot; ' + one('geography (' + esc(H.country) + ')', T.geography, 'no row') +
        ' <span class="mut">hover a letter for the reason</span></span>');
    } else parts.push('<span><span class="k">Portfolio Fitness for Fighting target tilts</span><span class="mut">no target table found</span></span>');
    el_.innerHTML = parts.join('');
  }

  /* ------------------------------------------------------------------ the share price chart (the Master Dashboard's) and Treatment B for volume under it */
  /* 29-Oct-2026 08:45 (Richard, item 1: "Do not have such extreme decimal places"): prices of 100 or more as whole numbers, 10 to 100 to one
     decimal, below 10 to two; the same rule as the price scale (chart-renderer-dashboard.js, PMS-DASH 16) */
  function fpx(v) { return v == null ? '' : v >= 100 ? String(Math.round(v)) : v >= 10 ? v.toFixed(1) : v.toFixed(2); }
  /* 13-Nov-2026: the moving averages' colours, as the share price chart draws them (chart-renderer-dashboard.js maColors), and a lighter tint */
  var MA_COL = { 5: '#8b0000', 10: '#e88a9a', 20: '#e74c3c', 50: '#ff8c00', 100: '#2ca02c', 150: '#1a5276', 200: '#4a3d9e' };
  var SHOW_200D_ALL = true;  /* Richard, 13-Nov-2026, Question 3 = A: the 200-day line and its stop-loss on every stock (information on a class it does not sell) */
  function lighten(hex, k) { var n = parseInt(String(hex).slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255, f = function (c) { return Math.round(c + (255 - c) * (1 - k)); };
    return 'rgb(' + f(r) + ',' + f(g) + ',' + f(b) + ')'; }
  /* PMSD-TRANCHE-COLOURS-2026-11-18 (Richard, 17-Nov-2026: "In the SP chart, colour coordinate each Tranche bought/added and its relevant 30% below the
     tranche line or relevant SL lines, so that each tranche is a slightly different colour. ... Goal is to visually signal which SLs go with which tranche"):
     one colour per tranche number, kept clear of the moving averages' colours, for its purchase mark, its 30% level and its stop-loss on chart 1, and its
     line on the charts below; a line several tranches share is drawn in alternating dashes of each one's colour; a tranche sold since is grey. */
  var TRCOL = ['#0b7a75', '#b7791f', '#2b6cb0', '#9c4221', '#5f6b00', '#4a5568'];
  function trCol(n) { return n ? TRCOL[(n - 1) % TRCOL.length] : '#8b949e'; }
  /* PMSD-AUM-2026-11-18 (Richard, 17-Nov-2026: "In the SP chart, next to "tranche added", add the % of AUM bought"): the tranche's size when bought
     (entry_size_pct, % of AUM at entry: his rule that every other % of AUM means today's value); a tranche sold since keeps no size in the record */
  function trSize(m, n) { var t = n ? m.tranches.filter(function (x) { return x.tranche_number === n; })[0] : null; return t && t.entry_size_pct != null ? t.entry_size_pct : null; }
  function overlayFor(m, short) {
    var H = m.H, lines = [], keys = [], fp = fpx;
    /* PMSD-MA-BUTTONS-2026-11-18 (Richard, 18-Nov-2026, two screenshots of Xvivo: "the 20D button is on in one and toggled off in another, yet the 20D line is
       in both. The 20D label is broken, too. Error. Fix it"): a moving average is drawn only when its button is on, on every holding, in both views. The
       13-Nov-2026 design drew the MA a tranche's stop-loss follows (and the absolute 200D MA) a second time whenever its button was off, and its words
       appeared only then. Now: the button alone decides; when it is on, the key under the chart says which tranches' stop-loss follows that MA. */
    var layerOn = function (per) { return !!(window.chartVis && chartVis['ma' + per]); };
    var trw = function (trs) { return trs.length > 1 ? 'tranches ' + trs.slice(0, -1).join(', ') + ' and ' + trs[trs.length - 1] : 'tranche ' + trs[0]; };
    var cols = function (trs) { var c = trs.filter(function (t) { return t && t !== '?'; }).map(trCol); return c.length ? c : ['#cf222e']; };
    if (!m.probing) {
      var groups = {};
      H.levels.forEach(function (lv) { var k = lv.level.toFixed(4); (groups[k] = groups[k] || []).push(lv); });
      Object.keys(groups).forEach(function (k) { var g = groups[k], by = {}; g[0].pts.forEach(function (q) { by[q[0]] = q[1]; });
        var trs = g.map(function (x) { return x.tranche; }).sort(function (a, b) { return a - b; }), cs = cols(trs), was = trs.length > 1 ? ' were' : ' was';
        lines.push({ label: short ? '30% level ' + fp(g[0].level) : fp(g[0].level) + ': 30% below the highest close since ' + trw(trs) + was + ' bought', num: fp(g[0].level),
          key: '30% below the highest close since ' + trw(trs) + was + ' bought', skey: '30% level, ' + trw(trs), color: cs[0], colors: cs, ink: cs[0], dash: [3, 3], width: 1.8, byDate: by, labelDy: 14 }); });
      /* SC12-EST-2026-12-07 (Richard, 7-Dec-2026 05:10 UK: "Estimate where the line would be ... I want this estimated level displayed in stop loss / exit section"):
         the estimated share price at which Stock RS would read below 70 (Sell Criterion 1) and below 50 (Sell Criterion 2), every other stock at today's close;
         solid when the criterion's other half is met today, faint when not; read at month-end */
      (H.exit_est || []).forEach(function (e) { if (!e.level) return; var by = {}; H.daily.slice(-90).forEach(function (q) { by[q.d] = e.level; });
        var on = !!e.other_half_met_today, col = e.n === 1 ? '#d4700a' : '#8250df', nm = 'Sell Criterion ' + e.n + ' (estimated)';
        var why = 'Stock RS below ' + e.stock_rs_below + ' (today ' + e.stock_rs_now + ') at about ' + fp(e.level) + ', ' + e.pct_fall + '% below the last close; with ' + e.other_half + (on ? ': met today' : ': not met today') + '. Estimated at today\'s close of every other stock; read at month-end';
        lines.push({ label: short ? nm + ' ' + fp(e.level) : fp(e.level) + ': ' + nm + ', ' + why, num: fp(e.level), key: nm + ': ' + why, skey: nm,
          color: on ? col : lighten(col, 0.55), ink: col, dash: on ? [8, 3] : [2, 4], width: on ? 1.7 : 1.2, byDate: by, labelDy: e.n === 1 ? -5 : 14 }); });
      var bt = {}; H.daily.forEach(function (q) { if (q.trig) bt[q.d] = q.trig; });
      var lastT = H.daily[H.daily.length - 1].trig;
      if (!(H.system && H.system.category === 'Core Investment'))   /* SC12-EST-2026-12-07: old Sell Criterion 5 (52-week high) is removed for a Core Investment (Part A rule 26) */
      lines.push({ label: short ? '52-week-high line ' + (lastT ? fp(lastT) : '') : (lastT ? fp(lastT) + ': ' : '') + 'below this price, relative price is more than 25% under its 52-week high', num: lastT ? fp(lastT) : null,
        key: 'below this price, relative price is more than 25% under its 52-week high', skey: '52-week-high line (relative price 25% under its high below it)', color: '#bf3989', dash: [6, 3], width: 1.4, byDate: bt, labelDy: -5 });
    }
    /* PMS-CORE200-2026-11-13: the 200-day line rule's stop-loss (the absolute 200D MA less 6%), light and dashed, on every stock (SHOW_200D_ALL; information on a class it does not sell) */
    var C2 = H.core200;
    if (C2 && C2.pts && (C2.rule_for_this_holding || SHOW_200D_ALL) && !(H.system && H.system.category === 'Core Investment')) {   /* AJ-2026-12-07: the 200-day line rule is retired for a Core Investment (Part A rule 26) */
      var b2 = {}; C2.pts.forEach(function (q) { b2[q[0]] = q[1]; });
      var s2 = C2.pts.length ? fpx(C2.pts[C2.pts.length - 1][1]) : null, inf2 = C2.rule_for_this_holding ? '' : ' (information: not this class\'s selling rule)';
      lines.push({ label: (s2 ? s2 + ': ' : '') + 'the 200-day line rule\'s stop-loss, the absolute 200D MA less ' + bufWords(C2.buffer_pct) + inf2, num: s2,
        key: 'the 200-day line rule\'s stop-loss, the absolute 200D MA less ' + bufWords(C2.buffer_pct) + inf2, skey: 'the 200-day line rule\'s stop-loss' + (C2.rule_for_this_holding ? '' : ' (information)'),
        color: lighten(MA_COL[200], 0.7), ink: MA_COL[200], dash: [6, 4], width: 1.5, byDate: b2, labelDy: 14 });
      if (layerOn(200) && C2.ma_pts && C2.ma_pts.length) keys.push({ num: fpx(C2.ma_pts[C2.ma_pts.length - 1][1]), c: MA_COL[200], t: 'the absolute 200D MA' + (C2.rule_for_this_holding ? ', the line the 200-day line rule reads' : ''), st: 'the absolute 200D MA' });
    }
    if (m.betLines) { /* D-PMS-V4-132: a Probing or Speculative tranche's stop-loss under the 10-day stop-loss rule, the MA chosen for it less its buffer; tranches on the same MA and stop-loss share one line */
      var sg = {};
      (H.stops || []).forEach(function (s) { var k = (s.stop_level || 0).toFixed(4) + '|' + s.stop_ma + '|' + s.buffer_pct; (sg[k] = sg[k] || []).push(s); });
      Object.keys(sg).forEach(function (k) { var g = sg[k], lg = g.slice().sort(function (a, b) { return (b.pts || []).length - (a.pts || []).length; })[0], by = {};
        (lg.line_pts || lg.pts || []).forEach(function (q) { by[q[0]] = q[1]; });
        var trs = g.map(function (s) { var tr = m.tranches.filter(function (x) { return x.slot_label === s.type; })[0] || m.tranches.filter(function (x) { return x.entry_date === s.entry_date; })[0]; return tr ? tr.tranche_number : '?'; }).sort(function (a, b) { return a - b; });
        var trj = trw(trs), bw = bufWords(g[0].buffer_pct) || 'its buffer', per = parseInt(g[0].stop_ma, 10), cs = cols(trs), lv = g[0].stop_level ? fpx(g[0].stop_level) : null;
        lines.push({ label: (lv ? lv + ': ' : '') + 'the stop-loss, the ' + maName(g[0].stop_ma) + ' less ' + bw + (short ? '' : ', for ' + trj), num: lv,
          key: 'the stop-loss of ' + trj + ': the ' + maName(g[0].stop_ma) + ' less ' + bw, skey: 'stop-loss, ' + trj, color: cs[0], colors: cs, ink: cs[0], dash: [6, 4], width: 1.6, byDate: by, labelDy: 14 });
        if (layerOn(per) && g[0].ma_level != null) keys.push({ num: fpx(g[0].ma_level), c: MA_COL[per] || C.ink2, t: 'the ' + maName(g[0].stop_ma) + ', the line the stop-loss of ' + trj + ' follows', st: 'the ' + maName(g[0].stop_ma) + ': ' + trj + ' follow it' });
        /* QC 18-Nov-2026: an MA length with no Layers button (any length other than 5, 10, 20, 50, 100, 150 and 200 days) is drawn here, grey and solid, so the line the stop-loss follows is always on the chart */
        if (!MA_COL[per]) { var bm = {}; (lg.line_ma_pts || lg.ma_pts || []).forEach(function (q) { bm[q[0]] = q[1]; }); var mv = g[0].ma_level != null ? fpx(g[0].ma_level) : null;
          lines.push({ label: (mv ? mv + ': ' : '') + 'the ' + maName(g[0].stop_ma), num: mv, key: 'the ' + maName(g[0].stop_ma) + ', the line the stop-loss of ' + trj + ' follows', skey: 'the ' + maName(g[0].stop_ma) + ': ' + trj + ' follow it', color: C.ink2, ink: C.ink2, dash: [], width: 1.6, byDate: bm, labelDy: -5 }); }
      });
    }
    /* PMS-EVENTS-2026-11-13 (Richard, 13-Nov-2026: "show all Tranch Entries, Adds, Promotes, Exits"): one dated mark per event in the PMS book; a purchase
       or an add in its tranche's colour (grey for a tranche sold since), a promotion or a change of class blue, a sale orange */
    var EVC = { promote: '#0969da', exit: '#bc4c00' };
    var evCol = function (e) { return (e.kind === 'entry' || e.kind === 'add') ? trCol(e.tranche) : EVC[e.kind] || '#8250df'; };
    var szw = function (n) { var v = trSize(m, n); return v == null ? '' : ', ' + v.toFixed(2) + '% of AUM at entry'; };
    var evWords = function (e) {
      var tn = e.tranche ? 'tranche ' + e.tranche : null;
      if (e.kind === 'entry') return (tn || 'tranche 1') + (/in the record from/.test(e.text || '') ? ' in the record from ' : ' bought ') + fmtD(e.d) + szw(e.tranche);
      if (e.kind === 'add') return tn ? tn + ' added ' + fmtD(e.d) + szw(e.tranche) : 'added ' + fmtD(e.d) + ' (sold since)';
      if (e.kind === 'promote') return (tn || 'a tranche') + (e.to && e.to !== 'core' ? ' to ' + (e.to === 'speculative' ? 'Speculative Bet' : e.to) : ' promoted to Core') + ' ' + fmtD(e.d);
      if (e.kind === 'exit') return (tn ? tn + ' sold ' : 'sold ') + fmtD(e.d) + (tn ? '' : ' (bought ' + fmtD(e.bought) + ')');
      return fmtD(e.d);
    };
    /* events of one kind on one day share one label ("tranches 1 and 2 to Speculative Bet 11-Nov"; "2 tranches sold 4-Nov (bought 6-Jul, 11-Aug)") */
    var evGroup = function (E) { var out = [], at = {};
      E.forEach(function (e) { var k = e.d + '|' + e.kind + '|' + (e.kind === 'promote' ? (e.to || 'core') : ''); if (at[k] == null) { at[k] = out.length; out.push([]); } out[at[k]].push(e); });
      return out.map(function (g) { if (g.length === 1) return { d: g[0].d, kind: g[0].kind, label: evWords(g[0]), tranche: g[0].tranche, sz: trSize(m, g[0].tranche) };
        var e = g[0], ns = g.map(function (x) { return x.tranche; }).filter(function (x) { return x; }), lst = function (a) { return a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : String(a[0]); };
        var who = ns.length === g.length ? 'tranches ' + lst(ns) : g.length + ' tranches';
        if (e.kind === 'promote') return { d: e.d, kind: e.kind, label: who + (e.to && e.to !== 'core' ? ' to ' + (e.to === 'speculative' ? 'Speculative Bet' : e.to) : ' promoted to Core') + ' ' + fmtD(e.d) };
        if (e.kind === 'exit') return { d: e.d, kind: e.kind, label: who + ' sold ' + fmtD(e.d) + (ns.length === g.length ? '' : ' (bought ' + g.map(function (x) { return fmtD(x.bought); }).join(', ') + ')') };
        var szs = ns.map(function (n) { return trSize(m, n); }).filter(function (v) { return v != null; });
        return { d: e.d, kind: e.kind, tranche: ns[0], label: who + (e.kind === 'add' ? ' added ' : ' bought ') + fmtD(e.d) + (szs.length === g.length ? ', ' + szs.map(function (v) { return v.toFixed(2) + '%'; }).join(' and ') + ' of AUM at entry' : '') }; }); };
    /* the One screen view's small chart: the same marks, shorter words (what happened, the date, the size bought) */
    var evShort = function (e) { var n = e.label.match(/^(\d+) tranches|^tranches [\d, and]+/), many = n ? (n[1] ? n[1] + ' ' : '') : '', sz = e.sz != null ? ', ' + e.sz.toFixed(2) + '%' : '';
      return e.kind === 'entry' ? 'bought ' + fmtD(e.d) + sz : e.kind === 'add' ? 'added ' + fmtD(e.d) + sz : e.kind === 'exit' ? (many || '') + 'sold ' + fmtD(e.d)
        : (/to Speculative Bet/.test(e.label) ? 'to Speculative Bet ' : 'to Core ') + fmtD(e.d); };
    var marks = (H.events && H.events.length) ? evGroup(H.events).map(function (e) { return { d: e.d, label: short ? evShort(e) : e.label, color: (e.kind === 'entry' || e.kind === 'add') ? trCol(e.tranche) : EVC[e.kind] || '#8250df', kind: e.kind }; })
      : m.tranches.map(function (tr, i) { return { d: tr.entry_date, label: 'tranche ' + tr.tranche_number + ', ' + fmtD(tr.entry_date), color: trCol(tr.tranche_number), row: i }; });
    return { lines: lines, marks: marks, keys: keys };
  }
  /* PMSD-KEY-2026-11-18 (Richard, 17-Nov-2026: "Move the "9.70 below the..." onto the y-axis and expand the charts to take up the white space on RHS"): each
     level's number sits on the price scale in its line's colour (chart-renderer-dashboard.js PMS-DASH 24) and its words here, under the chart, highest
     price first, each beside a sample of its line; with the meaning of the volume labels' colours at the 1M and 3M zooms (Richard, 18-Nov-2026) */
  function overlayKey(ov, o) {
    o = o || {};
    var sw = function (cs, d, solid) { var s = '<svg class="oksw" width="26" height="10" viewBox="0 0 26 10">', a = d[0] || 4, cy = a + (d[1] || 3);
      if (solid) return s + '<line x1="1" x2="25" y1="5" y2="5" stroke="' + cs[0] + '" stroke-width="2.4"/></svg>';
      cs.forEach(function (c, i) { s += '<line x1="1" x2="25" y1="5" y2="5" stroke="' + c + '" stroke-width="2.4" stroke-dasharray="' + (cs.length > 1 ? a + ' ' + (cy * cs.length - a) : a + ' ' + (d[1] || 3)) + '" stroke-dashoffset="' + (-i * cy) + '"/>'; });
      return s + '</svg>'; };
    var it = [];
    (ov.lines || []).forEach(function (L) { if (!L.key) return; it.push({ v: parseFloat(String(L.num || '').replace(/,/g, '')), h: '<span class="ok-i">' + sw(L.colors && L.colors.length > 1 ? L.colors : [L.ink || L.color], L.dash || [], !!(L.dash && !L.dash.length)) + (L.num ? '<b style="color:' + (L.ink || L.color) + '">' + esc(L.num) + '</b> ' : '') + esc(o.compact ? (L.skey || L.key) : L.key) + '</span>' }); });
    (ov.keys || []).forEach(function (K) { it.push({ v: parseFloat(String(K.num || '').replace(/,/g, '')), h: '<span class="ok-i">' + sw([K.c], [], true) + '<b style="color:' + K.c + '">' + esc(K.num) + '</b> ' + esc(o.compact ? (K.st || K.t) : K.t) + '</span>' }); });
    it.sort(function (a, b) { return (isNaN(b.v) ? -1e15 : b.v) - (isNaN(a.v) ? -1e15 : a.v); });
    var h = it.map(function (x) { return x.h; });
    if (o.vol) h.push('<span class="ok-i ok-vol"><b>Volume labels</b>' + (o.compact ? ': volume &divide; 50D average; ' : ' (1M and 3M zooms): each day\'s volume as a multiple of its 50-day average, above an up day and below a down day; ') + '<b style="color:#1a7f37">green</b> positive (an up day on high volume, or a down day on low volume), <b style="color:#cf222e">red</b> negative (an up day on low volume, or a down day on high volume), <b style="color:#6e7781">grey</b> near the average' + (o.compact ? '' : '; full colour at 1.5 times the average or more and at 0.5 times or less') + '</span>');
    return h.length ? '<div class="ovkey' + (o.compact ? ' cp' : '') + '">' + h.join('') + '</div>' : '';
  }

  /* round 2 (17-Oct-2026, Richard's images 2, 3 and 5): under the price chart, on its trading days, two panes:
     "Buying and selling pressure" (volume bars, with each distribution day marked on its own bar; the up/down ratio and the
     distribution-day count are said in a sentence above, rather than drawn as two more panes), and the relative price pane,
     moved here from the relative strength section. Each title sits in its own band on top of its pane. */
  function pressureSentence(m) {
    var q = m.H.volume[m.H.volume.length - 1]; if (!q) return '';
    var r = q.ud20, s1 = r == null ? (q.ud20_no_down ? 'Over the last 20 sessions there was no down day, so buyers had the market to themselves.' : 'The up/down volume ratio over the last 20 sessions is not available.')
      : 'Over the last 20 sessions, volume on up days was <b>' + r.toFixed(2) + ' times</b> volume on down days, so ' + (r >= 1.2 ? '<b>buyers traded more heavily</b>' : r >= 1 ? 'buyers traded slightly more heavily' : r >= 0.8 ? 'sellers traded slightly more heavily' : '<b>sellers traded more heavily</b> (below 0.8 is the Master Dashboard\'s sign of sellers in force)') + '.';
    var s2 = 'There ' + (q.dist25 === 1 ? 'was <b>1 distribution day</b>' : 'were <b>' + q.dist25 + ' distribution days</b>') + ' in the last 25 sessions (a down close on volume above 1.25 times the 50-day average; each is marked &#9660; on its bar, and the shaded band on the chart is those 25 sessions); ' + (q.dist25 >= 6 ? '<b>that is at or above 6, the Master Dashboard\'s warning level</b>.' : '6 or more is the Master Dashboard\'s warning level.');
    return s1 + ' ' + s2;
  }
  /* ------------------------------------------------------------------ item 2 (Volume, and relative price against its 52W high) and item 3 (RS),
     on the SP chart's own trading days, so a day sits under the same day in item 1 (SP and MAs).
     29-Oct-2026 (Richard, 08:42: "This chart is ugly + needs improving"; "Use space better"; "X-axis needs daily labels + weeks emphasised";
     "Needs better y-axis, on both sides"; his "Q1 = Concur" and "You decide" on the rest, 08:56; D-PMS-V4-104 onwards): the volume pane twice
     as tall and the relative price pane 1.5 times; axes on both sides (the right-hand axis of the volume pane in multiples of today's 50D
     average volume, of the relative price pane in % below today's 52W high); every session ticked, labelled by its day number where the
     labels fit, Mondays otherwise; weeks in alternate shading with a firmer line at each Monday; month, quarter and year lines firmer
     still, the month names beneath; accumulation days marked as distribution days are; quiet days paler; index review and option
     expiry days hatched and named on hover; a strip tracking distribution days in 25 sessions and up/down volume over 20 sessions.
     29-Oct-2026 (Richard, 09:02 and his 13:06 "Restore the RS section after the volume charts"): item 3, the RS chart of 9-Oct
     (Stock, Sector and Industry RS, 0 to 99, each Friday, dots at the month-ends, the lines the Sell Criteria read), on the same days. */
  var MECH = null;
  function setMech(x) { MECH = {}; ((x && x.dates) || []).forEach(function (q) { MECH[q.date] = q.why || 'a known mechanical-volume day'; }); }
  function tdFrame(layout) {
    var W = layout.W, pad = layout.pad, n = layout.dates.length, bw = layout.barW, wide = pad.r >= 200;
    var xi = function (i) { return pad.l + i * bw + bw / 2; };
    var ds = layout.dates.map(function (s) { return D(s); });
    var mon = function (i) { if (!i) return true; var a = ds[i - 1], b = ds[i]; return b.getUTCDay() < a.getUTCDay() || (b - a) / 864e5 >= 7; };
    var mstart = function (i) { return i > 0 && BT.mU(ds[i]) !== BT.mU(ds[i - 1]); };
    return { W: W, pad: pad, n: n, bw: bw, xi: xi, ds: ds, mon: mon, mstart: mstart, wide: wide, edge: function (i) { return pad.l + i * bw; } };
  }
  /* the shared time furniture of one pane: alternate weeks shaded, a line at each Monday, firmer at a month's, quarter's and year's start */
  function tdGrid(svg, F, top, h) {
    var wk = 0, ws = 0;
    for (var i = 0; i <= F.n; i++) {
      if (i === F.n || (i > 0 && F.mon(i))) { if (wk % 2 === 1) el('rect', { x: F.edge(ws), y: top, width: F.edge(i) - F.edge(ws), height: h, fill: 'rgba(31,35,40,0.035)' }, svg); wk++; ws = i; }
    }
    for (var j = 1; j < F.n; j++) {
      if (!F.mon(j) && !F.mstart(j)) continue;
      var x = F.edge(j), ms = F.mstart(j), mo = BT.mU(F.ds[j]), q = ms && mo % 3 === 0, yr = ms && mo === 0;
      if (!ms && F.bw < 3) continue;
      el('line', { x1: x, x2: x, y1: top, y2: top + h, stroke: yr ? 'rgba(31,35,40,0.55)' : q ? 'rgba(31,35,40,0.36)' : ms ? 'rgba(31,35,40,0.22)' : 'rgba(31,35,40,0.08)', 'stroke-width': yr ? 1.8 : q ? 1.4 : 1 }, svg);
    }
  }
  /* the date labels under the last pane: each session's day number where they fit, else each Monday (every other Monday when tight); the month and year beneath */
  function tdLabels(svg, F, y) {
    var every = F.bw >= 15, monStep = every ? 1 : F.bw * 5 >= 20 ? 1 : F.bw * 10 >= 20 ? 2 : 0, mc = 0, lastX = -99;
    for (var i = 0; i < F.n; i++) {
      var isMon = F.mon(i), d = F.ds[i].getUTCDate();
      if (every) { el('line', { x1: F.xi(i), x2: F.xi(i), y1: y - 12, y2: y - 9, stroke: C.ink3 }, svg); txt(svg, F.xi(i), y, String(d), { 'text-anchor': 'middle', 'font-size': 10, fill: isMon ? C.ink : C.ink3, 'font-weight': isMon ? 700 : 400 }); continue; }
      if (isMon && monStep) { if (mc++ % monStep === 0 && F.xi(i) - lastX >= 17) { lastX = F.xi(i); el('line', { x1: F.xi(i), x2: F.xi(i), y1: y - 12, y2: y - 9, stroke: C.ink3 }, svg); txt(svg, F.xi(i), y, String(d), { 'text-anchor': 'middle', 'font-size': 10, fill: C.ink2 }); } }
    }
    var ms = 0;
    for (var q = 1; q <= F.n; q++) {
      if (q < F.n && !F.mstart(q)) continue;
      var x0 = F.edge(ms), x1 = q < F.n ? F.edge(q) : F.W - F.pad.r, dd = F.ds[ms], mo = BT.mU(dd);
      var nm = (x1 - x0 > 22 ? BT.lab(dd) : '');
      if (nm) txt(svg, (x0 + x1) / 2, y + 15, nm, { 'text-anchor': 'middle', 'font-size': 11, fill: C.ink, 'font-weight': mo % 3 === 0 ? 700 : 500 });
      ms = q;
    }
    /* 11-Nov-2026 (D-PMS-V4-167): when months are too narrow to name (the 5Y zoom, and the half-width charts of item 2 at 2Y and more), each quarter
       is named where it fits and each year always, so no time axis is left without dates */
    var mw = F.n > 1 ? (F.W - F.pad.l - F.pad.r) / Math.max(1, (F.ds[F.n - 1] - F.ds[0]) / (864e5 * 30.44)) : 99;
    if (mw <= 22) { var lastQX = -99;
      for (var qi = 0; qi < F.n; qi++) { if (!(qi > 0 && F.mstart(qi))) continue; var mo2 = BT.mU(F.ds[qi]); if (mo2 % 3 !== 0) continue;
        var xq = F.edge(qi), yr2 = mo2 === 0, lab2 = BT.lab(F.ds[qi]);
        if (!yr2 && (xq - lastQX < 34 || mw * 3 < 26)) continue; if (yr2 && xq - lastQX < 28) continue;
        el('line', { x1: xq, x2: xq, y1: y - 12, y2: y - 7, stroke: C.ink3 }, svg); txt(svg, xq + 2, y + (yr2 ? 15 : 2), lab2, { 'font-size': yr2 ? 11 : 9.5, fill: yr2 ? C.ink : C.ink2, 'font-weight': yr2 ? 700 : 500 }); lastQX = xq; } }
  }
  /* a pane's title band, as on items 4 to 6 */
  function tdBand(svg, F, top, title, short) { var bwid = F.W - F.pad.l - F.pad.r, t = (short && title.length * 6.3 > bwid - 14) ? short : title, fs = t.length * 6.3 > bwid - 14 ? Math.max(9.5, (bwid - 14) / t.length / 0.55) : 11.5;
    el('rect', { x: F.pad.l, y: top - 20, width: bwid, height: 19, fill: C.bg2 }, svg); el('line', { x1: F.pad.l, x2: F.pad.l, y1: top - 20, y2: top - 1, stroke: C.ink3, 'stroke-width': 3 }, svg); txt(svg, F.pad.l + 7, top - 6, t, { fill: C.ink, 'font-size': fs, 'font-weight': 600 }); }
  /* the tranche lines, labelled above the first pane.
     PMSD-TRANCHE-LINES-2026-11-18 (Richard, 17-Nov-2026: "In the volume charts, there are vertical purple lines with no labels. If they are linked to
     tranches, they need to be labelled accordingly"): they are the held tranches' purchase dates; each is now drawn in its tranche's colour (trCol, as on
     chart 1) and always named: above the pane where the pane has a label row (labelY), otherwise small at the pane's top, in up to three rows so two
     tranches bought close together never print on top of each other. */
  function tdTranches(svg, F, m, top, bot, labelY) {
    var rowsUsed = [], noLab = labelY === false, inside = labelY == null || noLab;   /* QC 18-Nov-2026: labelY false = the lines only, for the small one-screen panes (the larger panes name them) */
    m.tranches.slice().sort(function (a, b) { return a.entry_date < b.entry_date ? -1 : 1; }).forEach(function (tr) {
      var k = -1; for (var j = 0; j < F.n; j++) { if (F.ds[j] >= D(tr.entry_date)) { k = j; break; } }
      if (k < 0 || F.ds[0] > D(tr.entry_date)) return;
      var col = trCol(tr.tranche_number);
      el('line', { x1: F.xi(k), x2: F.xi(k), y1: inside ? top : labelY + 3, y2: bot, stroke: col, 'stroke-dasharray': '3 3', 'stroke-width': 1.2 }, svg);
      if (noLab) return;
      var lab = inside ? 'tranche ' + tr.tranche_number : 'tranche ' + tr.tranche_number + ' bought, ' + fmtD(tr.entry_date), fs = inside ? 9.5 : 10.5, wl = lab.length * (inside ? 5.2 : 6.0), x0 = F.xi(k) + 3, row = 0, rmax = inside ? F.W - F.pad.r - 2 : F.W - F.pad.r + 50;
      if (x0 + wl > rmax) x0 = inside ? F.xi(k) - 3 - wl : rmax - wl;   /* 7-Nov-2026: clamped before the overlap test, not after */
      while (row < (inside ? 3 : 2) && (rowsUsed[row] || []).some(function (o) { return x0 < o[1] + 6 && x0 + wl > o[0] - 6; })) row++;
      (rowsUsed[row] = rowsUsed[row] || []).push([x0, x0 + wl]);
      txt(svg, x0, inside ? top + 10 + row * 11 : labelY - row * 12, lab, { fill: col, 'font-size': fs, 'font-weight': 600, halo: true });
    });
  }
  /* PMSD-KEY-2026-11-18: with chart 1 widened into the space on its right (its margin now only the scale's width), the panes under it write their
     line names right-aligned in their title band and only the numbers in the margin (tdEnds, narrow) */
  function tdBandKey(svg, F, top, items, titleW) {
    /* the key must clear the title: each item's short words (it.s) are used when the long ones do not fit, and no key at all when neither does */
    var need = function (arr, k) { return arr.reduce(function (a, it) { return a + (it[k] || it.t).length * 6.3 + 30; }, 0); }, room = F.W - F.pad.r - 6 - (F.pad.l + 7 + (titleW || 0) + 18);
    if (need(items, 't') > room) { if (need(items, 's') > room) return; items = items.map(function (it) { return { t: it.s || it.t, c: it.c, w: it.w, dash: it.dash }; }); }
    var xr = F.W - F.pad.r - 6;
    items.slice().reverse().forEach(function (it) { var w = it.t.length * 6.3; txt(svg, xr, top - 6, it.t, { 'text-anchor': 'end', fill: it.c, 'font-size': 10.5, 'font-weight': 600 }); xr -= w + 4;
      el('line', { x1: xr - 16, x2: xr - 2, y1: top - 10, y2: top - 10, stroke: it.c, 'stroke-width': it.w || 2.4, 'stroke-dasharray': it.dash || '' }, svg); xr -= 26; });
  }
  /* end-of-line labels in the right-hand margin, kept apart */
  function tdEnds(svg, F, ends, top, h) {
    if (!F.wide) { var nn = ends.filter(function (e) { return e.n != null; }); nn.sort(function (a, b) { return a.y - b.y; }); for (var i0 = 1; i0 < nn.length; i0++) if (nn[i0].y - nn[i0 - 1].y < 13) nn[i0].y = nn[i0 - 1].y + 13;
      nn.forEach(function (e) { txt(svg, F.W - F.pad.r + 5, Math.max(top + 9, Math.min(top + h + 4, e.y)), e.n, { fill: e.c, 'font-size': 10.5, 'font-weight': 700 }); }); return; }   /* PMSD-KEY-2026-11-18 */
    ends.sort(function (a, b) { return a.y - b.y; }); for (var i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 13) ends[i].y = ends[i - 1].y + 13;
    var over = ends.length ? ends[ends.length - 1].y - (top + h + 4) : 0; if (over > 0) { ends.forEach(function (e) { e.y -= over; }); for (var k = ends.length - 2; k >= 0; k--) if (ends[k + 1].y - ends[k].y < 13) ends[k].y = ends[k + 1].y - 13; }
    ends.forEach(function (e) { el('line', { x1: F.W - F.pad.r + 58, x2: F.W - F.pad.r + 72, y1: e.y - 4, y2: e.y - 4, stroke: e.c, 'stroke-width': 2, 'stroke-dasharray': e.dash || '' }, svg); txt(svg, F.W - F.pad.r + 76, e.y, e.t, { fill: e.c, 'font-size': 10.5, 'font-weight': 600 }); });
  }
  function tdPath(svg, F, vals, yfn, color, w, dash, opacity) { var dp = ''; vals.forEach(function (v, i) { if (v == null) { return; } dp += (dp && vals[i - 1] != null ? 'L' : 'M') + F.xi(i).toFixed(1) + ',' + yfn(v).toFixed(1); }); if (dp) el('path', { d: dp, fill: 'none', stroke: color, 'stroke-width': w || 1.5, 'stroke-dasharray': dash || '', opacity: opacity || 1, 'stroke-linejoin': 'round' }, svg); }
  function rsKey() {
    var ln = function (c) { return '<svg width="22" height="14"><line x1="1" x2="21" y1="7" y2="7" stroke="' + c + '" stroke-width="1.6" stroke-dasharray="5 3"/></svg>'; };
    var sw = function (svg, t) { return '<span class="lk">' + svg + '<span>' + t + '</span></span>'; };
    return [sw('<svg width="22" height="14"><line x1="1" x2="21" y1="7" y2="7" stroke="' + C.stock + '" stroke-width="2"/></svg>', 'Stock RS'), sw('<svg width="22" height="14"><line x1="1" x2="21" y1="7" y2="7" stroke="' + C.sector + '" stroke-width="2"/></svg>', 'Sector RS'), sw('<svg width="22" height="14"><line x1="1" x2="21" y1="7" y2="7" stroke="' + C.industry + '" stroke-width="2"/></svg>', 'Industry RS'),
      sw('<svg width="12" height="14"><circle cx="6" cy="7" r="3.4" fill="#57606a"/></svg>', 'a month-end reading'),
      sw(ln(C.stock), m.partA ? '<b>70</b>: Stock RS below it, with Sector RS below 50, at the month-end: Sell Criterion 1' : '<b>70</b>: Stock RS below it sells, with Sector RS below 50'), sw(ln(C.sector), m.partA ? '<b>50</b>: Sector RS below it, with Stock RS below 70: Sell Criterion 1; Stock RS below it, with SS Sales or SS PT Net Upgrade Breadth below zero: Sell Criterion 2' : '<b>50</b>: Sector RS below it sells, with Stock RS below 70; SS Sales or SS PT Net Upgrade Breadth below zero AND Stock RS below it sells'), sw(ln(C.industry), m.partA ? '<b>30</b>: Industry RS, information (the old test is retired)' : '<b>30</b>: Industry RS below it sells (shaded)')].join('');
  }
  function volumeKey() {
    var sw = function (svg, t) { return '<span class="lk">' + svg + '<span>' + t + '</span></span>'; };
    var bar = function (c) { return '<svg width="12" height="14"><rect x="3" y="2" width="6" height="12" fill="' + c + '"/></svg>'; };
    var ln = function (c, d, w) { return '<svg width="20" height="14"><line x1="1" x2="19" y1="7" y2="7" stroke="' + c + '" stroke-width="' + (w || 2) + '" stroke-dasharray="' + (d || '') + '"/></svg>'; };
    return [sw(bar('rgba(26,127,55,0.50)'), 'up day'), sw(bar('rgba(207,34,46,0.40)'), 'down day'),
      sw('<svg width="14" height="16"><text x="7" y="7" font-size="8" text-anchor="middle" fill="#1a7f37">▲</text><rect x="4" y="8" width="6" height="8" fill="rgba(26,127,55,0.95)"/></svg>', '<b>accumulation day</b>: an up close on volume above 1.25 times the 50D average'),
      sw('<svg width="14" height="16"><text x="7" y="7" font-size="8" text-anchor="middle" fill="#cf222e">▼</text><rect x="4" y="8" width="6" height="8" fill="rgba(207,34,46,0.95)"/></svg>', '<b>distribution day</b>: a down close on volume above 1.25 times the 50D average'),
      sw(bar('rgba(139,148,158,0.30)'), '<b>quiet day</b> (paler): volume below half the 50D average'),
      sw('<svg width="12" height="14"><defs><pattern id="hk" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="4" stroke="#57606a" stroke-width="1.6"/></pattern></defs><rect x="3" y="2" width="6" height="12" fill="url(#hk)"/></svg>', '<b>index review or option expiry day</b> (hatched; volume driven by the event, hover for the reason)'),
      sw(ln(C.red, '2 3', 1.3), '1.25 times the 50D average: a down day above it is a distribution day'), sw(ln('#1a7f37', '', 2.2), 'average volume of the up days: L1W dotted, L2W dot-dash, L1M solid, L3M dashed (5, 10, 21 and 63 sessions)'), sw(ln(C.red, '', 2.2), 'average volume of the down days: the same windows'), sw(ln('#a40e26', '', 1.2), 'distribution days in the last 25 sessions, on the daily volume chart (6 the warning level)')].join('');
  }
  /* ---------- 11-Nov-2026 (D-PMS-V4-167) and 12-Nov-2026 (D-PMS-V4-168): item 2's sub-panels and the daily volatility and closes charts ---------- */
  function vCell(grid, w, h) { var c = document.createElement('div'); c.style.position = 'relative'; c.style.minWidth = '0'; grid.appendChild(c);
    var s = el('svg', { width: w, height: h, viewBox: '0 0 ' + w + ' ' + h, style: 'display:block;max-width:100%;font-family:Segoe UI,system-ui,sans-serif' }, c); return { div: c, svg: s }; }
  function cellFrame(dates, w, padL, padR) { var pad = { l: padL, r: padR == null ? 12 : padR }; return tdFrame({ W: w, pad: pad, dates: dates, barW: (w - pad.l - pad.r) / Math.max(1, dates.length) }); }
  /* a key along a chart's top (Richard, 11-Nov-2026: "Dont have the wasted white space on RHS - move the labelling onto the top of the chart (elegantly)"):
     a short line in each series' colour and style, then its words, wrapping onto another line when the chart is narrow. keyRows measures without
     drawing, so two charts side by side can start their plots at the same height. */
  var KEYLH = 14;
  /* KEY-WIDTHS-2026-12-04 (master window; the overlapping volume legends of the 1-Dec QC, POINTER in SA - Position Management System): a key item's width is
     the text's real width at its font (canvas measureText, bold, as keyToggles draws it), not 0.6 x the font size per character, which under-counted
     "%", "M" and bold digits, so items touched at 1,504 pixels and wrapped over each other at the iPad mini's 1,133. keyRows uses the same width. */
  var KEYCTX = (function () { try { return document.createElement('canvas').getContext('2d'); } catch (e) { return null; } })();
  function keyTextW(s, fs) { if (KEYCTX) { KEYCTX.font = '600 ' + fs + 'px Segoe UI, system-ui, sans-serif'; var w = KEYCTX.measureText(s).width; if (w > 0) return w; } return s.length * fs * 0.62; }
  function keyItemW(it, cp) { var fs = cp ? 9 : 10.5; return (it.sw === false ? 0 : (cp ? 15 : 19)) + Math.ceil(keyTextW(it.t, fs)) + (cp ? 9 : 16); }
  function keyRows(items, x0, x1, cp) { var x = x0, r = 1; items.forEach(function (it) { var w = keyItemW(it, cp); if (x + w > x1 && x > x0) { r++; x = x0; } x += w; }); return r; }
  function topKey(svg, x0, x1, y, items, cp) { var x = x0, r = 0, fs = cp ? 9 : 10.5, sl = cp ? 11 : 15, lh = cp ? 12 : KEYLH;
    items.forEach(function (it) { var w = keyItemW(it, cp); if (x + w > x1 && x > x0) { r++; x = x0; } var yy = y + r * lh;
      if (it.sw !== false) el('line', { x1: x, x2: x + sl, y1: yy - 3.5, y2: yy - 3.5, stroke: it.c, 'stroke-width': it.w || 2, 'stroke-dasharray': it.dash || '' }, svg);
      txt(svg, x + (it.sw === false ? 0 : sl + 4), yy, it.t, { fill: it.c, 'font-size': fs, 'font-weight': 600, halo: true }); x += w; });
    return r + 1; }
  /* one chart's hover: a dashed line at the day and a tip with that day's figures */
  function cellHover(div, svg, F, top, bot, html) {
    var cross = el('line', { x1: 0, x2: 0, y1: top, y2: bot, stroke: C.ink3, 'stroke-dasharray': '2 2', opacity: 0 }, svg);
    var tip = document.createElement('div'); tip.className = 'tip'; tip.style.display = 'none'; div.appendChild(tip);
    svg.addEventListener('mousemove', function (ev) { var r = svg.getBoundingClientRect(), sc = F.W / (r.width || F.W), px = (ev.clientX - r.left) * sc, py = (ev.clientY - r.top) * sc, i = Math.floor((px - F.pad.l) / F.bw), h = '';
      if (i >= 0 && i < F.n && py >= top - 4 && py <= bot + 4) h = html(i);
      if (!h) { tip.style.display = 'none'; cross.setAttribute('opacity', 0); return; }
      cross.setAttribute('x1', F.xi(i)); cross.setAttribute('x2', F.xi(i)); cross.setAttribute('opacity', 1);
      tip.innerHTML = '<b>' + fmtDY(F.ds[i].toISOString().slice(0, 10)) + '</b>' + h; tip.style.display = 'block'; tip.style.left = Math.max(0, Math.min(ev.clientX - r.left + 14, r.width - 300)) + 'px'; tip.style.top = (ev.clientY - r.top + 10) + 'px'; });
    svg.addEventListener('mouseleave', function () { tip.style.display = 'none'; cross.setAttribute('opacity', 0); });
  }
  /* chart E (Richard, 11-Nov-2026 17:00: "(A) one that shows the daily volatility over L5D, L1M and L3M, and (B) one that shows the % of closes in the last
     1M and 3M in the top half of the intra-day range for up days and separately for down days and also for all types of days"; 17:56: "I concur with your
     measure of volatility. Make the definition clearly labeled (but subtle)", and "Concur" to the lines over time and to today's six figures against the
     universe's normal range). READ, NEVER RECOMPUTED: the volume rows' a5, a1m, a3m and the file's "range" block (scripts/pms_range_measures.py, written
     by scripts/pms_dashboard_extract.py 1.11). Drawn by the full page's item 2 (chart E of the 2x2), the one-screen view's panel 2 (in place of relative
     price against its 52W high) and, through the one-screen code's nightly copy, the Multi-stock Dashboard.
     o: w, h (else the host's size); padL; band (a title band); top (kept free above for a card); keyTop and plotTop (the full page lines it up with the
     chart beside it); compact (the one-screen sizes). */
  var VOLC = { a5: '#d4721c', a1m: '#8250df', a3m: '#1f2328', w4: '#d4721c', w13: '#8250df', w26: '#1f2328' };
  /* PMS-PANEL2-2026-11-27 (Richard, 27-Nov-2026 09:41 and 09:48, Q4 = A): weekly volatility, the average weekly true range over the last 4, 13 and 26
     completed weeks (weekly L1M, L3M, L6M; extract 1.15's w4, w13, w26), dotted in its daily partner's colour, each a toggle; off until chosen */
  var WDOT = '0.1 3.4';
  /* 12-Nov-2026 (Richard, D-PMS-V4-168: "add a toggle for each of the 5D, 1M and 3M volatility. Ensure the Y axis adjusts appropriately if the more
     volatile line (e.g. 5D) is removed"): each line's key item is a toggle; the choice is kept in this browser for both views and every stock; at least
     one line stays on; the y-axis is scaled to the lines shown (and the universe's middle). */
  var VOLVIS = (function () { var v = { a5: true, a1m: true, a3m: true, w4: false, w13: false, w26: false }; try { var o = JSON.parse(localStorage.getItem('btpmsVolLines') || 'null'); if (o) for (var k in v) if (typeof o[k] === 'boolean') v[k] = o[k]; } catch (e) { /* none kept */ } if (!v.a5 && !v.a1m && !v.a3m && !v.w4 && !v.w13 && !v.w26) v.a3m = true; return v; })();
  /* PMS-PANEL2-2026-11-27 (Richard, 27-Nov-2026: "toggles for trailing averages" of the up-day and down-day volume): L1W, L2W, L1M, L3M (5, 10, 21, 63
     sessions); L1W, L1M and L3M on until changed; kept in this browser for both views and every stock; at least one stays on */
  var VAW = [['w', 'L1W', 5, '2 2', 1.4], ['f', 'L2W', 10, '5 2 1 2', 1.5], ['m', 'L1M', 21, '', 2.2], ['q', 'L3M', 63, '7 3', 1.6]];
  var VAVIS = (function () { var v = { w: true, f: false, m: true, q: true }; try { var o = JSON.parse(localStorage.getItem('btpmsVolAvgLines') || 'null'); if (o) for (var k in v) if (typeof o[k] === 'boolean') v[k] = o[k]; } catch (e) { /* none kept */ } if (!v.w && !v.f && !v.m && !v.q) v.m = true; return v; })();
  function saveVaVis() { try { localStorage.setItem('btpmsVolAvgLines', JSON.stringify(VAVIS)); } catch (e) { /* not kept: fine */ } }
  function vaToggle(k) { var on = 0; for (var x in VAVIS) if (VAVIS[x]) on++; if (VAVIS[k] && on === 1) return false; VAVIS[k] = !VAVIS[k]; saveVaVis(); return true; }
  function saveVolVis() { try { localStorage.setItem('btpmsVolLines', JSON.stringify(VOLVIS)); } catch (e) { /* not kept: fine */ } }
  /* PMSD-2026-11-18: a second function pctS here (no brackets, unused here) replaced the one at the top of this file for the whole file, so every
     negative Net Upgrade Breadth was written -5% instead of (5%) (Richard's standing rule: negative numbers in brackets). Removed. */
  function atrS(v) { return v == null ? 'n/a' : v.toFixed(1) + '%'; }
  function rangeKey(m, dates, cp) {
    var V = (m.H && m.H.volume) || [], by = {}; V.forEach(function (q) { if (q) by[q.d] = q; });
    var ser = function (k) { return dates.map(function (d) { var q = by[d]; return q && q[k] != null ? q[k] : null; }); };
    var A5 = ser('a5'), A1 = ser('a1m'), A3 = ser('a3m'), W4 = ser('w4'), W13 = ser('w13'), W26 = ser('w26'), last = function (a) { for (var i = a.length - 1; i >= 0; i--) if (a[i] != null) return a[i]; return null; };
    var R = (m.H && m.H.range) || null, U = R && R.universe, ua = U && U.atr && U.atr.L3M ? U.atr.L3M[1] : null;
    var items = [{ id: 'a5', t: 'daily L5D ' + atrS(last(A5)), tn: 'daily L5D', c: VOLC.a5, w: 1.5 }, { id: 'a1m', t: 'L1M ' + atrS(last(A1)), tn: 'daily L1M', c: VOLC.a1m, w: 2 }, { id: 'a3m', t: 'L3M ' + atrS(last(A3)), tn: 'daily L3M', c: VOLC.a3m, w: 2.2 },
      { id: 'w4', t: 'weekly L1M ' + atrS(last(W4)), tn: 'weekly L1M', c: VOLC.w4, w: 2.4, dash: WDOT, cap: 1 }, { id: 'w13', t: 'L3M ' + atrS(last(W13)), tn: 'weekly L3M', c: VOLC.w13, w: 2.4, dash: WDOT, cap: 1 }, { id: 'w26', t: 'L6M ' + atrS(last(W26)), tn: 'weekly L6M', c: VOLC.w26, w: 2.4, dash: WDOT, cap: 1 }];
    items.forEach(function (it) { it.toggle = true; it.on = VOLVIS[it.id]; });
    if (ua != null && !cp) items.push({ t: 'universe middle, L3M ' + atrS(ua), c: C.ink3, w: 1.3, dash: '2 3' });   /* PMS-PANEL2-2026-11-27: the one-screen key leaves it out for room; the line and its hover stay */
    return { items: items, A5: A5, A1: A1, A3: A3, W4: W4, W13: W13, W26: W26, ua: ua, R: R, U: U, any: A5.concat(A1, A3).some(function (v) { return v != null; }) };
  }
  /* a toggle in a key: a light chip around the item; off = greyed, struck through; a click switches it */
  function keyToggles(svg, x0, x1, y, items, cp, onPick) {
    /* IPAD-KEYS-2026-12-05 (D-FPA-MW-19 option A, built 5-Dec-2026, D-FPA-MW-62): on a one-screen size where the key needs more than one row and the
       window is 1,280 pixels wide or less (the iPad mini, 1133x660), only the on/off buttons are drawn, on one row, and the readings move to each button's hover text. */
    if (cp) { var tg = items.filter(function (it) { return it.toggle; }), rd = items.filter(function (it) { return !it.toggle; });
      if (tg.length && (window.innerWidth || 9999) <= 1280 && keyRows(items, x0, x1, cp) > 1) { var tip = rd.map(function (it) { return it.t; }).join('; ');
        items = tg.map(function (it) { var c = {}; for (var k in it) c[k] = it[k];
          var sh = String(it.t).replace(/\s+\(?[-+]?[\d.,]+%?\)?%?$/, '');   /* a reading at the end of the button's text moves to the hover */
          c.tip = (sh !== it.t ? it.t : '') + (sh !== it.t && tip ? '; ' : '') + tip; if (!c.tn) c.tn = sh; c.t = sh; return c; }); } }
    var x = x0, r = 0, fs = cp ? 9 : 10.5, sl = cp ? 11 : 15, lh = cp ? 12 : KEYLH;
    items.forEach(function (it) { var w = keyItemW(it, cp); if (x + w > x1 && x > x0) { r++; x = x0; } var yy = y + r * lh, off = it.toggle && !it.on;
      if (it.toggle) { var chip = el('rect', { x: x - 3, y: yy - (cp ? 9 : 11), width: w - (cp ? 4 : 8), height: cp ? 12 : 15, rx: 4, fill: off ? '#f6f8fa' : '#fff', stroke: off ? C.grid : C.border, 'stroke-width': 0.8, style: 'cursor:pointer' }, svg);
        var tt = document.createElementNS('http://www.w3.org/2000/svg', 'title'); tt.textContent = (off ? 'Show' : 'Hide') + ' the ' + (it.tn || it.t.split(' ')[0]) + ' line' + (it.tip ? '. ' + it.tip : ''); chip.appendChild(tt); }
      if (it.sw !== false) el('line', { x1: x, x2: x + sl, y1: yy - 3.5, y2: yy - 3.5, stroke: off ? C.ink3 : it.c, 'stroke-width': it.w || 2, 'stroke-dasharray': it.dash || '', 'stroke-linecap': it.cap ? 'round' : 'butt', opacity: off ? 0.45 : 1, style: 'pointer-events:none' }, svg);
      var t = txt(svg, x + (it.sw === false ? 0 : sl + 4), yy, it.t, { fill: off ? C.ink3 : it.c, 'font-size': fs, 'font-weight': 600, halo: !it.toggle, 'text-decoration': off ? 'line-through' : 'none', style: 'pointer-events:none' });
      if (it.toggle) chip.addEventListener('click', function () { onPick(it.id); });
      x += w; });
    return r + 1;
  }
  function wrapTxt(svg, x, y, s, maxW, fs, lh, maxLines, fill) {
    var words = s.split(' '), line = '', lines = [], cw = fs * 0.52;
    words.forEach(function (w) { var t = line ? line + ' ' + w : w; if (t.length * cw > maxW && line) { lines.push(line); line = w; } else line = t; }); if (line) lines.push(line);
    if (lines.length > maxLines) { lines = lines.slice(0, maxLines); lines[maxLines - 1] = lines[maxLines - 1].replace(/[ ,;:.]*$/, '') + ' ...'; }
    lines.forEach(function (l, i) { txt(svg, x, y + i * lh, l, { 'font-size': fs, fill: fill || C.ink3 }); });
    return lines.length;
  }
  /* closes in the top half of the day's range, over time (Richard, 12-Nov-2026 06:39: "Shift to a display that shows how the numbers change over time
     (on the x-axis). Use a toggle to turn on/off the L1M and L3M lines, and have them on top of each other in the same panel"; 07:16, on the four mock-ups:
     "Do Option B. Remove Universe."): one panel, up days green, down days red, all days black, L1M solid, L3M dashed, 0 to 100%; the L1M and L3M toggles
     are kept in this browser ("pmsCloseLines") for both views and every stock; at least one stays on. Read from the volume rows' h1u ... h3a (extract 1.12). */
  var CLVIS = (function () { var v = { l1: true, l3: true }; try { var o = JSON.parse(localStorage.getItem('btpmsCloseLines') || 'null'); if (o) for (var k in v) if (typeof o[k] === 'boolean') v[k] = o[k]; } catch (e) { /* none kept */ } if (!v.l1 && !v.l3) v.l1 = true; return v; })();
  function saveClVis() { try { localStorage.setItem('btpmsCloseLines', JSON.stringify(CLVIS)); } catch (e) { /* not kept: fine */ } }
  var CLK = [['u', 'up days', 'up', '#1a7f37'], ['d', 'down days', 'down', '#cf222e'], ['a', 'all days', 'all', '#1f2328']];
  function closesKey(m, dates, cp) {
    var V = (m.H && m.H.volume) || [], by = {}; V.forEach(function (q) { if (q) by[q.d] = q; });
    var S = {}, any = false; ['1', '3'].forEach(function (w) { CLK.forEach(function (k) { S[k[0] + w] = dates.map(function (d) { var q = by[d]; var v = q ? q['h' + w + k[0]] : null; if (v != null) any = true; return v == null ? null : v; }); }); });
    var w = CLVIS.l1 ? '1' : '3', last = function (a) { for (var i = a.length - 1; i >= 0; i--) if (a[i] != null) return a[i]; return null; };
    var items = [{ id: 'l1', t: cp ? 'L1M' : 'L1M, solid', c: C.ink2, w: 2, toggle: true, on: CLVIS.l1 }, { id: 'l3', t: cp ? 'L3M' : 'L3M, dashed', c: C.ink2, w: 1.6, dash: '5 3', toggle: true, on: CLVIS.l3 }];
    if (cp) items.push({ t: 'top half:', c: C.ink2, sw: false });
    CLK.forEach(function (k) { var v = last(S[k[0] + w]); items.push({ t: (cp ? k[2] : k[1]) + ' ' + (v == null ? 'n/a' : v + '%'), c: k[3], w: 2.2, sw: cp ? false : undefined }); });   /* one-screen: the text's colour is the line's */
    return { items: items, S: S, any: any, w: w };
  }
  function drawCloses(svg, F, top, h, CK, cp) {
    var y = function (v) { return top + h - v / 100 * h; }, x0 = F.pad.l, x1 = F.W - F.pad.r;
    tdGrid(svg, F, top, h);
    (h < 22 ? [50] : h < 34 ? [0, 100] : cp || h < 90 ? [0, 50, 100] : [0, 25, 50, 75, 100]).forEach(function (v) { el('line', { x1: x0, x2: x1, y1: y(v), y2: y(v), stroke: v === 50 ? '#d8dee4' : C.grid }, svg); txt(svg, x0 - (cp ? 4 : 6), y(v) + (cp ? 3 : 4), v + '%', { 'text-anchor': 'end', 'font-size': cp ? 9 : 10.5, fill: C.ink2 }); });
    CLK.forEach(function (k) { if (CLVIS.l3) tdPath(svg, F, CK.S[k[0] + '3'], y, k[3], cp ? 1.1 : 1.5, '5 3', 0.9); });
    CLK.forEach(function (k) { if (CLVIS.l1) tdPath(svg, F, CK.S[k[0] + '1'], y, k[3], cp ? 1.5 : 2.1); });
    el('line', { x1: x0, x2: x1, y1: top + h, y2: top + h, stroke: C.border }, svg);
  }
  function closesTip(CK, i) { var h = ''; ['1', '3'].forEach(function (w) { if (!CLVIS['l' + w]) return; h += '<div>closes in the top half, L' + w + 'M: ' + CLK.map(function (k) { var v = CK.S[k[0] + w][i]; return k[1] + ' ' + (v == null ? 'n/a' : v + '%'); }).join(', ') + '</div>'; }); return h; }
  function cpDates(svg, F, y) { for (var j = 0; j < F.n; j++) { if (!(j === 0 || F.mstart(j))) continue; var mo = BT.mU(F.ds[j]), xx = j === 0 ? F.edge(0) + 1 : F.edge(j) + 2; if (j === 0 && F.n > 1 && F.mstart(1)) continue; if (j === 0) { var k1 = 0; for (var q2 = 1; q2 < F.n; q2++) if (F.mstart(q2)) { k1 = q2; break; } if (k1 && F.edge(k1) - xx < 24) continue; }
      txt(svg, xx, y, ((F.bw * 21 >= 30 || BT.mU(F.ds[j]) % 3 === 0) && F.edge(j) + 26 <= F.W ? BT.lab(F.ds[j]) : ''), { 'font-size': 8.5, fill: C.ink2, 'font-weight': mo % 3 === 0 ? 700 : 500 }); } }
  /* PMS-PANEL2-2026-11-27: the volatility plot, shared by both views. Daily lines solid, weekly dotted; the y-axis fits the lines shown. Shaded between the
     shortest and the longest daily line shown (the weekly lines when fewer than two daily lines are shown): red where the shorter is above, volatility
     rising (worsening); green where it is below, volatility falling (Richard, 27-Nov-2026: "signal worsening/improving red/green"). */
  /* VOL-AXIS-2026-11-30 (Richard, 30-Nov-2026: "adjust it so the space between 2% and 0% is not wasted. Have the chart fill the full y-axis"): the
     volatility y-axis runs from a round step under the lowest value shown to a round step over the highest, not from 0. */
  function volAxis(vv, n) {
    vv = vv.filter(function (v) { return v > 0 && isFinite(v); });   /* a reading of 0 is a gap in the data, not a level */
    var mn = vv.length ? Math.min.apply(null, vv) : 0, mx = vv.length ? Math.max.apply(null, vv) : 0.5; if (!(mx > mn)) { mn = Math.max(0, mn - 0.25); mx = mx + 0.25; }
    var pad = (mx - mn) * 0.05, lo = Math.max(0, mn - pad), hi = mx + pad;   /* the lines fill the height; the round-number grid lines fall inside it */
    return { lo: lo, hi: hi, NT: niceTicks(lo, hi, n) };
  }
  function volPlot(svg, F, K, top, h, cp) {
    var x0 = F.pad.l, x1 = F.W - F.pad.r, L = [['a5', K.A5], ['a1m', K.A1], ['a3m', K.A3], ['w4', K.W4], ['w13', K.W13], ['w26', K.W26]].filter(function (a) { return VOLVIS[a[0]]; }), vv = [];
    L.forEach(function (a) { vv = vv.concat(a[1].filter(function (v) { return v != null; })); }); if (K.ua != null) vv.push(K.ua);
    var AX = volAxis(vv, cp ? 3 : 5), lo = AX.lo, hi = AX.hi, NT = AX.NT;
    var y = function (v) { return top + h - (v - lo) / (hi - lo) * h; };
    tdGrid(svg, F, top, h);
    NT.forEach(function (v) { if (v > hi + 1e-9) return; el('line', { x1: x0, x2: x1, y1: y(v), y2: y(v), stroke: C.grid }, svg); txt(svg, x0 - (cp ? 4 : 6), y(v) + (cp ? 3 : 4), v ? (v % 1 ? v.toFixed(1) : String(v)) + '%' : '0', { 'text-anchor': 'end', 'font-size': cp ? 9 : 10.5, fill: C.ink2 }); });
    var dl = L.filter(function (a) { return a[0].charAt(0) === 'a'; }), wl = L.filter(function (a) { return a[0].charAt(0) === 'w'; }), pr = dl.length >= 2 ? dl : wl.length >= 2 ? wl : null;
    if (pr) { var s1 = pr[0][1], s2 = pr[pr.length - 1][1];
      for (var i = 0; i < F.n; i++) { if (s1[i] == null || s2[i] == null) continue; el('rect', { x: F.edge(i), y: Math.min(y(s1[i]), y(s2[i])), width: F.bw + 0.4, height: Math.max(0.5, Math.abs(y(s1[i]) - y(s2[i]))), fill: s1[i] > s2[i] ? 'rgba(207,34,46,0.14)' : 'rgba(26,127,55,0.13)' }, svg); } }
    if (K.ua != null) el('line', { x1: x0, x2: x1, y1: y(K.ua), y2: y(K.ua), stroke: C.ink3, 'stroke-width': cp ? 1.2 : 1.3, 'stroke-dasharray': '2 3' }, svg);
    [['w26', K.W26], ['w13', K.W13], ['w4', K.W4]].forEach(function (a) { if (!VOLVIS[a[0]]) return; var dp = ''; a[1].forEach(function (v, i) { if (v == null) return; dp += (dp && a[1][i - 1] != null ? 'L' : 'M') + F.xi(i).toFixed(1) + ',' + y(v).toFixed(1); });
      if (dp) el('path', { d: dp, fill: 'none', stroke: VOLC[a[0]], 'stroke-width': cp ? 2.2 : 2.6, 'stroke-dasharray': WDOT, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg); });
    if (VOLVIS.a3m) tdPath(svg, F, K.A3, y, VOLC.a3m, cp ? 1.8 : 2.2); if (VOLVIS.a1m) tdPath(svg, F, K.A1, y, VOLC.a1m, cp ? 1.6 : 2); if (VOLVIS.a5) tdPath(svg, F, K.A5, y, VOLC.a5, cp ? 1.2 : 1.5);
    el('line', { x1: x0, x2: x1, y1: top + h, y2: top + h, stroke: C.border }, svg);
  }
  function volTip(K, i) { var R = K.R, h = '<div>daily average true range: L5D ' + atrS(K.A5[i]) + ', L1M ' + atrS(K.A1[i]) + ', L3M ' + atrS(K.A3[i]) + '</div>';
    if (K.W4[i] != null || K.W13[i] != null || K.W26[i] != null) h += '<div>weekly average true range (completed weeks): L1M ' + atrS(K.W4[i]) + ', L3M ' + atrS(K.W13[i]) + ', L6M ' + atrS(K.W26[i]) + '</div>';
    return h + (K.ua != null ? '<div class="mut">the universe\'s middle, daily L3M, as at ' + fmtDY(R.asof) + ': ' + atrS(K.ua) + '</div>' : ''); }
  /* PMS-PANEL2-2026-11-27 (Richard, 27-Nov-2026 09:41: "Combine the two up days vs. down days charts into one panel"): "Up days against down days", both
     views. Above: the share of closes in the top half of the day's range for up, down and all days (L1M solid, L3M dashed, each a toggle, as before).
     Beneath: up days less down days in the last 25 sessions, as bars (green more up days, red more down days); an up day closes at or above the previous
     close. o as rangePane's. */
  function udPane(host, m, dates, o) {
    o = o || {};
    var rs = host.getBoundingClientRect(), Wc = o.w || Math.floor(rs.width), Hc = o.h || Math.floor(rs.height);
    if (Wc < 80 || Hc < 80 || !dates || !dates.length) return;
    var cp = !!o.compact, svg = el('svg', { width: Wc, height: Hc, viewBox: '0 0 ' + Wc + ' ' + Hc, style: 'display:block;' + (cp ? '' : 'max-width:100%;') + 'font-family:Segoe UI,system-ui,sans-serif' }, host);
    var F = cellFrame(dates, Wc, o.padL || (cp ? 34 : 46), o.padR != null ? o.padR : (cp ? 8 : 12)), x0 = F.pad.l, x1 = Wc - F.pad.r, GREEN = '#1a7f37';
    if (o.band) tdBand(svg, F, 22, 'Up days against down days: closes in the top half of the day\'s range; beneath, up days less down days', 'Up days against down days');
    var CK = closesKey(m, dates, cp);
    var VV = ((m.H && m.H.volume) || []).filter(function (q) { return q && q.v != null; }), udN = {};
    for (var k = 24; k < VV.length; k++) { var nu = 0; for (var j = k - 24; j <= k; j++) if (VV[j].up) nu++; udN[VV[k].d] = { u: nu, n: 25 - nu }; }
    var ud = dates.map(function (d) { return udN[d] || null; }), net = ud.map(function (q) { return q ? q.u - q.n : null; }), uL = null;
    for (var i0 = F.n - 1; i0 >= 0; i0--) if (ud[i0]) { uL = ud[i0]; break; }
    if (!CK.any && !uL) { txt(svg, Wc / 2, Hc / 2, 'No readings yet', { 'text-anchor': 'middle', 'font-size': cp ? 9 : 10.5, fill: C.ink3 }); return; }
    var items = CK.items.concat(uL ? [{ t: (cp ? 'bars, 25 sessions: ' : 'bars: up days less down days, last 25 sessions: ') + uL.u + ' up, ' + uL.n + ' down', c: uL.u >= uL.n ? GREEN : C.red, w: 6, sw: cp ? false : undefined }] : []);
    var tip = document.createElement('div'), redraw = function (id) { var on = 0; for (var kk in CLVIS) if (CLVIS[kk]) on++; if (CLVIS[id] && on === 1) return; CLVIS[id] = !CLVIS[id]; saveClVis();
      if (svg.parentNode) svg.parentNode.removeChild(svg); if (tip.parentNode) tip.parentNode.removeChild(tip); udPane(host, m, dates, o); };
    var LH = cp ? 12 : KEYLH, keyY = o.keyTop || ((o.top || 0) + (o.band ? 36 : 9)), kr = keyToggles(svg, cp ? x0 - 30 : x0, x1, keyY, items, cp, redraw);
    var pTop = Math.max(o.plotTop || 0, keyY + (kr - 1) * LH + (cp ? 5 : 9)), defH = cp ? (Hc >= 200 ? 21 : 0) : 0, pAll = o.chartH || (cp ? Hc - pTop - 12 - defH : Hc - pTop - 70);
    var sH = Math.max(cp ? 22 : 30, Math.round(pAll * 0.32)), gap = cp ? 5 : 8, hC = pAll - sH - gap, sTop = pTop + hC + gap, sMid = sTop + sH / 2;
    drawCloses(svg, F, pTop, hC, CK, cp);
    tdGrid(svg, F, sTop, sH);
    var nv = net.filter(function (v) { return v != null; }), sMax = Math.max(5, Math.ceil(Math.max.apply(null, nv.map(Math.abs).concat([0])) / 5) * 5), yS = function (v) { return sMid - v / sMax * (sH / 2 - 2); };
    el('line', { x1: x0, x2: x1, y1: sMid, y2: sMid, stroke: C.ink3, 'stroke-width': 0.8 }, svg);
    if (sH >= 34) txt(svg, x0 - (cp ? 4 : 6), sMid + 3.5, '0', { 'text-anchor': 'end', 'font-size': cp ? 9 : 10, fill: C.ink3 });
    [sMax, -sMax].forEach(function (v) { txt(svg, x0 - (cp ? 4 : 6), yS(v) + (v > 0 ? 6 : 1), v > 0 ? '+' + v : '(' + (-v) + ')', { 'text-anchor': 'end', 'font-size': cp ? 8.5 : 9.5, fill: v > 0 ? GREEN : C.red }); });
    for (var i3 = 0; i3 < F.n; i3++) { var v3 = net[i3]; if (v3 == null || v3 === 0) continue; el('rect', { x: F.edge(i3), y: Math.min(sMid, yS(v3)), width: F.bw + 0.4, height: Math.abs(yS(v3) - sMid), fill: v3 > 0 ? 'rgba(26,127,55,0.55)' : 'rgba(207,34,46,0.55)' }, svg); }
    el('line', { x1: x0, x2: x1, y1: sTop + sH, y2: sTop + sH, stroke: C.border }, svg);
    if (cp) { tdTranches(svg, F, m, pTop, sTop + sH, false); cpDates(svg, F, sTop + sH + 10); if (defH) wrapTxt(svg, 2, sTop + sH + 21, 'Lines: the share of closes in the top half of the day\'s range. Bars: up days less down days, last 25 sessions.', Wc - 6, 8, 9.5, 2); }
    else { tdTranches(svg, F, m, pTop, sTop + sH); tdLabels(svg, F, sTop + sH + 14);
      wrapTxt(svg, x0, Hc - 32, 'Lines: the share of closes in the top half of the day\'s range (above its midpoint) over the last 30 days (L1M, solid) and 91 days (L3M, dashed), for up, down and all days; click L1M or L3M above to hide or show them. Bars: up days less down days in the last 25 sessions; an up day closes at or above the previous close.', x1 - x0, 9.5, 11.5, 3); }
    var cross = el('line', { x1: 0, x2: 0, y1: pTop, y2: sTop + sH, stroke: C.ink3, 'stroke-dasharray': '2 2', opacity: 0 }, svg);
    tip.className = 'tip'; tip.style.display = 'none'; if (!cp) host.style.position = 'relative'; host.appendChild(tip);
    svg.addEventListener('mousemove', function (ev) { var r = svg.getBoundingClientRect(), sc = Wc / (r.width || Wc), px = (ev.clientX - r.left) * sc, py = (ev.clientY - r.top) * sc, i = Math.floor((px - x0) / F.bw);
      if (i < 0 || i >= F.n || py < pTop - 4 || py > sTop + sH + 4) { tip.style.display = 'none'; cross.setAttribute('opacity', 0); return; }
      cross.setAttribute('x1', F.xi(i)); cross.setAttribute('x2', F.xi(i)); cross.setAttribute('opacity', 1);
      tip.innerHTML = '<b>' + fmtDY(dates[i]) + '</b>' + closesTip(CK, i) + (ud[i] ? '<div>last 25 sessions: ' + ud[i].u + ' up days, ' + ud[i].n + ' down days (' + (net[i] > 0 ? '+' + net[i] : net[i] < 0 ? '(' + (-net[i]) + ')' : '0') + ')</div>' : '');
      tip.style.display = 'block'; tip.style.maxWidth = '360px'; tip.style.left = Math.max(0, Math.min(ev.clientX - r.left + 14, r.width - 300)) + 'px'; tip.style.top = Math.max(0, ev.clientY - r.top + 10) + 'px'; });
    svg.addEventListener('mouseleave', function () { tip.style.display = 'none'; cross.setAttribute('opacity', 0); });
  }
  /* o.part: 'vol' (the full page's daily volatility sub-panel), 'closes' (the full page's closes sub-panel), or both, one above the other (the one-screen
     view and the Multi-stock Dashboard). PMS-PANEL2-2026-11-27: 'vol' also at the one-screen sizes (o.compact) */
  function rangePane(host, m, dates, o) {
    o = o || {};
    var part = o.part || 'both', showVol = part !== 'closes', showCl = part !== 'vol';
    var rs = host.getBoundingClientRect(), Wc = o.w || Math.floor(rs.width), Hc = o.h || Math.floor(rs.height);
    if (Wc < 80 || Hc < 80 || !dates || !dates.length) return;
    var cp = !!o.compact, svg = el('svg', { width: Wc, height: Hc, viewBox: '0 0 ' + Wc + ' ' + Hc, style: 'display:block;' + (cp ? '' : 'max-width:100%;') + 'font-family:Segoe UI,system-ui,sans-serif' }, host);
    var fs = cp ? 9 : 10.5, F = cellFrame(dates, Wc, o.padL || (cp ? 34 : 46), o.padR != null ? o.padR : (cp ? 8 : 12)), x0 = F.pad.l, x1 = Wc - F.pad.r;
    if (o.band) tdBand(svg, F, 22, part === 'vol' ? 'Volatility: average true range, daily (solid) and weekly (dotted)' : part === 'closes' ? 'Closes in the top half of the day\'s range, over time' : 'Daily volatility and closes in the top half of the day\'s range', part === 'vol' ? 'Volatility (average true range)' : part === 'closes' ? 'Closes in the top half of the day\'s range' : 'Daily volatility; closes in the top half');
    var K = rangeKey(m, dates, cp), CK = closesKey(m, dates, cp), R = K.R;
    if (showVol && (!R || !K.any) || (!showVol && !CK.any)) { txt(svg, Wc / 2, Hc / 2, 'No readings yet: this stock\'s data file was written before ' + (showVol ? '11' : '12') + '-Nov-2026', { 'text-anchor': 'middle', 'font-size': fs, fill: C.ink3 }); return; }
    var DEF1 = 'Average true range. Daily (solid): each day\'s high to low, stretched to the previous close on a gap, as a % of the previous close, over the last 5 sessions and the last 30 and 91 days. Weekly (dotted): the same for each week against the previous week\'s close, over the last 4, 13 and 26 completed weeks. Red shading: the shortest line shown above the longest (volatility rising); green: below.';
    var DEFV = 'Average true range, % of the previous close: daily solid, weekly dotted (completed weeks). Red: the shortest line above the longest (rising).';
    var DEF2 = 'The share of closes in the top half of the day\'s range (above the midpoint of its high-low range) over the last 30 days (L1M, solid) and 91 days (L3M, dashed), recalculated each day; an up day closes at or above the previous close. Click L1M or L3M above to hide or show them.';
    var DEFS = 'Upper: average true range, % of the previous close. Lower: the share of closes in the top half of the day\'s range (above its midpoint).';
    var tip = null, redraw = function (id) { var st = id in VOLVIS ? VOLVIS : CLVIS, on = 0; for (var k in st) if (st[k]) on++; if (st[id] && on === 1) return; st[id] = !st[id]; if (st === VOLVIS) saveVolVis(); else saveClVis();
      if (svg.parentNode) svg.parentNode.removeChild(svg); if (tip && tip.parentNode) tip.parentNode.removeChild(tip); rangePane(host, m, dates, o); };
    var LH = cp ? 12 : KEYLH, keyY = o.keyTop || ((o.top || 0) + (o.band ? 36 : 9)), regions = [];
    if (part === 'vol' || part === 'closes') {
      var items = part === 'vol' ? K.items : CK.items, kr = keyToggles(svg, cp ? x0 - 30 : x0, x1, keyY, items, cp, redraw);
      var defV = cp ? (Hc >= 200 ? 21 : 0) : 0, pTop = Math.max(o.plotTop || 0, keyY + (kr - 1) * LH + (cp ? 5 : 9)), pH = o.chartH || (cp ? Hc - pTop - 12 - defV : Hc - pTop - 30 - 40);
      if (part === 'vol') { volPlot(svg, F, K, pTop, pH, cp); regions.push({ top: pTop, bot: pTop + pH, kind: 'vol' }); }
      else { drawCloses(svg, F, pTop, pH, CK, cp); regions.push({ top: pTop, bot: pTop + pH, kind: 'cl' }); }
      if (cp) { tdTranches(svg, F, m, pTop, pTop + pH, false); cpDates(svg, F, pTop + pH + 10); if (defV) wrapTxt(svg, 2, pTop + pH + 21, part === 'vol' ? DEFV : DEFS, Wc - 6, 8, 9.5, 2); }
      else { tdTranches(svg, F, m, pTop, pTop + pH); tdLabels(svg, F, pTop + pH + 14); wrapTxt(svg, x0, Hc - 32, part === 'vol' ? DEF1 : DEF2, x1 - x0, 9.5, 11.5, 3); }
    } else {
      /* both, one above the other, at the one-screen sizes: two charts where they fit (1920 x 950); the closes as two lines of text where only one chart
         fits (1536 x 730); no charts at the smallest (1366 x 650): the volatility key carries today's readings */
      var krV = keyToggles(svg, x0 - 30, x1, keyY, K.items, true, redraw), pTopV = keyY + (krV - 1) * LH + 5;
      var krC = keyRows(CK.items, x0 - 30, x1, true), keyCH = krC * LH + 2, dl = 12, defH = Hc >= 230 ? 2 * 9.5 + 2 : 0, gapM = 5;
      var R2 = Hc - pTopV - dl - defH - 2 - gapM - keyCH, pV = Math.floor(R2 / 2), mode = pV >= 24 ? 'two' : 'txt';
      var txtH = 2 * 11 + 3;
      if (mode === 'txt') { pV = Hc - pTopV - dl - txtH - 4 - (Hc >= 170 ? 0 : 0); if (pV < 24) mode = 'tiny'; }
      if (mode !== 'tiny') {
        var shown2 = [['a5', K.A5], ['a1m', K.A1], ['a3m', K.A3]].filter(function (a) { return VOLVIS[a[0]]; }), vv2 = [];
        shown2.forEach(function (a) { vv2 = vv2.concat(a[1].filter(function (v) { return v != null; })); }); if (K.ua != null) vv2.push(K.ua);
        var AX2 = volAxis(vv2, 3), lo2 = AX2.lo, hi2 = AX2.hi, NT2 = AX2.NT;
        var yV = function (v) { return pTopV + pV - (v - lo2) / (hi2 - lo2) * pV; };
        tdGrid(svg, F, pTopV, pV);
        NT2.forEach(function (v) { if (v > hi2 + 1e-9) return; el('line', { x1: x0, x2: x1, y1: yV(v), y2: yV(v), stroke: C.grid }, svg); txt(svg, x0 - 4, yV(v) + 3, v ? (v % 1 ? v.toFixed(1) : String(v)) + '%' : '0', { 'text-anchor': 'end', 'font-size': 9, fill: C.ink2 }); });
        if (K.ua != null) el('line', { x1: x0, x2: x1, y1: yV(K.ua), y2: yV(K.ua), stroke: C.ink3, 'stroke-width': 1.2, 'stroke-dasharray': '2 3' }, svg);
        tdTranches(svg, F, m, pTopV, pTopV + pV, false);
        if (VOLVIS.a3m) tdPath(svg, F, K.A3, yV, VOLC.a3m, 1.8); if (VOLVIS.a1m) tdPath(svg, F, K.A1, yV, VOLC.a1m, 1.6); if (VOLVIS.a5) tdPath(svg, F, K.A5, yV, VOLC.a5, 1.2);
        el('line', { x1: x0, x2: x1, y1: pTopV + pV, y2: pTopV + pV, stroke: C.border }, svg);
        regions.push({ top: pTopV, bot: pTopV + pV, kind: 'vol' });
      }
      if (mode === 'two') {
        var yKC = pTopV + pV + gapM + 9; keyToggles(svg, x0 - 30, x1, yKC, CK.items, true, redraw);
        var pTopC = yKC + (krC - 1) * LH + 5, pC = Hc - pTopC - dl - defH - 2;
        drawCloses(svg, F, pTopC, pC, CK, true); tdTranches(svg, F, m, pTopC, pTopC + pC, false); regions.push({ top: pTopC, bot: pTopC + pC, kind: 'cl' });
        cpDates(svg, F, pTopC + pC + 10);
        if (defH) wrapTxt(svg, 2, pTopC + pC + dl + 9, DEFS, Wc - 6, 8, 9.5, 2);
      } else {
        if (mode === 'txt') cpDates(svg, F, pTopV + pV + 10);
        var tY = mode === 'txt' ? pTopV + pV + dl + 10 : pTopV + 6;
        ['1', '3'].forEach(function (w, j) { var t = txt(svg, 2, tY + j * 11, 'top half, L' + w + 'M:', { 'font-size': 8.5, fill: C.ink2, 'font-weight': 650 });
          CLK.forEach(function (k) { var a = CK.S[k[0] + w], v = null; for (var i = a.length - 1; i >= 0; i--) if (a[i] != null) { v = a[i]; break; }
            var s1 = el('tspan', { fill: C.ink2, 'font-weight': 400 }, t); s1.textContent = '  ' + k[2] + ' '; var s2 = el('tspan', { fill: k[3], 'font-weight': 700 }, t); s2.textContent = v == null ? 'n/a' : v + '%'; }); });
      }
    }
    /* hover: the day's readings over each chart */
    var cross = el('line', { x1: 0, x2: 0, y1: 0, y2: 0, stroke: C.ink3, 'stroke-dasharray': '2 2', opacity: 0 }, svg);
    tip = document.createElement('div'); tip.className = 'tip'; tip.style.display = 'none'; if (!cp) host.style.position = 'relative'; host.appendChild(tip);
    svg.addEventListener('mousemove', function (ev) {
      var r = svg.getBoundingClientRect(), sc = Wc / (r.width || Wc), px = (ev.clientX - r.left) * sc, py = (ev.clientY - r.top) * sc, h = '', i = Math.floor((px - x0) / F.bw);
      var reg = regions.filter(function (g) { return py >= g.top - 4 && py <= g.bot + 4; })[0];
      if (reg && i >= 0 && i < F.n) { cross.setAttribute('x1', F.xi(i)); cross.setAttribute('x2', F.xi(i)); cross.setAttribute('y1', reg.top); cross.setAttribute('y2', reg.bot); cross.setAttribute('opacity', 1);
        h = '<b>' + fmtDY(dates[i]) + '</b>' + (reg.kind === 'vol' ? volTip(K, i) : closesTip(CK, i)); }
      if (!h) { tip.style.display = 'none'; cross.setAttribute('opacity', 0); return; }
      tip.innerHTML = h; tip.style.display = 'block'; tip.style.maxWidth = '360px'; tip.style.left = Math.max(0, Math.min(ev.clientX - r.left + 14, r.width - 300)) + 'px'; tip.style.top = Math.max(0, ev.clientY - r.top + 10) + 'px'; });
    svg.addEventListener('mouseleave', function () { tip.style.display = 'none'; cross.setAttribute('opacity', 0); });
  }
  /* 29-Oct-2026 16:01 and 16:19 (Richard: image 3 "doesn't communicate anything of value to me on volume trends. It needs to show the
     average volume for L20D and L50D for down days and up days. Remove the today value - useless"; images 1 and 2 "confusing";
     "You decide on it all"; D-PMS-V4-119): four panes, one message each:
     A. daily volume bars (green up, red down; ▼ a distribution day, ▲ an accumulation day; the 1.25-times line that defines them);
     B. average volume per day of the up days against the down days, over the last 20 sessions (solid) and 50 (dashed), the gap
        between the 20-session lines shaded green where up days are heavier and red where down days are (replaces the up/down ratio);
     C. distribution days in the last 25 sessions (6 or more: the warning level), alone;
     D. relative price as one line, % below its 52W high, with the (25%) sell line (the 52W high, its 200D MA and the two scales gone;
        the relative 200D MA now has its own charts under item 1).
     The averages follow the house convention of the header's up/down ratio (every day included; N rows, N - 1 comparisons) and are
     computed from the full history, so they are right from the first day drawn. */
  function drawVolume(host, m, layout) {
    host.innerHTML = '';
    if (!layout || !layout.dates || !layout.dates.length) return;
    var dates = layout.dates, n = dates.length;
    var V = m.H.volume, by = {}; V.forEach(function (q) { by[q.d] = q; });
    var DL = {}; m.daily.forEach(function (q) { DL[q.d] = q; });
    var rows = dates.map(function (d) { return by[d] || null; }), drows = dates.map(function (d) { return DL[d] || null; });
    /* 12-Nov-2026 (Richard, D-PMS-V4-168, on a screenshot of the whole of item 2: "Move to a 2 across and 3x down sub-panel layout for the section in attached
       image 2, splitting Daily volatility (average true range, % a day) and closes in the top half of the day's range into 2 different sub-panels. All sub
       panels to be same size. Put relative price vs. 52W high last."): six sub-panels of one size, 2 across and 3 down, in reading order: daily volume;
       average volume, up against down days; distribution days (with up days less down days beneath, as on the one-screen view); daily volatility; closes
       in the top half of the day's range; relative price against its 52W high. Each on item 1's trading days (its Zoom), each with its key along its top
       (11-Nov-2026: "Dont have the wasted white space on RHS - move the labelling onto the top of the chart (elegantly)") and one subtle line of definition
       at its foot. One column below 760px wide. Was (11-Nov, D-PMS-V4-167): daily volume full width on item 1's frame, then a 2x2. */
    var GREEN = '#1a7f37', vals = rows.filter(Boolean);
    var lastQ = null; for (var li = n - 1; li >= 0; li--) if (rows[li]) { lastQ = rows[li]; break; }
    var v50now = lastQ ? lastQ.v50 : null;
    /* the house convention, exactly as the extract's ud20 and the Master Dashboard's utr_updown_ratio: the last N rows give N - 1
       day-on-day comparisons (the first row of the window is the base), every day included; so the header's "up/down volume, 20
       sessions" is exactly the ratio of the two solid lines' latest values (re-check 29-Oct-2026) */
    var VV = V.filter(function (q) { return q && q.v != null; });
    var UD = (function () { var out = {};
      for (var k = 0; k < VV.length; k++) { var o = {};
        [5, 10, 20, 21, 50, 63].forEach(function (N) {  /* PMS-VOLAVG-2026-11-14: 5, 21 and 63 sessions for item 2's chart (Richard, 13-Nov-2026, Question 4 = A) */ var su = 0, nu = 0, sd = 0, nd = 0; for (var j = Math.max(1, k - N + 2); j <= k; j++) { if (VV[j].up) { su += VV[j].v; nu++; } else { sd += VV[j].v; nd++; } }
          o['u' + N] = nu ? su / nu : null; o['d' + N] = nd ? sd / nd : null; o['nu' + N] = nu; o['nd' + N] = nd; });
        out[VV[k].d] = o; }
      return out; })();
    var udRow = function (i) { for (var j = i; j >= 0; j--) { var o = UD[dates[j]]; if (o) return o; } return null; };
    var UR = dates.map(function (d, i) { return udRow(i); });
    var ser = function (key) { return UR.map(function (o) { return o ? o[key] : null; }); };
    var u20 = ser('u20'), d20 = ser('d20'), u50 = ser('u50'), d50 = ser('d50');
    var VA = VAW.map(function (a) { return { k: a[0], lab: a[1], N: a[2], dash: a[3], w: a[4], u: ser('u' + a[2]), d: ser('d' + a[2]) }; }), VAS = VA.filter(function (a) { return VAVIS[a.k]; });  /* PMS-VOLAVG-2026-11-14; PMS-PANEL2-2026-11-27: L2W added, the choice kept */
    var rd = drows.map(function (q) { return q && q.rdh != null ? q.rdh * 100 : null; }), rdv = rd.filter(function (v) { return v != null; });
    /* up days less down days over the same last 25 sessions as the distribution-day count (the one-screen view's strip, 10-Nov-2026, D-PMS-V4-161):
       an up day closes at or above the previous close, as the bars are coloured */
    var udN = {}; for (var k2 = 24; k2 < VV.length; k2++) { var nu2 = 0; for (var j2 = k2 - 24; j2 <= k2; j2++) if (VV[j2].up) nu2++; udN[VV[k2].d] = { u: nu2, n: 25 - nu2 }; }
    var ud = dates.map(function (d) { return udN[d] || null; }), net = ud.map(function (o) { return o ? o.u - o.n : null; });
    /* ---- the grid: six cells of one size */
    var grid = document.createElement('div'); grid.className = 'vq4'; grid.style.cssText = 'display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:26px;row-gap:6px;margin-top:2px'; host.appendChild(grid);
    var gw = Math.floor(grid.getBoundingClientRect().width) || Math.floor(host.getBoundingClientRect().width) || layout.W, two = gw >= 760;
    if (!two) grid.style.gridTemplateColumns = 'minmax(0,1fr)';
    var cw = two ? Math.floor((gw - 26) / 2) : gw, PL = 46, PR = 34, FB = cellFrame(dates, cw, PL, PR), kx0 = FB.pad.l, kx1 = cw - FB.pad.r, keyY = 36, L = n - 1, DLB = 34, FOOT = 40;
    var itA = [{ t: '1.25 times the 50D average', c: C.red, dash: '2 3', w: 1.2 }, { t: 'right: times the 50D average', c: C.ink3, sw: false }]
      .concat(lastQ && lastQ.dist25 != null ? [{ t: 'distribution days, last 25 sessions: ' + lastQ.dist25 + ' (its own scale, 0 to 8; 6 the warning level, dashed)', c: C.red, w: 1.4 }] : []);
    var itB = [];  /* PMS-VOLAVG-2026-11-14: L1W dotted, L1M solid, L3M dashed; green up days, red down days */
    VAS.forEach(function (a) { if (a.u[L] != null) itB.push({ t: a.lab + ' up ' + fmtVol(a.u[L]), c: GREEN, dash: a.dash, w: a.w }); if (a.d[L] != null) itB.push({ t: a.lab + ' down ' + fmtVol(a.d[L]), c: C.red, dash: a.dash, w: a.w }); });
    var uL = ud[L];
    var itC = (lastQ && lastQ.dist25 != null ? [{ t: lastQ.dist25 + ' distribution day' + (lastQ.dist25 === 1 ? '' : 's') + ' now', c: C.red, w: 1.8 }, { t: '6: the warning level', c: C.red, dash: '5 3', w: 1.2 }] : [])
      .concat(uL ? [{ t: 'beneath: up days less down days, ' + uL.u + ' up, ' + uL.n + ' down', c: net[L] >= 0 ? GREEN : C.red, w: 6 }] : []);
    var lastD = null; for (var k3 = n - 1; k3 >= 0; k3--) if (rd[k3] != null) { lastD = k3; break; }
    var itD = (lastD != null ? [{ t: (rd[lastD] >= 0 ? 'at' : '(' + Math.round(-rd[lastD]) + '%) below') + ' its 52W high now', c: C.rel, w: 1.9 }] : []).concat([{ t: m.partA ? '(25%): the retired old test, information' : '(25%): the sell line, read at the month-end', c: C.red, dash: '3 2', w: 1.4 }]);
    var itE = rangeKey(m, dates, false).items, itF = closesKey(m, dates, false).items.concat(uL ? [{ t: 'bars: up days less down days, last 25 sessions: ' + uL.u + ' up, ' + uL.n + ' down', c: GREEN, w: 6 }] : []);
    var kr = Math.max(keyRows(itA, kx0, kx1), keyRows(itB, kx0, kx1), keyRows(itD, kx0, kx1), keyRows(itE, kx0, kx1), keyRows(itF, kx0, kx1));
    var pT = keyY + (kr - 1) * KEYLH + 9, hP = 170, H = pT + hP + DLB + FOOT + 4;
    var foot = function (svg, s) { wrapTxt(svg, kx0, pT + hP + DLB + 12, s, kx1 - kx0, 9.5, 11.5, 3); };
    /* ---- 1. daily volume */
    var cA = vCell(grid, cw, H), sA = cA.svg, top = pT;
    el('defs', {}, sA).innerHTML = '<pattern id="vhatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="4" stroke="#57606a" stroke-width="1.5" opacity="0.75"/></pattern>';
    tdBand(sA, FB, 22, 'Daily volume (shares): ▼ a distribution day, ▲ an accumulation day', 'Daily volume: ▼ distribution day, ▲ accumulation day');
    topKey(sA, kx0, kx1, keyY, itA);
    var vmax = Math.max.apply(null, vals.map(function (q) { return q.v; }).concat([1])), v50m = Math.max.apply(null, vals.map(function (q) { return q.v50 || 0; }).concat([1]));
    var capRaw = Math.min(vmax, 3 * v50m) * 1.05, NT = niceTicks(0, capRaw, 4), cap = NT[NT.length - 1] >= capRaw ? NT[NT.length - 1] : capRaw;
    var yA = function (v) { return top + hP - Math.min(v, cap) / cap * hP; };
    tdGrid(sA, FB, top, hP);
    NT.forEach(function (v) { if (v > cap) return; el('line', { x1: kx0, x2: kx1, y1: yA(v), y2: yA(v), stroke: C.grid }, sA); txt(sA, kx0 - 6, yA(v) + 4, v ? fmtVol(v) : '0', { 'text-anchor': 'end', 'font-size': 10.5, fill: C.ink2 }); });
    var bwx = Math.max(1, Math.min(FB.bw * 0.72, 16));
    rows.forEach(function (q, i) {
      if (!q) return; var hgt = Math.max(1, top + hP - yA(q.v)), r = q.v50 > 0 ? q.v / q.v50 : null, dist = !q.up && r > 1.25, acc = q.up && r > 1.25, quiet = r != null && r < 0.5, mech = MECH && MECH[q.d];
      var fill = dist ? 'rgba(207,34,46,0.95)' : acc ? 'rgba(26,127,55,0.95)' : quiet ? (q.up ? 'rgba(26,127,55,0.20)' : 'rgba(207,34,46,0.17)') : q.up ? 'rgba(26,127,55,0.50)' : 'rgba(207,34,46,0.40)';
      el('rect', { x: FB.xi(i) - bwx / 2, y: top + hP - hgt, width: bwx, height: hgt, fill: fill }, sA);
      if (mech) el('rect', { x: FB.xi(i) - bwx / 2, y: top + hP - hgt, width: bwx, height: hgt, fill: 'url(#vhatch)' }, sA);
      if (q.v > cap) el('rect', { x: FB.xi(i) - bwx / 2, y: top, width: bwx, height: 2, fill: C.ink }, sA);
      if (dist || acc) txt(sA, FB.xi(i), Math.max(top + 9, top + hP - hgt - 3), dist ? '▼' : '▲', { 'text-anchor': 'middle', 'font-size': FB.bw >= 6 ? 10 : 8, fill: dist ? C.red : GREEN });
    });
    tdPath(sA, FB, rows.map(function (q) { return q && q.v50 ? q.v50 * 1.25 : null; }), yA, C.red, 1.1, '2 3', 0.75);
    /* PMS-PANEL2-2026-11-27 (Richard, 27-Nov-2026 09:41: overlay the distribution days on the daily volume "elegantly"): the count of the last 25 sessions as a
       thin red step line on its own scale, 0 to 8 over the plot's height, 6 (the warning level) dashed; written at its right end */
    var dmx = Math.max(8, Math.max.apply(null, vals.map(function (q) { return q.dist25 || 0; }))), yDd = function (v) { return top + hP - v / dmx * (hP - 6); }, ddp = '';
    rows.forEach(function (q, i) { if (!q || q.dist25 == null) return; ddp += (ddp ? 'L' : 'M') + FB.edge(i).toFixed(1) + ',' + yDd(q.dist25).toFixed(1) + 'L' + FB.edge(i + 1).toFixed(1) + ',' + yDd(q.dist25).toFixed(1); });
    if (ddp) { el('line', { x1: kx0, x2: kx1, y1: yDd(6), y2: yDd(6), stroke: C.red, 'stroke-width': 1, 'stroke-dasharray': '6 4', opacity: 0.55 }, sA);
      txt(sA, kx0 + 3, yDd(6) - 3, '6 distribution days: warning', { 'font-size': 9, fill: C.red, opacity: 0.85, halo: true });
      el('path', { d: ddp, fill: 'none', stroke: '#fff', 'stroke-width': 2.8, opacity: 0.7, 'stroke-linejoin': 'round' }, sA); el('path', { d: ddp, fill: 'none', stroke: '#a40e26', 'stroke-width': 1.2, 'stroke-linejoin': 'round' }, sA);
      if (lastQ && lastQ.dist25 != null) txt(sA, kx1 - 3, yDd(lastQ.dist25) - 4, String(lastQ.dist25), { 'text-anchor': 'end', 'font-size': 10, 'font-weight': 700, fill: C.red, halo: true }); }
    /* the multiples of today's 50D average, in the narrow right margin every sub-panel keeps so the time axes line up down each column */
    if (v50now) { var lastY = -99, usedY = [];   /* QC 18-Nov-2026: 1.25x (the distribution-day line) first; any other multiple within 9 pixels of a written one is left out */
      [1.25, 0.5, 1, 2, 3].forEach(function (k) { var v = k * v50now; if (v > cap) return; var yy = yA(v); if (usedY.some(function (u) { return Math.abs(yy - u) < 9; })) return; usedY.push(yy); el('line', { x1: kx1, x2: kx1 + 3, y1: yy, y2: yy, stroke: C.ink3 }, sA); txt(sA, kx1 + 4, yy + 3.5, k + 'x', { 'font-size': 9.5, fill: k === 1.25 ? C.red : C.ink2, 'font-weight': k === 1.25 || k === 1 ? 650 : 400 }); lastY = yy; }); }
    tdTranches(sA, FB, m, top, top + hP);
    el('line', { x1: kx0, x2: kx1, y1: top + hP, y2: top + hP, stroke: C.border }, sA);
    tdLabels(sA, FB, top + hP + 14);
    foot(sA, 'Green an up day, red a down day; ▼ a down close on volume above 1.25 times the 50D average (a distribution day), ▲ an up close on it (an accumulation day); paler: below half the 50D average; hatched: an index review or option expiry day.');
    cellHover(cA.div, sA, FB, top, top + hP, function (i) { var q = rows[i], o = UR[i]; if (!q) return ''; var rr = q.v50 > 0 ? q.v / q.v50 : null, kind = !q.up && rr > 1.25 ? 'a distribution day' : q.up && rr > 1.25 ? 'an accumulation day' : rr != null && rr < 0.5 ? 'a quiet day' : '';
      return '<div>volume ' + fmtVol(q.v) + (rr != null ? ', ' + rr.toFixed(2) + ' times the 50D average' : '') + ' (' + (q.up ? 'an up day' : 'a down day') + (kind ? ', ' + kind : '') + ')</div>' + (MECH && MECH[q.d] ? '<div>an index review or option expiry day: ' + esc(MECH[q.d]) + '</div>' : '') +
        (o ? '<div>average volume per day, last 20 sessions: up days ' + fmtVol(o.u20) + ', down days ' + fmtVol(o.d20) + '</div>' : '') + '<div>distribution days in 25 sessions: ' + q.dist25 + '</div>'; });
    /* ---- 2. average volume per day, up days against down days */
    var cB = vCell(grid, cw, H), sB = cB.svg;
    tdBand(sB, FB, 22, 'Average volume per day: up days (green) against down days (red); L1W dotted, L2W dot-dash, L1M solid, L3M dashed', 'Average volume, up against down days');
    topKey(sB, kx0, kx1, keyY, itB);
    var bv = []; VAS.forEach(function (a) { bv = bv.concat(a.u, a.d); }); bv = bv.filter(function (v) { return v != null; });
    tdGrid(sB, FB, top, hP);
    if (bv.length) {
      var bLo = Math.min.apply(null, bv), bHi = Math.max.apply(null, bv), bp = (bHi - bLo) * 0.08 || bHi * 0.05; bLo = Math.max(0, bLo - bp); bHi += bp;
      var yB = function (v) { return top + hP - (v - bLo) / (bHi - bLo) * hP; };
      niceTicks(bLo, bHi, 4).forEach(function (v) { el('line', { x1: kx0, x2: kx1, y1: yB(v), y2: yB(v), stroke: C.grid }, sB); txt(sB, kx0 - 6, yB(v) + 4, fmtVol(v), { 'text-anchor': 'end', 'font-size': 10.5, fill: C.ink2 }); });
      var vM = VAVIS.m ? VA[2] : VAS[0];   /* the shading: over L1M, or the shortest window shown when L1M is off */
      for (var i2 = 0; i2 < n; i2++) { if (vM.u[i2] == null || vM.d[i2] == null) continue; var upH = vM.u[i2] >= vM.d[i2];
        el('rect', { x: FB.edge(i2), y: Math.min(yB(vM.u[i2]), yB(vM.d[i2])), width: FB.bw + 0.4, height: Math.max(0.5, Math.abs(yB(vM.u[i2]) - yB(vM.d[i2]))), fill: upH ? 'rgba(26,127,55,0.14)' : 'rgba(207,34,46,0.14)' }, sB); }
      var vaPath = function (vals, color, a) { var dp = ''; vals.forEach(function (v, i) { if (v == null) return; dp += (dp && vals[i - 1] != null ? 'L' : 'M') + FB.xi(i).toFixed(1) + ',' + yB(v).toFixed(1); });
        if (dp) el('path', { d: dp, fill: 'none', stroke: color, 'stroke-width': a.w, 'stroke-dasharray': a.dash }, sB); };
      VAS.slice().reverse().forEach(function (a) { vaPath(a.u, GREEN, a); vaPath(a.d, C.red, a); });
    }
    /* the window buttons, top right (Richard, 27-Nov-2026): L1W, L2W, L1M, L3M; the choice kept in this browser for both views */
    var vbar = document.createElement('div'); vbar.style.cssText = 'position:absolute;top:2px;right:' + (FB.pad.r) + 'px;display:flex;gap:4px;font:11px Segoe UI,system-ui,sans-serif';
    VA.forEach(function (a) { var b = document.createElement('button'), on = VAVIS[a.k]; b.type = 'button'; b.textContent = a.lab;
      b.style.cssText = 'cursor:pointer;padding:1px 7px;border-radius:4px;border:1px solid #c9cfdc;background:' + (on ? '#1d2433' : '#fff') + ';color:' + (on ? '#fff' : '#57606a'); b.title = (on ? 'Hide' : 'Show') + ' the ' + a.lab + ' lines (' + a.N + ' sessions)';
      b.addEventListener('click', function () { if (vaToggle(a.k)) drawVolume(host, m, layout); }); vbar.appendChild(b); });
    cB.div.appendChild(vbar);
    tdTranches(sB, FB, m, top, top + hP);
    el('line', { x1: kx0, x2: kx1, y1: top + hP, y2: top + hP, stroke: C.border }, sB);
    tdLabels(sB, FB, top + hP + 14);
    foot(sB, 'Each day: the average volume of the up days and of the down days among the last 5 sessions (L1W, dotted), 10 (L2W, dot-dash), 21 (L1M, solid) and 63 (L3M, dashed); shaded green where up days trade heavier over L1M (or the shortest window shown), red where down days do. The buttons show or hide each pair.');
    cellHover(cB.div, sB, FB, top, top + hP, function (i) { var o = UR[i]; if (!o) return ''; return VAS.map(function (a) { return [a.lab, a.N]; }).map(function (x) { return '<div>' + x[0] + ' (' + x[1] + ' sessions): up days ' + fmtVol(o['u' + x[1]]) + ' (' + o['nu' + x[1]] + '), down days ' + fmtVol(o['d' + x[1]]) + ' (' + o['nd' + x[1]] + ')</div>'; }).join(''); });  /* PMS-VOLAVG-2026-11-14 */
    /* ---- 3. up days against down days (PMS-PANEL2-2026-11-27, Richard, 27-Nov-2026: "Combine the two up days vs. down days charts into one panel"): the
       closes in the top half of the day's range, and beneath them up days less down days over 25 sessions; the distribution days are on chart 1 */
    var dU = document.createElement('div'); dU.style.position = 'relative'; dU.style.minWidth = '0'; grid.appendChild(dU);
    udPane(dU, m, dates, { w: cw, h: H, padL: PL, padR: PR, band: true, keyTop: keyY, plotTop: pT, chartH: hP });
    /* ---- 4. daily volatility (the shared function; the toggles live in its key) */
    var dE = document.createElement('div'); dE.style.position = 'relative'; dE.style.minWidth = '0'; grid.appendChild(dE);
    rangePane(dE, m, dates, { part: 'vol', w: cw, h: H, padL: PL, padR: PR, band: true, keyTop: keyY, plotTop: pT, chartH: hP });
    /* ---- 6. relative price against its 52W high, last (Richard, 12-Nov-2026) */
    if (two) { FB = cellFrame(dates, gw, PL, PR); kx1 = gw - FB.pad.r; }   /* PMS-PANEL2-2026-11-27: five charts now, so the last spans both columns */
    var cD = vCell(grid, two ? gw : cw, H), sD = cD.svg; if (two) cD.div.style.gridColumn = '1 / -1';
    tdBand(sD, FB, 22, m.partA ? 'Relative price against its 52W high (%): information (TBD - Possibly Tangential to Investment Approach, Signed Off Dec-26); not a Sell Criterion' : 'Relative price against its 52W high (%): more than 25% below at a month-end is a sell signal', m.partA ? 'Relative price against its 52W high (%): information' : 'Relative price against its 52W high: below (25%) at a month-end is a sell signal');
    topKey(sD, kx0, kx1, keyY, itD);
    tdGrid(sD, FB, top, hP);
    var dLo = Math.min(-35, Math.floor((Math.min.apply(null, rdv.concat([0])) - 3) / 5) * 5), dHi = 0;
    var yD = function (v) { return top + hP - (v - dLo) / (dHi - dLo) * hP; };
    for (var t = 0; t >= dLo; t -= (dLo < -60 ? 20 : 10)) { el('line', { x1: kx0, x2: kx1, y1: yD(t), y2: yD(t), stroke: C.grid }, sD); if (Math.abs(yD(t) - yD(-25)) >= 9) txt(sD, kx0 - 6, yD(t) + 4, t ? '(' + (-t) + '%)' : '0%', { 'text-anchor': 'end', 'font-size': 10.5, fill: C.ink2 }); }
    el('rect', { x: kx0, y: yD(-25), width: kx1 - kx0, height: top + hP - yD(-25), fill: 'rgba(207,34,46,0.06)' }, sD);
    el('line', { x1: kx0, x2: kx1, y1: yD(-25), y2: yD(-25), stroke: C.red, 'stroke-dasharray': '3 2', 'stroke-width': 1.4 }, sD);
    txt(sD, kx0 - 6, yD(-25) + 4, '(25%)', { 'text-anchor': 'end', 'font-size': 10.5, fill: C.red, 'font-weight': 700 });
    tdPath(sD, FB, rd, yD, C.rel, 1.9);
    tdTranches(sD, FB, m, top, top + hP);
    el('line', { x1: kx0, x2: kx1, y1: top + hP, y2: top + hP, stroke: C.border }, sD);
    tdLabels(sD, FB, top + hP + 14);
    foot(sD, 'Relative price: the stock against the average of the European companies of EUR 500m or more.' + (m.partA ? ' The (25%) line is the retired old Sell Criterion 5, kept for information.' : ' Sell Criterion 5 reads it at each month-end.'));
    cellHover(cD.div, sD, FB, top, top + hP, function (i) { return rd[i] != null ? '<div>relative price ' + (rd[i] >= 0 ? 'at' : '(' + Math.round(-rd[i]) + '%) below') + ' its 52W high</div>' : ''; });
  }
  /* item 3: RS, on the SP chart's trading days. Each Friday's reading (and the latest day's) is a point; the month-end readings are dots;
     the lines the Sell Criteria read are drawn and named: Stock RS 70 and 50, Sector RS 50, Industry RS 30 (its selling zone shaded). */
  function drawRS(host, m, layout) {
    host.innerHTML = '';
    if (!layout || !layout.dates || !layout.dates.length) return;
    var F = tdFrame(layout), W = F.W, pad = F.pad, n = F.n, xi = F.xi;
    var pts = m.rs.filter(function (q) { return q.k === 'fr' || q.k === 'me' || q.k === 'o'; });
    var idxOf = function (d) { var k = -1; for (var j = 0; j < n; j++) { if (layout.dates[j] <= d) k = j; else break; } return k; };
    var P = pts.map(function (q) { return { i: idxOf(q.d), q: q }; }).filter(function (o) { return o.i >= 0 && o.q.d >= layout.dates[0]; });
    var h = 230, LBL = 30, top = LBL, Htot = top + h + 40;
    var svg = el('svg', { width: W, height: Htot, viewBox: '0 0 ' + W + ' ' + Htot, style: 'display:block;max-width:100%;font-family:Segoe UI,system-ui,sans-serif' }, host);
    var y = function (v) { return top + h - v / 99 * h; };
    tdGrid(svg, F, top, h);
    if (!m.partA) el('rect', { x: pad.l, y: y(30), width: W - pad.l - pad.r, height: top + h - y(30), fill: 'rgba(207,34,46,0.06)' }, svg);
    [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 99].forEach(function (v) { el('line', { x1: pad.l, x2: W - pad.r, y1: y(v), y2: y(v), stroke: C.grid }, svg); var lc = v === 70 ? C.stock : v === 50 ? C.sector : v === 30 ? C.industry : C.ink3; txt(svg, pad.l - 6, y(v) + 4, String(v), { 'text-anchor': 'end', 'font-size': 10.5, fill: lc, 'font-weight': lc === C.ink3 ? 400 : 700 }); });
    [[70, C.stock], [50, C.sector]].concat(m.partA ? [] : [[30, C.industry]]).forEach(function (a) { el('line', { x1: pad.l, x2: W - pad.r, y1: y(a[0]), y2: y(a[0]), stroke: a[1], 'stroke-width': 1.1, 'stroke-dasharray': '5 3', opacity: 0.8 }, svg); });
    var ser = [['s', C.stock, 'Stock RS'], ['sec', C.sector, 'Sector RS'], ['ind', C.industry, 'Industry RS']], ends = [];
    ser.forEach(function (s) {
      var dp = ''; P.forEach(function (o) { var v = o.q[s[0]]; if (v == null) { return; } dp += (dp ? 'L' : 'M') + xi(o.i).toFixed(1) + ',' + y(v).toFixed(1); });
      if (dp) el('path', { d: dp, fill: 'none', stroke: s[1], 'stroke-width': 1.9, 'stroke-linejoin': 'round' }, svg);
      P.forEach(function (o) { var v = o.q[s[0]]; if (v == null) return; if (o.q.k === 'me') el('circle', { cx: xi(o.i), cy: y(v), r: 3.4, fill: s[1], stroke: C.surface, 'stroke-width': 1.2 }, svg); });
      var L = null; for (var k = P.length - 1; k >= 0; k--) if (P[k].q[s[0]] != null) { L = P[k]; break; }
      if (L) ends.push({ y: y(L.q[s[0]]) + 4, t: s[2] + ' ' + L.q[s[0]] + ' (' + fmtD(L.q.d) + ')', n: String(L.q[s[0]]), c: s[1] });
    });
    el('line', { x1: pad.l, x2: W - pad.r, y1: top + h, y2: top + h, stroke: C.border }, svg);
    tdEnds(svg, F, ends, top, h);
    tdTranches(svg, F, m, top, top + h, 22);
    tdLabels(svg, F, top + h + 14);
    if (!P.length) txt(svg, (pad.l + W - pad.r) / 2, top + h / 2, 'No RS readings are stored for these dates.', { 'text-anchor': 'middle', fill: C.ink3, 'font-size': 12 });
    var cross = el('line', { x1: 0, x2: 0, y1: top, y2: top + h, stroke: C.ink3, 'stroke-dasharray': '2 2', opacity: 0 }, svg);
    var tip = document.createElement('div'); tip.className = 'tip'; tip.style.display = 'none'; host.style.position = 'relative'; host.appendChild(tip);
    svg.addEventListener('mousemove', function (ev) { var r = svg.getBoundingClientRect(), px = (ev.clientX - r.left) * (W / r.width), i = Math.floor((px - pad.l) / F.bw); if (i < 0 || i >= n) { tip.style.display = 'none'; cross.setAttribute('opacity', 0); return; }
      var o = null; P.forEach(function (p) { if (p.i <= i) o = p; }); if (!o) return; cross.setAttribute('x1', xi(o.i)); cross.setAttribute('x2', xi(o.i)); cross.setAttribute('opacity', 1);
      tip.innerHTML = '<b>' + fmtDY(o.q.d) + '</b> <span class="mut">(' + (o.q.k === 'me' ? 'month-end' : o.q.k === 'fr' ? 'Friday' : 'latest day') + ')</span><div>Stock RS ' + o.q.s + '; Sector RS ' + o.q.sec + '; Industry RS ' + o.q.ind + '</div>';
      tip.style.display = 'block'; tip.style.left = Math.max(0, Math.min(ev.clientX - r.left + 14, r.width - 290)) + 'px'; tip.style.top = (ev.clientY - r.top + 10) + 'px'; });
    svg.addEventListener('mouseleave', function () { tip.style.display = 'none'; cross.setAttribute('opacity', 0); });
  }

  /* 29-Oct-2026 15:44 and 15:47 (Richard: "Show me the 200D MA relative price chart in chart form for last 12 months";
     "Include these 2x charts in SP and MAs section"; D-PMS-V4-118): under item 1, on item 1's trading days and zoom (12M by
     default), two panes: (1) relative price (the stock against the average of the universe's stocks of EUR 500m or more,
     the Framework 14 reader's line) and its 200D MA; (2) the sell test read each Friday: the 200D MA's change over the month
     (21 sessions), red at or below 0 (a sell signal), green above. Fridays are drawn solid, other days faint. */
  function drawRelMA(host, m, layout) {
    host.innerHTML = '';
    if (!layout || !layout.dates || !layout.dates.length) return;
    var F = tdFrame(layout), W = F.W, pad = F.pad, n = F.n, xi = F.xi, bw = F.bw;
    var DL = {}; m.daily.forEach(function (q) { DL[q.d] = q; });
    var rows = layout.dates.map(function (d) { return DL[d] || null; });
    var rel = rows.map(function (q) { return q && q.rel != null ? q.rel : null; }), rma = rows.map(function (q) { return q && q.rma != null ? q.rma : null; });
    var slo = rows.map(function (q) { return q && q.slope != null ? q.slope * 100 : null; });
    var h1 = 230, h2 = 150, gap = 34, TB = 22, LBL = 30, top1 = LBL + TB, top2 = top1 + h1 + gap + TB, Htot = top2 + h2 + 40;
    var svg = el('svg', { width: W, height: Htot, viewBox: '0 0 ' + W + ' ' + Htot, style: 'display:block;max-width:100%;font-family:Segoe UI,system-ui,sans-serif' }, host);
    /* pane 1: relative price and its 200D MA */
    var t1w = F.wide ? 'Relative price (against the average of the universe\'s stocks of EUR 500m or more) and its relative 200D MA' : 'Relative price (against the average of the universe\'s stocks of EUR 500m or more)';
    tdBand(svg, F, top1, t1w, 'Relative price and its relative 200D MA');
    var vv = rel.concat(rma).filter(function (v) { return v != null; });
    var lo = vv.length ? Math.min.apply(null, vv) : 0, hi = vv.length ? Math.max.apply(null, vv) : 1, padv = (hi - lo) * 0.06 || 1;
    var y0 = lo - padv, y1v = hi + padv, T1 = niceTicks(y0, y1v, 8);   /* the scale is the data's range; gridlines inside it (render test 29-Oct: ticks as the range let the line run out of the pane) */
    var y1 = function (v) { return top1 + h1 - (v - y0) / (y1v - y0) * h1; };
    tdGrid(svg, F, top1, h1);
    T1.forEach(function (v) { el('line', { x1: pad.l, x2: W - pad.r, y1: y1(v), y2: y1(v), stroke: C.grid }, svg); txt(svg, pad.l - 6, y1(v) + 4, String(Math.round(v)), { 'text-anchor': 'end', 'font-size': 10.5, fill: C.ink2 }); });
    tdPath(svg, F, rel, y1, C.ink, 1.5);
    /* 10-Nov-2026 14:34 (Richard: "for the relative 200D MA panel, display the slope of the line now and at each "period" signified by a grey/white
       background change. Just stick a subtle, elegant (X.X)% or +X.X% above the 200D MA line ... Also, colour code the segments of the 200D rel MA
       line to represent a healthy or unhealthy slop of the 200D MA"). The slope is the sell test's own reading (the relative 200D MA's change over
       the month, the bars below); healthy (green) above 0, unhealthy (red) at or below 0, the sell rule's line. One label per week band (the shading),
       read at the band's last session, so a Friday where there is one; the last label is today's. A label that would touch its neighbour is dropped,
       today's never. */
    var rmCol = function (v) { return v == null ? '#5a32a3' : v <= 0 ? C.red : C.industry; };
    (function () { var seg = null, col = null, flush = function () { if (seg && seg.length > 1) el('path', { d: seg.join(''), fill: 'none', stroke: col, 'stroke-width': 3, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, svg); };
      for (var i = 0; i < n; i++) { if (rma[i] == null) { flush(); seg = null; continue; } var c = rmCol(slo[i]), pt = xi(i).toFixed(1) + ',' + y1(rma[i]).toFixed(1);
        if (!seg) { seg = ['M' + pt]; col = c; } else if (c !== col) { seg.push('L' + pt); flush(); seg = ['M' + pt]; col = c; } else seg.push('L' + pt); }
      flush(); })();
    var fpS = function (v) { var a = Math.abs(v).toFixed(1); return v > 0 ? '+' + a + '%' : v < 0 ? '(' + a + '%)' : '0.0%'; };
    (function () { var bands = [], ws = 0; for (var i = 1; i <= n; i++) if (i === n || F.mon(i)) { bands.push([ws, i - 1]); ws = i; }
      var labs = []; bands.forEach(function (b) { var k = -1; for (var j = b[1]; j >= b[0]; j--) if (slo[j] != null && rma[j] != null) { k = j; break; } if (k < 0) return;
        var cx = (F.edge(b[0]) + F.edge(b[1] + 1)) / 2, mid = Math.round((b[0] + b[1]) / 2), ym = rma[mid] != null ? rma[mid] : rma[k];
        labs.push({ x: Math.min(cx, W - pad.r - 16), y: Math.max(top1 + 9, y1(ym) - 7), v: slo[k] }); });
      var keep = [], lastX = 1e9; for (var q = labs.length - 1; q >= 0; q--) { if (lastX - labs[q].x >= 36) { keep.push(labs[q]); lastX = labs[q].x; } }
      keep.forEach(function (L) { txt(svg, L.x, L.y, fpS(L.v), { 'text-anchor': 'middle', 'font-size': 9.5, fill: rmCol(L.v), opacity: 0.85, halo: true }); }); })();
    el('line', { x1: pad.l, x2: W - pad.r, y1: top1 + h1, y2: top1 + h1, stroke: C.border }, svg);
    var lastI = -1; for (var k = n - 1; k >= 0; k--) if (rel[k] != null) { lastI = k; break; }
    var ends = [];
    if (lastI >= 0) { ends.push({ y: y1(rel[lastI]) + 4, t: 'relative price ' + rel[lastI].toFixed(0), n: rel[lastI].toFixed(0), c: C.ink }); if (rma[lastI] != null) ends.push({ y: y1(rma[lastI]) + 4, t: 'relative 200D MA ' + rma[lastI].toFixed(0), n: rma[lastI].toFixed(0), c: rmCol(slo[lastI]) }); }
    tdEnds(svg, F, ends, top1, h1);
    if (!F.wide) tdBandKey(svg, F, top1, [{ t: 'relative price', s: 'relative price', c: C.ink, w: 1.5 }, { t: 'its relative 200D MA: green while its change over the month is above 0, red at or below', s: 'its relative 200D MA', c: lastI >= 0 ? rmCol(slo[lastI]) : C.industry, w: 3 }], (t1w.length * 6.3 > W - pad.l - pad.r - 14 ? 'Relative price and its relative 200D MA' : t1w).length * 6.3);
    tdTranches(svg, F, m, top1, top1 + h1, 22);
    /* pane 2: the sell test */
    tdBand(svg, F, top2, m.partA ? 'The relative 200D MA\'s change over the month (%): information (TBD - Possibly Tangential to Investment Approach, Signed Off Dec-26); not a Sell Criterion' : 'The sell test, read each Friday: the relative 200D MA\'s change over the month (%). At or below 0 (red) is a sell signal', m.partA ? 'Relative 200D MA change over the month (%): information' : 'Sell test: relative 200D MA change over the month (%); at or below 0 is a sell signal');
    var sv = slo.filter(function (v) { return v != null; }), smin = Math.min.apply(null, sv.concat([-0.5])), smax = Math.max.apply(null, sv.concat([0.5]));
    var T2 = niceTicks(smin, smax, 4), z0 = Math.min(T2[0], smin), z1 = Math.max(T2[T2.length - 1], smax);
    var y2 = function (v) { return top2 + h2 - (v - z0) / (z1 - z0) * h2; };
    tdGrid(svg, F, top2, h2);
    el('rect', { x: pad.l, y: y2(0), width: W - pad.l - pad.r, height: top2 + h2 - y2(0), fill: 'rgba(207,34,46,0.06)' }, svg);
    T2.forEach(function (v) { el('line', { x1: pad.l, x2: W - pad.r, y1: y2(v), y2: y2(v), stroke: C.grid }, svg); txt(svg, pad.l - 6, y2(v) + 4, (v > 0 ? '+' : v < 0 ? '(' : '') + Math.abs(v).toFixed(Math.abs(v) < 1 && v !== 0 ? 1 : 0) + (v < 0 ? '%)' : '%'), { 'text-anchor': 'end', 'font-size': 10.5, fill: C.ink2 });   /* PMSD-2026-11-18: negative in brackets */ });
    var bwid = Math.max(1, Math.min(bw * 0.8, 10));
    slo.forEach(function (v, i) { if (v == null) return; var fri = F.ds[i].getUTCDay() === 5, col = v <= 0 ? C.red : C.industry;
      el('rect', { x: xi(i) - bwid / 2, y: Math.min(y2(v), y2(0)), width: bwid, height: Math.max(1, Math.abs(y2(v) - y2(0))), fill: col, opacity: fri ? 0.95 : 0.3 }, svg); });
    el('line', { x1: pad.l, x2: W - pad.r, y1: y2(0), y2: y2(0), stroke: C.ink, 'stroke-width': 1.4 }, svg);
    if (F.wide) txt(svg, W - pad.r + 6, y2(0) + 4, '0: the sell line', { 'font-size': 10, fill: C.ink, 'font-weight': 700 });
    if (lastI >= 0 && slo[lastI] != null) txt(svg, W - pad.r + (F.wide ? 6 : 5), Math.min(top2 + h2, Math.max(top2 + 10, y2(slo[lastI]) + 4 + (Math.abs(y2(slo[lastI]) - y2(0)) < 13 ? (slo[lastI] > 0 ? -13 : 13) : 0))), (F.wide ? 'today ' : '') + (slo[lastI] > 0 ? '+' + slo[lastI].toFixed(2) + '%' : slo[lastI] < 0 ? '(' + Math.abs(slo[lastI]).toFixed(2) + '%)' : '0.00%'), { 'font-size': 10, fill: slo[lastI] <= 0 ? C.red : C.industry, 'font-weight': 700 });   /* PMSD-2026-11-18: negative in brackets (was -1.15%) */
    tdLabels(svg, F, top2 + h2 + 14);
    if (!vv.length) txt(svg, (pad.l + W - pad.r) / 2, top1 + h1 / 2, 'No relative price is stored for these dates.', { 'text-anchor': 'middle', fill: C.ink3, 'font-size': 12 });
    var cross = el('line', { x1: 0, x2: 0, y1: top1, y2: top2 + h2, stroke: C.ink3, 'stroke-dasharray': '2 2', opacity: 0 }, svg);
    var tip = document.createElement('div'); tip.className = 'tip'; tip.style.display = 'none'; host.style.position = 'relative'; host.appendChild(tip);
    svg.addEventListener('mousemove', function (ev) { var r = svg.getBoundingClientRect(), px = (ev.clientX - r.left) * (W / r.width), i = Math.floor((px - pad.l) / bw); if (i < 0 || i >= n || !rows[i]) { tip.style.display = 'none'; cross.setAttribute('opacity', 0); return; }
      cross.setAttribute('x1', xi(i)); cross.setAttribute('x2', xi(i)); cross.setAttribute('opacity', 1); var q = rows[i], sl = slo[i];
      tip.innerHTML = '<b>' + fmtDY(q.d) + '</b>' + (F.ds[i].getUTCDay() === 5 ? ' <span class="mut">(Friday: the reading the rule acts on)</span>' : '') + '<div>relative price ' + (q.rel != null ? q.rel.toFixed(1) : 'n/a') + '; its relative 200D MA ' + (q.rma != null ? q.rma.toFixed(1) : 'n/a') + '</div><div>relative 200D MA change over the month: <b style="color:' + (sl != null && sl <= 0 ? C.red : C.industry) + '">' + (sl == null ? 'n/a' : (sl > 0 ? '+' : '') + sl.toFixed(2) + '%') + '</b> (' + (sl == null ? '' : sl <= 0 ? 'a sell signal on a Friday' : 'no sell signal') + ')</div>';
      tip.style.display = 'block'; tip.style.left = Math.max(0, Math.min(ev.clientX - r.left + 14, r.width - 300)) + 'px'; tip.style.top = (ev.clientY - r.top + 10) + 'px'; });
    svg.addEventListener('mouseleave', function () { tip.style.display = 'none'; cross.setAttribute('opacity', 0); });
  }

  /* ------------------------------------------------------------------ relative strength and relative price (Treatment 4's chart stack) */
  function rsPanel(m, h, compact) {
    var rsW = m.rs.filter(function (q) { return q.k !== 'o'; }), me = m.rs.filter(function (q) { return q.k === 'me'; }), fr = rsW;
    var frO = m.rs.filter(function (q) { return q.k === 'fr' && q.d <= m.lastFriday; }), lme = me[me.length - 1] || {}, lfr = frO[frO.length - 1] || {};
    var pts = function (a, k) { return a.map(function (q) { return { d: q.d, v: q[k] }; }); };
    return { title: compact ? '' : 'Relative strength, 0 to 99, each Friday: Stock RS (blue), Sector RS (magenta), Industry RS (green); dots mark the month-end readings', h: h,
      series: [{ pts: pts(rsW, 's'), color: C.stock, w: 1.6, label: 'Stock RS', endLabel: compact ? String(lme.s) : 'Stock RS ' + lme.s + ' at ' + fmtD(m.lastME), endDy: 0 },
        { pts: pts(rsW, 'sec'), color: C.sector, w: 1.6, label: 'Sector RS', endLabel: compact ? String(lme.sec) : 'Sector RS ' + lme.sec + ' at ' + fmtD(m.lastME), endDy: 12 },
        { pts: pts(rsW, 'ind'), color: C.industry, w: 1.6, label: 'Industry RS', endLabel: compact ? String(lfr.ind) : 'Industry RS ' + lfr.ind + ' at ' + fmtD(m.lastFriday), endDy: -12 },
        { kind: 'dots', pts: pts(me, 's'), color: C.stock, r: compact ? 2.2 : 3 }, { kind: 'dots', pts: pts(me, 'sec'), color: C.sector, r: compact ? 2.2 : 3 }],
      thresholds: compact ? [{ v: 70, color: C.stock }, { v: 50, color: C.sector }].concat(m.partA ? [] : [{ v: 30, color: C.industry, zone: 'below', fill: 'rgba(207,34,46,0.06)' }])
        : [{ v: 80, color: C.stock, label: m.partA ? 'Stock RS 80: the \'Primary Filter\' test' : 'Stock RS 80: the Pool\'s test' }, { v: 70, color: C.stock, label: 'Stock RS 70: sells with Sector RS below 50' }, { v: 50, color: C.sector, label: 'Sector RS 50: sells with Stock RS below 70 (and Stock RS 50: sells with SS Breadth below zero)' }].concat(m.partA ? [] : [{ v: 30, color: C.industry, label: 'Industry RS 30: below it, sells', zone: 'below', fill: 'rgba(207,34,46,0.06)' }]),
      yDomain: [0, 100], yTicks: [0, 50, 100] };
  }
  function relPanel(m, h) {
    var p = function (k) { return m.daily.map(function (q) { return { d: q.d, v: q[k] }; }); };
    var zone = m.daily.map(function (q) { return { d: q.d, v: q.rhi != null ? q.rhi * 0.75 : null }; });
    var vals = p('rel').concat(p('rhi')).map(function (q) { return q.v; }).filter(function (v) { return v != null; });
    var last = m.daily[m.daily.length - 1];
    return { title: 'Relative price (the stock against all other European companies of EUR 500m or more): its relative 200D MA, its 52-week high, and the line 25% below the high', h: h,
      series: [{ pts: zone, color: C.red, w: 0.9, dash: '2 2', label: '25% below the 52-week high', fmt: function (v) { return v.toFixed(1); }, opacity: 0.7 }, { pts: p('rhi'), color: C.ink3, w: 1, label: '52-week high of relative price', fmt: function (v) { return v.toFixed(1); } },
        { pts: p('rma'), color: C.ma, w: 1.4, dash: '6 3', label: 'relative 200D MA', fmt: function (v) { return v.toFixed(1); }, endLabel: 'relative 200D MA', endDy: -10 }, { pts: p('rel'), color: C.rel, w: 1.6, label: 'Relative price', fmt: function (v) { return v.toFixed(1); }, endLabel: 'relative price ' + pct0(last.rdh) + ' vs high', endDy: 4 }],
      yDomain: [Math.min.apply(null, vals) * 0.9, Math.max.apply(null, vals) * 1.05], yFmt: function (v) { return Math.round(v); } };
  }
  /* round 2 (Richard, image 6): its own section under section 1, with the sixth rule (a tranche 30% below its highest close
     since purchase, with Stock RS below 70) added and the row names drawn in full */
  function statusPanel(m) {
    var fr = m.rs.filter(function (q) { return q.k !== 'o'; }), me = m.rs.filter(function (q) { return q.k === 'me'; });
    var dAt = function (d) { return lastOnOrBefore(m.daily, 'd', d) || {}; };
    var nAt = function (d) { var n = m.nub.filter(function (q) { return q.d <= d; }); return n.length ? n[n.length - 1] : null; };
    var lv = (m.H.levels || []).map(function (L) { var tr = m.tranches.filter(function (x) { return x.tranche_number === L.tranche; })[0]; return { from: tr ? tr.entry_date : null, pts: L.pts }; });
    var levelAt = function (pts, d) { var v = null; for (var i = 0; i < pts.length; i++) { if (pts[i][0] <= d) v = pts[i][1]; else break; } return v; };
    var trOn = function (q) { var c = dAt(q.d).c; if (c == null || q.s >= 70) return false; return lv.some(function (L) { if (!L.from || q.d < L.from) return false; var v = levelAt(L.pts, q.d); return v != null && c < v; }); };
    var rows = [
      { k: 'Industry RS below 30', pts: fr.map(function (q) { return { d: q.d, on: q.ind < 30 }; }) },
      { k: 'The relative 200D MA falling', pts: fr.map(function (q) { return { d: q.d, on: (dAt(q.d).slope || 0) <= 0 }; }) },
      { k: 'Sector RS below 50 with Stock RS below 70', pts: me.map(function (q) { return { d: q.d, on: q.sec < 50 && q.s < 70 }; }) },
      { k: 'SS Breadth below zero AND Stock RS below 50', pts: me.map(function (q) { var n = nAt(q.d); return { d: q.d, on: !!(n && q.s < 50 && ((n.sales != null && n.sales < 0) || (n.tp != null && n.tp < 0))) }; }) },
      { k: 'Relative price over 25% below its 52-week high', pts: me.map(function (q) { return { d: q.d, on: (dAt(q.d).rdh || 0) < -0.25 }; }) }];
    if (!m.probing && lv.length) rows.push({ k: 'A tranche 30% below its high, with Stock RS below 70', pts: fr.map(function (q) { return { d: q.d, on: trOn(q) }; }) });
    var N = rows.length, series = []; rows.forEach(function (r, i) { series.push({ kind: 'dots', pts: r.pts.map(function (q) { return { d: q.d, v: N - i - 0.5 }; }), color: C.border, r: 2.5 }); series.push({ kind: 'dots', pts: r.pts.filter(function (q) { return q.on; }).map(function (q) { return { d: q.d, v: N - i - 0.5 }; }), color: C.red, r: 4 }); });
    return { title: '', h: N * 18, series: series, yDomain: [0, N], yTicks: [], rightLabels: rows.map(function (r, i) { return { v: N - i - 0.5, text: r.k, color: C.ink2 }; }) };
  }

  /* ------------------------------------------------------------------ Treatment S-B: the sell-side levels indexed on one chart, the breadth beneath */
  var SSK = [['eps', 'Earnings per share estimates', 'next calendar year'], ['ebitda', 'EBITDA estimates', 'earnings before interest, tax, depreciation and amortisation; next calendar year'], ['sales', 'Sales estimates', 'next calendar year'], ['tp', 'Target price', 'mean']];
  function ssModel(m, since) {
    var M = m.H.ss.metrics, out = [];
    SSK.forEach(function (k) {
      var x = M[k[0]]; if (!x || !x.base || !x.base.v) { out.push({ key: k[0], label: k[1], sub: k[2], pts: [], none: true, x: x }); return; }
      var b = x.base.v;
      var pts = x.monthly.filter(function (q) { return q.d >= since && q.v != null; }).map(function (q) { return { d: q.d, v: q.v / b * 100 }; });
      var dl = (x.daily || []).filter(function (q) { return q.v != null; }).map(function (q) { return { d: q.d, v: q.v / b * 100 }; });
      var all = pts.concat(dl);
      var vals = all.map(function (q) { return q.v; });
      var nowQ = dl.length ? x.daily[x.daily.length - 1] : (x.monthly.length ? x.monthly[x.monthly.length - 1] : null);
      out.push({ key: k[0], label: k[1], sub: k[2], pts: all, range: vals.length ? Math.max.apply(null, vals) - Math.min.apply(null, vals) : 0, x: x, base: x.base, now: nowQ, joined: !!x.join, note: x.join_note });
    });
    var ok = out.filter(function (s) { return !s.none && s.pts.length; });
    ok.forEach(function (s) { var others = ok.filter(function (o) { return o !== s; }).map(function (o) { return o.range; }); var widest = others.length ? Math.max.apply(null, others) : 0; s.right = others.length >= 1 && widest > 0 && s.range > 2 * widest; });
    var rights = ok.filter(function (s) { return s.right; }); if (rights.length > 1) { rights.sort(function (a, b) { return b.range - a.range; }); rights.slice(1).forEach(function (s) { s.right = false; }); }
    return out;
  }
  function ssPanels(m, since, compact, hTop, hBot) {
    var S = ssModel(m, since), col = { eps: C.eps, ebitda: C.ebitda, sales: C.sales, tp: C.tp };
    var left = S.filter(function (s) { return !s.none && !s.right; }), right = S.filter(function (s) { return s.right; });
    var dom = function (arr) { var v = []; arr.forEach(function (s) { s.pts.forEach(function (q) { v.push(q.v); }); }); v.push(100); var lo = Math.min.apply(null, v), hi = Math.max.apply(null, v), pad = (hi - lo) * 0.08 || 2; return [lo - pad, hi + pad]; };
    var series = S.filter(function (s) { return !s.none; }).map(function (s) { return { pts: s.pts, color: col[s.key], w: s.right ? 1.1 : 1.8, axis: s.right ? 'right' : 'left', label: s.label + (s.right ? ' (right-hand axis)' : ''), fmt: function (v) { return v.toFixed(1); } }; });
    var P1 = { title: compact ? '' : 'The four consensus levels, each indexed to 100 at the month-end before tranche 1 (' + fmtDY(m.H.ss.base_date) + '); monthly, with the daily readings since 29-Sep joined where they are on the same basis', h: hTop, series: series, yDomain: dom(left), yFmt: function (v) { return Math.round(v); }, thresholds: [{ v: 100, color: C.ink3, label: compact ? '' : '100: the level at the month-end before tranche 1' }] };
    if (right.length) { P1.yDomain2 = dom(right); P1.yFmt2 = function (v) { return Math.round(v); }; }
    var out = { S: S, right: right, panels: [P1] };
    if (!compact) {
      var M = m.H.ss.metrics, bseries = [];
      [['eps', M.eps && M.eps.breadth], ['ebitda', M.ebitda && M.ebitda.breadth]].forEach(function (a) { if (a[1] && a[1].length) bseries.push({ pts: a[1].filter(function (q) { return q.d >= since; }).map(function (q) { return { d: q.d, v: q.breadth }; }), color: col[a[0]], w: 1.4, label: 'Net Upgrade Breadth, ' + (a[0] === 'eps' ? 'earnings per share estimates' : 'EBITDA estimates') + ' (month-end)', fmt: pctS }); });
      bseries.push({ pts: m.nub.filter(function (q) { return q.d >= since; }).map(function (q) { return { d: q.d, v: q.sales }; }), color: col.sales, w: 1.8, label: 'Net Upgrade Breadth, sales estimates (month-end, the count the Sell Criterion reads)', fmt: pctS });
      bseries.push({ pts: m.nub.filter(function (q) { return q.d >= since; }).map(function (q) { return { d: q.d, v: q.tp }; }), color: col.tp, w: 1.8, label: 'Net Upgrade Breadth, target prices (month-end, the count the Sell Criterion reads)', fmt: pctS });
      out.panels.push({ title: 'Net Upgrade Breadth on the 100-day count, the four metrics, at month-ends: a reading below zero on sales estimates or target prices, AND Stock RS below 50, sells', h: hBot, series: bseries, thresholds: [{ v: 0, color: C.red, zone: 'below', fill: 'rgba(207,34,46,0.07)' }], yDomain: [-1, 1], yTicks: [-1, 0, 1], yFmt: function (v) { return (v * 100) + '%'; } });
    }
    return out;
  }
  function ssLegend(info) {
    var col = { eps: C.eps, ebitda: C.ebitda, sales: C.sales, tp: C.tp };
    return '<div class="legend">' + info.S.filter(function (s) { return !s.none; }).map(function (s) { return '<span><i class="' + (s.right ? 'thin' : '') + '" style="border-top-color:' + col[s.key] + '"></i>' + esc(s.label) + (s.right ? ' <b>: right-hand axis</b> (its range is more than twice the widest of the others)' : '') + '</span>'; }).join('') +
      info.S.filter(function (s) { return s.none; }).map(function (s) { return '<span class="mut">' + esc(s.label) + ': no history</span>'; }).join('') + '</div>';
  }
  function ssTable(m, info) {
    var fmtL = function (k, v) { return v == null ? 'n/a' : (k === 'ebitda' || k === 'sales') ? Math.round(v).toLocaleString('en-GB') : v.toFixed(2); };
    var h = '<table class="tbl" style="margin-top:6px"><tr><th>Metric</th><th class="num">Now</th><th class="num">At the month-end before tranche 1</th><th class="num">Change since then</th><th class="num">Revisions 1M</th><th class="num">3M</th><th class="num">6M</th><th>Daily readings</th></tr>';
    info.S.forEach(function (s) {
      var x = s.x || {}, now = s.now, base = s.base, ch = (now && base && base.v) ? ((now.v - base.v) / Math.abs(base.v)) : null, rv = x.rev || {};
      var rc = function (v) { return '<td class="num">' + (v == null ? '<span class="mut">n/a</span>' : (v > 0 ? '+' : '') + v + '%') + '</td>'; };
      h += '<tr><td><b>' + esc(s.label) + '</b> <span class="mut">' + esc(s.sub) + '</span></td><td class="num">' + (now ? fmtL(s.key, now.v) + ' <span class="mut">' + fmtD(now.d) + '</span>' : 'n/a') + '</td><td class="num">' + (base ? fmtL(s.key, base.v) + ' <span class="mut">' + fmtD(base.d) + '</span>' : 'n/a') + '</td><td class="num">' + (ch == null ? 'n/a' : (ch > 0 ? '+' : '') + (ch * 100).toFixed(1) + '%') + '</td>' + rc(rv.L1M) + rc(rv.L3M) + rc(rv.L6M) + '<td class="mut" style="font-size:11px">' + esc(s.none ? 'no monthly history' : s.joined ? 'joined' : (s.note || '').replace(/^not joined: /, 'not joined: ')) + '</td></tr>';
    });
    return h + '</table><div class="key">Revisions: the change in the consensus over the last 1, 3 and 6 months, in per cent, as the sell-side momentum store reports them (what the Sell-side Momentum rating reads). The monthly history runs to the last month-end the monthly files hold.</div>';
  }

  /* round 2 (Richard's images 7 and 8; Q7 = A): the consensus for the two named financial years, in the company's own units,
     over 24 months, one small chart per measure, with the target price against the share price; the 1, 3 and 6-month revisions
     in green or red beside each title; the indexed chart and the table are gone. The breadth pane is kept below. */
  var YC = ['#0969da', '#bc4c00', '#0f766e'];   /* FY3-B (29-Oct-2026): dark teal for the company's FY+3 */
  var MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function fyList(a, last) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' ' + (last || 'and') + ' ' + a[a.length - 1]; }
  function revHtml(rv, yr) { if (!rv) return ''; var one = function (lab, v) { if (v == null) return '<span class="rv mut">' + lab + ' n/a</span>'; var c = v > 0 ? 'pos' : v < 0 ? 'neg' : 'zero'; return '<span class="rv ' + c + '">' + lab + ' ' + (v > 0 ? '+' : '') + v + '%</span>'; }; return '<span class="rvs" title="the change in the consensus over the last 1, 3 and 6 months, as the sell-side momentum store reports it">' + (yr ? 'revisions to the ' + yr + ' consensus' : 'revisions') + one('1 month', rv.L1M) + one('3 months', rv.L3M) + one('6 months', rv.L6M) + '</span>'; }
  function ssRender(host, m, W, only) {
    host.innerHTML = '';
    var SS = m.H.ss || {}, Yr = SS.years, M = SS.metrics || {}, d1 = m.asof, d0 = addDays(m.asof, -730);
    var one = !!only, cols = one || W < 760 ? 1 : 2, cw = Math.floor((W - (cols - 1) * 16) / cols);
    var grid = document.createElement('div'); grid.className = 'ssgrid'; grid.style.gridTemplateColumns = 'repeat(' + cols + ',minmax(0,1fr))'; host.appendChild(grid);
    var lastD = function (x) { var a = ((x || {}).daily || []).concat((x || {}).daily_unjoined || []).filter(function (q) { return q.v != null; }).sort(function (p, q) { return p.d < q.d ? -1 : 1; }); return a[a.length - 1] || null; };
    var lastMonthly = null;
    var cell = function (title, rv, nowTxt, yr) { var c = document.createElement('div'); c.className = 'sscell'; c.innerHTML = one ? '' : '<div class="sst"><b>' + title + '</b></div><div class="ssnow">' + (nowTxt || '') + ' ' + revHtml(rv, yr) + '</div>'; grid.appendChild(c); var h = document.createElement('div'); c.appendChild(h); return h; };
    var names = { eps: 'Earnings per share', ebitda: 'Earnings before interest, tax, depreciation and amortisation', sales: 'Sales' };
    var keys = only ? [only] : ['eps', 'ebitda', 'sales'];
    var drawn = 0;
    keys.forEach(function (k) {
      var X = Yr && Yr[k], labs = (Yr && Yr.labels) || [];
      var ser = [], vals = [];
      labs.forEach(function (y, yi) { var pts = ((X || {})[y] || []).filter(function (q) { return q.v != null && q.d >= d0; }); if (!pts.length) return; pts.forEach(function (q) { vals.push(q.v); }); var last = pts[pts.length - 1];
        ser.push({ pts: pts, color: YC[yi], w: 2, label: 'financial year ' + y + ' consensus', fmt: fmtN, endLabel: y + ': ' + fmtN(last.v), endDy: yi ? -6 : 8 }); });
      var dl = ((M[k] || {}).daily || []).filter(function (q) { return q.v != null && q.d >= d0; });
      if (dl.length && ser.length && labs[0] && ser[0].label.indexOf(labs[0]) >= 0) { dl.forEach(function (q) { vals.push(q.v); }); ser.push({ pts: dl, color: YC[0], w: 1.4, dash: '2 3', label: 'daily reading (financial year ' + labs[0] + ')', fmt: fmtN }); }
      var dn = lastD(M[k]), nowTxt = dn && labs[0] ? 'Today\'s ' + labs[0] + ' consensus: <b>' + fmtN(dn.v) + '</b> (' + fmtD(dn.d) + ').' : '';
      ser.forEach(function (sr) { if (sr.dash) return; var lp = sr.pts[sr.pts.length - 1]; if (lp && (!lastMonthly || lp.d > lastMonthly)) lastMonthly = lp.d; });
      var host2 = cell(names[k] + (labs.length ? ', financial years ' + labs.join(' and ') : ''), (M[k] || {}).rev, nowTxt, labs[0]);
      if (!ser.length) { host2.innerHTML = '<div class="mut" style="padding:8px 0">The stored monthly files hold no consensus for ' + (labs.join(' or ') || 'a named year') + ' for ' + esc(m.name) + ', so there is no chart.</div>'; return; }
      var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals), pd = (hi - lo) * 0.12 || Math.abs(hi) * 0.05 || 1;
      stack(host2, { d0: d0, d1: d1, width: cw, left: 52, right: 86, markers: m.tranches.length ? [{ d: m.tranches[0].entry_date }] : [], panels: [{ h: one ? 150 : 95, series: ser, yDomain: [lo - pd, hi + pd] }] });
      drawn++;
    });
    if (!only) {
      var tp = M.tp || {}, tpp = (tp.monthly || []).concat(tp.daily || []).filter(function (q) { return q.v != null && q.d >= d0; }).sort(function (a, b) { return a.d < b.d ? -1 : 1; });
      var px = m.daily.filter(function (q) { return q.c != null && q.d >= d0; }).map(function (q) { return { d: q.d, v: q.c }; });
      var tn = lastD(tp), h3 = cell('Target price (the mean of the analysts\') against the share price', tp.rev, tn ? 'Today\'s mean target price: <b>' + fmtN(tn.v) + '</b> (' + fmtD(tn.d) + ').' : '', null);
      if (!tpp.length && !px.length) h3.innerHTML = '<div class="mut">No target price history is held.</div>';
      else { var vv = tpp.concat(px).map(function (q) { return q.v; }), lo3 = Math.min.apply(null, vv), hi3 = Math.max.apply(null, vv), p3 = (hi3 - lo3) * 0.1 || 1;
        var lt = tpp[tpp.length - 1], lp = px[px.length - 1];
        stack(h3, { d0: d0, d1: d1, width: cw, left: 52, right: 86, markers: m.tranches.length ? [{ d: m.tranches[0].entry_date }] : [], panels: [{ h: 95, yDomain: [lo3 - p3, hi3 + p3], series: [{ pts: px, color: C.ink3, w: 1.2, label: 'share price', fmt: fmtN, endLabel: lp ? 'price ' + fmtN(lp.v) : '', endDy: (lt && lp && lp.v > lt.v) ? -6 : 8 }, { pts: tpp, color: C.ink, w: 2, label: 'target price (mean)', fmt: fmtN, endLabel: lt ? 'target ' + fmtN(lt.v) : '', endDy: (lt && lp && lp.v > lt.v) ? 8 : -6 }] }] }); }
      var bp = ssPanels(m, d0, false, 10, 90).panels[1];
      if (lastMonthly) { var kn = document.createElement('div'); kn.className = 'key'; kn.textContent = 'The monthly consensus lines end at ' + fmtDY(lastMonthly) + ', the last month-end in the stored monthly files; today\'s value is written above each chart.'; host.appendChild(kn); }
      if (bp) { var bh = document.createElement('div'); bh.style.marginTop = '8px'; host.appendChild(bh); bp.title = 'Net Upgrade Breadth on the 100-day count, at month-ends (a reading below zero on sales estimates or target prices, AND Stock RS below 50, sells)'; stack(bh, { d0: d0, d1: d1, width: W, right: 30, markers: [], panels: [bp] }); }
    }
    return drawn;
  }

  /* ------------------------------------------------------------------ valuation over time, with the valuation page's colour bands */
  var ZONES = [{ c: '#5fbf6f', a: 0.55 }, { c: '#a8dba0', a: 0.55 }, { c: '#d9efc4', a: 0.60 }, { c: '#fbf1b8', a: 0.70 }, { c: '#f7cf9a', a: 0.65 }, { c: '#f2a4a4', a: 0.60 }];
  var LEVEL_COLOURS = ['#6fbf73', '#7fbf6f', '#c9c25a', '#e0a45c', '#e06f6f'];
  function valChart(host, m, f, years, W, Hh, compact) {
    var V = m.H.valuation; host.innerHTML = '';
    if (!V) { host.innerHTML = '<div class="mut">No valuation file for this stock.</div>'; return; }
    var n0 = V.months.length, start = Math.max(0, n0 - years * 12), win = V.months.slice(start), vals = V[f].slice(start), n = win.length;
    var bands = V.bands && V.bands[f];
    /* round 2 (Richard, image 9): no history means a sentence, not an empty chart */
    if (!vals.some(function (v) { return v != null; })) { var cur0 = (V.current || {})[f]; host.innerHTML = '<div class="nohist">No ' + (f === 'pe' ? 'price to earnings' : 'enterprise value to sales') + ' history is held for ' + esc(m.name) + ', so there is no chart.' + (cur0 != null ? ' Today\'s ' + (f === 'pe' ? 'price to earnings' : 'enterprise value to sales') + ', 24 months forward, is <b>' + cur0.toFixed(f === 'evs' ? 2 : 1) + 'x</b>.' : '') + '</div>'; return; }
    var padL = compact ? 8 : 12, padR = compact ? 40 : 52, padT = 10, padB = 22, pw = W - padL - padR, ph = Hh - padT - padB;
    var levels = bands ? [bands.p10, bands.p35, bands.p50, bands.p75, bands.p90] : [];
    /* round 2 (Richard, image 9): the scale fits the stock's usual range (its bands), not its outlier months; a month above the
       top of the scale is drawn at the edge with a marker and its true value */
    var sorted = vals.filter(function (v) { return v != null; }).sort(function (p, q) { return p - q; });
    var q95 = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))];
    var lo = sorted[0], hi = bands ? Math.max(bands.p90 * 1.2, Math.min(sorted[sorted.length - 1], bands.p90 * 1.6)) : Math.min(sorted[sorted.length - 1], q95 * 1.3);
    levels.concat(bands && bands.mean != null ? [bands.mean] : []).forEach(function (v) { lo = Math.min(lo, v); });
    var cur = (V.current || {})[f]; if (cur != null) { lo = Math.min(lo, cur); hi = Math.max(hi, Math.min(cur, hi * 1.5)); }
    var a = Math.max(0, lo - (hi - lo) * 0.10), b = hi + (hi - lo) * 0.06;
    var x = function (i) { return padL + (n <= 1 ? pw / 2 : i * pw / (n - 1)); }, y = function (v) { return padT + ph - (v - a) / (b - a) * ph; };
    var svg = el('svg', { width: W, height: Hh, viewBox: '0 0 ' + W + ' ' + Hh, style: 'display:block;max-width:100%;font-family:Segoe UI,system-ui,sans-serif' }, host);
    if (bands) {
      var edges = [a].concat(levels.slice().sort(function (p, q) { return p - q; }), [b]);
      for (var z = 0; z < 6; z++) el('rect', { x: padL, y: y(edges[z + 1]), width: pw, height: Math.max(0, y(edges[z]) - y(edges[z + 1])), fill: ZONES[z].c, 'fill-opacity': ZONES[z].a }, svg);
      levels.forEach(function (v, i) { el('line', { x1: padL, x2: padL + pw, y1: y(v), y2: y(v), stroke: LEVEL_COLOURS[i], 'stroke-width': 1.2 }, svg); });
      if (bands.mean != null) el('line', { x1: padL, x2: padL + pw, y1: y(bands.mean), y2: y(bands.mean), stroke: '#9a8a2e', 'stroke-width': 1.2, 'stroke-dasharray': '5 4' }, svg);
    }
    win.forEach(function (mm, i) { if (mm.slice(5) === '01') { el('line', { x1: x(i), x2: x(i), y1: padT, y2: padT + ph, stroke: 'rgba(0,0,0,0.08)' }, svg); if (!compact || (+mm.slice(0, 4)) % (years > 5 ? 2 : 1) === 0) txt(svg, x(i), padT + ph + 14, mm.slice(0, 4), { 'text-anchor': 'middle', 'font-size': 10, fill: C.ink3 }); } });
    var yc = function (v) { return y(Math.min(v, b)); };
    var dp = ''; vals.forEach(function (v, i) { if (v == null) return; dp += (dp && vals[i - 1] != null ? 'L' : 'M') + x(i).toFixed(1) + ',' + yc(v).toFixed(1); });
    el('path', { d: dp, fill: 'none', stroke: '#333', 'stroke-width': compact ? 2 : 2.6, 'stroke-linejoin': 'round' }, svg);
    var offI = -1; vals.forEach(function (v, i) { if (v != null && v > b && (offI < 0 || v > vals[offI])) offI = i; });
    if (offI >= 0) txt(svg, Math.max(padL + 4, Math.min(padL + pw - 120, x(offI) + 4)), padT + 11, '\u25B2 above the scale, up to ' + vals[offI].toFixed(0) + 'x', { 'font-size': 10, fill: C.ink2, halo: true });
    el('rect', { x: padL, y: padT, width: pw, height: ph, fill: 'none', stroke: '#e8e3d4' }, svg);
    // the tranches, by date (month i spans (i-1 .. i], the month-end sits at i, as the valuation page places a daily date)
    var dateX = function (iso) { var i = win.indexOf(iso.slice(0, 7)); if (i < 0) return null; var d = +iso.slice(8, 10), dim = new Date(+iso.slice(0, 4), +iso.slice(5, 7), 0).getDate(); return padL + ((i - 1) + d / dim) * pw / (n - 1); };
    /* PMSD-VAL-TRANCHES-2026-11-18 (Richard, 17-Nov-2026: "Why is only Tranche 1 visible in the valuation charts for Avanza. Seems an error. Fix"): a tranche bought after the
       last month-end the valuation file holds was dropped; it now sits at the right edge, saying so, in its tranche's colour */
    m.tranches.forEach(function (tr, k) { var xx = dateX(tr.entry_date), aft = false; if (xx == null && tr.entry_date.slice(0, 7) > win[win.length - 1]) { xx = padL + pw - 1 - k * 4; aft = true; } if (xx == null) return; el('line', { x1: xx, x2: xx, y1: padT, y2: padT + ph, stroke: trCol(tr.tranche_number), 'stroke-dasharray': '3 3', 'stroke-width': 1.2 }, svg); if (!compact) txt(svg, xx - 3, padT + ph - 6 - (k % 3) * 12, 'tranche ' + tr.tranche_number + (aft ? ' (bought ' + fmtD(tr.entry_date) + ', after the last month-end shown)' : ''), { fill: trCol(tr.tranche_number), 'font-size': 10, halo: true, 'text-anchor': 'end' }); });
    niceTicks(a, b, compact ? 3 : 5).forEach(function (v) { if (y(v) < padT + 4 || y(v) > padT + ph) return; el('line', { x1: padL + pw, x2: padL + pw + 3, y1: y(v), y2: y(v), stroke: C.ink3 }, svg); txt(svg, padL + pw + 5, y(v) + 4, (v >= 10 ? v.toFixed(0) : v >= 1 ? v.toFixed(1) : v.toFixed(2)) + 'x', { 'font-size': 10, fill: C.ink3 }); });
    // hover
    var tip = document.createElement('div'); tip.className = 'tip'; tip.style.display = 'none'; host.style.position = 'relative'; host.appendChild(tip);
    svg.addEventListener('mousemove', function (ev) { var r = svg.getBoundingClientRect(), px = (ev.clientX - r.left) * (W / r.width), i = Math.round((px - padL) / (pw / (n - 1))); if (i < 0 || i >= n) { tip.style.display = 'none'; return; } tip.innerHTML = '<b>' + MON[+win[i].slice(5, 7) - 1] + '-' + win[i].slice(0, 4) + '</b><div>' + (f === 'pe' ? 'price to earnings' : 'enterprise value to sales') + ', 24 months forward: ' + (vals[i] == null ? 'n/a' : vals[i].toFixed(f === 'evs' ? 2 : 1) + 'x') + '</div>'; tip.style.display = 'block'; tip.style.left = Math.max(0, Math.min(ev.clientX - r.left + 14, r.width - 200)) + 'px'; tip.style.top = (ev.clientY - r.top + 10) + 'px'; });
    svg.addEventListener('mouseleave', function () { tip.style.display = 'none'; });
  }
  function ordinal(n) { if (n == null) return 'n/a'; var s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
  function pctNow(V, f) { var g = V.grade_basis, cur = V.current[f]; if (f === 'pe' && g && g.pe != null && g.pct != null && cur && Math.abs(g.pe - cur) / cur <= 0.01) return g.pct; return V.pct_now[f]; }
  function valLine(m, f) {
    var V = m.H.valuation; if (!V) return '';
    if (!(V[f] || []).some(function (v) { return v != null; })) return '';
    var cur = V.current[f], pc = pctNow(V, f), ae = V.at_entry, ev = f === 'pe' ? ae.pe : ae.evs, ep = f === 'pe' ? ae.pe_pct : ae.evs_pct;
    var fx = function (v) { return v == null ? 'n/a' : (f === 'evs' || v < 10 ? v.toFixed(2) : v.toFixed(1)) + 'x'; };
    var s = 'Today it is <b>' + fx(cur) + '</b>' + (pc != null ? ', in the ' + ordinal(pc) + ' percentile of its own ten years.' : '; its percentile in its own ten years is not available.') + (ae && ae.month && ev != null ? ' When tranche 1 was bought (' + MON[+ae.month.slice(5, 7) - 1] + ' ' + ae.month.slice(0, 4) + ') it was <b>' + fx(ev) + '</b>' + (ep != null ? ', in the ' + ordinal(ep) + ' percentile.' : '.') : '');
    var g = V.grade_basis;
    if (f === 'pe' && g && g.pe != null && cur && Math.abs(g.pe - cur) / cur > 0.03) s += '<br><span class="mut">The valuation grade reads ' + fx(g.pe) + ', the ' + ordinal(g.pct) + ' percentile (today\'s price over the same earnings); this chart is FactSet\'s own month-end series, as on the valuation page.</span>';
    return s;
  }

  /* ------------------------------------------------------------------ Treatment C for peers: the picture, with the short table beside it */
  function peersPicture(host, m, ax, W, Hh, compact) {
    var P = m.H.peers, self = P.self;
    var xk = ax.x, yk = ax.y;
    var rows = [{ r: self, g: 'self' }].concat(P.cohort.map(function (r) { return { r: r, g: 'coh' }; }), P.sector.map(function (r) { return { r: r, g: 'sec' }; }));
    var seen = {}; rows = rows.filter(function (q) { if (seen[q.r.t]) return false; seen[q.r.t] = 1; return true; });
    var pts = rows.map(function (q) { var a = q.r.rs.now, b = q.r.rs[xk]; return { q: q, x: (a != null && b != null) ? a - b : null, y: q.r[yk] }; }).filter(function (p) { return p.x != null && p.y != null; });
    /* 28-Oct-2026 (Richard: "They chart lacks clear labels - fix this"): axis titles in words with their units, numbered ticks on both
       axes, all four quarters named, and a key under the chart */
    var L = compact ? 34 : 58, R = compact ? 16 : 18, T = compact ? 14 : 30, B = compact ? 22 : 52;
    var xs = pts.map(function (p) { return p.x; }), ys = pts.map(function (p) { return p.y; });
    var YC = 40, yin = ys.filter(function (v) { return Math.abs(v) <= YC; }), xlo = Math.min.apply(null, [-30].concat(xs)) - 6, xhi = Math.max.apply(null, [30].concat(xs)) + 6, ylo = Math.max(-YC, Math.min.apply(null, [-10].concat(yin)) - 2), yhi = Math.min(YC, Math.max.apply(null, [10].concat(yin)) + 2);
    pts.forEach(function (p) { p.off = p.y > yhi ? 'up' : p.y < ylo ? 'down' : null; p.yc = Math.max(ylo, Math.min(yhi, p.y)); });
    var sx = function (v) { return L + (v - xlo) / (xhi - xlo) * (W - L - R); }, sy = function (v) { return T + (1 - (v - ylo) / (yhi - ylo)) * (Hh - T - B); };
    host.innerHTML = '';
    var svg = el('svg', { width: W, height: Hh, viewBox: '0 0 ' + W + ' ' + Hh, style: 'display:block;max-width:100%;font-family:Segoe UI,system-ui,sans-serif' }, host);
    /* round 2 (Richard, image 10): the four quarters shaded, and each dot coloured by its quarter: green, strengthening with
       upgrades; red, weakening with downgrades; amber, mixed. Purple ring: this holding; blue ring: a holding of ours. */
    var x0c = Math.max(L, Math.min(W - R, sx(0))), y0c = Math.max(T, Math.min(Hh - B, sy(0)));
    el('rect', { x: x0c, y: T, width: W - R - x0c, height: y0c - T, fill: 'rgba(26,127,55,0.07)' }, svg);
    el('rect', { x: L, y: y0c, width: x0c - L, height: Hh - B - y0c, fill: 'rgba(207,34,46,0.07)' }, svg);
    el('rect', { x: L, y: T, width: x0c - L, height: y0c - T, fill: 'rgba(154,103,0,0.05)' }, svg);
    el('rect', { x: x0c, y: y0c, width: W - R - x0c, height: Hh - B - y0c, fill: 'rgba(154,103,0,0.05)' }, svg);
    var xl = { m1: '1 month', m3: '3 months', m6: '6 months' }[xk], fyp = ((m.H.ss2 || {}).fy ? ', FY' + m.H.ss2.fy : ''), yl = yk === 'eps3' ? 'EPS revisions, 3M' + fyp + ', %' : 'Revenue revisions, 3M' + fyp + ', %';
    if (!compact) {
      /* the grid: numbered ticks on both axes */
      niceTicks(xlo, xhi, 6).forEach(function (v) { if (v === 0) return; el('line', { x1: sx(v), x2: sx(v), y1: T, y2: Hh - B, stroke: 'rgba(0,0,0,0.05)' }, svg); txt(svg, sx(v), Hh - B + 14, intS(v), { 'text-anchor': 'middle', 'font-size': 10.5, fill: C.ink2 }); });
      niceTicks(ylo, yhi, 5).forEach(function (v) { if (v === 0) return; el('line', { x1: L, x2: W - R, y1: sy(v), y2: sy(v), stroke: 'rgba(0,0,0,0.05)' }, svg); txt(svg, L - 6, sy(v) + 4, pctI(v), { 'text-anchor': 'end', 'font-size': 10.5, fill: C.ink2 }); });
      txt(svg, sx(0), Hh - B + 14, '0', { 'text-anchor': 'middle', 'font-size': 10.5, fill: C.ink2, 'font-weight': 600 }); txt(svg, L - 6, sy(0) + 4, '0%', { 'text-anchor': 'end', 'font-size': 10.5, fill: C.ink2, 'font-weight': 600 });
      /* the axis titles, in words, with the units */
      txt(svg, L + (W - L - R) / 2, Hh - 12, 'Change in Stock RS over ' + xl + ' (points)  →  stronger', { 'text-anchor': 'middle', 'font-size': 12, fill: C.ink, 'font-weight': 600 });
      var yt = txt(svg, 0, 0, (yk === 'eps3' ? 'EPS' : 'Revenue') + ' consensus revision over 3 months' + fyp + ' (%)  →  upgrades', { 'text-anchor': 'middle', 'font-size': 12, fill: C.ink, 'font-weight': 600 }); yt.setAttribute('transform', 'translate(14,' + (T + (Hh - T - B) / 2) + ') rotate(-90)');
      /* the four quarters named */
      var q4 = function (x_, y_, s, c, anc) { txt(svg, x_, y_, s, { 'text-anchor': anc, 'font-size': 11, fill: c, 'font-weight': 650, halo: true }); };
      q4(W - R - 6, T + 14, 'Strengthening, with upgrades', C.industry, 'end'); q4(L + 6, Hh - B - 7, 'Weakening, with downgrades', C.red, 'start');
      q4(L + 6, T + 14, 'Weakening, with upgrades', C.amber, 'start'); q4(W - R - 6, Hh - B - 7, 'Strengthening, with downgrades', C.amber, 'end');
    }
    el('line', { x1: sx(0), x2: sx(0), y1: T, y2: Hh - B, stroke: C.ink3, 'stroke-dasharray': '4 3' }, svg); el('line', { x1: L, x2: W - R, y1: sy(0), y2: sy(0), stroke: C.ink3, 'stroke-dasharray': '4 3' }, svg);
    if (compact) { txt(svg, W - R, Hh - 4, 'change in Stock RS over ' + xl + ' →', { 'text-anchor': 'end', 'font-size': 9.5, fill: C.ink2 }); txt(svg, sx(0) + 6, T - 4, '↑ ' + yl, { 'font-size': 9.5, fill: C.ink2 }); }
    var rr = function (p) { return Math.max(compact ? 3 : 4, Math.min(compact ? 11 : 16, Math.sqrt((p.q.r.mc || 300) / 60) * (compact ? 0.7 : 1))); };
    var quad = function (p) { return p.x > 0 && p.y > 0 ? C.industry : p.x < 0 && p.y < 0 ? C.red : (p.x === 0 && p.y === 0) ? C.ink3 : C.amber; };
    var ring = function (p) { return p.q.g === 'self' ? C.entry : (p.q.r.held && p.q.r.t !== m.t) ? C.stock : null; };
    pts.sort(function (a, b) { return (a.q.g === 'self') - (b.q.g === 'self'); });
    pts.forEach(function (p) {
      var rg_ = ring(p);
      var c = el('circle', { cx: sx(p.x), cy: sy(p.yc), r: rr(p), fill: quad(p), 'fill-opacity': p.q.g === 'self' ? 0.85 : p.q.g === 'coh' ? 0.6 : 0.3, stroke: rg_ || C.surface, 'stroke-width': rg_ ? (p.q.g === 'self' ? 3 : 2.2) : 1 }, svg);
      var ti = el('title', {}, c); ti.textContent = p.q.r.name + ' (' + (p.q.g === 'self' ? 'this holding' : p.q.g === 'coh' ? 'cohort peer' : 'sector peer') + '): Stock RS ' + p.q.r.rs.now + ', change over ' + xl + ' ' + intS(p.x) + '; ' + yl.replace(', %', '') + ' ' + pctI(p.y);
      if (p.off) txt(svg, sx(p.x), sy(p.yc) + (p.off === 'up' ? rr(p) + 11 : -rr(p) - 4), (p.off === 'up' ? '▲ ' : '▼ ') + pctI(p.y), { 'text-anchor': 'middle', 'font-size': 9.5, fill: C.ink2 });
    });
    var labs = pts.filter(function (p) { return !compact || p.q.g === 'self' || p.q.r.held || Math.abs(p.x) > 15; }).map(function (p) { return { p: p, lx: sx(p.x) + rr(p) + 2, ly: sy(p.yc) + 4 }; }).sort(function (a, b) { return a.ly - b.ly; });
    for (var i = 1; i < labs.length; i++) { for (var j = 0; j < i; j++) { if (Math.abs(labs[i].lx - labs[j].lx) < 120 && Math.abs(labs[i].ly - labs[j].ly) < 12) labs[i].ly = labs[j].ly + 12; } }
    labs.forEach(function (o) { var right = o.lx > W - R - 90; txt(svg, right ? o.lx - 2 * rr(o.p) - 6 : o.lx, o.ly, o.p.q.r.name, { 'font-size': compact ? 9.5 : 11, fill: o.p.q.g === 'self' ? C.entry : C.ink, 'font-weight': o.p.q.g === 'self' ? 700 : 400, 'text-anchor': right ? 'end' : 'start', halo: true }); });
    return pts.length;
  }
  function peersKey() {
    var dot = function (c, op, ring, r) { return '<svg width="22" height="18"><circle cx="11" cy="9" r="' + (r || 6) + '" fill="' + c + '" fill-opacity="' + op + '" stroke="' + (ring || '#fff') + '" stroke-width="' + (ring ? 2.4 : 1) + '"/></svg>'; };
    return '<span>' + dot(C.industry, 0.6) + dot(C.amber, 0.6) + dot(C.red, 0.6) + ' dot colour: its quarter</span>' +
      '<span>' + dot(C.ink3, 0.6) + ' cohort peer (darker)</span><span>' + dot(C.ink3, 0.3) + ' sector peer (paler)</span>' +
      '<span>' + dot(C.ink3, 0.3, null, 4) + dot(C.ink3, 0.3, null, 8) + ' size: market value</span>' +
      '<span>' + dot(C.ink3, 0.6, C.entry) + ' this holding</span><span>' + dot(C.ink3, 0.6, C.stock) + ' another holding of ours</span>';
  }
  function peersTable(m) {
    /* 27-Oct-2026 (Richard, 27b and AQ4): "Remove the "pool" labels and make the columns the same width. Improve formatting. Remove
       the "sell side" momentum and technical momentum ratings columns. Add in Revenue revisions"; the ranked 3-month EPS revisions
       chart's content sits here as a column, headed with its named FY.
       28-Oct-2026 (Richard: "Format the table more elegantly; dont have text butting up against cell borders ... Ensure the cohort and
       sector peers are stacked in a logical order"): this holding first; then the cohort peers; then the sector peers not already in
       the cohort; each group strongest Stock RS first; coloured figures instead of filled cells, with room around every figure */
    var P = m.H.peers, fy = (m.H.ss2 || {}).fy ? ' FY' + m.H.ss2.fy : '';
    var d = function (r, k) { var a = r.rs.now, b = r.rs[k]; return (a == null || b == null) ? null : a - b; };
    var cc = function (v, big) { return v == null || v === 0 ? '' : (v > 0 ? 'pos' : 'neg') + (Math.abs(v) >= big ? ' lg' : ''); };
    var na = '<span class="mut">n/a</span>';
    /* 7-Nov-2026 (Richard: "Heatmap colour code the cells, elegantly, to communicate positive/negative", for this table in both views,
       D-PMS-V4-157): each figure's cell is tinted green above zero and red below, deeper as the figure grows, up to a fixed level per
       measure so a small figure never looks large because its column happens to be quiet (Stock RS change: 30 points; EPS revisions
       15%; revenue revisions 8%; Net Upgrade Breadth 60%; Stock RS itself is tinted around 50, the middle of its 0 to 99 scale, to 45
       points away). Zero and n/a stay white. Replaces the 28-Oct coloured figures on plain cells (the figures keep their colours). */
    var heat = function (v, cap) { if (v == null || v === 0 || !isFinite(v)) return ''; var t = Math.min(1, Math.abs(v) / cap), a = (0.05 + 0.27 * Math.pow(t, 0.8)).toFixed(3);
      return ' style="background:' + (v > 0 ? 'rgba(26,127,55,' : 'rgba(207,34,46,') + a + ');box-shadow:inset 0 0 0 1.5px #fff"'; };
    var dc = function (v) { return '<td class="num ' + cc(v, 10) + '"' + heat(v, 30) + '>' + (v == null ? na : intS(v)) + '</td>'; };
    var rv = function (v, cap) { return '<td class="num ' + cc(v, 5) + '"' + heat(v, cap) + '>' + (v == null ? na : pctI(v)) + '</td>'; };
    var nm = function (r) { return '<span class="pn">' + esc(r.name) + '</span>' + (r.held && r.t !== m.t ? '<span class="chip held" title="a holding of ours">held</span>' : ''); };
    var row = function (r, self) { return '<tr class="' + (self ? 'self' : '') + '"><td title="' + esc(r.name) + '">' + nm(r) + '</td><td class="num rs"' + (r.rs.now == null ? '' : heat(r.rs.now - 50, 45)) + '>' + (r.rs.now == null ? na : r.rs.now) + '</td>' + dc(d(r, 'm1')) + dc(d(r, 'm3')) + dc(d(r, 'm6')) + rv(r.eps3, 15) + rv(r.sales3, 8) + '<td class="num ' + cc(r.nubs, 0.25) + '"' + heat(r.nubs, 0.6) + '>' + (r.nubs == null ? na : pctS(r.nubs)) + '</td></tr>'; };
    var byRS = function (a) { return a.slice().sort(function (x, y) { return (y.rs.now == null ? -1 : y.rs.now) - (x.rs.now == null ? -1 : x.rs.now) || String(x.name).localeCompare(String(y.name)); }); };
    var inCoh = {}; P.cohort.forEach(function (r) { inCoh[r.t] = 1; });
    var sec = P.sector.filter(function (r) { return !inCoh[r.t] && r.t !== m.t; });
    var all = [P.self].concat(P.cohort, sec), rank = byRS(all).map(function (r) { return r.t; }).indexOf(P.self.t) + 1;
    var h = '<table class="tbl peers2"><colgroup><col class="c-co"><col span="7"></colgroup><thead><tr><th>Company</th><th class="num">Stock RS</th><th class="num">Stock RS change, 1M</th><th class="num">Stock RS change, 3M</th><th class="num">Stock RS change, 6M</th><th class="num">EPS revisions, 3M,' + fy + '</th><th class="num">Revenue revisions, 3M,' + fy + '</th><th class="num">Net Upgrade Breadth, sales, 100-day</th></tr></thead><tbody>';
    h += row(P.self, true);
    h += '<tr class="grp2"><td colspan="8"><b>Cohort peers</b> <span class="mut">' + P.cohort.length + ' of ' + P.cohort_total + ' (the largest by market value), strongest Stock RS first</span></td></tr>' + (P.cohort.length ? byRS(P.cohort).map(function (r) { return row(r); }).join('') : '<tr><td colspan="8" class="mut">No named cohort peers.</td></tr>');
    h += '<tr class="grp2"><td colspan="8"><b>Sector peers not in the cohort</b> <span class="mut">' + sec.length + ' (of the ' + P.sector.length + ' largest by market value of ' + P.sector_total + '), strongest Stock RS first</span></td></tr>' + (sec.length ? byRS(sec).map(function (r) { return row(r); }).join('') : '<tr><td colspan="8" class="mut">Every sector peer listed is also in the cohort.</td></tr>');
    return h + '</tbody></table><div class="pkey">' + esc(m.name) + ' ranks <b>' + rank + ' of ' + all.length + '</b> by Stock RS among the companies listed. <span class="mut">Shading: green above zero, red below, deeper when larger; Stock RS around 50.</span></div>';
  }

  /* ------------------------------------------------------------------ ratings, context, judgement, placeholders, Experiment */
  function renderRatings(el_, m) {
    /* 28-Nov-26 (SA - Eight Master Ratings, D-EMR-120): per_stock_context.py now gives the Master Ratings set, keyed res:lo, res:hi,
       res:bu, res:td and cf .. pm, each grade "C, 55/100, 68th percentile", exactly as the Master Dashboard shows them. */
    var R0 = m.H.ratings || {};
    if (R0['res:lo'] || R0['cf'] || R0['res:td']) {
      var ord2 = ['res:lo', 'res:hi', 'res:bu', 'res:td', 'cf', 'up', 'rk', 'fit', 'tsr', 'tm', 'ss', 'pm'], h2 = '<div class="ratings ms12">';
      ord2.forEach(function (k, i) { var r = R0[k]; if (!r) return; var g = String(r.grade || ''), L = /^[A-F]\b/.test(g) ? g.charAt(0) : '', rest = L ? g.replace(/^[A-F],?\s*/, '') : g;
        h2 += '<div class="rt ' + (i < 4 ? 'ms' : (i < 9 ? 'bu' : 'td')) + '" title="' + esc(r.name + ': ' + g + (r.history ? '. ' + r.history : '')) + '"><div class="rt-g" style="background:' + ratingColor(L) + '">' + esc(L || '\u2013') + '</div><div class="rt-n">' + esc(r.name) + '</div><div class="rt-d">' + esc(rest) + '</div></div>'; });
      el_.innerHTML = h2 + '</div><div class="mut" style="margin-top:4px">The Master Ratings, exactly as the Master Dashboard shows them: the Lower-Quartile Master Rating, the Upper-Quartile Master Rating (information only), the Bottom-up/Stock-driven Rating and the Top Down/Exogenously-driven Rating, then the eight ratings they rest on (five Bottom-up/Stock-driven from the Rater\'s scores of the memo; three Top Down/Exogenously-driven, set by script every night). Each shows its letter, its rating out of 100 and its percentile. Hover a rating for more.</div>';
      return;
    }
    var order = ['thesis_change_forces', 'foundations_robustness', 'setups_fit', 'case_riskiness', 'sellside_momentum', 'thematic_fit_momentum', 'technical_momentum', 'tsr_valuation'];
    var R = m.H.ratings || {}, h = '<div class="ratings">';
    order.forEach(function (k, i) { var r = R[k]; if (!r) return; h += '<div class="rt ' + (i < 4 ? 'bu' : 'td') + '" title="' + esc((r.owner || '') + (r.history ? '. ' + r.history : '')) + '"><div class="rt-g" style="background:' + ratingColor(r.grade) + '">' + esc(r.grade || '–') + '</div><div class="rt-n">' + esc(r.name) + '</div><div class="rt-d">' + (r.as_at ? 'as at ' + fmtDY(r.as_at) : '') + '</div></div>'; });
    el_.innerHTML = h + '</div><div class="mut" style="margin-top:4px">The first four ratings are Bottom-up/Stock-driven, set by the Investment Analyst in the memo. The last four are Top Down/Exogenously-driven and are computed weekly. On Case Riskiness, A means a simple, low-risk case. Hover a rating to see who owns it.</div>';
  }
  /* round 2 (Richard, image 11): full sentences, each readable on its own */
  function renderContext(el_, m) {
    var b = m.H.beta, nm = esc(m.name), memo = m.H.memo, h = '';
    var mv = function (x, n) {
      if (!x) return '';
      return '<p>Over the ' + n + ' sessions to ' + fmtD(x.to) + ', ' + nm + '\'s shares ' + (x.stock >= 0 ? 'rose ' : 'fell ') + Math.abs(x.stock).toFixed(1) + '%. ' +
        'The market explains ' + sgn(x.explained_by_beta) + '% of that move through ' + nm + '\'s beta of ' + b.beta + ' (against the Stoxx Europe 600), so ' + nm + '\'s own move was <b>' + sgn(x.stock_specific) + '%</b>. ' +
        'That own move is ' + x.times_usual + ' times the usual size of ' + nm + '\'s own moves over ' + n + ' sessions (' + x.usual_size + '%)' + (x.times_usual > 2 ? ', which makes it <b>unusual</b>.' : ', which is within its usual range.') + '</p>';
    };
    h += '<div class="ctxblock"><b>Its own move, after the market\'s part</b>' + (b ? mv(b.s5, 5) + mv(b.s20, 20) : '<p class="mut">No beta reading is held for ' + nm + '.</p>') + '</div>';
    if (memo) {
      var sents = (memo.verdict || '').split(/(?<=\.)\s+/), lead = sents.slice(0, 2).join(' ');
      h += '<div class="ctxblock"><b>The Investment Analyst\'s memo</b><p>The Investment Analyst\'s memo on ' + nm + ' is dated ' + (memo.memo_date ? fmtDY(memo.memo_date) : 'n/a') + ' and is at the ' + esc(memo.stage || 'unnamed') + ' stage. Its verdict begins: &ldquo;' + esc(lead) + '&rdquo;</p></div>';
    } else h += '<div class="ctxblock"><b>The Investment Analyst\'s memo</b><p class="mut">No memo is held for ' + nm + '.</p></div>';
    el_.innerHTML = h;
  }
  function mdInline(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>').replace(/&lt;u&gt;(.+?)&lt;\/u&gt;/g, '<u>$1</u>'); }
  function blockHtml(md, openSet) {
    var secs = [], cur = null;
    md.split('\n').forEach(function (l) {
      var hm = l.match(/^\*\*(.+?)\*\*\s*(.*)$/);
      if (hm && !/^\s*- /.test(l)) { cur = { title: hm[1].replace(/:$/, ''), body: hm[2] ? [hm[2]] : [] }; secs.push(cur); return; }
      if (!cur) { cur = { title: 'The holding this week', body: [] }; secs.push(cur); }
      cur.body.push(l);
    });
    var toHtml = function (body) { var h = '', depth = -1; body.forEach(function (l) { var mm = l.match(/^(\s*)- (.*)$/); if (mm) { var d = mm[1].length >= 2 ? 1 : 0; while (depth < d) { h += '<ul>'; depth++; } while (depth > d) { h += '</ul>'; depth--; } h += '<li>' + mdInline(mm[2]) + '</li>'; } else if (l.trim()) { while (depth >= 0) { h += '</ul>'; depth--; } h += '<p>' + mdInline(l) + '</p>'; } }); while (depth >= 0) { h += '</ul>'; depth--; } return h; };
    return secs.map(function (s) { var open = openSet.some(function (o) { return s.title.indexOf(o) === 0; }); return '<details ' + (open ? 'open' : '') + '><summary>' + mdInline(s.title) + '</summary>' + toHtml(s.body) + '</details>'; }).join('');
  }
  function renderJudgement(el_, m) {
    var J = m.H.judgement || [];
    if (!J.length) { el_.innerHTML = '<h2>10. The Assistant Portfolio Manager\'s judgement</h2><div class="mut">No block for this holding in the latest APM PMS Q&amp;A SOP note.</div>'; return; }
    var a = J[0], open = ['What it means for the position', 'My judgement', 'What would change my view'];
    var stale = a.date && m.asof && (D(m.asof) - D(a.date)) / 864e5 > 1;
    var h = '<h2><span><span class="jud-tag">10. The Assistant Portfolio Manager\'s judgement</span> <span class="mut">from the APM PMS Q&amp;A SOP\'s note of ' + fmtDY(a.date) + (stale ? '; this week\'s appears here as soon as Tuesday\'s note is written' : '') + '</span></span></h2>' + blockHtml(a.markdown, open);
    if (J[1]) h += '<details><summary>The previous week\'s judgement (note of ' + fmtDY(J[1].date) + ')</summary><div style="padding-left:14px">' + blockHtml(J[1].markdown, []) + '</div></details>';
    el_.innerHTML = h;
  }
  function renderPlaceholders(el_) {
    el_.innerHTML = '<div class="grid2"><div class="placeholder"><b>Version 2 (November): the company</b><br>Results and communications since entry on a timeline; the memo\'s key questions and what has answered them. Needs a results record per holding, kept from now. The next results date is in the header from 9-Oct.</div>' +
      '<div class="placeholder"><b>Version 2 (November): thematics and Portfolio Fitness for Fighting</b><br>The named gap the holding closes or widens; the thematics register entries that touch it. The target tilt letters on its industry, sector and geography are in the header from 9-Oct.</div></div>';
  }
  function renderExperiment(el_, m) {
    var ex = m.H.experiment;
    el_.innerHTML = '<h2>Appendix: the Experiment <span class="mut">which stocks its own moves have tracked over the last 3 and 6 months (rank correlation of the moves left after the market\'s and its country\'s part)</span></h2>' +
      (ex && ex.top && ex.top.length ? '<table class="tbl" style="max-width:820px"><tr><th>Company</th><th>Link</th><th class="num">3 months</th><th class="num">6 months</th><th>Strength</th></tr>' + ex.top.map(function (x) { return '<tr><td>' + esc(x.name) + (x.held ? '<span class="chip held" title="a holding of ours">held</span>' : '') + '</td><td>' + esc((x.links || []).join(', ')) + '</td><td class="num">' + (x.c63 == null ? 'n/a' : (+x.c63).toFixed(2)) + '</td><td class="num">' + (x.c126 == null ? 'n/a' : (+x.c126).toFixed(2)) + '</td><td>' + esc(x.strength) + '</td></tr>'; }).join('') + '</table>' : '<div class="mut">no Experiment reading</div>');
  }

  /* ------------------------------------------------------------------ the sliding overlay */
  function overlay(m, links) {
    var O = m.H.overlay, ov = document.getElementById('ov'), scrim = document.getElementById('scrim');
    var open = function (o) { ov.classList.toggle('open', o); scrim.classList.toggle('open', o); if (o) document.getElementById('ov-q').focus(); };
    document.getElementById('ovbtn').onclick = function () { open(!ov.classList.contains('open')); };
    document.getElementById('ov-close').onclick = function () { open(false); }; scrim.onclick = function () { open(false); };
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') open(false); if ((e.key === 'p' || e.key === 'P') && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) open(!ov.classList.contains('open')); });
    document.getElementById('ov-name').textContent = m.name;
    var cols = [['Industry: ' + m.ind, O.industry], ['Sector: ' + m.sec, O.sector], ['Cohort: ' + (m.H.cohort_name || 'no named cohort'), O.cohort], ['Geography: listed in ' + m.H.country, O.geography]];
    var href = function (r) { return (r.held || links.anyStock) ? links.holding(r.t) : links.stockView(r.t); };   /* 28-Oct-2026: every universe stock has a page */
    var render = function (q) { document.getElementById('ov-cols').innerHTML = cols.map(function (c) { var list = c[1] || []; return '<div class="ov-col"><h5>' + esc(c[0]) + ' <span class="mut">(' + list.length + ')</span></h5><div class="ov-list">' + list.filter(function (r) { return !q || (r.name + ' ' + r.t).toLowerCase().indexOf(q) >= 0; }).map(function (r) { return '<a class="' + (r.t === m.t ? 'self' : '') + '" href="' + esc(href(r)) + '"' + ((r.held || links.anyStock) ? '' : ' target="_blank" rel="noopener" title="opens the Master Dashboard\'s Per-stock Chart in a new tab"') + '><span>' + esc(r.name) + (r.held && r.t !== m.t ? ' <span class="h">held</span>' : '') + (r.pool ? ' <span class="pl" title="in the Pool of Stocks Eligible for Middle Innings Portfolio Selection">Pool</span>' : '') + '</span><span class="rs">' + (r.rs == null ? '' : r.rs) + '</span></a>'; }).join('') + '</div></div>'; }).join(''); };
    render(''); document.getElementById('ov-q').oninput = function (e) { render(e.target.value.toLowerCase()); };
    if (location.hash === '#overlay') open(true);
  }


  /* ------------------------------------------------------------------ version 2 (27-Oct-2026): the sell-side items, one column */
  var SNAMES = { eps: 'EPS', sales: 'Revenue (sales)', ebitda: 'EBITDA' };
  function cellIn(host, title) { var c = document.createElement('div'); c.className = 'sscell'; c.innerHTML = '<div class="sst">' + title + '</div>'; host.appendChild(c); var h = document.createElement('div'); c.appendChild(h); return h; }
  /* 28-Oct-2026 (Richard: "x-axis to only go back as far as the data, e.g. Volex only goes to Jun-25"): a chart starts at its
     first stored reading (less a small margin), never further back than its window */
  function firstDate(arrs) { var f = null; arrs.forEach(function (a) { (a || []).forEach(function (q) { if (q && q.d && (q.v != null || q.n != null || q.buys != null) && (f == null || q.d < f)) f = q.d; }); }); return f; }
  function dataStart(arrs, asof, maxDays) { var f = firstDate(arrs), floor = addDays(asof, -maxDays); return (!f || f <= floor) ? floor : addDays(f, -12); }
  function monYY(s) { var d = D(s); return MON[d.getUTCMonth()] + '-' + String(d.getUTCFullYear()).slice(2); }
  /* item 3: the snake charts, the live dashboard's consensus chart per named FY (round 2), one measure under the next.
     28-Oct-2026 (Richard: "What is the dotted line ... why do FY 27 and FY 28 lines stop in Aug-26? ... Fix that at structural
     level"): one solid line per FY, on FactSet's 100-day basis: the stored month-ends, the month-ends since then from the daily
     store, and a last point (a dot) for the latest day; each line's last value and its date written at its end */
  /* 29-Oct-2026 (Richard, 08:56, item 4 (Consensus by named FY) and item 5 (Analyst ratings, and average PT against SP): "make the y-axis 3x
     as high for each chart, and they need more horizontal lines"; "include % changes over L1M, L3M, L6M in elegant aesthetic form";
     "Visually call out in colours somehow whether the trends are positive or negative, e.g. if they are falling then the line and the BG
     is red, and vice versa for white (neutral) or green (positive) trends"; "I am not clear what the dotted purple line is; make more
     clear"): each line is drawn month by month in the colour of that month's move (red falling, grey flat, green rising), the FYs told
     apart by line style (FY+1 solid, FY+2 dashed, FY+3 dotted) and named at their ends; the chart's background takes the colour of its
     3-month trend; the 1, 3 and 6-month changes of each line sit above its chart; the purple line is labelled as tranche 1's purchase. */
  var TRC = { up: '#1a7f37', dn: '#cf222e', flat: '#6e7781' }, TRBG = { up: 'rgba(26,127,55,0.07)', dn: 'rgba(207,34,46,0.07)', flat: null };
  var FYDASH = ['', '7 4', '2 3'], FYW = [2.8, 2.3, 2.3];
  function chgOver(pts, days) { if (!pts || pts.length < 2) return null; var L = pts[pts.length - 1], t = addDays(L.d, -days), b = null; for (var i = 0; i < pts.length; i++) { if (pts[i].d <= t) b = pts[i]; else break; } if (!b || !b.v) return null; return (L.v - b.v) / Math.abs(b.v); }   /* PMSD-NEG-2026-11-26: the change against the size of the old value, so a loss narrowing reads as an upgrade */
  function chgPts(pts, days) { if (!pts || pts.length < 2) return null; var L = pts[pts.length - 1], t = addDays(L.d, -days), b = null; for (var i = 0; i < pts.length; i++) { if (pts[i].d <= t) b = pts[i]; else break; } return b ? L.v - b.v : null; }
  function trKind(c, band) { return c == null ? 'flat' : c <= -band ? 'dn' : c >= band ? 'up' : 'flat'; }
  function segSeries(pts, yi, label, fmt, band) {
    var out = [];
    /* each piece takes the colour of the line's change over the month to its end (a month-end against the month-end before; a daily point against the point a month earlier) */
    for (var i = 1; i < pts.length; i++) { var a = pts[i - 1], b = pts[i], t = addDays(b.d, -28), r = null; for (var j = 0; j < i; j++) { if (pts[j].d <= t) r = pts[j]; else break; } r = r || a; var c = r.v ? (b.v - r.v) / Math.abs(r.v) : null; out.push({ pts: [a, b], color: TRC[trKind(c, band)], w: FYW[yi] || 2.3, dash: FYDASH[yi] || '' }); }
    if (pts.length === 1) out.push({ pts: pts, color: TRC.flat, w: FYW[yi] || 2.3, dotAt: function () { return true; }, dotR: 3.6 });
    return out;
  }
  function chip(lab, c, fmtc, band) { var k = trKind(c, band || 0.005); return '<span class="cg ' + k + '">' + lab + ' ' + (c == null ? 'n/a' : fmtc ? fmtc(c) : pctS1(c)) + '</span>'; }
  function pctS1(c) { var v = Math.round(c * 1000) / 10; return v > 0 ? '+' + v.toFixed(1) + '%' : v < 0 ? '(' + Math.abs(v).toFixed(1) + '%)' : '0.0%'; }
  function swatch(yi, col) { return '<svg width="26" height="10"><line x1="1" x2="25" y1="5" y2="5" stroke="' + (col || '#57606a') + '" stroke-width="' + (FYW[yi] || 2.3) + '" stroke-dasharray="' + (FYDASH[yi] || '') + '"/></svg>'; }
  /* PMSD-EVERY-TRANCHE-2026-11-18 (Richard, 18-Nov-2026, Message 118, agreeing to mark every tranche on the Full page view's items 4 to 6, as the
     One screen view does): one dashed line per purchase and add, each in its tranche's colour, labelled with its date */
  function trMarker(m) { if (!m.tranches.length) return []; return m.tranches.slice().sort(function (a, b) { return a.entry_date < b.entry_date ? -1 : a.entry_date > b.entry_date ? 1 : a.tranche_number - b.tranche_number; }).map(function (t) { return { d: t.entry_date, label: 'tranche ' + t.tranche_number + ', ' + fmtD(t.entry_date), color: trCol(t.tranche_number) }; }); }
  function snakeRender(host, m, W) {
    /* FY3-B (29-Oct-2026, Richard: "Q1 = B. Concur" and "Q2 = B. Yes, always; this should always be the case for anything related to the SS
       estimates"): the lines are the company's FY+1, FY+2 and FY+3 (its first, second and third unreported years), named as the company
       names them (Yr.names; FactSet's label + 1 for a year ending January to May), in its reporting currency (Yr.currency), so exchange-rate
       moves never show as revisions. The analysts with an estimate on each line's last reading go in the grey subtitle. */
    host.innerHTML = '';
    var SS = m.H.ss || {}, Yr = SS.years, d1 = m.asof, labs = (Yr && Yr.labels) || [];
    var names = (Yr && Yr.names && Yr.names.length === labs.length) ? Yr.names : labs.map(function (y) { return 'FY' + y; });
    var ccy = Yr && Yr.currency, fyeM = Yr && Yr.fye_month;
    var basisTxt = [ccy ? ccy + ', the company\'s reporting currency' : '', fyeM && fyeM !== 12 ? 'years to ' + MONTHS_LONG[fyeM - 1] : ''].filter(Boolean).join('; ');
    var all = []; ['eps', 'sales', 'ebitda'].forEach(function (k) { labs.forEach(function (y) { all.push(((Yr || {})[k] || {})[y]); }); });
    var d0 = dataStart(all, m.asof, 730), f0 = firstDate(all) || d0, fromTxt = monYY(f0 > d0 ? f0 : d0);
    ['eps', 'sales', 'ebitda'].forEach(function (k) {
      var X = Yr && Yr[k], ser = [], vals = [], nCnt = [], stale = [];
      labs.forEach(function (y, yi) { var pts = dayMerge((X || {})[y], ((SS.years_daily || {})[k] || {})[y]).filter(function (q) { return q.v != null && q.d >= d0; }); if (!pts.length) return;
        if (pts[pts.length - 1].src === 'daily') pts[pts.length - 1].src = 'latest';   /* D-PMS-V4-157: the line's end dot */ pts.forEach(function (q) { vals.push(q.v); }); var last = pts[pts.length - 1];
        var nn = (((Yr || {}).n || {})[k] || {})[y]; if (nn && nn.n != null) { if (nn.d === last.d) nCnt.push(names[yi] + ' ' + nn.n); else if (nn.n === 0 && nn.d > last.d) stale.push(names[yi]); }
        var c1 = chgOver(pts, 30), c3 = chgOver(pts, 91), c6 = chgOver(pts, 182), lk = trKind(c3, 0.01);
        /* 29-Oct-2026 16:19 (D-PMS-V4-119; Richard 16:03: the colour coding "not clear"): one colour per year for the whole line, from
           that year's change over 3 months (green rising more than 1%, red falling more than 1%, grey between); the year is told by
           the line style (solid, dashed, dotted). Replaces the month-by-month colouring, which made one line change colour along its length. */
        ser.push({ pts: pts, color: TRC[lk], w: FYW[yi] || 2.3, dash: FYDASH[yi] || '', label: names[yi] + ' consensus', fmt: fmtN, dotAt: function (q) { return q.src === 'latest'; }, dotR: 3.6, endLabel: names[yi] + ': ' + fmtN(last.v) + ' (' + fmtD(last.d) + ')', yi: yi, c1: c1, c3: c3, c6: c6, mvals: true }); });
      var missing = names.filter(function (nm) { return !ser.some(function (sr) { return sr.label === nm + ' consensus'; }); });
      var mains = ser.filter(function (sr) { return sr.label; }), chips = mains.map(function (sr) { return '<span class="chipline">' + swatch(sr.yi, TRC[trKind(sr.c3, 0.01)]) + '<b>' + esc(sr.label.replace(' consensus', '')) + '</b>' + chip('1M', sr.c1) + chip('3M', sr.c3, null, 0.01) + chip('6M', sr.c6) + '</span>'; }).join('');
      /* the background: FY+2's 3-month trend (the year the investment case rests on; FY+1 fills in only while FY+2 is missing). It was the
         average of FY+1 and FY+2, which let a near-reported FY+1 jump tint Carlsberg's chart "rising" while FY+2 and FY+3 were being cut. */
      var bgS = mains.filter(function (sr) { return sr.yi === 1; })[0] || mains[0], c3m = bgS ? bgS.c3 : null, ck = trKind(c3m, 0.01), bgName = bgS ? bgS.label.replace(' consensus', '') : '';
      var sub = ['from ' + fromTxt, basisTxt, nCnt.length ? 'analysts with an estimate: ' + nCnt.join(', ') : '', stale.length ? 'no analyst now has an ' + fyList(stale, 'or') + ' estimate, so ' + (stale.length > 1 ? 'those lines end' : 'that line ends') + ' at the last month with one' : '', ser.length && missing.length ? 'FactSet holds no ' + fyList(missing, 'or') + ' consensus' : ''].filter(Boolean).join('; ');
      var h2 = cellIn(host, SNAMES[k] + ' consensus, ' + (names.length ? fyList(names) : 'the next three financial years') + ' <span class="mut">(' + sub + ')</span>' + (mains.length ? '<div class="chips">' + chips + '<span class="cgk">background: ' + esc(bgName) + ', 3 months: <b class="cg ' + ck + '">' + (ck === 'up' ? 'rising' : ck === 'dn' ? 'falling' : 'flat (within 1%)') + '</b></span></div>' : ''));
      if (!ser.length) { h2.innerHTML = '<div class="nohist">FactSet holds no ' + SNAMES[k] + ' consensus for ' + (names.length ? fyList(names, 'or') : 'the next three financial years') + ' for ' + esc(m.name) + '.</div>'; return; }
      var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals), pd = (hi - lo) * 0.12 || Math.abs(hi) * 0.05 || 1;
      stack(h2, { d0: d0, d1: addDays(d1, 8), monthEnd: true, axis: 'my', width: W, left: 64, right: 160, markers: trMarker(m), panels: [{ h: 360, labelEdge: true, series: ser, yDomain: [lo - pd, hi + pd], yTicks: niceTicks(lo - pd, hi + pd, 9).filter(function (v) { return v >= lo - pd && v <= hi + pd; }), bg: TRBG[ck] }] });
    });
  }
  /* item 4: the % of Buys, Other and Sells (Richard, Q5 = A: Buys = Buy + Overweight, Sells = Sell + Underweight, Other = Hold),
     above the live dashboard's target price against share price chart */
  function ratingsRender(host, m, W, rows) {
    host.innerHTML = '';
    var S2 = m.H.ss2 || {}, d1 = m.asof, sc = S2.tp_scale || 1, tp0 = ((m.H.ss.metrics || {}).tp || {});
    var d0 = dataStart([S2.ratings, tp0.monthly, tp0.daily, tp0.daily_unjoined], m.asof, 730);
    var rd0 = ((S2.daily || {}).ratings || [])[0];   /* D-PMS-V4-157: the month-ends, then every weekday stored */
    var rp = dayMerge(S2.ratings, (S2.daily || {}).ratings).filter(function (q) { return q.d >= d0; }).map(function (q) { var n = q.buys + q.other + q.sells; return n ? { d: q.d, b: Math.round(q.buys / n * 100), o: Math.round(q.other / n * 100), s: Math.round(q.sells / n * 100), n: n } : null; }).filter(Boolean);
    rp.forEach(function (q) { var t = q.b + q.o + q.s; if (t !== 100) q.o += 100 - t; });
    var tp = ((m.H.ss.metrics || {}).tp || {}), tpp = (tp.monthly || []).concat(tp.daily || [], tp.daily_unjoined || []).filter(function (q) { return q.v != null && q.d >= d0; }).sort(function (a, b) { return a.d < b.d ? -1 : 1; }).map(function (q) { return { d: q.d, v: q.v * sc }; });
    var seen = {}; tpp = tpp.filter(function (q) { if (seen[q.d]) return false; seen[q.d] = 1; return true; });
    var px = (rows && rows.length ? rows.map(function (r) { return { d: r.date || r.d, v: r.close != null ? r.close : r.c }; }) : m.daily.map(function (q) { return { d: q.d, v: q.c }; })).filter(function (q) { return q.v != null && q.d >= d0 && q.d <= d1; });
    var panels = [];
    var bp = rp.map(function (q) { return { d: q.d, v: q.b }; }), b1 = chgPts(bp, 30), b3 = chgPts(bp, 91), b6 = chgPts(bp, 182), pt1 = chgOver(tpp, 30), pt3 = chgOver(tpp, 91), pt6 = chgOver(tpp, 182), sp1 = chgOver(px, 30), sp3 = chgOver(px, 91), sp6 = chgOver(px, 182);
    var pts_ = function (c) { var v = Math.round(c); return v > 0 ? '+' + v + ' pts' : v < 0 ? '(' + Math.abs(v) + ' pts)' : '0 pts'; };
    var ck = function (c, band) { return c == null ? 'flat' : c <= -band ? 'dn' : c >= band ? 'up' : 'flat'; };
    var bk = ck(b3, 3), pk = trKind(pt3, 0.01);
    var chipsR = '<div class="chips">' + (rp.length ? '<span class="chipline"><b>% Buys</b>' + [['1M', b1], ['3M', b3], ['6M', b6]].map(function (a) { return '<span class="cg ' + ck(a[1], 1) + '">' + a[0] + ' ' + (a[1] == null ? 'n/a' : pts_(a[1])) + '</span>'; }).join('') + '</span>' : '') +
      (tpp.length ? '<span class="chipline">' + swatch(0, TRC[pk]) + '<b>average PT</b>' + chip('1M', pt1) + chip('3M', pt3, null, 0.01) + chip('6M', pt6) + '</span>' : '') +
      (px.length ? '<span class="chipline"><svg width="26" height="10"><line x1="1" x2="25" y1="5" y2="5" stroke="#8b949e" stroke-width="1.4"/></svg><b>SP</b>' + chip('1M', sp1) + chip('3M', sp3) + chip('6M', sp6) + '</span>' : '') + '</div>';
    if (rp.length) panels.push({ title: 'Analyst ratings, % of analysts (' + (rd0 ? 'month-ends, then every weekday from ' + fmtD(rd0.d) : 'month-ends, then the latest day') + '); 3-month trend in % Buys: ' + (bk === 'up' ? 'rising' : bk === 'dn' ? 'falling' : 'flat (within 3 points)'), h: 240, labelEdge: true, yDomain: [0, 100], yTicks: [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100], yFmt: function (v) { return v + '%'; },
      series: [{ kind: 'stacked', gap: 45, pts: rp, label: 'ratings', unit: '%', endLabels: true, endFmt: function (v) { return v + '%'; },
        layers: [{ k: 'b', label: 'Buys', color: 'rgba(26,127,55,0.42)', ink: '#1a7f37', tip: '#7ee2a8' }, { k: 'o', label: 'Other', color: 'rgba(139,148,158,0.30)', ink: '#57606a', tip: '#d0d7de' }, { k: 's', label: 'Sells', color: 'rgba(207,34,46,0.42)', ink: '#cf222e', tip: '#ffaba8' }] }] });
    if (tpp.length || px.length) { var vv = tpp.concat(px).map(function (q) { return q.v; }), lo3 = Math.min.apply(null, vv), hi3 = Math.max.apply(null, vv), p3 = (hi3 - lo3) * 0.1 || 1, lt = tpp[tpp.length - 1], lp = px[px.length - 1];
      var ptSer = [{ pts: px, color: C.ink3, w: 1.2, label: 'SP', fmt: fmtN, endLabel: lp ? 'SP ' + fmtN(lp.v) : '', endDy: (lt && lp && lp.v > lt.v) ? -6 : 8 }].concat([{ pts: tpp, color: TRC[pk], w: FYW[0], label: 'average PT', fmt: fmtN, endLabel: lt ? 'PT ' + fmtN(lt.v) : '', endDy: (lt && lp && lp.v > lt.v) ? 8 : -6, mvals: true }]);
      panels.push({ title: 'Average PT against SP' + (sc !== 1 ? ' (PT converted from pounds to pence)' : '') + '; 3-month trend in the average PT: ' + (pk === 'up' ? 'rising' : pk === 'dn' ? 'falling' : 'flat (within 1%)'), h: 360, labelEdge: true, yDomain: [lo3 - p3, hi3 + p3], yTicks: niceTicks(lo3 - p3, hi3 + p3, 9).filter(function (v) { return v >= lo3 - p3 && v <= hi3 + p3; }), bg: TRBG[pk],
        series: ptSer }); }
    if (!panels.length) { host.innerHTML = '<div class="nohist">No ratings or PT history is stored for ' + esc(m.name) + '.</div>'; return; }
    var ch = document.createElement('div'); ch.innerHTML = chipsR; host.appendChild(ch);
    stack(host, { d0: d0, d1: addDays(d1, 8), monthEnd: true, axis: 'my', width: W, left: 64, right: 150, markers: trMarker(m), panels: panels });
  }
  /* item 5: Net Upgrade Breadth, next FY, last twelve months (Richard, D-PMS-V4-34, AQ5, AQ6): stacked counts (green raising,
     red cutting, grey no change) with the number in each band, behind the NUB line */
  var NUBK = [['eps', 'EPS'], ['sales', 'Revenue (sales)'], ['ebitda', 'EBITDA'], ['tp', 'PT'], ['buys', 'Buys']];
  /* 28-Oct-2026 (Richard): "Change "NUB" to "breadth" where required ... Use net upgrade breadth where size allows"; "the "zero
     line" clearly drawn on all of them. Do it in black. Change colour of the "NUB" line to dark blue. Put the % above each reading";
     "Colour code the numbers ... raising/no change/cutting" */
  var BLINE = '#0a3d91';
  function nubRender(host, m, W) {
    host.innerHTML = '';
    var S2 = m.H.ss2 || {}, NC = S2.nubc || {}, d1 = m.asof, d0 = dataStart(NUBK.map(function (kk) { return NC[kk[0]]; }), m.asof, 365);
    var GR = { k: 'up', label: 'raising', color: 'rgba(26,127,55,0.38)', ink: '#116329', num: '#0f6b2c', tip: '#7ee2a8' }, NC_ = { k: 'nc', label: 'no change', color: 'rgba(139,148,158,0.28)', ink: '#424a53', num: '#57606a', tip: '#d0d7de' }, RD = { k: 'dn', label: 'cutting', color: 'rgba(207,34,46,0.38)', ink: '#a40e26', num: '#c4101f', tip: '#ffaba8' };
    NUBK.forEach(function (kk) {
      /* a month with no analyst counted has no breadth: it is left as a gap, never drawn as zero */
      /* D-PMS-V4-157: the stored month-ends, then every weekday stored (ss2.daily; the ratings for Buys) */
      var k = kk[0], D2_ = S2.daily || {}, arr = dayMerge(NC[k], k === 'buys' ? D2_.ratings : D2_[k]).filter(function (q) { return q.d >= d0 && q.d <= d1 && (k === 'buys' ? (q.buys + q.other + q.sells) > 0 : q.n > 0); });
      var buys = k === 'buys';
      var pts = arr.map(function (q) { if (buys) { var n = q.buys + q.other + q.sells; return { d: q.d, up: q.buys, nc: q.other, dn: q.sells, n: n, v: n ? q.buys / n : null, fy: null, src: q.src || 'monthly', lab: q.lab }; } return { d: q.d, up: q.up, dn: q.dn, nc: Math.max(0, q.n - q.up - q.dn), n: q.n, v: q.n ? (q.up - q.dn) / q.n : null, fy: q.fy, src: q.src, lab: q.lab }; });
      var last = pts[pts.length - 1];
      var fys = pts.map(function (q) { return q.fy; }).filter(Boolean), fyNow = fys.length ? fys[fys.length - 1] : null;
      var head = kk[1] + (buys ? ': Buys, Other and Sells (counts) with % Buys' : ': Net Upgrade Breadth' + (fyNow ? ', FY' + fyNow : '') + ', 100-day count');
      var latest = !last ? '' : buys ? fmtD(last.d) + ': ' + last.up + ' of ' + last.n + ' Buys (' + Math.round(last.v * 100) + '%)' : fmtD(last.d) + ': ' + last.up + ' of ' + last.n + ' raising, ' + last.dn + ' cutting, ' + last.nc + ' no change; Net Upgrade Breadth ' + pctS(last.v);
      /* PMSD-2026-11-18 (Richard, 17-Nov-2026: "Using Avanza as example, remove \"· 13-Nov: 6 of 19 raising, 8 cutting, 5 no change; Net Upgrade Breadth -11%\" from Section 6 and
         equivalents, because its communicated in the diagrams - remove the duplication"): the title only; the counts and the breadth are written on the chart */
      var h2 = cellIn(host, head); void latest;
      if (!pts.length) { h2.innerHTML = '<div class="nohist">No stored ' + kk[1] + ' counts for ' + esc(m.name) + ' in the last twelve months.</div>'; return; }
      var mx = Math.max.apply(null, pts.map(function (q) { return q.n; }).concat([1]));
      var markers = [];
      for (var i = 1; i < pts.length; i++) if (pts[i].fy && pts[i - 1].fy && pts[i].fy !== pts[i - 1].fy) markers.push({ d: pts[i].d, label: 'FY' + pts[i].fy + ' from here', color: C.ink3 });
      var layers = buys ? [{ k: 'up', label: 'Buys', color: GR.color, ink: GR.ink, tip: GR.tip }, { k: 'nc', label: 'Other', color: NC_.color, ink: NC_.ink, tip: NC_.tip }, { k: 'dn', label: 'Sells', color: RD.color, ink: RD.ink, tip: RD.tip }] : [GR, NC_, RD];
      var lf = function (v) { return buys ? Math.round(v * 100) + '%' : pctS(v); };
      var line = { pts: pts.map(function (q) { return { d: q.d, v: q.v, lab: q.lab }; }), color: BLINE, w: 2, axis: 'right', gap: 45, label: buys ? '% Buys' : 'Net Upgrade Breadth', fmt: lf, dotAt: function (q) { return q.lab !== false; }, dotR: 2.6, ptLabel: function (q) { return q.lab === false ? '' : lf(q.v); } };
      var zero = { kind: 'hline', axis: 'right', v: 0, color: '#000000', w: 1.4 };
      stack(h2, { d0: d0, d1: addDays(d1, 12), monthEnd: true, axis: 'my', width: W, left: 56, right: 56, markers: markers, panels: [{ h: 280, yDomain: [0, mx * 1.08], yTicks: niceTicks(0, mx, 3).filter(function (v) { return v === Math.round(v); }), yFmt: function (v) { return String(v); },
        yDomain2: buys ? [0, 1.14] : [-1.08, 1.2], yTicks2: buys ? [0, 0.5, 1] : [-1, 0, 1], yFmt2: function (v) { return buys ? Math.round(v * 100) + '%' : pctS(v); },
        series: [{ kind: 'stacked', gap: 45, numbers: true, pts: pts, label: buys ? 'ratings' : 'analysts', layers: layers }, zero, line] }] });
    });
  }

  /* ------------------------------------------------------------------ item 10 (28-Oct-2026, Richard: "a 1-4 sentence insight for the
     stock versus each of the agreed sell criteria, aimed at helping me understand the trend + context + risks"; his answer "Q1 = A":
     the Assistant Portfolio Manager writes it at each APM PMS Q&A SOP run). Read from the note; the page only shows it, dated. */
  /* 29-Oct-2026 (Richard, 08:33, his "Q4": "Split the sentences into separate bullet points. Signpost each bullet point ... Colour code the
     bullets or items with conditionally formatting, with items getting closer to being triggered in red vs. grey/black or green (opposite).
     Do not label them "criterion X" as I don't know or care about their number; just describe the sell test correctly"): each sell test is
     one item, named by what it tests, with signposted bullets under it. Its colour is the page's own, from item 10's (Distance from SLs)
     readings: red when the test is met or within reach today, or has moved towards being met since the trend arrow's month-end; green when
     it is clear and has moved away; grey when it is clear with little change. The note tags each item with the test it covers ({C1} to
     {C6}, {MA}); an older note without tags is shown as before, uncoloured. Item 12 (the rules for adding capital) is tagged by the writer
     ({green}: allows an add or the setup is present; {red}: blocks an add; {grey}: neutral, open or not applicable). */
  var TESTROWS = { C1: ['C1'], C2: ['C2'], C3: ['C3s', 'C34'], C4: ['C4b', 'C34'], C5: ['C5'], C6: ['C6'] };
  function testColour(m, id) {
    if (/^(red|green|grey)$/.test(id || '')) return id;
    if (id === 'MA' && !m.betLines) return 'grey';   /* 2-Nov-2026: MA SLs are retired for a Core Investment; an older note's {MA} tag reads grey */
    if (m.probing && /^C[1-6]$/.test(id || '')) return 'grey';   /* 29-Oct-2026 re-check (D-PMS-V4-118): a Speculative Bet's Sell Criteria are information only (all seven of Alfen's items showed red) */
    var rs = id === 'MA' ? m.rows.filter(function (r) { return /^MA/.test(r.id); }) : (TESTROWS[id] || []).map(function (k) { return m.rows.filter(function (r) { return r.id === k; })[0]; }).filter(Boolean);
    if (!rs.length) return null;
    var red = false, green = true;
    rs.forEach(function (r) { var st = r.todayState || r.state, tr = trendOf(r); if (st === 'fires' || st === 'near' || (tr && tr.kind === 'towards')) red = true; if (!(tr && tr.kind === 'away')) green = false; });
    return red ? 'red' : green ? 'green' : 'grey';
  }
  var COLWORD = { red: 'sell signal, close to one, or moving towards one', green: 'no sell signal, and moving away', grey: 'no sell signal, little change' };
  /* PMSD-SL-LINKS-2026-11-18: each item of section 11 links up to the section that shows its test in depth, and to its chart in section 10 */
  var INSUP = { C1: ['#s2rs', '3. RS'], C2: ['#relma', '1. SP and MAs: the relative 200D MA'], C3: ['#s2rs', '3. RS'], C4: ['#s5', '6. Net Upgrade Breadth'], C5: ['#s2', '2. Volume: relative price against its 52W high'], C6: ['#s1', '1. SP and MAs'], L200: ['#s1', '1. SP and MAs'], MA: ['#s1', '1. SP and MAs'] };
  function insItems(host, items, m, key) {
    host.innerHTML = (key ? '<div class="inskey">' + key + '</div>' : '') + items.map(function (it) {
      var col = testColour(m, it.id), bl = it.bullets && it.bullets.length ? '<ul class="insb">' + it.bullets.map(function (b) { return '<li>' + (b.sign ? '<b>' + esc(b.sign) + ':</b> ' : '') + mdInline(b.text) + '</li>'; }).join('') + '</ul>' : '<div class="say">' + mdInline(it.text || '') + '</div>';
      return '<div class="ins ins2' + (col ? ' ic-' + col : '') + '"><div class="crit">' + (col ? '<i class="icd"></i>' : '') + esc(it.criterion) + (it.sub ? '<span class="mut">' + esc(it.sub) + '</span>' : '') + (col && it.id && !/^(red|green|grey)$/.test(it.id) ? '<span class="icw">' + (it.id === 'MA' && !m.probing ? 'MA SLs are retired for a Core Investment' : m.probing && /^C[1-6]$/.test(it.id) ? 'information only for a Speculative Bet' : COLWORD[col]) + '</span>' : '') + (INSUP[it.id] ? '<span class="uplinks"><a class="uplink" href="' + INSUP[it.id][0] + '">&uarr; see ' + esc(INSUP[it.id][1]) + '</a><a class="uplink" href="#s8">&uarr; see 10. Distance from SLs</a></span>' : '') + '</div><div>' + bl + '</div></div>';
    }).join('');
  }
  /* 29-Oct-2026 19:xx (D-PMS-V4-122): the note's date is the day it was WRITTEN, which is not always an APM PMS Q&A SOP run (the
     concise items of 29-Oct were a rewrite in the Systems Architect window, while that day's run delivered separately); say only "written on". */
  function insightsRender(host, say, m) {
    var I = m.H.insights;
    if (m.notHeld) { say.textContent = ''; host.innerHTML = '<div class="nohist">Item 11 is written for holdings, at each APM PMS Q&amp;A SOP run; ' + esc(m.name) + ' is not held.</div>'; return; }
    if (!I || !I.items || !I.items.length) { say.textContent = ''; host.innerHTML = '<div class="nohist">Written by the Assistant Portfolio Manager at each APM PMS Q&A SOP run. None has been written yet for ' + esc(m.name) + '; it appears after the next run.</div>'; return; }
    say.innerHTML = 'written on ' + fmtDY(I.date) + (I.readings_asof ? ', on the readings of ' + fmtDY(I.readings_asof) : '') + (I.date && m.asof && I.date < addDays(m.asof, -7) ? ' <b style="color:' + C.amber + '">(more than a week old)</b>' : '');
    var tagged = I.items.some(function (it) { return it.id; });
    var wb11 = writtenBefore(m, I.readings_asof);
    insItems(host, I.items, m, tagged ? 'Colour, from today\'s readings in item 10 (Distance from SLs): <b class="ck-red">red</b> when the test gives a sell signal, is close to one, or has moved towards one since the ' + fmtD(m.trendFrom || m.lastME) + ' month-end; <b class="ck-grey">grey</b> when there is no sell signal and little change, or when the test is information only (a Speculative Bet\'s six Sell Criteria); <b class="ck-green">green</b> when there is no sell signal and it has moved away.' : '');
    if (wb11) host.insertAdjacentHTML('afterbegin', wb11);
  }
  function addsRender(host, say, m) {
    var I = m.H.insights, A = I && I.adds;
    if (m.notHeld) { say.textContent = ''; host.innerHTML = '<div class="nohist">Item 12 is written for holdings, at each APM PMS Q&amp;A SOP run; ' + esc(m.name) + ' is not held.</div>'; return; }
    if (!A || !A.length) { say.textContent = ''; host.innerHTML = '<div class="nohist">Written by the Assistant Portfolio Manager at each APM PMS Q&A SOP run. None has been written yet for ' + esc(m.name) + '; it appears after the next run.</div>'; return; }
    say.innerHTML = 'written on ' + fmtDY(I.date) + (I.adds_readings_asof || I.readings_asof ? ', on the readings of ' + fmtDY(I.adds_readings_asof || I.readings_asof) : '');
    var wb12 = writtenBefore(m, I.adds_readings_asof || I.readings_asof);
    A = A.map(function (it) { var c = ruleColour(m, it); return c === it.id ? it : Object.assign({}, it, { id: c }); });
    insItems(host, A, m, 'Colour: <b class="ck-green">green</b> when the rule allows an add, or the setup is present; <b class="ck-red">red</b> when the rule blocks an add; <b class="ck-grey">grey</b> when the setup is absent, the case is open for your ruling, the rule does not apply, or the rule allows an add today but the latest daily readings show a sell signal ahead of its next reading day.');
    if (wb12) host.insertAdjacentHTML('afterbegin', wb12);
  }

  /* ------------------------------------------------------------------ the Market chart, front page (Richard, 27b Q3 and 27c, D-PMS-V4-23, V4-37, V4-38):
     the Stoxx Europe 600 and each industry rebased to the index, last 3 and last 12 months; a different autumnal colour per line,
     no conditional colouring; each line named in small letters on the right, no key */
  var AUTUMN = ['#8c2d04', '#b35806', '#c97b28', '#a6761d', '#7f6a12', '#6b6b2a', '#4d6b35', '#356b5a', '#2f5f73', '#4f5b86', '#6a4c7d', '#8e3b62', '#a8423b', '#7a4a2a', '#9c6b4e', '#5c5348', '#8a7f3a', '#b0703c'];
  function marketRender(host, M, W, win, title) {
    host.innerHTML = '';
    var X = M && M.windows && M.windows[String(win)];
    if (!X) { host.innerHTML = '<div class="nohist">No market series for this window.</div>'; return; }
    var ds = X.dates, names = Object.keys(X.series), idx = M.index || 'Stoxx Europe 600';
    var ind = names.filter(function (n) { return n !== idx; }).sort();
    var vals = []; names.forEach(function (n) { X.series[n].forEach(function (v) { if (v != null) vals.push(v); }); });
    var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals), pd = (hi - lo) * 0.05 || 1;
    var ret = function (a) { var f = a[0], l = a[a.length - 1]; return (f && l) ? (l / f - 1) : null; };
    var fmtR = function (r) { if (r == null) return ''; var v = Math.round(r * 1000) / 10; return v > 0 ? '+' + v.toFixed(1) + '%' : v < 0 ? '(' + Math.abs(v).toFixed(1) + '%)' : '0.0%'; };
    var series = ind.map(function (n, i) { var a = X.series[n]; return { pts: ds.map(function (d, k) { return { d: d, v: a[k] }; }), color: AUTUMN[i % AUTUMN.length], w: 1.25, label: n + ' ' + fmtR(ret(a)), fmt: function (v) { return v.toFixed(1); }, endLabel: n + ' ' + fmtR(ret(a)) }; });
    var ia = X.series[idx];
    series.push({ pts: ds.map(function (d, k) { return { d: d, v: ia[k] }; }), color: '#1f2328', w: 2.6, label: idx + ' ' + fmtR(ret(ia)), fmt: function (v) { return v.toFixed(1); }, endLabel: idx + ' ' + fmtR(ret(ia)) });
    var cell = cellIn(host, title + ' <span class="mut">(' + fmtD(ds[0]) + '-' + D(ds[0]).getUTCFullYear() + ' to ' + fmtD(ds[ds.length - 1]) + '-' + D(ds[ds.length - 1]).getUTCFullYear() + ')</span>');
    var Hh = Math.max(300, (series.length + 1) * 12 + 20);
    stack(cell, { d0: ds[0], d1: ds[ds.length - 1], width: W, left: 52, right: 290, markers: [], panels: [{ h: Hh, labelEdge: true, labelGap: 11.5, labelSize: 9.5, series: series, yDomain: [lo - pd, hi + pd], yFmt: function (v) { return Math.round(v); } }] });
  }

  window.DASH = { C: C, marketRender: marketRender, snakeRender: snakeRender, ratingsRender: ratingsRender, nubRender: nubRender, ssRender: ssRender, pressureSentence: pressureSentence, niceTicks: niceTicks, stack: stack, ladder: ladder, slCharts: slCharts, slKey: slKey, model: model, oneLine: oneLine, stateWords: stateWords, renderHeader: renderHeader, renderFund: renderFund, overlayFor: overlayFor, overlayKey: overlayKey, trCol: trCol, monthPts: monthPts, mvLabels: mvLabels, drawVolume: drawVolume, rangePane: rangePane, udPane: udPane, VAW: VAW, VAVIS: VAVIS, vaToggle: vaToggle, drawRS: drawRS, drawRelMA: drawRelMA, lookAhead: lookAhead, aheadWords: aheadWords, aheadPill: aheadPill, aheadAddWords: aheadAddWords, orderLine: orderLine, writtenBefore: writtenBefore, setMech: setMech, volumeKey: volumeKey, rsKey: rsKey,
    rsPanel: rsPanel, relPanel: relPanel, statusPanel: statusPanel, ssPanels: ssPanels, ssLegend: ssLegend, ssTable: ssTable, valChart: valChart, valLine: valLine, pctNow: pctNow, peersPicture: peersPicture, peersTable: peersTable, peersKey: peersKey, ladderKey: ladderKey, insightsRender: insightsRender, addsRender: addsRender,
    renderRatings: renderRatings, renderContext: renderContext, renderJudgement: renderJudgement, renderPlaceholders: renderPlaceholders, renderExperiment: renderExperiment, overlay: overlay, CRIT_WORDS: CRIT_WORDS, addDays: addDays, ordinal: ordinal };
})();
