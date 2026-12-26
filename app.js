(function () {
  'use strict';
  var T = window.Tele, $ = function (id) { return document.getElementById(id); }, KEY = 'teleprompter-v1';
  var raf = window.requestAnimationFrame || function (f) { return setTimeout(function () { f(Date.now()); }, 16); };
  var y = 0, playing = false, last = 0, hold = 0, done = {}, elapsed = 0, total = 0, lock = null;
  try { var s = JSON.parse(localStorage.getItem(KEY)); if (s) { ['script', 'wpm', 'size', 'cd'].forEach(function (k) { if (s[k] != null) $(k).value = s[k]; }); $('mx').checked = !!s.mx; $('my').checked = !!s.my; } } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ script: $('script').value, wpm: $('wpm').value, size: $('size').value, cd: $('cd').value, mx: $('mx').checked, my: $('my').checked })); } catch (e) {} }
  function stats() {
    var t = $('script').value; $('wpmOut').textContent = $('wpm').value; $('sizeOut').textContent = $('size').value;
    $('stats').textContent = T.words(t) + ' words · about ' + T.fmt(T.duration(t, +$('wpm').value)) + ' at ' + $('wpm').value + ' wpm' + (T.pauses(t) ? ' (includes ' + T.pauses(t) + ' s of pauses)' : '');
    save();
  }
  function build() {
    var roll = $('roll'), t = $('script').value; roll.textContent = ''; roll.dir = T.dir(t); roll.style.fontSize = $('size').value + 'px';
    T.blocks(t).forEach(function (b, i) {
      var p = document.createElement('p');
      if (b.type === 'pause') { p.className = 'pause'; p.dataset.sec = b.seconds; p.dataset.i = i; p.textContent = '— pause ' + b.seconds + ' s —'; }
      else p.textContent = b.text;
      roll.appendChild(p);
    });
    $('stage').classList.toggle('mx', $('mx').checked); $('stage').classList.toggle('my', $('my').checked);
    total = T.duration(t, +$('wpm').value);
  }
  function range() { var r = $('roll'); return Math.max(1, r.scrollHeight - window.innerHeight * 0.62); }
  function speed() { return T.pxPerSecond(range(), $('script').value, +$('wpm').value); }
  function apply() { $('roll').style.transform = 'translateY(' + (-y) + 'px)'; $('time').textContent = T.fmt(elapsed) + ' / ' + T.fmt(total); $('speed').textContent = $('wpm').value + ' wpm'; }
  function checkPause() {
    var guide = window.innerHeight * 0.38;
    Array.prototype.forEach.call($('roll').querySelectorAll('.pause'), function (p) { if (!done[p.dataset.i] && p.offsetTop && p.offsetTop - y <= guide) { done[p.dataset.i] = 1; hold = +p.dataset.sec; } });
  }
  function tick(now) {
    if (!playing) return;
    var dt = Math.min(0.1, (now - last) / 1000 || 0); last = now; elapsed += dt;
    if (hold > 0) hold -= dt; else { y += speed() * dt; checkPause(); }
    if (y >= range()) { y = range(); pause(); }
    apply(); raf(tick);
  }
  function play() { if (playing) return; playing = true; $('stage').classList.add('playing'); $('play').textContent = 'Pause'; last = Date.now(); raf(function (n) { last = n; tick(n); }); }
  function pause() { playing = false; $('stage').classList.remove('playing'); $('play').textContent = 'Play'; }
  function toggle() { playing ? pause() : play(); }
  function setWpm(d) { $('wpm').value = T.clampSpeed(+$('wpm').value + d); total = T.duration($('script').value, +$('wpm').value); stats(); apply(); }
  function jump(px) { y = Math.min(range(), Math.max(0, y + px)); apply(); }
  function countdown(n, then) { var c = $('count'); if (n <= 0) { c.textContent = ''; then(); return; } c.textContent = n; setTimeout(function () { countdown(n - 1, then); }, 1000); }
  function start() {
    build(); y = 0; elapsed = 0; done = {}; hold = 0; $('stage').classList.add('on'); apply();
    try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (l) { lock = l; }).catch(function () {}); } catch (e) {}
    try { if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(function () {}); } catch (e) {}
    countdown(+$('cd').value, play);
  }
  function exit() { pause(); $('stage').classList.remove('on'); if (lock) { lock.release(); lock = null; } try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) {} }
  $('start').onclick = start; $('exit').onclick = exit; $('play').onclick = toggle;
  $('slower').onclick = function () { setWpm(-10); }; $('faster').onclick = function () { setWpm(10); };
  $('back').onclick = function () { jump(-window.innerHeight * 0.3); }; $('restart').onclick = function () { y = 0; elapsed = 0; done = {}; apply(); };
  $('roll').addEventListener('click', toggle);
  var ty = null; $('stage').addEventListener('touchstart', function (e) { ty = e.touches[0].clientY; }, { passive: true });
  $('stage').addEventListener('touchmove', function (e) { if (ty == null) return; var ny = e.touches[0].clientY; jump(($('my').checked ? -1 : 1) * (ty - ny)); ty = ny; }, { passive: true });
  document.addEventListener('keydown', function (e) {
    if (!$('stage').classList.contains('on')) return;
    var k = e.key;
    if (k === ' ') { e.preventDefault(); toggle(); } else if (k === 'ArrowUp') { e.preventDefault(); setWpm(10); } else if (k === 'ArrowDown') { e.preventDefault(); setWpm(-10); }
    else if (k === 'ArrowLeft') jump(-120); else if (k === 'ArrowRight') jump(120); else if (k === 'Escape') exit();
    else if (k === '+' || k === '=') { $('size').value = Math.min(140, +$('size').value + 6); $('roll').style.fontSize = $('size').value + 'px'; stats(); }
    else if (k === '-') { $('size').value = Math.max(24, +$('size').value - 6); $('roll').style.fontSize = $('size').value + 'px'; stats(); }
  });
  ['script', 'wpm', 'size', 'cd', 'mx', 'my'].forEach(function (k) { $(k).addEventListener('input', stats); $(k).addEventListener('change', stats); });
  stats();
})();
