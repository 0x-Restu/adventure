(function(){
'use strict';

/* ---------- helpers ---------- */
const $=(s,r)=>(r||document).querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const frac=(n,d)=>`<span class="fr" role="math" aria-label="${n} per ${d}"><i>${n}</i><i>${d}</i></span>`;
const mix=(w,n,d)=>`<span class="mix">${w}${frac(n,d)}</span>`;
const eq=(a,b)=>Math.abs(a-b)<1e-6;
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
let uid=0;
const reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- SVG assets ---------- */
function jugSVG(o){
  const total=4.5,top=36,bot=132,bh=bot-top;
  const remain=Math.max(0,o.remain),used=Math.max(0,o.used||0);
  const rh=bh*remain/total,uh=bh*used/total,id='jc'+(uid++);
  let ticks='';
  for(let k=1;k<=4;k++){const y=bot-bh*k/total;ticks+=`<line x1="24" x2="32" y1="${y}" y2="${y}" stroke="currentColor" stroke-opacity=".55"/><text x="20" y="${y+3}" text-anchor="end" font-size="8" fill="currentColor" fill-opacity=".7">${k}</text>`;}
  return `<svg viewBox="0 0 130 160" class="jug" role="img" aria-label="${esc(o.label||'Kendi jus')}">
    <defs><clipPath id="${id}"><rect x="24" y="${top}" width="62" height="${bh}" rx="14"/></clipPath>
    <linearGradient id="${id}g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffc766"/><stop offset="1" stop-color="#ff8a1f"/></linearGradient></defs>
    <rect x="34" y="24" width="42" height="14" rx="4" fill="none" stroke="currentColor" stroke-opacity=".7" stroke-width="2"/>
    <path d="M86 56 q26 0 26 24 q0 24 -26 24" fill="none" stroke="currentColor" stroke-opacity=".7" stroke-width="3" stroke-linecap="round"/>
    <g clip-path="url(#${id})">
      <rect x="24" y="${top}" width="62" height="${bh}" fill="rgba(255,255,255,.05)"/>
      <rect x="24" y="${bot-rh}" width="62" height="${rh}" fill="url(#${id}g)"/>
      ${used?`<rect x="24" y="${bot-rh-uh}" width="62" height="${uh}" fill="rgba(255,178,62,.16)" stroke="#ffb23e" stroke-width="1.5" stroke-dasharray="4 3"/>`:''}
    </g>
    <rect x="24" y="${top}" width="62" height="${bh}" rx="14" fill="none" stroke="currentColor" stroke-opacity=".85" stroke-width="2.5"/>
    ${ticks}
    <text x="55" y="152" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">${esc(o.caption||'')}</text>
  </svg>`;
}
function bottleSVG(full,delay){
  const id='bt'+(uid++),path='M13 24 L27 24 L27 30 Q35 34 35 44 L35 74 Q35 78 31 78 L9 78 Q5 78 5 74 L5 44 Q5 34 13 30 Z';
  return `<svg viewBox="0 0 40 84" class="bottle" aria-hidden="true">
    <defs><clipPath id="${id}"><path d="${path}"/></clipPath></defs>
    <g clip-path="url(#${id})">${full?`<rect class="liq" style="animation-delay:${delay}s" x="5" y="26" width="30" height="52" fill="#ff9f2e"/>`:''}</g>
    <path d="${path}" fill="none" stroke="currentColor" stroke-opacity=".85" stroke-width="2.5" stroke-linejoin="round"/>
    <rect x="12" y="14" width="16" height="8" rx="2" fill="${full?'#ffb23e':'currentColor'}" fill-opacity="${full?1:.4}"/>
  </svg>`;
}
const SHARDS=['50,4 12,38 50,38','50,4 88,38 50,38','12,38 50,38 30,74','88,38 50,38 70,74','50,38 70,74 50,116 30,74'];
function crystalSVG(n,size){
  const cols=['#7fe9ff','#a58cff','#ffb23e','#52e3a4','#ff9bd2'];
  return `<svg viewBox="0 0 100 120" width="${size}" height="${Math.round(size*1.2)}" class="crystal" role="img" aria-label="Integration Crystal: ${n} dari 5 keping menyala">${SHARDS.map((p,i)=>`<polygon points="${p}" fill="${i<n?cols[i]:'rgba(165,140,255,.14)'}" stroke="#8f86e8" stroke-width="2" stroke-linejoin="round"/>`).join('')}</svg>`;
}
function mapSVG(on){
  const c=on?'#ffb23e':'#6c63c9',f=on?'rgba(255,178,62,.14)':'rgba(165,140,255,.08)';
  const node=(x,y,t,s)=>`<rect x="${x-54}" y="${y-22}" width="108" height="44" rx="12" fill="${f}" stroke="${c}" stroke-width="2"/><text x="${x}" y="${y-3}" text-anchor="middle" font-size="12" font-weight="800" fill="currentColor">${t}</text><text x="${x}" y="${y+13}" text-anchor="middle" font-size="10" fill="currentColor" fill-opacity=".75">${s}</text>`;
  return `<svg viewBox="0 0 360 210" class="map" role="img" aria-label="Peta konsep: pecahan, desimal, operasi, dan konteks terhubung ke rantai penyelesaian${on?'':' (belum lengkap)'}">
    <path d="M180 105L70 40M180 105L290 40M180 105L70 170M180 105L290 170" stroke="${c}" stroke-width="2" ${on?'':'stroke-dasharray="5 5"'}/>
    ${node(70,40,'Pecahan','4½ · 2/3')}${node(290,40,'Operasi','× − ÷')}${node(70,170,'Desimal','0,25')}${node(290,170,'Konteks','banyak botol')}
    <circle cx="180" cy="105" r="38" fill="${f}" stroke="${c}" stroke-width="2.5"/>
    <text x="180" y="102" text-anchor="middle" font-size="12" font-weight="800" fill="currentColor">Sisa jus</text>
    <text x="180" y="117" text-anchor="middle" font-size="10" fill="currentColor" fill-opacity=".75">jadi botol</text>
  </svg>`;
}

/* ---------- state ---------- */
let S;
function fresh(){
  return {
    i:0,mode:'play',score:0,t0:Date.now(),
    done:[false,false,false,false,false],
    gate:{info:false,concept:false,network:false,integrated:false},
    gateM1:false,
    rec:[0,1,2,3,4].map(()=>({wrong:0,hints:0,pts:0,t0:Date.now(),ms:0})),
    vars:{E6_M1_Scene:0,InfoSelected:[],ConceptChoice:{},ConceptNetwork_OK:false,StepResult:[false,false,false,false],Reflection:null},
    events:[]
  };
}
function ev(n){S.events.push([n,Math.round((Date.now()-S.t0)/1000)]);}

/* ---------- placement helper (S02, S03) ---------- */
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

/* ---------- scene data ---------- */
const INFO=[
  {id:'total',ok:true,html:`Total jus: ${mix(4,1,2)} liter`,clue:'jumlah jus yang tersedia di awal'},
  {id:'warna',ok:false,html:'Warna jus: oranye'},
  {id:'bagian',ok:true,html:`Bagian yang digunakan: ${frac(2,3)} dari total`,clue:'bagian jus yang dipakai untuk kegiatan'},
  {id:'sisa',ok:true,html:'Sisa jus akan dituntaskan (dibotolkan)',clue:'jus yang masih tersisa'},
  {id:'bentuk',ok:false,html:'Botol berbentuk silinder'},
  {id:'botol',ok:true,html:'Ukuran satu botol: 0,25 liter',clue:'ukuran satu botol'},
  {id:'target',ok:true,html:'Yang ditanyakan: banyak botol penuh',clue:'pertanyaan akhir pada soal'}
];
const STEPS2=[
  {id:'a',html:`Menentukan jumlah jus yang digunakan (${frac(2,3)} dari ${mix(4,1,2)})`,ans:'kali'},
  {id:'b',html:'Menentukan sisa jus',ans:'kurang'},
  {id:'c',html:'Mengubah ke bentuk desimal (jika perlu)',ans:'konversi'},
  {id:'d',html:'Menentukan banyak botol (0,25 liter setiap botol)',ans:'bagi'}
];
const CONCEPTS=[
  {id:'bagi',t:'Pembagian (pengukuran)'},
  {id:'tambah',t:'Penjumlahan pecahan'},
  {id:'kali',t:'Perkalian pecahan'},
  {id:'konversi',t:'Konversi representasi'},
  {id:'kurang',t:'Pengurangan pecahan'}
];
const NODES=[
  {id:'n1',t:`Total jus ${mix(4,1,2)} L`,sub:'bahan awal'},
  {id:'n2',t:`Kalikan dengan ${frac(2,3)}`,sub:'hasilnya: jus yang digunakan'},
  {id:'n3',t:'Kurangkan dari total',sub:'hasilnya: sisa jus'},
  {id:'n4',t:'Ubah sisa ke desimal',sub:'agar sebentuk dengan ukuran botol'},
  {id:'n5',t:'Bagi dengan 0,25',sub:'hasilnya: banyak botol'}
];
const FLOW=['s1','s2','s3','s4','s5'].map((id,i)=>({id,ans:'n'+(i+1)}));
const POOL3=['n3','n5','n1','n4','n2'];
const REL=['total menjadi bahan yang dikalikan','jus yang digunakan menjadi pengurang','sisa disamakan bentuknya dengan ukuran botol','sisa menjadi bilangan yang dibagi'];
const inp=(k,f,val,dis,ph,mode)=>`<input class="num-in" type="text" inputmode="${mode||'text'}" autocomplete="off" id="in-${k}-${f}" data-k="${k}" data-f="${f}" data-key="in:${k}:${f}" value="${esc(val||'')}" placeholder="${ph}" aria-label="${ph}"${dis?' disabled':''}>`;
const STEP4=[
  {t:'Ubah pecahan campuran',expr:(k,v,d)=>`${mix(4,1,2)} = ${inp(k,'a',v.a,d,'pembilang','numeric')}<span class="slash">/</span>${inp(k,'b',v.b,d,'penyebut','numeric')}`},
  {t:'Jus yang digunakan',expr:(k,v,d)=>`${frac(2,3)} × ${frac(9,2)} = ${inp(k,'a',v.a,d,'hasil')} <span class="unit">liter</span>`},
  {t:'Sisa jus',expr:(k,v,d)=>`${frac(9,2)} − 3 = ${inp(k,'a',v.a,d,'hasil')} <span class="unit">liter</span>`},
  {t:'Banyak botol',expr:(k,v,d)=>`1,5 ÷ 0,25 = ${inp(k,'a',v.a,d,'hasil')} <span class="unit">botol</span>`}
];
const STEP_HINT=[
  'Untuk pecahan campuran: bilangan bulat × penyebut, tambah pembilang, penyebut tetap. Untuk 4½ itu (4 × 2 + 1) / 2.',
  'Kalikan pembilang dengan pembilang dan penyebut dengan penyebut: (2 × 9) / (3 × 2), lalu sederhanakan.',
  'Sisa = total − yang digunakan, yaitu 9/2 − 3. Samakan penyebutnya: 3 = 6/2.',
  '0,25 L = ¼ L, jadi 1 liter memuat 4 botol. Lanjutkan untuk 1,5 liter.'
];
const Q1={p:'Mengapa masalah ini tidak cukup diselesaikan dengan satu operasi?',o:[
  {id:'a',lv:2,t:'Ada beberapa pertanyaan kecil yang berurutan (jumlah terpakai, sisa, banyak botol), dan tiap pertanyaan butuh konsep yang berbeda.'},
  {id:'b',lv:1,t:'Karena ada pecahan dan desimal sekaligus, jadi harus diubah dulu.'},
  {id:'c',lv:0,t:'Karena soalnya panjang dan angkanya banyak.'}
]};
const Q2={p:'Bagaimana hasil dari satu tahap menjadi informasi untuk tahap berikutnya?',o:[
  {id:'a',lv:2,t:'Hasil tahap sebelumnya menjadi bahan tahap berikutnya, misalnya jus yang digunakan menjadi pengurang untuk mencari sisa, jadi urutannya tidak boleh tertukar.'},
  {id:'b',lv:1,t:'Hasilnya dicatat saja, lalu angkanya dipakai lagi di akhir.'},
  {id:'c',lv:0,t:'Tiap tahap berdiri sendiri, hasilnya tidak saling berhubungan.'}
]};
const KW=['hasil','tahap','konsep','pecahan','desimal','kali','bagi','kurang','urut','hubung','terkait','saling','masukan','langkah','operasi'];
function q3level(t){
  const s=t.toLowerCase();const kw=KW.filter(k=>s.includes(k)).length;
  if(s.trim().length>=40&&kw>=3)return 2;
  if(s.trim().length>=15&&kw>=1)return 1;
  return 0;
}

/* ---------- scenes ---------- */
const SCENES=[
{
  id:'E6-S01',tag:'EXPLORE',short:'Jelajah',title:'Jelajahi situasi multi-konsep',stageHint:'Ketuk kartu yang penting',gate:'info',
  npc:'Selamat datang di Integration Nexus! Masalah ini menyimpan banyak kepingan informasi. Pilih yang benar-benar kamu butuhkan.',
  npcDone:'Tepat. Menyaring informasi dulu membuat langkah berikutnya jauh lebih ringan.',
  instruction:'Baca masalahnya, lalu tandai semua kartu yang penting untuk menyelesaikannya: apa yang diketahui dan apa yang ditanyakan.',
  init(){this.st={sel:new Set(),locked:false};ev('OnStart(E6_M1_S01)');ev('ShowProblemText');},
  render(el){
    const st=this.st;
    el.innerHTML=`
    <div class="problem">
      <div class="problem-art">${jugSVG({remain:4.5,caption:'4½ L',label:'Kendi berisi 4½ liter jus'})}</div>
      <div class="problem-body">
        <p class="problem-text">Di pos kegiatan, tersedia ${mix(4,1,2)} liter jus. Sebanyak ${frac(2,3)} dari jus tersebut digunakan untuk kegiatan, sisa jus akan dituntaskan. Berapa botol penuh yang dapat dibuat dari sisa jus?</p>
        <span class="pill">Botol 0,25 L</span>
      </div>
    </div>
    <p class="lbl">Kartu informasi <span class="muted">· ketuk untuk menandai yang penting</span></p>
    <div class="infogrid">${INFO.map(c=>{
      const on=st.sel.has(c.id);
      const cls=(on?' on':'')+(st.locked?(c.ok?' good':' dim'):'');
      return `<button type="button" class="infocard${cls}" data-id="${c.id}" data-key="info:${c.id}" aria-pressed="${on}"${st.locked?' disabled':''}><span>${c.html}</span></button>`;
    }).join('')}</div>
    <p class="counter muted">Ditandai: <b>${st.sel.size}</b> kartu</p>`;
    el.querySelectorAll('.infocard').forEach(b=>b.addEventListener('click',()=>{
      const id=b.dataset.id;st.sel.has(id)?st.sel.delete(id):st.sel.add(id);ev('HighlightKeyword');redraw();
    }));
  },
  check(){
    const st=this.st;
    if(st.sel.size===0)return{kind:'info',noCount:true,title:'Mulai dari membaca',text:'Tandai dulu kartu yang menurutmu penting, lalu periksa.'};
    let good=0,bad=0;INFO.forEach(c=>{if(st.sel.has(c.id)){c.ok?good++:bad++;}});
    const miss=5-good;
    S.vars.InfoSelected=Array.from(st.sel);ev('SaveVar(InfoSelected)');
    if(miss===0&&bad===0)return{kind:'ok',done:true,title:'Informasi lengkap!',text:'Kamu menemukan lima kepingan penting: total, bagian yang digunakan, sisa, ukuran botol, dan yang ditanyakan. Dua kartu lain tidak memengaruhi hitungan.'};
    let t=`Kamu menemukan ${good} dari 5 informasi penting.`;
    if(bad)t+=` ${bad} kartu yang kamu pilih tidak memengaruhi hasil hitungan.`;
    if(miss)t+=' Masih ada yang terlewat.';
    t+=' Kamu boleh mengubah pilihan dan mencoba lagi.';
    return{kind:good>=1?'part':'bad',title:good>=3&&!bad?'Hampir lengkap':'Belum lengkap',text:t};
  },
  hint(l){
    const st=this.st;
    if(l<2)return 'Apa saja informasi yang kamu ketahui, dan apa yang ditanyakan? Coba pisahkan keduanya.';
    const m=INFO.find(c=>c.ok&&!st.sel.has(c.id));
    if(m)return `Ada informasi tentang ${m.clue} yang belum kamu tandai.`;
    return 'Cek kartu yang kamu pilih: apakah warna atau bentuk botol mengubah hasil hitungan?';
  }
},
{
  id:'E6-S02',tag:'IDENTIFY',short:'Konsep',title:'Kenali konsepnya',stageHint:'Pasangkan konsep ke tiap tahap',gate:'concept',
  npc:'Setiap tahap punya konsep yang cocok. Pasangkan konsep dengan tahap yang membutuhkannya.',
  npcDone:'Perhatikan: pecahan, desimal, dan beberapa operasi hadir sekaligus dalam satu masalah.',
  instruction:'Pilih konsep matematika yang relevan untuk setiap tahap. Ketuk kartu, lalu ketuk kotak tahapnya. Di komputer kamu juga bisa menyeret.',
  init(){this.st={place:{},sel:null,status:{},locked:false};},
  render(el){
    const st=this.st,placed=Object.values(st.place);
    const pool=CONCEPTS.filter(c=>!placed.includes(c.id));
    el.innerHTML=`
    <p class="lbl">Tahap penyelesaian <span class="muted">· satu konsep untuk tiap tahap</span></p>
    <div class="slots2">${STEPS2.map((s,i)=>{
      const c=st.place[s.id]&&CONCEPTS.find(x=>x.id===st.place[s.id]),stt=st.status[s.id]||'';
      const mark=stt==='ok'?' ✓':stt==='bad'?' ✕':'';
      return `<div class="slotrow"><div class="step-text"><span class="num">${i+1}</span><span>${s.html}</span></div>
      <button type="button" class="zone ${stt}${c?' filled':''}${st.sel&&!st.locked?' target':''}" data-slot="${s.id}" data-key="slot:${s.id}"${st.locked?' disabled':''}>${c?esc(c.t)+mark:'Letakkan konsep di sini'}</button></div>`;
    }).join('')}</div>
    <p class="lbl">Kartu konsep</p>
    <div class="pool" data-pool>${pool.map(c=>`<button type="button" class="concept${st.sel===c.id?' sel':''}" draggable="true" data-item="${c.id}" data-key="item:${c.id}"${st.locked?' disabled':''}>${esc(c.t)}</button>`).join('')||'<span class="muted">Semua kartu sudah dipasang. Ketuk sebuah kotak untuk melepas kartunya.</span>'}</div>`;
    bindPlacement(el,st,'OnDragDrop(ConceptCard)');
  },
  check(){
    const st=this.st,n=Object.keys(st.place).length;
    if(n<4)return{kind:'info',noCount:true,title:'Pasangkan semua tahap',text:n?'Masih ada tahap tanpa konsep. Pasangkan keempatnya, lalu periksa.':'Ketuk sebuah kartu konsep, lalu ketuk kotak tahap yang cocok.'};
    ev('CheckConceptMatch()');
    st.status={};let ok=0;
    STEPS2.forEach(s=>{const g=st.place[s.id]===s.ans;st.status[s.id]=g?'ok':'bad';if(g)ok++;});
    S.vars.ConceptChoice=Object.assign({},st.place);ev('GiveFeedback(Concept)');ev('SaveVar(ConceptChoice)');
    if(ok===4)return{kind:'ok',done:true,title:'Keempat konsep tepat!',text:'Perkalian, pengurangan, konversi, dan pembagian bekerja bersama. Tidak ada satu operasi pun yang cukup sendirian.'};
    const usedAdd=Object.values(st.place).includes('tambah');
    return{kind:ok>=2?'part':'bad',title:`${ok} dari 4 pasangan tepat`,text:usedAdd?'Kartu Penjumlahan pecahan dipakai di salah satu tahap. Cek: adakah tahap yang benar-benar menggabungkan dua jumlah?':'Tinjau pasangan yang bertanda ✕. Tanyakan: tahap ini menggabungkan, mengambil bagian, mengubah bentuk, atau memuat berulang?'};
  },
  hint(l){
    if(l<2)return 'Untuk tiap tahap, tanyakan: operasinya menggabungkan, mengambil, mengubah bentuk, atau memuat berulang?';
    return '"2/3 dari 4½" berarti dikali. "Berapa kali 0,25 muat di sisa?" adalah pembagian. "Sisa" berarti mengambil bagian yang sudah dipakai.';
  }
},
{
  id:'E6-S03',tag:'BUILD',short:'Jaringan',title:'Bangun jaringan konsep',stageHint:'Susun urutan tahap',gate:'network',
  npc:'Sekarang susun urutannya. Hasil satu tahap akan menjadi bahan untuk tahap berikutnya.',
  npcDone:'Peta konsepmu menyala. Semua konsep kini punya tempat dalam satu alur.',
  instruction:'Susun hubungan antar-konsep dalam alur penyelesaian. Ketuk kartu tahap, lalu ketuk nomor urutnya. Di komputer kamu juga bisa menyeret.',
  init(){this.st={place:{},sel:null,status:{},locked:false};},
  render(el){
    const st=this.st,placed=Object.values(st.place);
    const pool=POOL3.filter(id=>!placed.includes(id)).map(id=>NODES.find(n=>n.id===id));
    el.innerHTML=`<div class="two">
    <div>
      <p class="lbl">Alur penyelesaian</p>
      <div class="flow">${FLOW.map((s,i)=>{
        const n=st.place[s.id]&&NODES.find(x=>x.id===st.place[s.id]),stt=st.status[s.id]||'';
        const mark=stt==='ok'?' ✓':stt==='bad'?' ✕':'';
        const slot=`<button type="button" class="fslot ${stt}${n?' filled':''}${st.sel&&!st.locked?' target':''}" data-slot="${s.id}" data-key="slot:${s.id}"${st.locked?' disabled':''}>${n?`<b>${n.t}${mark}</b><small>${n.sub}</small>`:`<span class="ph">Tahap ${i+1}: letakkan kartu</span>`}</button>`;
        const arrow=i<4?`<div class="arrow" aria-hidden="${st.locked?'false':'true'}">↓ <small>${st.locked?REL[i]:''}</small></div>`:'';
        return slot+arrow;
      }).join('')}</div>
    </div>
    <div>
      <p class="lbl">Kartu tahap</p>
      <div class="pool col" data-pool>${pool.map(n=>`<button type="button" class="concept${st.sel===n.id?' sel':''}" draggable="true" data-item="${n.id}" data-key="item:${n.id}"${st.locked?' disabled':''}>${n.t}<small>${n.sub}</small></button>`).join('')||'<span class="muted">Semua kartu sudah dipasang.</span>'}</div>
      <p class="lbl">Peta konsep</p>
      ${mapSVG(st.locked)}
    </div></div>`;
    bindPlacement(el,st,'OnBuildFlow');
  },
  check(){
    const st=this.st,n=Object.keys(st.place).length;
    if(n<5)return{kind:'info',noCount:true,title:'Lengkapi alurnya',text:'Isi kelima tahap dulu, lalu periksa. Kartu boleh dipindah kapan saja.'};
    ev('CheckFlowSequence');
    st.status={};let ok=0;
    FLOW.forEach(s=>{const g=st.place[s.id]===s.ans;st.status[s.id]=g?'ok':'bad';if(g)ok++;});
    if(ok===5){S.vars.ConceptNetwork_OK=true;ev('ShowConceptMap');ev('SaveVar(ConceptNetwork_OK)');return{kind:'ok',done:true,title:'Alur terhubung!',text:'Setiap hasil menjadi bahan tahap berikutnya, jadi urutannya memang tidak bisa tertukar.'};}
    const k=FLOW.findIndex(s=>st.status[s.id]==='bad')+1;
    return{kind:ok>=3?'part':'bad',title:`${ok} dari 5 tahap sudah tepat`,text:`Tahap ${k} perlu ditinjau lagi. Tanyakan: hasil apa yang menjadi bahan di tahap ini, dan dari tahap mana datangnya?`};
  },
  hint(l){
    if(l<2)return 'Hubungkan setiap tahap: hasil apa yang menjadi bahan untuk tahap berikutnya?';
    return 'Mulai dari bahan awal. Sebelum bisa mencari sisa, kamu harus tahu dulu berapa jus yang sudah digunakan. Botol baru bisa dihitung setelah sisa diketahui.';
  }
},
{
  id:'E6-S04',tag:'SOLVE',short:'Rantai',title:'Selesaikan rantai yang terhubung',stageHint:'Hitung tahap demi tahap',gate:'integrated',
  npc:'Saatnya menghitung sepanjang rantai yang sudah kamu susun. Periksa tiap tahap sebelum lanjut.',
  npcDone:'Rantaimu utuh. Enam botol penuh, dan setiap angkanya punya asal-usul.',
  instruction:'Selesaikan perhitungan sesuai alur. Isi kotak yang menyala, lalu periksa. Kamu bisa merevisi jawaban sampai benar.',
  points(rec){return Math.max(8,20-2*rec.wrong-2*Math.min(rec.hints,2));},
  init(){this.st={step:0,vals:[{a:'',b:''},{a:''},{a:''},{a:''}],locked:false,focusNext:true};},
  render(el){
    const st=this.st;
    const steps=STEP4.map((s,k)=>{
      const state=st.locked||k<st.step?'done':(k===st.step?'now':'wait');
      return `<div class="step ${state}"><div class="step-h"><span class="num">${k+1}</span><b>${s.t}</b><span class="badge">${state==='done'?'Benar ✓':state==='now'?'Sekarang':'Terkunci'}</span></div><div class="expr">${s.expr(k,st.vals[k],state!=='now')}</div></div>`;
    }).join('');
    const used=st.step>=2,fin=st.step>=4;
    const cap=st.step>=3?'sisa 1,5 L':used?'terpakai 3 L':'4½ L';
    el.innerHTML=`<div class="two">
      <div><p class="lbl">Rantai perhitungan <span class="muted">· satu tahap, lalu periksa</span></p><div class="steps4">${steps}</div></div>
      <div class="result-card">
        <p class="lbl" style="margin-top:0">Hasil akhir</p>
        <div class="jugwrap">${jugSVG({remain:used?1.5:4.5,used:used?3:0,caption:cap,label:'Kendi jus: '+cap})}</div>
        <div class="bottles">${[0,1,2,3,4,5].map(i=>bottleSVG(fin,i*0.12)).join('')}</div>
        <p class="big">${fin?'6 botol penuh':'… botol'}</p>
        <p class="tiny muted">Botol 0,25 L</p>
      </div></div>`;
    el.querySelectorAll('.num-in').forEach(i=>{
      i.addEventListener('input',()=>{st.vals[+i.dataset.k][i.dataset.f]=i.value;ev('OnInputAnswer(Step'+(+i.dataset.k+1)+')');});
      i.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();onCheck();}});
    });
    if(st.focusNext&&!st.locked){st.focusNext=false;const n=el.querySelector('.num-in:not([disabled])');if(n)n.focus({preventScroll:true});}
  },
  check(){
    const st=this.st,k=st.step,v=st.vals[k];
    const miss={kind:'info',noCount:true,title:'Isi jawabanmu dulu',text:'Ketik hasilnya pada kotak yang menyala, lalu periksa.'};
    const fmt={kind:'bad',noCount:true,title:'Bentuknya belum sesuai',text:'Tulis jawaban sebagai bilangan, misalnya 2,5 atau 5/2.'};
    let ok=false,pass='',msg='';
    ev('CheckCalculation()');
    if(k===0){
      if(!v.a.trim()||!v.b.trim())return miss;
      const p=parseNum(v.a),q=parseNum(v.b);
      if(isNaN(p)||isNaN(q)||q===0)return fmt;
      if(eq(p/q,4.5)){ok=true;pass=(p===9&&q===2)?'4 × 2 + 1 = 9, penyebut tetap 2. Jadi 4½ = 9/2.':'Nilainya sama dengan 4½. Bentuk paling sederhananya adalah 9/2.';}
      else msg=(p===8&&q===2)?'8/2 sama dengan 4, jadi ½ yang menempel pada 4 belum terhitung. Coba: bilangan bulat × penyebut, lalu tambahkan pembilang.':STEP_HINT[0];
    }else{
      if(!v.a.trim())return miss;
      const x=parseNum(v.a);if(isNaN(x))return fmt;
      const target=[0,3,1.5,6][k];
      if(eq(x,target)){
        ok=true;
        pass=['','Dua pertiga dari 4½ liter = 3 liter jus digunakan. Hasil ini menjadi pengurang di tahap berikutnya.','Sisanya 1,5 liter (sama dengan 3/2). Hasil ini menjadi bilangan yang dibagi.','1,5 ÷ 0,25 = 6. Sisa jus cukup untuk 6 botol penuh.'][k];
      }else if(k===1){
        msg=eq(x,6.75)?'Dua pertiga dari 4½ berarti dikali 2/3. Kamu tampaknya memakai 3/2.':eq(x,1.5)?'Hasil itu sama dengan 4½ ÷ 3. "Dua pertiga dari" berarti bagi 3 lalu kali 2.':STEP_HINT[1];
      }else if(k===2){
        msg=eq(x,7.5)?'Itu hasil menjumlahkan. "Sisa" berarti total dikurangi bagian yang sudah digunakan.':eq(x,3)?'3 liter adalah jus yang digunakan. Sisa = total − yang digunakan.':STEP_HINT[2];
      }else{
        msg=eq(x,0.375)?'Kamu mengalikan. Pertanyaannya: berapa kali 0,25 muat di dalam 1,5? Itu pembagian.':(eq(x,4)||eq(x,5))?'Hampir. Satu liter memuat berapa botol 0,25 L? Lalu bagaimana dengan 1,5 liter?':STEP_HINT[3];
      }
    }
    if(!ok)return{kind:'bad',title:`Tahap ${k+1} belum tepat`,text:msg};
    S.vars.StepResult[k]=true;st.step++;st.focusNext=true;ev('ShowStepFeedback()');ev('UpdateVarProgress(M1)');
    if(k===3)return{kind:'ok',done:true,title:'Tahap 4 benar: 6 botol penuh!',text:pass};
    return{kind:'ok',title:`Tahap ${k+1} benar`,text:pass+' Lanjut ke tahap '+(k+2)+'.'};
  },
  hint(l){
    const k=this.st.step;
    if(l<2)return 'Hasil tahap sebelumnya adalah bahan tahap ini. Apa yang sudah kamu punya sekarang, dan operasi apa yang menghubungkannya?';
    return STEP_HINT[Math.min(k,3)];
  }
},
{
  id:'E6-S05',tag:'REFLECT',short:'Refleksi',title:'Refleksi Misi 1',stageHint:'Jawab tiga pertanyaan refleksi',gate:null,
  npc:'Misi hampir selesai. Ceritakan bagaimana konsep-konsep tadi bekerja bersama.',
  npcDone:'Terima kasih sudah merefleksikannya. Kristal integrasi kini milikmu.',
  instruction:'Jawab pertanyaan refleksi berikut. Tidak ada jawaban yang menghakimi; tuliskan yang benar-benar kamu pikirkan.',
  points(){return S.vars.Reflection?({2:20,1:15,0:10})[S.vars.Reflection.level]:10;},
  init(){this.st={q1:null,q2:null,q3:'',tries:0,locked:false};},
  render(el){
    const st=this.st,dis=st.locked?' disabled':'';
    const opts=(q,list)=>list.map(o=>`<label class="opt"><input type="radio" name="${q}" value="${o.id}"${st[q]===o.id?' checked':''}${dis}><span>${esc(o.t)}</span></label>`).join('');
    el.innerHTML=`
    <div class="recap" aria-label="Rantai penyelesaian"><span>${mix(4,1,2)} L</span><i>→</i><span>× ${frac(2,3)}</span><i>→</i><span>−</span><i>→</i><span>desimal</span><i>→</i><span>÷ 0,25</span><i>→</i><span>6 botol</span></div>
    <fieldset class="qblock"><legend>1. ${Q1.p}</legend><div class="opts">${opts('q1',Q1.o)}</div></fieldset>
    <fieldset class="qblock"><legend>2. ${Q2.p}</legend><div class="opts">${opts('q2',Q2.o)}</div></fieldset>
    <div class="qblock2 qblock"><label class="qlegend" for="q3">3. Apa yang kamu pelajari tentang menghubungkan beberapa konsep?</label>
      <div class="starters">${['Aku belajar bahwa…','Pecahan dan desimal saling…','Lain kali aku akan…'].map(t=>`<button type="button" data-s="${esc(t)}"${dis}>${esc(t)}</button>`).join('')}</div>
      <textarea id="q3" rows="4" placeholder="Tulis dengan kata-katamu sendiri"${dis}>${esc(st.q3)}</textarea></div>`;
    el.querySelectorAll('input[type=radio]').forEach(r=>r.addEventListener('change',()=>{st[r.name]=r.value;}));
    const ta=el.querySelector('#q3');
    ta.addEventListener('input',()=>{st.q3=ta.value;});
    el.querySelectorAll('.starters button').forEach(b=>b.addEventListener('click',()=>{ta.value=(ta.value?ta.value+' ':'')+b.dataset.s;st.q3=ta.value;ta.focus();}));
  },
  check(){
    const st=this.st;
    if(!st.q1||!st.q2||st.q3.trim().length<10)return{kind:'info',noCount:true,title:'Jawab ketiganya dulu',text:'Pilih satu jawaban untuk pertanyaan 1 dan 2, lalu tulis beberapa kata untuk pertanyaan 3.'};
    ev('OnSubmitReflection');
    const l1=Q1.o.find(o=>o.id===st.q1).lv,l2=Q2.o.find(o=>o.id===st.q2).lv,l3=q3level(st.q3),sum=l1+l2+l3;
    const level=sum>=5?2:sum>=3?1:0;
    if(level===0&&st.tries===0){
      st.tries=1;
      return{kind:'part',noCount:true,title:'Coba perjelas sedikit',text:'Coba tuliskan dengan kata-katamu sendiri: bagaimana beberapa konsep bekerja bersama dalam masalah ini? Sebut dua konsep dan hubungan antar-tahapnya. Kamu boleh mengubah jawaban.'};
    }
    S.vars.Reflection={q1:st.q1,q2:st.q2,q3:st.q3.trim(),level:['umum','singkat','lengkap'][level]};
    S.vars.Reflection.level=level;
    ev('SaveReflection(M1)');
    const T=[
      {t:'Refleksi tercatat',x:'Terima kasih sudah mencoba merumuskannya. Di misi berikutnya, coba sebut konsep dan hubungan antar-tahapnya secara lebih spesifik.'},
      {t:'Refleksi yang baik',x:'Kamu sudah menangkap satu aspek penting. Lain kali, tambahkan bagaimana hasil satu tahap dipakai oleh tahap berikutnya.'},
      {t:'Refleksi lengkap dan bermakna',x:'Kamu menjelaskan mengapa beberapa konsep dibutuhkan dan bagaimana hasil tiap tahap saling terhubung. Itulah inti berpikir terpadu.'}
    ][level];
    return{kind:'ok',done:true,title:T.t,text:T.x};
  },
  hint(l){
    if(l<2)return 'Coba tuliskan dengan kata-katamu sendiri: bagaimana beberapa konsep bekerja bersama dalam masalah ini?';
    return 'Sebut dua konsep (misalnya perkalian pecahan dan pembagian), lalu jelaskan hasil mana yang dipakai di tahap berikutnya.';
  }
}
];

