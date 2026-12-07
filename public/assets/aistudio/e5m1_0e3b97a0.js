// Episode 5 · Misi 1 – The Chamber of Conjectures (DT 5.1 – OBSERVE & CONJECTURE)
// Variabel Construct 3: E5_M1_Scene (S01–S05), Conjecture_Initial, Conjecture_Revised, TestCases[], TestResult[]
const $ = (id) => document.getElementById(id);
const st = { i: 0, score: 0, tries: 0, passed: {} };
const frac = (n, d) => `<span class="frac">${n}<u>${d}</u></span>`;
const bar = (n, d, w = 150) => `<div class="bar-model" style="width:min(${w}px,86%)">${Array.from({ length: d }, (_, k) => `<i class="${k < n ? 'on' : ''}"></i>`).join('')}</div>`;
const ok = (m) => ({ ok: true, msg: m }), no = (m) => ({ ok: false, msg: m });
const NPC = { k: 'assets/npc-keeper.svg', s: 'assets/npc-sage.svg' };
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

let R = {};
const ta = (id, ph) => `<textarea id="${id}" placeholder="${ph}"></textarea>`;
const lab = (g) => (document.querySelector(`.opt[data-g="${g}"].sel`) || {}).textContent;
const fr = (a, b) => `<span class="frac">${a}<u>${b}</u></span>`;
const J = { a: 'Perkalian membuat bilangan menjadi lebih kecil.', b: 'Jika bilangan positif dikalikan pecahan antara 0 dan 1, hasilnya lebih kecil dari bilangan itu.', c: 'Perkalian membuat bilangan menjadi lebih besar.' };
const CASES = { a: ['4 × ½', '4 × ½ = 2 (lebih kecil dari 4)'], b: ['⅔ × ¾', '⅔ × ¾ = ½ (lebih kecil dari kedua faktor)'], c: ['0,8 × 0,5', '0,8 × 0,5 = 0,4 (lebih kecil dari 0,8)'], d: ['2 × ⅔', '2 × ⅔ = 4/3 (lebih kecil dari 2)'], e: ['3 × 2', '3 × 2 = 6 (lebih besar dari 3!)'] };
const scenes = [
  { id: 'E5-S01', tag: 'OBSERVE', npc: 'k', title: 'Amati polanya',
    say: 'Perhatikan beberapa hasil perkalian pecahan berikut! Pola apa yang kamu temukan?', ins: 'Amati tabel, pilih pola, lalu tulis kesimpulan awalmu.', hint: 'Amati tabel',
    stage() { return `<div class="prompt">Perhatikan hasil perkalian pecahan berikut!</div><table class="tbl"><tr><th>Faktor 1</th><th>Faktor 2</th><th>Hasil</th></tr>${[[[1, 2], [1, 4], [1, 8]], [[2, 3], [1, 2], [1, 3]], [[3, 4], [1, 8], [3, 32]]].map((r) => `<tr>${r.map((x) => `<td>${fr(x[0], x[1])}</td>`).join('')}</tr>`).join('')}</table>
      ${opts('q', [['a', 'A. Hasilnya lebih kecil daripada kedua faktornya.'], ['b', 'B. Hasilnya lebih besar daripada kedua faktornya.'], ['c', 'C. Hasilnya sama dengan salah satu faktornya.']], true)}${ta('r1', 'Pola yang kulihat: …')}`; },
    bind() { wire(['q']); },
    check() {
      if (!val('q')) return no('Pilih satu pola dulu, ya.');
      if (val('q') !== 'a') return no('Apa yang sama dari ketiga contoh? Bandingkan hasil dengan tiap faktor di setiap baris.');
      if ($('r1').value.trim().length < 8) return no('Tuliskan pola dengan kata-katamu sendiri, ya.');
      return ok('Bagus! Pola yang kamu temukan: hasil perkalian dua pecahan antara 0 dan 1 lebih kecil dari kedua faktornya.');
    } },

  { id: 'E5-S02', tag: 'CONJECTURE', npc: 'k', title: 'Susun dugaan',
    say: 'Tuliskan dugaan (conjecture) berdasarkan pola yang kamu temukan. Gunakan kata bantu bila perlu!', ins: 'Pilih kalimat dugaan, lalu tulis dengan kata-katamu.', hint: 'Pilih & tulis dugaan',
    stage() { return `<div class="prompt">Saya menduga bahwa …</div>${opts('j', [['a', 'A. ' + J.a], ['b', 'B. ' + J.b], ['c', 'C. ' + J.c]], true)}${ta('r1', 'Dalam kata-kataku, dugaanku adalah …')}`; },
    bind() { wire(['j']); },
    check() {
      const j = val('j');
      if (!j) return no('Pilih satu kalimat dugaan dulu, ya.');
      if (j === 'c') return no('Bandingkan lagi hasil dan faktor pada tabel. Apakah hasilnya membesar?');
      if ($('r1').value.trim().length < 8) return no('Coba tuliskan dugaanmu dengan menyebutkan kondisinya, misalnya "pecahan antara 0 dan 1".');
      R.conj = J[j];
      return ok(j === 'a' ? 'Dugaan awal tersusun! Dugaan ini masih bersifat umum, jadi kita perlu mengujinya.' : 'Dugaan yang tepat dan menyebut kondisi! Sekarang kita uji dengan beberapa kasus.');
    } },

  { id: 'E5-S03', tag: 'TEST', npc: 'k', title: 'Uji dugaanmu',
    say: 'Ujilah dugaanmu! Pilih beberapa kasus yang akan kamu gunakan.', ins: 'Pilih minimal dua kasus, termasuk satu yang menantang dugaanmu.', hint: 'Pilih kasus uji',
    stage() { return `<div class="prompt">Ujilah dugaanmu dengan beberapa kasus!</div>${opts('t', Object.entries(CASES).map(([k, v]) => [k, v[0]]))}`; },
    bind() { wire(); },
    check() {
      const v = val('t').split('|').filter(Boolean);
      if (v.length < 2) return no('Pilih minimal dua kasus untuk menguji dugaanmu.');
      if (!v.includes('e')) return no('Pilih juga satu kasus yang mungkin tidak sesuai dengan dugaanmu, misalnya dengan bilangan lebih dari 1.');
      return ok('Hasil ujimu: ' + v.map((k) => CASES[k][1]).join('; ') + '. Dugaan awal tidak berlaku pada semua kasus.');
    } },

  { id: 'E5-S04', tag: 'REVISE', npc: 'k', title: 'Revisi dugaan',
    say: 'Apakah dugaanmu masih berlaku untuk semua kasus? Jika tidak, perbaiki dugaanmu!', ins: 'Pilih dugaan revisi dan alasannya.', hint: 'Revisi dugaan',
    stage() { return `<div class="prompt story"><b>Dugaan awal:</b> ${R.conj || J.a}</div>${opts('r', [['a', 'A. ' + J.a], ['b', 'B. ' + J.b], ['c', 'C. Perkalian dengan bilangan lebih besar dari 1 membuat hasil lebih kecil.']], true)}${opts('w', [['a', 'Karena ada kasus (mis. 3 × 2 = 6) yang tidak sesuai dugaan awal, jadi syaratnya harus jelas.'], ['b', 'Karena dugaan sebaiknya tidak pernah diubah.']], true)}`; },
    bind() { wire(['r', 'w']); },
    check() {
      if (!val('r') || !val('w')) return no('Pilih dugaan revisi dan alasannya dulu, ya.');
      if (val('r') === 'a') return no('Dugaan yang sama belum menjawab kasus yang tidak sesuai tadi. Tambahkan syarat yang jelas.');
      if (val('r') !== 'b') return no('Cek lagi dengan 3 × 2 dan 4 × ½: faktor mana yang membuat hasil mengecil?');
      if (val('w') !== 'a') return no('Dugaan boleh dan perlu direvisi bila ada bukti yang tidak sesuai.');
      R.rev = J.b; return ok('Tepat! Dugaan revisimu menyebut syarat (pecahan antara 0 dan 1) sehingga berlaku pada kasus yang diuji.');
    } },

  { id: 'E5-S05', tag: 'REFLECT', npc: 's', title: 'Refleksi misi 1',
    say: 'Mari refleksikan penyelidikanmu di Misi 1!', ins: 'Tulis jawabanmu dengan kata-katamu sendiri.', hint: 'Ketik jawabanmu',
    stage() { return `<div class="prompt">Mari refleksikan penyelidikanmu!</div>${ta('r1', '1. Apa bedanya pengamatan dan dugaan?')}${ta('r2', '2. Mengapa dugaan perlu diuji dengan beberapa kasus?')}${ta('r3', '3. Apa yang kamu pelajari dari proses merevisi dugaan?')}`; },
    bind() {},
    check() {
      const t = ['r1', 'r2', 'r3'].map((k) => $(k).value.trim());
      if (t.some((x) => x.length < 10)) return no('Tulis tiap jawaban sedikit lebih panjang, ya. Tidak ada jawaban yang salah!');
      return /pola|dugaan|uji|kasus|contoh|bukti|revisi/i.test(t.join(' ')) ? ok('Refleksi yang sangat baik! Dugaan lahir dari pola, diuji dengan kasus, dan direvisi bila ada bukti yang tidak sesuai.') : no('Coba gunakan kata seperti "pola", "dugaan", "kasus", atau "bukti" dalam jawabanmu.');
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
  $('stage').className = 'stage conj'; $('stage').innerHTML = s.stage(); s.bind(); addFx(s.npc);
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
  $('stage').innerHTML = `<div class="final"><h2>🔭 Misi 1 Selesai!</h2><p>Kamu mengamati pola, menyusun dugaan, mengujinya dengan beberapa kasus, dan merevisinya berdasarkan bukti.</p>
  <p>💎 <b>Conjecture Crystal</b> diperoleh!</p><p><b>Skor: ${st.score} / 100</b></p><p class="muted">Dugaan revisimu: ${R.rev || '-'}</p><p><a class="ghost" href="e5-misi2.html">Lanjut ke Misi 2: The Hall of Mathematical Evidence →</a></p></div>`;
  addFx('s'); $('stage').classList.add('glow'); $('feedback').hidden = true; $('btn-check').hidden = true; $('title').textContent = 'SetGate_M1 (E5) = Complete'; $('npc').textContent = 'Luar biasa! Dugaanmu kini berdasar bukti.';
}
$('btn-check').onclick = onCheck;
$('btn-restart').onclick = () => { Object.assign(st, { i: 0, score: 0, passed: {} }); R = {}; $('btn-check').hidden = false; document.querySelectorAll('#gate li').forEach((li) => li.classList.remove('pass')); render(); };
render();
