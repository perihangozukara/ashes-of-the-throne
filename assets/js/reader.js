/* Okuma sayfası: kitap modu (sayfa çevirme) + sesli kitap (Maren'in sesi, gizemli fon müziği). site.js'ten sonra yüklenir. */
(function () {
  "use strict";
  var ch = window.AOT_CH;
  if (!ch) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function store(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function load(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  var reader = $("#reader");
  var secs = $$(".sec", reader);
  var tools = $(".tools");
  var bar = $(".progress");

  /* ================= KİTAP MODU ================= */
  var frame = document.createElement("div");
  frame.className = "book-frame";
  reader.parentNode.insertBefore(frame, reader);
  frame.appendChild(reader);
  var leaf = document.createElement("div"); leaf.className = "leaf"; frame.appendChild(leaf);
  var nav = document.createElement("div"); nav.className = "book-nav";
  nav.innerHTML = '<button type="button" class="bk-prev" aria-label="Previous page">‹</button><span class="bk-count"></span><button type="button" class="bk-next" aria-label="Next page">›</button><a class="bk-watch btn" target="_blank" rel="noopener" hidden></a>';
  frame.appendChild(nav);

  var bookBtn = document.createElement("button");
  bookBtn.type = "button"; bookBtn.id = "bookmode"; bookBtn.setAttribute("aria-label", "Book mode"); bookBtn.title = "Book mode (turn pages)";
  bookBtn.innerHTML = "🕮";
  tools.insertBefore(bookBtn, tools.firstChild);

  var book = { on: false, page: 0, pages: 1, step: 1, busy: false };
  function canBook() { return window.innerWidth >= 1000 && window.innerHeight >= 600; }
  function layout() {
    var gap = parseFloat(getComputedStyle(reader).columnGap) || 80;
    book.step = reader.clientWidth + gap;
    book.pages = Math.max(1, Math.ceil((reader.scrollWidth + gap - 2) / book.step));
    if (book.page > book.pages - 1) book.page = book.pages - 1;
    reader.scrollLeft = book.page * book.step;
    paintBook();
  }
  function paintBook() {
    $(".bk-count", nav).textContent = (book.page + 1) + " / " + book.pages;
    var last = book.page >= book.pages - 1;
    var w = $(".bk-watch", nav);
    w.hidden = !last;
    if (last) { w.href = window.AOT_watch.url(ch); w.textContent = window.AOT_watch.label(ch); }
    var p = book.pages > 1 ? book.page / (book.pages - 1) : 1;
    bar.style.transform = "scaleX(" + p.toFixed(4) + ")";
    store("aot-pos", { ch: ch.n, r: p });
    // bu sayfadaki kısım: atmosfer ve okunan yer
    var fr = frame.getBoundingClientRect(), cur = 0;
    secs.forEach(function (s, i) { var r = s.getClientRects()[0]; if (r && r.left < fr.right - 40) cur = i; });
    var m = ch.moods && ch.moods[cur];
    if (m && window.AOT_setMood) window.AOT_setMood(m);
    try { var rv = load("aot-reached") || 0; if (ch.n * 100 + cur + 1 > rv) store("aot-reached", ch.n * 100 + cur + 1); } catch (e) {}
  }
  function go(n, dir) {
    n = Math.max(0, Math.min(book.pages - 1, n));
    if (n === book.page || book.busy) return;
    if (reduce) { book.page = n; reader.scrollLeft = n * book.step; paintBook(); return; }
    book.busy = true;
    leaf.className = "leaf " + (n > book.page ? "fwd" : "back");
    void leaf.offsetWidth;
    leaf.classList.add("turn");
    setTimeout(function () { book.page = n; reader.scrollLeft = n * book.step; paintBook(); }, 330);
    setTimeout(function () { leaf.className = "leaf"; book.busy = false; }, 720);
  }
  function setBook(on) {
    on = on && canBook();
    book.on = on;
    document.body.classList.toggle("book-mode", on);
    bookBtn.classList.toggle("on", on);
    store("aot-book", on);
    if (on) {
      $$(".reveal", reader).forEach(function (e) { e.classList.add("in"); });
      var pos = load("aot-pos");
      requestAnimationFrame(function () {
        layout();
        if (pos && pos.ch === ch.n) { book.page = Math.round(pos.r * (book.pages - 1)); reader.scrollLeft = book.page * book.step; paintBook(); }
      });
      window.scrollTo(0, 0);
    } else {
      reader.scrollLeft = 0;
    }
  }
  bookBtn.addEventListener("click", function () { setBook(!book.on); });
  $(".bk-prev", nav).addEventListener("click", function () { go(book.page - 1); });
  $(".bk-next", nav).addEventListener("click", function () { go(book.page + 1); });
  reader.addEventListener("click", function (e) {
    if (!book.on || e.target.closest(".cx, a, button, video")) return;
    var r = reader.getBoundingClientRect();
    if (e.clientX > r.left + r.width * .62) go(book.page + 1); else if (e.clientX < r.left + r.width * .38) go(book.page - 1);
  });
  document.addEventListener("keydown", function (e) {
    if (!book.on || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") { e.preventDefault(); go(book.page + 1); }
    if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); go(book.page - 1); }
  });
  var rt = 0;
  window.addEventListener("resize", function () {
    clearTimeout(rt);
    rt = setTimeout(function () {
      if (book.on && !canBook()) setBook(false);
      else if (book.on) { var r = book.pages > 1 ? book.page / (book.pages - 1) : 0; layout(); book.page = Math.round(r * (book.pages - 1)); reader.scrollLeft = book.page * book.step; paintBook(); }
    }, 150);
  });
  document.addEventListener("aot-size", function () { if (book.on) layout(); });
  if (!canBook()) bookBtn.hidden = true;
  if (load("aot-book") && canBook()) setBook(true);
  window.addEventListener("load", function () { if (book.on) layout(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (book.on) layout(); });

  /* ================= SESLİ KİTAP ================= */
  var A = ch.audio;
  if (!A || !A.sections || !A.sections.length) return;

  var voice = new Audio(); voice.preload = "metadata";
  var music = new Audio(A.music || "assets/audio/fon-hidden-prophecy.mp3"); music.loop = true; music.preload = "none";
  var mvol = load("aot-music"); if (mvol == null) mvol = .5;
  var follow = load("aot-follow"); if (follow == null) follow = true;
  var state = { sec: -1, playing: false, para: -1 };

  var player = document.createElement("div");
  player.className = "player";
  player.innerHTML =
    '<button type="button" class="pl-play" aria-label="Listen">▶</button>' +
    '<div class="pl-info"><div class="pl-title">Listen · narrated by Maren</div><div class="pl-sub"><span class="pl-sec"></span> <span class="pl-time"></span></div>' +
    '<div class="pl-track"><i></i></div></div>' +
    '<label class="pl-music" title="Background music">♫ <input type="range" min="0" max="1" step="0.05" aria-label="Music volume"></label>' +
    '<button type="button" class="pl-follow" title="Follow the text">≡</button>';
  document.body.appendChild(player);
  document.body.classList.add("has-player");
  var btn = $(".pl-play", player), track = $(".pl-track i", player), mr = $("input", player), fb = $(".pl-follow", player);
  mr.value = mvol;
  fb.classList.toggle("on", follow);

  function fmt(t) { t = Math.max(0, Math.floor(t)); return Math.floor(t / 60) + ":" + ("0" + t % 60).slice(-2); }
  function paras(i) { var b = $(".sec-body", secs[i]); return b ? Array.prototype.slice.call(b.children) : []; }
  function fadeMusic(to, ms) {
    var from = music.volume, t0 = performance.now();
    (function step(now) {
      var k = Math.min(1, (now - t0) / ms); music.volume = Math.max(0, Math.min(1, from + (to - from) * k));
      if (k < 1) requestAnimationFrame(step); else if (to === 0) music.pause();
    })(t0);
  }
  var ambientWas = false;
  function load_(i, at) {
    state.sec = i; state.para = -1;
    voice.src = A.sections[i].src;
    voice.currentTime = at || 0;
    $(".pl-sec", player).textContent = (secs[i] && $(".sec-mark", secs[i]) ? $(".sec-mark", secs[i]).textContent : "") || "I";
  }
  function play() {
    if (state.sec < 0) load_(currentSec(), 0);
    var S = window.AOTSound;
    if (S && S.isOn()) { ambientWas = true; S.disable(); if (window.AOT_paintSound) window.AOT_paintSound(); }
    voice.play();
    if (mvol > 0) { music.volume = 0; music.play().catch(function () {}); fadeMusic(mvol, 2500); }
    state.playing = true; btn.textContent = "❚❚"; btn.setAttribute("aria-label", "Pause");
    player.classList.add("playing");
  }
  function pause() {
    voice.pause(); fadeMusic(0, 800);
    state.playing = false; btn.textContent = "▶"; btn.setAttribute("aria-label", "Listen");
    player.classList.remove("playing");
    if (ambientWas && window.AOTSound) { ambientWas = false; window.AOTSound.enable(); if (window.AOT_paintSound) window.AOT_paintSound(); }
  }
  function currentSec() {
    var vh = window.innerHeight, best = 0;
    secs.forEach(function (s, i) { var r = s.getBoundingClientRect(); if (r.top < vh * .5) best = i; });
    return best;
  }
  btn.addEventListener("click", function () { state.playing ? pause() : play(); });
  mr.addEventListener("input", function () { mvol = parseFloat(mr.value); store("aot-music", mvol); if (state.playing) { if (mvol > 0 && music.paused) music.play().catch(function () {}); music.volume = mvol; } });
  fb.addEventListener("click", function () { follow = !follow; store("aot-follow", follow); fb.classList.toggle("on", follow); });
  voice.addEventListener("ended", function () {
    $$(".speaking", reader).forEach(function (e) { e.classList.remove("speaking"); });
    if (state.sec < A.sections.length - 1) { load_(state.sec + 1, 0); voice.play(); }
    else { pause(); state.sec = -1; }
  });
  voice.addEventListener("timeupdate", function () {
    var s = A.sections[state.sec]; if (!s) return;
    var t = voice.currentTime, dur = s.dur || voice.duration || 1;
    track.style.transform = "scaleX(" + Math.min(1, t / dur).toFixed(4) + ")";
    $(".pl-time", player).textContent = fmt(t) + " / " + fmt(dur);
    var idx = -1;
    for (var i = 0; i < s.paras.length; i++) if (t >= s.paras[i][0] - .05) idx = i;
    if (idx !== state.para) {
      state.para = idx;
      $$(".speaking", reader).forEach(function (e) { e.classList.remove("speaking"); });
      var el = paras(state.sec)[idx];
      if (el) {
        el.classList.add("speaking");
        if (follow) {
          if (document.body.classList.contains("book-mode")) {
            var fr = frame.getBoundingClientRect(), r = el.getClientRects()[0];
            if (r && (r.left > fr.right - 20 || r.right < fr.left)) $(".bk-next", nav).click();
          } else {
            var rr = el.getBoundingClientRect();
            if (rr.top < 80 || rr.bottom > window.innerHeight - 120) el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
          }
        }
      }
    }
  });
  // paragrafa çift tıklayınca oradan dinle
  reader.addEventListener("dblclick", function (e) {
    var p = e.target.closest(".sec-body > *"); if (!p) return;
    var sec = secs.indexOf(p.closest(".sec")), idx = paras(sec).indexOf(p), s = A.sections[sec];
    if (!s || !s.paras[idx]) return;
    load_(sec, s.paras[idx][0]); if (!state.playing) play(); else voice.play();
  });
})();
