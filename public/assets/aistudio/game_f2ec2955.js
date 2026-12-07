// Episode 3 · Misi 1 – The Crystal Mirror Lake (DT 3.1 – REPRESENT)
// Variabel Construct 3: E3_M1_Scene (S01–S05), Answer_S01…S04, Score_M1
const $ = (id) => document.getElementById(id);
const st = { i: 0, score: 0, tries: 0, passed: {} };
const frac = (n, d) => `<span class="frac">${n}<u>${d}</u></span>`;
const bar = (n, d) => `<div class="bar-model" style="width:min(420px,86%)">${Array.from({ length: d }, (_, k) => `<i class="${k < n ? 'on' : ''}"></i>`).join('')}</div>`;
const ok = (m) => ({ ok: true, msg: m });
const no = (m) => ({ ok: false, msg: m });

// ---------- Adegan ----------
const scenes = [
  { id: 'S01', tag: 'EXPLORE', title: 'Melihat kuantitas yang sama',
    npc: 'Coba amati bagian yang diarsir! Representasi mana yang menunjukkan jumlah yang sama dengan gambar?',
    ins: 'Pilih semua representasi yang sesuai dengan model, lalu periksa.',
    hint: 'Ketuk kartu untuk memilih',
    sel: new Set(),
    stage() {
      this.sel = new Set();
      const o = [['a', frac(1, 2)], ['b', '0,5'], ['c', '0,2'], ['d', frac(2, 3)]];
      return `<div class="prompt">Perhatikan gambar berikut!</div>${bar(1, 2)}
      <div class="opts">${o.map(([k, h]) => `<button class="opt" data-k="${k}">${h}</button>`).join('')}</div>`;
    },
    bind() {
      document.querySelectorAll('.opt').forEach((b) => (b.onclick = () => {
        const k = b.dataset.k; this.sel.has(k) ? this.sel.delete(k) : this.sel.add(k);
        b.classList.toggle('sel');
      }));
    },
    check() {
      const s = [...this.sel].sort().join('');
      if (s === 'ab') return ok('Bagus! Setengah bagian (½) juga dapat ditulis sebagai 0,5. Keduanya menunjukkan jumlah yang sama.');
      if (s === 'a' || s === 'b') return no('Hampir! Masih ada satu representasi lain yang nilainya sama. Berapa bagian dari keseluruhan yang diarsir?');
      return no('Belum tepat. Lihat lagi: dari 2 bagian yang sama besar, berapa yang diarsir? Lalu cari bentuk lain untuk nilai itu.');
    } },

  { id: 'S02', tag: 'MATCH', title: 'Pasangan cermin',
    npc: 'Danau kristal dapat menyala jika kamu memasangkan pecahan dengan desimal yang memiliki nilai sama.',
    ins: 'Ketuk satu pecahan, lalu ketuk desimal pasangannya.',
    hint: 'Ketuk untuk memasangkan',
    pairs: { '1/4': '0,25', '1/2': '0,5', '3/4': '0,75' }, cur: null, done: {}, errs: 0,
    stage() {
      this.cur = null; this.done = {}; this.errs = 0;
      const dec = ['0,75', '0,25', '0,5'];
      return `<div class="prompt">Pasangkan pecahan dan desimal yang ekuivalen!</div>
      <div class="cols"><div class="col">${Object.keys(this.pairs).map((f) => { const [n, d] = f.split('/'); return `<button class="opt" data-f="${f}">${frac(n, d)}</button>`; }).join('')}</div>
      <div class="col">${dec.map((d) => `<button class="opt" data-d="${d}">${d}</button>`).join('')}</div></div>`;
    },
    bind() {
      const fb = document.querySelectorAll('[data-f]'), db = document.querySelectorAll('[data-d]');
      fb.forEach((b) => (b.onclick = () => {
        if (b.classList.contains('done')) return;
        fb.forEach((x) => x.classList.remove('sel')); b.classList.add('sel'); this.cur = b.dataset.f;
      }));
      db.forEach((b) => (b.onclick = () => {
        if (!this.cur || b.classList.contains('done')) return;
        if (this.pairs[this.cur] === b.dataset.d) {
          this.done[this.cur] = 1; b.classList.add('done');
          const f = document.querySelector(`[data-f="${this.cur}"]`); f.classList.remove('sel'); f.classList.add('done');
          feedback(true, 'Pasangan benar! Nilainya sama.');
        } else {
          this.errs++;
          feedback(false, 'Belum cocok. Coba bandingkan: ¼ = 0,25 dan ½ = 0,5. Ingat, ¾ adalah tiga kali ¼.');
        }
        this.cur = null;
      }));
    },
    check() {
      return Object.keys(this.done).length === 3
        ? ok('Sempurna! Setiap pecahan dan desimal yang kamu pasangkan menunjukkan kuantitas yang sama.')
        : no('Pasangkan ketiga kartu dulu, ya.');
    } },

  { id: 'S03', tag: 'LOCATE', title: 'Letakkan pada garis bilangan',
    npc: 'Letakkan ³⁄₅ dan 0,6 pada garis bilangan! Apakah keduanya berada pada posisi yang sama?',
    ins: 'Geser kedua penanda sampai tepat pada angkanya.',
    hint: 'Geser slider',
    stage() {
      const ticks = Array.from({ length: 11 }, (_, k) => `<div class="tk" style="left:${k * 10}%"><span>${(k / 10).toString().replace('.', ',')}</span></div>`).join('');
      return `<div class="prompt">Tempatkan ³⁄₅ dan 0,6 pada garis bilangan!</div>
      <div class="nl"><div class="ln"></div>${ticks}<div class="mk a" id="ma" style="left:0">³⁄₅</div><div class="mk b" id="mb" style="left:0">0,6</div></div>
      <div class="sl"><label>³⁄₅ <input type="range" id="ra" min="0" max="10" value="0"></label></div>
      <div class="sl"><label>0,6 <input type="range" id="rb" min="0" max="10" value="0"></label></div>`;
    },
    bind() {
      ['a', 'b'].forEach((k) => ($('r' + k).oninput = (e) => ($('m' + k).style.left = e.target.value * 10 + '%')));
    },
    check() {
      const a = +$('ra').value, b = +$('rb').value;
      if (a === 6 && b === 6) return ok('Tepat! ³⁄₅ = 6⁄10 = 0,6. Keduanya berada pada posisi yang sama pada garis bilangan.');
      if (a === b) return no('Keduanya sudah sama, tetapi belum tepat. ³⁄₅ berarti 3 dari 5 bagian: 0,2 + 0,2 + 0,2 = ?');
      return no('Posisinya belum sama. Jika dua representasi bernilai sama, letaknya juga harus sama.');
    } },

  { id: 'S04', tag: 'TRANSFORM', title: 'Mengubah bentuk, nilai tetap',
    npc: 'Perhatikan! Satu kuantitas yang sama ditampilkan dalam berbagai bentuk. Menurutmu, apa yang berubah dan apa yang tetap?',
    ins: 'Pilih jawaban untuk kedua pertanyaan.',
    hint: 'Pilih dari menu',
    stage() {
      const g = [1, 1, 1, 0].map((v) => `<i class="${v ? 'on' : ''}"></i>`).join('');
      const opt = '<option value="">– pilih –</option><option value="bentuk">Bentuk / cara menulis</option><option value="nilai">Nilai kuantitas</option>';
      return `<div class="prompt">Amati perubahan representasi berikut!</div>
      <div class="flow"><div class="grid4">${g}</div><span class="arr">→</span><div class="big">${frac(3, 4)}</div><span class="arr">→</span><div class="big">0,75</div><span class="arr">→</span>${bar(3, 4).replace('420px', '200px')}</div>
      <div class="selects"><label>Apa yang berubah?<select id="q1">${opt}</select></label><label>Apa yang tetap?<select id="q2">${opt}</select></label></div>`;
    },
    bind() {},
    check() {
      const a = $('q1').value, b = $('q2').value;
      if (!a || !b) return no('Jawab kedua pertanyaan dulu, ya.');
      if (a === 'bentuk' && b === 'nilai') return ok('Tepat! Yang berubah adalah cara menuliskannya, sedangkan kuantitasnya tetap sama.');
      return no('Hampir. Lihat ¾ dan 0,75: tulisannya berbeda, tapi banyaknya sama atau berbeda?');
    } },

  { id: 'S05', tag: 'REFLECT', title: 'Refleksi misi 1',
    npc: 'Sekarang, refleksikan apa yang kamu pelajari dari Misi 1 ini!',
    ins: 'Tuliskan jawabanmu dengan kata-katamu sendiri (minimal beberapa kata).',
    hint: 'Ketik jawabanmu',
    stage() {
      return `<div class="prompt">Mari refleksikan pengalamanmu!</div>
      <textarea id="r1" placeholder="1. Bagaimana dua bentuk bilangan yang berbeda bisa menunjukkan nilai yang sama?"></textarea>
      <textarea id="r2" placeholder="2. Representasi mana yang paling membantumu memahami kuantitas? Mengapa?"></textarea>`;
    },
    bind() {},
    check() {
      if ($('r1').value.trim().length < 10 || $('r2').value.trim().length < 10) return no('Ceritakan sedikit lebih panjang, ya. Tidak ada jawaban yang salah!');
      return ok('Refleksi yang sangat baik! Pecahan, desimal, dan gambar dapat menunjukkan kuantitas yang sama.');
    } },
];

