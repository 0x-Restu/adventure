(function(){
'use strict';

/* ---------- helpers ---------- */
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
const inp=(k,f,val,dis,ph,mode)=>`<input class="num-in" type="text" inputmode="${mode||'text'}" autocomplete="off" id="in-${k}-${f}" data-k="${k}" data-f="${f}" data-key="in:${k}:${f}" value="${esc(val||'')}" placeholder="${ph}" aria-label="${ph}"${dis?' disabled':''}>`;

/* ---------- SVG: pita dan lambang ---------- */
function ribbonSVG(stage){
  const x0=20,pm=440/2.4,X=m=>x0+m*pm,y=34,h=30;
  let ticks='';
  for(let k=0;k<=8;k++){
    const v=k*0.3,x=X(v);
    ticks+=`<line x1="${x.toFixed(1)}" x2="${x.toFixed(1)}" y1="${y+h+6}" y2="${y+h+(k%2===0?16:12)}" stroke="currentColor" stroke-opacity=".7" stroke-width="1.5"/>`;
    if(k%2===0)ticks+=`<text x="${x.toFixed(1)}" y="${y+h+30}" text-anchor="middle" font-size="11" fill="currentColor" fill-opacity=".85">${k===0?'0':v.toFixed(1).replace('.',',')}</text>`;
  }
  let bar='',lab='',desc='Pita 2,4 meter, belum dipotong';
  const T=(x,t,c)=>`<text x="${x.toFixed(1)}" y="${y-9}" text-anchor="middle" font-size="12" font-weight="800" fill="${c||'currentColor'}">${t}</text>`;
  if(stage===0){
    bar=`<rect x="${x0}" y="${y}" width="440" height="${h}" rx="6" fill="#d99a45"/>`;
    lab=T(x0+220,'pita 2,4 m');
  }else if(stage===1){
    desc='Hiasan A 1,8 meter, sisanya belum diketahui';
    bar=`<rect x="${x0}" y="${y}" width="${(1.8*pm).toFixed(1)}" height="${h}" rx="6" fill="#ffb23e"/><rect x="${X(1.8).toFixed(1)}" y="${y}" width="${(0.6*pm).toFixed(1)}" height="${h}" rx="6" fill="none" stroke="#46dcc8" stroke-width="2" stroke-dasharray="5 4"/>`;
    lab=T(X(.9),'hiasan A 1,8 m')+T(X(2.1),'sisa ?','#46dcc8');
  }else if(stage===2){
    desc='Hiasan A 1,8 meter, sisa pita 0,6 meter';
    bar=`<rect x="${x0}" y="${y}" width="${(1.8*pm).toFixed(1)}" height="${h}" rx="6" fill="#ffb23e"/><rect x="${X(1.8).toFixed(1)}" y="${y}" width="${(0.6*pm).toFixed(1)}" height="${h}" rx="6" fill="#46dcc8"/>`;
    lab=T(X(.9),'hiasan A 1,8 m')+T(X(2.1),'sisa 0,6 m','#46dcc8');
  }else{
    desc='Hiasan A 1,8 meter, sisa 0,6 meter dipotong menjadi 2 potongan 0,3 meter';
    const w2=(0.3*pm-3).toFixed(1);
    bar=`<rect x="${x0}" y="${y}" width="${(1.8*pm).toFixed(1)}" height="${h}" rx="6" fill="#ffb23e"/><rect x="${(X(1.8)).toFixed(1)}" y="${y}" width="${w2}" height="${h}" rx="5" fill="#46dcc8"/><rect x="${(X(2.1)+3).toFixed(1)}" y="${y}" width="${w2}" height="${h}" rx="5" fill="#46dcc8"/>`;
    lab=T(X(.9),'hiasan A 1,8 m')+T(X(1.95),'0,3','#46dcc8')+T(X(2.25),'0,3','#46dcc8');
  }
  return `<svg viewBox="0 0 480 112" class="ribbon" role="img" aria-label="${desc}">${bar}${lab}<path d="M${x0} ${y+h+4}H${x0+440}" stroke="currentColor" stroke-opacity=".5" stroke-width="1.5"/>${ticks}</svg>`;
}
const EC=['#ff7a3d','#ffc247','#52e3a4','#7fbcff','#d68cff'];
function emblemSVG(n,size){
  let p='';
  for(let i=0;i<5;i++){
    const a=-90+i*72,P=(ang,r)=>`${(60+r*Math.cos(ang*Math.PI/180)).toFixed(1)},${(60+r*Math.sin(ang*Math.PI/180)).toFixed(1)}`;
    p+=`<polygon points="${P(0,0)} ${P(a-36,24)} ${P(a,52)} ${P(a+36,24)}" fill="${i<n?EC[i]:'rgba(255,178,62,.12)'}" stroke="#ffb23e" stroke-width="2" stroke-linejoin="round"/>`;
  }
  return `<svg viewBox="0 0 120 120" width="${size}" height="${size}" class="emblem" role="img" aria-label="Strategy Forge Emblem: ${n} dari 5 keping menyala"><circle cx="60" cy="60" r="57" fill="none" stroke="#ffb23e" stroke-width="3" stroke-dasharray="7 4" stroke-opacity=".8"/>${p}<circle cx="60" cy="60" r="9" fill="#2c1800" stroke="#ffb23e" stroke-width="2.5"/><circle cx="60" cy="60" r="3.5" fill="${n>=5?'#ffc247':'#6b4f2a'}"/></svg>`;
}

/* ---------- state ---------- */
let S;
function fresh(){
  return {
    i:0,mode:'play',score:0,t0:Date.now(),
    done:[false,false,false,false,false],
    gate:{plan:false,execute:false,monitor:false,compare:false,choose:false},
    gateM3:false,
    rec:[0,1,2,3,4].map(()=>({wrong:0,hints:0,pts:0,t0:Date.now(),ms:0})),
    vars:{E6_M3_Scene:0,StrategyChoice:null,StrategyExplored:[],StrategyPlan:null,StepResult:[],MonitorOK:[],ComparisonChoice:null,StrategyScore:null,Reflection_M3:null},
    events:[]
  };
}
function ev(n){S.events.push([n,Math.round((Date.now()-S.t0)/1000)]);}

/* ---------- data adegan ---------- */
const STRAT={
  A:{id:'A',name:'Strategi A',sub:'Ubah ke desimal',img:'icon-strategy-a',rep:'desimal',
    outline:['Ubah ¾ menjadi 0,75','Hitung seluruh langkah dengan bilangan desimal'],
    steps:[
      {id:'a1',title:'Panjang pita untuk hiasan A',plan:'Ubah ¾ menjadi 0,75, lalu hitung 2,4 × 0,75 untuk panjang hiasan A',rib:1,
        expr:(k,v,d)=>`2,4 × ${frac(3,4)} (= 0,75) = ${inp(k,'a',v.a,d,'hasil')} <span class="unit">m</span>`,
        hint:'Tiga perempat dari 2,4: ubah ¾ ke 0,75, lalu kalikan dengan 2,4.',
        pass:'Benar: 2,4 × 0,75 = 1,8 m.',
        test(v){const x=parseNum(v.a);if(isNaN(x))return{fmt:1};if(eq(x,1.8))return{ok:1};
          if(eq(x,3.2))return{msg:'Hasil itu lebih panjang dari pita (2,4 m). "Tiga perempat dari" berarti dikali, bukan dibagi.'};
          if(eq(x,.6))return{msg:'0,6 m adalah sisa pita (seperempat bagian). Di tahap ini yang dicari bagian untuk hiasan A.'};
          if(x>2.4)return{msg:'Hasil sementara ini lebih panjang dari pita 2,4 m. Apakah itu mungkin?'};
          return{msg:'Coba periksa kembali: hiasan A harus lebih kecil dari 2,4 m. Hitung 2,4 × 0,75.'};},
        mon:{q:'Hiasan A = 1,8 m. Apakah hasil sementara ini masih masuk akal?',opts:[
          {id:'x1',t:'Tidak masuk akal: hiasan A seharusnya lebih panjang dari pita semula.',fb:'Bagian pita tidak mungkin lebih panjang dari seluruh pita (2,4 m).'},
          {id:'ok',ok:1,t:'Masuk akal: 1,8 m lebih kecil dari 2,4 m dan lebih dari separuh pita, sesuai dengan ¾ bagian.'},
          {id:'x2',t:'Tidak perlu dicek, hitungannya pasti benar.',fb:'Memeriksa kewajaran menangkap salah hitung yang tidak terasa. Bandingkan dulu dengan 2,4 m.'}]}},
      {id:'a2',title:'Sisa pita',plan:'Kurangkan panjang hiasan A dari 2,4 m untuk mendapat sisa pita',rib:2,
        expr:(k,v,d)=>`2,4 − 1,8 = ${inp(k,'a',v.a,d,'hasil')} <span class="unit">m</span>`,
        hint:'Sisa = pita semula dikurangi bagian hiasan A: 2,4 − 1,8.',
        pass:'Benar: sisa pita 0,6 m.',
        test(v){const x=parseNum(v.a);if(isNaN(x))return{fmt:1};if(eq(x,.6))return{ok:1};
          if(eq(x,4.2))return{msg:'Itu hasil menjumlahkan. Sisa berarti pita semula dikurangi bagian yang sudah terpakai.'};
          if(eq(x,1.8))return{msg:'1,8 m adalah panjang hiasan A. Sisa = 2,4 − 1,8.'};
          if(x>2.4)return{msg:'Sisa pita tidak mungkin lebih panjang dari pita semula (2,4 m).'};
          return{msg:'Sisa harus lebih kecil dari 2,4 m. Hitung 2,4 − 1,8.'};},
        mon:{q:'Sisa pita = 0,6 m. Apakah hasil sementara ini masih masuk akal?',opts:[
          {id:'ok',ok:1,t:'Masuk akal: ¾ bagian terpakai, jadi sisanya ¼ bagian, dan ¼ dari 2,4 m memang 0,6 m.'},
          {id:'x1',t:'Tidak masuk akal: sisa seharusnya lebih panjang dari hiasan A.',fb:'Hiasan A mengambil ¾ pita, jadi sisanya hanya ¼ dan pasti lebih pendek.'},
          {id:'x2',t:'Tidak perlu dicek, hitungannya pasti benar.',fb:'Cek singkat: ¾ terpakai berarti sisa ¼. Apakah 0,6 m sama dengan ¼ dari 2,4 m?'}]}},
      {id:'a3',title:'Banyak potongan',plan:'Bagi sisa pita dengan 0,3 untuk mendapat banyak potongan',rib:3,
        expr:(k,v,d)=>`0,6 ÷ 0,3 = ${inp(k,'a',v.a,d,'hasil')} <span class="unit">potongan</span>`,
        hint:'Berapa kali 0,3 muat dalam 0,6? Cek balik dengan perkalian.',
        pass:'Benar: 0,6 ÷ 0,3 = 2 potongan.',
        test(v){const x=parseNum(v.a);if(isNaN(x))return{fmt:1};if(eq(x,2))return{ok:1};
          if(eq(x,.18))return{msg:'Itu hasil perkalian. Pertanyaannya: berapa kali 0,3 muat dalam 0,6?'};
          if(eq(x,20))return{msg:'Perhatikan letak koma: 0,6 ÷ 0,3 sama dengan 6 ÷ 3.'};
          if(eq(x,.5))return{msg:'Cek balik: 0,5 × 0,3 = 0,15, bukan 0,6.'};
          return{msg:'Cek balik: banyak potongan × 0,3 harus sama dengan sisa pita 0,6 m.'};},
        mon:{q:'Banyak potongan = 2. Apakah hasil sementara ini masih masuk akal?',opts:[
          {id:'x1',t:'Masuk akal, karena hasil pembagian selalu lebih kecil dari bilangan yang dibagi.',fb:'Tidak selalu: 0,6 ÷ 0,3 = 2, lebih besar dari 0,6. Membagi dengan bilangan kurang dari 1 justru memperbesar hasil.'},
          {id:'x2',t:'Tidak masuk akal: banyak potongan harus berupa pecahan.',fb:'Banyak potongan boleh bilangan bulat. Cek balik dengan perkalian.'},
          {id:'ok',ok:1,t:'Masuk akal: 2 potongan × 0,3 m = 0,6 m, sama dengan sisa pita.'}]}}
    ]},
  B:{id:'B',name:'Strategi B',sub:'Gunakan pecahan',img:'icon-strategy-b',rep:'pecahan',
    outline:['Ubah 2,4 menjadi 12/5 dan 0,3 menjadi 3/10','Hitung seluruh langkah dengan pecahan'],
    steps:[
      {id:'b1',title:'Ubah 2,4 ke pecahan',plan:'Ubah 2,4 menjadi pecahan (12/5) dan 0,3 menjadi 3/10',rib:0,
        expr:(k,v,d)=>`2,4 = ${inp(k,'n',v.n,d,'pembilang','numeric')}<span class="slash">/</span>${inp(k,'d',v.d,d,'penyebut','numeric')} <span class="unit">(juga 0,3 = ${'3/10'})</span>`,
        hint:'2,4 = 2 + 4/10 = 24/10. Boleh disederhanakan menjadi 12/5.',
        pass:'Benar: 2,4 = 12/5 (sama dengan 24/10).',
        test(v){const n=parseNum(v.n),d=parseNum(v.d);if(isNaN(n)||isNaN(d)||d===0)return{fmt:1};if(eq(n/d,2.4))return{ok:1};
          if(eq(n/d,.24))return{msg:'Itu bernilai 0,24. Ingat 2,4 = 2 4/10, jadi penyebutnya 10, bukan 100.'};
          if(n<d)return{msg:'Nilai itu kurang dari 1. Padahal 2,4 lebih dari 1, jadi pembilang harus lebih besar dari penyebut.'};
          return{msg:'Ingat: 2,4 = 2 4/10 = (2 × 10 + 4)/10 = 24/10 = 12/5.'};},
        mon:{q:'2,4 = 12/5. Apakah konversi ini masih masuk akal?',opts:[
          {id:'x1',t:'Tidak masuk akal: pecahan selalu lebih kecil dari 1.',fb:'Pecahan yang pembilangnya lebih besar dari penyebut bernilai lebih dari 1.'},
          {id:'x2',t:'Tidak perlu dicek, mengubah bentuk pasti benar.',fb:'Konversi sering keliru pada penyebut. Cek: 12 ÷ 5 harus 2,4.'},
          {id:'ok',ok:1,t:'Masuk akal: 12 ÷ 5 = 2,4, jadi nilainya tidak berubah, hanya bentuknya.'}]}},
      {id:'b2',title:'Panjang pita untuk hiasan A',plan:'Kalikan ¾ × 12/5 untuk panjang hiasan A',rib:1,
        expr:(k,v,d)=>`${frac(3,4)} × ${frac(12,5)} = ${inp(k,'a',v.a,d,'hasil')} <span class="unit">m</span>`,
        hint:'Kalikan pembilang dengan pembilang dan penyebut dengan penyebut: (3 × 12)/(4 × 5), lalu sederhanakan.',
        pass:'Benar: ¾ × 12/5 = 9/5 m (sama dengan 1,8 m).',
        test(v){const x=parseNum(v.a);if(isNaN(x))return{fmt:1};if(eq(x,1.8))return{ok:1};
          if(eq(x,3.15))return{msg:'Itu hasil menjumlahkan. "¾ dari" berarti dikali.'};
          if(x>2.4)return{msg:'Hasil sementara ini lebih panjang dari pita 2,4 m. Apakah itu mungkin?'};
          return{msg:'Kalikan pembilang dengan pembilang dan penyebut dengan penyebut: (3 × 12)/(4 × 5), lalu sederhanakan.'};},
        mon:{q:'Hiasan A = 9/5 m. Apakah hasil sementara ini masih masuk akal?',opts:[
          {id:'ok',ok:1,t:'Masuk akal: 9/5 m = 1,8 m, lebih kecil dari 2,4 m, dan sama dengan hasil Strategi A.'},
          {id:'x1',t:'Tidak masuk akal: 9/5 lebih besar dari 12/5.',fb:'Penyebutnya sama (5), jadi 9/5 lebih kecil dari 12/5 karena 9 kurang dari 12.'},
          {id:'x2',t:'Tidak perlu dicek, hitungannya pasti benar.',fb:'Bandingkan dengan panjang pita: apakah 9/5 m lebih kecil dari 12/5 m?'}]}},
      {id:'b3',title:'Sisa pita',plan:'Kurangkan hiasan A dari 12/5 untuk mendapat sisa pita',rib:2,
        expr:(k,v,d)=>`${frac(12,5)} − ${frac(9,5)} = ${inp(k,'a',v.a,d,'hasil')} <span class="unit">m</span>`,
        hint:'Penyebut sudah sama, kurangkan pembilangnya saja: 12 − 9.',
        pass:'Benar: sisa pita 3/5 m (sama dengan 0,6 m).',
        test(v){const x=parseNum(v.a);if(isNaN(x))return{fmt:1};if(eq(x,.6))return{ok:1};
          if(eq(x,4.2))return{msg:'Itu hasil menjumlahkan (21/5). Sisa berarti dikurangi.'};
          if(eq(x,1.8))return{msg:'9/5 adalah panjang hiasan A. Sisa = 12/5 − 9/5.'};
          return{msg:'Penyebut sudah sama, kurangkan pembilangnya saja: 12 − 9.'};},
        mon:{q:'Sisa pita = 3/5 m. Apakah hasil sementara ini masih masuk akal?',opts:[
          {id:'x1',t:'Tidak masuk akal: sisa seharusnya lebih besar dari 9/5 m.',fb:'Sisa pita lebih pendek dari bagian yang terpakai (¼ berbanding ¾).'},
          {id:'ok',ok:1,t:'Masuk akal: 3/5 m = 0,6 m, sama dengan seperempat dari 2,4 m.'},
          {id:'x2',t:'Tidak perlu dicek, hitungannya pasti benar.',fb:'Cek singkat: ¾ terpakai berarti sisa ¼. Apakah 3/5 sama dengan ¼ dari 12/5?'}]}},
      {id:'b4',title:'Banyak potongan',plan:'Bagi sisa pita dengan 3/10 untuk mendapat banyak potongan',rib:3,
        expr:(k,v,d)=>`${frac(3,5)} ÷ ${frac(3,10)} = ${inp(k,'a',v.a,d,'hasil')} <span class="unit">potongan</span>`,
        hint:'Bagi pecahan = kalikan dengan kebalikannya: 3/5 × 10/3.',
        pass:'Benar: 3/5 ÷ 3/10 = 2 potongan.',
        test(v){const x=parseNum(v.a);if(isNaN(x))return{fmt:1};if(eq(x,2))return{ok:1};
          if(eq(x,.18))return{msg:'Itu hasil perkalian (9/50). Pertanyaannya: berapa kali 3/10 muat dalam 3/5?'};
          if(eq(x,.5))return{msg:'Itu hasil 3/10 ÷ 3/5. Urutan pembagiannya tertukar.'};
          return{msg:'Bagi pecahan = kalikan dengan kebalikannya: 3/5 × 10/3.'};},
        mon:{q:'Banyak potongan = 2. Apakah hasil sementara ini masih masuk akal?',opts:[
          {id:'x1',t:'Masuk akal, karena membagi pecahan dengan pecahan selalu menghasilkan pecahan.',fb:'Tidak selalu: 3/5 ÷ 3/10 = 2, bilangan bulat.'},
          {id:'ok',ok:1,t:'Masuk akal: 2 × 3/10 m = 6/10 m = 3/5 m, sama dengan sisa pita.'},
          {id:'x2',t:'Tidak perlu dicek, hitungannya pasti benar.',fb:'Cek balik: banyak potongan × 3/10 harus sama dengan sisa pita.'}]}}
    ]}
};
const ORDER={A:['a3','a1','a2'],B:['b3','b1','b4','b2']};

const VALID11=[
  {id:'a',t:'Hanya Strategi A yang bisa menghasilkan jawaban benar.'},
  {id:'b',t:'Hanya Strategi B yang bisa menghasilkan jawaban benar.'},
  {id:'both',t:'Strategi A dan B sama-sama bisa menghasilkan jawaban benar.'}
];
const REASON11=[
  {id:'s1',t:'Angka pada soal (2,4 dan 0,3) sudah berbentuk desimal.'},
  {id:'s2',t:'Ada pecahan ¾ pada soal, jadi aku ingin tetap memakai pecahan.'},
  {id:'s3',t:'Aku lebih terbiasa dengan cara ini.'},
  {id:'s4',t:'Asal pilih saja.'}
];
const GOALS=[
  {id:'g1',t:'Mencari banyak potongan pita 0,3 m dari sisa pita'},
  {id:'g2',t:'Mencari panjang pita untuk hiasan A'},
  {id:'g3',t:'Mencari sisa pita setelah hiasan A dibuat'}
];
const CONCEPTS=[
  {id:'c1',ok:1,t:'Perkalian (bagian pita untuk hiasan A)'},
  {id:'c2',ok:1,t:'Pengurangan (sisa pita)'},
  {id:'c3',ok:1,t:'Pembagian (banyak potongan)'},
  {id:'c4',t:'Penjumlahan panjang pita'},
  {id:'c5',t:'Luas persegi panjang'}
];
const REPS=[{id:'desimal',t:'Desimal'},{id:'pecahan',t:'Pecahan'},{id:'area',t:'Model area'}];
const VALIDS=[
  {id:'v1',ok:1,t:'Cek balik: banyak potongan × panjang tiap potongan harus sama dengan sisa pita, dan hiasan A + sisa = pita semula.'},
  {id:'v2',ok:1,t:'Cek kewajaran: hasil tiap tahap harus lebih kecil dari 2,4 m.'},
  {id:'v3',t:'Tidak perlu dicek, langsung yakin.'}
];
const REASON14=[
  {id:'r1',t:'Angka pada soal (2,4 dan 0,3) sudah berbentuk desimal, jadi tidak perlu diubah dulu dan langkahnya lebih sedikit.'},
  {id:'r2',t:'Pecahan lebih teliti karena tidak ada pembulatan.'},
  {id:'r3',t:'Strategi ini selesai paling cepat.'},
  {id:'r4',t:'Keduanya sama-sama menghasilkan 2 potongan, jadi tidak ada bedanya.'},
  {id:'r5',t:'Aku belum yakin, jadi aku memilih saja.'}
];
const ROWS14=[
  {id:'hasil',t:'Hasil benar',kind:'tf'},
  {id:'langkah',t:'Jumlah langkah',kind:'num'},
  {id:'mudah',t:'Kemudahan perhitungan',kind:'star'},
  {id:'jelas',t:'Kejelasan alasan',kind:'star'},
  {id:'konteks',t:'Kesesuaian konteks',kind:'tf'}
];
const Q1={p:'Apa yang membuat suatu strategi efektif?',o:[
  {id:'a',lv:2,t:'Cocok dengan tujuan dan bentuk angka pada soal, langkahnya jelas, dan hasilnya bisa dicek.'},
  {id:'b',lv:1,t:'Strategi yang selesai paling cepat.'},
  {id:'c',lv:0,t:'Strategi yang dipakai teman-temanku.'}
]};
const Q2={p:'Kapan kamu perlu mengubah strategimu?',o:[
  {id:'a',lv:2,t:'Saat hasil sementara tidak masuk akal atau langkahnya terlalu rumit, lalu aku mencoba cara lain dan membandingkannya.'},
  {id:'b',lv:1,t:'Saat gurunya menyuruh mengganti.'},
  {id:'c',lv:0,t:'Tidak pernah, strategi pertama selalu yang terbaik.'}
]};
const KW=['rencana','langkah','periksa','cek','strategi','bandingkan','hasil','tujuan','masuk akal','representasi','evaluasi','pantau','desimal','pecahan','urut'];
function q3level(t){
  const s=t.toLowerCase(),kw=KW.filter(k=>s.includes(k)).length;
  if(s.trim().length>=40&&kw>=3)return 2;
  if(s.trim().length>=15&&kw>=1)return 1;
  return 0;
}
const cur=()=>STRAT[S.vars.StrategyChoice||'A'];
const radios=(name,list,sel,dis,keyp)=>list.map(o=>`<label class="opt"><input type="radio" name="${name}" value="${o.id}" data-key="${keyp||name}:${o.id}"${sel===o.id?' checked':''}${dis}><span>${esc(o.t)}</span></label>`).join('');

/* ---------- adegan ---------- */
const SCENES=[
/* ===== S11 ===== */
{
  id:'E6-S11',tag:'OPTIONS',short:'Strategi',title:'Satu tujuan, banyak strategi',stageHint:'Jelajahi dua strategi',gate:[],
  npc:'Selamat datang di Bengkel Strategi! Satu masalah bisa ditempa dengan lebih dari satu cara. Lihat dua strategi ini.',
  npcDone:'Dua jalan, satu tujuan. Memilih dengan alasan adalah tanda perencana yang baik.',
  instruction:'Baca masalahnya, jelajahi Strategi A dan B dengan mengetuk kartunya, lalu pilih strategi awalmu beserta alasannya.',
  init(){this.st={open:{A:false,B:false},valid:null,start:null,reason:null,locked:false};ev('OnStart(E6_M3_S11)');ev('ShowStrategyOptions()');},
  render(el){
    const st=this.st,dis=st.locked?' disabled':'';
    el.innerHTML=`
    <div class="ribbon-card">
      <p>Sebuah pita panjangnya 2,4 meter. Sebanyak ${frac(3,4)} bagian pita akan dibuat hiasan A. Sisa pita dipotong menjadi potongan 0,3 meter. Berapa potongan yang diperoleh?</p>
      ${ribbonSVG(0)}
    </div>
    <p class="lbl">Dua strategi kemungkinan <span class="muted">· ketuk untuk menjelajah</span></p>
    <div class="strats">${['A','B'].map(k=>{const s=STRAT[k],o=st.open[k];
      return `<button type="button" class="strat${o?' open':''}" data-strat="${k}" data-key="strat:${k}" aria-expanded="${o}"${dis}>
        <span class="strat-h"><img src="assets/${s.img}.svg" alt=""><span><b>${s.name}</b><small>${s.sub}</small></span></span>
        ${o?`<ul class="more">${s.outline.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:'<span class="tap">Ketuk untuk melihat idenya</span>'}
      </button>`;}).join('')}</div>
    <fieldset class="qblock" style="margin-top:14px"><legend>Strategi mana yang bisa menghasilkan jawaban benar?</legend><div class="opts">${radios('valid',VALID11,st.valid,dis)}</div></fieldset>
    <fieldset class="qblock"><legend>Strategi mana yang kamu mulai?</legend>
      <div class="seg" role="radiogroup" aria-label="Strategi awal">${['A','B'].map(k=>`<button type="button" role="radio" aria-checked="${st.start===k}" class="segbtn${st.start===k?' on':''}" data-start="${k}" data-key="start:${k}"${dis}><span class="ltr">${k}</span>${STRAT[k].name}: ${STRAT[k].sub}</button>`).join('')}</div>
      <p class="lbl" style="margin-top:12px">Alasanmu</p>
      <div class="opts">${radios('sreason',REASON11,st.reason,dis)}</div>
    </fieldset>`;
    el.querySelectorAll('.strat').forEach(b=>b.addEventListener('click',()=>{if(st.locked)return;const k=b.dataset.strat;st.open[k]=!st.open[k];ev('ShowStrategyOptions()');redraw();}));
    el.querySelectorAll('input[name=valid]').forEach(r=>r.addEventListener('change',()=>{st.valid=r.value;}));
    el.querySelectorAll('input[name=sreason]').forEach(r=>r.addEventListener('change',()=>{st.reason=r.value;}));
    el.querySelectorAll('[data-start]').forEach(b=>b.addEventListener('click',()=>{if(st.locked)return;st.start=b.dataset.start;redraw();}));
  },
  check(){
    const st=this.st;
    if(!st.valid||!st.start||!st.reason)return{kind:'info',noCount:true,title:'Lengkapi pilihanmu',text:'Jawab pertanyaan pertama, pilih strategi awal, dan pilih alasannya, lalu periksa.'};
    if(st.valid!=='both')return{kind:'bad',title:'Coba lihat lagi kedua strategi',text:'Kedua strategi memakai langkah yang berbeda, tetapi sama-sama bisa sampai pada jawaban yang benar. Ketuk kedua kartu strategi untuk melihat idenya.'};
    if(st.reason==='s4')return{kind:'part',title:'Beri alasan yang nyambung',text:'Strategi mana pun boleh dipilih, asalkan ada alasannya. Pilih alasan yang berhubungan dengan soal atau dengan dirimu.'};
    S.vars.StrategyChoice=st.start;S.vars.StrategyExplored=['A','B'].filter(k=>st.open[k]);
    ev('SetVar(StrategyChoice,"'+st.start+'")');
    return{kind:'ok',done:true,title:'Dua jalan, satu tujuan!',text:`Kamu mulai dengan ${STRAT[st.start].name} (${STRAT[st.start].sub.toLowerCase()}). Strategi lainnya tetap valid dan akan kamu bandingkan di S14.`};
  },
  hint(l){
    if(l<2)return 'Perhatikan informasi dalam masalah. Konsep apa saja yang mungkin digunakan?';
    return '2,4 dan 0,3 berbentuk desimal, sedangkan ¾ berbentuk pecahan. Keduanya bisa saling diubah, jadi ada dua jalan menuju jawaban yang sama.';
  }
},
/* ===== S12 ===== */
{
  id:'E6-S12',tag:'PLAN',short:'Rencana',title:'Susun rencana strategi',stageHint:'Isi formulir Rencana Strategiku',gate:['plan'],
  npc:'Sebelum menghitung, susun rencana penyelesaianmu! Pandai besi yang baik merancang dulu sebelum memukul.',
  npcDone:'Rencana yang rapi memudahkan setiap langkah. Sekarang kita tempa rencanamu.',
  instruction:'Isi kelima bagian rencana untuk strategi yang kamu pilih di S11. Rencana ini akan dipakai di adegan berikutnya.',
  init(){this.st={plan:{tujuan:null,konsep:[],repr:null,langkah:[],valid:null},status:{},locked:false};},
  render(el){
    const st=this.st,p=st.plan,dis=st.locked?' disabled':'',sA=cur(),n=sA.steps.length;
    const row=(key,icon,title,body)=>{const s=st.status[key]||'';const mk=s==='ok'?'✓ tepat':s==='bad'?'✕ perlu ditinjau':s==='part'?'≈ hampir':'';
      return `<div class="prow ${s}"><div class="prow-h"><img src="assets/${icon}.svg" width="22" height="22" alt=""><span>${title}</span><span class="mark">${mk}</span></div>${body}</div>`;};
    const opts=ORDER[sA.id].map(id=>sA.steps.find(s=>s.id===id));
    const sels=Array.from({length:n},(_,i)=>`<label><span class="num">${i+1}</span><select class="sel" id="sel-${i}" data-i="${i}" data-key="sel:${i}" aria-label="Langkah ${i+1}"${dis}><option value="">— pilih langkah —</option>${opts.map(o=>`<option value="${o.id}"${p.langkah[i]===o.id?' selected':''}>${esc(o.plan)}</option>`).join('')}</select></label>`).join('');
    el.innerHTML=`<p class="lbl">Rencana Strategiku <span class="muted">· ${sA.name}: ${sA.sub.toLowerCase()}</span></p><div class="plan">
      ${row('tujuan','icon-plan','Tujuan: apa yang dicari?',`<div class="opts">${radios('tujuan',GOALS,p.tujuan,dis)}</div>`)}
      ${row('konsep','icon-plan','Konsep yang relevan',`<div class="opts">${CONCEPTS.map(c=>`<label class="opt"><input type="checkbox" name="konsep" value="${c.id}" data-key="konsep:${c.id}"${p.konsep.includes(c.id)?' checked':''}${dis}><span>${esc(c.t)}</span></label>`).join('')}</div>`)}
      ${row('repr','icon-plan','Representasi yang dipakai',`<div class="opts">${radios('repr',REPS,p.repr,dis)}</div>`)}
      ${row('langkah','icon-plan','Langkah penyelesaian',`<div class="stepsel">${sels}</div>`)}
      ${row('valid','icon-monitor','Validasi: bagaimana memeriksa hasil?',`<div class="opts">${radios('vald',VALIDS,p.valid,dis)}</div>`)}
    </div>`;
    const clear=k=>{delete st.status[k];ev('OnInputPlan(S12)');};
    el.querySelectorAll('input[name=tujuan]').forEach(r=>r.addEventListener('change',()=>{p.tujuan=r.value;clear('tujuan');redraw();}));
    el.querySelectorAll('input[name=konsep]').forEach(r=>r.addEventListener('change',()=>{const s=new Set(p.konsep);r.checked?s.add(r.value):s.delete(r.value);p.konsep=Array.from(s);clear('konsep');redraw();}));
    el.querySelectorAll('input[name=repr]').forEach(r=>r.addEventListener('change',()=>{p.repr=r.value;clear('repr');redraw();}));
    el.querySelectorAll('input[name=vald]').forEach(r=>r.addEventListener('change',()=>{p.valid=r.value;clear('valid');redraw();}));
    el.querySelectorAll('select.sel').forEach(s=>s.addEventListener('change',()=>{p.langkah[+s.dataset.i]=s.value||null;clear('langkah');redraw();}));
  },
  check(){
    const st=this.st,p=st.plan,sA=cur(),n=sA.steps.length;
    const lengkap=Array.from({length:n},(_,i)=>p.langkah[i]);
    const miss=[];
    if(!p.tujuan)miss.push('tujuan');if(!p.konsep.length)miss.push('konsep');if(!p.repr)miss.push('representasi');
    if(lengkap.some(x=>!x))miss.push('langkah');if(!p.valid)miss.push('validasi');
    if(miss.length)return{kind:'info',noCount:true,title:'Isi semua bagian rencana dulu',text:'Bagian yang masih kosong: '+miss.join(', ')+'.'};
    ev('CheckPlanCompleteness()');
    const s={},msg={};
    s.tujuan=p.tujuan==='g1'?'ok':'bad';
    msg.tujuan='Tujuan adalah pertanyaan akhir di soal: yang dicari adalah banyak potongan 0,3 m dari sisa pita.';
    const cs=new Set(p.konsep),need=['c1','c2','c3'],hasBad=p.konsep.some(c=>!need.includes(c));
    s.konsep=(need.every(c=>cs.has(c))&&!hasBad)?'ok':hasBad?'bad':'part';
    msg.konsep=hasBad?'Ada konsep yang tidak dibutuhkan. Pilih konsep yang benar-benar dipakai: perkalian, pengurangan, dan pembagian.':'Konsepnya belum lengkap. Ada bagian untuk hiasan A, sisa pita, dan banyak potongan.';
    s.repr=p.repr===sA.rep?'ok':'bad';
    msg.repr=`Kamu memilih ${sA.name} (${sA.sub.toLowerCase()}), jadi representasi yang cocok adalah ${sA.rep}.`;
    const exp=sA.steps.map(x=>x.id);
    s.langkah=lengkap.every((id,i)=>id===exp[i])?'ok':'bad';
    msg.langkah='Perhatikan urutannya: hasil satu langkah menjadi bahan langkah berikutnya. Hasil apa yang harus diketahui lebih dulu?';
    s.valid=p.valid==='v3'?'bad':'ok';
    msg.valid='Rencana yang baik menyertakan cara memeriksa hasil. Pilih salah satu cara memeriksa.';
    st.status=s;
    const keys=['tujuan','konsep','repr','langkah','valid'],okN=keys.filter(k=>s[k]==='ok').length;
    S.vars.StrategyPlan={strategi:sA.id,tujuan:p.tujuan,konsep:p.konsep.slice(),representasi:p.repr,langkah:lengkap.slice(),validasi:p.valid,kualitas:p.valid==='v1'?'lengkap':'cukup'};
    if(okN===5){ev('SaveVar(PlanData)');return{kind:'ok',done:true,title:'Rencana lengkap dan logis!',text:p.valid==='v1'?'Tujuan, konsep, representasi, urutan langkah, dan cara memeriksa hasil sudah saling cocok.':'Rencanamu sudah lengkap. Cara memeriksa lewat cek balik akan lebih kuat lagi.'};}
    const first=keys.find(k=>s[k]!=='ok');
    return{kind:okN>=3?'part':'bad',title:`${okN} dari 5 bagian rencana sudah tepat`,text:msg[first]};
  },
  hint(l){
    if(l<2)return 'Tentukan dulu: apa yang dicari, konsep apa yang relevan, dan urutan langkahnya.';
    return 'Mulai dari pertanyaan akhir (banyak potongan). Untuk mencarinya kamu perlu sisa pita, dan untuk sisa pita kamu perlu panjang hiasan A.';
  }
},
/* ===== S13 ===== */
{
  id:'E6-S13',tag:'EXECUTE',short:'Pantau',title:'Laksanakan dan pantau',stageHint:'Hitung, lalu periksa kewajaran',gate:['execute','monitor'],
  npc:'Laksanakan rencanamu dan pantau setiap langkahnya! Apakah hasil sementara masih masuk akal?',
  npcDone:'Setiap hasil kamu periksa sebelum melangkah lagi. Begitulah strategi dijaga tetap di jalurnya.',
  instruction:'Hitung tahap demi tahap sesuai rencanamu. Setelah tiap hitungan benar, jawab pertanyaan pemantauan sebelum lanjut.',
  init(){const sA=cur();this.st={k:0,phase:'calc',vals:sA.steps.map(()=>({a:'',n:'',d:''})),mon:null,locked:false,focusNext:true};},
  render(el){
    const st=this.st,sA=cur();
    let stage=0;
    for(let i=0;i<st.k;i++)stage=Math.max(stage,sA.steps[i].rib);
    if(st.locked)stage=3;else if(st.phase==='mon')stage=Math.max(stage,sA.steps[st.k].rib);
    const steps=sA.steps.map((s,k)=>{
      const state=st.locked||k<st.k?'done':(k===st.k?'now':'wait');
      const calcDis=state!=='now'||st.phase==='mon';
      const mon=(k===st.k&&st.phase==='mon'&&!st.locked)?`<div class="monitor"><h4>Pantau hasilmu</h4><p>${esc(s.mon.q)}</p><div class="opts" style="margin-top:8px">${s.mon.opts.map(o=>`<label class="opt"><input type="radio" name="mon" value="${o.id}" data-key="mon:${o.id}"${st.mon===o.id?' checked':''}><span>${esc(o.t)}</span></label>`).join('')}</div></div>`:'';
      return `<div class="step ${state}"><div class="step-h"><span class="num">${k+1}</span><b>${s.title}</b><span class="badge">${state==='done'?'Benar dan masuk akal ✓':state==='now'?(st.phase==='mon'?'Pantau':'Sekarang'):'Terkunci'}</span></div><div class="expr">${s.expr(k,st.vals[k],calcDis)}</div>${mon}</div>`;
    }).join('');
    const known=[];
    if(stage>=1)known.push('Hiasan A = 1,8 m');if(stage>=2)known.push('Sisa pita = 0,6 m');if(stage>=3)known.push('Banyak potongan = 2');
    el.innerHTML=`<div class="rib-live"><p class="lbl" style="margin-top:0">Pita yang sedang kamu kerjakan</p>${ribbonSVG(stage)}
        <p class="tiny muted" style="margin-top:6px">${known.length?'Sudah diketahui: '+known.join(' · '):'Belum ada hasil. Selesaikan tahap 1.'}${st.locked?' · <b class="big" style="font-size:1.1rem">2 potongan</b>':''}</p></div>
      <p class="lbl">Pelaksanaan ${sA.name} <span class="muted">· ${sA.steps.length} tahap</span></p><div class="steps4">${steps}</div>`;
    el.querySelectorAll('.num-in').forEach(i=>{
      i.addEventListener('input',()=>{st.vals[+i.dataset.k][i.dataset.f]=i.value;ev('OnInputStep(S13)');});
      i.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();onCheck();}});
    });
    el.querySelectorAll('input[name=mon]').forEach(r=>r.addEventListener('change',()=>{st.mon=r.value;}));
    if(st.focusNext&&!st.locked&&st.phase==='calc'){st.focusNext=false;const n=el.querySelector('.num-in:not([disabled])');if(n)n.focus({preventScroll:true});}
  },
  check(){
    const st=this.st,sA=cur(),s=sA.steps[st.k],last=st.k===sA.steps.length-1;
    if(st.phase==='calc'){
      const v=st.vals[st.k];
      const needF=['a','n','d'].filter(f=>s.expr(0,{},true).includes('data-f="'+f+'"'));
      if(needF.some(f=>!String(v[f]).trim()))return{kind:'info',noCount:true,title:'Isi jawabanmu dulu',text:'Ketik hasilnya pada kotak yang menyala, lalu periksa.'};
      ev('CheckStepAnswer()');
      const r=s.test(v);
      if(r.fmt)return{kind:'bad',noCount:true,title:'Bentuknya belum sesuai',text:'Tulis jawaban sebagai bilangan, misalnya 2,5 atau 5/2.'};
      if(!r.ok){ev('ShowMonitoringHint()');return{kind:'bad',title:`Tahap ${st.k+1} belum tepat`,text:r.msg};}
      S.vars.StepResult[st.k]=true;st.phase='mon';st.mon=null;
      return{kind:'ok',title:`Tahap ${st.k+1} benar`,text:s.pass+' Sekarang pantau: apakah hasil ini masih masuk akal?'};
    }
    if(!st.mon)return{kind:'info',noCount:true,title:'Pilih jawaban pemantauan',text:'Pilih salah satu pernyataan tentang hasil sementaramu, lalu periksa.'};
    const o=s.mon.opts.find(x=>x.id===st.mon);
    if(!o.ok){ev('ShowMonitoringHint()');return{kind:'bad',title:'Pemantauan belum tepat',text:o.fb};}
    S.vars.MonitorOK[st.k]=true;
    if(last)return{kind:'ok',done:true,title:'2 potongan, dan hasilnya terbukti masuk akal!',text:'Setiap tahap kamu hitung lalu kamu periksa kewajarannya. Itulah memonitor strategi.'};
    st.k++;st.phase='calc';st.mon=null;st.focusNext=true;
    return{kind:'ok',title:'Pemantauan tepat',text:`Lanjut ke tahap ${st.k+1}.`};
  },
  hint(l){
    const st=this.st,s=cur().steps[st.k];
    if(l<2)return 'Coba periksa kembali: apakah hasil sementara wajar dengan konteks? (misalnya: lebih kecil dari 2,4 m?)';
    return s.hint;
  }
},
/* ===== S14 ===== */
{
  id:'E6-S14',tag:'COMPARE',short:'Bandingkan',title:'Bandingkan dan tingkatkan',stageHint:'Isi tabel lalu pilih strategi',gate:['choose'],
  points(rec){return Math.max(8,20-2*rec.wrong-2*Math.min(rec.hints,2));},
  npc:'Bandingkan Strategi A dan Strategi B. Manakah yang lebih efektif untuk masalah ini? Berikan alasanmu!',
  npcDone:'Membandingkan dengan beberapa kriteria membuat pilihanmu bisa dipertanggungjawabkan.',
  instruction:'Isi tabel perbandingan untuk kedua strategi, lalu pilih strategi yang paling efektif dan jelaskan alasannya.',
  init(){this.st={phase:1,t:{hasil:{A:null,B:null},langkah:{A:'',B:''},mudah:{A:0,B:0},jelas:{A:0,B:0},konteks:{A:null,B:null}},status:{},first:true,choice:null,reason:null,locked:false};},
  render(el){
    const st=this.st,dis1=(st.phase>1||st.locked)?' disabled':'',dis2=st.locked?' disabled':'';
    const cell=(row,col)=>{
      const k=row.kind,t=st.t[row.id];
      if(k==='tf')return `<div class="cell">${[true,false].map(v=>`<button type="button" class="tog${t[col]===v?' on':''}" data-row="${row.id}" data-col="${col}" data-v="${v?1:0}" data-key="t:${row.id}:${col}:${v?1:0}" aria-pressed="${t[col]===v}" aria-label="${row.t}, ${STRAT[col].name}: ${v?'ya':'tidak'}"${dis1}>${v?'✓':'✕'}</button>`).join('')}</div>`;
      if(k==='num')return `<div class="cell">${inp('langkah',col,t[col],!!dis1,'banyak','numeric').replace('id="in-langkah-'+col+'"','id="in-langkah-'+col+'"')}</div>`;
      return `<div class="cell" role="group" aria-label="${row.t}, ${STRAT[col].name}">${[1,2,3].map(n=>`<button type="button" class="stbtn${t[col]>=n?' on':''}" data-row="${row.id}" data-col="${col}" data-v="${n}" data-key="t:${row.id}:${col}:${n}" aria-label="${n} bintang"${dis1}>★</button>`).join('')}</div>`;
    };
    const body=ROWS14.map(r=>`<tr><td>${r.t}</td><td class="${st.status[r.id]||''}">${cell(r,'A')}</td><td class="${st.status[r.id]||''}">${cell(r,'B')}</td></tr>`).join('');
    let phase2='';
    if(st.phase>1){
      phase2=`<p class="lbl">Strategi mana yang paling efektif untuk masalah ini?</p>
      <div class="seg" role="radiogroup" aria-label="Strategi paling efektif">${[['A','Strategi A (desimal)'],['B','Strategi B (pecahan)'],['S','Sama efektif']].map(([k,t])=>`<button type="button" role="radio" aria-checked="${st.choice===k}" class="segbtn${st.choice===k?' on':''}" data-choice="${k}" data-key="choice:${k}"${dis2}><span class="ltr">${k==='S'?'=':k}</span>${t}</button>`).join('')}</div>
      <p class="lbl" style="margin-top:12px">Alasanmu</p><div class="opts">${radios('r14',REASON14,st.reason,dis2)}</div>`;
      if(st.locked)phase2+=`<div class="improve"><b>Ide perbaikan:</b> karena ¾ pita sudah dipakai, sisanya langsung ¼ dari 2,4 m. Cukup 2 langkah: 2,4 × ¼ = 0,6, lalu 0,6 ÷ 0,3 = 2 potongan. Strategi yang baik bisa dipangkas setelah kamu paham polanya.</div>`;
    }
    el.innerHTML=`<p class="lbl" style="margin-top:0"><img src="assets/icon-compare.svg" width="22" height="22" alt="" style="vertical-align:middle;margin-right:6px">Tabel perbandingan <span class="muted">· Kriteria Evaluasi</span></p>
      <div class="tablewrap"><table class="cmp"><thead><tr><th scope="col">Kriteria</th><th scope="col">A (Desimal)</th><th scope="col">B (Pecahan)</th></tr></thead><tbody>${body}</tbody></table></div>
      ${st.phase===1?'<p class="tiny muted" style="margin-top:8px">Bintang: 1 = sulit, 3 = mudah atau jelas. Lihat kembali rencana dan hasil hitunganmu.</p>':''}
      ${phase2}`;
    el.querySelectorAll('button[data-row]').forEach(b=>b.addEventListener('click',()=>{
      if(st.phase>1||st.locked)return;
      const r=ROWS14.find(x=>x.id===b.dataset.row),col=b.dataset.col,v=+b.dataset.v;
      st.t[r.id][col]=r.kind==='tf'?v===1:v;delete st.status[r.id];ev('OnSubmitComparison(S14)');redraw();
    }));
    el.querySelectorAll('.num-in').forEach(i=>{
      i.addEventListener('input',()=>{st.t.langkah[i.dataset.f]=i.value;delete st.status.langkah;});
      i.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();onCheck();}});
    });
    el.querySelectorAll('[data-choice]').forEach(b=>b.addEventListener('click',()=>{if(st.locked)return;st.choice=b.dataset.choice;redraw();}));
    el.querySelectorAll('input[name=r14]').forEach(r=>r.addEventListener('change',()=>{st.reason=r.value;}));
  },
  check(){
    const st=this.st,t=st.t;
    if(st.phase===1){
      const miss=[];
      if(t.hasil.A===null||t.hasil.B===null)miss.push('Hasil benar');
      if(!String(t.langkah.A).trim()||!String(t.langkah.B).trim())miss.push('Jumlah langkah');
      if(!t.mudah.A||!t.mudah.B)miss.push('Kemudahan perhitungan');
      if(!t.jelas.A||!t.jelas.B)miss.push('Kejelasan alasan');
      if(t.konteks.A===null||t.konteks.B===null)miss.push('Kesesuaian konteks');
      if(miss.length)return{kind:'info',noCount:true,title:'Lengkapi semua baris dulu',text:'Baris yang masih kosong: '+miss.join(', ')+'.'};
      ev('OnSubmitComparison(S14)');
      const nA=parseNum(t.langkah.A),nB=parseNum(t.langkah.B);
      const s={},m={};
      s.hasil=(t.hasil.A===true&&t.hasil.B===true)?'ok':'bad';m.hasil='Kedua strategi menghasilkan 2 potongan, sama dengan jawaban yang benar.';
      s.langkah=(eq(nA,3)&&eq(nB,4))?'ok':'bad';m.langkah='Hitung langkah pada rencanamu: Strategi A punya 3 langkah, Strategi B punya 4 langkah karena ada langkah mengubah bentuk di awal.';
      s.mudah=(t.mudah.A>=t.mudah.B&&t.mudah.A>=2)?'ok':'bad';m.mudah='Strategi A memakai angka yang sudah berbentuk desimal, sedangkan B harus mengubah ke pecahan dulu. Mana yang lebih mudah?';
      s.jelas=(t.jelas.A>=2&&t.jelas.B>=2)?'ok':'bad';m.jelas='Kedua strategi punya alasan yang jelas di tiap langkah, jadi keduanya layak mendapat minimal 2 bintang.';
      s.konteks=(t.konteks.A===true&&t.konteks.B===true)?'ok':'bad';m.konteks='Kedua strategi cocok dengan konteks pita dalam meter, jadi keduanya sesuai.';
      st.status=s;
      const keys=ROWS14.map(r=>r.id),okN=keys.filter(k=>s[k]==='ok').length;
      if(st.first){S.vars.StrategyScore=okN*20;st.first=false;ev('CalculateStrategyScore()');}
      if(okN===5){st.phase=2;S.gate.compare=true;return{kind:'ok',title:'Tabel perbandingan tepat!',text:'Sekarang gunakan hasil perbandingan ini untuk memilih strategi yang paling efektif dan beri alasannya.'};}
      const first=keys.find(k=>s[k]!=='ok');
      return{kind:okN>=3?'part':'bad',title:`${okN} dari 5 baris sudah tepat`,text:m[first]};
    }
    if(!st.choice||!st.reason)return{kind:'info',noCount:true,title:'Pilih strategi dan alasan',text:'Pilih strategi yang paling efektif dan satu alasan, lalu periksa.'};
    S.vars.ComparisonChoice={choice:st.choice,reason:st.reason};
    if(st.reason==='r5')return{kind:'part',title:'Tidak apa-apa belum yakin',text:'Coba lihat kembali tabelmu: strategi mana yang langkahnya lebih sedikit dan tidak perlu mengubah bentuk angka dulu?'};
    if(st.choice==='A'&&st.reason==='r1'){ev('ShowImproveSuggestion()');return{kind:'ok',done:true,title:'Pilihan dan alasanmu tepat!',text:'Strategi A lebih efektif di sini: angka pada soal sudah desimal, jadi langkahnya lebih sedikit (3 berbanding 4).',extra:'Ide perbaikan ada di bawah tabel.'};}
    if(st.choice==='A'&&st.reason==='r3')return{kind:'part',title:'Pilihan tepat, alasan perlu diperkuat',text:'Cepat saja belum cukup sebagai alasan. Bandingkan juga jumlah langkah dan kesesuaian bentuk angka dengan soal.'};
    if(st.choice==='A')return{kind:'part',title:'Pilihan tepat, alasan belum cocok',text:'Pilih alasan yang menjelaskan mengapa A lebih cocok dengan soal ini.'};
    if(st.choice==='B')return{kind:'part',title:'Bisa dipakai, tetapi ada yang lebih efisien',text:'Strategi B juga benar, tetapi memerlukan 4 langkah dan mengubah angka desimal menjadi pecahan dulu. Bandingkan dengan Strategi A.'};
    return{kind:'part',title:'Keduanya benar, tetapi tidak sama efisien',text:'Hasil akhirnya sama, namun A memakai 3 langkah dan B memakai 4 langkah. Strategi mana yang lebih cocok dengan bentuk angka pada soal?'};
  },
  hint(l){
    const st=this.st;
    if(l<2)return 'Bandingkan strategi dari beberapa aspek: kesesuaian bentuk angka, jumlah langkah, kemudahan, dan alasan.';
    return st.phase===1?'Lihat kembali daftar langkah di rencanamu: Strategi A punya 3 langkah, Strategi B punya 4 langkah (ada langkah mengubah bentuk di awal).':'Angka pada soal sudah berbentuk desimal (2,4 dan 0,3). Strategi mana yang tidak perlu mengubah bentuk angka dulu?';
  }
},
/* ===== S15 ===== */
{
  id:'E6-S15',tag:'REFLECT',short:'Refleksi',title:'Refleksi Misi 3',stageHint:'Jawab tiga pertanyaan refleksi',gate:[],
  npc:'Mari refleksikan pengalamanmu di Misi 3! Tidak ada jawaban yang menghakimi.',
  npcDone:'Terima kasih sudah merefleksikannya. Strategy Forge Emblem kini milikmu.',
  instruction:'Jawab pertanyaan refleksi berikut dengan kata-katamu sendiri.',
  points(){return S.vars.Reflection_M3?({2:20,1:15,0:10})[S.vars.Reflection_M3.level]:10;},
  init(){this.st={q1:null,q2:null,q3:'',tries:0,locked:false};},
  render(el){
    const st=this.st,dis=st.locked?' disabled':'';
    const opts=(q,list)=>list.map(o=>`<label class="opt"><input type="radio" name="${q}" value="${o.id}"${st[q]===o.id?' checked':''}${dis}><span>${esc(o.t)}</span></label>`).join('');
    el.innerHTML=`
    <div class="recap" aria-label="Siklus strategi"><span>Pilih</span><i>→</i><span>Rencanakan</span><i>→</i><span>Laksanakan</span><i>→</i><span>Pantau</span><i>→</i><span>Bandingkan</span><i>→</i><span>Perbaiki</span></div>
    <fieldset class="qblock"><legend>1. ${Q1.p}</legend><div class="opts">${opts('q1',Q1.o)}</div></fieldset>
    <fieldset class="qblock"><legend>2. ${Q2.p}</legend><div class="opts">${opts('q2',Q2.o)}</div></fieldset>
    <div class="qblock2 qblock"><label class="qlegend" for="q3">3. Apa yang kamu pelajari tentang merencanakan, melaksanakan, dan mengevaluasi strategi?</label>
      <div class="starters">${['Aku belajar bahwa…','Sebelum menghitung, aku…','Kalau hasilnya tidak masuk akal, aku…'].map(t=>`<button type="button" data-s="${esc(t)}"${dis}>${esc(t)}</button>`).join('')}</div>
      <textarea id="q3" rows="4" placeholder="Tulis dengan kata-katamu sendiri"${dis}>${esc(st.q3)}</textarea></div>`;
    el.querySelectorAll('input[type=radio]').forEach(r=>r.addEventListener('change',()=>{st[r.name]=r.value;}));
    const ta=el.querySelector('#q3');
    ta.addEventListener('input',()=>{st.q3=ta.value;});
    el.querySelectorAll('.starters button').forEach(b=>b.addEventListener('click',()=>{ta.value=(ta.value?ta.value+' ':'')+b.dataset.s;st.q3=ta.value;ta.focus();}));
  },
  check(){
    const st=this.st;
    if(!st.q1||!st.q2||st.q3.trim().length<10)return{kind:'info',noCount:true,title:'Jawab ketiganya dulu',text:'Pilih satu jawaban untuk pertanyaan 1 dan 2, lalu tulis beberapa kata untuk pertanyaan 3.'};
    ev('OnSubmitReflection(S15)');
    const l1=Q1.o.find(o=>o.id===st.q1).lv,l2=Q2.o.find(o=>o.id===st.q2).lv,l3=q3level(st.q3),sum=l1+l2+l3;
    const level=sum>=5?2:sum>=3?1:0;
    if(level===0&&st.tries===0){
      st.tries=1;
      return{kind:'part',noCount:true,title:'Coba perjelas sedikit',text:'Coba tuliskan dengan kata-katamu sendiri: apa yang kamu lakukan sebelum, saat, dan sesudah menghitung? Kamu boleh mengubah jawaban.'};
    }
    S.vars.Reflection_M3={q1:st.q1,q2:st.q2,q3:st.q3.trim(),level};
    ev('SaveReflection(M3)');
    const T=[
      {t:'Refleksi tercatat',x:'Terima kasih sudah mencoba merumuskannya. Di misi berikutnya, coba sebut langkah perencanaan, pemantauan, dan perbandingan secara lebih spesifik.'},
      {t:'Refleksi yang baik',x:'Kamu sudah menangkap satu aspek penting dari strategi. Lain kali, tambahkan bagaimana memeriksa hasil dan membandingkan cara lain.'},
      {t:'Refleksi lengkap dan bermakna',x:'Kamu menjelaskan apa yang membuat strategi efektif dan kapan perlu diganti. Itulah inti berpikir strategis.'}
    ][level];
    return{kind:'ok',done:true,title:T.t,text:T.x};
  },
  hint(l){
    if(l<2)return 'Pikirkan kapan kamu merasa mudah memahami masalah: dengan gambar, tabel, rencana, atau pecahan, atau desimal?';
    return 'Ceritakan apa yang kamu lakukan sebelum menghitung (rencana), saat menghitung (memeriksa), dan sesudahnya (membandingkan strategi).';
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
  $('#chip-crystal').innerHTML=emblemSVG(n,18);
  $('#gate-crystal').className='gate-crystal'+(n>=5?' full':'');
  $('#gate-crystal').innerHTML=emblemSVG(n,72)+`<span>${S.gateM3?'Gerbang Misi 3 terbuka':'Strategy Forge Emblem: '+n+' dari 5 keping'}</span>`;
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
  S.i=i;S.mode='play';S.vars.E6_M3_Scene=i+11;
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
  if(i===4){S.gateM3=true;ev('SetGate_M3 = Complete');ev('ShowReward(StrategyForgeEmblem)');}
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
function restart(){S=fresh();load(0,true);}

/* ---------- hasil ---------- */
function analytics(){
  const v=S.vars;
  return {
    episode:'E6',mission:'M3',E6_M3_Scene:15,score:S.score,Gate_M3:S.gateM3?'Complete':'Open',
    StrategyChoice:v.StrategyChoice,StrategyPlan:v.StrategyPlan,StepResult:v.StepResult,MonitorOK:v.MonitorOK,
    ComparisonChoice:v.ComparisonChoice,StrategyScore:v.StrategyScore,
    scenes:SCENES.map((sc,i)=>({id:sc.id,revisi:S.rec[i].wrong,petunjuk:S.rec[i].hints,poin:S.rec[i].pts,detik:Math.round(S.rec[i].ms/1000)})),
    Reflection_M3:v.Reflection_M3?{level:['umum','singkat','lengkap'][v.Reflection_M3.level],q1:v.Reflection_M3.q1,q2:v.Reflection_M3.q2,q3:v.Reflection_M3.q3}:null,
    events:S.events
  };
}
function showResult(){
  S.mode='result';
  const stars=S.score>=85?3:S.score>=65?2:1;
  const revs=S.rec.reduce((a,r)=>a+r.wrong,0),hints=S.rec.reduce((a,r)=>a+r.hints,0),secs=Math.round(S.rec.reduce((a,r)=>a+r.ms,0)/1000);
  const mm=Math.floor(secs/60),ss=String(secs%60).padStart(2,'0');
  const lvl=S.vars.Reflection_M3?['umum','singkat','lengkap'][S.vars.Reflection_M3.level]:'-';
  const json=JSON.stringify(analytics(),null,2);
  $('#scene-tag').textContent='MISI SELESAI';
  $('#stage-hint').textContent='Strategy Forge Emblem didapat';
  $('#scene-id').textContent='MISI 3';
  $('#scene-count').textContent='selesai';
  $('#npc').textContent='Kamu merencanakan, melaksanakan, memantau, dan membandingkan strategi. Itu inti berpikir strategis.';
  $('#title').textContent='Misi 3 tuntas';
  $('#instruction').textContent='Bintang menunjukkan ketepatan dan kemandirian, bukan kecepatan.';
  setFeedback(null);
  renderChrome();
  $('#stage').innerHTML=`<div class="rv">
    ${emblemSVG(5,170)}
    <h3>Strategy Forge Emblem didapat</h3>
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
    <p class="muted">Strategi awal: <b>${S.vars.StrategyChoice||'-'}</b> · Skor perbandingan: <b>${S.vars.StrategyScore==null?'-':S.vars.StrategyScore}</b> · Kualitas refleksi: <b>${lvl}</b></p>
    <p><a class="ghost" href="../E6_M4/e6-m4.html">Lanjut ke Misi 4: The Citadel of Integrated Thinking →</a></p>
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
