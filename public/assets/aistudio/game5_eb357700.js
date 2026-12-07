// Episode 3 · Reflection – The Chamber of Connected Representations
// Variabel Construct 3: E3_Ref_Scene (S21–S30), Ref_Score, E3_MissionReview, StrategyChoice, Confidence_Post_E3, AffectiveRate
const $ = (id) => document.getElementById(id);
const st = { i: 0, score: 0, tries: 0, passed: {} };
const frac = (n, d) => `<span class="frac">${n}<u>${d}</u></span>`;
const bar = (n, d, w = 150) => `<div class="bar-model" style="width:min(${w}px,86%)">${Array.from({ length: d }, (_, k) => `<i class="${k < n ? 'on' : ''}"></i>`).join('')}</div>`;
const ok = (m) => ({ ok: true, msg: m }), no = (m) => ({ ok: false, msg: m });
const NPC = { s: 'assets/npc-pedagang.svg', g: 'assets/npc-gerbang.svg', p: 'assets/npc-pustakawan.svg', m: 'assets/npc-pedagang.svg' };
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
const pick = (g, right, okm, nom) => { const v = val(g); return !v ? no('Pilih satu jawaban dulu, ya.') : v === right ? ok(okm) : no(nom); };
const lab = (g) => (document.querySelector(`.opt[data-g="${g}"].sel`) || {}).textContent;
const line = (...x) => `<div class="flow">${x.map((h, i) => (i ? '<span class="arr">=</span>' : '') + h).join('')}</div>`;
const scenes = [
  { id: 'S21', tag: 'ORIENT', npc: 's', title: 'Orientasi refleksi',
    say: 'Sekarang, mari kita rangkum dan pikirkan kembali pengalaman belajarmu.', ins: 'Ketuk setiap misi untuk mengingatnya, lalu mulai refleksi.', hint: 'Ketuk misi',
    stage() { return `<div class="prompt">Kamu telah menyelesaikan 4 misi di Episode 3! Mari kita refleksikan apa yang kamu pelajari.</div><div class="opts">${[['🌊', 'Misi 1', 'Kesetaraan'], ['🏛️', 'Misi 2', 'Keterkaitan'], ['📚', 'Misi 3', 'Pola'], ['🛒', 'Misi 4', 'Penerapan']].map(([e, a, b]) => `<button class="opt crate"><span style="font-size:2rem">${e}</span><small>${a}</small><span>${b}</span></button>`).join('')}</div>`; },
    bind() { document.querySelectorAll('.crate').forEach((b) => (b.onclick = () => b.classList.toggle('done'))); },
    check() { return ok('Siap! Ayo kita ingat kembali pengalamanmu satu per satu.'); } },

  { id: 'S22', tag: 'SAME', npc: 'g', title: 'Apa yang tetap sama?',
    say: 'Apa yang tetap sama pada ketiga representasi ini?', ins: 'Pilih satu jawaban.', hint: 'Pilih jawaban',
    stage() { return `<div class="prompt">Apa yang tetap sama pada ketiga representasi ini?</div>${line(frac(1, 2), bar(1, 2, 120), '0,5')}${opts('q', [['a', 'A. Kuantitas / nilainya sama.'], ['b', 'B. Bentuknya sama.'], ['c', 'C. Cara menuliskannya sama.']], true)}`; },
    bind() { wire(['q']); },
    check() { return pick('q', 'a', 'Tepat! Kuantitas atau nilainya tetap sama walaupun bentuk representasinya berbeda.', 'Perhatikan: ½, gambar, dan 0,5 tampak berbeda. Apa yang tidak berubah?'); } },

  { id: 'S23', tag: 'CONNECT', npc: 's', title: 'Hubungan antarrepresentasi',
    say: 'Jelaskan hubungan antara gambar, pecahan, desimal, dan garis bilangan tersebut.', ins: 'Tulis penjelasan singkat dengan kata-katamu.', hint: 'Ketik penjelasan',
    stage() { return `<div class="prompt">Jelaskan hubungan representasi berikut!</div>${line(bar(3, 5, 150), frac(3, 5), '0,6')}${ta('r1', 'Tuliskan penjelasanmu…')}`; },
    bind() {},
    check() {
      const t = $('r1').value.trim();
      if (t.length < 10) return no('Tuliskan sedikit lebih panjang, ya.');
      return /nilai|sama|kuantitas|setara|ekuivalen|0,6|6\/10|bagian/i.test(t) ? ok('Penjelasanmu jelas! Kamu menghubungkan beberapa representasi menjadi satu kuantitas.') : no('Coba gunakan kata seperti "nilai sama", "setara", atau "kuantitas" dalam penjelasanmu.');
    } },

  { id: 'S24', tag: 'MEANING', npc: 'p', title: 'Makna konversi',
    say: 'Menurutmu, apa yang terjadi ketika 3/4 diubah menjadi 0,75? Apakah nilainya berubah?', ins: 'Pilih satu jawaban.', hint: 'Pilih jawaban',
    stage() { return `<div class="prompt">Apa arti mengubah pecahan menjadi desimal?</div>${line(frac(3, 4), frac(75, 100), '0,75')}${opts('q', [['a', 'A. Bentuknya berubah, nilainya tetap sama.'], ['b', 'B. Nilainya ikut berubah.'], ['c', 'C. Bentuk dan nilainya sama-sama tidak berubah.']], true)}`; },
    bind() { wire(['q']); },
    check() { return pick('q', 'a', 'Benar! Mengubah pecahan ke desimal hanya mengubah bentuk penulisan, bukan nilainya.', '3/4 dan 0,75 ditulis berbeda. Apakah banyaknya (kuantitasnya) ikut berubah?'); } },

  { id: 'S25', tag: 'STRATEGY', npc: 's', title: 'Refleksi strategi',
    say: 'Pilih strategi yang paling sering membantumu, lalu jelaskan alasannya!', ins: 'Pilih satu strategi dan tulis alasannya.', hint: 'Pilih & jelaskan',
    stage() { return `<div class="prompt">Strategi apa yang paling membantumu?</div>${opts('s', [['a', 'Pecahan ekuivalen'], ['b', 'Pembagian'], ['c', 'Model visual'], ['d', 'Garis bilangan']])}${ta('r1', 'Mengapa strategi itu membantumu?')}`; },
    bind() { wire(['s']); },
    check() {
      if (!val('s')) return no('Pilih satu strategi dulu, ya.');
      if ($('r1').value.trim().length < 8) return no('Tulis alasanmu sedikit lebih panjang, ya.');
      R.s = lab('s'); return ok('Terima kasih! Strategi yang cocok membantu kita memahami kuantitas dengan lebih mudah.');
    } },

  { id: 'S26', tag: 'COMPARE', npc: 'm', title: 'Membandingkan kuantitas',
    say: 'Apa langkah yang paling tepat untuk membandingkan kuantitas dengan bentuk berbeda?', ins: 'Pilih satu jawaban.', hint: 'Pilih jawaban',
    stage() { return `<div class="prompt">Bandingkan: ${'3/4'}, 0,8, dan ${'7/10'}</div>${opts('q', [['a', 'A. Samakan bentuknya dulu, baru bandingkan.'], ['b', 'B. Pilih angka yang tampak paling besar.'], ['c', 'C. Bandingkan penyebutnya saja.']], true)}`; },
    bind() { wire(['q']); },
    check() { return pick('q', 'a', 'Tepat! Dengan bentuk yang sama, kuantitas lebih mudah dibandingkan.', 'Bentuk yang berbeda bisa menyesatkan. Apa yang perlu dilakukan sebelum membandingkan?'); } },

  { id: 'S27', tag: 'FLEXIBLE', npc: 'g', title: 'Fleksibilitas representasi',
    say: 'Apakah ada satu representasi yang selalu paling baik?', ins: 'Pilih satu jawaban.', hint: 'Pilih jawaban',
    stage() { return `<div class="prompt">Apakah ada satu representasi yang selalu paling baik?</div>${opts('q', [['a', 'A. Ya, selalu satu yang terbaik.'], ['b', 'B. Tidak, tergantung tujuan dan masalahnya.']], true)}`; },
    bind() { wire(['q']); },
    check() { return pick('q', 'b', 'Bagus! Representasi terbaik bergantung pada tujuan: desimal untuk membandingkan, model visual untuk memahami, dan seterusnya.', 'Ingat misi-misimu: pada situasi berbeda, strategi yang paling membantu juga berbeda.'); } },

  { id: 'S28', tag: 'AFFECT', npc: 'g', title: 'Refleksi perasaan',
    say: 'Bagian mana yang paling menantang untukmu? Bagaimana perasaanmu saat belajar?', ins: 'Pilih satu misi dan satu perasaan. Tidak ada jawaban salah.', hint: 'Pilih jujur',
    stage() { return `<div class="prompt">Pilih misi yang paling menantang dan perasaanmu!</div>${opts('m', [['1', 'Misi 1'], ['2', 'Misi 2'], ['3', 'Misi 3'], ['4', 'Misi 4']])}${opts('f', [['a', '😊 Percaya diri'], ['b', '😐 Cukup'], ['c', '😟 Masih sulit']])}`; },
    bind() { wire(['m', 'f']); },
    check() {
      if (!val('m') || !val('f')) return no('Pilih misi dan perasaanmu dulu, ya.');
      R.m = lab('m'); R.f = lab('f');
      return ok(val('f') === 'c' ? 'Terima kasih sudah jujur. Wajar merasa sulit; terus berlatih ya, kamu pasti bisa!' : 'Terima kasih sudah berbagi perasaanmu!');
    } },

  { id: 'S29', tag: 'CONFIDENCE', npc: 's', title: 'Cek keyakinan',
    say: 'Seberapa yakin kamu sekarang dalam memilih dan menggunakan representasi?', ins: 'Pilih 1 sampai 5 bintang.', hint: 'Pilih bintang',
    stage() { return `<div class="prompt">Seberapa yakin kamu sekarang?</div><div class="stars">${opts('c', [1, 2, 3, 4, 5].map((n) => [String(n), '⭐'.repeat(n)]))}</div>`; },
    bind() { wire(['c']); },
    check() {
      const c = val('c'); if (!c) return no('Pilih jumlah bintang dulu, ya.');
      R.c = c; return ok(+c >= 4 ? 'Hebat! Keyakinanmu menunjukkan kemajuan belajarmu.' : 'Terima kasih sudah jujur. Keyakinan akan tumbuh seiring latihan.');
    } },

  { id: 'S30', tag: 'COMPLETE', npc: 's', title: 'Episode 3 selesai!',
    say: 'Kamu telah menyelesaikan Episode 3 dengan sangat baik. Lanjut ke Episode 4 kapan pun kamu siap!', ins: 'Lihat ringkasan, lalu selesaikan episode.', hint: 'Ringkasan',
    stage() { return `<div class="prompt">Episode 3 Selesai!</div><div class="opts">${['Kesetaraan', 'Keterkaitan', 'Pola', 'Penerapan'].map((t) => `<button class="opt crate done"><span style="font-size:2rem">🏅</span><span>${t}</span></button>`).join('')}</div>`; },
    bind() {},
    check() { return ok('Selamat! Kamu menguasai representasi pecahan, desimal, dan visual.'); } },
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
  $('stage').className = 'stage chm'; $('stage').innerHTML = s.stage(); s.bind(); addFx(s.npc);
  $('btn-check').firstChild.textContent = 'Periksa jawaban '; $('btn-check').dataset.mode = 'check'; $('score').textContent = st.score;
}
function onCheck() {
  const s = scenes[st.i], btn = $('btn-check');
  if (btn.dataset.mode === 'next') { if (st.i < scenes.length - 1) { st.i++; return render(); } return finish(); }
  const r = s.check(); st.tries++; fb(r.ok, r.msg);
  if (r.ok) {
    st.score += st.tries === 1 ? 10 : 5; $('score').textContent = st.score; $('stage').classList.add('glow'); st.passed[s.id] = true;
    document.querySelectorAll('#gate li').forEach((li) => st.passed[li.dataset.s] && li.classList.add('pass'));
    btn.firstChild.textContent = st.i < scenes.length - 1 ? 'Lanjut ' : 'Selesaikan misi '; btn.dataset.mode = 'next';
  }
}
function finish() {
  $('stage').innerHTML = `<div class="final"><h2>🏆 Episode 3 Selesai!</h2><p>Kamu memahami bahwa pecahan, desimal, dan model visual dapat menunjukkan kuantitas yang sama.</p>
  <p><b>Skor refleksi: ${st.score} / 100</b></p>
  <p class="muted">Strategi favorit: ${R.s || '-'} · Paling menantang: ${R.m || '-'} · Perasaan: ${R.f || '-'} · Keyakinan: ${'⭐'.repeat(+R.c || 0) || '-'}</p>
  <p><a class="ghost" href="../E4_M1/e4-misi1.html">Lanjut ke Episode 4: Mathematical Modelling →</a></p></div>`;
  addFx('s'); $('stage').classList.add('glow'); $('feedback').hidden = true; $('btn-check').hidden = true; $('title').textContent = 'SetEpisodeComplete(E3) = true'; $('npc').textContent = 'Luar biasa! Sampai jumpa di Episode 4.';
}
$('btn-check').onclick = onCheck;
$('btn-restart').onclick = () => { Object.assign(st, { i: 0, score: 0, passed: {} }); R = {}; $('btn-check').hidden = false; document.querySelectorAll('#gate li').forEach((li) => li.classList.remove('pass')); render(); };
render();
