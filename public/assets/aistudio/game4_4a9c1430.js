// Episode 3 · Misi 4 – The Grand Market of Quantities (DT 3.4 – APPLY)
// Variabel Construct 3: E3_M4_Scene (S16–S20), StrategyChoice, OrderResult, FinalAnswer, ExplanationText, Score_M4
const $ = (id) => document.getElementById(id);
const st = { i: 0, score: 0, tries: 0, passed: {} };
const frac = (n, d) => `<span class="frac">${n}<u>${d}</u></span>`;
const bar = (n, d, w = 150) => `<div class="bar-model" style="width:min(${w}px,86%)">${Array.from({ length: d }, (_, k) => `<i class="${k < n ? 'on' : ''}"></i>`).join('')}</div>`;
const ok = (m) => ({ ok: true, msg: m }), no = (m) => ({ ok: false, msg: m });
const NPC = { p: 'assets/npc-pedagang.svg', g: 'assets/npc-gerbang.svg', s: 'assets/npc-sage.svg' };
const inp = (id, ph, w = 80) => `<input class="inp" id="${id}" placeholder="${ph}" inputmode="decimal" style="width:${w}px">`;
const num = (id) => parseFloat(String($(id).value).replace(',', '.'));
const val = (g) => [...document.querySelectorAll(`.opt[data-g="${g}"].sel`)].map((b) => b.dataset.k).sort().join('|');
const opts = (g, arr, wide) => `<div class="opts">${arr.map(([k, h]) => `<button class="opt ${wide ? 'wide' : ''}" data-g="${g}" data-k="${k}">${h}</button>`).join('')}</div>`;
function wire(single = []) {
  document.querySelectorAll('.opt[data-k]').forEach((b) => (b.onclick = () => {
    if (single.includes(b.dataset.g)) document.querySelectorAll(`.opt[data-g="${b.dataset.g}"]`).forEach((x) => x !== b && x.classList.remove('sel'));
    b.classList.toggle('sel');
  }));
}

