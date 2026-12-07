// Episode 5 · Misi 3 – The Gallery of Competing Strategies (DT 5.3 – COMPARE & EVALUATE)
// Variabel Construct 3: E5_M3_Scene (S11–S15), StrategyChoice, CompareScore, ErrorDetect, StrategyReason
const $ = (id) => document.getElementById(id);
const st = { i: 0, score: 0, tries: 0, passed: {} };
const frac = (n, d) => `<span class="frac">${n}<u>${d}</u></span>`;
const bar = (n, d, w = 150) => `<div class="bar-model" style="width:min(${w}px,86%)">${Array.from({ length: d }, (_, k) => `<i class="${k < n ? 'on' : ''}"></i>`).join('')}</div>`;
const ok = (m) => ({ ok: true, msg: m }), no = (m) => ({ ok: false, msg: m });
const NPC = { n: 'assets/npc-keeper.svg', s: 'assets/npc-sage.svg' };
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

const ta = (id, ph) => `<textarea id="${id}" placeholder="${ph}"></textarea>`;
const fr = (a, b) => `<span class="frac">${a}<u>${b}</u></span>`;
const parse = (s) => { s = String(s).trim().replace(',', '.'); const m = s.match(/^(\d+)\s+(\d+)\/(\d+)$/); if (m) return +m[1] + +m[2] / +m[3]; if (s.includes('/')) { const [a, b] = s.split('/'); return a / b; } return parseFloat(s); };
const scenes = [
  { id: 'E5-S11', tag: 'STRATEGIES', npc: 'n', title: 'Dua strategi, satu masalah',
    say: 'Perhatikan dua strategi berikut untuk menyelesaikan masalah yang sama. Apakah salah satu strategi otomatis lebih benar? Jelaskan pendapatmu!', ins: 'Pilih pendapatmu, lalu pilih alasannya.', hint: 'Bandingkan A dan B',
    stage() { return `<div class="prompt">Masalah: ${fr(3, 4)} ÷ ${fr(1, 8)} = ?</div><div class="pairs"><div class="big" style="font-size:.9rem"><b>Strategi A (Model Pengukuran)</b>${bar(6, 8, 220)}Ada 6 bagian ukuran ⅛ dalam ¾, hasilnya 6.</div><div class="big" style="font-size:.9rem"><b>Strategi B (Algoritma)</b><br>¾ ÷ ⅛ = ¾ × 8/1<br>= 24/4 = 6</div></div>${opts('q', [['a', 'Kedua strategi benar, tetapi cara berpikirnya berbeda.'], ['b', 'Strategi B pasti lebih benar karena memakai rumus.'], ['c', 'Strategi A pasti lebih benar karena memakai gambar.']], true)}${opts('w', [['a', 'Keduanya menghasilkan 6 dan masing-masing punya alasan matematika yang jelas.'], ['b', 'Karena yang memakai rumus selalu benar.']], true)}`; },
    bind() { wire(['q', 'w']); },
    check() {
      if (!val('q') || !val('w')) return no('Pilih pendapat dan alasannya dulu, ya.');
      if (val('q') !== 'a') return no('Perhatikan hasil kedua strategi. Apakah ada yang menghasilkan jawaban berbeda?');
      if (val('w') !== 'a') return no('Pendapatmu tepat, tetapi alasannya perlu mengacu pada hasil dan alasan matematika tiap strategi.');
      return ok('Tepat! Dua strategi yang berbeda bisa sama-sama benar. Model menjelaskan maknanya, algoritma memberi cara cepat.');
    } },

  { id: 'E5-S12', tag: 'COMPARE', npc: 'n', title: 'Bandingkan strategi',
    say: 'Bandingkan kedua strategi tersebut menggunakan kriteria berikut!', ins: 'Ketuk sel untuk memberi ✓ pada kriteria yang terpenuhi, lalu pilih kesimpulan.', hint: 'Isi tabel (✓/○)',
    crit: ['Kebenaran', 'Kejelasan alasan', 'Efisiensi', 'Cocok untuk konteks'], exp: [[1, 1], [1, 0], [0, 1], [1, 1]],
    stage() {
      this.m = this.crit.map(() => [0, 0]);
      return `<table class="tbl"><tr><th>Kriteria</th><th>A (Model)</th><th>B (Algoritma)</th></tr>${this.crit.map((c, r) => `<tr><td>${c}</td>${[0, 1].map((k) => `<td><button class="cell" data-r="${r}" data-c="${k}">○</button></td>`).join('')}</tr>`).join('')}</table>
      ${opts('q', [['a', 'Setiap strategi punya kelebihan; pilihan bergantung pada tujuan.'], ['b', 'Strategi A selalu lebih baik.'], ['c', 'Strategi B selalu lebih baik.']], true)}`;
    },
    bind() {
      wire(['q']);
      document.querySelectorAll('.cell').forEach((b) => (b.onclick = () => { const r = +b.dataset.r, c = +b.dataset.c; this.m[r][c] ^= 1; b.textContent = this.m[r][c] ? '✓' : '○'; b.classList.toggle('on', !!this.m[r][c]); }));
    },
    check() {
      const bad = this.crit.filter((c, r) => this.m[r].join() !== this.exp[r].join());
      if (bad.length) return no('Periksa kriteria: ' + bad.join(', ') + '. Tidak harus semua kriteria sama kuat: model menjelaskan makna, algoritma lebih cepat.');
      if (!val('q')) return no('Pilih kesimpulan singkatnya dulu, ya.');
      return val('q') === 'a' ? ok('Tepat! Strategi A kuat pada kejelasan alasan, strategi B kuat pada efisiensi. Pilihan bergantung pada tujuan.') : no('Kata "selalu" terlalu kuat. Lihat lagi tabelmu: apakah satu strategi unggul di semua kriteria?');
    } },

  { id: 'E5-S13', tag: 'DETECT', npc: 'n', title: 'Temukan kesalahan nalar',
    say: 'Perhatikan alasan berikut! Apakah ada kesalahan? Di mana letaknya? Perbaiki alasannya!', ins: 'Untuk tiap alasan, pilih perbaikan yang tepat.', hint: 'Cari kesalahan',
    stage() { return `<div class="prompt story"><b>Alasan A:</b> “0,5 lebih besar daripada 0,35 karena 5 lebih besar daripada 35.”</div>${opts('a', [['x', 'Bandingkan nilai tempat: 0,5 = 0,50, yang lebih besar dari 0,35.'], ['y', 'Karena 5 < 35, jadi 0,5 lebih kecil.'], ['z', 'Alasan A sudah benar.']], true)}
      <div class="prompt story"><b>Alasan B:</b> “Pembagian selalu membuat bilangan lebih kecil.”</div>${opts('b', [['x', 'Pembagian oleh pecahan antara 0 dan 1 membuat hasil lebih besar, mis. 3 ÷ ½ = 6.'], ['y', 'Alasan B sudah benar.'], ['z', 'Pembagian selalu membuat bilangan sama besar.']], true)}`; },
    bind() { wire(['a', 'b']); },
    check() {
      const a = val('a'), b = val('b');
      if (!a || !b) return no('Pilih perbaikan untuk kedua alasan dulu, ya.');
      if (a === 'z' || b === 'y') return no('Coba periksa dengan contoh: ada kesalahan nalar pada alasan itu.');
      if (a !== 'x') return no('Alasan A membandingkan angka tanpa memperhatikan nilai tempat. Samakan jumlah angka di belakang koma.');
      if (b !== 'x') return no('Alasan B terlalu umum. Coba hitung 3 ÷ ½. Apakah hasilnya lebih kecil dari 3?');
      return ok('Tepat! Kamu menemukan kesalahan nalar dan memperbaikinya: nilai tempat pada desimal, dan pembagian oleh pecahan kurang dari 1.');
    } },

  { id: 'E5-S14', tag: 'DEFEND', npc: 'n', title: 'Pilih dan pertahankan strategi',
    say: 'Selesaikan masalah berikut dengan strategi pilihanmu, lalu jelaskan mengapa strategi itu tepat!', ins: 'Pilih strategi, tulis hasilnya, dan pilih alasannya.', hint: 'Strategi, hasil, alasan',
    stage() { return `<div class="prompt">Masalah: Hitung dan jelaskan hasil ${fr(2, 3)} + 0,5!</div>${opts('s', [['a', 'Model area'], ['b', 'Garis bilangan'], ['c', 'Desimal (≈ 0,67)'], ['d', 'Pecahan ekuivalen (⅔ = 4/6)']])}<div class="flow"><span class="big">Hasil:</span>${inp('res', '7/6 atau 1,17', 150)}</div>${opts('w', [['a', 'Strategi ini membuat kedua bilangan berada dalam bentuk yang sama sehingga mudah dijumlahkan.'], ['b', 'Karena hanya strategi ini yang saya kenal.'], ['c', 'Karena tampilannya bagus.']], true)}`; },
    bind() { wire(['s', 'w']); },
    check() {
      if (!val('s') || !val('w')) return no('Pilih strategi dan alasannya dulu, ya.');
      if (!(Math.abs(parse($('res').value) - 7 / 6) < 0.011)) return no('Samakan bentuknya dulu: ⅔ = 4/6 dan 0,5 = 3/6. Berapa jumlahnya?');
      if (val('w') !== 'a') return no('Alasan memilih strategi perlu tentang kecocokannya dengan masalah, bukan kebiasaan atau tampilan.');
      return ok('Bagus! ⅔ + 0,5 = 4/6 + 3/6 = 7/6 ≈ 1,17. Kamu memilih strategi dengan alasan yang tepat.');
    } },

  { id: 'E5-S15', tag: 'REFLECT', npc: 's', title: 'Refleksi misi 3',
    say: 'Mari refleksikan pengalamanmu di Misi 3!', ins: 'Tulis jawabanmu dengan kata-katamu sendiri.', hint: 'Ketik jawabanmu',
    stage() { return `<div class="prompt">Mari refleksikan pengalamanmu!</div>${ta('r1', '1. Bisakah dua strategi yang berbeda sama-sama benar?')}${ta('r2', '2. Apa yang perlu dipertimbangkan ketika memilih strategi?')}${ta('r3', '3. Apa yang kamu pelajari tentang cara mengevaluasi alasan atau strategi?')}`; },
    bind() {},
    check() {
      const t = ['r1', 'r2', 'r3'].map((k) => $(k).value.trim());
      if (t.some((x) => x.length < 10)) return no('Tulis tiap jawaban sedikit lebih panjang, ya. Tidak ada jawaban yang salah!');
      return /strategi|benar|alasan|kriteria|konteks|efisien|jelas|tujuan/i.test(t.join(' ')) ? ok('Refleksi yang sangat baik! Strategi yang berbeda bisa sama-sama benar; yang penting kita menimbang kriteria dan tujuannya.') : no('Coba gunakan kata seperti "strategi", "alasan", "kriteria", atau "tujuan" dalam jawabanmu.');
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
  $('stage').className = 'stage gal'; $('stage').innerHTML = s.stage(); s.bind(); addFx(s.npc);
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
  $('stage').innerHTML = `<div class="final"><h2>🖼️ Misi 3 Selesai!</h2><p>Kamu membandingkan strategi, mengevaluasi kelebihannya, menemukan kesalahan nalar, dan mempertahankan strategi pilihanmu.</p>
  <p>🔎 <b>Strategy Lens</b> diperoleh!</p><p><b>Skor: ${st.score} / 100</b></p><p><a class="ghost" href="../E5_M4/e5-misi4.html">Lanjut ke Misi 4: The Summit of Generalization →</a></p></div>`;
  addFx('s'); $('stage').classList.add('glow'); $('feedback').hidden = true; $('btn-check').hidden = true; $('title').textContent = 'SetGate_M3 (E5) = Complete'; $('npc').textContent = 'Luar biasa! Kamu memilih strategi dengan bijak.';
}
$('btn-check').onclick = onCheck;
$('btn-restart').onclick = () => { Object.assign(st, { i: 0, score: 0, passed: {} }); R = {}; $('btn-check').hidden = false; document.querySelectorAll('#gate li').forEach((li) => li.classList.remove('pass')); render(); };
render();