/* ---------- engine ---------- */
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
  $('#chip-crystal').innerHTML=crystalSVG(n,16);
  $('#gate-crystal').className='gate-crystal'+(n>=5?' full':'');
  $('#gate-crystal').innerHTML=crystalSVG(n,56)+`<span>${S.gateM1?'Gerbang Misi 1 terbuka':'Integration Crystal: '+n+' dari 5 keping'}</span>`;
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
  S.i=i;S.mode='play';S.vars.E6_M1_Scene=i+1;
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
  if(i===4){S.gateM1=true;ev('SetGate_M1 = Complete');ev('ShowReward(IntegrationCrystal)');}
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
  let extra='';
  if(r.kind!=='ok'&&!r.noCount&&rec.wrong>=2)extra='Petunjuk: '+sc.hint(rec.wrong>=3?2:1);
  setFeedback({kind:r.kind==='info'?'hint':r.kind,title:r.title,text:r.text,extra});
  if(r.done){complete(r);return;}
  redraw();
}
function onHint(){
  const i=S.i,sc=SCENES[i],rec=S.rec[i];
  if(S.done[i])return;
  rec.hints++;
  setFeedback({kind:'hint',title:'Petunjuk',text:sc.hint(Math.min(rec.hints,2))});
}
function next(){if(S.i<4)load(S.i+1,true);else showResult();}
function restart(){S=fresh();ev('OnStart(E6_M1_S01)');load(0,true);}

