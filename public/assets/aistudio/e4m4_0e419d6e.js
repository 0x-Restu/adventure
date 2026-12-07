// Episode 4 · Misi 4 – The Council of the Four Kingdoms (DT 4.4 – APPLY & DECIDE)
// Variabel Construct 3: E4_M4_Scene (S16–S20), SelectedModel, ModelValid, CalcResult_A/B/C/D, TotalCheck
const $ = (id) => document.getElementById(id);
const st = { i: 0, score: 0, tries: 0, passed: {} };
const frac = (n, d) => `<span class="frac">${n}<u>${d}</u></span>`;
const bar = (n, d, w = 150) => `<div class="bar-model" style="width:min(${w}px,86%)">${Array.from({ length: d }, (_, k) => `<i class="${k < n ? 'on' : ''}"></i>`).join('')}</div>`;
const ok = (m) => ({ ok: true, msg: m }), no = (m) => ({ ok: false, msg: m });
const NPC = { d: 'assets/npc-dewan.svg', a: 'assets/npc-akademi.svg', s: 'assets/npc-sage.svg', v: 'assets/npc-validasi.svg' };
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

const fr = (a, b) => `<span class="frac">${a}<u>${b}</u></span>`;
const rows = [['A', '¾', 'a1', ['¾ × 120', '¾ + 120', '120 ÷ ¾'], 0], ['B', '0,6', 'b1', ['0,6 + 120', '0,6 × 120', '120 − 0,6'], 1], ['C', '⅖', 'c1', ['⅖ × 120', '⅖ + 120', '120 ÷ ⅖'], 0], ['D', 'Sisa', 'd1', ['A + B + C', '120 − (A + B + C)', '120 + (A + B + C)'], 1]];
const scenes = [
  { id: 'S16', tag: 'EXPLORE', npc: 'd', title: 'Masalah Dewan',
    say: 'Kami harus membagi persediaan 120 kg bahan makanan untuk keempat kerajaan. Bisakah kamu membangun model dan menentukan pembagiannya yang tepat?', ins: 'Baca permintaan tiap kerajaan, lalu pilih tujuan masalahnya.', hint: 'Baca & pilih tujuan',
    stage() { return `<div class="prompt story"><b>Empat kerajaan membutuhkan bantuanmu!</b><br>Persediaan: 120 kg bahan makanan.</div><div class="pairs">${[['A', '¾ dari 120 kg'], ['B', '0,6 dari 120 kg'], ['C', '⅖ dari 120 kg'], ['D', 'Sisa persediaan']].map(([k, t]) => `<div class="big" style="font-size:.95rem">Kerajaan ${k}<br>${t}</div>`).join('')}</div>
      ${opts('q', [['a', 'A. Menentukan bagian tiap kerajaan dari 120 kg dan memeriksa apakah pembagiannya cukup.'], ['b', 'B. Hanya menjumlahkan semua pecahan.'], ['c', 'C. Mencari kerajaan dengan pecahan terbesar saja.']], true)}`; },
    bind() { wire(['q']); },
    check() { const v = val('q'); return !v ? no('Pilih satu tujuan dulu, ya.') : v === 'a' ? ok('Bagus! Kamu memahami situasinya. Sekarang, tentukan informasi mana yang relevan untuk keputusan kita.') : no('Baca lagi: apa yang harus diputuskan Dewan tentang 120 kg itu, dan apakah persediaannya cukup?'); } },

  { id: 'S17', tag: 'STRUCTURE', npc: 'a', title: 'Susun informasi dalam tabel',
    say: 'Organisasikan data ke dalam tabel. Tentukan representasi dan model perkalian untuk setiap kerajaan.', ins: 'Pilih model yang tepat untuk tiap kerajaan.', hint: 'Isi tabel model',
    stage() { return `<div class="prompt">Susun informasi ke dalam tabel pemodelan!</div><table class="tbl"><tr><th>Kerajaan</th><th>Representasi</th><th>Model</th></tr>${rows.map(([k, r, id, o]) => `<tr><td>${k}</td><td>${r}</td><td><select id="${id}"><option value="">– pilih –</option>${o.map((x, i) => `<option value="${i}">${x}</option>`).join('')}</select></td></tr>`).join('')}</table>`; },
    bind() {},
    check() {
      if (rows.some((r) => $(r[2]).value === '')) return no('Isi model untuk keempat kerajaan dulu, ya.');
      const bad = rows.filter((r) => +$(r[2]).value !== r[4]).map((r) => r[0]);
      if (!bad.length) return ok('Tepat! Tabelmu sudah lengkap dan relasinya benar. Sekarang, bangun model berdasarkan tabel ini.');
      return no(bad.includes('D') && bad.length === 1 ? 'Kerajaan D adalah sisa: persediaan dikurangi bagian yang sudah dibagikan.' : 'Periksa kerajaan ' + bad.join(', ') + '. "Dari" pada pecahan berarti dikali; sisa berarti dikurangi.');
    } },

  { id: 'S18', tag: 'MODEL', npc: 's', title: 'Bandingkan dua model',
    say: 'Berikut dua model. Model mana yang lebih jelas, mudah dipahami, dan sesuai untuk menentukan pembagian? Berikan alasanmu!', ins: 'Pilih satu model, lalu pilih alasan yang sesuai.', hint: 'Pilih model & alasan',
    stage() { return `<div class="prompt">Pilih dan bandingkan dua model penyelesaian!</div><div class="pairs"><div class="big" style="font-size:.9rem"><b>Model A – Diagram batang</b>${bar(3, 4, 200)}¾ dari 120 kg</div><div class="big" style="font-size:.9rem"><b>Model B – Ekspresi simbolik</b><br>A = ¾ × 120<br>B = 0,6 × 120<br>C = ⅖ × 120<br>D = 120 − (A+B+C)</div></div>
      ${opts('m', [['v', 'Model A'], ['s', 'Model B']])}${opts('w', [['v', 'Diagram batang menunjukkan bagian terhadap 120 kg secara visual.'], ['s', 'Ekspresi simbolik langsung menghitung kg tiap kerajaan dan mudah diperiksa totalnya.'], ['x', 'Karena tampilannya lebih menarik.']], true)}`; },
    bind() { wire(['m', 'w']); },
    check() {
      const m = val('m'), w = val('w');
      if (!m || !w) return no('Pilih model dan alasannya dulu, ya.');
      if (w === 'x') return no('Alasannya perlu tentang kejelasan, relasi, atau efisiensi model, bukan tampilan.');
      if (w !== m) return no('Alasanmu menjelaskan model yang lain. Cocokkan alasan dengan model yang kamu pilih.');
      return ok('Bagus! Kamu tidak hanya memilih model, tetapi juga memberi alasan yang logis. Sekarang, gunakan model tersebut untuk menghitung.');
    } },

  { id: 'S19', tag: 'SOLVE', npc: 'v', title: 'Hitung, periksa, dan revisi',
    say: 'Hitung hasil tiap kerajaan, periksa kewajarannya, dan revisi modelmu jika ada ketidaksesuaian.', ins: 'Isi hitungan, lalu jawab dua pertanyaan pemeriksaan.', hint: 'Hitung & periksa',
    stage() { return `<div class="prompt">Hitung, periksa, dan revisi jika diperlukan!</div><div class="pairs"><div class="big" style="font-size:.95rem">A = ¾ × 120 = ${inp('a', 'kg', 70)}</div><div class="big" style="font-size:.95rem">B = 0,6 × 120 = ${inp('b', 'kg', 70)}</div><div class="big" style="font-size:.95rem">C = ⅖ × 120 = ${inp('c', 'kg', 70)}</div><div class="big" style="font-size:.95rem">A + B + C = ${inp('t', 'kg', 70)}</div></div>
      ${opts('x', [['y', 'Total melebihi 120 kg'], ['n', 'Total tidak melebihi 120 kg']])}${opts('r', [['y', 'Perlu revisi'], ['n', 'Tidak perlu revisi']])}`; },
    bind() { wire(['x', 'r']); },
    check() {
      if (num('a') !== 90 || num('b') !== 72 || num('c') !== 48) return no('Hitung per kerajaan: ¾ × 120, 0,6 × 120, dan ⅖ × 120.');
      if (num('t') !== 210) return no('Jumlahkan A + B + C dengan teliti.');
      if (val('x') !== 'y') return no('Bandingkan totalmu dengan persediaan 120 kg.');
      if (val('r') !== 'y') return no('Jika sisa D = 120 − total, hasilnya apakah masuk akal?');
      return ok('Hebat! Total permintaan 210 kg melebihi persediaan 120 kg, sehingga D = 120 − 210 = −90 tidak mungkin. Pembagian perlu direvisi.');
    } },

  { id: 'S20', tag: 'DECIDE', npc: 'd', title: 'Keputusan akhir',
    say: 'Presentasikan keputusanmu kepada Dewan. Gunakan model, perhitungan, dan alasan yang dapat dipertanggungjawabkan!', ins: 'Pilih keputusan dan alasannya.', hint: 'Pilih keputusan & alasan',
    stage() { return `<div class="prompt">Sampaikan keputusanmu kepada Dewan!</div>${opts('d', [['a', 'A. A: 90 kg, B: 72 kg, C: 48 kg, D: 0 kg (sesuai permintaan).'], ['b', 'B. Permintaan total 210 kg melebihi 120 kg, jadi pembagian dikurangi atau dirundingkan ulang agar totalnya 120 kg.'], ['c', 'C. D memberi 90 kg kepada kerajaan lain.']], true)}${opts('w', [['a', 'Karena total permintaan (210 kg) lebih besar daripada persediaan (120 kg).'], ['b', 'Karena 90 kg adalah bagian terbesar.']], true)}`; },
    bind() { wire(['d', 'w']); },
    check() {
      const d = val('d'), w = val('w');
      if (!d || !w) return no('Pilih keputusan dan alasannya dulu, ya.');
      if (d !== 'b') return no('Periksa lagi: apakah keputusan itu bisa dipenuhi dengan persediaan 120 kg? Hitung totalnya.');
      if (w !== 'a') return no('Keputusanmu benar, tetapi alasannya perlu mengacu pada perbandingan total permintaan dan persediaan.');
      return ok('Luar biasa! Keputusanmu tepat, lengkap, dan dapat dipertanggungjawabkan: model, hitungan, dan validasi mendukungnya.');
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
  $('stage').className = 'stage council'; $('stage').innerHTML = s.stage(); s.bind(); addFx(s.npc);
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
  $('stage').innerHTML = `<div class="final"><h2>👑 Misi 4 Selesai!</h2><p>Kamu mengintegrasikan seluruh proses pemodelan: memahami, menyusun, membandingkan model, menghitung, memvalidasi, dan memutuskan.</p>
  <p><b>Skor: ${st.score} / 100</b></p><p><a class="ghost" href="../reflection4/e4-reflection.html">Lanjut ke Episode Reflection (E4) →</a></p></div>`;
  addFx('s'); $('stage').classList.add('glow'); $('feedback').hidden = true; $('btn-check').hidden = true; $('title').textContent = 'SetGate_M4 (E4) = Complete'; $('npc').textContent = 'Luar biasa! Dewan menerima keputusanmu.';
}
$('btn-check').onclick = onCheck;
$('btn-restart').onclick = () => { Object.assign(st, { i: 0, score: 0, passed: {} }); $('btn-check').hidden = false; document.querySelectorAll('#gate li').forEach((li) => li.classList.remove('pass')); render(); };
render();
