// Episode 5 · Misi 2 – The Hall of Mathematical Evidence (DT 5.2 – JUSTIFY)
// Variabel Construct 3: E5_M2_Scene (S06–S10), CER_Complete, Justification_Quality, Generalization_OK, Confidence_M2
const $ = (id) => document.getElementById(id);
const st = { i: 0, score: 0, tries: 0, passed: {} };
const frac = (n, d) => `<span class="frac">${n}<u>${d}</u></span>`;
const bar = (n, d, w = 150) => `<div class="bar-model" style="width:min(${w}px,86%)">${Array.from({ length: d }, (_, k) => `<i class="${k < n ? 'on' : ''}"></i>`).join('')}</div>`;
const ok = (m) => ({ ok: true, msg: m }), no = (m) => ({ ok: false, msg: m });
const NPC = { k: 'assets/npc-penalaran.svg', n: 'assets/npc-penalaran.svg', s: 'assets/npc-sage.svg' };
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
  { id: 'E5-S06', tag: 'JUDGE', npc: 'k', title: 'Apakah satu contoh cukup?',
    say: 'Perhatikan pernyataan berikut! Apakah satu contoh sudah cukup untuk menjelaskan bahwa pernyataan tersebut berlaku?', ins: 'Nilai kecukupan contoh, lalu pilih alasannya.', hint: 'Nilai & beri alasan',
    stage() { return `<div class="prompt story"><b>Pernyataan:</b> “Hasil perkalian ¾ × ½ lebih kecil daripada ¾.”<br><b>Contoh:</b> ¾ × ½ = 3/8</div>${opts('d', [['a', 'Tidak cukup'], ['b', 'Cukup'], ['c', 'Ragu-ragu']])}${opts('w', [['a', 'Karena dengan angka lain pernyataan itu bisa saja tidak berlaku, jadi perlu alasan yang lebih umum.'], ['b', 'Karena contohnya benar dan masuk akal.']], true)}`; },
    bind() { wire(['d', 'w']); },
    check() {
      const d = val('d'), w = val('w');
      if (!d || !w) return no('Pilih penilaian dan alasannya dulu, ya.');
      if (d !== 'a') return no('Coba pikirkan: bagaimana jika angkanya berbeda? Apakah pernyataan itu masih pasti berlaku?');
      if (w !== 'a') return no('Penilaianmu tepat, tetapi alasannya perlu tentang apakah satu contoh berlaku untuk semua kasus.');
      return ok('Tepat! Satu contoh membantu melihat pola, tetapi belum cukup sebagai bukti untuk semua kasus.');
    } },

  { id: 'E5-S07', tag: 'BUILD', npc: 'k', title: 'Bangun buktinya',
    say: 'Susunlah alasanmu yang lengkap dengan melengkapi Claim — Evidence — Reason.', ins: 'Pilih satu klaim, satu bukti, dan satu alasan, serta jenis representasinya.', hint: 'Claim · Evidence · Reason',
    stage() { return `<div class="prompt"><b>Claim</b> (klaim)</div>${opts('c', [['a', 'Hasil ¾ × ½ lebih kecil dari ¾.'], ['b', 'Hasil ¾ × ½ lebih besar dari ¾.']], true)}
      <div class="prompt"><b>Evidence</b> (bukti)</div>${opts('e', [['a', 'Model area: ½ dari ¾ adalah 3/8, dan 3/8 < 6/8 (= ¾).'], ['b', 'Saya merasa hasilnya lebih kecil.']], true)}
      <div class="prompt"><b>Reason</b> (alasan)</div>${opts('r', [['a', 'Karena ½ berarti mengambil setengah dari ¾, jadi hasilnya pasti lebih kecil dari ¾.'], ['b', 'Karena angkanya lebih kecil.']], true)}
      <div class="prompt">Representasi bukti:</div>${opts('m', [['a', 'Model area'], ['b', 'Garis bilangan'], ['c', 'Simbol']])}`; },
    bind() { wire(['c', 'e', 'r', 'm']); },
    check() {
      if (!val('c') || !val('e') || !val('r') || !val('m')) return no('Lengkapi klaim, bukti, alasan, dan representasinya dulu, ya.');
      if (val('c') !== 'a') return no('Klaim: bandingkan ¾ × ½ = 3/8 dengan ¾ = 6/8. Mana yang lebih kecil?');
      if (val('e') !== 'a') return no('Klaimnya benar, tetapi bukti harus berupa model atau perhitungan, bukan perasaan.');
      if (val('r') !== 'a') return no('Alasan harus menghubungkan bukti dengan klaim: mengapa hasilnya lebih kecil?');
      return ok('Hebat! Klaim, bukti, dan alasanmu saling terhubung dengan jelas.');
    } },

  { id: 'E5-S08', tag: 'COMPARE', npc: 'k', title: 'Pilih alasan terkuat',
    say: 'Di bawah ini ada tiga alasan untuk pernyataan yang sama. Manakah yang paling kuat? Jelaskan alasannya!', ins: 'Pilih satu alasan terkuat dan jelaskan pilihanmu.', hint: 'Pilih alasan terkuat',
    stage() { return `<div class="prompt">Tiga alasan untuk pernyataan yang sama:</div>${opts('j', [['a', 'A. Karena rumusnya begitu: pembilang dikali pembilang, penyebut dikali penyebut.'], ['b', 'B. Karena 3 × 1 = 3 dan 4 × 2 = 8, jadi hasilnya 3/8.'], ['c', 'C. Karena ½ berarti mengambil setengah dari ¾, sehingga hasilnya lebih kecil, yaitu 3/8.']], true)}${opts('w', [['a', 'Karena menjelaskan mengapa hasilnya lebih kecil, bukan hanya cara menghitung.'], ['b', 'Karena paling pendek.'], ['c', 'Karena memuat angka paling banyak.']], true)}`; },
    bind() { wire(['j', 'w']); },
    check() {
      const j = val('j'), w = val('w');
      if (!j || !w) return no('Pilih alasan dan penjelasannya dulu, ya.');
      if (j === 'a') return no('Rumus menjelaskan cara menghitung, belum menjelaskan mengapa hasilnya lebih kecil.');
      if (j === 'b') return no('Hitungan itu benar, tetapi masih prosedural. Cari alasan yang menjelaskan maknanya.');
      if (w !== 'a') return no('Pilihanmu benar, tetapi alasan memilihnya perlu tentang "mengapa", bukan panjang atau banyaknya angka.');
      return ok('Tepat! Alasan C kuat karena menjelaskan makna perkaliannya, bukan hanya prosedur.');
    } },

  { id: 'E5-S09', tag: 'DEFEND', npc: 'n', title: 'Pertahankan alasanmu',
    say: 'Sekarang, yakinkan Dewan Penalaran! Jelaskan mengapa alasanmu berlaku juga jika angkanya berbeda, misalnya a/b × ½.', ins: 'Lengkapi bentuk umum, lalu pilih semua alasan yang berlaku umum.', hint: 'Bentuk umum',
    stage() { return `<div class="prompt">Yakinkan Dewan Penalaran!</div><div class="flow">${fr('a', 'b')} × ${fr(1, 2)} <span class="arr">=</span><span class="frac">a<u>${inp('k', '?', 50)} × b</u></span></div>${opts('g', [['a', 'Mengambil setengah dari bagian apa pun menghasilkan bagian yang lebih kecil.'], ['b', 'Penyebut menjadi dua kali lebih besar, sehingga nilainya lebih kecil.'], ['c', 'Hanya berlaku untuk ¾ × ½.'], ['d', 'Berlaku untuk semua bilangan tanpa syarat.']], true)}`; },
    bind() { wire(); },
    check() {
      if (num('k') !== 2) return no('a/b × 1/2 = a/(… × b): penyebut dikali berapa?');
      const g = val('g');
      if (g.includes('c')) return no('Alasanmu tidak hanya berlaku untuk ¾ × ½. Coba angka lain, misalnya ⅖ × ½.');
      if (g.includes('d')) return no('Hati-hati: ini berlaku untuk bilangan positif yang dikali pecahan antara 0 dan 1, bukan untuk semua bilangan.');
      return g === 'a|b' ? ok('Bagus! Alasanmu berlaku umum: a/b × ½ = a/2b, dan penyebut yang lebih besar membuat nilainya lebih kecil.') : no('Masih ada alasan umum lain yang benar. Pilih semua yang berlaku.');
    } },

  { id: 'E5-S10', tag: 'REFLECT', npc: 's', title: 'Refleksi misi 2',
    say: 'Mari refleksikan pembelajaranmu di Misi 2!', ins: 'Tulis jawabanmu dengan kata-katamu sendiri.', hint: 'Ketik jawabanmu',
    stage() { return `<div class="prompt">Mari refleksikan pembelajaranmu!</div>${ta('r1', '1. Apa yang membuat suatu alasan matematika dikatakan kuat?')}${ta('r2', '2. Apa perbedaan antara contoh dan bukti?')}${ta('r3', '3. Bagaimana kamu menjelaskan alasanmu agar lebih jelas?')}`; },
    bind() {},
    check() {
      const t = ['r1', 'r2', 'r3'].map((k) => $(k).value.trim());
      if (t.some((x) => x.length < 10)) return no('Tulis tiap jawaban sedikit lebih panjang, ya. Tidak ada jawaban yang salah!');
      return /bukti|contoh|alasan|semua|umum|mengapa|kasus/i.test(t.join(' ')) ? ok('Refleksi yang sangat baik! Contoh membantu melihat pola, tetapi bukti dan alasan yang kuat menjelaskan mengapa sesuatu berlaku untuk semua kasus.') : no('Coba gunakan kata seperti "bukti", "contoh", "alasan", atau "semua kasus" dalam jawabanmu.');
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
  $('stage').className = 'stage evid'; $('stage').innerHTML = s.stage(); s.bind(); addFx(s.npc);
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
  $('stage').innerHTML = `<div class="final"><h2>⚖️ Misi 2 Selesai!</h2><p>Kamu membedakan contoh dan bukti, menyusun klaim–bukti–alasan, memilih alasan terkuat, dan mempertahankannya untuk kasus umum.</p>
  <p>🏅 <b>Evidence Seal</b> diperoleh!</p><p><b>Skor: ${st.score} / 100</b></p><p><a class="ghost" href="../E5_M3/e5-misi3.html">Lanjut ke Misi 3: The Gallery of Competing Strategies →</a></p></div>`;
  addFx('s'); $('stage').classList.add('glow'); $('feedback').hidden = true; $('btn-check').hidden = true; $('title').textContent = 'SetGate_M2 (E5) = Complete'; $('npc').textContent = 'Luar biasa! Dewan menerima alasanmu.';
}
$('btn-check').onclick = onCheck;
$('btn-restart').onclick = () => { Object.assign(st, { i: 0, score: 0, passed: {} }); R = {}; $('btn-check').hidden = false; document.querySelectorAll('#gate li').forEach((li) => li.classList.remove('pass')); render(); };
render();
