/* multichart/shout.js: the Multi-stock Dashboard's copy of the Master Dashboard's SHOUT-2026-12-05 code (keep the two in step). */
/* SHOUT-2026-12-05 (Richard, 4-Dec-2026 09:03 UK: the stock flagged on all relevant reports; 5-Dec-2026 ~14:20 UK "You decide": option A,
   D-FPA-MW-60): the ticker of each stock he may buy at the next session under the Investment System for Uptrending Markets (a Filter, inside
   its purchase window, a published memo, not held; multichart/populations.json "offers", from pms-data/system/system-latest.json) is shaded
   on every tab and framed page, on a spectrum by the sessions left in its purchase window (palest: open window at the Late-stage Indicator;
   deepest: its last session). Hover gives its List, Trade Setup, step, last session and memo link. No label, no box. */
window.MD_OFFERS=window.MD_OFFERS||{};
function MD_shoutCol(o){var l=(o&&o.left!=null)?o.left:6,f=Math.max(0,Math.min(1,(6-l)/5));return 'hsl(36,92%,'+(90-28*f).toFixed(0)+'%)';}
function MD_shoutTip(t,o){return t+': may be bought at the next session (Investment System for Uptrending Markets; '+o.list+'; '+(o.trade||'')+'; '+(o.step||'')+(o.last?'; last session '+o.last:'; the window stays open until five sessions after the Trigger Criteria')+'; close of '+(o.asof||'')+')'+(o.memo?'. Memo: '+o.memo:'');}
function MD_shoutEl(el,t){var o=window.MD_OFFERS[t];if(!o){if(el.getAttribute('data-shout')){el.style.background='';el.removeAttribute('data-shout');}return;}
  if(el.getAttribute('data-shout')===t)return;el.setAttribute('data-shout',t);el.style.background=MD_shoutCol(o);el.style.borderRadius='3px';el.title=MD_shoutTip(t,o);}
function MD_shoutDoc(doc){try{doc.querySelectorAll('.tk').forEach(function(x){MD_shoutEl(x,(x.textContent||'').trim());});
  doc.querySelectorAll('td.co a[href*="holding.html?t="]').forEach(function(a){var m=/[?&]t=([^&#]+)/.exec(a.getAttribute('href')||'');if(m)MD_shoutEl(a,decodeURIComponent(m[1]));});}catch(e){}}
function MD_shout(){MD_shoutDoc(document);var fs=document.querySelectorAll('iframe');for(var i=0;i<fs.length;i++){try{var d=fs[i].contentDocument;if(!d||!d.body)continue;MD_shoutDoc(d);
  if(!d.__mdShout){d.__mdShout=1;var tm=null;new MutationObserver(function(){clearTimeout(tm);tm=setTimeout(MD_shout,300);}).observe(d.body,{childList:true,subtree:true});}}catch(e){}}}
window.MD_shout=MD_shout;
(function(){var tm=null;try{new MutationObserver(function(){clearTimeout(tm);tm=setTimeout(MD_shout,300);}).observe(document.body,{childList:true,subtree:true});}catch(e){}
  document.addEventListener('load',function(ev){if(ev.target&&ev.target.tagName==='IFRAME')setTimeout(MD_shout,300);},true);})();
