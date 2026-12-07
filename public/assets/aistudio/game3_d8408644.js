// Episode 3 · Misi 3 – The Library of Infinite Patterns (DT 3.3 – GENERALIZE)
// Variabel Construct 3: E3_M3_Scene (S11–S15), ConversionResult, StrategyChoice, PatternConclusion, Score_M3
const $ = (id) => document.getElementById(id);
const st = { i: 0, score: 0, tries: 0, passed: {} };
const frac = (n, d) => `<span class="frac">${n}<u>${d}</u></span>`;
const bar = (n, d, w = 150) => `<div class="bar-model" style="width:min(${w}px,86%)">${Array.from({ length: d }, (_, k) => `<i class="${k < n ? 'on' : ''}"></i>`).join('')}</div>`;
const ok = (m) => ({ ok: true, msg: m }), no = (m) => ({ ok: false, msg: m });
const NPC = { p: 'assets/npc-pustakawan.svg' };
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

const scenes = [
  { id: 'S11', tag: 'OBSERVE', npc: 'p', title: 'Membaca rak pola',
    say: 'Perhatikan beberapa pasangan pecahan dan desimal ini. Apa hubungan penyebut 10 atau 100 dengan letak koma desimal?', ins: 'Amati pasangan, lalu pilih kesimpulan yang tepat.', hint: 'Amati polanya',
    stage() {
      const p = [[1, 10, '0,1'], [3, 10, '0,3'], [17, 100, '0,17'], [45, 100, '0,45']];
      return `<div class="prompt">Amati pasangan berikut! Pola apa yang kamu temukan?</div><div class="pairs">${p.map(([n, d, x]) => `<div class="big">${frac(n, d)} = ${x}</div>`).join('')}</div>
      ${opts('o', [['a', 'A. Penyebut 10 → satu angka di belakang koma; penyebut 100 → dua angka.'], ['b', 'B. Penyebut 10 → dua angka di belakang koma.'], ['c', 'C. Penyebut tidak memengaruhi letak koma.']], true)}`;
    },
    bind() { wire(['o']); },
    check() {
      const o = val('o');
      if (o === 'a') return ok('Bagus! Jika penyebut 10, desimal memiliki satu angka di belakang koma. Jika penyebut 100, memiliki dua angka.');
      if (o) return no('Hitung angka di belakang koma: 0,1 punya satu angka, sedangkan 0,17 punya dua angka. Bandingkan dengan penyebutnya.');
      return no('Pilih satu kesimpulan dulu, ya.');
    } },

  { id: 'S12', tag: 'CONVERT', npc: 'p', title: 'Dari pecahan ke desimal',
    say: 'Ubah 3/4 menjadi pecahan berpenyebut 100 terlebih dahulu, lalu tulis dalam bentuk desimal.', ins: 'Isi pengali, pembilang baru, dan desimalnya.', hint: 'Isi titik-titiknya',
    stage() {
      return `<div class="prompt">Lengkapi konversi berikut!</div><div class="flow">${frac(3, 4)}<span class="arr">× ${inp('x', '?', 64)}</span><span class="arr">=</span>
      <span class="frac">${inp('n', '?', 64)}<u>100</u></span><span class="arr">=</span>${inp('dc', '0,__', 90)}</div>`;
    },
    bind() {},
    check() {
      if (num('x') === 25 && num('n') === 75 && num('dc') === 0.75) return ok('Tepat! 3/4 = 75/100 = 0,75. Pembilang dan penyebut sama-sama dikali 25, nilainya tetap sama.');
      if (num('x') !== 25) return no('Penyebut 4 harus dikali berapa agar menjadi 100?');
      if (num('n') !== 75) return no('Pembilang ikut dikali bilangan yang sama: 3 × 25 = ?');
      return no('75/100 berarti 75 dari 100 bagian. Tulis sebagai desimal dengan dua angka di belakang koma.');
    } },

  { id: 'S13', tag: 'STRATEGIZE', npc: 'p', title: 'Memilih strategi',
    say: '3/5 dapat diubah menjadi desimal dengan beberapa cara. Pilih satu strategi dan jelaskan hasilnya!', ins: 'Pilih satu strategi, lalu tulis hasil desimalnya.', hint: 'Pilih strategi',
    stage() {
      return `<div class="prompt">Ubah ${'3/5'} menjadi desimal. Pilih strateginya!</div>
      ${opts('s', [['a', 'A. Gunakan pecahan ekuivalen (penyebut 10)'], ['b', 'B. Gunakan pembagian (3 ÷ 5)'], ['c', 'C. Gunakan model visual (10 bagian)']], true)}
      <div class="flow">${frac(3, 5)}<span class="arr">=</span>${inp('res', '0,_', 90)}</div>`;
    },
    bind() { wire(['s']); },
    check() {
      const s = val('s');
      if (!s) return no('Pilih satu strategi dulu, ya.');
      const h = { a: 'Ubah penyebut 5 menjadi 10: 3/5 = ?/10.', b: 'Hitung 3 ÷ 5. Hasilnya kurang dari 1.', c: 'Pada model 10 bagian, berapa bagian yang diarsir untuk 3/5?' };
      const w = { a: '3/5 = 6/10 = 0,6.', b: '3 ÷ 5 = 0,6.', c: '6 dari 10 bagian diarsir = 0,6.' };
      return num('res') === 0.6 ? ok('Strategi yang bagus! ' + w[s] + ' Semua strategi memberi nilai yang sama.') : no(h[s]);
    } },

  { id: 'S14', tag: 'INVESTIGATE', npc: 'p', title: 'Menyelidiki pola desimal',
    say: 'Amati hasil konversi beberapa pecahan. Apakah semua pecahan menjadi desimal dengan pola yang sama?', ins: 'Lengkapi tabel, lalu pilih pola yang kamu simpulkan.', hint: 'Isi tabel & pilih pola',
    stage() {
      return `<table class="tbl"><tr><th>Pecahan</th><th>Desimal</th></tr><tr><td>${frac(1, 2)}</td><td>0,5</td></tr><tr><td>${frac(1, 4)}</td><td>0,25</td></tr><tr><td>${frac(1, 8)}</td><td>${inp('e', '?', 90)}</td></tr></table>
      ${opts('p', [['a', 'A. Semakin besar penyebut (pembilang tetap 1), nilainya semakin kecil.'], ['b', 'B. Semakin besar penyebut, nilainya semakin besar.'], ['c', 'C. Penyebut tidak memengaruhi nilai.']], true)}`;
    },
    bind() { wire(['p']); },
    check() {
      const p = val('p');
      if (num('e') === 0.125 && p === 'a') return ok('Tepat! Semua pecahan dapat menjadi desimal, tetapi banyak angka di belakang koma bisa berbeda. Semakin besar penyebut, nilainya semakin kecil.');
      if (num('e') !== 0.125) return no('Untuk 1/8, bagi 1 dengan 8 atau ubah ke penyebut 1000: 125/1000 = ?');
      return no('Bandingkan 1/2, 1/4, dan 1/8: nilainya makin besar atau makin kecil?');
    } },

  { id: 'S15', tag: 'REFLECT', npc: 'p', title: 'Refleksi misi 3',
    say: 'Sekarang, refleksikan pemahamanmu! Jawablah pertanyaan berikut dengan singkat.', ins: 'Tulis jawabanmu dengan kata-katamu sendiri.', hint: 'Ketik jawabanmu',
    stage() {
      return `<div class="prompt">Mari refleksikan temuanmu!</div>
      <textarea id="r1" placeholder="1. Apa yang terjadi ketika pecahan diubah menjadi desimal?"></textarea>
      <textarea id="r2" placeholder="2. Strategi mana yang lebih membantumu? Mengapa?"></textarea>
      <textarea id="r3" placeholder="3. Apa hal baru yang kamu temukan pada Misi 3?"></textarea>`;
    },
    bind() {},
    check() {
      if (['r1', 'r2', 'r3'].some((k) => $(k).value.trim().length < 10)) return no('Ceritakan sedikit lebih panjang, ya. Tidak ada jawaban yang salah!');
      return ok('Refleksi yang sangat baik! Kini kamu memahami hubungan pecahan dan desimal serta bisa memilih strategi konversi yang tepat.');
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
  $('stage').className = 'stage lib'; $('stage').innerHTML = s.stage(); s.bind(); addFx(s.npc);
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
  $('stage').innerHTML = `<div class="final"><h2>📚 Misi 3 Selesai!</h2><p>Kamu menemukan pola dan strategi konversi pecahan ke desimal.</p><p><b>Skor: ${st.score} / 100</b></p>
  <p><a class="ghost" href="misi4.html">Lanjut ke Misi 4: The Grand Market of Quantities →</a></p></div>`;
  addFx('p'); $('stage').classList.add('glow'); $('feedback').hidden = true; $('btn-check').hidden = true; $('title').textContent = 'SetGate_M3 = Complete'; $('npc').textContent = 'Hebat! Pola konversi kini kamu kuasai.';
}
$('btn-check').onclick = onCheck;
$('btn-restart').onclick = () => { Object.assign(st, { i: 0, score: 0, passed: {} }); $('btn-check').hidden = false; document.querySelectorAll('#gate li').forEach((li) => li.classList.remove('pass')); render(); };
render();
