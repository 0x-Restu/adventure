// Episode 4 · Misi 3 – The Academy of Universal Models (DT 4.3 – GENERALIZE)
// Variabel Construct 3: E4_M3_Scene (S11–S15), ModelChoice, ModelValidity, TranslationResult, CycleOrderOK
const $ = (id) => document.getElementById(id);
const st = { i: 0, score: 0, tries: 0, passed: {} };
const frac = (n, d) => `<span class="frac">${n}<u>${d}</u></span>`;
const bar = (n, d, w = 150) => `<div class="bar-model" style="width:min(${w}px,86%)">${Array.from({ length: d }, (_, k) => `<i class="${k < n ? 'on' : ''}"></i>`).join('')}</div>`;
const ok = (m) => ({ ok: true, msg: m }), no = (m) => ({ ok: false, msg: m });
const NPC = { a: 'assets/npc-akademi.svg', s: 'assets/npc-akademi.svg' };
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
const scenes = [
  { id: 'S11', tag: 'EXPLORE', npc: 's', title: 'Satu situasi, banyak model',
    say: 'Perhatikan empat model di samping. Masalah yang tepat untuk situasi ini? Apakah lebih dari satu model bisa benar?', ins: 'Pilih semua model yang cocok untuk situasi ini.', hint: 'Pilih beberapa model',
    stage() { return `<div class="prompt story"><b>Satu situasi dapat dimodelkan dengan berbagai cara.</b><br>Sebanyak ¾ bagian kue dibagikan kepada 2 kelompok yang sama.</div>${opts('m', [['a', '🍰 Model area: kue dibagi 2 sama besar'], ['b', '▭ Model batang: ¾ dipotong menjadi 2 bagian'], ['c', '↔ Garis bilangan: ¾ dibagi 2 lompatan'], ['d', 'Model simbol: ¾ ÷ 2'], ['e', 'Model simbol: ¾ × 2']], true)}`; },
    bind() { wire(); },
    check() {
      const v = val('m');
      if (!v) return no('Pilih dulu model yang menurutmu cocok.');
      if (v.includes('e')) return no('Membagikan ¾ kepada 2 kelompok berarti membagi (÷ 2), bukan mengalikan.');
      return v === 'a|b|c|d' ? ok('Bagus! Situasi ini dapat dimodelkan dengan beberapa cara. Yang penting, modelnya menunjukkan pembagian ¾ menjadi 2 bagian sama.') : no('Benar, tetapi masih ada model lain yang juga cocok. Situasi ini bisa dimodelkan lebih dari satu cara.');
    } },

  { id: 'S12', tag: 'CHOOSE', npc: 'a', title: 'Model mana yang paling membantu?',
    say: 'Model mana yang menurutmu paling efektif untuk menyelesaikan masalah ini? Jelaskan alasanmu!', ins: 'Pilih model, hitung hasilnya, dan pilih alasan.', hint: 'Pilih model & alasan',
    stage() { return `<div class="prompt story">Dari 1,2 liter jus, ¾ bagian digunakan untuk acara sekolah. Berapa liter jus yang digunakan?</div>${opts('m', [['a', 'Model batang'], ['b', 'Garis bilangan'], ['c', 'Model simbol: ¾ × 1,2']])}
      <div class="flow"><span class="big">Hasil:</span>${inp('res', '0,_', 90)}<span class="big">liter</span></div>${opts('w', [['a', 'Karena melibatkan desimal dan pecahan, simbol langsung menghitungnya.'], ['b', 'Karena gambar lebih bagus.'], ['c', 'Karena angkanya sedikit.']], true)}`; },
    bind() { wire(['m', 'w']); },
    check() {
      if (!val('m') || !val('w')) return no('Pilih model dan alasannya dulu, ya.');
      if (val('m') !== 'c') return no('Model itu bisa dipakai, tetapi untuk soal berisi pecahan dan desimal, model simbol lebih ringkas. Coba pilih lagi.');
      if (val('w') !== 'a') return no('Alasannya perlu tentang efektivitas model untuk soal ini, bukan penampilan atau jumlah angka.');
      if (num('res') !== 0.9) return no('Hitung ¾ × 1,2: ¾ dari 1,2 sama dengan berapa?');
      return ok('Tepat! Model simbol menyederhanakan perhitungan: ¾ × 1,2 = 0,9 liter.');
    } },

  { id: 'S13', tag: 'TRANSLATE', npc: 's', title: 'Terjemahkan antarmodel',
    say: 'Sekarang, ubahlah model area tersebut ke bentuk simbol, desimal, dan tuliskan posisinya pada garis bilangan!', ins: 'Isi pecahan, desimal, dan geser penanda ke posisi yang tepat.', hint: 'Lengkapi perubahan',
    stage() { return `<div class="prompt">Lengkapi perubahan representasi berikut!</div>${bar(3, 5, 300)}
      <div class="flow"><span class="arr">→</span><span class="frac">${inp('n', '?', 60)}<u>${inp('d', '?', 60)}</u></span><span class="arr">→</span>${inp('dc', '0,_', 80)}</div>
      <div class="sl"><label>Posisi pada garis bilangan: <span id="sv">0</span></label><input type="range" id="rs" min="0" max="10" value="0"></div>`; },
    bind() { $('rs').oninput = (e) => ($('sv').textContent = (e.target.value / 10).toString().replace('.', ',')); },
    check() {
      if (num('n') !== 3 || num('d') !== 5) return no('Model area menunjukkan berapa bagian yang diarsir dari berapa bagian seluruhnya?');
      if (num('dc') !== 0.6) return no('Ubah ke per-sepuluh dulu: 3/5 = 6/10 = ?');
      if (+$('rs').value !== 6) return no('Letakkan penanda tepat pada nilai desimal yang kamu temukan.');
      return ok('Luar biasa! Kamu memetakan satu kuantitas ke beberapa representasi: ⅗, 0,6, dan posisi pada garis bilangan.');
    } },

  { id: 'S14', tag: 'ORGANIZE', npc: 'a', title: 'Susun alur pemodelan',
    say: 'Urutkan langkah-langkah pemodelan matematika yang tepat dalam situasi nyata!', ins: 'Ketuk langkah berurutan dari awal. Ketuk lagi untuk membatalkan.', hint: 'Ketuk berurutan',
    lbl: { 1: 'Pahami situasi', 2: 'Pilih informasi relevan', 3: 'Bangun model', 4: 'Hitung', 5: 'Interpretasi hasil', 6: 'Validasi', 7: 'Revisi (jika perlu)' },
    stage() {
      this.seq = [];
      return `<div class="prompt">Urutkan proses pemodelan!</div><div class="opts">${[4, 2, 6, 1, 7, 3, 5].map((k) => `<button class="opt" data-k="${k}" style="font-size:1rem;min-width:0">${this.lbl[k]}</button>`).join('')}</div><div class="pairs" id="slots"></div>`;
    },
    bind() {
      const draw = () => ($('slots').innerHTML = [0, 1, 2, 3, 4, 5, 6].map((i) => `<div class="big" style="font-size:.85rem;padding:6px 10px">${i + 1}. ${this.seq[i] ? this.lbl[this.seq[i]] : '—'}</div>`).join(''));
      draw();
      document.querySelectorAll('.opt[data-k]').forEach((b) => (b.onclick = () => {
        const k = b.dataset.k, ix = this.seq.indexOf(k);
        if (ix > -1) { this.seq.splice(ix, 1); b.classList.remove('sel'); } else { this.seq.push(k); b.classList.add('sel'); }
        draw();
      }));
    },
    check() {
      if (this.seq.length < 7) return no('Susun ketujuh langkah dulu, ya.');
      return this.seq.join('') === '1234567' ? ok('Hebat! Urutanmu tepat. Pemodelan itu berulang: pahami, pilih, bangun, hitung, tafsirkan, validasi, lalu revisi jika perlu.') : no('Mulai dari memahami situasi sebelum menghitung. Setelah ada hasil, tafsirkan dan validasi dulu sebelum merevisi.');
    } },

  { id: 'S15', tag: 'REFLECT', npc: 's', title: 'Refleksi misi 3',
    say: 'Sekarang, refleksikan pengalamanmu di Misi 3. Tuliskan jawaban singkat untuk tiga pertanyaan berikut!', ins: 'Tulis jawabanmu dengan kata-katamu sendiri.', hint: 'Ketik jawabanmu',
    stage() { return `<div class="prompt">Mari refleksikan pengalamanmu di Akademi!</div>${ta('r1', '1. Apa yang membuat suatu model baik?')}${ta('r2', '2. Kapan kamu memakai model visual, simbol, atau garis bilangan?')}${ta('r3', '3. Apa manfaat memiliki lebih dari satu model untuk menyelesaikan masalah?')}`; },
    bind() {},
    check() {
      const t = ['r1', 'r2', 'r3'].map((k) => $(k).value.trim());
      if (t.some((x) => x.length < 10)) return no('Tulis tiap jawaban sedikit lebih panjang, ya. Tidak ada jawaban yang salah!');
      return /model|situasi|konteks|masuk akal|sesuai|visual|simbol|garis bilangan/i.test(t.join(' ')) ? ok('Refleksi yang sangat baik! Model yang baik sesuai situasi, dan beberapa model membantu kita memahami serta memeriksa jawaban.') : no('Coba gunakan kata kunci seperti "model", "situasi", "visual", atau "simbol" dalam jawabanmu.');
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
  $('stage').className = 'stage acad'; $('stage').innerHTML = s.stage(); s.bind(); addFx(s.npc);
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
  $('stage').innerHTML = `<div class="final"><h2>🎓 Misi 3 Selesai!</h2><p>Kamu membandingkan model, memilih yang paling efektif, menerjemahkan antarrepresentasi, dan menyusun alur pemodelan.</p>
  <p><b>Skor: ${st.score} / 100</b></p><p><a class="ghost" href="e4-misi4.html">Lanjut ke Misi 4: The Council of the Four Kingdoms →</a></p></div>`;
  addFx('s'); $('stage').classList.add('glow'); $('feedback').hidden = true; $('btn-check').hidden = true; $('title').textContent = 'SetGate_M3 (E4) = Complete'; $('npc').textContent = 'Luar biasa! Kamu lulus dari Akademi.';
}
$('btn-check').onclick = onCheck;
$('btn-restart').onclick = () => { Object.assign(st, { i: 0, score: 0, passed: {} }); $('btn-check').hidden = false; document.querySelectorAll('#gate li').forEach((li) => li.classList.remove('pass')); render(); };
render();
