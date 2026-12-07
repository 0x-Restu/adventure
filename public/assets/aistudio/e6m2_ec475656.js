(function(){
'use strict';

/* ---------- helpers ---------- */
const $=(s,r)=>(r||document).querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const frac=(n,d)=>`<span class="fr" role="math" aria-label="${n} per ${d}"><i>${n}</i><i>${d}</i></span>`;
const eq=(a,b)=>Math.abs(a-b)<1e-6;
const reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- SVG: model area, garis bilangan, prisma ---------- */
/* Petak diarsir kolom demi kolom dari kiri, tiap kolom = 1/10 */
function areaSVG(n,label){
  n=Math.max(0,Math.min(100,Math.round(n)));
  let r='';
  for(let i=0;i<100;i++){
    const col=Math.floor(i/10),row=i%10,idx=col*10+(9-row);
    r+=`<rect class="c${idx<n?' on':''}" x="${col*10+.5}" y="${row*10+.5}" width="9" height="9" rx="1"/>`;
  }
  return `<svg viewBox="0 0 100 100" class="agrid" role="img" aria-label="${esc(label||'Model area')}: ${n} dari 100 petak diarsir">${r}</svg>`;
}
function nlineSVG(){
  const x=v=>20+(v-0.6)*1900;
  let t='';
  for(let k=0;k<=20;k++){
    const v=0.6+k*0.01,major=k%5===0;
    t+=`<line x1="${x(v)}" x2="${x(v)}" y1="${major?58:63}" y2="${major?82:77}" stroke="currentColor" stroke-opacity="${major?.8:.4}" stroke-width="${major?2:1.5}"/>`;
    if(major)t+=`<text x="${x(v)}" y="100" text-anchor="middle" font-size="12" fill="currentColor" fill-opacity=".8">${v.toFixed(2).replace('.',',')}</text>`;
  }
  return `<svg viewBox="0 0 420 142" class="nline" role="img" aria-label="Garis bilangan diperbesar antara 0,6 dan 0,8. Titik 0,68 berada di kiri titik 0,75 yang sama dengan 3/4.">
    <line x1="14" x2="406" y1="70" y2="70" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
    ${t}
    <line x1="${x(.68)}" x2="${x(.68)}" y1="48" y2="64" stroke="#46dcc8" stroke-width="2"/>
    <line x1="${x(.75)}" x2="${x(.75)}" y1="48" y2="64" stroke="#ffb23e" stroke-width="2"/>
    <circle cx="${x(.68)}" cy="70" r="7" fill="#46dcc8"/><circle cx="${x(.75)}" cy="70" r="7" fill="#ffb23e"/>
    <text x="${x(.68)}" y="40" text-anchor="middle" font-size="14" font-weight="800" fill="#46dcc8">0,68</text>
    <text x="${x(.75)}" y="40" text-anchor="middle" font-size="14" font-weight="800" fill="#ffb23e">3/4 = 0,75</text>
    <path d="M${x(.68)} 112 v6 H${x(.75)} v-6" fill="none" stroke="currentColor" stroke-opacity=".7" stroke-width="2"/>
    <text x="${(x(.68)+x(.75))/2}" y="136" text-anchor="middle" font-size="12" fill="currentColor" fill-opacity=".85">selisih 0,07</text>
  </svg>`;
}
const PB=['50,6 58.4,24.8 41.6,24.8','41.6,24.8 58.4,24.8 66.8,43.6 33.2,43.6','33.2,43.6 66.8,43.6 75.2,62.4 24.8,62.4','24.8,62.4 75.2,62.4 83.6,81.2 16.4,81.2','16.4,81.2 83.6,81.2 92,100 8,100'];
const PC=['#ff7f90','#ffb23e','#52e3a4','#46dcc8','#a58cff'];
const PY=[15.4,34.2,53,71.8,90.6];
function prismSVG(n,size){
  let rays='';
  for(let i=0;i<n;i++){
    const x=50+42*(PY[i]-6)/94;
    rays+=`<path d="M${x.toFixed(1)} ${PY[i]} L122 ${(28+i*16).toFixed(0)}" stroke="${PC[i]}" stroke-width="3" stroke-linecap="round" opacity=".9"/>`;
  }
  return `<svg viewBox="0 0 124 108" width="${size}" height="${Math.round(size*108/124)}" class="prism" role="img" aria-label="Coordination Prism: ${n} dari 5 keping menyala">${rays}${PB.map((p,i)=>`<polygon points="${p}" fill="${i<n?PC[i]:'rgba(143,180,255,.14)'}" stroke="#8fb4ff" stroke-width="2" stroke-linejoin="round"/>`).join('')}</svg>`;
}

/* ---------- state ---------- */
let S;
function fresh(){
  return {
    i:0,mode:'play',score:0,t0:Date.now(),
    done:[false,false,false,false,false],
    gate:{choose:false,convert:false,combine:false,explain:false},
    gateM2:false,
    rec:[0,1,2,3,4].map(()=>({wrong:0,hints:0,pts:0,t0:Date.now(),ms:0})),
    vars:{E6_M2_Scene:0,RepType:{},RepChoice:null,Conversion_OK:false,RepCombination:[],Justification_Quality:null,Reflection:null},
    events:[]
  };
}
function ev(n){S.events.push([n,Math.round((Date.now()-S.t0)/1000)]);}

/* ---------- placement helper (S06, S08): ketuk atau seret ---------- */
function bindPlacement(root,st,evName){
  const unplace=id=>{Object.keys(st.place).forEach(k=>{if(st.place[k]===id)delete st.place[k];});};
  const put=(slot,id)=>{if(st.locked||!id)return;unplace(id);st.place[slot]=id;st.sel=null;st.status={};ev(evName);redraw();};
  root.querySelectorAll('[data-item]').forEach(el=>{
    el.addEventListener('click',()=>{if(st.locked)return;st.sel=(st.sel===el.dataset.item)?null:el.dataset.item;redraw();});
    el.addEventListener('dragstart',e=>{e.dataTransfer.setData('text/plain',el.dataset.item);e.dataTransfer.effectAllowed='move';});
  });
  root.querySelectorAll('[data-slot]').forEach(el=>{
    const slot=el.dataset.slot;
    el.addEventListener('click',()=>{
      if(st.locked)return;
      if(st.sel){put(slot,st.sel);}
      else if(st.place[slot]){delete st.place[slot];st.status={};redraw();}
    });
    el.addEventListener('dragover',e=>{e.preventDefault();el.classList.add('over');});
    el.addEventListener('dragleave',()=>el.classList.remove('over'));
    el.addEventListener('drop',e=>{e.preventDefault();el.classList.remove('over');put(slot,e.dataTransfer.getData('text/plain'));});
    if(st.place[slot]&&!st.locked){el.draggable=true;el.addEventListener('dragstart',e=>{e.dataTransfer.setData('text/plain',st.place[slot]);});}
  });
  const pool=root.querySelector('[data-pool]');
  if(pool){
    pool.addEventListener('dragover',e=>e.preventDefault());
    pool.addEventListener('drop',e=>{e.preventDefault();const id=e.dataTransfer.getData('text/plain');if(id&&!st.locked){unplace(id);st.status={};redraw();}});
  }
}

/* ---------- data adegan ---------- */
const DOORS=[
  {id:'pecahan',name:'Pecahan',img:'icon-pecahan',fn:'f1',clue:'Penyebut menunjukkan berapa bagian sama besar yang dibuat dari satu keseluruhan.'},
  {id:'desimal',name:'Desimal',img:'icon-desimal',fn:'f2',clue:'Angka di belakang koma punya nilai tempat: persepuluhan, perseratusan, dan seterusnya.'},
  {id:'visual',name:'Visual (model area)',img:'icon-visual',fn:'f3',clue:'Bagian yang diarsir bisa langsung dilihat besarnya dibanding seluruh kotak.'},
  {id:'garis',name:'Garis bilangan',img:'icon-garis',fn:'f4',clue:'Titik di garis menunjukkan mana yang lebih kiri atau kanan, jadi mana yang lebih kecil atau besar.'},
  {id:'simbol',name:'Simbol',img:'icon-simbol',fn:'f5',clue:'Tanda <, =, dan > menuliskan hubungan dua nilai dengan sangat singkat.'}
];
const FUNCS=[
  {id:'f1',t:'Menyatakan bagian dari keseluruhan yang dibagi sama besar'},
  {id:'f2',t:'Membandingkan dan menghitung menurut nilai tempat'},
  {id:'f3',t:'Melihat besar bagian secara langsung'},
  {id:'f4',t:'Melihat letak dan urutan nilai'},
  {id:'f5',t:'Menuliskan hubungan antarnilai secara ringkas (<, =, >)'}
];
const FUNC_ORDER=['f4','f2','f5','f1','f3'];

const REPS=[
  {id:'A',t:'Ubah semua ke desimal',why:'r1'},
  {id:'B',t:'Ubah semua ke pecahan',why:'r2',fb:'Cara ini bisa berhasil: 3/4 = 75/100, 7/10 = 70/100, dan 0,68 = 68/100. Tetapi kamu harus mencari penyebut yang sama dulu untuk tiga bilangan. Adakah bentuk yang bisa langsung dibandingkan tanpa langkah itu?'},
  {id:'C',t:'Gunakan garis bilangan',why:'r3',fb:'Garis bilangan menunjukkan urutan. Tetapi 0,68; 0,70; dan 0,75 sangat berdekatan, sehingga sulit dibedakan hanya dengan melihat letaknya. Bentuk apa yang menjaga ketelitian?'},
  {id:'D',t:'Gunakan model visual (area)',why:'r4',fb:'Model area menunjukkan besar bagian. Tetapi 68, 70, dan 75 petak dari 100 hanya berselisih sedikit, sehingga mudah keliru bila hanya dilihat. Bentuk apa yang menjaga ketelitian?'}
];
const REASONS=[
  {id:'r1',t:'Semua bilangan jadi berbentuk sama, sehingga bisa dibandingkan lewat nilai tempatnya.'},
  {id:'r2',t:'Pecahan bisa disamakan penyebutnya, lalu pembilangnya dibandingkan.'},
  {id:'r3',t:'Letak titik pada garis langsung menunjukkan mana yang lebih besar.'},
  {id:'r4',t:'Bagian yang diarsir bisa dilihat langsung besarnya.'},
  {id:'r5',t:'Aku belum yakin, jadi aku memilih saja.'}
];

const TILES=[
  {id:'a',t:'0,7',type:'d',v:.7},
  {id:'b',t:'0,07',type:'d',v:.07},
  {id:'c',t:'7,10',type:'d',v:7.1},
  {id:'d',t:'0,70',type:'d',v:.7},
  {id:'e',t:'68/100',type:'f',v:.68},
  {id:'f',t:'6/8',type:'f',v:.75},
  {id:'g',t:'68/10',type:'f',v:6.8},
  {id:'h',t:'17/25',type:'f',v:.68}
];
const TILE_ORDER=['b','e','a','f','c','h','g','d'];
const SLOTS8={x1:{type:'d',target:.7,col:'Desimal'},x2:{type:'f',target:.68,col:'Pecahan'}};
const MSG8={
  b:'0,07 berarti 7 per 100. Pecahan 7/10 berarti 7 per 10, jadi desimalnya hanya punya satu angka di belakang koma.',
  c:'7,10 dibaca tujuh koma sepuluh, lebih dari 7. Pecahan 7/10 kurang dari 1.',
  f:'6/8 sama dengan 0,75, bukan 0,68. Dua angka di belakang koma berarti perseratusan.',
  g:'68/10 sama dengan 6,8, lebih dari 1. Bilangan 0,68 berarti 68 per 100.'
};
const petak=v=>v>1?'lebih dari 1 keseluruhan (tidak muat di model)':Math.round(v*100)+' dari 100 petak';

const JUST=[
  {id:'j1',lv:1,t:'3/4 lebih besar karena 0,75 lebih besar daripada 0,68.'},
  {id:'j0',lv:0,t:'0,68 lebih besar karena 68 lebih besar daripada 3 dan 4.'},
  {id:'j2',lv:2,t:'3/4 sama dengan 0,75. Representasi yang kupasang menunjukkan 0,75 lebih banyak (lebih ke kanan) daripada 0,68. Jadi 3/4 > 0,68.'}
];
const REPS9=[
  {id:'area',t:'Model area',valid:true},
  {id:'garis',t:'Garis bilangan',valid:true},
  {id:'simbol',t:'Simbol',valid:true},
  {id:'angka',t:'Angka saja: 3, 4, dan 68',valid:false}
];

const Q1={p:'Kapan kamu perlu mengubah representasi?',o:[
  {id:'a',lv:2,t:'Saat bentuk yang sekarang menyulitkan tujuanku, misalnya membandingkan pecahan berpenyebut berbeda jadi lebih mudah setelah diubah ke desimal.'},
  {id:'b',lv:1,t:'Kalau soalnya menyuruh mengubah.'},
  {id:'c',lv:0,t:'Tidak perlu. Satu bentuk saja sudah cukup untuk semua soal.'}
]};
const Q2={p:'Apa manfaat menggunakan lebih dari satu representasi?',o:[
  {id:'a',lv:2,t:'Satu representasi bisa mengecek yang lain, dan tiap representasi menunjukkan sisi nilai yang berbeda (besar, letak, hubungan).'},
  {id:'b',lv:1,t:'Supaya soalnya jadi lebih mudah dipahami.'},
  {id:'c',lv:0,t:'Tidak ada manfaatnya, hanya menambah pekerjaan.'}
]};
const KW=['sama','setara','nilai','cek','periksa','model','garis','desimal','pecahan','petak','bandingkan','gambar','ubah','kembali','bagian','hasil'];
function q3level(t){
  const s=t.toLowerCase(),kw=KW.filter(k=>s.includes(k)).length;
  if(s.trim().length>=40&&kw>=3)return 2;
  if(s.trim().length>=15&&kw>=1)return 1;
  return 0;
}

/* ---------- adegan ---------- */
const SCENES=[
{
  id:'E6-S06',tag:'ENTER',short:'Masuk',title:'Masuki Labirin Representasi',stageHint:'Pasangkan kegunaan ke tiap pintu',gate:null,
  npc:'Selamat datang di Labirin Representasi! Di sini, setiap pintu hanya dapat dibuka dengan representasi yang tepat untuk tujuan tertentu.',
  npcDone:'Kelima pintu terbuka. Satu nilai bisa dituliskan dengan banyak cara, dan tiap cara punya kegunaan.',
  instruction:'Kelima pintu menunjukkan bilangan yang sama, yaitu 3/4 atau 0,75. Pasangkan kegunaan yang paling cocok pada tiap pintu. Ketuk kartu lalu ketuk pintunya, atau seret di komputer.',
  init(){this.st={place:{},sel:null,status:{},locked:false};ev('OnStart(E6_M2_S06)');ev('ShowLabyrinthMenu()');},
  render(el){
    const st=this.st,placed=Object.values(st.place);
    const pool=FUNC_ORDER.filter(id=>!placed.includes(id)).map(id=>FUNCS.find(f=>f.id===id));
    el.innerHTML=`
    <p class="lbl">Pintu representasi <span class="muted">· nilai yang sama: ${frac(3,4)} = 0,75</span></p>
    <div class="doors">${DOORS.map(d=>{
      const f=st.place[d.id]&&FUNCS.find(x=>x.id===st.place[d.id]),stt=st.status[d.id]||'';
      const mark=stt==='ok'?' ✓':stt==='bad'?' ✕':'';
      return `<div class="door"><div class="door-arch"><img src="assets/${d.img}.svg" alt=""><b>${d.name}</b></div>
      <button type="button" class="fslot ${stt}${f?' filled':''}${st.sel&&!st.locked?' target':''}" data-slot="${d.id}" data-key="slot:${d.id}"${st.locked?' disabled':''}>${f?`<b>${esc(f.t)}${mark}</b>`:'<span class="ph">Letakkan kegunaan</span>'}</button></div>`;
    }).join('')}</div>
    <p class="lbl">Kartu kegunaan</p>
    <div class="pool" data-pool>${pool.map(f=>`<button type="button" class="concept${st.sel===f.id?' sel':''}" draggable="true" data-item="${f.id}" data-key="item:${f.id}"${st.locked?' disabled':''}>${esc(f.t)}</button>`).join('')||'<span class="muted">Semua kartu sudah dipasang. Ketuk sebuah pintu untuk melepas kartunya.</span>'}</div>`;
    bindPlacement(el,st,'OnDragDrop(RepCard)');
  },
  check(){
    const st=this.st,n=Object.keys(st.place).length;
    if(n<5)return{kind:'info',noCount:true,title:'Pasangkan semua pintu',text:n?'Masih ada pintu tanpa kegunaan. Pasangkan kelimanya, lalu periksa.':'Ketuk sebuah kartu kegunaan, lalu ketuk pintu yang cocok.'};
    st.status={};let ok=0;
    DOORS.forEach(d=>{const g=st.place[d.id]===d.fn;st.status[d.id]=g?'ok':'bad';if(g)ok++;});
    S.vars.RepType=Object.assign({},st.place);ev('SaveVar(RepresentationType)');
    if(ok===5)return{kind:'ok',done:true,title:'Kelima pintu terbuka!',text:'Pecahan menyatakan bagian, desimal memakai nilai tempat, model area menunjukkan besar bagian, garis bilangan menunjukkan letak dan urutan, simbol menuliskan hubungan. Misi ini melatihmu memilih dan menghubungkannya.'};
    if(ok>=3)return{kind:'part',title:`${ok} dari 5 pintu sudah cocok`,text:'Kamu sudah mengenal sebagian fungsi representasi. Pintu bertanda ✕ perlu ditinjau lagi.'};
    return{kind:'bad',title:`${ok} dari 5 pintu yang cocok`,text:'Tidak apa-apa, tiap representasi punya kekuatan masing-masing. Baca ciri tiap pintu, lalu coba lagi.'};
  },
  hint(l){
    if(l<2)return 'Perhatikan setiap pintu. Untuk tujuan apa masing-masing representasi biasanya digunakan?';
    const st=this.st,d=DOORS.find(x=>st.place[x.id]!==x.fn);
    return d?`Pintu ${d.name}: ${d.clue}`:'Cek lagi tiap pasangan satu per satu.';
  }
},
{
  id:'E6-S07',tag:'CHOOSE',short:'Pilih',title:'Pilih representasi yang berguna',stageHint:'Pilih satu, lalu beri alasan',gate:'choose',
  npc:'Tidak semua pintu cocok untuk setiap tujuan. Pilih representasi yang paling membantu, lalu ceritakan alasanmu.',
  npcDone:'Alasanmu jelas. Bentuk yang sama membuat selisih kecil sekalipun tetap terlihat.',
  instruction:'Pilih representasi untuk membandingkan ketiga bilangan, lalu pilih alasan yang menjelaskan pilihanmu. Kamu boleh mengubah keduanya sebelum memeriksa.',
  init(){this.st={choice:null,reason:null,locked:false,res:null};},
  render(el){
    const st=this.st,dis=st.locked?' disabled':'';
    el.innerHTML=`
    <div class="problem"><p>Manakah representasi yang paling tepat untuk <b>membandingkan</b> bilangan berikut?</p>
      <div class="triple"><span>${frac(3,4)}</span><span>0,68</span><span>${frac(7,10)}</span></div></div>
    <p class="lbl">Pilih representasi</p>
    <div class="opts7" role="radiogroup" aria-label="Pilihan representasi">${REPS.map(r=>{
      const on=st.choice===r.id,cls=(on?' on':'')+(st.locked&&on?' good':'');
      return `<button type="button" role="radio" aria-checked="${on}" class="repopt${cls}" data-id="${r.id}" data-key="rep:${r.id}"${dis}><span class="ltr">${r.id}</span><span>${r.t}</span></button>`;
    }).join('')}</div>
    <p class="lbl">Mengapa kamu memilih itu?</p>
    <div class="opts">${REASONS.map(r=>`<label class="opt"><input type="radio" name="reason" value="${r.id}"${st.reason===r.id?' checked':''}${dis}><span>${esc(r.t)}</span></label>`).join('')}</div>
    ${st.locked?`<p class="lbl">Hasil perbandingan</p><div class="reveal"><span>0,68</span><i>&lt;</i><span>0,70 = ${frac(7,10)}</span><i>&lt;</i><span>0,75 = ${frac(3,4)}</span></div>`:''}`;
    el.querySelectorAll('.repopt').forEach(b=>b.addEventListener('click',()=>{st.choice=b.dataset.id;ev('OnSelectRepresentation(S07)');redraw();}));
    el.querySelectorAll('input[name=reason]').forEach(r=>r.addEventListener('change',()=>{st.reason=r.value;}));
  },
  check(){
    const st=this.st;
    if(!st.choice)return{kind:'info',noCount:true,title:'Pilih representasinya dulu',text:'Pilih salah satu dari A sampai D, lalu pilih alasannya.'};
    if(!st.reason)return{kind:'info',noCount:true,title:'Tambahkan alasannya',text:'Pilih alasan yang paling menjelaskan pilihanmu.'};
    S.vars.RepChoice={choice:st.choice,reason:st.reason};ev('SaveVar(RepChoice)');ev('ShowFeedback(Reasoning)');
    const rep=REPS.find(r=>r.id===st.choice);
    if(st.reason==='r5')return{kind:'part',noCount:true,title:'Tidak apa-apa belum yakin',text:'Coba lihat dulu: apa yang membuat 3/4, 0,68, dan 7/10 sulit dibandingkan langsung? Pilih representasi yang menghilangkan kesulitan itu, lalu cari alasannya.'};
    if(rep.id==='A'&&st.reason==='r1')return{kind:'ok',done:true,title:'Pilihan dan alasanmu tepat!',text:'Dalam desimal: 3/4 = 0,75; 7/10 = 0,70; dan 0,68. Dengan nilai tempat yang sama, urutannya terbaca: 0,68 < 0,70 < 0,75.'};
    if(rep.id==='A')return{kind:'part',title:'Pilihan tepat, alasan belum cocok',text:'Mengubah semua ke desimal memang membantu. Tetapi alasan yang kamu pilih belum menjelaskan mengapa. Apa yang menjadi sama setelah semuanya berbentuk desimal?'};
    if(st.reason===rep.why)return{kind:'part',title:'Bisa dipakai, tetapi ada yang lebih efisien',text:rep.fb};
    return{kind:'bad',title:'Pilihan dan alasan belum cocok',text:'Alasan yang kamu pilih menjelaskan representasi yang berbeda. Pilih alasan yang sesuai dengan pilihanmu.'};
  },
  hint(l){
    if(l<2)return 'Representasi mana yang membuat nilai-nilai itu paling mudah dibandingkan? Mengapa?';
    return 'Ketiga bilangan punya bentuk berbeda: dua pecahan dengan penyebut berbeda dan satu desimal. Bentuk apa yang membuat ketiganya bisa dibandingkan angka demi angka?';
  }
},
{
  id:'E6-S08',tag:'TRANSLATE',short:'Konversi',title:'Terjemahkan tanpa mengubah nilai',stageHint:'Lengkapi tabel konversi',gate:'convert',
  npc:'Mengganti bentuk tidak boleh mengubah nilai. Lengkapi tabel ini dengan bentuk yang setara.',
  npcDone:'Nilainya tetap sama di setiap bentuk. Itulah arti setara.',
  instruction:'Lengkapi tabel konversi dengan bentuk yang setara. Baris pertama adalah contoh. Ketuk kartu lalu ketuk kotak kosong, atau seret di komputer.',
  init(){this.st={place:{},sel:null,status:{},locked:false,assist:false,msg:''};},
  render(el){
    const st=this.st,placed=Object.values(st.place);
    const pool=TILE_ORDER.filter(id=>!placed.includes(id)).map(id=>TILES.find(t=>t.id===id));
    const slot=k=>{
      const t=st.place[k]&&TILES.find(x=>x.id===st.place[k]),stt=st.status[k]||'';
      const mark=stt==='ok'?' ✓':stt==='bad'?' ✕':'';
      return `<button type="button" class="fslot cell ${stt}${t?' filled':''}${st.sel&&!st.locked?' target':''}" data-slot="${k}" data-key="slot:${k}"${st.locked?' disabled':''}>${t?`<b>${esc(t.t)}${mark}</b>`:'<span class="ph">…</span>'}</button>`;
    };
    let assist='';
    if(st.assist){
      const rows=Object.keys(SLOTS8).filter(k=>st.place[k]).map(k=>{
        const t=TILES.find(x=>x.id===st.place[k]),tg=SLOTS8[k].target,same=eq(t.v,tg);
        return `<div class="arow"><div class="agrid-wrap">${areaSVG(Math.min(1,t.v)*100,'Nilai '+t.t)}</div>
          <div><b>${esc(t.t)}</b> = ${petak(t.v)}<br><span class="muted">Model di baris ini: ${Math.round(tg*100)} dari 100 petak</span><br><b class="${same?'okc':'badc'}">${same?'Sama ✓':'Belum sama'}</b></div></div>`;
      }).join('');
      assist=`<div class="assist"><p class="lbl" style="margin-top:0">Cek dengan model area</p>${rows||'<p class="muted">Pasang kartu pada kotak kosong, lalu bandingkan dengan model di barisnya.</p>'}</div>`;
    }
    el.innerHTML=`<div class="two">
      <div>
        <p class="lbl">Tabel konversi</p>
        <div class="tablewrap"><table class="ctable">
          <thead><tr><th>Pecahan</th><th>Desimal</th><th>Bentuk visual (area)</th></tr></thead>
          <tbody>
            <tr class="given"><td>${frac(3,4)}</td><td><b>0,75</b></td><td><div class="agrid-wrap">${areaSVG(75,'Contoh 3/4')}</div></td></tr>
            <tr><td>${frac(7,10)}</td><td>${slot('x1')}</td><td><div class="agrid-wrap">${areaSVG(70,'Model 7/10')}</div></td></tr>
            <tr><td>${slot('x2')}</td><td><b>0,68</b></td><td><div class="agrid-wrap">${areaSVG(68,'Model 0,68')}</div></td></tr>
          </tbody></table></div>
        <p class="tiny muted">Baris pertama adalah contoh: 3/4 = 0,75 = 75 dari 100 petak.</p>
        ${assist}
      </div>
      <div>
        <p class="lbl">Kartu bentuk</p>
        <div class="pool" data-pool>${pool.map(t=>`<button type="button" class="concept tile${st.sel===t.id?' sel':''}" draggable="true" data-item="${t.id}" data-key="item:${t.id}"${st.locked?' disabled':''}>${esc(t.t)}</button>`).join('')||'<span class="muted">Semua kartu sudah dipasang.</span>'}</div>
      </div></div>`;
    bindPlacement(el,st,'OnInputTable(S08)');
    if(st.assist)ev('UpdateAreaModel()');
  },
  check(){
    const st=this.st,n=Object.keys(st.place).length;
    if(n<2)return{kind:'info',noCount:true,title:'Isi kedua kotak kosong',text:n?'Masih ada kotak yang kosong. Isi keduanya, lalu periksa.':'Ketuk sebuah kartu bentuk, lalu ketuk kotak kosong pada tabel.'};
    ev('CheckEquivalence()');
    st.status={};const msgs=[];let ok=0;
    Object.keys(SLOTS8).forEach(k=>{
      const sl=SLOTS8[k],t=TILES.find(x=>x.id===st.place[k]);
      let good=false;
      if(t.type!==sl.type)msgs.push(`Kolom ${sl.col} meminta bentuk ${sl.type==='d'?'desimal':'pecahan'}.`);
      else if(eq(t.v,sl.target))good=true;
      else msgs.push(MSG8[t.id]||'Nilainya belum setara dengan yang ada di baris itu.');
      st.status[k]=good?'ok':'bad';if(good)ok++;
    });
    if(ok===2){
      S.vars.Conversion_OK=true;ev('UpdateAreaModel()');ev('ShowFeedback(Conversion)');
      const simple=TILES.find(x=>x.id===st.place.x2).id==='h'?' Kamu memilih 17/25, bentuk paling sederhana dari 68/100.':' Bentuk 68/100 juga bisa disederhanakan menjadi 17/25.';
      return{kind:'ok',done:true,title:'Konversi tepat dan konsisten!',text:'7/10 = 0,70 (70 petak dari 100) dan 0,68 = 68/100 (68 petak dari 100). Nilainya tetap sama di tiap bentuk.'+simple};
    }
    ev('ShowFeedback(Conversion)');
    if(ok===1)return{kind:'part',title:'Satu bentuk sudah setara',text:msgs[0]+' Bandingkan dengan model area di barisnya.'};
    return{kind:'bad',title:'Nilainya belum setara',text:msgs[0]+' Bandingkan dengan model area di barisnya, lalu coba lagi.',extra:msgs[1]};
  },
  hint(l){
    const st=this.st;st.assist=true;
    if(l<2)return 'Ingat: 3/4 = 0,75. Lihat baris contoh: berapa petak yang diarsir? Gunakan cara yang sama untuk baris lain. Alat Cek dengan model area sudah dibuka.';
    const t1=st.place.x1&&TILES.find(x=>x.id===st.place.x1);
    if(!t1||!eq(t1.v,.7))return '7/10 berarti 7 dari 10 bagian sama, yaitu 7 kolom dari 10 kolom pada model. Berapa petak dari 100 yang diarsir? Tulis sebagai desimal.';
    return '0,68 berarti 68 perseratus. Tulis sebagai pecahan dengan penyebut 100, atau sederhanakan.';
  }
},
{
  id:'E6-S09',tag:'COMBINE',short:'Gabung',title:'Gabungkan representasi',stageHint:'Susun papan bukti',gate:'combine',
  npc:'Satu representasi kadang belum cukup meyakinkan. Gabungkan beberapa, lalu tulis kesimpulannya.',
  npcDone:'Beberapa representasi yang saling mendukung membuat penjelasanmu sulit dibantah.',
  instruction:'Pasang dua representasi atau lebih untuk menjelaskan mengapa 3/4 lebih besar daripada 0,68, lalu pilih kesimpulan yang paling kuat.',
  points(rec){const base=S.vars.Justification_Quality==='jelas'?20:15;return Math.max(8,base-2*rec.wrong-2*Math.min(rec.hints,2));},
  init(){this.st={picked:new Set(),just:null,locked:false};},
  render(el){
    const st=this.st,dis=st.locked?' disabled':'';
    const cards={
      area:`<div class="evi"><h4>Model area</h4><div class="pair"><figure>${areaSVG(68,'0,68')}<figcaption>0,68 · 68 petak</figcaption></figure><figure>${areaSVG(75,'3/4 = 0,75')}<figcaption>${frac(3,4)} = 0,75 · 75 petak</figcaption></figure></div></div>`,
      garis:`<div class="evi"><h4>Garis bilangan (diperbesar)</h4>${nlineSVG()}</div>`,
      simbol:`<div class="evi"><h4>Simbol</h4><div class="symline"><div>${frac(3,4)} = 0,75</div><div>0,75 &gt; 0,68</div><div>${frac(3,4)} &gt; 0,68</div></div></div>`,
      angka:`<div class="evi warn"><h4>Angka saja</h4><p class="muted">3 · 4 · 68: angka-angka ini dibandingkan satu per satu, padahal 68 berarti 68 perseratus. Kartu ini belum menunjukkan besar nilai.</p></div>`
    };
    const board=REPS9.filter(r=>st.picked.has(r.id)).map(r=>cards[r.id]).join('');
    el.innerHTML=`
    <div class="problem"><p>Gunakan lebih dari satu representasi untuk menjelaskan mengapa ${frac(3,4)} lebih besar daripada 0,68.</p></div>
    <p class="lbl">Papan bukti</p>
    <div class="board">${board||'<p class="muted empty">Belum ada representasi di papan. Pasang minimal dua dari daftar di bawah.</p>'}</div>
    <p class="lbl">Representasi yang tersedia <span class="muted">· ketuk untuk memasang atau melepas</span></p>
    <div class="repbtns">${REPS9.map(r=>`<button type="button" class="repbtn${st.picked.has(r.id)?' on':''}" data-id="${r.id}" data-key="pick:${r.id}" aria-pressed="${st.picked.has(r.id)}"${dis}>${r.t}</button>`).join('')}</div>
    <p class="lbl">Kesimpulanmu</p>
    <div class="opts">${JUST.map(j=>`<label class="opt"><input type="radio" name="just" value="${j.id}"${st.just===j.id?' checked':''}${dis}><span>${esc(j.t)}</span></label>`).join('')}</div>`;
    el.querySelectorAll('.repbtn').forEach(b=>b.addEventListener('click',()=>{
      const id=b.dataset.id;st.picked.has(id)?st.picked.delete(id):st.picked.add(id);ev('OnSelectRepresentation()');redraw();
    }));
    el.querySelectorAll('input[name=just]').forEach(r=>r.addEventListener('change',()=>{st.just=r.value;}));
  },
  check(){
    const st=this.st,valid=REPS9.filter(r=>r.valid&&st.picked.has(r.id)).map(r=>r.id);
    ev('ValidateExplanation()');
    if(!st.picked.size)return{kind:'info',noCount:true,title:'Pasang representasinya dulu',text:'Pilih minimal dua representasi dari daftar di bawah papan.'};
    if(st.picked.has('angka'))return{kind:'part',title:'Kartu "Angka saja" belum membantu',text:'Membandingkan 3, 4, dan 68 secara terpisah tidak menunjukkan besar nilai. Lepaskan kartu itu dan pakai representasi yang memperlihatkan besar atau letak nilai.'};
    if(valid.length<2)return{kind:'part',title:'Baru satu representasi',text:'Satu representasi bisa menunjukkan, tetapi dua yang saling mendukung lebih meyakinkan. Tambahkan satu lagi.'};
    if(!st.just)return{kind:'info',noCount:true,title:'Pilih kesimpulanmu',text:'Pilih kalimat yang paling kuat untuk menjelaskan hasil perbandinganmu.'};
    const j=JUST.find(x=>x.id===st.just);
    S.vars.RepCombination=valid.slice();ev('SaveVar(RepCombination)');ev('ShowFeedback(Justification)');
    if(j.lv===0)return{kind:'bad',title:'Kesimpulan belum tepat',text:'Angka 68 bukan 68 satuan, tetapi 68 perseratus, jadi nilainya kurang dari 1. Lihat lagi representasi di papan: mana yang lebih ke kanan atau lebih banyak petaknya?'};
    S.vars.Justification_Quality=j.lv===2?'jelas':'singkat';
    if(j.lv===2)return{kind:'ok',done:true,title:'Penjelasan yang kuat!',text:'Kamu memakai '+valid.length+' representasi yang saling mendukung dan menyebut apa yang terlihat pada keduanya. Itulah koordinasi representasi.'};
    return{kind:'ok',done:true,title:'Kesimpulanmu benar',text:'Kesimpulan sudah tepat. Untuk memperkuatnya, sebutkan juga apa yang terlihat pada representasi yang kamu pasang, misalnya petak yang lebih banyak atau titik yang lebih ke kanan.'};
  },
  hint(l){
    if(l<2)return 'Coba gunakan dua representasi berbeda dan jelaskan bagaimana keduanya saling mendukung.';
    return 'Model area menunjukkan 75 petak dibanding 68 petak. Garis bilangan menunjukkan 0,75 di kanan 0,68. Dua hal itu mengatakan hal yang sama.';
  }
},
{
  id:'E6-S10',tag:'REFLECT',short:'Refleksi',title:'Refleksi Misi 2',stageHint:'Jawab tiga pertanyaan refleksi',gate:'explain',
  npc:'Kamu sudah melewati labirin. Sekarang ceritakan bagaimana representasi membantumu.',
  npcDone:'Terima kasih sudah merefleksikannya. Prisma koordinasi kini milikmu.',
  instruction:'Jawab pertanyaan refleksi berikut. Tidak ada jawaban yang menghakimi; tuliskan yang benar-benar kamu pikirkan.',
  points(){return S.vars.Reflection?({2:20,1:15,0:10})[S.vars.Reflection.level]:10;},
  init(){this.st={q1:null,q2:null,q3:'',tries:0,locked:false};},
  render(el){
    const st=this.st,dis=st.locked?' disabled':'';
    const opts=(q,list)=>list.map(o=>`<label class="opt"><input type="radio" name="${q}" value="${o.id}"${st[q]===o.id?' checked':''}${dis}><span>${esc(o.t)}</span></label>`).join('');
    el.innerHTML=`
    <fieldset class="qblock"><legend>1. ${Q1.p}</legend><div class="opts">${opts('q1',Q1.o)}</div></fieldset>
    <fieldset class="qblock"><legend>2. ${Q2.p}</legend><div class="opts">${opts('q2',Q2.o)}</div></fieldset>
    <div class="qblock2 qblock"><label class="qlegend" for="q3">3. Bagaimana kamu memastikan bahwa nilai tidak berubah ketika berganti representasi?</label>
      <div class="starters">${['Aku mengecek lewat…','Nilainya tetap karena…','Aku membandingkan dengan…'].map(t=>`<button type="button" data-s="${esc(t)}"${dis}>${esc(t)}</button>`).join('')}</div>
      <textarea id="q3" rows="4" placeholder="Tulis dengan kata-katamu sendiri"${dis}>${esc(st.q3)}</textarea></div>`;
    el.querySelectorAll('input[type=radio]').forEach(r=>r.addEventListener('change',()=>{st[r.name]=r.value;}));
    const ta=el.querySelector('#q3');
    ta.addEventListener('input',()=>{st.q3=ta.value;});
    el.querySelectorAll('.starters button').forEach(b=>b.addEventListener('click',()=>{ta.value=(ta.value?ta.value+' ':'')+b.dataset.s;st.q3=ta.value;ta.focus();}));
  },
  check(){
    const st=this.st;
    if(!st.q1||!st.q2||st.q3.trim().length<10)return{kind:'info',noCount:true,title:'Jawab ketiganya dulu',text:'Pilih satu jawaban untuk pertanyaan 1 dan 2, lalu tulis beberapa kata untuk pertanyaan 3.'};
    ev('OnSubmitReflection(S10)');
    const l1=Q1.o.find(o=>o.id===st.q1).lv,l2=Q2.o.find(o=>o.id===st.q2).lv,l3=q3level(st.q3),sum=l1+l2+l3;
    const level=sum>=5?2:sum>=3?1:0;
    if(level===0&&st.tries===0){
      st.tries=1;
      return{kind:'part',noCount:true,title:'Coba perjelas sedikit',text:'Coba tuliskan dengan kata-katamu sendiri: kapan kamu merasa lebih mudah memahami masalah, dengan gambar, desimal, atau pecahan? Sebut satu contoh dari misi ini. Kamu boleh mengubah jawaban.'};
    }
    S.vars.Reflection={q1:st.q1,q2:st.q2,q3:st.q3.trim(),level};
    ev('SaveReflection(M2)');
    const T=[
      {t:'Refleksi tercatat',x:'Terima kasih sudah mencoba merumuskannya. Di misi berikutnya, coba sebut satu contoh nyata dari representasi yang kamu pakai.'},
      {t:'Refleksi yang baik',x:'Kamu sudah menangkap satu aspek penting. Lain kali, tambahkan bagaimana kamu mengecek bahwa nilainya tetap sama.'},
      {t:'Refleksi lengkap dan bermakna',x:'Kamu menjelaskan kapan perlu berganti representasi, apa manfaat banyak representasi, dan bagaimana mengecek kesetaraannya. Itu inti koordinasi representasi.'}
    ][level];
    return{kind:'ok',done:true,title:T.t,text:T.x};
  },
  hint(l){
    if(l<2)return 'Pikirkan, kapan kamu merasa lebih mudah memahami masalah: dengan gambar, desimal, atau pecahan?';
    return 'Ingat saat membandingkan 3/4, 0,68, dan 7/10. Bentuk mana yang paling membantu, dan bagaimana kamu mengecek bahwa nilainya tidak berubah?';
  }
}
];

/* ---------- mesin ---------- */
function redraw(){
  const a=document.activeElement,key=a&&a.dataset?a.dataset.key:null;
  SCENES[S.i].render($('#stage'));
  if(key){const n=$('[data-key="'+key+'"]');if(n&&!n.disabled)n.focus({preventScroll:true});}
}
function setFeedback(f){
  const el=$('#feedback');
  if(!f){el.hidden=true;el.className='feedback';el.innerHTML='';return;}
  el.hidden=false;el.className='feedback '+f.kind;
  el.innerHTML=`<b>${esc(f.title)}</b><span>${esc(f.text)}</span>${f.extra?`<em>${esc(f.extra)}</em>`:''}`;
}
function renderChrome(){
  $('#score').textContent=S.score;
  const n=S.done.filter(Boolean).length;
  $('#crystal-n').textContent=n+'/5';
  $('#chip-crystal').innerHTML=prismSVG(n,18);
  $('#gate-crystal').className='gate-crystal'+(n>=5?' full':'');
  $('#gate-crystal').innerHTML=prismSVG(n,72)+`<span>${S.gateM2?'Gerbang Misi 2 terbuka':'Coordination Prism: '+n+' dari 5 keping'}</span>`;
  document.querySelectorAll('#gate li').forEach(li=>li.classList.toggle('on',!!S.gate[li.dataset.g]));
  $('#progress').style.width=(n/5*100)+'%';
  $('#rail').innerHTML=SCENES.map((sc,i)=>{
    const cls=S.done[i]?'done':(i===S.i?'now':'wait');
    return `<li class="${cls}"${i===S.i?' aria-current="step"':''}><span class="code">${sc.id}</span><span class="nm">${sc.short}</span></li>`;
  }).join('');
  const bc=$('#btn-check');
  if(S.mode==='result')bc.innerHTML='Ulangi misi <span>↺</span>';
  else if(S.done[S.i])bc.innerHTML=(S.i<4?'Lanjut ke '+SCENES[S.i+1].id:'Lihat hasil misi')+' <span>→</span>';
  else bc.innerHTML='Periksa jawaban <span>→</span>';
  $('#btn-hint').hidden=S.mode==='result'||S.done[S.i];
}
function load(i,scroll){
  S.i=i;S.mode='play';S.vars.E6_M2_Scene=i+6;
  const sc=SCENES[i];sc.init();
  S.rec[i].t0=Date.now();
  $('#scene-tag').textContent=sc.tag;
  $('#stage-hint').textContent=sc.stageHint;
  $('#scene-id').textContent='ADEGAN '+sc.id.replace('E6-','');
  $('#scene-count').textContent=(i+1)+' dari 5';
  $('#npc').textContent=sc.npc;
  $('#title').textContent=sc.title;
  $('#instruction').textContent=sc.instruction;
  $('#panel-note').textContent='Kamu bisa mengubah jawaban sebelum memeriksa. Salah itu bagian dari proses.';
  setFeedback(null);
  renderChrome();
  sc.render($('#stage'));
  if(scroll){const g=$('.grid');if(g&&g.scrollIntoView)g.scrollIntoView({block:'start',behavior:reduced?'auto':'smooth'});}
}
function complete(r){
  const i=S.i,sc=SCENES[i],rec=S.rec[i];
  rec.ms+=Date.now()-rec.t0;
  const pts=sc.points?sc.points(rec):Math.max(8,20-4*rec.wrong-2*Math.min(rec.hints,2));
  rec.pts=pts;S.score+=pts;S.done[i]=true;
  if(sc.gate)S.gate[sc.gate]=true;
  if(i===4){S.gateM2=true;ev('SetGate_M2 = Complete');ev('ShowReward(CoordinationPrism)');}
  sc.st.locked=true;
  setFeedback({kind:'ok',title:r.title,text:r.text,extra:'+'+pts+' poin'});
  $('#npc').textContent=sc.npcDone;
  renderChrome();
  redraw();
}
function onCheck(){
  if(S.mode==='result'){restart();return;}
  const i=S.i,sc=SCENES[i],rec=S.rec[i];
  if(S.done[i]){next();return;}
  const r=sc.check();
  if(r.kind!=='ok'&&!r.noCount)rec.wrong++;
  let extra=r.extra||'';
  if(r.kind!=='ok'&&!r.noCount&&rec.wrong>=2)extra=(extra?extra+' ':'')+'Petunjuk: '+sc.hint(rec.wrong>=3?2:1);
  setFeedback({kind:r.kind==='info'?'hint':r.kind,title:r.title,text:r.text,extra});
  if(r.done){complete(r);return;}
  redraw();
}
function onHint(){
  const i=S.i,sc=SCENES[i],rec=S.rec[i];
  if(S.done[i])return;
  rec.hints++;
  setFeedback({kind:'hint',title:'Petunjuk',text:sc.hint(Math.min(rec.hints,2))});
  redraw();
}
function next(){if(S.i<4)load(S.i+1,true);else showResult();}
function restart(){S=fresh();ev('OnStart(E6_M2_S06)');load(0,true);}

/* ---------- hasil ---------- */
function analytics(){
  const v=S.vars;
  return {
    episode:'E6',mission:'M2',E6_M2_Scene:10,score:S.score,Gate_M2:S.gateM2?'Complete':'Open',
    RepType:v.RepType,RepChoice:v.RepChoice,Conversion_OK:v.Conversion_OK,RepCombination:v.RepCombination,Justification_Quality:v.Justification_Quality,
    scenes:SCENES.map((sc,i)=>({id:sc.id,revisi:S.rec[i].wrong,petunjuk:S.rec[i].hints,poin:S.rec[i].pts,detik:Math.round(S.rec[i].ms/1000)})),
    Reflection:v.Reflection?{level:['umum','singkat','lengkap'][v.Reflection.level],q1:v.Reflection.q1,q2:v.Reflection.q2,q3:v.Reflection.q3}:null,
    events:S.events
  };
}
function showResult(){
  S.mode='result';
  const stars=S.score>=85?3:S.score>=65?2:1;
  const revs=S.rec.reduce((a,r)=>a+r.wrong,0),hints=S.rec.reduce((a,r)=>a+r.hints,0),secs=Math.round(S.rec.reduce((a,r)=>a+r.ms,0)/1000);
  const mm=Math.floor(secs/60),ss=String(secs%60).padStart(2,'0');
  const lvl=S.vars.Reflection?['umum','singkat','lengkap'][S.vars.Reflection.level]:'-';
  const json=JSON.stringify(analytics(),null,2);
  $('#scene-tag').textContent='MISI SELESAI';
  $('#stage-hint').textContent='Coordination Prism didapat';
  $('#scene-id').textContent='MISI 2';
  $('#scene-count').textContent='selesai';
  $('#npc').textContent='Kamu memilih, menerjemahkan, dan menggabungkan representasi dengan konsisten. Itu inti mengoordinasikan representasi.';
  $('#title').textContent='Misi 2 tuntas';
  $('#instruction').textContent='Bintang menunjukkan ketepatan dan kemandirian, bukan kecepatan.';
  setFeedback(null);
  renderChrome();
  $('#stage').innerHTML=`<div class="rv">
    ${prismSVG(5,170)}
    <h3>Coordination Prism didapat</h3>
    <div class="stars" aria-label="${stars} dari 3 bintang">${'★'.repeat(stars)}<span class="off">${'★'.repeat(3-stars)}</span></div>
    <div class="stats">
      <div class="stat"><b>${S.score}</b>skor dari 100</div>
      <div class="stat"><b>${revs}</b>revisi</div>
      <div class="stat"><b>${hints}</b>petunjuk</div>
      <div class="stat"><b>${mm}:${ss}</b>waktu</div>
    </div>
    <div class="tablewrap"><table><thead><tr><th>Adegan</th><th>Revisi</th><th>Petunjuk</th><th>Poin</th><th>Detik</th></tr></thead><tbody>
      ${SCENES.map((sc,i)=>`<tr><td>${sc.id}</td><td>${S.rec[i].wrong}</td><td>${S.rec[i].hints}</td><td>${S.rec[i].pts}</td><td>${Math.round(S.rec[i].ms/1000)}</td></tr>`).join('')}
    </tbody></table></div>
    <p class="muted">Kualitas refleksi: <b>${lvl}</b></p>
    <p><a class="ghost" href="../E6_M3/e6-m3.html">Lanjut ke Misi 3: The Forge of Integrated Strategies →</a></p>
    <button class="ghost" id="btn-copy" type="button">Salin data analitik</button>
    <textarea id="json-out" readonly hidden aria-label="Data analitik">${esc(json)}</textarea>
  </div>`;
  $('#btn-copy').addEventListener('click',async()=>{
    const b=$('#btn-copy'),ta=$('#json-out');
    try{await navigator.clipboard.writeText(json);b.textContent='Tersalin';}
    catch(e){ta.hidden=false;ta.focus();ta.select();b.textContent='Salin manual dari kotak di bawah';}
  });
}

/* ---------- mulai ---------- */
$('#btn-check').addEventListener('click',onCheck);
$('#btn-hint').addEventListener('click',onHint);
$('#btn-restart').addEventListener('click',restart);
S=fresh();load(0,false);
})();
