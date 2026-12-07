(function(){
'use strict';

/* ---------- pembantu ---------- */
const $=(s,r)=>(r||document).querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const frac=(n,d)=>`<span class="fr" role="math" aria-label="${n} per ${d}"><i>${n}</i><i>${d}</i></span>`;
const eq=(a,b)=>Math.abs(a-b)<1e-6;
const reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function parseNum(str){
  if(str==null) return NaN;
  let s=String(str).trim().replace(/\s+/g,' ').replace(',','.');
  if(!s) return NaN;
  let m=s.match(/^(-?\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/);
  if(m){const d=parseFloat(m[2]);return d?parseFloat(m[1])/d:NaN;}
  m=s.match(/^(\d+)\s+(\d+)\s*\/\s*(\d+)$/);
  if(m){const d=+m[3];return d?(+m[1]+(+m[2])/d):NaN;}
  if(/^-?\d+(\.\d+)?$/.test(s)) return parseFloat(s);
  return NaN;
}
function parsePct(str){
  const s=String(str==null?'':str).trim();
  if(s.slice(-1)==='%'){const x=parseNum(s.slice(0,-1));return x/100;}
  return parseNum(s);
}
const inp=(id,val,dis,ph)=>`<input class="num-in" type="text" inputmode="text" autocomplete="off" id="${id}" data-key="in:${id}" value="${esc(val||'')}" placeholder="${esc(ph)}" aria-label="${esc(ph)}"${dis?' disabled':''}>`;
const radios=(name,list,sel,dis)=>list.map(o=>`<label class="opt"><input type="radio" name="${name}" value="${o.id}" data-key="${name}:${o.id}"${sel===o.id?' checked':''}${dis}><span>${esc(o.t)}</span></label>`).join('');
function bindInputs(el,st,evName){
  el.querySelectorAll('.num-in').forEach(i=>{
    i.addEventListener('input',()=>{st.vals[i.id]=i.value;if(evName)ev(evName);});
    i.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();onCheck();}});
  });
}
function bindRadio(el,name,fn){el.querySelectorAll('input[name="'+name+'"]').forEach(r=>r.addEventListener('change',()=>fn(r.value)));}

/* ---------- SVG: model batang dan mahkota ---------- */
/* stage: 0 = hanya struktur, 1 = jus dipakai 3,0 L, 2 = sisa 4,5 L, 3 = hasil tiap wilayah */
function barSVG(stage){
  const x0=20,W=480,Y=40,H=34,u=W*.4,rest=W*.6,pa=rest*3/6,pb=rest*2/6,pc=rest/6;
  const xs=[x0,x0+u,x0+u+pa,x0+u+pa+pb],ws=[u,pa,pb,pc];
  const col=['#f4c04e','#46dcc8','#8fc2ff','#c59bff'];
  const txt=[stage>=1?'3,0 L':'2/5',stage>=3?'2,25 L':'3',stage>=3?'1,5 L':'2',stage>=3?'0,75 L':'1'];
  const lab=['acara bersama','A','B','C'];
  const segs=xs.map((x,i)=>`<rect x="${x.toFixed(1)}" y="${Y}" width="${ws[i].toFixed(1)}" height="${H}" fill="${col[i]}" stroke="#0c1722" stroke-width="2"/><text x="${(x+ws[i]/2).toFixed(1)}" y="${Y+H/2+4}" text-anchor="middle" font-size="12" font-weight="800" fill="#0c1722">${txt[i]}</text><text x="${(x+ws[i]/2).toFixed(1)}" y="${Y-6}" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">${lab[i]}</text>`).join('');
  const sisa=stage>=2?'sisa 4,5 L (3 : 2 : 1)':'sisa 3/5 bagian (3 : 2 : 1)';
  const desc=['Model batang 7,5 liter: 2/5 dipakai bersama, sisanya dibagi 3 : 2 : 1 untuk wilayah A, B, dan C','Jus dipakai bersama 3,0 liter dari 7,5 liter','Jus dipakai 3,0 liter, sisa 4,5 liter dibagi 3 : 2 : 1','Wilayah A 2,25 liter, B 1,5 liter, C 0,75 liter, acara bersama 3,0 liter'][stage];
  return `<svg viewBox="0 0 520 108" class="barm" role="img" aria-label="${desc}"><path d="M${x0} 22H${x0+W}M${x0} 17V27M${x0+W} 17V27" stroke="currentColor" stroke-opacity=".7" stroke-width="1.5"/><text x="${x0+W/2}" y="14" text-anchor="middle" font-size="12" font-weight="800" fill="currentColor">total 7,5 L</text>${segs}<path d="M${(x0+u).toFixed(1)} 84H${x0+W}M${(x0+u).toFixed(1)} 79V89M${x0+W} 79V89" stroke="currentColor" stroke-opacity=".7" stroke-width="1.5"/><text x="${((x0+u+x0+W)/2).toFixed(1)}" y="102" text-anchor="middle" font-size="12" font-weight="800" fill="currentColor">${sisa}</text></svg>`;
}
/* tiga pilihan model pada S17 */
function modelOptSVG(kind){
  const Y=14,H=30,X=10,W=280;
  const R=(x,w,f,s)=>`<rect x="${x.toFixed(1)}" y="${Y}" width="${w.toFixed(1)}" height="${H}" fill="${f}" stroke="${s||'#0c1722'}" stroke-width="2"/>`;
  const T=(x,t,c)=>`<text x="${x.toFixed(1)}" y="${Y+H/2+4}" text-anchor="middle" font-size="12" font-weight="800" fill="${c||'#0c1722'}">${t}</text>`;
  const C=(x,t)=>`<text x="${x.toFixed(1)}" y="64" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">${t}</text>`;
  let b='',d='';
  if(kind==='a'){
    const u=W*.4,r=W*.6,a=r*3/6,bb=r*2/6,c=r/6;
    b=R(X,u,'#f4c04e')+T(X+u/2,'2/5')+R(X+u,a,'#46dcc8')+T(X+u+a/2,'3')+R(X+u+a,bb,'#8fc2ff')+T(X+u+a+bb/2,'2')+R(X+u+a+bb,c,'#c59bff')+T(X+u+a+bb+c/2,'1')+C(X+u/2,'dipakai')+C(X+u+r/2,'sisa dibagi 3 : 2 : 1');
    d='Batang dengan 2/5 dipakai dan sisanya dibagi 3 : 2 : 1';
  }else if(kind==='b'){
    const w=W/3;
    b=R(X,w,'#46dcc8')+T(X+w/2,'A')+R(X+w,w,'#8fc2ff')+T(X+w*1.5,'B')+R(X+2*w,w,'#c59bff')+T(X+w*2.5,'C')+C(X+W/2,'7,5 L dibagi tiga sama besar');
    d='Batang 7,5 liter dibagi tiga sama besar';
  }else{
    const w=W/5;
    for(let i=0;i<5;i++)b+=R(X+i*w,w,i<2?'#f4c04e':'rgba(143,194,255,.15)',i<2?'#0c1722':'#8fc2ff');
    b+=C(X+w,'2/5 dipakai')+C(X+W*.7,'sisa 3/5');
    d='Batang dibagi lima, dua bagian dipakai, sisanya tidak dibagi lagi';
  }
  return `<svg viewBox="0 0 300 74" role="img" aria-label="${d}">${b}</svg>`;
}
const JC=['#ff7a3d','#f4c04e','#52e3a4','#8fc2ff','#c59bff'];
function crownSVG(n,size){
  const tips=[[14,30],[37,52],[60,18],[83,52],[106,30]],xs=[24,42,60,78,96];
  const jew=xs.map((x,i)=>`<circle cx="${x}" cy="72" r="7.5" fill="${i<n?JC[i]:'rgba(244,192,78,.12)'}" stroke="#f4c04e" stroke-width="2"/>`).join('');
  const tp=tips.map(t=>`<circle cx="${t[0]}" cy="${t[1]}" r="5" fill="${n>=5?'#f4c04e':'#12304a'}" stroke="#f4c04e" stroke-width="2"/>`).join('');
  return `<svg viewBox="0 0 120 100" width="${size}" height="${Math.round(size*.83)}" class="crown" role="img" aria-label="Integrated Thinking Crown: ${n} dari 5 permata menyala"><path d="M10 86 L14 30 L37 52 L60 18 L83 52 L106 30 L110 86Z" fill="rgba(244,192,78,${n>=5?.55:.12})" stroke="#f4c04e" stroke-width="3" stroke-linejoin="round"/><rect x="10" y="80" width="100" height="10" rx="3" fill="${n>=5?'#f4c04e':'rgba(244,192,78,.2)'}" stroke="#f4c04e" stroke-width="2"/>${tp}${jew}</svg>`;
}

