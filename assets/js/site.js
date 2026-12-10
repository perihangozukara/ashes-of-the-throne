/* Ashes of the Throne · kitap sitesi · ortak betik (derleme yok, kütüphane yok) */
(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(pointer: fine)").matches;
  var page = document.body.getAttribute("data-page");
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var IMG = "assets/img/";

  /* ---------------- üç sembol (SVG) ---------------- */
  function symbol(kind, cx, cy, s) {
    var g = '<g transform="translate(' + cx + ' ' + cy + ') scale(' + s + ')" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">';
    if (kind === "sun") {
      g += '<circle r="9"/>';
      for (var i = 0; i < 12; i++) {
        var a = i * Math.PI / 6, r1 = 12, r2 = i % 2 ? 16 : 19;
        g += '<line x1="' + (Math.cos(a) * r1).toFixed(2) + '" y1="' + (Math.sin(a) * r1).toFixed(2) + '" x2="' + (Math.cos(a) * r2).toFixed(2) + '" y2="' + (Math.sin(a) * r2).toFixed(2) + '"/>';
      }
      g += '<path d="M0 0 a1.6 1.6 0 0 1 3.2 0 a3.2 3.2 0 0 1 -6.4 0 a4.8 4.8 0 0 1 9.6 0"/>';
    } else if (kind === "moon") {
      g += '<path d="M6 -14 A15 15 0 1 0 6 14 A11 11 0 1 1 6 -14 Z"/>';
      g += '<line x1="-16" y1="0" x2="16" y2="0" stroke-width="1"/>';
      g += '<path d="M14 9 A18 18 0 1 1 14 -9" stroke-width="1" stroke-dasharray="2 3"/>';
    } else {
      g += '<line x1="0" y1="-16" x2="0" y2="16"/>';
      g += '<path d="M0 -4 L-9 -13 M0 -4 L9 -13 M0 -10 L-5 -16 M0 -10 L5 -16 M0 2 L-12 -6 M0 2 L12 -6"/>';
      g += '<path d="M0 4 L-9 13 M0 4 L9 13 M0 10 L-5 16 M0 10 L5 16 M0 -2 L-12 6 M0 -2 L12 6" opacity=".7"/>';
    }
    return g + "</g>";
  }
  window.AOT_symbol = function (kind) {
    return '<svg viewBox="-24 -24 48 48" aria-hidden="true" style="color:var(--gold-2)">' + symbol(kind, 0, 0, 1) + "</svg>";
  };

  function sigil() {
    var ticks = "";
    for (var i = 0; i < 72; i++) {
      var a = i * 5 * Math.PI / 180, r1 = 88, r2 = i % 6 ? 91 : 95;
      ticks += '<line x1="' + (100 + Math.cos(a) * r1).toFixed(1) + '" y1="' + (100 + Math.sin(a) * r1).toFixed(1) + '" x2="' + (100 + Math.cos(a) * r2).toFixed(1) + '" y2="' + (100 + Math.sin(a) * r2).toFixed(1) + '"/>';
    }
    return '<svg class="sigil" viewBox="0 0 200 200" aria-hidden="true" style="color:var(--gold-2)">' +
      '<defs><path id="rp" d="M100 100 m-74 0 a74 74 0 1 1 148 0 a74 74 0 1 1 -148 0"/>' +
      '<radialGradient id="cg"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="#e8c77a"/><stop offset="1" stop-color="#e8743b" stop-opacity="0"/></radialGradient></defs>' +
      '<g class="ring" stroke="currentColor" stroke-width=".8" opacity=".75"><circle cx="100" cy="100" r="86" fill="none"/>' + ticks + "</g>" +
      '<g class="ring rev"><text font-family="Cinzel, Georgia, serif" font-size="7.4" letter-spacing="3.1" fill="currentColor" opacity=".75"><textPath href="#rp">THE FIRST LIGHT ✦ THE ETERNAL CYCLE ✦ THE FIRST ROOT ✦</textPath></text></g>' +
      '<g stroke="currentColor" stroke-width=".8" opacity=".55" fill="none"><path d="M100 54 L60 124 L140 124 Z"/><circle cx="100" cy="100" r="46"/></g>' +
      symbol("sun", 100, 54, .78) + symbol("moon", 60, 124, .72) + symbol("root", 140, 124, .72) +
      '<g class="core"><circle cx="100" cy="100" r="13" fill="url(#cg)" opacity=".8"/><path d="M100 93 L104 100 L100 107 L96 100 Z" fill="#fff"/></g></svg>';
  }
  $$("[data-sigil]").forEach(function (el) { el.innerHTML = sigil(); });
  $$("[data-symbol]").forEach(function (el) { el.innerHTML = window.AOT_symbol(el.getAttribute("data-symbol")); });

  /* ---------------- üst menü ---------------- */
  var header = $("header.site");
  function onScrollHeader() { if (header) header.classList.toggle("scrolled", window.scrollY > 30); }
  window.addEventListener("scroll", onScrollHeader, { passive: true });
  onScrollHeader();

  /* ---------------- işaretçi ---------------- */
  var mouse = { x: -9999, y: -9999, nx: 0, ny: 0, active: false };
  var glow = $("#glow");
  var gx = 0, gy = 0;
  if (finePointer && !reduce) {
    window.addEventListener("pointermove", function (e) {
      mouse.x = e.clientX; mouse.y = e.clientY; mouse.active = true;
      mouse.nx = e.clientX / window.innerWidth * 2 - 1;
      mouse.ny = e.clientY / window.innerHeight * 2 - 1;
      document.body.classList.add("has-pointer");
    }, { passive: true });
    document.addEventListener("pointerleave", function () { mouse.active = false; mouse.x = mouse.y = -9999; document.body.classList.remove("has-pointer"); });
  }

  /* ---------------- atmosfer parçacıkları ---------------- */
  // tür: embers (kor), rain (yağmur), snow (kar), dust (altın toz)
  var MOODS = {
    embers:  { type: "embers", n: 70 },
    candle:  { type: "embers", n: 45 },
    dungeon: { type: "embers", n: 18 },
    night:   { type: "embers", n: 26 },
    rain:    { type: "rain",   n: 170 },
    snow:    { type: "snow",   n: 110 },
    gold:    { type: "dust",   n: 60 },
    sunset:  { type: "dust",   n: 55 }
  };
  var mood = "embers";
  var canvas = $("#embers");
  var ctx = canvas && !reduce ? canvas.getContext("2d") : null;
  var parts = [], W = 0, H = 0, dpr = 1;
  function wanted() {
    var m = MOODS[mood] || MOODS.embers;
    var k = W < 700 ? .5 : 1;
    if (m.type === "embers" && page === "read") k *= .6;
    return Math.round(m.n * k);
  }
  function resize() {
    if (!ctx) return;
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fill();
  }
  function fill() {
    var want = wanted();
    while (parts.length < want) parts.push(spawn(true));
    if (parts.length > want) parts.length = want;
  }
  function spawn(anywhere) {
    var t = (MOODS[mood] || MOODS.embers).type, r = Math.random;
    if (t === "rain") return { k: t, x: r() * (W + 200), y: anywhere ? r() * H : -30 - r() * 200, vx: -2.2 - r() * .8, vy: 13 + r() * 7, l: 12 + r() * 14, a: .12 + r() * .22 };
    if (t === "snow") return { k: t, x: r() * W, y: anywhere ? r() * H : -10 - r() * 60, vx: -.3 - r() * .5, vy: .5 + r() * 1.1, r: .8 + r() * 2.2, t: r() * 6.28, w: .01 + r() * .02, a: .35 + r() * .5 };
    if (t === "dust") return { k: t, x: r() * W, y: r() * H, vx: (r() - .5) * .18, vy: (r() - .5) * .14, r: .5 + r() * 1.4, t: r() * 6.28, w: .006 + r() * .015, a: .2 + r() * .45,
      c: mood === "sunset" ? "240,150,90" : "240,205,140" };
    var gold = r() < (mood === "dungeon" ? .25 : .55);
    return { k: "embers", x: r() * W, y: anywhere ? r() * H : H + 10 + r() * 60, vx: (r() - .5) * .25, vy: -(.25 + r() * .8), r: .6 + r() * 1.8, t: r() * 6.28, w: .01 + r() * .02,
      c: gold ? "232,199,122" : "232,116,59", a: (.35 + r() * .55) * (mood === "dungeon" ? .7 : 1) };
  }
  function repel(p, rad, pow) {
    if (!mouse.active) return;
    var dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
    if (d2 < rad * rad) { var d = Math.sqrt(d2) || 1, f = (rad - d) / rad * pow; p.x += dx / d * f; p.y += dy / d * f; }
  }
  function drawEmbers() {
    ctx.clearRect(0, 0, W, H);
    var cur = (MOODS[mood] || MOODS.embers).type;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      if (p.k === "rain") {
        p.x += p.vx; p.y += p.vy; repel(p, 90, 6);
        if (p.y > H + 30 || p.x < -40) { parts[i] = p.k === cur ? spawn(false) : spawn(false); continue; }
        ctx.globalCompositeOperation = "source-over";
        ctx.strokeStyle = "rgba(175,195,225," + p.a.toFixed(3) + ")"; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * p.l / p.vy, p.y - p.l); ctx.stroke();
        continue;
      }
      if (p.k === "snow") {
        p.t += p.w; p.x += p.vx + Math.sin(p.t) * .6; p.y += p.vy; repel(p, 110, 1.8);
        if (p.y > H + 10 || p.x < -20) { parts[i] = spawn(false); continue; }
        ctx.globalCompositeOperation = "source-over";
        ctx.fillStyle = "rgba(235,242,250," + p.a.toFixed(3) + ")";
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
        continue;
      }
      ctx.globalCompositeOperation = "lighter";
      if (p.k === "dust") {
        p.t += p.w; p.x += p.vx + Math.sin(p.t) * .12; p.y += p.vy + Math.cos(p.t * .7) * .1; repel(p, 120, 1.2);
        if (p.x < -10) p.x = W + 10; if (p.x > W + 10) p.x = -10; if (p.y < -10) p.y = H + 10; if (p.y > H + 10) p.y = -10;
        if (cur !== "dust" && Math.random() < .01) { parts[i] = spawn(false); continue; }
        var da = p.a * (.5 + Math.sin(p.t * 4) * .5);
        ctx.fillStyle = "rgba(" + p.c + "," + (da * .2).toFixed(3) + ")"; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 4, 0, 6.283); ctx.fill();
        ctx.fillStyle = "rgba(" + p.c + "," + da.toFixed(3) + ")"; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
        continue;
      }
      p.t += p.w; p.x += p.vx + Math.sin(p.t) * .25; p.y += p.vy; repel(p, 140, 1.6);
      if (p.y < -20 || p.x < -30 || p.x > W + 30) { parts[i] = spawn(false); continue; }
      var fade = Math.min(1, (H - p.y) / (H * .25)) * Math.min(1, p.y / (H * .2));
      var a = p.a * Math.max(0, fade) * (.7 + Math.sin(p.t * 3) * .3);
      ctx.fillStyle = "rgba(" + p.c + "," + (a * .18).toFixed(3) + ")";
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 4, 0, 6.283); ctx.fill();
      ctx.fillStyle = "rgba(" + p.c + "," + a.toFixed(3) + ")";
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
    }
  }
  function setMood(m) {
    if (!MOODS[m] || m === mood) return;
    mood = m;
    document.body.setAttribute("data-mood", m);
    if (ctx) {
      // eski parçacıklar yavaşça yenileriyle değişsin: bir kısmı hemen yeni türe geçer
      for (var i = 0; i < parts.length; i++) if (Math.random() < .5) parts[i] = spawn(true);
      fill();
    }
    if (window.AOTSound) window.AOTSound.setMood(m);
  }
  window.AOT_setMood = setMood;

  /* ---------------- parallax ---------------- */
  var scrollLayers = $$("[data-scroll]");
  var depthLayers = $$("[data-depth]");
  var plates = [];
  function parallax() {
    var sy = window.scrollY, vh = window.innerHeight;
    var mx = mouse.active ? mouse.nx : 0, my = mouse.active ? mouse.ny : 0;
    for (var i = 0; i < scrollLayers.length; i++) {
      var el = scrollLayers[i], f = parseFloat(el.getAttribute("data-scroll")) || 0;
      var dp = parseFloat(el.getAttribute("data-depth")) || 0;
      el.style.transform = "translate3d(" + (mx * dp).toFixed(1) + "px," + (sy * f + my * dp).toFixed(1) + "px,0)";
    }
    for (var j = 0; j < depthLayers.length; j++) {
      var e2 = depthLayers[j];
      if (e2.hasAttribute("data-scroll")) continue;
      var d = parseFloat(e2.getAttribute("data-depth")) || 0;
      e2.style.transform = "translate3d(" + (mx * d).toFixed(1) + "px," + (my * d).toFixed(1) + "px,0)";
    }
    for (var k = 0; k < plates.length; k++) {
      var r = plates[k].parentNode.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) continue;
      plates[k].style.transform = "translate3d(0," + (((r.top + r.height / 2) - vh / 2) * -.12 - r.height * .15).toFixed(1) + "px,0)";
    }
  }

  /* ---------------- ana döngü ---------------- */
  var running = false;
  function loop() {
    if (document.hidden) { running = false; return; }
    if (ctx) drawEmbers();
    if (!reduce) parallax();
    if (glow && mouse.active) {
      gx += (mouse.x - gx) * .12; gy += (mouse.y - gy) * .12;
      glow.style.transform = "translate3d(" + gx.toFixed(1) + "px," + gy.toFixed(1) + "px,0)";
    }
    requestAnimationFrame(loop);
  }
  function start() { if (!running && !reduce) { running = true; requestAnimationFrame(loop); } }
  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", start);

  /* ---------------- eğilme (tilt) ---------------- */
  function bindTilt(el, max) {
    if (!finePointer || reduce) return;
    el.addEventListener("pointermove", function (e) {
      var r = el.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      el.style.transform = "rotateY(" + ((px - .5) * max).toFixed(2) + "deg) rotateX(" + ((.5 - py) * max).toFixed(2) + "deg)";
      el.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
      el.style.setProperty("--my", (py * 100).toFixed(1) + "%");
    });
    el.addEventListener("pointerleave", function () { el.style.transform = ""; });
    el.style.transition = "transform .35s cubic-bezier(.2,.7,.2,1)";
  }

  /* ---------------- görünürken belirme ---------------- */
  function bindReveal(root) {
    var els = $$(".reveal", root);
    if (reduce || !("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------------- yardımcılar ---------------- */
  var BOOK = window.BOOK || { chapters: [], epigraph: [] };
  function watchUrl(ch) {
    var B = window.BOOK || {};
    return ch.watch || B.channel || "https://www.youtube.com/results?search_query=" + encodeURIComponent("Ashes of the Throne");
  }
  function watchLabel(ch) { return ch.watch ? "\u25B6 Watch " + ch.episode : "\u25B6 Watch the series on YouTube"; }
  window.AOT_watch = { url: watchUrl, label: watchLabel };

  function roman(n) { return ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"][n] || n; }
  function store(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function load(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }

  /* ---------------- karakter sözlüğü (metinde adlara dokununca kart) ---------------- */
  var CODEX = {
    seraphina: { name: "Seraphina Valtheris", title: "Empress of Aurelion", img: "seraphina", line: "The last princess of a conquered mountain kingdom, now Empress of the golden city.", first: [1, 1] },
    lucien:    { name: "Lucien Draven", title: "Emperor of Aurelion", img: "lucien", line: "Son of a conqueror, who ended his father's war.", first: [1, 2] },
    castor:    { name: "Castor Vane", title: "Royal Advisor of Aurelion", img: "castor", line: "Never hurried, never loud, never wrong about a figure.", first: [1, 3] },
    liora:     { name: "Liora", title: "Handmaiden to the Empress", img: "liora", line: "Quick, clever, and the first to feel when something is wrong.", first: [1, 4] },
    sebiam:    { name: "Sebiam", title: "Scholar of the sacred archive", img: "sebiam", line: "He read what no one was meant to read.", first: [1, 1] },
    maren:     { name: "Maren", title: "Healer of the North", img: "maren", line: "A healer who asks why about everything, carrying a box she cannot open.", first: [1, 1] },
    kael:      { name: "Kael Varyn", title: "King of the North", img: "kael", line: "He speaks little and shows less.", first: [2, 5] }
  };
  var NAMEMAP = { "Seraphina Valtheris": "seraphina", "Seraphina": "seraphina", "Lucien Draven": "lucien", "Lucien": "lucien",
    "Castor Vane": "castor", "Lord Castor": "castor", "Castor": "castor", "Liora": "liora", "Sebiam": "sebiam", "Maren": "maren", "Kael Varyn": "kael", "Kael": "kael" };
  var NAMERE = /\b(Seraphina Valtheris|Seraphina|Lucien Draven|Lucien|Castor Vane|Lord Castor|Castor|Liora|Sebiam|Maren|Kael Varyn|Kael)\b/g;
  function linkNames(html) {
    return html.split(/(<[^>]+>)/).map(function (part) {
      if (part.charAt(0) === "<") return part;
      return part.replace(NAMERE, function (m) { return '<button type="button" class="cx" data-c="' + NAMEMAP[m] + '">' + m + "</button>"; });
    }).join("");
  }
  function reachedVal() { return load("aot-reached") || 0; }
  function markReached(chn, sec) { var v = chn * 100 + sec; if (v > reachedVal()) store("aot-reached", v); }
  function isUnlocked(key) { var f = CODEX[key].first; return load("aot-reveal-all") || reachedVal() >= f[0] * 100 + f[1]; }
  window.AOT_reached = reachedVal;
  var pop = null;
  function closePop() { if (pop) { pop.remove(); pop = null; } }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".cx");
    if (!b) { if (pop && !(e.target.closest && e.target.closest(".cx-pop"))) closePop(); return; }
    e.stopPropagation();
    var c = CODEX[b.getAttribute("data-c")]; if (!c) return;
    closePop();
    pop = document.createElement("div"); pop.className = "cx-pop"; pop.setAttribute("role", "dialog");
    pop.innerHTML = '<img src="' + IMG + c.img + '.webp" alt=""><div><div class="eyebrow">' + c.title + "</div><h4>" + c.name + "</h4><p>" + c.line + '</p><a href="characters.html">All characters \u2192</a></div>';
    document.body.appendChild(pop);
    var r = b.getBoundingClientRect(), pw = Math.min(330, window.innerWidth - 24);
    pop.style.width = pw + "px";
    pop.style.left = Math.max(12, Math.min(window.innerWidth - pw - 12, r.left + r.width / 2 - pw / 2)) + "px";
    var top = r.bottom + 10; if (top + 170 > window.innerHeight) top = r.top - 180;
    pop.style.top = Math.max(12, top) + "px";
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closePop(); });
  window.addEventListener("scroll", closePop, { passive: true });

  /* ================= SAYFALAR ================= */

  if (page === "home") {
    var list = $("#chapter-list");
    if (list) {
      list.innerHTML = BOOK.chapters.map(function (c) {
        return '<a class="ch-card reveal" href="read.html?ch=' + c.n + '">' +
          '<div class="img"><img src="' + IMG + c.hero + '.webp" alt="" loading="lazy"></div>' +
          '<div class="body"><div class="num">CHAPTER ' + roman(c.n) + " · " + c.episode.toUpperCase() + "</div>" +
          "<h3>" + c.title + "</h3><p>" + c.blurb + "</p>" +
          '<div class="meta"><span>' + c.minutes + " min read</span><span>" + c.words.toLocaleString("en") + " words</span></div></div></a>";
      }).join("") +
        '<div class="ch-card soon reveal"><div class="body"><div class="num">CHAPTER III</div><h3>Coming soon</h3><p>The story continues with the next episode.</p></div></div>';
      $$(".ch-card", list).forEach(function (c) { bindTilt(c, 6); });
    }
    var pos = load("aot-pos");
    var cont = $("#continue");
    if (cont && pos && pos.ch && pos.r > .03 && pos.r < .97) {
      var cc = BOOK.chapters.filter(function (c) { return c.n === pos.ch; })[0];
      if (cc) cont.innerHTML = 'Continue reading: <a href="read.html?ch=' + cc.n + '#resume">Chapter ' + roman(cc.n) + " · " + cc.title + "</a> (" + Math.round(pos.r * 100) + "%)";
    }
    var ep = $("#epigraph");
    if (ep) ep.innerHTML = BOOK.epigraph.map(function (l) { return "<p>" + l + "</p>"; }).join("");
  }

  if (page === "read") {
    var params = new URLSearchParams(location.search);
    var n = parseInt(params.get("ch") || "1", 10);
    var ch = BOOK.chapters.filter(function (c) { return c.n === n; })[0] || BOOK.chapters[0];
    if (ch) {
      document.title = "Chapter " + roman(ch.n) + " · " + ch.title + " · Ashes of the Throne";
      var hero = $("#ch-hero");
      hero.innerHTML = '<div class="layer" data-scroll=".35" style="background-image:url(' + IMG + ch.hero + '.webp)"></div>' +
        '<div class="inner"><div class="eyebrow">Chapter ' + roman(ch.n) + " · " + ch.episode + "</div><h1>" + ch.title + "</h1>" +
        '<div class="meta">' + ch.minutes + " min read</div></div>";
      var html = "";
      ch.sections.forEach(function (s, i) {
        var plate = ch.plates && ch.plates[i];
        html += '<section class="sec" id="s' + (i + 1) + '">';
        var loop = ch.loops && ch.loops[i];
        if (plate && i > 0) html += '<div class="plate reveal">' + (loop
          ? '<video muted loop playsinline preload="none" poster="assets/video/' + loop + '.webp" data-src="assets/video/' + loop + '.mp4" aria-hidden="true"></video>'
          : '<img src="' + IMG + plate + '.webp" alt="" loading="lazy">') + "</div>";
        if (s.label) html += '<div class="sec-mark">' + s.label + "</div>";
        html += '<div class="sec-body">' + linkNames(s.html) + "</div></section>";
      });
      $("#reader").innerHTML = html;
      var prev = BOOK.chapters.filter(function (c) { return c.n === ch.n - 1; })[0];
      var next = BOOK.chapters.filter(function (c) { return c.n === ch.n + 1; })[0];
      $("#end").innerHTML = '<div class="end-card reveal"><div class="eyebrow">End of Chapter ' + roman(ch.n) + "</div>" +
        (ch.watch ? "<h3>Watch this episode</h3><p class=\"lede\" style=\"margin:0 auto\">" + ch.episode + " of the Ashes of the Throne series tells this chapter on screen.</p>"
          : "<h3>See it on screen</h3><p class=\"lede\" style=\"margin:0 auto\">The Ashes of the Throne series is arriving on YouTube, Short by Short. The full " + ch.episode + " is coming soon.</p>") +
        '<div class="cta"><a class="btn" href="' + watchUrl(ch) + '" target="_blank" rel="noopener">' + watchLabel(ch) + "</a>" +
        (next ? '<a class="btn ghost" href="read.html?ch=' + next.n + '">Next: ' + next.title + "</a>" : '<a class="btn ghost" href="index.html#chapters">All chapters</a>') +
        "</div></div>" +
        '<div class="ch-nav">' + (prev ? '<a href="read.html?ch=' + prev.n + '">← ' + prev.title + "</a>" : "<span></span>") +
        '<a href="index.html#chapters">Contents</a>' + (next ? '<a href="read.html?ch=' + next.n + '">' + next.title + " →</a>" : "<span></span>") + "</div>";
      scrollLayers = $$("[data-scroll]");
      plates = reduce ? [] : $$(".plate img, .plate video");
      window.AOT_CH = ch;
      // hareketli sahneler: yalnız görünürken oynar (hareket azaltmada yalnız poster)
      if (!reduce && "IntersectionObserver" in window) {
        var vo = new IntersectionObserver(function (es) {
          es.forEach(function (en) {
            var v = en.target;
            if (en.isIntersecting) { if (!v.src) v.src = v.getAttribute("data-src"); var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }
            else if (!v.paused) v.pause();
          });
        }, { rootMargin: "100px" });
        $$(".plate video").forEach(function (v) { vo.observe(v); });
      }

      // sahneye göre atmosfer (yağmur, altın toz, mum, kar...)
      var moods = ch.moods || [];
      if (moods[0]) setMood(moods[0]);
      if ("IntersectionObserver" in window && moods.length) {
        var secs = $$(".sec", $("#reader"));
        var mo = new IntersectionObserver(function (es) {
          es.forEach(function (en) {
            if (en.isIntersecting) { var i = secs.indexOf(en.target); if (moods[i]) setMood(moods[i]); markReached(ch.n, i + 1); }
          });
        }, { rootMargin: "-45% 0px -45% 0px" });
        secs.forEach(function (x) { mo.observe(x); });
      }

      // yazı boyu
      var size = load("aot-size") || 1.24;
      function setSize(v) { size = Math.max(1, Math.min(1.6, v)); document.documentElement.style.setProperty("--read-size", size + "rem"); store("aot-size", size); document.dispatchEvent(new Event("aot-size")); }
      setSize(size);
      $("#smaller").onclick = function () { setSize(size - .08); };
      $("#bigger").onclick = function () { setSize(size + .08); };
      $("#totop").onclick = function () { window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); };

      // ilerleme
      var bar = $(".progress"), reader = $("#reader"), saveT = 0;
      function prog() {
        var r = reader.getBoundingClientRect();
        var total = r.height - window.innerHeight * .6;
        var p = Math.max(0, Math.min(1, -r.top / (total || 1)));
        bar.style.transform = "scaleX(" + p.toFixed(4) + ")";
        clearTimeout(saveT);
        saveT = setTimeout(function () { store("aot-pos", { ch: ch.n, r: p }); }, 400);
      }
      window.addEventListener("scroll", prog, { passive: true });
      var jump = /^#s(\d+)$/.exec(location.hash);
      if (jump && $("#s" + jump[1])) setTimeout(function () { $("#s" + jump[1]).scrollIntoView({ behavior: "instant" }); }, 60);
      if (location.hash === "#resume") {
        var pp = load("aot-pos");
        if (pp && pp.ch === ch.n) setTimeout(function () {
          var r = reader.getBoundingClientRect();
          window.scrollTo({ top: window.scrollY + r.top + (r.height - window.innerHeight * .6) * pp.r, behavior: "instant" });
        }, 60);
      }
      prog();
      document.addEventListener("keydown", function (e) {
        if (e.target.tagName === "INPUT") return;
        if (e.key === "ArrowRight" && next && e.altKey) location.href = "read.html?ch=" + next.n;
        if (e.key === "ArrowLeft" && prev && e.altKey) location.href = "read.html?ch=" + prev.n;
      });
    }
  }

  if (page === "characters") {
    function paintLocks() {
      $$(".char").forEach(function (c) {
        var k = c.getAttribute("data-key"); if (!k || !CODEX[k]) return;
        var lock = !isUnlocked(k);
        c.classList.toggle("locked", lock);
        var m = $(".lock-msg", c);
        if (m) m.textContent = "Appears in Chapter " + roman(CODEX[k].first[0]);
      });
      var any = $$(".char.locked").length;
      var rb = $("#reveal-all"); if (rb) rb.hidden = !any;
    }
    paintLocks();
    var rab = $("#reveal-all");
    if (rab) rab.addEventListener("click", function () { store("aot-reveal-all", true); paintLocks(); });
    $$(".char").forEach(function (c) {
      bindTilt(c, 10);
      function toggle() { if (c.classList.contains("locked")) return; c.classList.toggle("open"); c.setAttribute("aria-pressed", c.classList.contains("open")); }
      c.addEventListener("click", toggle);
      c.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } });
    });
  }

  if (page === "world") {
    var REALMS = window.REALMS || [];
    var wrap = $("#map"), info = $("#realm-info"), lst = $("#realm-list");
    function show(i) {
      var r = REALMS[i];
      info.innerHTML = '<span class="eyebrow">' + r.sub + "</span><h3>" + r.name + "</h3><p>" + r.text + "</p>";
      $$(".pin", wrap).forEach(function (p, j) { p.classList.toggle("active", i === j); });
      $$("button", lst).forEach(function (b, j) { b.classList.toggle("active", i === j); });
    }
    REALMS.forEach(function (r, i) {
      var b = document.createElement("button");
      b.className = "pin"; b.style.left = r.x + "%"; b.style.top = r.y + "%";
      b.setAttribute("aria-label", r.name);
      b.addEventListener("click", function () { show(i); });
      if (finePointer) b.addEventListener("mouseenter", function () { show(i); });
      wrap.appendChild(b);
      var l = document.createElement("button");
      l.textContent = r.name; l.addEventListener("click", function () { show(i); });
      lst.appendChild(l);
    });
    if (REALMS.length) show(0);
    // Maren'in yolu: okunan kısımlar kadar çizilir (yer yaklaşık; harita metinden)
    var J = [
      { x: 35.2, y: 15.6, side: "l", at: 101, t: "The holy city", d: "Chapter I \u00b7 she runs from the city with the box" },
      { x: 41.6, y: 17.8, side: "r", at: 101, t: "The forest", d: "Chapter I \u00b7 the night escape" },
      { x: 44.6, y: 24.2, side: "l", at: 202, t: "The old bridge", d: "Chapter II \u00b7 she hides as riders pass" },
      { x: 46.8, y: 30.2, side: "l", at: 202, t: "The southern valley", d: "Chapter II \u00b7 she turns south and walks" }
    ];
    var reached = window.AOT_reached ? window.AOT_reached() : 0;
    var shown = J.filter(function (p) { return reached >= p.at; });
    var svgNS = "http://www.w3.org/2000/svg";
    var jsvg = document.createElementNS(svgNS, "svg");
    jsvg.setAttribute("class", "journey"); jsvg.setAttribute("viewBox", "0 0 100 100"); jsvg.setAttribute("preserveAspectRatio", "none"); jsvg.setAttribute("aria-hidden", "true");
    function pathOf(pts) { return pts.map(function (p, i) { return (i ? "L" : "M") + p.x + " " + p.y; }).join(" "); }
    if (shown.length > 1) {
      var jp = document.createElementNS(svgNS, "path"); jp.setAttribute("d", pathOf(shown)); jp.setAttribute("class", "j-line"); jp.setAttribute("pathLength", "1"); jsvg.appendChild(jp);
    }
    if (shown.length === J.length) {
      var last = J[J.length - 1], jq = document.createElementNS(svgNS, "path");
      jq.setAttribute("d", "M" + last.x + " " + last.y + " L51.9 37.2"); jq.setAttribute("class", "j-next"); jsvg.appendChild(jq);
    }
    wrap.appendChild(jsvg);
    shown.forEach(function (p) {
      var m = document.createElement("span"); m.className = "j-dot" + (p.side === "l" ? " l" : ""); m.style.left = p.x + "%"; m.style.top = p.y + "%";
      m.innerHTML = "<b>" + p.t + "</b><small>" + p.d + "</small>"; wrap.appendChild(m);
    });
    var jn = document.createElement("p"); jn.className = "journey-note";
    jn.textContent = shown.length ? "The ember line is Maren\u2019s road so far. It grows as you read." : "Read Chapter I, and Maren\u2019s road will appear on this map.";
    wrap.parentNode.insertBefore(jn, wrap.nextSibling);
  }

  /* ---------------- atmosfer katmanı ---------------- */
  var atm = document.createElement("div"); atm.id = "atmos"; atm.setAttribute("aria-hidden", "true");
  document.body.insertBefore(atm, document.body.firstChild);
  if (!document.body.getAttribute("data-mood")) document.body.setAttribute("data-mood", mood);

  /* ---------------- ses düğmesi ---------------- */
  var S = window.AOTSound;
  if (header && S && S.supported) {
    var sb = document.createElement("button");
    sb.className = "sound-btn"; sb.type = "button";
    // ana sayfa teması (Flow Music, "Ashes of the Throne"): ses açıkken çalar, kapanınca susar
    var theme = null, themeT = 0;
    function themeSync(on) {
      if (page !== "home") return;
      if (!theme) { theme = new Audio("assets/audio/ana-tema.mp3"); theme.loop = true; theme.volume = 0; }
      cancelAnimationFrame(themeT);
      var from = theme.volume, to = on ? .55 : 0, t0 = performance.now(), ms = on ? 3000 : 900;
      if (on && theme.paused) { var pr = theme.play(); if (pr && pr.catch) pr.catch(function () {}); }
      (function step(now) {
        var k = Math.min(1, (now - t0) / ms); theme.volume = from + (to - from) * k;
        if (k < 1) themeT = requestAnimationFrame(step); else if (!on) theme.pause();
      })(t0);
    }
    function paint() { var o = S.isOn(); themeSync(o); sb.classList.toggle("on", o); sb.setAttribute("aria-pressed", o); sb.setAttribute("aria-label", o ? "Sound off" : "Sound on"); sb.innerHTML = '<span class="bars"><i></i><i></i><i></i></span><span class="lbl">' + (o ? "Sound" : "Silent") + "</span>"; }
    window.AOT_paintSound = paint;
    sb.addEventListener("click", function () { if (S.isOn()) S.disable(); else { S.setMood(mood); S.enable(); } paint(); });
    header.appendChild(sb); paint();
    // önceki sayfada ses açıksa, ilk dokunuşta yeniden aç (tarayıcı izni gereği)
    if (S.wanted()) {
      var resume = function () { S.setMood(mood); S.enable(); paint(); window.removeEventListener("pointerdown", resume); window.removeEventListener("keydown", resume); };
      window.addEventListener("pointerdown", resume); window.addEventListener("keydown", resume);
    }
    window.AOT_paintSound = paint;
  }

  /* ---------------- sayfa geçişi (mürekkep gibi kararma) ---------------- */
  document.body.classList.add("entering");
  requestAnimationFrame(function () { requestAnimationFrame(function () { document.body.classList.remove("entering"); }); });
  if (!reduce) document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a || a.target === "_blank" || e.metaKey || e.ctrlKey || e.shiftKey) return;
    var href = a.getAttribute("href");
    if (!href || href.charAt(0) === "#" || /^https?:/i.test(href) || href.indexOf("#") > 0 && href.split("#")[0] === location.pathname.split("/").pop()) return;
    e.preventDefault();
    document.body.classList.add("leaving");
    setTimeout(function () { location.href = href; }, 520);
  });
  window.addEventListener("pageshow", function (e) { if (e.persisted) document.body.classList.remove("leaving"); });

  /* ---------------- giriş geçidi (yalnız kapak, oturumda bir kez) ---------------- */
  var gate = $("#gate");
  if (gate) {
    var seen = false;
    try { seen = sessionStorage.getItem("aot-gate") === "1"; } catch (e) {}
    if (seen || location.hash) { gate.remove(); }
    else {
      document.documentElement.classList.add("gated");
      var lines = $$(".gate-line", gate);
      lines.forEach(function (l, i) { l.style.animationDelay = (reduce ? 0 : 0.8 + i * 1.7) + "s"; });
      var enter = function (withSound) {
        try { sessionStorage.setItem("aot-gate", "1"); } catch (e) {}
        if (withSound && S && S.supported) { S.setMood(mood); S.enable(); if (window.AOT_paintSound) window.AOT_paintSound(); }
        gate.classList.add("open");
        document.documentElement.classList.remove("gated");
        document.body.classList.add("arrived");
        setTimeout(function () { gate.remove(); }, reduce ? 0 : 1700);
      };
      $("#enter", gate).addEventListener("click", function () { enter(false); });
      $("#enter-sound", gate).addEventListener("click", function () { enter(true); });
      $("#enter", gate).focus({ preventScroll: true });
    }
  }

  bindReveal(document);
  $$(".tilt").forEach(function (t) { bindTilt(t, 8); });
  resize();
  start();
})();
