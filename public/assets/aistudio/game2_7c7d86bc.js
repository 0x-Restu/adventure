// Episode 3 · Misi 2 – The Hall of Triple Symbols (DT 3.2 – CONNECT)
// Variabel Construct 3: E3_M2_Scene (S06–S10), TripleMatch_OK, Reason_OK, Transform_OK, Score_M2
const $ = (id) => document.getElementById(id);
const st = { i: 0, score: 0, tries: 0, passed: {} };
const frac = (n, d) => `<span class="frac">${n}<u>${d}</u></span>`;
const bar = (n, d, w = 150) => `<div class="bar-model" style="width:min(${w}px,86%)">${Array.from({ length: d }, (_, k) => `<i class="${k < n ? 'on' : ''}"></i>`).join('')}</div>`;
const ok = (m) => ({ ok: true, msg: m }), no = (m) => ({ ok: false, msg: m });
const NPC = { g: 'assets/npc-gerbang.svg', s: 'assets/npc-sage.svg' };
const val = (g) => [...document.querySelectorAll(`.opt[data-g="${g}"].sel`)].map((b) => b.dataset.k).sort().join('|');
const opts = (g, arr, wide) => `<div class="opts">${arr.map(([k, h]) => `<button class="opt ${wide ? 'wide' : ''}" data-g="${g}" data-k="${k}">${h}</button>`).join('')}</div>`;
function wire(single = []) {
  document.querySelectorAll('.opt[data-k]').forEach((b) => (b.onclick = () => {
    if (single.includes(b.dataset.g)) document.querySelectorAll(`.opt[data-g="${b.dataset.g}"]`).forEach((x) => x !== b && x.classList.remove('sel'));
    b.classList.toggle('sel');
  }));
}