/* ---------- state ---------- */
let S;
function fresh(){
  return {
    i:0,mode:'play',score:0,t0:Date.now(),
    done:[false,false,false,false,false],
    gate:{connect:false,model:false,strategy:false,validate:false,communicate:false},
    gateM4:false,
    rec:[0,1,2,3,4].map(()=>({wrong:0,hints:0,pts:0,t0:Date.now(),ms:0})),
    vars:{E6_M4_Scene:0,InfoKey:null,ModelQuality:null,StrategyUse:null,StrategyPlan:null,StepComplete:[],ReasonRevisions:0,Validation_OK:false,ValidationChecks:[],PresentationScore:null,PresentationLevel:null,Presentation:null},
    events:[]
  };
}
function ev(n){S.events.push([n,Math.round((Date.now()-S.t0)/1000)]);}

/* ---------- data adegan ---------- */
/* S16 */
const INFO16=[
  {id:'i1',c:'known',t:'Total jus buah: 7,5 liter'},
  {id:'i2',c:'known',t:'Sebanyak 2/5 dari seluruh jus dipakai bersama untuk acara bersama'},
  {id:'i3',c:'known',t:'Sisa jus dibagikan ke 3 wilayah dengan perbandingan 3 : 2 : 1'},
  {id:'i4',c:'asked',t:'Banyak liter jus yang diterima setiap wilayah'},
  {id:'i5',c:'skip',t:'Jus buah itu berwarna jingga'},
  {id:'i6',c:'skip',t:'Kerajaan Pengetahuan memiliki banyak menara'}
];
const CLS=[{id:'known',t:'Diketahui'},{id:'asked',t:'Ditanyakan'},{id:'skip',t:'Tidak perlu'}];
const CONC16=[
  {id:'k1',ok:1,t:'Perkalian pecahan (2/5 dari 7,5)'},
  {id:'k2',ok:1,t:'Pengurangan (sisa jus)'},
  {id:'k3',ok:1,t:'Perbandingan atau rasio (3 : 2 : 1)'},
  {id:'k4',ok:1,t:'Penjumlahan (total bagian 3 + 2 + 1)'},
  {id:'k5',t:'Luas persegi panjang'},
  {id:'k6',t:'Akar kuadrat'}
];
/* S17 */
const TANYA17=[
  {id:'q1',t:'Banyak liter jus yang diterima setiap wilayah (A, B, dan C)'},
  {id:'q2',t:'Banyak liter jus yang dipakai untuk acara bersama'},
  {id:'q3',t:'Banyak liter jus seluruhnya'}
];
const MODELS=[
  {id:'b',t:'Satu batang 7,5 L dibagi tiga sama besar'},
  {id:'a',t:'Batang 7,5 L: 2/5 dipakai, sisanya dibagi 3 : 2 : 1'},
  {id:'c',t:'Batang dibagi lima: 2 bagian dipakai, sisanya dibiarkan utuh'}
];
const OPT17=[
  {id:'o3',t:'Bagi sisa jus sesuai rasio 3 : 2 : 1'},
  {id:'o4',t:'Bagi 7,5 L menjadi 3 bagian sama besar'},
  {id:'o1',t:'Hitung jus yang dipakai bersama: 2/5 × 7,5'},
  {id:'o2',t:'Hitung sisa jus: 7,5 − jus yang dipakai'}
];
/* S18 */
const STEPS18=[
  {title:'Jus yang dipakai bersama',
    exprs:(v,d)=>[`${frac(2,5)} × 7,5 = ${inp('s0-a',v['s0-a'],d,'hasil')} <span class="unit">liter</span>`],
    fields:['s0-a'],
    hint:'Dua perlima dari 7,5: bagi 7,5 menjadi 5 bagian sama besar, lalu ambil 2 bagian.',
    pass:'Benar: 2/5 × 7,5 = 3,0 L dipakai untuk acara bersama.',
    test(v){
      const x=parseNum(v['s0-a']);if(isNaN(x))return{fmt:1};if(eq(x,3))return{ok:1};
      if(eq(x,4.5))return{msg:'4,5 L adalah sisa jus (3/5 bagian). Di langkah ini yang dicari bagian yang dipakai bersama, yaitu 2/5 dari 7,5.'};
      if(eq(x,18.75))return{msg:'"2/5 dari 7,5" berarti dikali, bukan dibagi. Hasil pembagian ini bahkan lebih besar dari seluruh jus.'};
      if(x>7.5)return{msg:'Jus yang dipakai tidak mungkin lebih banyak dari seluruh jus (7,5 L).'};
      return{msg:'Coba periksa kembali: dua perlima dari 7,5. Bagi 7,5 menjadi 5 bagian sama besar, lalu ambil 2 bagian.'};
    },
    reason:{q:'Mengapa langkah ini memakai perkalian?',opts:[
      {id:'r1',lv:1,t:'Karena soalnya memakai pecahan.',fb:'Alasan ini belum menjelaskan hubungannya. Mengapa pecahan 2/5 membuat kita mengalikan?'},
      {id:'r2',lv:2,t:'"2/5 dari seluruh jus" berarti mengambil 2/5 bagian dari 7,5 L, jadi 7,5 dikali 2/5.'},
      {id:'r3',lv:0,t:'Karena jus harus dibagi sama rata.',fb:'Soal tidak meminta pembagian sama rata. Bagian yang dipakai adalah 2/5 dari seluruh jus.'}]}},
  {title:'Sisa jus',
    exprs:(v,d)=>[`7,5 − 3,0 = ${inp('s1-a',v['s1-a'],d,'hasil')} <span class="unit">liter</span>`],
    fields:['s1-a'],
    hint:'Sisa adalah jus semula dikurangi jus yang sudah dipakai: 7,5 − 3,0.',
    pass:'Benar: sisa jus 4,5 L. Inilah yang akan dibagikan ke tiga wilayah.',
    test(v){
      const x=parseNum(v['s1-a']);if(isNaN(x))return{fmt:1};if(eq(x,4.5))return{ok:1};
      if(eq(x,10.5))return{msg:'Itu hasil menjumlahkan. Sisa berarti jus semula dikurangi yang sudah dipakai.'};
      if(eq(x,3))return{msg:'3,0 L adalah jus yang dipakai bersama. Sisa = 7,5 − 3,0.'};
      return{msg:'Coba periksa kembali: sisa = 7,5 − 3,0.'};
    },
    reason:{q:'Mengapa jus yang dipakai dikurangkan dari total?',opts:[
      {id:'r1',lv:2,t:'Sisa adalah jus semula dikurangi bagian yang sudah dipakai, dan sisa inilah yang dibagikan ke wilayah.'},
      {id:'r2',lv:0,t:'Supaya jumlahnya bertambah menjadi 7,5.',fb:'Mengurangkan justru mencari bagian yang tersisa, bukan menambah.'},
      {id:'r3',lv:1,t:'Karena hasilnya harus lebih kecil.',fb:'Benar hasilnya lebih kecil, tetapi itu akibatnya, bukan alasannya. Apa yang sebenarnya kamu cari?'}]}},
  {title:'Bagi sisa jus sesuai rasio 3 : 2 : 1',
    exprs:(v,d)=>[
      `Total bagian = 3 + 2 + 1 = ${inp('s2-n',v['s2-n'],d,'total bagian')}`,
      `Wilayah A (3 bagian) = ${inp('s2-a',v['s2-a'],d,'jus A')} <span class="unit">liter</span>`,
      `Wilayah B (2 bagian) = ${inp('s2-b',v['s2-b'],d,'jus B')} <span class="unit">liter</span>`,
      `Wilayah C (1 bagian) = ${inp('s2-c',v['s2-c'],d,'jus C')} <span class="unit">liter</span>`],
    fields:['s2-n','s2-a','s2-b','s2-c'],
    hint:'Rasio 3 : 2 : 1 membagi sisa 4,5 L menjadi 6 bagian sama besar. Wilayah A memegang 3/6 bagian, B memegang 2/6, dan C memegang 1/6.',
    pass:'Benar: 6 bagian, jadi A = 3/6 × 4,5 = 2,25 L, B = 2/6 × 4,5 = 1,5 L, dan C = 1/6 × 4,5 = 0,75 L.',
    test(v){
      const n=parseNum(v['s2-n']),a=parseNum(v['s2-a']),b=parseNum(v['s2-b']),c=parseNum(v['s2-c']);
      if([n,a,b,c].some(isNaN))return{fmt:1};
      if(!eq(n,6)){
        if(eq(n,5))return{msg:'3 + 2 = 5, tetapi masih ada 1 bagian milik wilayah C. Total bagian = 3 + 2 + 1.'};
        if(eq(n,3))return{msg:'3 adalah banyaknya wilayah. Yang dijumlahkan adalah bagian pada rasio: 3 + 2 + 1.'};
        return{msg:'Jumlahkan semua bagian pada rasio 3 : 2 : 1.'};
      }
      if(!eq(a,2.25)){
        if(eq(a,1.5))return{msg:'Itu hasil membagi 4,5 sama rata untuk 3 wilayah. Rasio 3 : 2 : 1 membuat bagiannya berbeda: wilayah A mendapat 3 dari 6 bagian.'};
        if(eq(a,3.75))return{msg:'Kamu memakai total 7,5 L. Yang dibagi menurut rasio adalah sisa jus, 4,5 L.'};
        return{msg:'Wilayah A mendapat 3 dari 6 bagian: 3/6 × 4,5. Hitung dengan teliti.'};
      }
      if(!eq(b,1.5))return{msg:'Wilayah B mendapat 2 dari 6 bagian: 2/6 × 4,5.'};
      if(!eq(c,.75))return{msg:'Wilayah C mendapat 1 dari 6 bagian: 1/6 × 4,5.'};
      return{ok:1};
    },
    reason:{q:'Mengapa sisa jus dibagi menjadi 6 bagian?',opts:[
      {id:'r1',lv:0,t:'Karena 4,5 dibagi 3 untuk tiga wilayah.',fb:'Rasio 3 : 2 : 1 berarti bagiannya tidak sama. Pikirkan berapa bagian seluruhnya pada rasio itu.'},
      {id:'r2',lv:1,t:'Karena ketiga wilayah harus mendapat jus.',fb:'Itu benar tetapi belum menjelaskan angka 6. Dari mana angka 6 muncul?'},
      {id:'r3',lv:2,t:'Rasio 3 : 2 : 1 berarti 3 + 2 + 1 = 6 bagian sama besar; A mendapat 3 bagian, B 2 bagian, dan C 1 bagian.'}]}}
];
/* S19 */
const V1OPTS=[
  {id:'sisa',t:'Sisa jus (4,5 L)'},
  {id:'total',t:'Total jus (7,5 L)'},
  {id:'pakai',t:'Jus yang dipakai bersama (3,0 L)'}
];
const V2OPTS=[
  {id:'x1',t:'Kurangi ketiganya dengan 0,75, sehingga hasilnya 1,5 : 0,75 : 0.'},
  {id:'ok',t:'Bagi ketiganya dengan 0,75: 2,25 : 1,5 : 0,75 menjadi 3 : 2 : 1, sama dengan rasio pada soal.'},
  {id:'x2',t:'Jumlahkan ketiganya (4,5), jadi rasionya 4,5.'}
];
const V3=[
  {id:'t1',t:'Semua nilai positif.'},
  {id:'t3',t:'Wilayah C menerima paling banyak karena bagiannya 1.'},
  {id:'t2',t:'Jus dipakai (3,0 L) ditambah jus ketiga wilayah (4,5 L) sama dengan 7,5 L, tidak melebihi jus semula.'},
  {id:'t4',t:'Wilayah A menerima lebih banyak daripada jus untuk acara bersama (3,0 L).'}
];
const V4OPTS=[
  {id:'tidak',t:'Tidak. Aku harus menyusun strategi yang benar-benar baru.'},
  {id:'ya',t:'Ya. Langkahnya sama, hanya angka totalnya yang berubah.'}
];
/* S20 */
const SEC20=[
  {id:'tafsir',t:'Interpretasi masalah',opts:[
    {lv:1,t:'Jus 7,5 L dibagikan ke beberapa wilayah.'},
    {lv:2,t:'Tiga wilayah akan dibagi jus 7,5 L. Sebagian (2/5) dipakai bersama, sisanya dibagi dengan rasio 3 : 2 : 1. Yang dicari adalah jus tiap wilayah.'},
    {lv:0,t:'Soal ini tentang menghitung banyaknya wilayah.'}]},
  {id:'info',t:'Informasi penting',opts:[
    {lv:0,t:'Jus berwarna jingga dan ada tiga wilayah.'},
    {lv:2,t:'Total jus 7,5 L; bagian yang dipakai bersama 2/5; rasio tiga wilayah 3 : 2 : 1.'},
    {lv:1,t:'Total jus 7,5 L dan rasio 3 : 2 : 1.'}]},
  {id:'model',t:'Model / representasi',opts:[
    {lv:2,t:'Model batang 7,5 L dibagi menjadi 2/5 (dipakai bersama) dan 3/5 (sisa), lalu sisa dibagi 6 bagian: 3 untuk A, 2 untuk B, 1 untuk C.'},
    {lv:0,t:'Aku tidak memakai gambar atau model.'},
    {lv:1,t:'Aku menggambar batang jus yang dibagi tiga.'}]},
  {id:'strategi',t:'Strategi',opts:[
    {lv:1,t:'Hitung jus yang dipakai, lalu bagi.'},
    {lv:0,t:'Bagi 7,5 L menjadi tiga bagian sama besar.'},
    {lv:2,t:'Hitung jus yang dipakai, kurangkan dari total untuk mendapat sisa, lalu bagi sisa menurut rasio 3 : 2 : 1.'}]},
  {id:'hitung',t:'Perhitungan',opts:[
    {lv:0,t:'A = 2,25 L, B = 1,5 L, C = 0,75 L.'},
    {lv:1,t:'Sisa jus 4,5 L, lalu dibagi menurut rasio sehingga A = 2,25 L, B = 1,5 L, C = 0,75 L.'},
    {lv:2,t:'2/5 × 7,5 = 3,0 L; 7,5 − 3,0 = 4,5 L; total bagian 6, jadi A = 3/6 × 4,5 = 2,25 L, B = 2/6 × 4,5 = 1,5 L, C = 1/6 × 4,5 = 0,75 L.'}]},
  {id:'validasi',t:'Alasan dan validasi',opts:[
    {lv:2,t:'2,25 + 1,5 + 0,75 = 4,5 L sama dengan sisa; rasionya tetap 3 : 2 : 1; semua nilai positif dan total tidak melebihi 7,5 L. Strategi ini juga berlaku untuk total 9 L.'},
    {lv:0,t:'Hasilnya pasti benar karena aku sudah menghitung dengan teliti.'},
    {lv:1,t:'Jumlah ketiga wilayah sama dengan sisa jus.'}]}
];
function concl20(t){
  const s=String(t).replace(/(\d),(\d)/g,'$1.$2');
  const nums=(s.match(/\d+(?:\.\d+)?(?:\s*\/\s*\d+)?/g)||[]).map(x=>parseNum(x));
  const found=[2.25,1.5,.75].filter(v=>nums.some(n=>!isNaN(n)&&eq(n,v))).length;
  if(found===3&&String(t).trim().length>=30)return 2;
  if(found>=1)return 1;
  return 0;
}
const prow=(st,key,icon,title,body)=>{
  const s=st.status[key]||'',mk=s==='ok'?'✓ tepat':s==='bad'?'✕ perlu ditinjau':s==='part'?'≈ hampir':'';
  return `<div class="prow ${s}"><div class="prow-h"><img src="assets/${icon}.svg" width="22" height="22" alt=""><span>${title}</span><span class="mark">${mk}</span></div>${body}</div>`;
};