const crate = (k, e, l, t) => `<button class="opt crate" data-k="${k}"><span style="font-size:2rem">${e}</span><small>${l}</small><span>${t}</span></button>`;
const A = frac(3, 4) + ' kg';
const scenes = [
  { id: 'S16', tag: 'EXPLORE', npc: 'p', title: 'Menjelajah pasar',
    say: 'Di sini ada beberapa pilihan buah. Perhatikan label kuantitasnya! Kamu akan membantu pembeli menentukan pilihan terbaik.', ins: 'Ketuk setiap label untuk membacanya.', hint: 'Ketuk label A, B, C',
    info: { a: 'Label A: ¾ kg = 3 dari 4 bagian sama besar.', b: 'Label B: 0,8 kg = 8 dari 10 bagian sama besar.', c: 'Label C: 3 dari 4 bagian, sama dengan ¾.' },
    stage() {
      this.read = new Set();
      return `<div class="prompt">Selamat datang di Pasar Kuantitas! Bacalah label pada setiap barang.</div>
      <div class="opts">${crate('a', '🍎', 'A', A)}${crate('b', '🍊', 'B', '0,8 kg')}${crate('c', '🍌', 'C', '3 dari 4 bagian')}</div><div class="prompt" id="info">Ketuk label untuk membacanya.</div>`;
    },
    bind() { document.querySelectorAll('.crate').forEach((b) => (b.onclick = () => { this.read.add(b.dataset.k); b.classList.add('done'); $('info').textContent = this.info[b.dataset.k]; })); },
    check() { return this.read.size === 3 ? ok('Bagus! Kamu membaca semua label. Sekarang, mari bandingkan kuantitasnya agar bisa memilih dengan tepat.') : no('Baca ketiga label dulu, ya.'); } },

  { id: 'S17', tag: 'REPRESENT', npc: 'g', title: 'Satukan bahasanya',
    say: 'Agar lebih mudah dibandingkan, pilih satu cara untuk menyamakan bentuk ketiga kuantitas itu!', ins: 'Pilih strategi, lalu tulis A dan C dalam desimal.', hint: 'Pilih strategi',
    stage() {
      return `<div class="prompt">Pilih cara menyamakan bentuk untuk membandingkan!</div>
      ${opts('s', [['a', 'Semua ke desimal'], ['b', 'Semua ke pecahan'], ['c', 'Model visual'], ['d', 'Garis bilangan']], true)}
      <div class="flow"><div class="big">A ${frac(3, 4)} = ${inp('a1', '0,__', 80)}</div><div class="big">B 0,8</div><div class="big">C 3 dari 4 = ${inp('c1', '0,__', 80)}</div></div>`;
    },
    bind() { wire(['s']); },
    check() {
      const s = val('s'); if (!s) return no('Pilih satu strategi dulu, ya.');
      if (num('a1') === 0.75 && num('c1') === 0.75) return ok('Strategi tepat! Dengan bahasa yang sama, A dan C ternyata 0,75 sedangkan B 0,8. Kini mudah dibandingkan.');
      return no('Ubah 3/4 ke penyebut 100: 75/100 = ? Ingat, "3 dari 4 bagian" sama dengan 3/4.');
    } },

  { id: 'S18', tag: 'COMPARE', npc: 's', title: 'Bandingkan dan urutkan',
    say: 'Setelah disajikan dalam bentuk yang sama, urutkan kuantitasnya dari yang paling kecil hingga terbesar!', ins: 'Ketuk kartu berurutan: terkecil lebih dulu. Ketuk lagi untuk membatalkan.', hint: 'Ketuk berurutan',
    lbl: { a: '3/4', b: '0,8', c: '7/10' },
    stage() {
      this.seq = [];
      return `<div class="prompt">Urutkan dari terkecil ke terbesar!</div><div class="opts">${[['a', frac(3, 4)], ['b', '0,8'], ['c', frac(7, 10)]].map(([k, h]) => `<button class="opt" data-k="${k}">${h}</button>`).join('')}</div><div class="pairs" id="slots"></div>`;
    },
    bind() {
      const draw = () => ($('slots').innerHTML = ['Terkecil', 'Tengah', 'Terbesar'].map((t, i) => `<div class="big">${t}: ${this.seq[i] ? this.lbl[this.seq[i]] : '—'}</div>`).join(''));
      draw();
      document.querySelectorAll('.opt[data-k]').forEach((b) => (b.onclick = () => {
        const k = b.dataset.k, ix = this.seq.indexOf(k);
        if (ix > -1) { this.seq.splice(ix, 1); b.classList.remove('sel'); } else { this.seq.push(k); b.classList.add('sel'); }
        draw();
      }));
    },
    check() {
      if (this.seq.length < 3) return no('Urutkan ketiganya dulu.');
      return this.seq.join('') === 'cab' ? ok('Urutan yang benar! 0,70 < 0,75 < 0,80, jadi 7/10 < 3/4 < 0,8.') : no('Ubah ketiganya ke desimal dulu: 3/4 = 0,75; 7/10 = 0,70. Bandingkan 0,8 dengan 0,80.');
    } },

  { id: 'S19', tag: 'DECIDE', npc: 'p', title: 'Pilih representasi terbaik',
    say: 'Menurutmu, representasi mana yang paling efektif untuk menyelesaikan masalah ini? Jelaskan alasanmu!', ins: 'Pilih representasi dan alasan yang tepat.', hint: 'Pilih & beri alasan',
    stage() {
      return `<div class="prompt">Pembeli ingin tahu buah mana paling banyak: A (¾ kg), B (0,8 kg), C (7/10 kg).</div>
      ${opts('r', [['a', 'Desimal'], ['b', 'Pecahan'], ['c', 'Model visual'], ['d', 'Garis bilangan']])}
      ${opts('w', [['a', 'Karena ketiganya dapat ditulis dalam bentuk yang sama sehingga mudah dibandingkan.'], ['b', 'Karena angkanya lebih pendek.'], ['c', 'Karena saya lebih suka bentuk itu.']], true)}`;
    },
    bind() { wire(['r', 'w']); },
    check() {
      const r = val('r'), w = val('w');
      if (!r || !w) return no('Pilih representasi dan alasannya dulu, ya.');
      if (w !== 'a') return no('Alasannya perlu tentang cara membandingkan nilai, bukan selera atau panjang angka.');
      return ok(r === 'a' ? 'Alasanmu masuk akal! Desimal mudah dibandingkan karena ketiganya dapat ditulis dalam bentuk satuan yang sama.' : 'Pilihanmu bisa dipakai, asalkan semua bentuk disamakan dulu. Desimal biasanya paling cepat untuk membandingkan.');
    } },

  { id: 'S20', tag: 'APPLY', npc: 's', title: 'Keputusan akhir',
    say: 'Sekarang, ambil keputusan: buah mana yang paling banyak? Tuliskan alasannya dengan singkat.', ins: 'Pilih buah dan alasan perbandingannya.', hint: 'Pilih & beri alasan',
    stage() {
      return `<div class="prompt">Keputusan akhirmu! Mana yang paling banyak?</div>
      <div class="opts">${[['a', '🍎', 'A', A], ['b', '🍊', 'B', '0,8 kg'], ['c', '🍌', 'C', frac(7, 10) + ' kg']].map(([k, e, l, t]) => `<button class="opt crate" data-g="m" data-k="${k}"><span style="font-size:2rem">${e}</span><small>${l}</small><span>${t}</span></button>`).join('')}</div>
      ${opts('w', [['a', 'Karena 0,8 lebih besar dari 0,75 (3/4) dan 0,70 (7/10).'], ['b', 'Karena 8 lebih besar dari 3 dan 7.'], ['c', 'Karena pecahan selalu lebih besar daripada desimal.']], true)}`;
    },
    bind() { wire(['m', 'w']); },
    check() {
      const m = val('m'), w = val('w');
      if (!m || !w) return no('Pilih buah dan alasannya dulu, ya.');
      if (m !== 'b') return no('Ubah ketiganya ke desimal dulu: 0,75; 0,8; 0,70. Mana yang terbesar?');
      if (w !== 'a') return no('Pilihan benar! Tetapi alasannya perlu membandingkan nilai: 0,8 = 0,80 dibanding 0,75 dan 0,70.');
      return ok('Luar biasa! Keputusanmu tepat dan alasannya masuk akal. Kamu memakai representasi untuk mengambil keputusan dalam situasi nyata.');
    } },
];

