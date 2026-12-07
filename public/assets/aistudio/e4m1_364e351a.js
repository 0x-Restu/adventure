// Episode 4 · Misi 1 – The Valley of Living Models (DT 4.1 – UNDERSTAND & MODEL)
// Variabel Construct 3: E4_M1_Scene (S01–S05), RelevantInfo, RelationOK, ModelType, Expression, Result
const $ = (id) => document.getElementById(id);
const st = { i: 0, score: 0, tries: 0, passed: {} };
const frac = (n, d) => `<span class="frac">${n}<u>${d}</u></span>`;
const bar = (n, d, w = 150) => `<div class="bar-model" style="width:min(${w}px,86%)">${Array.from({ length: d }, (_, k) => `<i class="${k < n ? 'on' : ''}"></i>`).join('')}</div>`;
const ok = (m) => ({ ok: true, msg: m }), no = (m) => ({ ok: false, msg: m });
const NPC = { l: 'assets/npc-penjaga-lembah.svg', s: 'assets/npc-sage.svg' };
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
const story = 'Sebuah kebun menggunakan ¾ bagian lahan untuk tanaman. Dari bagian tersebut, ⅔ digunakan untuk sayuran. Sisanya digunakan untuk jalan dan gudang.';
const scenes = [
  { id: 'S01', tag: 'EXPLORE', npc: 'l', title: 'Menjelajahi situasi',
    say: 'Baca situasinya dengan cermat! Apa yang sedang ditanyakan?', ins: 'Baca cerita, lalu pilih pertanyaan yang sedang dicari.', hint: 'Baca & pilih',
    stage() { return `<div class="prompt story"><b>Perhatikan situasi berikut!</b><br>${story}</div>${opts('q', [['a', 'A. Luas bagian kebun yang digunakan untuk sayuran.'], ['b', 'B. Jumlah semua angka dalam cerita.'], ['c', 'C. Berapa lahan untuk jalan dan gudang.']], true)}`; },
    bind() { wire(['q']); },
    check() { return pick('q', 'a', 'Bagus! Kamu mengenali tujuan masalah. Sekarang, ayo tentukan informasi mana yang diperlukan untuk menjawabnya.', 'Baca lagi: bagian mana dari kebun yang ingin diketahui luasnya? Jangan langsung memilih operasi atau menghitung semua angka.'); } },

  { id: 'S02', tag: 'SORT', npc: 'l', title: 'Relevan atau tidak?',
    say: 'Tidak semua informasi harus digunakan. Pilih informasi yang kamu perlukan untuk menjawab luas kebun sayuran!', ins: 'Ketuk kartu, lalu ketuk Relevan atau Tidak diperlukan.', hint: 'Ketuk kartu → pilihan',
    cards: [['1', '¾ bagian lahan digunakan untuk tanaman', 'r'], ['2', '⅔ dari bagian itu digunakan untuk sayuran', 'r'], ['3', 'Sisa lahan digunakan untuk jalan dan gudang', 'i'], ['4', 'Luas kebun seluruhnya 1 hektar', 'i']],
    stage() {
      this.cur = null; this.n = 0;
      return `<div class="prompt">Pilih informasi yang relevan!</div><div class="doors"><button class="door" data-d="r" style="background:#2e9d5b"><b>✔ Relevan</b><small id="n-r">0</small></button><button class="door" data-d="i" style="background:#d9822b"><b>✘ Tidak diperlukan</b><small id="n-i">0</small></button></div>
      <div class="opts tray">${this.cards.map((c) => `<button class="opt wide" data-c="${c[0]}">${c[1]}</button>`).join('')}</div>`;
    },
    bind() {
      const cs = document.querySelectorAll('[data-c]');
      cs.forEach((b) => (b.onclick = () => { cs.forEach((x) => x.classList.remove('sel')); b.classList.add('sel'); this.cur = b; }));
      document.querySelectorAll('[data-d]').forEach((d) => (d.onclick = () => {
        if (!this.cur) return;
        const c = this.cards.find((x) => x[0] === this.cur.dataset.c);
        if (c[2] === d.dataset.d) { this.cur.remove(); this.cur = null; this.n++; const e = $('n-' + d.dataset.d); e.textContent = +e.textContent + 1; fb(true, 'Tepat! Informasi ini ' + (d.dataset.d === 'r' ? 'kamu pakai untuk menentukan bagian sayuran.' : 'tidak diperlukan saat ini untuk menjawab pertanyaan.')); }
        else fb(false, 'Tanyakan pada dirimu: apakah informasi ini langsung dipakai untuk menghitung bagian lahan sayuran?');
      }));
    },
    check() { return this.n === 4 ? ok('Tepat! Informasi yang relevan adalah ¾ untuk tanaman dan ⅔ untuk sayuran. Sisanya tidak diperlukan.') : no('Pilah semua kartu dulu, ya.'); } },

  { id: 'S03', tag: 'STRUCTURE', npc: 's', title: 'Struktur kuantitatif',
    say: 'Sekarang susun hubungan kuantitasnya! Dari bagian mana ⅔ itu diambil?', ins: 'Ketuk kartu berurutan dari yang paling besar (seluruh kebun) ke yang ditanyakan. Ketuk lagi untuk membatalkan.', hint: 'Ketuk berurutan',
    lbl: { a: 'Seluruh kebun (1 utuh)', b: '¾ bagian digunakan untuk tanaman', c: '⅔ dari ¾ untuk sayuran', d: 'Luas kebun sayuran = ?' },
    stage() {
      this.seq = [];
      return `<div class="prompt">Susun hubungan kuantitasnya!</div><div class="opts">${['c', 'a', 'd', 'b'].map((k) => `<button class="opt wide" data-k="${k}">${this.lbl[k]}</button>`).join('')}</div><div class="pairs" id="slots"></div>`;
    },
    bind() {
      const draw = () => ($('slots').innerHTML = [1, 2, 3, 4].map((n, i) => `<div class="big" style="font-size:.9rem">${n}. ${this.seq[i] ? this.lbl[this.seq[i]] : '—'}</div>`).join(''));
      draw();
      document.querySelectorAll('.opt[data-k]').forEach((b) => (b.onclick = () => {
        const k = b.dataset.k, ix = this.seq.indexOf(k);
        if (ix > -1) { this.seq.splice(ix, 1); b.classList.remove('sel'); } else { this.seq.push(k); b.classList.add('sel'); }
        draw();
      }));
    },
    check() {
      if (this.seq.length < 4) return no('Susun keempat kartu dulu, ya.');
      return this.seq.join('') === 'abcd' ? ok('Bagus! ¾ dari seluruh kebun, lalu ⅔ diambil dari ¾ itu. Hubungan kuantitasmu tepat.') : no('⅔ diambil dari ¾ (bagian tanaman), bukan dari seluruh kebun. Mulailah dari 1 utuh, lalu turun bertahap.');
    } },

  { id: 'S04', tag: 'MODEL', npc: 'l', title: 'Bangun model matematika',
    say: 'Pilih atau buat model yang sesuai, lalu tentukan ekspresi matematikanya dan hitung hasilnya!', ins: 'Pilih model dan operasi, lalu lengkapi perhitungannya.', hint: 'Pilih model & hitung',
    stage() {
      return `<div class="prompt">Bangun model matematikanya!</div>${opts('m', [['a', 'Model area'], ['b', 'Model batang'], ['c', 'Garis bilangan'], ['d', 'Simbol']])}
      ${opts('o', [['a', '+'], ['b', '−'], ['c', '×'], ['d', '÷']])}
      <div class="flow">${fr(3, 4)}<span class="arr">?</span>${fr(2, 3)}<span class="arr">=</span><span class="frac">${inp('n1', '?', 60)}<u>${inp('d1', '?', 60)}</u></span><span class="arr">=</span><span class="frac">${inp('n2', '?', 60)}<u>${inp('d2', '?', 60)}</u></span></div>`;
    },
    bind() { wire(['m', 'o']); },
    check() {
      if (!val('m')) return no('Pilih jenis model dulu, ya.');
      if (val('o') !== 'c') return no('Dari ¾ bagian, diambil ⅔-nya. Kata "dari" pada pecahan berarti dikali.');
      if (num('n1') !== 6 || num('d1') !== 12) return no('Kalikan pembilang dengan pembilang dan penyebut dengan penyebut: 3 × 2 dan 4 × 3.');
      if (num('n2') === 1 && num('d2') === 2) return ok('Hebat! Modelmu menunjukkan ¾ × ⅔ = 6/12 = ½. Model ini sesuai dengan situasi di kebun.');
      return no('6/12 belum paling sederhana. Bagi pembilang dan penyebut dengan 6.');
    } },

  { id: 'S05', tag: 'INTERPRET', npc: 's', title: 'Tafsirkan hasilnya',
    say: 'Apa arti hasil ½ dalam konteks kebun? Tuliskan kesimpulanmu dengan bahasamu sendiri!', ins: 'Pilih tafsiran yang tepat, lalu tulis kesimpulanmu.', hint: 'Pilih & tulis',
    stage() { return `<div class="prompt">Hasil perhitungan: ${fr(1, 2)}</div>${opts('q', [['a', 'A. Sayuran menempati setengah dari seluruh luas kebun.'], ['b', 'B. Sayuran menempati setengah dari bagian tanaman saja.'], ['c', 'C. Sayuran menempati ½ hektar.']], true)}${ta('r1', 'Artinya, bagian kebun untuk sayuran adalah … dari …')}`; },
    bind() { wire(['q']); },
    check() {
      if (!val('q')) return no('Pilih satu tafsiran dulu, ya.');
      if (val('q') !== 'a') return no('Hasilnya dihitung dari ¾ × ⅔, yaitu bagian dari seluruh kebun. Cek lagi tafsiranmu, ya.');
      if ($('r1').value.trim().length < 8) return no('Tuliskan kesimpulanmu sedikit lebih panjang, ya.');
      return ok('Sangat baik! Kamu menafsirkan hasil model dengan benar dalam situasi nyata: ½ bagian dari seluruh kebun untuk sayuran.');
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
  $('stage').className = 'stage farm'; $('stage').innerHTML = s.stage(); s.bind(); addFx(s.npc);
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
  $('stage').innerHTML = `<div class="final"><h2>🌾 Misi 1 Selesai!</h2><p>Kamu memahami situasi, memilih informasi relevan, membangun model (¾ × ⅔ = ½), dan menafsirkan hasilnya.</p>
  <p><b>Skor: ${st.score} / 100</b></p><p><a class="ghost" href="e4-misi2.html">Lanjut ke Misi 2: The Chamber of Model Validation →</a></p></div>`;
  addFx('s'); $('stage').classList.add('glow'); $('feedback').hidden = true; $('btn-check').hidden = true; $('title').textContent = 'SetGate_M1 (E4) = Complete'; $('npc').textContent = 'Luar biasa! Modelmu hidup di lembah ini.';
}
$('btn-check').onclick = onCheck;
$('btn-restart').onclick = () => { Object.assign(st, { i: 0, score: 0, passed: {} }); $('btn-check').hidden = false; document.querySelectorAll('#gate li').forEach((li) => li.classList.remove('pass')); render(); };
render();
