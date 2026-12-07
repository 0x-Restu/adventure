/* ==========================================================
   game-audio.js  —  Audio engine untuk Didactical Game (DGS)
   - Semua suara DIBUAT LANGSUNG lewat Web Audio API
     (tanpa file mp3/wav, tanpa internet, ukuran sangat kecil)
   - SFX: click, hover, dragStart, dragOver, drop, snap, cancel,
          correct, wrong, hint, star, unlock, whoosh, complete
   - Backsound: musik loop prosedural, 3 tema
          'adventure' (misi), 'quest' (misi seru), 'calm' (Reflection)
   - Otomatis menangkap klik tombol & drag-drop (HTML5 dan pointer)
   Pemakaian: <script src="game-audio.js"></script> sebelum </body>
   ========================================================== */
(function (global) {
  'use strict';

  var STORE = 'dgs_audio_v1';
  var S = {
    ctx: null, sfx: null, music: null, noiseBuf: null,
    sfxOn: true, musicOn: true, sfxVol: 0.8, musicVol: 0.3,
    theme: 'adventure', ready: false,
    opts: { autoBind: true, autoUI: true, hover: false }
  };

  /* ---------- simpan pengaturan ---------- */
  function load() {
    try {
      var o = JSON.parse(localStorage.getItem(STORE) || '{}');
      ['sfxOn', 'musicOn', 'sfxVol', 'musicVol', 'theme'].forEach(function (k) {
        if (o[k] !== undefined) S[k] = o[k];
      });
    } catch (e) {}
  }
  function save() {
    try {
      localStorage.setItem(STORE, JSON.stringify({
        sfxOn: S.sfxOn, musicOn: S.musicOn, sfxVol: S.sfxVol,
        musicVol: S.musicVol, theme: S.theme
      }));
    } catch (e) {}
  }

  /* ---------- dasar audio ---------- */
  function mf(m) { return 440 * Math.pow(2, (m - 69) / 12); } // MIDI -> Hz

  function ensure() {
    if (S.ctx) return S.ctx;
    var AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) return null;
    var c = S.ctx = new AC();
    var comp = c.createDynamicsCompressor();
    S.sfx = c.createGain();
    S.music = c.createGain();
    S.sfx.gain.value = S.sfxOn ? S.sfxVol : 0;
    S.music.gain.value = 0;
    S.sfx.connect(comp);
    S.music.connect(comp);
    comp.connect(c.destination);
    // buffer noise untuk efek desir/ketukan
    var len = c.sampleRate * 1;
    S.noiseBuf = c.createBuffer(1, len, c.sampleRate);
    var d = S.noiseBuf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return c;
  }

  function tone(o) {
    var c = S.ctx; if (!c) return;
    var t0 = c.currentTime + (o.t || 0);
    var osc = c.createOscillator(), g = c.createGain();
    var d = o.d || 0.15, a = o.a || 0.005, v = o.v || 0.3;
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(o.f, t0);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t0 + d);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(v, t0 + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    var out = g;
    if (o.lp) {
      var f = c.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = o.lp;
      osc.connect(f); f.connect(g);
    } else {
      osc.connect(g);
    }
    g.connect(o.dest || S.sfx);
    osc.start(t0); osc.stop(t0 + d + 0.05);
  }

  function noise(o) {
    var c = S.ctx; if (!c) return;
    var t0 = c.currentTime + (o.t || 0), d = o.d || 0.1;
    var src = c.createBufferSource(), g = c.createGain();
    var f = c.createBiquadFilter();
    src.buffer = S.noiseBuf;
    f.type = o.ftype || 'bandpass';
    f.frequency.setValueAtTime(o.f || 1500, t0);
    if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t0 + d);
    f.Q.value = o.q || 1;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(o.v || 0.2, t0 + (o.a || 0.01));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    src.connect(f); f.connect(g); g.connect(o.dest || S.sfx);
    src.start(t0); src.stop(t0 + d + 0.05);
  }

  /* ---------- definisi SFX ---------- */
  var FX = {
    // tombol biasa: "pop" ceria
    click: function () {
      tone({ f: 620, to: 920, d: 0.07, type: 'triangle', v: 0.35 });
      tone({ f: 1240, d: 0.05, type: 'sine', v: 0.12, t: 0.01 });
    },
    // kursor lewat tombol (opsional, sangat halus)
    hover: function () { tone({ f: 540, d: 0.04, type: 'sine', v: 0.08 }); },
    // mulai mengangkat/menarik objek
    dragStart: function () {
      tone({ f: 330, to: 660, d: 0.12, type: 'triangle', v: 0.3 });
      noise({ f: 1800, to: 4200, d: 0.1, v: 0.05, q: 2 });
    },
    // melewati area drop (tick halus)
    dragOver: function () { tone({ f: 760, d: 0.03, type: 'sine', v: 0.1 }); },
    // dilepas (netral, bukan benar/salah): "tuk"
    drop: function () {
      tone({ f: 200, to: 110, d: 0.14, type: 'sine', v: 0.55 });
      noise({ f: 900, d: 0.05, v: 0.12, q: 1.2 });
    },
    // masuk tepat ke slot: tuk + denting manis
    snap: function () {
      FX.drop();
      tone({ f: mf(79), d: 0.25, type: 'sine', v: 0.25, t: 0.05 });
      tone({ f: mf(84), d: 0.35, type: 'sine', v: 0.2, t: 0.1 });
    },
    // dilepas di luar area / dibatalkan: kembali meluncur
    cancel: function () {
      tone({ f: 520, to: 260, d: 0.16, type: 'triangle', v: 0.25 });
      noise({ f: 2500, to: 700, d: 0.16, v: 0.06, q: 1.5 });
    },
    // jawaban benar: arpeggio naik C-E-G-C
    correct: function () {
      [72, 76, 79, 84].forEach(function (m, i) {
        tone({ f: mf(m), d: 0.3, type: 'triangle', v: 0.32, t: i * 0.09 });
        tone({ f: mf(m + 12), d: 0.2, type: 'sine', v: 0.08, t: i * 0.09 });
      });
    },
    // jawaban salah: dua nada turun yang lembut (tidak menakutkan)
    wrong: function () {
      tone({ f: 330, to: 262, d: 0.22, type: 'sawtooth', v: 0.16, lp: 900 });
      tone({ f: 262, to: 196, d: 0.3, type: 'sawtooth', v: 0.16, lp: 800, t: 0.16 });
    },
    // petunjuk / hint muncul: lonceng kecil
    hint: function () {
      tone({ f: mf(88), d: 0.5, type: 'sine', v: 0.18 });
      tone({ f: mf(95), d: 0.6, type: 'sine', v: 0.1, t: 0.08 });
    },
    // bintang diperoleh: gemerlap
    star: function () {
      [91, 95, 98, 103].forEach(function (m, i) {
        tone({ f: mf(m), d: 0.4, type: 'sine', v: 0.16, t: i * 0.06 });
      });
    },
    // pintu/misi/chamber terbuka
    unlock: function () {
      tone({ f: 200, to: 800, d: 0.45, type: 'triangle', v: 0.22, lp: 2500 });
      noise({ f: 400, to: 5000, d: 0.45, v: 0.07, q: 0.8 });
      tone({ f: mf(84), d: 0.5, type: 'sine', v: 0.2, t: 0.4 });
    },
    // transisi antar scene
    whoosh: function () {
      noise({ f: 300, to: 3500, d: 0.35, v: 0.14, q: 0.7, a: 0.12 });
    },
    // misi/episode selesai: fanfare
    complete: function () {
      var seq = [[72, 0], [72, 0.12], [72, 0.24], [76, 0.4], [79, 0.6], [84, 0.85]];
      seq.forEach(function (n) {
        tone({ f: mf(n[0]), d: n[0] === 84 ? 0.9 : 0.22, type: 'triangle', v: 0.3, t: n[1] });
        tone({ f: mf(n[0] - 12), d: n[0] === 84 ? 0.9 : 0.22, type: 'sine', v: 0.18, t: n[1] });
      });
      [60, 64, 67, 72].forEach(function (m) {
        tone({ f: mf(m), d: 1.2, type: 'sine', v: 0.1, t: 0.85, a: 0.05 });
      });
    }
  };

  function play(name) {
    if (!S.sfxOn || !FX[name]) return;
    if (!ensure()) return;
    if (S.ctx.state === 'suspended') S.ctx.resume();
    FX[name]();
  }

  /* ---------- BACKSOUND (musik prosedural) ---------- */
  // chord = [bass, nada1, nada2, nada3] (MIDI)
  var C = { C: [36, 60, 64, 67], Am: [33, 57, 60, 64], F: [29, 53, 57, 60],
            G: [31, 55, 59, 62], Dm: [38, 62, 65, 69], Em: [40, 59, 62, 67] };
  var PENTA = [60, 62, 64, 67, 69, 72, 74, 76];

  var THEMES = {
    adventure: { bpm: 100, prog: [C.C, C.Am, C.F, C.G], arp: [0, 1, 2, 1, 0, 1, 2, 1], melody: 0.45, bass: true },
    quest:     { bpm: 116, prog: [C.Am, C.F, C.C, C.G], arp: [0, 1, 2, 1, 2, 1, 0, 1], melody: 0.55, bass: true },
    calm:      { bpm: 72,  prog: [C.F, C.C, C.Dm, C.G], arp: [0, null, 1, null, 2, null, 1, null], melody: 0.25, bass: false }
  };

  var M = { timer: null, next: 0, step: 0 };

  function playStep(step, t) {
    var th = THEMES[S.theme] || THEMES.adventure;
    var bar = Math.floor(step / 8) % th.prog.length;
    var s8 = step % 8;
    var ch = th.prog[bar];
    var c = S.ctx, off = t - c.currentTime;
    var beat = 60 / th.bpm;

    if (s8 === 0) {
      // pad (akor panjang, lembut)
      [1, 2, 3].forEach(function (i) {
        tone({ f: mf(ch[i]), d: beat * 4.2, a: 0.4, type: 'triangle', v: 0.07, t: off, lp: 1200, dest: S.music });
      });
      if (th.bass) tone({ f: mf(ch[0]), d: beat * 1.8, a: 0.02, type: 'sine', v: 0.22, t: off, dest: S.music });
    }
    if (th.bass && s8 === 4) {
      tone({ f: mf(ch[0] + 7), d: beat * 1.2, a: 0.02, type: 'sine', v: 0.15, t: off, dest: S.music });
    }
    // arpeggio (petikan)
    var ai = th.arp[s8];
    if (ai !== null && ai !== undefined) {
      tone({ f: mf(ch[1 + ai] + 12), d: beat * 0.9, a: 0.005, type: 'triangle', v: 0.09, t: off, lp: 2600, dest: S.music });
    }
    // melodi lonceng acak pentatonik
    if ((s8 === 0 || s8 === 3 || s8 === 6) && Math.random() < th.melody) {
      var n = PENTA[Math.floor(Math.random() * PENTA.length)];
      tone({ f: mf(n + 12), d: beat * 1.6, a: 0.01, type: 'sine', v: 0.075, t: off, dest: S.music });
      tone({ f: mf(n + 12), d: beat * 1.6, a: 0.01, type: 'sine', v: 0.03, t: off + beat * 0.75, dest: S.music });
    }
  }

  function scheduler() {
    var th = THEMES[S.theme] || THEMES.adventure;
    var c = S.ctx;
    while (M.next < c.currentTime + 0.3) {
      playStep(M.step, M.next);
      M.next += 60 / th.bpm / 2;      // 1 langkah = not 1/8
      M.step = (M.step + 1) % 32;     // 4 bar
    }
  }

  function startMusic() {
    if (!ensure()) return;
    if (S.ctx.state === 'suspended') S.ctx.resume();
    S.music.gain.cancelScheduledValues(S.ctx.currentTime);
    S.music.gain.setTargetAtTime(S.musicOn ? S.musicVol : 0, S.ctx.currentTime, 0.4);
    if (M.timer) return;
    M.next = S.ctx.currentTime + 0.1; M.step = 0;
    M.timer = setInterval(scheduler, 60);
  }

  function stopMusic() {
    if (!S.ctx || !M.timer) return;
    S.music.gain.setTargetAtTime(0, S.ctx.currentTime, 0.2);
    var t = M.timer; M.timer = null;
    setTimeout(function () { clearInterval(t); }, 700);
  }

  /* ---------- API publik ---------- */
  var API = {
    play: play,
    correct: function () { play('correct'); },
    wrong: function () { play('wrong'); },
    music: {
      start: function () { if (S.musicOn) startMusic(); },
      stop: stopMusic
    },
    setTheme: function (name) {
      if (!THEMES[name]) return;
      S.theme = name; save();
      if (M.timer) { M.step = 0; M.next = S.ctx.currentTime + 0.15; }
    },
    toggleMusic: function (on) {
      S.musicOn = (on === undefined) ? !S.musicOn : !!on; save();
      if (S.musicOn) startMusic(); else if (S.ctx) S.music.gain.setTargetAtTime(0, S.ctx.currentTime, 0.2);
      updateUI(); return S.musicOn;
    },
    toggleSfx: function (on) {
      S.sfxOn = (on === undefined) ? !S.sfxOn : !!on; save();
      if (S.ctx) S.sfx.gain.value = S.sfxOn ? S.sfxVol : 0;
      updateUI(); return S.sfxOn;
    },
    setVolume: function (kind, v) {
      v = Math.max(0, Math.min(1, v));
      if (kind === 'music') { S.musicVol = v; if (S.ctx && S.musicOn) S.music.gain.setTargetAtTime(v, S.ctx.currentTime, 0.1); }
      else { S.sfxVol = v; if (S.ctx && S.sfxOn) S.sfx.gain.value = v; }
      save();
    },
    state: function () { return { sfxOn: S.sfxOn, musicOn: S.musicOn, theme: S.theme }; }
  };

  /* ---------- UI tombol suara ---------- */
  var ui = {};
  function mkBtn(id, onclick) {
    var b = document.createElement('button');
    b.id = id; b.type = 'button'; b.setAttribute('data-sfx', 'none');
    b.style.cssText = 'width:46px;height:46px;border-radius:50%;border:3px solid #fff;' +
      'background:var(--audio-btn-bg,#2e9e5b);color:#fff;font-size:20px;cursor:pointer;' +
      'box-shadow:0 3px 8px rgba(0,0,0,.25);line-height:1;padding:0;';
    b.addEventListener('click', function () { onclick(); play('click'); });
    return b;
  }
  function buildUI() {
    var box = document.createElement('div');
    box.style.cssText = 'position:fixed;right:14px;bottom:14px;display:flex;gap:8px;z-index:99999;';
    ui.music = mkBtn('ga-music', function () { API.toggleMusic(); });
    ui.sfx = mkBtn('ga-sfx', function () { API.toggleSfx(); });
    ui.music.title = 'Musik latar'; ui.sfx.title = 'Efek suara';
    box.appendChild(ui.music); box.appendChild(ui.sfx);
    document.body.appendChild(box);
    updateUI();
  }
  function updateUI() {
    if (!ui.music) return;
    ui.music.textContent = S.musicOn ? '🎵' : '🔇';
    ui.sfx.textContent = S.sfxOn ? '🔊' : '🔈';
    ui.music.style.opacity = S.musicOn ? 1 : 0.55;
    ui.sfx.style.opacity = S.sfxOn ? 1 : 0.55;
  }

  /* ---------- auto-bind klik & drag-drop ---------- */
  var CLICKABLE = 'button, [role="button"], a, .btn, .button, [data-sfx], input[type="button"], input[type="submit"]';
  var DRAGGABLE = '.draggable, .drag-item, [data-drag]';
  var DROPZONE = '.dropzone, .drop-zone, .slot, [data-drop]';
  var lastOver = 0, pointerDragging = false;

  function unlock() {
    if (S.ready) return;
    S.ready = true;
    ensure();
    if (S.ctx.state === 'suspended') S.ctx.resume();
    if (S.musicOn) startMusic();
  }

  function bind() {
    // browser menahan audio sebelum ada interaksi -> aktifkan di gesture pertama
    ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) {
      document.addEventListener(ev, unlock, { once: false, passive: true });
    });

    document.addEventListener('click', function (e) {
      var el = e.target.closest && e.target.closest(CLICKABLE);
      if (!el || el.closest('#ga-music,#ga-sfx')) return;
      var name = el.getAttribute('data-sfx');
      if (name === 'none') return;
      play(name && FX[name] ? name : 'click');
    }, true);

    if (S.opts.hover) {
      document.addEventListener('mouseover', function (e) {
        var el = e.target.closest && e.target.closest(CLICKABLE);
        if (el && !(e.relatedTarget && el.contains(e.relatedTarget))) play('hover');
      }, true);
    }

    // --- drag & drop HTML5 (draggable="true") ---
    document.addEventListener('dragstart', function () { play('dragStart'); }, true);
    document.addEventListener('dragenter', function (e) {
      var z = e.target.closest && e.target.closest(DROPZONE);
      var now = Date.now();
      if (z && now - lastOver > 150) { lastOver = now; play('dragOver'); }
    }, true);
    document.addEventListener('drop', function (e) {
      var z = e.target.closest && e.target.closest(DROPZONE);
      // data-correct="true|false" di dropzone -> bunyi langsung benar/salah
      var flag = z && z.getAttribute('data-correct');
      if (flag === 'true') play('snap');
      else if (flag === 'false') play('wrong');
      else play('drop');
    }, true);
    document.addEventListener('dragend', function (e) {
      if (e.dataTransfer && e.dataTransfer.dropEffect === 'none') play('cancel');
    }, true);

    // --- drag manual pakai mouse/sentuh (elemen non-draggable) ---
    document.addEventListener('pointerdown', function (e) {
      var el = e.target.closest && e.target.closest(DRAGGABLE);
      if (el && el.getAttribute('draggable') !== 'true') {
        pointerDragging = true; play('dragStart');
      }
    }, true);
    document.addEventListener('pointerup', function (e) {
      if (!pointerDragging) return;
      pointerDragging = false;
      var under = document.elementFromPoint(e.clientX, e.clientY);
      var z = under && under.closest && under.closest(DROPZONE);
      if (!z) { play('cancel'); return; }
      var flag = z.getAttribute('data-correct');
      if (flag === 'true') play('snap');
      else if (flag === 'false') play('wrong');
      else play('drop');
    }, true);

    // hemat baterai: jeda saat tab disembunyikan
    document.addEventListener('visibilitychange', function () {
      if (!S.ctx) return;
      if (document.hidden) S.ctx.suspend();
      else if (S.ready) S.ctx.resume();
    });
  }

  function init(opts) {
    if (opts) for (var k in opts) S.opts[k] = opts[k];
    load();
    if (S.opts.autoUI) buildUI();
    if (S.opts.autoBind) bind();
  }

  global.GameAudio = API;
  global.GameAudio.init = init;

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { init(); });
  else init();
})(window);