function fb(good, msg) { const f = $('feedback'); f.hidden = false; f.className = 'feedback ' + (good ? 'ok' : 'bad'); f.textContent = msg; }
const addFx = (n) => $('stage').insertAdjacentHTML('beforeend', `<img class="actor pl" src="assets/player.svg" alt=""><img class="actor npc-a" src="${NPC[n]}" alt=""><div class="fx"></div>`);
function render() {
  const s = scenes[st.i]; st.tries = 0;
  $('scene-tag').textContent = s.tag; $('scene-id').textContent = 'ADEGAN ' + s.id;
  $('scene-count').textContent = `${st.i + 1} dari ${scenes.length}`;
  $('progress').style.width = ((st.i + 1) / scenes.length) * 100 + '%';
  $('npc').textContent = s.say; $('npcimg').src = NPC[s.npc]; $('title').textContent = s.title; $('instruction').textContent = s.ins;
  $('stage-hint').textContent = s.hint; $('feedback').hidden = true;
  $('stage').className = 'stage mkt'; $('stage').innerHTML = s.stage(); s.bind(); addFx(s.npc);
  $('btn-check').firstChild.textContent = 'Periksa jawaban '; $('btn-check').dataset.mode = 'check'; $('score').textContent = st.score;
}
function onCheck() {
  const s = scenes[st.i], btn = $('btn-check');
  if (btn.dataset.mode === 'next') { if (st.i < scenes.length - 1) { st.i++; return render(); } return finish(); }
  const r = s.check(); st.tries++; fb(r.ok, r.msg);
  if (r.ok) {
    st.score += st.tries === 1 ? 20 : 10; $('score').textContent = st.score; $('stage').classList.add('glow'); st.passed[s.id] = true;
    document.querySelectorAll('#gate li').forEach((li) => st.passed[li.dataset.s] && li.classList.add('pass'));
    btn.firstChild.textContent = st.i < scenes.length - 1 ? 'Lanjut ' : 'Selesaikan misi '; btn.dataset.mode = 'next';
  }
}
function finish() {
  $('stage').innerHTML = `<div class="final"><h2>🛒 Misi 4 Selesai!</h2><p>Kamu memakai berbagai representasi untuk membandingkan, mengurutkan, dan mengambil keputusan.</p><p><b>Skor: ${st.score} / 100</b></p>
  <p><a class="ghost" href="misi5.html">Lanjut ke Episode Reflection →</a></p></div>`;
  addFx('s'); $('stage').classList.add('glow'); $('feedback').hidden = true; $('btn-check').hidden = true; $('title').textContent = 'SetGate_M4 / GoTo(EpisodeReflection) = Complete'; $('npc').textContent = 'Keputusan yang hebat! Pasar Kuantitas puas.';
}
$('btn-check').onclick = onCheck;
$('btn-restart').onclick = () => { Object.assign(st, { i: 0, score: 0, passed: {} }); $('btn-check').hidden = false; document.querySelectorAll('#gate li').forEach((li) => li.classList.remove('pass')); render(); };
render();