// ---------- Engine ----------
const addFx = () => $('stage').insertAdjacentHTML('beforeend', '<img class="actor pl" src="assets/player.svg" alt="Pemain"><img class="actor npc-a" src="assets/npc-penjaga.svg" alt="Penjaga Danau"><div class="fx"></div>');
function feedback(good, msg) {
  const f = $('feedback'); f.hidden = false; f.className = 'feedback ' + (good ? 'ok' : 'bad'); f.textContent = msg;
}
function render() {
  const s = scenes[st.i]; st.tries = 0;
  $('scene-tag').textContent = s.tag; $('scene-id').textContent = 'ADEGAN ' + s.id;
  $('scene-count').textContent = `${st.i + 1} dari ${scenes.length}`;
  $('progress').style.width = ((st.i + 1) / scenes.length) * 100 + '%';
  $('npc').textContent = s.npc; $('title').textContent = s.title; $('instruction').textContent = s.ins;
  $('stage-hint').textContent = s.hint; $('feedback').hidden = true;
  $('stage').className = 'stage'; $('stage').innerHTML = s.stage(); s.bind(); addFx();
  $('btn-check').firstChild.textContent = 'Periksa jawaban ';
  $('btn-check').dataset.mode = 'check'; $('score').textContent = st.score;
}
function onCheck() {
  const s = scenes[st.i], btn = $('btn-check');
  if (btn.dataset.mode === 'next') {
    if (st.i < scenes.length - 1) { st.i++; return render(); }
    return finish();
  }
  const r = s.check(); st.tries++; feedback(r.ok, r.msg);
  if (r.ok) {
    st.score += st.tries === 1 ? 20 : 10; $('score').textContent = st.score;
    $('stage').classList.add('glow'); st.passed[s.id] = true;
    document.querySelectorAll('#gate li').forEach((li) => st.passed[li.dataset.s] && li.classList.add('pass'));
    btn.firstChild.textContent = st.i < scenes.length - 1 ? 'Lanjut ' : 'Selesaikan misi ';
    btn.dataset.mode = 'next';
  }
}
function finish() {
  $('stage').innerHTML = `<div class="final"><h2>🎉 Misi 1 Selesai!</h2>
    <p>Kamu menemukan bahwa pecahan, desimal, dan model visual dapat menunjukkan kuantitas yang sama.</p>
    <p><b>Skor: ${st.score} / 100</b></p>
    <p><a class="ghost" href="../E3_M2/misi2.html">Lanjut ke Misi 2: The Hall of Triple Symbols →</a></p></div>`;
  addFx(); $('stage').classList.add('glow');
  $('feedback').hidden = true; $('btn-check').hidden = true; $('title').textContent = 'Game_M1 = Complete';
  $('npc').textContent = 'Luar biasa! Danau kristal bersinar karena kamu.';
}
function restart() {
  Object.assign(st, { i: 0, score: 0, passed: {} });
  $('btn-check').hidden = false;
  document.querySelectorAll('#gate li').forEach((li) => li.classList.remove('pass'));
  render();
}
$('btn-check').onclick = onCheck; $('btn-restart').onclick = restart;
render();
