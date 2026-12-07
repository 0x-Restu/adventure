// Episode 5 · Reflection – The Chamber of Reasoned Wisdom
// Variabel Construct 3: E5_Reflection_Scene (S21–S26), Reflection_Conjecture, Justification, Strategy, Generalization, ChallengeMain, Confidence_E5
const $ = (id) => document.getElementById(id);
const st = { i: 0, score: 0, tries: 0, passed: {} };
const frac = (n, d) => `<span class="frac">${n}<u>${d}</u></span>`;
const bar = (n, d, w = 150) => `<div class="bar-model" style="width:min(${w}px,86%)">${Array.from({ length: d }, (_, k) => `<i class="${k < n ? 'on' : ''}"></i>`).join('')}</div>`;
const ok = (m) => ({ ok: true, msg: m }), no = (m) => ({ ok: false, msg: m });
const NPC = { s: 'assets/npc-keeper.svg' };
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
const labs = (g) => [...document.querySelectorAll(`.opt[data-g="${g}"].sel`)].map((b) => b.textContent);
const scenes = [
  { id: 'E5-S21', tag: 'RECAP', npc: 's', title: 'Menengok perjalanan',
    say: 'Kamu telah menyelesaikan 4 misi di Menara Penalaran! Mari kita lihat kembali apa yang sudah kamu pelajari.', ins: 'Ketuk setiap artefak untuk mengingatnya, lalu mulai refleksi.', hint: 'Ketuk artefak',
    stage() { return `<div class="prompt">Kamu telah menyelesaikan 4 misi di Menara Penalaran!</div><div class="opts">${[['🔮', 'Dugaan', 'Conjecture'], ['⚖️', 'Bukti', 'Evidence'], ['🖼️', 'Strategi', 'Strategy'], ['⛰️', 'Generalisasi', 'Generalization']].map(([e, a, b]) => `<button class="opt crate"><span style="font-size:2rem">${e}</span><small>${a}</small><span style="font-size:.85rem">${b}</span></button>`).join('')}</div>`; },
    bind() { document.querySelectorAll('.crate').forEach((b) => (b.onclick = () => b.classList.toggle('done'))); },
    check() { return ok('Siap! Ayo kita ingat kembali perjalanan penalaranmu.'); } },

  { id: 'E5-S22', tag: 'CONJECTURE', npc: 's', title: 'Dugaan dan bukti',
    say: 'Apa yang membedakan dugaan matematis dengan tebakan? Mengapa dugaan perlu diuji dengan beberapa kasus?', ins: 'Tulis jawaban singkat untuk kedua pertanyaan.', hint: 'Ketik jawabanmu',
    stage() { return `<div class="prompt">Refleksikan dugaan dan bukti!</div>${ta('r1', '1. Apa yang membedakan dugaan matematis dengan tebakan?')}${ta('r2', '2. Mengapa dugaan perlu diuji dengan beberapa kasus?')}`; },
    bind() {},
    check() {
      const t = ['r1', 'r2'].map((k) => $(k).value.trim());
      if (t.some((x) => x.length < 10)) return no('Tulis tiap jawaban sedikit lebih panjang, ya. Tidak ada jawaban yang salah!');
      return /pola|pengamatan|uji|kasus|bukti|alasan|contoh/i.test(t.join(' ')) ? ok('Refleksi yang baik! Dugaan lahir dari pola dan pengamatan, lalu diuji dengan banyak kasus supaya tidak sekadar tebakan.') : no('Coba gunakan kata seperti "pola", "uji", "kasus", atau "bukti" dalam jawabanmu.');
    } },

  { id: 'E5-S23', tag: 'JUSTIFY', npc: 's', title: 'Alasan yang kuat',
    say: 'Menurutmu, apa yang membuat suatu alasan (mathematical justification) menjadi kuat?', ins: 'Pilih semua ciri alasan yang kuat.', hint: 'Pilih beberapa',
    stage() { return `<div class="prompt">Pilih semua yang sesuai:</div>${opts('q', [['a', 'Ada hubungan dengan konsep.'], ['b', 'Didukung oleh bukti atau contoh.'], ['c', 'Hanya mengulang rumus.'], ['d', 'Menjelaskan mengapa benar.']], true)}`; },
    bind() { wire(); },
    check() {
      const v = val('q');
      if (v === 'a|b|d') return ok('Tepat! Alasan yang kuat terhubung dengan konsep, didukung bukti, dan menjelaskan mengapa sesuatu benar.');
      if (v.includes('c')) return no('Hanya mengulang rumus belum menjelaskan mengapa. Pikirkan alasan yang menyentuh makna.');
      return no('Masih ada ciri alasan kuat yang belum kamu pilih.');
    } },

  { id: 'E5-S24', tag: 'STRATEGY', npc: 's', title: 'Strategi terbaik',
    say: 'Apakah strategi tercepat selalu merupakan strategi terbaik? Jelaskan pendapatmu!', ins: 'Pilih pendapatmu dan tulis alasanmu.', hint: 'Pilih & jelaskan',
    stage() { return `<div class="prompt">Strategi A (model area) vs Strategi B (algoritma)</div>${opts('q', [['a', 'Tidak selalu: strategi terbaik bergantung pada tujuan dan kejelasan alasan.'], ['b', 'Ya, strategi tercepat selalu yang terbaik.'], ['c', 'Ya, karena rumus selalu benar.']], true)}${ta('r1', 'Menurutku … karena …')}`; },
    bind() { wire(['q']); },
    check() {
      if (!val('q')) return no('Pilih satu pendapat dulu, ya.');
      if (val('q') !== 'a') return no('Pertimbangkan tujuan dan konteksnya: apakah cepat selalu cukup untuk menjelaskan "mengapa"?');
      if ($('r1').value.trim().length < 8) return no('Tuliskan alasanmu sedikit lebih panjang, ya.');
      return ok('Pendapat yang bijak! Strategi cepat berguna, tetapi strategi terbaik bergantung pada tujuan, kejelasan, dan konteks.');
    } },

  { id: 'E5-S25', tag: 'GENERALIZE', npc: 's', title: 'Syarat generalisasi',
    say: 'Apakah suatu generalisasi perlu disertai syarat atau kondisi? Berikan contohnya!', ins: 'Pilih pendapatmu, lalu lengkapi generalisasi dengan syarat yang tepat.', hint: 'Lengkapi generalisasi',
    stage() { return `<div class="prompt">Apakah generalisasi perlu syarat?</div>${opts('p', [['a', 'Ya, perlu syarat agar benar dan batas berlakunya jelas.'], ['b', 'Tidak, generalisasi selalu berlaku untuk semua kasus.']], true)}<div class="prompt story">Jika …</div>${opts('c', [['a', 'bilangan positif dikalikan pecahan antara 0 dan 1'], ['b', 'bilangan dikalikan bilangan apa pun']], true)}<div class="prompt story">maka hasil perkaliannya …</div>${opts('r', [['x', 'lebih kecil daripada bilangan awal'], ['y', 'lebih besar daripada bilangan awal']], true)}`; },
    bind() { wire(['p', 'c', 'r']); },
    check() {
      if (!val('p') || !val('c') || !val('r')) return no('Lengkapi ketiga bagian dulu, ya.');
      if (val('p') !== 'a') return no('Apakah "perkalian membuat bilangan lebih kecil" berlaku untuk 5 × 2? Syarat membantu menjaga kebenarannya.');
      return val('c') === 'a' && val('r') === 'x' ? ok('Tepat! Generalisasi yang baik menyebut syaratnya: bilangan positif dikali pecahan antara 0 dan 1 → hasil lebih kecil.') : no('Cek lagi: syarat harus spesifik dan hasilnya harus sesuai dengan contoh yang pernah kamu uji.');
    } },

  { id: 'E5-S26', tag: 'AFFECT', npc: 's', title: 'Refleksi perasaan dan keyakinan',
    say: 'Bagian mana yang paling menantang bagimu pada Episode 5? Seberapa yakin kamu sekarang ketika harus menjelaskan alasan matematis?', ins: 'Pilih satu atau lebih tantangan, lalu pilih bintang keyakinan. Tidak ada jawaban salah.', hint: 'Pilih jujur',
    stage() { return `<div class="prompt">Bagian mana yang paling menantang?</div>${opts('ch', [['a', 'Menyusun dugaan'], ['b', 'Menjelaskan alasan'], ['c', 'Membandingkan strategi'], ['d', 'Menemukan counterexample'], ['e', 'Menyusun generalisasi']])}<div class="prompt">Seberapa yakin kamu menjelaskan alasan matematis?</div><div class="stars">${opts('c', [1, 2, 3, 4, 5].map((n) => [String(n), '⭐'.repeat(n)]))}</div>`; },
    bind() { wire(['c']); document.querySelectorAll('.opt[data-g="ch"]').forEach((b) => (b.onclick = () => b.classList.toggle('sel'))); },
    check() {
      if (!val('ch') || !val('c')) return no('Pilih minimal satu tantangan dan jumlah bintang dulu, ya.');
      R.ch = labs('ch').join(', '); R.c = val('c');
      return ok(+val('c') >= 4 ? 'Hebat! Keyakinanmu menunjukkan kemajuan penalaranmu.' : 'Terima kasih sudah jujur. Keyakinan tumbuh seiring latihan dan keberanian menjelaskan alasan.');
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
  $('stage').className = 'stage rsn'; $('stage').innerHTML = s.stage(); s.bind(); addFx(s.npc);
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
  $('stage').innerHTML = `<div class="final"><h2>🦉 Episode 5 Selesai!</h2><p>Kamu merefleksikan dugaan, bukti, justifikasi, strategi, counterexample, dan generalisasi sepanjang Menara Penalaran.</p>
  <p>🏅 <b>Reasoning Master Badge</b> diperoleh!</p><p><b>Skor refleksi: ${st.score} / 60</b></p>
  <p class="muted">Tantangan utama: ${R.ch || '-'} · Keyakinan: ${'⭐'.repeat(+R.c || 0) || '-'}</p><p><a class="ghost" href="../E6_M1/e6-m1.html">Lanjut ke Episode 6: Mathematical Integration →</a></p></div>`;
  addFx('s'); $('stage').classList.add('glow'); $('feedback').hidden = true; $('btn-check').hidden = true; $('title').textContent = 'SetEpisodeComplete(E5) = true'; $('npc').textContent = 'Luar biasa! Penalaranmu semakin tajam.';
}
$('btn-check').onclick = onCheck;
$('btn-restart').onclick = () => { Object.assign(st, { i: 0, score: 0, passed: {} }); R = {}; R = {}; $('btn-check').hidden = false; document.querySelectorAll('#gate li').forEach((li) => li.classList.remove('pass')); render(); };
render();