const scenes = [
  { id: 'S06', tag: 'CLASSIFY', npc: 'g', title: 'Tiga pintu simbol',
    say: 'Setiap bilangan dapat ditampilkan dalam bentuk berbeda. Kelompokkan kartu ke pintu yang sesuai!',
    ins: 'Ketuk kartu, lalu ketuk pintu yang tepat.', hint: 'Ketuk kartu → pintu',
    cards: [['1', bar(3, 4, 120), 'visual'], ['2', frac(2, 5), 'pecahan'], ['3', '0,4', 'desimal'], ['4', bar(1, 2, 120), 'visual'], ['5', frac(7, 10), 'pecahan'], ['6', '0,25', 'desimal']],
    stage() {
      this.cur = null; this.placed = 0;
      return `<div class="prompt">Tiga gerbang mewakili cara berbeda menuliskan suatu kuantitas.</div>
      <div class="doors">${['visual', 'pecahan', 'desimal'].map((d) => `<button class="door" data-door="${d}"><b>${d[0].toUpperCase() + d.slice(1)}</b><small id="c-${d}">0</small></button>`).join('')}</div>
      <div class="opts tray">${this.cards.map((c) => `<button class="opt" data-c="${c[0]}">${c[1]}</button>`).join('')}</div>`;
    },
    bind() {
      const cs = document.querySelectorAll('[data-c]');
      cs.forEach((b) => (b.onclick = () => { cs.forEach((x) => x.classList.remove('sel')); b.classList.add('sel'); this.cur = b; }));
      document.querySelectorAll('[data-door]').forEach((d) => (d.onclick = () => {
        if (!this.cur) return;
        const c = this.cards.find((x) => x[0] === this.cur.dataset.c), n = $('c-' + d.dataset.door);
        if (c[2] === d.dataset.door) { this.cur.remove(); this.cur = null; this.placed++; n.textContent = +n.textContent + 1; fb(true, 'Tepat! Kartu itu masuk pintu ' + d.dataset.door + '.'); }
        else fb(false, 'Belum tepat. Apakah kartu ini gambar, pecahan a/b, atau angka dengan koma?');
      }));
    },
    check() { return this.placed === 6 ? ok('Bagus! Kamu mengenali tiga bentuk representasi yang dapat menjadi satu kuantitas.') : no('Masukkan semua kartu ke pintunya dulu.'); } },

  { id: 'S07', tag: 'MATCH', npc: 's', title: 'Bangun triple yang setara',
    say: 'Lengkapi bentuk representasi yang menunjukkan nilai yang sama!', ins: 'Pilih semua model visual yang setara, lalu satu desimal.', hint: 'Pilih model & desimal',
    stage() {
      return `<div class="prompt">Lengkapi triple untuk ${'2/5'}</div><div class="big">${frac(2, 5)}</div>
      ${opts('v', [['a', bar(2, 5)], ['b', bar(4, 10)], ['c', bar(2, 10)]])}${opts('d', [['0,2', '0,2'], ['0,4', '0,4'], ['0,25', '0,25']])}`;
    },
    bind() { wire(['d']); },
    check() {
      const v = val('v'), d = val('d');
      if (v === 'a|b' && d === '0,4') return ok('Tepat! 2/5, 4/10, dan 0,4 adalah satu kuantitas yang sama. Kamu berhasil membangun koneksi!');
      if (d === '0,4') return no('Desimal benar! Cek model visualnya: pilih semua yang daerah arsirannya sama dengan 2/5.');
      if (v === 'a|b') return no('Model visual sudah tepat. Desimalnya belum: 0,4 berarti 4 dari 10 bagian.');
      return no('Dua bagian sudah mungkin benar, satu kurang tepat. Ubah 2/5 menjadi per-sepuluh dulu: 2/5 = 4/10.');
    } },

  { id: 'S08', tag: 'EXPLAIN', npc: 's', title: 'Jelaskan koneksinya',
    say: 'Jelaskan mengapa 2/5, 4/10, dan 0,4 menunjukkan nilai yang sama. Pilih alasan yang tepat!', ins: 'Pilih semua alasan yang benar.', hint: 'Pilih alasan',
    stage() {
      return `<div class="prompt">Mengapa 2/5 = 4/10 = 0,4?</div>
      ${opts('r', [['a', 'A. Penyebut dikali 2, pembilang juga dikali 2.'], ['b', 'B. Karena 0,4 berarti 4 dari 10 bagian.'], ['c', 'C. Nilainya sama karena angkanya mirip.']], true)}`;
    },
    bind() { wire(); },
    check() {
      const r = val('r');
      if (r === 'a|b') return ok('Penjelasanmu tepat! Kita dapat mengubah pecahan ke bentuk yang setara tanpa mengubah nilainya.');
      if (r.includes('c')) return no('Angka yang mirip tidak menjamin nilai sama. Cari alasan berdasarkan bagian dari keseluruhan.');
      return no('Hampir. Masih ada alasan benar lainnya: satu menjelaskan pecahan, satu menjelaskan desimal.');
    } },

  { id: 'S09', tag: 'TRANSFORM', npc: 'g', title: 'Ubah bentuk representasi',
    say: 'Ubah 0,75 ke bentuk lain! Pilih semua bentuk yang bernilai sama.', ins: 'Pilih semua bentuk yang setara dengan 0,75.', hint: 'Pilih bentuk setara',
    stage() { return `<div class="prompt">Ubah bentuk representasi berikut!</div><div class="big">0,75</div>${opts('t', [['a', frac(3, 4)], ['b', frac(75, 100)], ['c', frac(7, 5)], ['d', frac(3, 10)]])}`; },
    bind() { wire(); },
    check() {
      const t = val('t');
      if (t === 'a|b') return ok('Bagus! 0,75 dapat ditulis sebagai 75/100, 3/4 juga sama. Kamu mengubah bentuk tanpa mengubah nilai.');
      if (t.includes('c') || t.includes('d')) return no('Ada yang belum setara. 0,75 berarti 75 dari 100 bagian, atau 3 dari 4 bagian.');
      return no('Hampir. Masih ada bentuk lain yang juga bernilai 0,75.');
    } },

  { id: 'S10', tag: 'REFLECT', npc: 's', title: 'Refleksi misi 2',
    say: 'Sekarang, refleksikan pemahamanmu! Jawablah dua pertanyaan dengan singkat.', ins: 'Tulis jawabanmu dengan kata-katamu sendiri.', hint: 'Ketik jawabanmu',
    stage() {
      return `<div class="prompt">Mari refleksikan pemahamanmu!</div>
      <textarea id="r1" placeholder="1. Apa hubungan antara visual, pecahan, dan desimal?"></textarea>
      <textarea id="r2" placeholder="2. Bentuk mana yang lebih mudah menggunakan desimal atau pecahan? Mengapa?"></textarea>`;
    },
    bind() {},
    check() {
      if ($('r1').value.trim().length < 10 || $('r2').value.trim().length < 10) return no('Ceritakan sedikit lebih panjang, ya. Tidak ada jawaban yang salah!');
      return ok('Refleksimu sangat baik! Kamu sudah memahami hubungan dan kesetaraan berbagai representasi dalam satu kuantitas.');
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
  $('stage').className = 'stage hall'; $('stage').innerHTML = s.stage(); s.bind(); addFx(s.npc);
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
  $('stage').innerHTML = `<div class="final"><h2>🏛️ Misi 2 Selesai!</h2><p>Kamu menghubungkan visual, pecahan, dan desimal sebagai satu kuantitas yang sama.</p><p><b>Skor: ${st.score} / 100</b></p>
  <p><a class="ghost" href="../E3_M3/misi3.html">Lanjut ke Misi 3: The Library of Infinite Patterns →</a></p></div>`;
  addFx('s'); $('stage').classList.add('glow'); $('feedback').hidden = true; $('btn-check').hidden = true; $('title').textContent = 'SetGate_M2 = Complete'; $('npc').textContent = 'Luar biasa! Tiga simbol kini terhubung.';
}
$('btn-check').onclick = onCheck;
$('btn-restart').onclick = () => { Object.assign(st, { i: 0, score: 0, passed: {} }); $('btn-check').hidden = false; document.querySelectorAll('#gate li').forEach((li) => li.classList.remove('pass')); render(); };
render();
