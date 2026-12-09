/* Ortam sesi: dosya yok, hepsi Web Audio ile üretilir. Varsayılan kapalı; yalnız tıklamayla açılır. */
(function () {
  "use strict";
  var AC = window.AudioContext || window.webkitAudioContext;
  var ctx = null, master = null, layers = {}, mood = "embers", on = false, timers = [];

  function noiseBuffer(kind) {
    var len = ctx.sampleRate * 4, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0), last = 0;
    for (var i = 0; i < len; i++) {
      var w = Math.random() * 2 - 1;
      if (kind === "brown") { last = (last + .02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w;
    }
    return buf;
  }
  function loop(buf) { var s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.start(); return s; }
  function gainNode(v) { var g = ctx.createGain(); g.gain.value = v; return g; }
  function filt(type, f, q) { var b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; if (q) b.Q.value = q; return b; }

  function build() {
    ctx = new AC();
    master = gainNode(0); master.connect(ctx.destination);
    var white = noiseBuffer("white"), brown = noiseBuffer("brown");

    // yağmur
    layers.rain = gainNode(0);
    loop(white).connect(filt("highpass", 500)).connect(filt("lowpass", 5200)).connect(layers.rain);
    // rüzgâr (LFO ile nefes alan bant)
    layers.wind = gainNode(0);
    var bp = filt("bandpass", 420, .8);
    var lfo = ctx.createOscillator(), lfoG = gainNode(220); lfo.frequency.value = .07; lfo.connect(lfoG).connect(bp.frequency); lfo.start();
    loop(brown).connect(bp).connect(layers.wind);
    // ateş / mum (alçak gürültü)
    layers.fire = gainNode(0);
    loop(brown).connect(filt("lowpass", 380)).connect(layers.fire);
    // oda / şehir uğultusu
    layers.room = gainNode(0);
    loop(brown).connect(filt("bandpass", 260, .5)).connect(layers.room);
    // derin uğultu (zindan)
    layers.drone = gainNode(0);
    [55, 82.5].forEach(function (f) { var o = ctx.createOscillator(); o.type = "sine"; o.frequency.value = f; o.connect(layers.drone); o.start(); });

    Object.keys(layers).forEach(function (k) { layers[k].connect(master); });
    schedule();
  }

  // ara sıra sesler: çıtırtı, çan, damla
  function crackle() {
    var t = ctx.currentTime, b = ctx.createBufferSource(), len = Math.floor(ctx.sampleRate * .02);
    var buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    b.buffer = buf; var g = gainNode(.25 + Math.random() * .35); b.connect(filt("highpass", 1200)).connect(g).connect(master); b.start(t);
  }
  function bell() {
    var t = ctx.currentTime, base = [196, 233, 262][Math.floor(Math.random() * 3)];
    [1, 2.4, 3.01, 4.2].forEach(function (m, i) {
      var o = ctx.createOscillator(), g = gainNode(0); o.frequency.value = base * m;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.05 / (i + 1), t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + 6 - i);
      o.connect(g).connect(master); o.start(t); o.stop(t + 6.5);
    });
  }
  function drip() {
    var t = ctx.currentTime, o = ctx.createOscillator(), g = gainNode(0);
    o.frequency.setValueAtTime(1400 + Math.random() * 500, t); o.frequency.exponentialRampToValueAtTime(380, t + .12);
    g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.0001, t + .25);
    o.connect(g).connect(master); o.start(t); o.stop(t + .3);
  }
  function every(fn, min, max, when) {
    (function tick() {
      timers.push(setTimeout(function () { if (on && when()) fn(); tick(); }, min + Math.random() * (max - min)));
    })();
  }
  function schedule() {
    every(crackle, 120, 900, function () { return mood === "candle" || mood === "embers" || mood === "dungeon"; });
    every(bell, 14000, 30000, function () { return mood === "gold" || mood === "sunset"; });
    every(drip, 1800, 5200, function () { return mood === "dungeon"; });
  }

  var MIX = { // katman: rain, wind, fire, room, drone
    rain:    [.22, .05, 0, 0, 0],
    night:   [0, .16, .02, 0, 0],
    snow:    [0, .24, .05, 0, 0],
    gold:    [0, 0, 0, .10, 0],
    sunset:  [0, .03, 0, .07, 0],
    candle:  [0, .02, .10, 0, .02],
    dungeon: [0, .03, .04, 0, .05],
    embers:  [0, .05, .08, 0, 0]
  };
  function apply(fade) {
    if (!ctx) return;
    var m = MIX[mood] || MIX.embers, names = ["rain", "wind", "fire", "room", "drone"], t = ctx.currentTime;
    names.forEach(function (n, i) { layers[n].gain.cancelScheduledValues(t); layers[n].gain.setTargetAtTime(m[i], t, fade || 1.2); });
  }

  window.AOTSound = {
    supported: !!AC,
    isOn: function () { return on; },
    enable: function () {
      if (!AC) return;
      if (!ctx) build();
      if (ctx.state === "suspended") ctx.resume();
      on = true; master.gain.setTargetAtTime(.9, ctx.currentTime, .8); apply(.6);
      try { localStorage.setItem("aot-sound", "1"); } catch (e) {}
    },
    disable: function () {
      on = false;
      if (ctx) master.gain.setTargetAtTime(0, ctx.currentTime, .4);
      try { localStorage.setItem("aot-sound", "0"); } catch (e) {}
    },
    setMood: function (m) { mood = m; apply(); },
    wanted: function () { try { return localStorage.getItem("aot-sound") === "1"; } catch (e) { return false; } }
  };
})();
