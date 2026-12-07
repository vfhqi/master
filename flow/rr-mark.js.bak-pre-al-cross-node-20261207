/* rr-mark.js (7-Dec-2026, SA window AL; Richard 7-Dec 09:06 and 14:12 UK: the research reports themselves carry (A) a clean display,
   (B) the five colours and (C) underlining, bold and italics on the key points; no key or legend). Loaded by every family report page
   (render_family_engine.py template). Acts only on report-bf.html and report-cf.html. Reads master/flow/rr-colours/<ticker>.json
   (scripts/rr_colour.py). Bold: an item's key phrase. Underline: the key phrase of the three items that matter most in the report.
   Italics: the item's caveat phrase. Colours: the item's background. No word of the report is changed. */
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
  function wrap(el, phrase, tag) {
    if (!phrase) return; var p = phrase.toLowerCase(), w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) { var i = n.nodeValue.toLowerCase().indexOf(p); if (i < 0) continue;
      var r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + phrase.length); var x = document.createElement(tag); r.surroundContents(x); return x; }
    return null;
  }
  function paint(el, c, k, top, it) {
    if (!el || !c || !BG[c]) return;
    el.style.background = BG[c]; el.style.borderRadius = '3px'; el.style.padding = '1px 4px';
    var b = wrap(el, k, 'b'); if (b && top) b.style.textDecoration = 'underline';
    wrap(el, it, 'i');
  }
  var main = document.querySelector('.shell') || document.body;
  clean(main);
  fetch('/master/flow/rr-colours/' + encodeURIComponent(T) + '.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (D) {
    var C = D && D[K]; if (!C) return;
    var st = document.createElement('style'); st.textContent = '.rrm .lead-list li{font-style:normal;font-weight:400}.rrm #sec-exec .finding .ftext{font-weight:400}.rrb .finding u{text-decoration:none}.rrb .finding b u,.rrb .finding u b{text-decoration:underline}'; document.head.appendChild(st);
    document.body.classList.add('rrm');
    var a = function (o, k, j) { return ((o || {})[k] || [])[j]; };
    [].forEach.call(document.querySelectorAll('#sec-exec .finding .ftext'), function (el, j) {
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