/* ---------- adegan ---------- */
const SCENES=[
/* ===== S16 ===== */
{
  id:'E6-S16',tag:'CHALLENGE',short:'Tantangan',title:'Hadapi tantangan terpadu',stageHint:'Kenali informasi dan konsepnya',gate:['connect'],
  npc:'Selamat datang di Citadel of Integrated Thinking! Di sini semua yang sudah kamu pelajari bekerja bersama. Baca tantangannya dengan teliti.',
  npcDone:'Semua kepingan sudah terhubung. Dari sini kita bisa menyusun jalan keluar.',
  instruction:'Kelompokkan tiap kartu: diketahui, ditanyakan, atau tidak perlu. Lalu pilih konsep matematika yang akan kamu butuhkan.',
  init(){this.st={cls:{},konsep:[],status1:{},status2:'',support:false,locked:false};ev('OnStart(E6_M4_S16)');ev('ShowProblemInfo()');},
  render(el){
    const st=this.st,dis=st.locked?' disabled':'';
    const cards=INFO16.map(c=>{
      const s=st.status1[c.id]||'';
      return `<div class="c16${s==='ok'?' good':s==='bad'?' bad':''}"><span class="t">${esc(c.t)}</span><div class="clsrow" role="group" aria-label="${esc(c.t)}">${CLS.map(k=>`<button type="button" class="clsbtn${st.cls[c.id]===k.id?' on':''}" data-id="${c.id}" data-c="${k.id}" data-key="cls:${c.id}:${k.id}" aria-pressed="${st.cls[c.id]===k.id}"${dis}>${k.t}</button>`).join('')}</div></div>`;
    }).join('');
    const mk2=st.status2==='ok'?'<span class="fmark ok">✓ tepat</span>':st.status2==='bad'?'<span class="fmark bad">✕ perlu ditinjau</span>':'';
    el.innerHTML=`
    <div class="prob"><img src="assets/icon-jus.svg" alt="">
      <div><p>Tiga wilayah di Kerajaan Pengetahuan akan dibagikan 7,5 liter jus buah. Sebanyak ${frac(2,5)} dari seluruh jus dipakai bersama untuk acara bersama. Sisa jus dibagikan ke 3 wilayah dengan perbandingan 3 : 2 : 1. Berapa liter jus yang diterima setiap wilayah?</p>
      ${st.support?`<div class="supp"><b>Informasi Pendukung</b><ul><li>Total jus = 7,5 L</li><li>Dipakai bersama = 2/5</li><li>Rasio wilayah = 3 : 2 : 1</li></ul></div>`:''}</div>
    </div>
    <p class="lbl">Kartu informasi <span class="muted">· kelompokkan satu per satu</span></p>
    <div class="cards16">${cards}</div>
    <fieldset class="qblock" style="margin-top:14px"><legend>Konsep yang kamu butuhkan${mk2}</legend><div class="opts">${CONC16.map(c=>`<label class="opt"><input type="checkbox" name="k16" value="${c.id}" data-key="k16:${c.id}"${st.konsep.includes(c.id)?' checked':''}${dis}><span>${esc(c.t)}</span></label>`).join('')}</div></fieldset>`;
    el.querySelectorAll('.clsbtn').forEach(b=>b.addEventListener('click',()=>{
      if(st.locked)return;st.cls[b.dataset.id]=b.dataset.c;delete st.status1[b.dataset.id];ev('SetVar(InfoKey,Selected)');redraw();
    }));
    el.querySelectorAll('input[name=k16]').forEach(r=>r.addEventListener('change',()=>{
      const s=new Set(st.konsep);r.checked?s.add(r.value):s.delete(r.value);st.konsep=Array.from(s);st.status2='';redraw();
    }));
  },
  check(){
    const st=this.st;
    if(INFO16.some(c=>!st.cls[c.id]))return{kind:'info',noCount:true,title:'Kelompokkan semua kartu',text:'Setiap kartu perlu dikelompokkan: diketahui, ditanyakan, atau tidak perlu.'};
    if(!st.konsep.length)return{kind:'info',noCount:true,title:'Pilih konsepnya',text:'Pilih konsep yang menurutmu dibutuhkan untuk menyelesaikan masalah ini.'};
    st.status1={};let ok1=0;
    INFO16.forEach(c=>{const g=st.cls[c.id]===c.c;st.status1[c.id]=g?'ok':'bad';if(g)ok1++;});
    const need=CONC16.filter(c=>c.ok).map(c=>c.id),cs=new Set(st.konsep);
    const missing=need.filter(id=>!cs.has(id)).length,extra=st.konsep.filter(id=>!need.includes(id)).length;
    st.status2=(!missing&&!extra)?'ok':'bad';
    S.vars.InfoKey=Object.assign({},st.cls);
    if(ok1===6&&st.status2==='ok'){
      ev('SetVar(InfoKey,Selected)');
      return{kind:'ok',done:true,title:'Semua terhubung!',text:'Total jus, bagian 2/5, dan rasio 3 : 2 : 1 saling berkaitan, dan yang ditanyakan adalah jus tiap wilayah. Perkalian, pengurangan, rasio, dan penjumlahan bagian akan bekerja bersama.'};
    }
    const p=[];
    if(ok1<6){
      if(st.status1.i4==='bad')p.push('Yang ditanyakan di akhir soal belum diketahui hasilnya. Cari kartu yang berupa pertanyaan.');
      else if(INFO16.some(c=>c.c==='skip'&&st.status1[c.id]==='bad'))p.push('Ada kartu yang tidak memengaruhi hitungan, seperti warna jus dan banyak menara.');
      else p.push('Tinjau kartu yang bertanda merah: apakah itu sudah diketahui, ditanyakan, atau tidak perlu?');
    }
    if(st.status2==='bad')p.push(missing?'Masih ada konsep yang dibutuhkan dan belum kamu pilih.':'Ada konsep yang tidak dibutuhkan dalam masalah ini.');
    return{kind:ok1>=4?'part':'bad',title:`${ok1} dari 6 kartu tepat${st.status2==='ok'?', konsep tepat':', konsep perlu ditinjau'}`,text:p.join(' ')};
  },
  hint(l){
    this.st.support=true;
    if(l<2)return 'Informasi mana yang saling berhubungan? Konsep apa saja yang mungkin diperlukan? Panel Informasi Pendukung sudah dibuka di atas.';
    return 'Yang sudah ada angkanya adalah diketahui; kalimat tanya adalah ditanyakan; warna dan menara tidak memengaruhi hitungan. "2/5 dari total" memakai perkalian, "sisa" memakai pengurangan, "3 : 2 : 1" memakai rasio dan penjumlahan bagian.';
  }
},
/* ===== S17 ===== */
{
  id:'E6-S17',tag:'STRUCTURE',short:'Susun',title:'Susun dan modelkan masalah',stageHint:'Isi Diketahui, Ditanya, Model, Strategi',gate:['model'],
  npc:'Sebelum menghitung, susun dulu masalahnya: apa yang diketahui, apa yang ditanya, bagaimana modelnya, dan strategi apa yang dipakai.',
  npcDone:'Masalah sudah tertata rapi. Model dan strategimu akan menjadi peta untuk perhitungan.',
  instruction:'Lengkapi keempat bagian: Diketahui, Ditanya, Model, dan Strategi. Pakai ketuk atau pilih.',
  init(){this.st={vals:{},tanya:null,model:null,order:[null,null,null],status:{},tries:{model:0,strategi:0},locked:false};},
  render(el){
    const st=this.st,v=st.vals,dis=st.locked?' disabled':'',dd=st.locked;
    const kenal=`<div class="fillrow">
      <label>Total jus = ${inp('k-total',v['k-total'],dd,'total jus')} <span class="unit">liter</span></label>
      <label>Bagian yang dipakai bersama = ${inp('k-pakai',v['k-pakai'],dd,'bagian dipakai')}</label>
      <label>Rasio tiga wilayah = ${inp('k-r1',v['k-r1'],dd,'A')} : ${inp('k-r2',v['k-r2'],dd,'B')} : ${inp('k-r3',v['k-r3'],dd,'C')}</label></div>
      <p class="tiny muted" style="margin-top:6px">Bagian boleh ditulis sebagai pecahan (misalnya 1/2) atau desimal.</p>`;
    const tanya=`<div class="opts">${radios('tanya17',TANYA17,st.tanya,dis)}</div>`;
    const model=`<div class="mopts">${MODELS.map(m=>`<label class="mopt"><input type="radio" name="model17" value="${m.id}" data-key="model17:${m.id}"${st.model===m.id?' checked':''}${dis}><span class="mimg">${modelOptSVG(m.id)}</span><span class="mcap">${esc(m.t)}</span></label>`).join('')}</div>`;
    const sels=[0,1,2].map(i=>`<label><span class="num">${i+1}</span><select class="sel" id="sel17-${i}" data-i="${i}" data-key="sel17:${i}" aria-label="Langkah ${i+1}"${dis}><option value="">— pilih langkah —</option>${OPT17.map(o=>`<option value="${o.id}"${st.order[i]===o.id?' selected':''}>${esc(o.t)}</option>`).join('')}</select></label>`).join('');
    el.innerHTML=`<p class="lbl" style="margin-top:0">Papan penyusunan masalah</p><div class="plan">
      ${prow(st,'kenal','icon-info','Diketahui',kenal)}
      ${prow(st,'tanya','icon-info','Ditanya',tanya)}
      ${prow(st,'model','icon-model','Model',model)}
      ${prow(st,'strategi','icon-strategy','Strategi: urutan langkah',`<div class="stepsel">${sels}</div>`)}
    </div>${st.locked?`<div class="rib-live" style="margin-top:12px"><p class="lbl" style="margin-top:0">Modelmu</p>${barSVG(0)}</div>`:''}`;
    bindInputs(el,st,'OnInputPlan(S17)');
    bindRadio(el,'tanya17',val=>{st.tanya=val;delete st.status.tanya;ev('OnInputPlan(S17)');redraw();});
    bindRadio(el,'model17',val=>{st.model=val;delete st.status.model;ev('OnInputPlan(S17)');redraw();});
    el.querySelectorAll('select.sel').forEach(s=>s.addEventListener('change',()=>{st.order[+s.dataset.i]=s.value||null;delete st.status.strategi;ev('OnInputPlan(S17)');redraw();}));
  },
  check(){
    const st=this.st,v=st.vals,has=k=>String(v[k]||'').trim()!=='';
    const miss=[];
    if(!['k-total','k-pakai','k-r1','k-r2','k-r3'].every(has))miss.push('Diketahui');
    if(!st.tanya)miss.push('Ditanya');if(!st.model)miss.push('Model');if(st.order.some(x=>!x))miss.push('Strategi');
    if(miss.length)return{kind:'info',noCount:true,title:'Lengkapi semua bagian dulu',text:'Bagian yang masih kosong: '+miss.join(', ')+'.'};
    ev('CheckModelValid()');
    const s={},msg={};
    const tot=parseNum(v['k-total']),pk=parsePct(v['k-pakai']),r=[parseNum(v['k-r1']),parseNum(v['k-r2']),parseNum(v['k-r3'])];
    const rOk=eq(r[0],3)&&eq(r[1],2)&&eq(r[2],1);
    s.kenal=(eq(tot,7.5)&&eq(pk,.4)&&rOk)?'ok':'bad';
    msg.kenal=!eq(tot,7.5)?'Total jus adalah 7,5 liter, bukan jus yang dipakai atau sisanya.':eq(pk,.6)?'3/5 adalah bagian sisa. Yang dipakai bersama adalah 2/5 dari seluruh jus (boleh ditulis 0,4).':!eq(pk,.4)?'Bagian yang dipakai bersama adalah 2/5 dari seluruh jus (boleh ditulis 0,4).':'Tulis rasio ketiga wilayah berurutan: A : B : C = 3 : 2 : 1.';
    s.tanya=st.tanya==='q1'?'ok':'bad';
    msg.tanya=st.tanya==='q2'?'Jus untuk acara bersama hanya langkah di tengah jalan. Yang ditanyakan di akhir adalah jus tiap wilayah.':'Total jus sudah diketahui. Yang ditanyakan adalah jus tiap wilayah.';
    s.model=st.model==='a'?'ok':st.model==='c'?'part':'bad';
    msg.model=st.model==='c'?'Modelmu sudah menunjukkan 2/5 dan sisanya, tetapi belum menunjukkan pembagian 3 : 2 : 1 untuk tiga wilayah.':'Membagi 7,5 L menjadi tiga sama besar mengabaikan 2/5 yang dipakai bersama dan perbandingan 3 : 2 : 1.';
    const ord=st.order,exp=['o1','o2','o3'],set=new Set(ord);
    if(ord.every((x,i)=>x===exp[i]))s.strategi='ok';
    else{s.strategi='bad';msg.strategi=ord.includes('o4')?'Membagi 7,5 L sama besar tidak sesuai dengan soal: 2/5 dipakai dulu, dan sisanya dibagi dengan rasio 3 : 2 : 1.':set.size<3?'Satu langkah tidak boleh dipakai dua kali. Pilih tiga langkah yang berbeda.':'Perhatikan urutannya: hasil satu langkah menjadi bahan langkah berikutnya. Apa yang harus diketahui lebih dulu?';}
    if(s.model!=='ok')st.tries.model++;
    if(s.strategi!=='ok')st.tries.strategi++;
    st.status=s;
    const keys=['kenal','tanya','model','strategi'],okN=keys.filter(k=>s[k]==='ok').length;
    S.vars.StrategyPlan={diketahui:{total:tot,dipakai:pk,rasio:r},ditanya:st.tanya,model:st.model,strategi:ord.slice()};
    if(okN===4){
      S.vars.ModelQuality=st.tries.model===0?'tepat':'tepat setelah revisi';
      S.vars.StrategyUse=st.tries.strategi===0?'lengkap':'lengkap setelah revisi';
      ev('SaveVar(StrategyPlan)');
      return{kind:'ok',done:true,title:'Model dan strategi tepat dan lengkap!',text:'Kamu tahu apa yang diketahui dan ditanya, punya model yang menunjukkan hubungan antarbagian, dan urutan langkah yang jelas: pakai, sisa, lalu bagi.'};
    }
    const first=keys.find(k=>s[k]!=='ok');
    return{kind:okN>=3?'part':'bad',title:`${okN} dari 4 bagian sudah tepat`,text:msg[first]};
  },
  hint(l){
    if(l<2)return 'Coba gambarkan terlebih dahulu hubungan antarbagian. Strategi apa yang paling sesuai?';
    return 'Bayangkan 7,5 L sebagai satu batang: potong 2/5 untuk acara bersama, lalu bagi sisanya menurut rasio 3 : 2 : 1. Urutan hitungnya: jus dipakai, sisa, lalu bagi.';
  }
},
/* ===== S18 ===== */
{
  id:'E6-S18',tag:'REASON',short:'Hitung',title:'Bernalar lewat model',stageHint:'Hitung dan jelaskan tiap langkah',gate:['strategy'],
  npc:'Saatnya menghitung sepanjang model yang sudah kamu susun. Setiap langkah perlu dihitung dan dijelaskan alasannya.',
  npcDone:'Setiap langkah punya hasil dan punya alasan. Itulah bernalar lewat model.',
  instruction:'Hitung tahap demi tahap. Setelah hitungan benar, pilih alasan yang menjelaskan mengapa langkah itu benar.',
  init(){this.st={k:0,phase:'calc',vals:{},reason:null,weak:0,locked:false,focusNext:true};ev('OnCalculateStep(S18)');},
  render(el){
    const st=this.st;
    const stage=st.locked?3:Math.min(3,st.k+(st.phase==='reason'?1:0));
    const known=[];
    if(stage>=1)known.push('Dipakai bersama = 3,0 L');if(stage>=2)known.push('Sisa jus = 4,5 L');if(stage>=3)known.push('A = 2,25 L · B = 1,5 L · C = 0,75 L');
    const steps=STEPS18.map((s,k)=>{
      const state=st.locked||k<st.k?'done':(k===st.k?'now':'wait');
      const calcDis=state!=='now'||st.phase==='reason';
      const ex=s.exprs(st.vals,calcDis).map(x=>`<div class="expr">${x}</div>`).join('');
      const mon=(k===st.k&&st.phase==='reason'&&!st.locked)?`<div class="monitor"><h4>Tuliskan alasanmu</h4><p>${esc(s.reason.q)}</p><div class="opts" style="margin-top:8px">${s.reason.opts.map(o=>`<label class="opt"><input type="radio" name="rsn" value="${o.id}" data-key="rsn:${o.id}"${st.reason===o.id?' checked':''}><span>${esc(o.t)}</span></label>`).join('')}</div></div>`:'';
      return `<div class="step ${state}"><div class="step-h"><span class="num">${k+1}</span><b>${s.title}</b><span class="badge">${state==='done'?'Benar dan beralasan ✓':state==='now'?(st.phase==='reason'?'Alasan':'Sekarang'):'Terkunci'}</span></div>${ex}${mon}</div>`;
    }).join('');
    el.innerHTML=`<div class="rib-live"><p class="lbl" style="margin-top:0">Model yang sedang kamu kerjakan</p>${barSVG(stage)}
      <p class="tiny muted" style="margin-top:6px">${known.length?'Sudah diketahui: '+known.join(' · '):'Belum ada hasil. Selesaikan tahap 1.'}</p></div>
      <p class="lbl">Langkah penyelesaian <span class="muted">· ${STEPS18.length} tahap</span></p><div class="steps4">${steps}</div>`;
    bindInputs(el,st,'OnCalculateStep(S18)');
    bindRadio(el,'rsn',val=>{st.reason=val;});
    if(st.focusNext&&!st.locked&&st.phase==='calc'){st.focusNext=false;const n=el.querySelector('.num-in:not([disabled])');if(n)n.focus({preventScroll:true});}
  },
  check(){
    const st=this.st,s=STEPS18[st.k],last=st.k===STEPS18.length-1;
    if(st.phase==='calc'){
      if(s.fields.some(f=>!String(st.vals[f]||'').trim()))return{kind:'info',noCount:true,title:'Isi jawabanmu dulu',text:'Ketik hasilnya pada kotak yang menyala, lalu periksa.'};
      ev('CheckStepCorrect()');
      const r=s.test(st.vals);
      if(r.fmt)return{kind:'bad',noCount:true,title:'Bentuknya belum sesuai',text:'Tulis jawaban sebagai bilangan, misalnya 2,5 atau 5/2.'};
      if(!r.ok)return{kind:'bad',title:`Tahap ${st.k+1} belum tepat`,text:r.msg};
      st.phase='reason';st.reason=null;
      return{kind:'ok',title:`Tahap ${st.k+1} benar`,text:s.pass+' Sekarang pilih alasan yang menjelaskan langkah ini.'};
    }
    if(!st.reason)return{kind:'info',noCount:true,title:'Pilih alasanmu',text:'Pilih satu alasan yang menjelaskan mengapa langkah ini benar, lalu periksa.'};
    const o=s.reason.opts.find(x=>x.id===st.reason);
    if(o.lv<2){st.weak++;S.vars.ReasonRevisions=st.weak;return{kind:o.lv===1?'part':'bad',title:o.lv===1?'Alasannya belum cukup jelas':'Alasannya belum sesuai',text:o.fb};}
    S.vars.StepComplete[st.k]=true;ev('SetVar(StepComplete)');
    if(last)return{kind:'ok',done:true,title:'Tiga wilayah, tiga hasil, semuanya beralasan!',text:'A menerima 2,25 L, B menerima 1,5 L, dan C menerima 0,75 L. Setiap langkah kamu hitung dan jelaskan alasannya.'};
    st.k++;st.phase='calc';st.reason=null;st.focusNext=true;
    return{kind:'ok',title:'Alasanmu tepat',text:`Lanjut ke tahap ${st.k+1}.`};
  },
  hint(l){
    const st=this.st;
    if(l<2)return 'Periksa kembali setiap operasi dan tuliskan alasan mengapa langkah tersebut benar.';
    return st.phase==='reason'?'Pilih alasan yang menyebut apa yang dicari dan mengapa operasinya cocok, bukan sekadar hasilnya.':STEPS18[st.k].hint;
  }
},
/* ===== S19 ===== */
{
  id:'E6-S19',tag:'VALIDATE',short:'Uji',title:'Validasi dan uji hasilmu',stageHint:'Empat cara menguji hasil',gate:['validate'],
  npc:'Apakah hasilmu masuk akal? Ayo uji dari beberapa sisi, lalu coba kondisi yang berbeda.',
  npcDone:'Hasilmu lolos semua pengujian, dan strateginya terbukti berlaku untuk total jus yang berbeda.',
  instruction:'Lakukan cek jumlah, cek rasio, dan cek konteks, lalu coba kondisi lain. Kamu boleh memeriksa sebagian dulu.',
  init(){this.st={vals:{},r1:null,r2:null,t:[],r4:null,status:{},locked:false};ev('OnValidateAnswer(S19)');},
  render(el){
    const st=this.st,v=st.vals,dis=st.locked?' disabled':'',dd=st.locked;
    const b1=`<div class="expr">2,25 + 1,5 + 0,75 = ${inp('v1-sum',v['v1-sum'],dd,'hasil')} <span class="unit">liter</span></div><p class="tiny muted" style="margin:8px 0 6px">Hasil ini sama dengan…</p><div class="opts">${radios('v1cmp',V1OPTS,st.r1,dis)}</div>`;
    const b2=`<p class="tiny muted" style="margin-bottom:6px">Bagaimana kamu menunjukkan bahwa 2,25 : 1,5 : 0,75 sama dengan 3 : 2 : 1?</p><div class="opts">${radios('v2',V2OPTS,st.r2,dis)}</div>`;
    const b3=`<p class="tiny muted" style="margin-bottom:6px">Pilih semua pernyataan yang benar.</p><div class="opts">${V3.map(c=>`<label class="opt"><input type="checkbox" name="v3" value="${c.id}" data-key="v3:${c.id}"${st.t.includes(c.id)?' checked':''}${dis}><span>${esc(c.t)}</span></label>`).join('')}</div>`;
    const b4=`<p class="tiny muted" style="margin-bottom:8px">Jika total jus menjadi 9 L (bagian dipakai bersama dan rasio tetap), berapa liter yang diterima tiap wilayah?</p><div class="fillrow"><label>Wilayah A = ${inp('v4-a',v['v4-a'],dd,'jus A')} <span class="unit">L</span></label><label>Wilayah B = ${inp('v4-b',v['v4-b'],dd,'jus B')} <span class="unit">L</span></label><label>Wilayah C = ${inp('v4-c',v['v4-c'],dd,'jus C')} <span class="unit">L</span></label></div><p class="tiny muted" style="margin:10px 0 6px">Apakah strategimu masih berlaku?</p><div class="opts">${radios('v4',V4OPTS,st.r4,dis)}</div>`;
    el.innerHTML=`<div class="rib-live"><p class="lbl" style="margin-top:0">Hasilmu dari S18</p>${barSVG(3)}</div>
      <p class="lbl">Empat cara menguji hasilmu</p><div class="plan">
      ${prow(st,'b1','icon-check','Cek jumlah',b1)}
      ${prow(st,'b2','icon-check','Cek rasio',b2)}
      ${prow(st,'b3','icon-check','Cek konteks',b3)}
      ${prow(st,'b4','icon-strategy','Kondisi lain: bagaimana jika total jus 9 L?',b4)}</div>`;
    bindInputs(el,st,'OnValidateAnswer(S19)');
    bindRadio(el,'v1cmp',val=>{st.r1=val;delete st.status.b1;redraw();});
    bindRadio(el,'v2',val=>{st.r2=val;delete st.status.b2;redraw();});
    bindRadio(el,'v4',val=>{st.r4=val;delete st.status.b4;redraw();});
    el.querySelectorAll('input[name=v3]').forEach(r=>r.addEventListener('change',()=>{const s=new Set(st.t);r.checked?s.add(r.value):s.delete(r.value);st.t=Array.from(s);delete st.status.b3;redraw();}));
  },
  check(){
    const st=this.st,v=st.vals,has=k=>String(v[k]||'').trim()!=='';
    const done={b1:has('v1-sum')&&!!st.r1,b2:!!st.r2,b3:st.t.length>0,b4:has('v4-a')&&has('v4-b')&&has('v4-c')&&!!st.r4};
    const n=Object.keys(done).filter(k=>done[k]).length;
    if(n===0)return{kind:'info',noCount:true,title:'Mulai dari satu pengujian',text:'Isi salah satu pengecekan, lalu periksa. Validasi yang kuat memeriksa hasil dari beberapa sisi.'};
    ev('CheckReasonableness()');
    const s={},msg={};
    if(done.b1){
      const x=parseNum(v['v1-sum']),okSum=!isNaN(x)&&eq(x,4.5);
      s.b1=(okSum&&st.r1==='sisa')?'ok':'bad';
      msg.b1=!okSum?'Jumlahkan 2,25 + 1,5 + 0,75 dengan teliti.':'Bandingkan dengan jus yang memang dibagikan ke tiga wilayah, yaitu sisa setelah acara bersama.';
    }
    if(done.b2){
      s.b2=st.r2==='ok'?'ok':'bad';
      msg.b2=st.r2==='x1'?'Rasio tidak tetap bila semua suku dikurangi. Rasio sama bila semua suku dibagi atau dikali bilangan yang sama.':'Menjumlahkan menghasilkan total, bukan rasio. Coba bagi ketiga hasil dengan bilangan yang sama.';
    }
    if(done.b3){
      const want=['t1','t2'],ok=want.every(id=>st.t.includes(id))&&st.t.every(id=>want.includes(id));
      s.b3=ok?'ok':'bad';
      msg.b3=st.t.includes('t3')?'Wilayah C mendapat 1 dari 6 bagian, jadi justru paling sedikit.':st.t.includes('t4')?'2,25 L lebih kecil dari 3,0 L, jadi wilayah A menerima lebih sedikit daripada acara bersama.':'Masih ada pernyataan benar yang belum kamu pilih.';
    }
    if(done.b4){
      ev('ShowAlternativeScenario()');
      const a=parseNum(v['v4-a']),b=parseNum(v['v4-b']),c=parseNum(v['v4-c']);
      const vOk=eq(a,2.7)&&eq(b,1.8)&&eq(c,.9);
      s.b4=(vOk&&st.r4==='ya')?'ok':'bad';
      msg.b4=(eq(a,2.25)&&eq(b,1.5)&&eq(c,.75))?'Itu hasil untuk total 7,5 L. Ulangi langkah yang sama dengan total 9 L.':vOk?'Strategimu berlaku untuk total berapa pun: langkahnya sama, hanya angkanya yang berubah.':'Ulangi langkah yang sama dengan total 9 L: bagian dipakai, sisa, lalu bagi menurut rasio 3 : 2 : 1.';
    }
    st.status=s;
    const ev1=Object.keys(s),okN=ev1.filter(k=>s[k]==='ok').length,bad=ev1.filter(k=>s[k]==='bad');
    if(bad.length)return{kind:'bad',title:`${okN} dari ${ev1.length} pengujian tepat`,text:msg[bad[0]]};
    if(n<4)return{kind:'part',noCount:true,title:`Baru ${n} dari 4 pengujian`,text:'Pengujian yang kamu isi sudah tepat. Validasi yang kuat memeriksa dari beberapa sisi, jadi lengkapi pengujian lainnya.'};
    S.vars.Validation_OK=true;S.vars.ValidationChecks=['jumlah','rasio','konteks','kondisi lain'];
    return{kind:'ok',done:true,title:'Validasi lengkap dan logis!',text:'Jumlahnya cocok, rasionya terjaga, konteksnya masuk akal, dan strategimu tetap berlaku saat total jus berubah menjadi 9 L.'};
  },
  hint(l){
    if(l<2)return 'Apakah hasilmu masuk akal? Bagaimana jika jumlah ini berubah?';
    return 'Cek jumlah: ketiga wilayah harus menghabiskan sisa jus. Cek rasio: bagi ketiga hasil dengan bilangan yang sama. Untuk 9 L: dipakai 2/5 × 9 = 3,6 L, sisa 5,4 L, lalu bagi menurut 3 : 2 : 1.';
  }
},
/* ===== S20 ===== */
{
  id:'E6-S20',tag:'PRESENT',short:'Presentasi',title:'Presentasikan solusi terpadu',stageHint:'Susun Format Presentasi Solusi',gate:['communicate'],
  points(){return S.vars.PresentationLevel==null?10:({2:20,1:15,0:10})[S.vars.PresentationLevel];},
  npc:'Kini saatnya menyampaikan solusimu kepada seisi benteng. Susun presentasi yang runtut, lengkap, dan meyakinkan.',
  npcDone:'Presentasimu utuh. Integrated Thinking Crown kini milikmu.',
  instruction:'Pilih kalimat terbaik untuk setiap bagian presentasi, lalu tuliskan kesimpulanmu dengan kata-katamu sendiri.',
  init(){this.st={sec:{},concl:'',tries:0,locked:false};},
  render(el){
    const st=this.st,dis=st.locked?' disabled':'';
    const secs=SEC20.map((s,si)=>{
      const lis=s.opts.map((o,oi)=>{const on=st.sec[s.id]===oi,cls=(st.locked&&on)?' lv'+o.lv:'';
        return `<label class="opt${cls}"><input type="radio" name="sec-${s.id}" value="${oi}" data-key="sec-${s.id}:${oi}"${on?' checked':''}${dis}><span>${esc(o.t)}</span></label>`;}).join('');
      return `<fieldset class="qblock"><legend><span class="secno">${si+1}</span>${esc(s.t)}</legend><div class="opts">${lis}</div></fieldset>`;
    }).join('');
    el.innerHTML=`<div class="rib-live"><p class="lbl" style="margin-top:0"><img src="assets/icon-present.svg" width="22" height="22" alt="" style="vertical-align:middle;margin-right:6px">Format Presentasi Solusi <span class="muted">· model solusimu</span></p>${barSVG(3)}</div>
    ${secs}
    <div class="qblock2 qblock"><label class="qlegend" for="q20"><span class="secno">7</span>Kesimpulan / keputusan</label>
      <p class="tiny muted" style="margin:0 0 8px">Tuliskan jawaban akhirmu dengan kalimatmu sendiri: berapa liter jus yang diterima tiap wilayah?</p>
      <div class="starters">${['Jadi, wilayah A menerima…','Wilayah B menerima … dan wilayah C menerima …','Strategiku juga berlaku jika…'].map(t=>`<button type="button" data-s="${esc(t)}"${dis}>${esc(t)}</button>`).join('')}</div>
      <textarea id="q20" rows="3" placeholder="Tulis kesimpulanmu"${dis}>${esc(st.concl)}</textarea></div>`;
    SEC20.forEach(s=>bindRadio(el,'sec-'+s.id,val=>{st.sec[s.id]=+val;}));
    const ta=el.querySelector('#q20');
    ta.addEventListener('input',()=>{st.concl=ta.value;});
    el.querySelectorAll('.starters button').forEach(b=>b.addEventListener('click',()=>{ta.value=(ta.value?ta.value+' ':'')+b.dataset.s;st.concl=ta.value;ta.focus();}));
  },
  check(){
    const st=this.st;
    const miss=SEC20.filter(s=>st.sec[s.id]==null);
    if(miss.length||st.concl.trim().length<10)return{kind:'info',noCount:true,title:'Lengkapi presentasinya dulu',text:miss.length?'Bagian yang masih kosong: '+miss.map(s=>s.t).join(', ')+'.':'Tulis kesimpulanmu dengan beberapa kata.'};
    ev('CheckPresentationRubric()');
    const lvs=SEC20.map(s=>s.opts[st.sec[s.id]].lv),cl=concl20(st.concl),sum=lvs.reduce((a,b)=>a+b,0)+cl;
    const level=sum>=12?2:sum>=8?1:0;
    const weak=SEC20.filter((s,i)=>lvs[i]<2).map(s=>s.t);if(cl<2)weak.push('Kesimpulan/keputusan');
    if(level<2&&st.tries===0){
      st.tries=1;
      return{kind:'part',noCount:true,title:'Presentasimu hampir siap',text:'Pastikan presentasimu memuat model, perhitungan, alasan, validasi, dan kesimpulan. Bagian yang bisa diperkuat: '+weak.join(', ')+'. Kamu boleh mengubah pilihanmu.'};
    }
    S.vars.PresentationLevel=level;S.vars.PresentationScore=Math.round(sum/14*100);
    S.vars.Presentation={bagian:SEC20.map((s,i)=>({id:s.id,level:lvs[i]})),kesimpulan:{teks:st.concl.trim(),level:cl},tingkat:['dasar','cukup','lengkap'][level]};
    ev('OnSubmitSolution(S20)');
    const T=[
      {t:'Presentasi tercatat',x:'Terima kasih sudah menyusunnya. Lain kali, sertakan model, langkah hitung, alasan, dan validasi agar solusimu lebih meyakinkan.'},
      {t:'Presentasi yang cukup baik',x:'Hasil dan langkahmu sudah jelas. Tambahkan alasan dan validasi pada setiap bagian agar semakin meyakinkan.'},
      {t:'Presentasi runtut, lengkap, dan meyakinkan!',x:'Kamu menyampaikan masalah, model, strategi, perhitungan, alasan, validasi, dan kesimpulan dengan utuh.'}
    ][level];
    return{kind:'ok',done:true,title:T.t,text:T.x,extra:'Skor rubrik presentasi: '+S.vars.PresentationScore+' dari 100.'};
  },
  hint(l){
    if(l<2)return 'Pastikan presentasimu memuat model, perhitungan, alasan, validasi, dan kesimpulan.';
    return 'Pilih kalimat yang paling lengkap di tiap bagian: menyebut angka dan alasannya, bukan hanya hasil. Kesimpulan sebaiknya menyebut jus untuk A, B, dan C beserta satuannya.';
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
  $('#chip-crystal').innerHTML=crownSVG(n,20);
  $('#gate-crystal').className='gate-crystal'+(n>=5?' full':'');
  $('#gate-crystal').innerHTML=crownSVG(n,84)+`<span>${S.gateM4?'Gerbang Misi 4 terbuka':'Integrated Thinking Crown: '+n+' dari 5 permata'}</span>`;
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
  S.i=i;S.mode='play';S.vars.E6_M4_Scene=i+16;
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
  const pts=sc.points?sc.points(rec):Math.max(8,20-2*rec.wrong-2*Math.min(rec.hints,2));
  rec.pts=pts;S.score+=pts;S.done[i]=true;
  (sc.gate||[]).forEach(g=>{S.gate[g]=true;});
  if(i===4){S.gateM4=true;ev('SetGate_M4 = Complete');ev('ShowReward(IntegratedThinkingCrown)');}
  sc.st.locked=true;
  setFeedback({kind:'ok',title:r.title,text:r.text,extra:(r.extra?r.extra+' ':'')+'+'+pts+' poin'});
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
  renderChrome();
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
function restart(){S=fresh();ev('OnStart(E6_M4_S16)');load(0,true);}

/* ---------- hasil ---------- */
function analytics(){
  const v=S.vars;
  return {
    episode:'E6',mission:'M4',E6_M4_Scene:20,score:S.score,Gate_M4:S.gateM4?'Complete':'Open',
    InfoKey:v.InfoKey,ModelQuality:v.ModelQuality,StrategyUse:v.StrategyUse,StrategyPlan:v.StrategyPlan,
    StepComplete:v.StepComplete,ReasonRevisions:v.ReasonRevisions,
    Validation_OK:v.Validation_OK,ValidationChecks:v.ValidationChecks,
    PresentationScore:v.PresentationScore,Presentation:v.Presentation,
    scenes:SCENES.map((sc,i)=>({id:sc.id,revisi:S.rec[i].wrong,petunjuk:S.rec[i].hints,poin:S.rec[i].pts,detik:Math.round(S.rec[i].ms/1000)})),
    events:S.events
  };
}
function showResult(){
  S.mode='result';
  const stars=S.score>=85?3:S.score>=65?2:1;
  const revs=S.rec.reduce((a,r)=>a+r.wrong,0),hints=S.rec.reduce((a,r)=>a+r.hints,0),secs=Math.round(S.rec.reduce((a,r)=>a+r.ms,0)/1000);
  const mm=Math.floor(secs/60),ss=String(secs%60).padStart(2,'0');
  const ps=S.vars.PresentationScore==null?0:S.vars.PresentationScore;
  const json=JSON.stringify(analytics(),null,2);
  $('#scene-tag').textContent='MISI SELESAI';
  $('#stage-hint').textContent='Integrated Thinking Crown didapat';
  $('#scene-id').textContent='MISI 4';
  $('#scene-count').textContent='selesai';
  $('#npc').textContent='Kamu menghubungkan konsep, menyusun model, bernalar, memvalidasi, lalu mempresentasikan solusi utuh. Itulah berpikir terpadu.';
  $('#title').textContent='Misi 4 tuntas';
  $('#instruction').textContent='Bintang menunjukkan ketepatan dan kemandirian, bukan kecepatan.';
  setFeedback(null);
  renderChrome();
  $('#stage').innerHTML=`<div class="rv">
    ${crownSVG(5,180)}
    <h3>Integrated Thinking Crown didapat</h3>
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
    <p class="muted">Model: <b>${esc(S.vars.ModelQuality||'-')}</b> · Strategi: <b>${esc(S.vars.StrategyUse||'-')}</b> · Validasi: <b>${S.vars.Validation_OK?'lengkap':'-'}</b></p>
    <p class="muted">Skor rubrik presentasi</p><div class="scorebar" role="img" aria-label="Skor presentasi ${ps} dari 100"><i style="width:${ps}%"></i></div><b>${ps} / 100</b>
    <p><a class="ghost" href="../reflection6/e6-refleksi.html">Lanjut ke Refleksi Episode 6 →</a></p>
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