/* ---------- result ---------- */
function analytics(){
  const v=S.vars;
  return {
    episode:'E6',mission:'M1',E6_M1_Scene:5,score:S.score,Gate_M1:S.gateM1?'Complete':'Open',
    InfoSelected:v.InfoSelected,ConceptChoice:v.ConceptChoice,ConceptNetwork_OK:v.ConceptNetwork_OK,StepResult:v.StepResult,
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
  $('#stage-hint').textContent='Integration Crystal didapat';
  $('#scene-id').textContent='MISI 1';
  $('#scene-count').textContent='selesai';
  $('#npc').textContent='Kamu mengoordinasikan pecahan, desimal, operasi, dan konteks dalam satu rantai. Itu inti berpikir terpadu.';
  $('#title').textContent='Misi 1 tuntas';
  $('#instruction').textContent='Bintang menunjukkan ketepatan dan kemandirian, bukan kecepatan.';
  setFeedback(null);
  renderChrome();
  $('#stage').innerHTML=`<div class="rv">
    ${crystalSVG(5,110)}
    <h3>Integration Crystal didapat</h3>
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
    <p><a class="ghost" href="../E6_M2/e6-m2.html">Lanjut ke Misi 2: The Labyrinth of Representations →</a></p>
    <button class="ghost" id="btn-copy" type="button">Salin data analitik</button>
    <textarea id="json-out" readonly hidden aria-label="Data analitik">${esc(json)}</textarea>
  </div>`;
  $('#btn-copy').addEventListener('click',async()=>{
    const b=$('#btn-copy'),ta=$('#json-out');
    try{await navigator.clipboard.writeText(json);b.textContent='Tersalin';}
    catch(e){ta.hidden=false;ta.focus();ta.select();b.textContent='Salin manual dari kotak di bawah';}
  });
}

/* ---------- boot ---------- */
$('#btn-check').addEventListener('click',onCheck);
$('#btn-hint').addEventListener('click',onHint);
$('#btn-restart').addEventListener('click',restart);
function start(){S=fresh();load(0,false);}
start();
})();
