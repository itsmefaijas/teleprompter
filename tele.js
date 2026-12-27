/* Teleprompter maths. Browser: window.Tele. Node: require('./tele.js'). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Tele = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  function words(text) { var t = String(text || '').replace(/\[[^\]]*\]/g, ' ').trim(); return t ? t.split(/\s+/).length : 0; }
  /** seconds to read at wpm, plus pauses: each [pause] = 2 s, [pause 5] = 5 s */
  function pauses(text) { var s = 0, re = /\[pause(?:\s+(\d+(?:\.\d+)?))?\]/gi, m; while ((m = re.exec(String(text || '')))) s += m[1] ? +m[1] : 2; return s; }
  function duration(text, wpm) { return words(text) / Math.max(20, wpm || 150) * 60 + pauses(text); }
  function fmt(sec) { sec = Math.max(0, Math.round(sec)); var m = Math.floor(sec / 60), s = sec % 60; return m + ':' + (s < 10 ? '0' : '') + s; }
  /** scroll speed so the whole text (scrollable px) passes in the reading time */
  function pxPerSecond(scrollPx, text, wpm) { var d = words(text) / Math.max(20, wpm || 150) * 60; return d > 0 ? scrollPx / d : 0; }
  /** 'rtl' when most letters are Arabic or Hebrew */
  function dir(text) {
    var t = String(text || ''), rtl = (t.match(/[\u0590-\u08FF\uFB1D-\uFEFC]/g) || []).length, ltr = (t.match(/[A-Za-z\u00C0-\u024F\u0900-\u0DFF]/g) || []).length;
    return rtl > ltr ? 'rtl' : 'ltr';
  }
  /** split script into blocks; [pause] markers become their own pause blocks */
  function blocks(text) {
    var out = [], re = /\[pause(?:\s+(\d+(?:\.\d+)?))?\]/gi, last = 0, m, s = String(text || '');
    function push(t) { t.split(/\n\s*\n/).forEach(function (p) { p = p.trim(); if (p) out.push({ type: 'text', text: p }); }); }
    while ((m = re.exec(s))) { push(s.slice(last, m.index)); out.push({ type: 'pause', seconds: m[1] ? +m[1] : 2 }); last = re.lastIndex; }
    push(s.slice(last)); return out;
  }
  function clampSpeed(v) { return Math.min(400, Math.max(40, Math.round(v / 10) * 10)); }

  /** Words per minute needed to read the script in a given number of seconds (pauses included). */
  function wpmFor(text, seconds) { var s = Number(seconds) - pauses(text); if (!(s > 0)) return null; return Math.round(words(text) / s * 60); }
  /** Pieces of one paragraph: plain text, *emphasis*, and [note: …] cues that are shown but not read. */
  function segments(text) {
    var out = [], re = /\*([^*\n]+)\*|\[note:?\s*([^\]]*)\]/gi, last = 0, m, s = String(text || '');
    while ((m = re.exec(s))) { if (m.index > last) out.push({ t: 'text', v: s.slice(last, m.index) }); out.push(m[1] != null ? { t: 'em', v: m[1] } : { t: 'note', v: m[2].trim() }); last = re.lastIndex; }
    if (last < s.length) out.push({ t: 'text', v: s.slice(last) });
    return out;
  }
  /** Split into parts that each fit in `seconds` at `wpm`, breaking only between paragraphs (for reel series). */
  function chunk(text, seconds, wpm) {
    var paras = String(text || '').split(/\n\s*\n/).map(function (p) { return p.trim(); }).filter(Boolean), parts = [], cur = [];
    paras.forEach(function (p) {
      var next = cur.concat(p).join('\n\n');
      if (cur.length && duration(next, wpm) > seconds) { parts.push(cur.join('\n\n')); cur = [p]; } else cur.push(p);
    });
    if (cur.length) parts.push(cur.join('\n\n'));
    return parts.map(function (t, i) { return { n: i + 1, text: t, seconds: Math.round(duration(t, wpm)), over: duration(t, wpm) > seconds }; });
  }
  /** Common video lengths and whether the script fits. */
  function fits(text, wpm) { var d = duration(text, wpm); return [15, 30, 60, 90, 180].map(function (s) { return { seconds: s, ok: d <= s }; }); }

  return { wpmFor: wpmFor, segments: segments, chunk: chunk, fits: fits, words: words, pauses: pauses, duration: duration, fmt: fmt, pxPerSecond: pxPerSecond, dir: dir, blocks: blocks, clampSpeed: clampSpeed };
});
