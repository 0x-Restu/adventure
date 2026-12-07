// Episode 4 · Reflection – The Chamber of Modelling Wisdom
// Variabel Construct 3: E4_Ref_Scene (S21–S28), E4_RatingAnxiety, E4_RatingConfidence, E4_Strategy, E4_Challenge, E4_Commitment
const $ = (id) => document.getElementById(id);
const st = { i: 0, score: 0, tries: 0, passed: {} };
const frac = (n, d) => `<span class="frac">${n}<u>${d}</u></span>`;
const bar = (n, d, w = 150) => `<div class="bar-model" style="width:min(${w}px,86%)">${Array.from({ length: d }, (_, k) => `<i class="${k < n ? 'on' : ''}"></i>`).join('')}</div>`;
const ok = (m) => ({ ok: true, msg: m }), no = (m) => ({ ok: false, msg: m });
const NPC = { s: 'assets/npc-dewan.svg', l: 'assets/npc-penjaga-lembah.svg', a: 'assets/npc-akademi.svg', v: 'assets/npc-validasi.svg', d: 'assets/npc-dewan.svg' };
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
const labs = (g) => [...document.querySelectorAll(`.opt[data-g="${g}"].sel`)].map((b) => b.textContent);
const scenes = [
  { id: 'S21', tag: 'ORIENT', npc: 's', title: 'Orientasi refleksi',
    say: 'Keempat artefak ini menunjukkan perjalanan pemodelanmu. Ayo kita lihat kembali prosesnya!', ins: 'Ketuk setiap artefak untuk mengingatnya, lalu mulai refleksi.', hint: 'Ketuk artefak',
    stage() { return `<div class="prompt">Kamu telah menyelesaikan 4 misi! Mari refleksikan apa yang telah kamu pelajari.</div><div class="opts">${[['🧠', 'Memahami'], ['📐', 'Memodelkan'], ['✅', 'Memvalidasi'], ['👑', 'Memutuskan']].map(([e, t]) => `<button class="opt crate"><span style="font-size:2rem">${e}</span><span>${t}</span></button>`).join('')}</div>`; },
    bind() { document.querySelectorAll('.crate').forEach((b) => (b.onclick = () => b.classList.toggle('done'))); },
    check() { return ok('Siap! Mari tinjau perjalanan pemodelanmu langkah demi langkah.'); } },

  { id: 'S22', tag: 'RECALL', npc: 'l', title: 'Siklus pemodelan',
    say: 'Ingat kembali, bagaimana urutan langkah pemodelan matematika itu?', ins: 'Ketuk langkah berurutan dari awal. Ketuk lagi untuk membatalkan.', hint: 'Ketuk berurutan',
    lbl: { 1: 'Memahami situasi', 2: 'Membangun model', 3: 'Memvalidasi & merevisi', 4: 'Memutuskan' },
    stage() {
      this.seq = [];
      return `<div class="prompt">Susun urutan proses pemodelan yang benar!</div><div class="opts">${[3, 1, 4, 2].map((k) => `<button class="opt" data-k="${k}" style="font-size:1.05rem;min-width:0">${this.lbl[k]}</button>`).join('')}</div><div class="pairs" id="slots"></div>`;
    },
    bind() {
      const draw = () => ($('slots').innerHTML = [0, 1, 2, 3].map((i) => `<div class="big" style="font-size:.9rem;padding:6px 10px">${i + 1}. ${this.seq[i] ? this.lbl[this.seq[i]] : '—'}</div>`).join(''));
      draw();
      document.querySelectorAll('.opt[data-k]').forEach((b) => (b.onclick = () => {
        const k = b.dataset.k, ix = this.seq.indexOf(k);
        if (ix > -1) { this.seq.splice(ix, 1); b.classList.remove('sel'); } else { this.seq.push(k); b.classList.add('sel'); }
        draw();
      }));
    },
    check() {
      if (this.seq.length < 4) return no('Susun keempat langkah dulu, ya.');
      return this.seq.join('') === '1234' ? ok('Tepat! Urutanmu menunjukkan bahwa pemodelan adalah siklus: pahami, bangun, validasi atau revisi, lalu putuskan.') : no('Hampir. Model dibangun setelah situasi dipahami, dan validasi dilakukan sebelum keputusan diambil.');
    } },

  { id: 'S23', tag: 'KEY POINTS', npc: 's', title: 'Poin belajar penting',
    say: 'Manakah pernyataan yang sesuai dengan pengalamanmu di Episode 4? Pilih semua yang benar!', ins: 'Pilih semua pernyataan yang benar tentang pemodelan.', hint: 'Pilih beberapa',
    stage() { return `<div class="prompt">Pilih pernyataan yang benar tentang pemodelan!</div>${opts('q', [['a', 'Model menghubungkan situasi nyata dengan matematika.'], ['b', 'Hasil perhitungan perlu divalidasi terhadap konteks.'], ['c', 'Model pertama selalu benar dan tidak perlu direvisi.'], ['d', 'Keputusan harus didukung model dan alasan yang jelas.'], ['e', 'Menghitung saja cukup tanpa memahami situasi.']], true)}`; },
    bind() { wire(); },
    check() {
      const v = val('q');
      if (v === 'a|b|d') return ok('Bagus! Model yang baik menghubungkan situasi dengan matematika; hasil divalidasi, dan keputusan diambil dengan alasan.');
      if (v.includes('c') || v.includes('e')) return no('Ada pernyataan yang belum tepat. Ingat: model bisa direvisi, dan situasi harus dipahami sebelum menghitung.');
      return no('Masih ada pernyataan benar yang belum kamu pilih.');
    } },

  { id: 'S24', tag: 'STRATEGY', npc: 'a', title: 'Refleksi strategi',
    say: 'Dari berbagai representasi yang kamu gunakan, mana yang paling efektif? Mengapa?', ins: 'Pilih satu strategi dan tulis alasan singkat.', hint: 'Pilih & jelaskan',
    stage() { return `<div class="prompt">Strategi mana yang paling membantumu?</div>${opts('s', [['a', 'Diagram area'], ['b', 'Diagram batang'], ['c', 'Ekspresi simbolik'], ['d', 'Tabel']])}${ta('r1', 'Strategi itu membantuku karena …')}`; },
    bind() { wire(['s']); },
    check() {
      if (!val('s')) return no('Pilih satu strategi dulu, ya.');
      if ($('r1').value.trim().length < 8) return no('Tulis alasanmu sedikit lebih panjang, ya.');
      R.s = lab('s'); return ok('Alasanmu masuk akal! Strategi yang cocok membantu kita memahami dan memeriksa situasi dengan lebih mudah.');
    } },

  { id: 'S25', tag: 'CHALLENGE', npc: 'v', title: 'Tantangan yang dihadapi',
    say: 'Setiap orang bisa mengalami tantangan yang berbeda. Bagian apa yang paling menantang bagimu?', ins: 'Pilih satu bagian. Tidak ada jawaban salah.', hint: 'Pilih jujur',
    stage() { return `<div class="prompt">Bagian mana yang paling menantang bagimu?</div>${opts('c', [['a', 'Memahami situasi'], ['b', 'Memilih informasi'], ['c', 'Membangun model'], ['d', 'Menghitung'], ['e', 'Memvalidasi hasil'], ['f', 'Mengambil keputusan']])}${ta('r1', 'Mengapa bagian itu terasa sulit? (boleh dikosongkan)')}`; },
    bind() { wire(['c']); },
    check() { if (!val('c')) return no('Pilih satu bagian dulu, ya.'); R.ch = lab('c'); return ok('Terima kasih sudah jujur. Mengetahui bagian yang menantang membantumu berlatih dengan lebih tepat.'); } },

  { id: 'S26', tag: 'CONFIDENCE', npc: 's', title: 'Cemas dan percaya diri',
    say: 'Rasa cemas dan rasa yakin itu wajar. Sekarang, jawablah dua pertanyaan tentang perasaanmu!', ins: 'Pilih satu emoji dan satu jumlah bintang.', hint: 'Pilih jujur',
    stage() { return `<div class="prompt">Seberapa cemas kamu saat menghadapi masalah pemodelan?</div><div class="stars">${opts('x', ['😌', '🙂', '😐', '😟', '😰'].map((e, i) => [String(i + 1), e]))}</div><div class="prompt">Seberapa yakin kamu bisa menyelesaikan masalah pemodelan?</div><div class="stars">${opts('c', [1, 2, 3, 4, 5].map((n) => [String(n), '⭐'.repeat(n)]))}</div>`; },
    bind() { wire(['x', 'c']); },
    check() {
      if (!val('x') || !val('c')) return no('Jawab kedua pertanyaan dulu, ya.');
      R.x = val('x'); R.c = val('c');
      return ok(+val('x') >= 4 ? 'Terima kasih sudah jujur. Rasa cemas itu wajar; latihan dan langkah bertahap akan membantumu.' : 'Terima kasih sudah berbagi perasaanmu!');
    } },

  { id: 'S27', tag: 'COMMIT', npc: 'd', title: 'Komitmen ke depan',
    say: 'Tuliskan rencana untuk terus meningkatkan kemampuan pemodelan matematikamu!', ins: 'Pilih rencana, lalu tulis satu komitmenmu.', hint: 'Pilih & tulis',
    stage() { return `<div class="prompt">Apa yang akan kamu lakukan agar lebih baik dalam pemodelan?</div>${opts('p', [['a', 'Membaca situasi lebih teliti'], ['b', 'Mencoba lebih dari satu model'], ['c', 'Memeriksa kewajaran hasil'], ['d', 'Berdiskusi dan meminta umpan balik']], true)}${ta('r1', 'Saya akan …')}`; },
    bind() { wire(); },
    check() {
      if (!val('p')) return no('Pilih minimal satu rencana dulu, ya.');
      if ($('r1').value.trim().length < 8) return no('Tuliskan komitmenmu sedikit lebih panjang, ya.');
      R.p = labs('p').join(', '); return ok('Rencana yang bagus! Komitmen yang konkret membantumu terus berkembang.');
    } },

  { id: 'S28', tag: 'COMPLETE', npc: 's', title: 'Episode 4 selesai!',
    say: 'Selamat! Kamu telah menyelesaikan Episode 4. Kamu kini lebih siap menghadapi masalah nyata dengan pemodelan matematika!', ins: 'Lihat ringkasan, lalu selesaikan episode.', hint: 'Ringkasan',
    stage() { return `<div class="prompt">Episode 4 Selesai!</div><div class="opts">${['Memahami', 'Memodelkan', 'Memvalidasi', 'Memutuskan', 'Refleksi'].map((t) => `<button class="opt crate done" style="min-width:100px"><span style="font-size:1.6rem">🏅</span><span style="font-size:.9rem">${t}</span></button>`).join('')}</div>`; },
    bind() {},
    check() { return ok('Luar biasa! Kamu menguasai proses pemodelan matematika dari memahami sampai memutuskan.'); } },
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
  $('stage').className = 'stage wis'; $('stage').innerHTML = s.stage(); s.bind(); addFx(s.npc);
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
  $('stage').innerHTML = `<div class="final"><h2>🏆 Episode 4 Selesai!</h2><p>Kamu memahami masalah, membangun dan memvalidasi model, lalu mengambil keputusan yang dapat dipertanggungjawabkan.</p>
  <p><b>Skor refleksi: ${st.score} / 80</b></p>
  <p class="muted">Strategi: ${R.s || '-'} · Tantangan: ${R.ch || '-'} · Cemas: ${R.x || '-'}/5 · Keyakinan: ${'⭐'.repeat(+R.c || 0) || '-'}</p><p class="muted">Rencana: ${R.p || '-'}</p>
  <p><a class="ghost" href="../E5_M1/e5-misi1.html">Lanjut ke Episode 5: Mathematical Reasoning →</a></p></div>`;
  addFx('s'); $('stage').classList.add('glow'); $('feedback').hidden = true; $('btn-check').hidden = true; $('title').textContent = 'SetEpisodeComplete(E4) = true'; $('npc').textContent = 'Luar biasa! Sampai jumpa di Episode 5.';
}
$('btn-check').onclick = onCheck;
$('btn-restart').onclick = () => { Object.assign(st, { i: 0, score: 0, passed: {} }); R = {}; $('btn-check').hidden = false; document.querySelectorAll('#gate li').forEach((li) => li.classList.remove('pass')); render(); };
render();
