// Episode 4 · Misi 2 – The Chamber of Model Validation (DT 4.2 – VALIDATE)
// Variabel Construct 3: E4_M2_Scene (S06–S10), ValidityCheck, ModelCorrect, RevisionCount, ChecklistOK
const $ = (id) => document.getElementById(id);
const st = { i: 0, score: 0, tries: 0, passed: {} };
const frac = (n, d) => `<span class="frac">${n}<u>${d}</u></span>`;
const bar = (n, d, w = 150) => `<div class="bar-model" style="width:min(${w}px,86%)">${Array.from({ length: d }, (_, k) => `<i class="${k < n ? 'on' : ''}"></i>`).join('')}</div>`;
const ok = (m) => ({ ok: true, msg: m }), no = (m) => ({ ok: false, msg: m });
const NPC = { v: 'assets/npc-validasi.svg', l: 'assets/npc-penjaga-lembah.svg', p: 'assets/npc-pustakawan.svg', g: 'assets/npc-gerbang.svg', s: 'assets/npc-sage.svg' };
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
const pick = (g, right, okm, nom) => { const v = val(g); return !v ? no('Pilih satu jawaban dulu, ya.') : v === right ? ok(okm) : no(nom); };
const fr = (a, b) => `<span class="frac">${a}<u>${b}</u></span>`;
const scenes = [
  { id: 'S06', tag: 'CHECK', npc: 'v', title: 'Jawaban yang mencurigakan',
    say: 'Model ini menghasilkan ¾ × 5/4 = 15/16, padahal konteksnya meminta bagian dari ¾ lahan. Menurutmu, apakah hasil ini masuk akal?', ins: 'Nilai kewajaran hasilnya, lalu pilih alasannya.', hint: 'Periksa kewajaran',
    stage() { return `<div class="prompt story"><b>Perhatikan model dan hasil berikut!</b><br>Konteks: ambil <i>sebagian</i> dari ¾ lahan.</div><div class="big">${fr(3, 4)} × ${fr(5, 4)} = ${fr(15, 16)}</div>
      ${opts('j', [['y', '✔ Ya, masuk akal'], ['n', '✘ Tidak masuk akal']])}${opts('w', [['a', 'Hasilnya lebih besar dari ¾, padahal hanya mengambil sebagian dari ¾.'], ['b', 'Karena 15/16 adalah pecahan.'], ['c', 'Karena angkanya besar.']], true)}`; },
    bind() { wire(['j', 'w']); },
    check() {
      const j = val('j'), w = val('w');
      if (!j) return no('Nilai dulu apakah hasilnya masuk akal.');
      if (j === 'y') return no('Ragu? Bandingkan 15/16 dengan ¾ (=12/16). Apakah sebagian dari ¾ bisa lebih besar dari ¾?');
      if (w !== 'a') return no('Penilaianmu tepat, tetapi alasannya perlu membandingkan hasil dengan ¾.');
      return ok('Tepat! Hasil 15/16 lebih besar dari ¾. Kita perlu memeriksa kembali modelnya.');
    } },

  { id: 'S07', tag: 'ANALYZE', npc: 'l', title: 'Periksa struktur model',
    say: 'Periksa model dengan konteks! Bagian mana yang tidak sesuai?', ins: 'Pilih bagian yang tidak sesuai dan alasannya.', hint: 'Cocokkan dengan konteks',
    stage() { return `<div class="prompt story"><b>Konteks:</b> Ambil ⅔ dari ¾ lahan.<br><b>Model yang diberikan:</b> ${fr(3, 4)} ÷ ${fr(2, 3)}</div>
      ${opts('p', [['a', 'Operasi (÷)'], ['b', 'Pecahan ⅔'], ['c', 'Pecahan ¾'], ['d', 'Semua sesuai']])}${opts('w', [['a', 'Karena "⅔ dari ¾" berarti dikali.'], ['b', 'Karena ⅔ lebih kecil dari ¾.']], true)}`; },
    bind() { wire(['p', 'w']); },
    check() {
      const p = val('p');
      if (!p) return no('Pilih bagian yang tidak sesuai dulu, ya.');
      if (p === 'd') return no('Hampir semua pecahan sudah sesuai konteks. Periksa lagi operasi yang dipakai.');
      if (p !== 'a') return no('Pecahan ⅔ dan ¾ sudah sesuai dengan konteks. Lihat operasi yang menghubungkan keduanya.');
      return val('w') === 'a' ? ok('Bagus! Karena yang diminta "⅔ dari ¾", model yang tepat adalah perkalian (×).') : no('Bagian yang kamu pilih benar. Alasannya: kata "dari" pada pecahan berarti dikali.');
    } },

  { id: 'S08', tag: 'REVISE', npc: 'p', title: 'Perbaiki modelnya',
    say: 'Sekarang, perbaiki model sebelumnya! Pilih model yang benar dan representasi yang membantu untuk memeriksa kesesuaiannya.', ins: 'Pilih representasi dan operasi, lalu tulis hasil sederhananya.', hint: 'Revisi model',
    stage() { return `<div class="prompt story"><b>Konteks:</b> Ambil ⅔ dari ¾ lahan. <b>Draft model:</b> ${fr(3, 4)} ÷ ${fr(2, 3)} ✘</div>
      ${opts('r', [['a', 'Area'], ['b', 'Batang'], ['c', 'Garis bilangan']])}${opts('o', [['a', '+'], ['b', '−'], ['c', '×'], ['d', '÷']])}
      <div class="flow">${fr(3, 4)}<span class="arr">?</span>${fr(2, 3)}<span class="arr">=</span><span class="frac">${inp('n', '?', 60)}<u>${inp('d', '?', 60)}</u></span></div>`; },
    bind() { wire(['r', 'o']); },
    check() {
      if (!val('r')) return no('Pilih representasi untuk membantumu memeriksa dulu, ya.');
      if (val('o') !== 'c') return no('Model revisimu harus sesuai konteks "⅔ dari ¾". Operasi apa yang cocok?');
      if (num('n') === 1 && num('d') === 2) return ok('Hebat! Modelmu sudah benar: ¾ × ⅔ = ½. Model area membantu menunjukkan ⅔ bagian dari ¾ lahan.');
      return no('Kalikan ¾ × ⅔ = 6/12, lalu sederhanakan hasilnya.');
    } },

  { id: 'S09', tag: 'VALIDATE', npc: 'g', title: 'Validasi hasil',
    say: 'Kamu telah memperoleh hasil ½. Sekarang periksa setiap aspek validasi: pilih pernyataan yang benar!', ins: 'Pilih semua pernyataan validasi yang benar.', hint: 'Centang yang benar',
    stage() { return `<div class="prompt">Validasi hasil: ${fr(3, 4)} × ${fr(2, 3)} = ${fr(6, 12)} = ${fr(1, 2)}</div>${opts('v', [['a', 'Hasil perhitungan benar.'], ['b', 'Nilai masuk akal: ½ lebih kecil dari ¾.'], ['c', 'Satuan/tujuan sesuai: bagian dari seluruh lahan.'], ['d', 'Hasil menjawab pertanyaan yang diajukan.'], ['e', 'Hasil harus lebih besar dari ¾.']], true)}`; },
    bind() { wire(); },
    check() {
      const v = val('v');
      if (v === 'a|b|c|d') return ok('Sangat baik! Hasil ½ masuk akal karena lebih kecil dari ¾, dan satuannya sesuai menjawab pertanyaan.');
      if (v.includes('e')) return no('Mengambil sebagian dari ¾ justru menghasilkan nilai yang lebih kecil dari ¾.');
      return no('Masih ada aspek validasi yang belum kamu pilih: hitungan, kewajaran, satuan/tujuan, dan jawaban.');
    } },

  { id: 'S10', tag: 'REFLECT', npc: 's', title: 'Refleksi misi 2',
    say: 'Sekarang, refleksikan pengalamanmu di Misi 2. Tuliskan jawaban singkat untuk tiga pertanyaan berikut!', ins: 'Tulis jawabanmu dengan kata-katamu sendiri.', hint: 'Ketik jawabanmu',
    stage() { return `<div class="prompt">Mari refleksikan proses validasimu!</div>${ta('r1', '1. Mengapa jawaban numerik yang benar belum tentu sesuai konteks?')}${ta('r2', '2. Apa yang perlu diperiksa setelah mendapatkan hasil?')}${ta('r3', '3. Apa manfaat merevisi model dari hasil?')}`; },
    bind() {},
    check() {
      const t = ['r1', 'r2', 'r3'].map((k) => $(k).value.trim());
      if (t.some((x) => x.length < 10)) return no('Tulis tiap jawaban sedikit lebih panjang, ya. Tidak ada jawaban yang salah!');
      return /konteks|masuk akal|model|satuan|tujuan|wajar/i.test(t.join(' ')) ? ok('Refleksi yang sangat baik! Kamu paham bahwa hasil perlu diperiksa terhadap konteks dan model perlu direvisi jika tidak sesuai.') : no('Coba gunakan kata kunci seperti "konteks", "masuk akal", "model", atau "satuan" dalam jawabanmu.');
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
  $('stage').className = 'stage val'; $('stage').innerHTML = s.stage(); s.bind(); addFx(s.npc);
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
  $('stage').innerHTML = `<div class="final"><h2>🧪 Misi 2 Selesai!</h2><p>Kamu memeriksa kewajaran hasil, menilai kesesuaian model, merevisinya, dan memvalidasi jawabanmu terhadap konteks.</p>
  <p><b>Skor: ${st.score} / 100</b></p><p><a class="ghost" href="e4-misi3.html">Lanjut ke Misi 3: The Academy of Universal Models →</a></p></div>`;
  addFx('s'); $('stage').classList.add('glow'); $('feedback').hidden = true; $('btn-check').hidden = true; $('title').textContent = 'SetGate_M2 (E4) = Complete'; $('npc').textContent = 'Luar biasa! Modelmu sudah teruji.';
}
$('btn-check').onclick = onCheck;
$('btn-restart').onclick = () => { Object.assign(st, { i: 0, score: 0, passed: {} }); $('btn-check').hidden = false; document.querySelectorAll('#gate li').forEach((li) => li.classList.remove('pass')); render(); };
render();
