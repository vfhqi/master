/* rr-mark.js (7-Dec-2026, SA window AL; Richard 7-Dec 09:06 and 14:12 UK: the research reports themselves carry (A) a clean display,
   (B) the five colours and (C) underlining, bold and italics on the key points; no key or legend). Loaded by every family report page
   (render_family_engine.py template). Acts only on report-bf.html and report-cf.html. Reads master/flow/rr-colours/<ticker>.json
   (scripts/rr_colour.py). Bold: an item's key phrase. Underline: the key phrase of the three items that matter most in the report.
   Italics: the figure, date or condition behind the key phrase. Colours: the item's background. No word of the report is changed. */
(function () {
  'use strict';
  var m = /\/memos\/([^\/]+)\/report-(bf|cf)\.html/i.exec(location.pathname); if (!m) return;
  var T = decodeURIComponent(m[1]).toUpperCase(), K = m[2].toLowerCase();
  var BG = { red: '#f9c9c9', orange: '#fbdcb4', yellow: '#fbf1b0', lightgreen: '#dcefc9', green: '#a9dc8f' };
  /* (A) chart residue: a run of seven or more one- to three-character tokens with two numbers and two single letters, left in the text by the PDF converter */
  var RES = /(?:(?:^|\s)[\w().]{1,3}(?=\s|$)){7,}/g;
  function clean(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n, L = [];
    while ((n = w.nextNode())) { if (n.parentNode && /^(SCRIPT|STYLE|TD|TH)$/.test(n.parentNode.nodeName)) continue; L.push(n); }
    L.forEach(function (n) { var v = n.nodeValue, v2 = v.replace(RES, function (run) {
      var t = run.trim().split(/\s+/), nums = t.filter(function (x) { return /^\d+$/.test(x); }).length, lets = t.filter(function (x) { return /^[A-Za-z]$/.test(x); }).length;
      return (nums >= 2 && lets >= 2) || lets >= 4 ? ' ' : run; }); if (v2 !== v) n.nodeValue = v2; });
  }
  /* a phrase may run across the report's own bold or links (for example "a price deck of <strong>USD 60</strong> per barrel"):
     match on the text with spaces collapsed, then wrap each text piece the phrase covers */
  function wrap(el, phrase, tag) {
    if (!phrase) return [];
    var p = phrase.toLowerCase().replace(/\s+/g, ' ').trim(); if (!p) return [];
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n, txt = '', map = [];
    while ((n = w.nextNode())) { var v = n.nodeValue;
      for (var o = 0; o < v.length; o++) { var ch = v.charAt(o);
        if (/\s/.test(ch)) { if (!txt.length || txt.charAt(txt.length - 1) === ' ') continue; ch = ' '; }
        txt += ch.toLowerCase(); map.push([n, o]); } }
    var i = txt.indexOf(p); if (i < 0) return [];
    var S = map[i], E = map[i + p.length - 1], segs = [], on = false;
    w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while ((n = w.nextNode())) { if (n === S[0]) on = true; if (!on) continue;
      var s0 = n === S[0] ? S[1] : 0, e0 = n === E[0] ? E[1] + 1 : n.nodeValue.length;
      if (e0 > s0 && n.nodeValue.slice(s0, e0).trim()) segs.push([n, s0, e0]); if (n === E[0]) break; }
    var out = [];
    for (var k = segs.length - 1; k >= 0; k--) { var r = document.createRange(); r.setStart(segs[k][0], segs[k][1]); r.setEnd(segs[k][0], segs[k][2]);
      var x = document.createElement(tag); r.surroundContents(x); out.unshift(x); }
    return out;
  }
  function paint(el, c, k, top, it) {
    if (!el) return;
    if (c && BG[c]) { el.style.background = BG[c]; el.style.borderRadius = '3px'; el.style.padding = '1px 4px'; }
    var b = wrap(el, k, 'b'); if (top) b.forEach(function (x) { x.style.textDecoration = 'underline'; });
    wrap(el, it, 'i');
  }
  /* 2.0 (Researcher window, Richard 7-Dec-2026 17:41 and 17:52 UK): marks sit on sentences and terms inside a finding, never on a whole
     finding. Each mark: p = the item's own words (at most one sentence), c = one of the five colours or null, s = any of b, i, u. Marks may
     overlap. The report's own underline on every finding is set aside, so an underline is always one of these marks. */
  function mark(el, L) {
    if (!el || !L) return;
    L.forEach(function (x) {
      wrap(el, x.p, 'span').forEach(function (n) {
        n.className = 'rrx';
        if (x.c && BG[x.c]) { n.style.background = BG[x.c]; n.style.borderRadius = '2px'; n.style.padding = '0 1px'; n.style.webkitBoxDecorationBreak = 'clone'; n.style.boxDecorationBreak = 'clone'; }
        var s = x.s || '';
        if (s.indexOf('b') >= 0) n.style.fontWeight = '700';
        if (s.indexOf('i') >= 0) n.style.fontStyle = 'italic';
        if (s.indexOf('u') >= 0) { n.style.textDecoration = 'underline'; n.style.textDecorationThickness = '1.5px'; n.style.textUnderlineOffset = '2px'; }
      });
    });
  }
  function markAll(M) {
    var st = document.createElement('style');
    st.textContent = '.rrm .lead-list li{font-style:normal;font-weight:400}.rrm .finding .ftext{font-weight:400}.rrm .finding u{text-decoration:none}';
    document.head.appendChild(st); document.body.classList.add('rrm');
    var ex = document.querySelectorAll('#sec-exec .finding .ftext'); if (!ex.length) ex = document.querySelectorAll('#sec-exec p.plain');
    [].forEach.call(ex, function (el, j) { mark(el, M['exec:' + j]); });
    [].forEach.call(document.querySelectorAll('section[id^="sec-"]'), function (s) {
      if (s.id === 'sec-exec') return;
      [].forEach.call(s.querySelectorAll('.lead-list li'), function (li, j) { mark(li, M[s.id + ':' + j]); });
      [].forEach.call(s.querySelectorAll('.finding .ftext'), function (p, j) { mark(p, M['P-' + s.id + ':' + j]); });
    });
  }
  var main = document.querySelector('.shell') || document.body;
  clean(main);
  fetch('/master/flow/rr-colours/' + encodeURIComponent(T) + '.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (D) {
    var C = D && D[K]; if (!C) return;
    if (C.marks) { markAll(C.marks); return; }   /* 2.0 marks; the 1.x shape below stays readable until every stock is re-marked */
    var st = document.createElement('style'); st.textContent = '.rrm .lead-list li{font-style:normal;font-weight:400}.rrm #sec-exec .finding .ftext{font-weight:400}.rrb .finding u{text-decoration:none}.rrb .finding b u,.rrb .finding u b{text-decoration:underline}'; document.head.appendChild(st);
    document.body.classList.add('rrm');
    var a = function (o, k, j) { return ((o || {})[k] || [])[j]; };
    var ex = document.querySelectorAll('#sec-exec .finding .ftext'); if (!ex.length) ex = document.querySelectorAll('#sec-exec p.plain');
    [].forEach.call(ex, function (el, j) {
      paint(el, (C.exec || [])[j], (C.exec_k || [])[j], (C.exec_top || [])[j], (C.exec_i || [])[j]); });
    [].forEach.call(document.querySelectorAll('section[id^="sec-"]'), function (s) {
      if (s.id === 'sec-exec') return;
      [].forEach.call(s.querySelectorAll('.lead-list li'), function (li, j) { paint(li, a(C.sections, s.id, j), a(C.sections_k, s.id, j), a(C.sections_top, s.id, j), a(C.sections_i, s.id, j)); });
      /* the body findings of a section, when they are marked (Today's five): the report's own underline on every finding is set aside there, so underline marks only the three that matter most */
      if (C.paras && C.paras[s.id]) { s.classList.add('rrb');
        [].forEach.call(s.querySelectorAll('.finding .ftext'), function (p, j) { paint(p, a(C.paras, s.id, j), a(C.paras_k, s.id, j), a(C.paras_top, s.id, j), a(C.paras_i, s.id, j)); }); }
    });
  }).catch(function () {});
})();
