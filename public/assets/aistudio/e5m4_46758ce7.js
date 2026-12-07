// Episode 5 · Misi 4 – The Summit of Generalization (DT 5.4 – GENERALIZE)
// Variabel Construct 3: E5_M4_Scene (S16–S20), ClassifyResult, CounterexampleOK, GeneralizationText, ClaimStatus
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
const parse = (s) => { s = String(s).trim().replace(',', '.'); if (s.includes('/')) { const [a, b] = s.split('/'); return a / b; } return parseFloat(s); };
const ST = [['Perkalian membuat bilangan lebih besar.', 'k'], ['Pembagian membuat bilangan lebih kecil.', 'k'], ['0,5 = ½.', 'a'], ['Jika pembilang tetap, semakin besar penyebut, semakin besar pecahan.', 'n']];
const SC = [['a', 'Selalu benar'], ['k', 'Kadang benar'], ['n', 'Tidak pernah benar']];
const scenes = [
  { id: 'E5-S16', tag: 'CLASSIFY', npc: 'n', title: 'Selalu, kadang, atau tidak pernah?',
    say: 'Perhatikan beberapa pernyataan berikut! Tentukan apakah setiap pernyataan selalu benar, kadang benar, atau tidak pernah benar!', ins: 'Pilih satu kategori untuk setiap pernyataan.', hint: 'Klasifikasikan',
    stage() { return ST.map((s, i) => `<div class="prompt" style="text-align:left;margin:0">${i + 1}. ${s[0]}</div><div class="sm">${opts('s' + i, SC)}</div>`).join(''); },
    bind() { ST.forEach((_, i) => wire(['s' + i])); document.querySelectorAll('.opt[data-k]').forEach((b) => { const g = b.dataset.g; b.onclick = () => { document.querySelectorAll(`.opt[data-g="${g}"]`).forEach((x) => x.classList.remove('sel')); b.classList.add('sel'); }; }); },
    check() {
      if (ST.some((_, i) => !val('s' + i))) return no('Klasifikasikan keempat pernyataan dulu, ya.');
      const bad = ST.map((s, i) => (val('s' + i) === s[1] ? 0 : i + 1)).filter(Boolean);
      return bad.length ? no('Periksa pernyataan nomor ' + bad.join(', ') + '. Coba cari satu contoh yang membuat pernyataan itu salah.') : ok('Tepat! Tidak semua pernyataan sama: ada yang selalu benar, ada yang hanya benar pada kondisi tertentu, dan ada yang tidak pernah benar.');
    } },

  { id: 'E5-S17', tag: 'COUNTEREXAMPLE', npc: 's', title: 'Temukan contoh tandingan',
    say: 'Pernyataan berikut diklaim selalu benar: “Pembagian selalu menghasilkan bilangan lebih kecil.” Dapatkah kamu menemukan satu contoh yang menunjukkan bahwa pernyataan ini tidak selalu benar?', ins: 'Tulis satu contoh pembagian, lalu pilih alasan mengapa contoh itu membantah klaim.', hint: 'Cari counterexample',
    stage() { return `<div class="prompt story">Klaim: “Pembagian selalu menghasilkan bilangan lebih kecil.”</div><div class="flow"><span class="big">Contohku:</span>${inp('a', '…', 70)}<span class="arr">÷</span>${inp('b', '…', 70)}<span class="arr">=</span>${inp('c', '…', 70)}</div>${opts('w', [['a', 'Membagi dengan bilangan antara 0 dan 1 menghasilkan hasil yang lebih besar.'], ['b', 'Hasil pembagian selalu besar.']], true)}`; },
    bind() { wire(['w']); },
    check() {
      const a = parse($('a').value), b = parse($('b').value), c = parse($('c').value);
      if ([a, b, c].some((x) => isNaN(x))) return no('Isi ketiga kolom contohmu dulu, ya. Boleh pakai pecahan seperti 1/2.');
      if (!(a > 0 && b > 0 && b < 1)) return no('Ingat, coba bagi suatu bilangan positif dengan pecahan antara 0 dan 1.');
      if (Math.abs(c - a / b) > 0.01) return no('Hitung ulang hasil pembagiannya dengan teliti.');
      if (!val('w')) return no('Pilih alasan mengapa contohmu membantah klaim.');
      return val('w') === 'a' ? ok('Tepat! Contoh tandingan seperti ' + a + ' ÷ ' + b + ' = ' + +c.toFixed(2) + ' menunjukkan bahwa pembagian tidak selalu membuat bilangan lebih kecil.') : no('Contohmu benar, tetapi alasannya perlu menjelaskan mengapa hasilnya justru lebih besar.');
    } },

  { id: 'E5-S18', tag: 'CONDITIONS', npc: 'n', title: 'Tentukan syaratnya',
    say: 'Perhatikan generalisasi berikut! “Perkalian membuat bilangan lebih kecil.” Pernyataan ini masih terlalu umum. Lengkapi dengan syarat yang tepat!', ins: 'Lengkapi kalimat: Jika …, maka hasil perkaliannya … daripada bilangan awal.', hint: 'Lengkapi syarat',
    stage() { return `<div class="prompt story">Jika …</div>${opts('c', [['a', 'bilangan positif dikalikan pecahan antara 0 dan 1'], ['b', 'bilangan dikalikan bilangan apa pun'], ['c', 'bilangan positif dikalikan bilangan lebih dari 1']], true)}<div class="prompt story">maka hasil perkaliannya … daripada bilangan awal.</div>${opts('r', [['x', 'lebih kecil'], ['y', 'lebih besar'], ['z', 'sama']])}`; },
    bind() { wire(['c', 'r']); },
    check() {
      const c = val('c'), r = val('r');
      if (!c || !r) return no('Lengkapi syarat dan hasilnya dulu, ya.');
      if (c === 'b') return no('Syaratnya masih terlalu umum. Apa jenis bilangan pengalinya agar hasilnya mengecil?');
      if (c === 'c') return no(r === 'y' ? 'Pernyataan itu juga benar, tetapi tidak memperbaiki generalisasi tentang hasil yang lebih kecil.' : 'Coba periksa dengan 5 × 2: apakah hasilnya lebih kecil dari 5?');
      return r === 'x' ? ok('Tepat! Generalisasi yang benar: jika bilangan positif dikalikan pecahan antara 0 dan 1, hasilnya lebih kecil daripada bilangan awal.') : no('Syaratnya sudah tepat. Sekarang periksa hasilnya dengan contoh ¾ × ½.');
    } },

  { id: 'E5-S19', tag: 'EVALUATE', npc: 's', title: 'Evaluasi klaim baru',
    say: 'Sekarang evaluasi pernyataan baru! Apakah pernyataan tersebut benar? Buktikan dengan contoh atau penalaran yang tepat!', ins: 'Nilai klaim, lalu pilih penalaran yang paling tepat.', hint: 'Benar atau salah?',
    stage() { return `<div class="prompt story"><b>Klaim:</b> “Jika dua pecahan positif kurang dari 1 dikalikan, hasilnya selalu lebih kecil daripada pecahan tersebut.”</div>${opts('v', [['t', 'Benar'], ['f', 'Salah']])}${opts('w', [['a', 'Benar: mengalikan dengan pecahan kurang dari 1 mengambil sebagian dari bilangan itu, jadi hasilnya lebih kecil dari kedua faktor.'], ['b', 'Benar karena ½ × ¼ = ⅛ sudah cukup membuktikan.'], ['c', 'Salah karena perkalian selalu membesarkan.']], true)}`; },
    bind() { wire(['v', 'w']); },
    check() {
      const v = val('v'), w = val('w');
      if (!v || !w) return no('Pilih penilaian dan penalarannya dulu, ya.');
      if (v !== 't' || w === 'c') return no('Coba uji dengan contoh: ⅔ × ½ = ⅓. Apakah hasilnya lebih kecil dari kedua pecahan?');
      if (w === 'b') return no('Satu contoh belum cukup untuk membuktikan klaim. Perlu alasan yang berlaku umum.');
      return ok('Tepat! Klaim itu benar karena mengalikan dengan pecahan kurang dari 1 berarti mengambil sebagian dari bilangan tersebut.');
    } },

  { id: 'E5-S20', tag: 'PRESENT', npc: 'n', title: 'Sajikan generalisasi',
    say: 'Saatnya menyajikan generalisasi akhir berdasarkan temuanmu! Tuliskan satu generalisasi yang benar, lengkap dengan syarat, bukti singkat, alasan, dan kesimpulan.', ins: 'Lengkapi lima bagian presentasi, lalu tulis dengan kata-katamu.', hint: 'Presentasi generalisasi',
    F: [['Klaim', 'Hasil perkalian lebih kecil dari bilangan awal.', 'Hasil perkalian selalu lebih besar.'], ['Syarat', 'Bilangan positif dikalikan pecahan antara 0 dan 1.', 'Semua bilangan dikalikan semua bilangan.'], ['Bukti', '¾ × ½ = 3/8 < ¾ dan ⅖ × ⅓ = 2/15 < ⅖.', 'Karena saya yakin begitu.'], ['Alasan', 'Mengalikan dengan pecahan antara 0 dan 1 berarti mengambil sebagian dari bilangan itu.', 'Karena perkalian selalu mengecilkan.'], ['Kesimpulan', 'Generalisasi berlaku bila syaratnya terpenuhi, dan tidak berlaku di luar syarat itu.', 'Generalisasi berlaku untuk semua kasus tanpa syarat.']],
    stage() { return this.F.map((f, i) => `<div class="prompt" style="margin:0"><b>${f[0]}</b></div><div class="sm">${opts('f' + i, [['a', f[1]], ['b', f[2]]], true)}</div>`).join('') + ta('r1', 'Tulis generalisasimu dengan kata-katamu sendiri…'); },
    bind() { this.F.forEach((_, i) => wire(['f' + i])); },
    check() {
      if (this.F.some((_, i) => !val('f' + i))) return no('Lengkapi kelima bagian presentasi dulu, ya.');
      const bad = this.F.filter((f, i) => val('f' + i) !== 'a').map((f) => f[0]);
      if (bad.length) return no('Periksa bagian: ' + bad.join(', ') + '. Generalisasi yang baik menyebut syarat, bukti, dan batas keberlakuannya.');
      if ($('r1').value.trim().length < 10) return no('Tulis generalisasimu dengan kata-katamu sendiri, ya.');
      return ok('Luar biasa! Generalisasimu lengkap: klaim, syarat, bukti, alasan, dan kesimpulan yang masuk akal.');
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
  $('stage').className = 'stage sum'; $('stage').innerHTML = s.stage(); s.bind(); addFx(s.npc);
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
  $('stage').innerHTML = `<div class="final"><h2>⛰️ Misi 4 Selesai!</h2><p>Kamu mengklasifikasikan klaim, menemukan contoh tandingan, menentukan syarat, mengevaluasi klaim baru, dan menyajikan generalisasi yang logis.</p>
  <p>💎 <b>Generalization Crystal</b> diperoleh!</p><p><b>Skor: ${st.score} / 100</b></p><p><a class="ghost" href="../reflection5/e5-reflection.html">Lanjut ke Episode Reflection (E5) →</a></p></div>`;
  addFx('s'); $('stage').classList.add('glow'); $('feedback').hidden = true; $('btn-check').hidden = true; $('title').textContent = 'SetGate_M4 (E5) = Complete'; $('npc').textContent = 'Luar biasa! Kamu mencapai puncak generalisasi.';
}
$('btn-check').onclick = onCheck;
$('btn-restart').onclick = () => { Object.assign(st, { i: 0, score: 0, passed: {} }); R = {}; $('btn-check').hidden = false; document.querySelectorAll('#gate li').forEach((li) => li.classList.remove('pass')); render(); };
render();
