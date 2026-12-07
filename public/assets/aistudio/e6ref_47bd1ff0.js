(function(){
'use strict';

/* ---------- pembantu ---------- */
const $=(s,r)=>(r||document).querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const N=10;
const radios=(name,list,sel,dis)=>list.map(o=>`<label class="opt"><input type="radio" name="${name}" value="${o.id}" data-key="${name}:${o.id}"${sel===o.id?' checked':''}${dis}><span>${esc(o.t)}</span></label>`).join('');
const checks=(name,list,sel,dis)=>list.map(o=>`<label class="opt"><input type="checkbox" name="${name}" value="${o.id}" data-key="${name}:${o.id}"${sel.includes(o.id)?' checked':''}${dis}><span>${esc(o.t)}</span></label>`).join('');
const stars=(name,val,dis,label)=>`<div class="starin" role="radiogroup" aria-label="${esc(label)}">${[1,2,3,4,5].map(n=>`<button type="button" class="sb${n<=val?' on':''}" data-name="${name}" data-v="${n}" data-key="star:${name}:${n}" role="radio" aria-checked="${n===val}" aria-label="${n} dari 5 bintang"${dis}>★</button>`).join('')}</div>`;
const lvlOf=(sum,n)=>{const r=sum/(2*n);return r>=.8?2:r>=.5?1:0;};
const words=t=>String(t||'').trim().split(/\s+/).filter(Boolean).length;
const LVNAME=['Perlu diperkuat','Cukup','Kuat'];

/* ---------- SVG: mahkota dan jembatan model ---------- */
const JC=['#ff7a3d','#f4c04e','#52e3a4','#8fc2ff','#c59bff'];
function crownSVG(n,size){
  const lit=Math.floor(n/2);/* 10 adegan = 5 permata */
  const tips=[[14,30],[37,52],[60,18],[83,52],[106,30]],xs=[24,42,60,78,96];
  const jew=xs.map((x,i)=>`<circle cx="${x}" cy="72" r="7.5" fill="${i<lit?JC[i]:'rgba(244,192,78,.12)'}" stroke="#f4c04e" stroke-width="2"/>`).join('');
  const tp=tips.map(t=>`<circle cx="${t[0]}" cy="${t[1]}" r="5" fill="${n>=N?'#f4c04e':'#2b1d52'}" stroke="#f4c04e" stroke-width="2"/>`).join('');
  return `<svg viewBox="0 0 120 100" width="${size}" height="${Math.round(size*.83)}" class="crown" role="img" aria-label="Integrated Thinking Crown: ${lit} dari 5 permata menyala"><path d="M10 86 L14 30 L37 52 L60 18 L83 52 L106 30 L110 86Z" fill="rgba(244,192,78,${n>=N?.55:.12})" stroke="#f4c04e" stroke-width="3" stroke-linejoin="round"/><rect x="10" y="80" width="100" height="10" rx="3" fill="${n>=N?'#f4c04e':'rgba(244,192,78,.2)'}" stroke="#f4c04e" stroke-width="2"/>${tp}${jew}</svg>`;
}
function bridgeSVG(){
  const box=(x,t,s,c)=>`<rect x="${x}" y="14" width="150" height="62" rx="12" fill="#100a20" stroke="${c}" stroke-width="2.5"/><text x="${x+75}" y="40" text-anchor="middle" font-size="14" fill="currentColor">${t}</text><text x="${x+75}" y="60" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor" fill-opacity=".75">${s}</text>`;
  const arr=(x,t)=>`<path d="M${x} 45H${x+34}" stroke="#f4c04e" stroke-width="2.5"/><polygon points="${x+34},39 ${x+46},45 ${x+34},51" fill="#f4c04e"/><text x="${x+22}" y="34" text-anchor="middle" font-size="10" fill="currentColor" fill-opacity=".8">${t}</text>`;
  return `<svg viewBox="0 0 560 124" class="bridge" role="img" aria-label="Situasi nyata diwakili oleh model matematika, model dihitung menjadi penyelesaian, lalu penyelesaian ditafsirkan kembali ke situasi nyata">${box(10,'Situasi nyata','jus 7,5 L, tiga wilayah','#46dcc8')}${arr(160,'diwakili')}${box(205,'Model matematika','batang, rasio, operasi','#f4c04e')}${arr(355,'dihitung')}${box(400,'Penyelesaian','hitung dan periksa','#8fc2ff')}<path d="M475 78 V100 H85 V80" fill="none" stroke="#c59bff" stroke-width="2.2" stroke-dasharray="6 5"/><polygon points="79,82 91,82 85,74" fill="#c59bff"/><text x="280" y="116" text-anchor="middle" font-size="11" fill="currentColor" fill-opacity=".85">ditafsirkan kembali ke situasi nyata</text></svg>`;
}

/* ---------- state ---------- */
let S;
function fresh(){
  return {
    i:0,mode:'play',score:0,t0:Date.now(),
    done:Array(N).fill(false),
    gate:{connect:false,rep:false,model:false,strategy:false,reason:false,integrate:false},
    gateE6:false,
    rec:Array.from({length:N},()=>({wrong:0,hints:0,pts:0,level:null,t0:Date.now(),ms:0})),
    vars:{E6_R_Scene:0,ConceptReflect:null,RepReflect:null,ModelReflect:null,StrategyReflect:null,ReasonReflect:null,ThinkingFlow:null,ChallengeName:null,ChallengeReason:null,ConfidencePre:null,ConfidencePost:null,ConfidenceChange:null,FinalFeeling:null,Readiness:null,Improved:[]},
    events:[]
  };
}
function ev(n){S.events.push([n,Math.round((Date.now()-S.t0)/1000)]);}

/* hasil penilaian: refleksi boleh diperkuat satu kali, lalu selalu dicatat */
function assess(st,level,T){
  st.tries=(st.tries||0)+1;
  S.rec[S.i].level=level;
  const L=T[level];
  if(level===2||st.tries>=2)return{kind:'ok',done:true,level,title:L[0],text:L[1]};
  return{kind:'part',level,title:L[0],text:L[1]+' Kamu boleh memperkuat jawabanmu lalu periksa lagi.'};
}
const info=(title,text)=>({kind:'info',noCount:true,title,text});

/* ---------- data adegan ---------- */
const MISI=[
  {id:'m1',n:'Misi 1 · Nexus of Mathematical Connections',t:'Menghubungkan pecahan, desimal, dan operasi hitung.'},
  {id:'m2',n:'Misi 2 · Labyrinth of Representations',t:'Memilih dan mengganti representasi sesuai tujuan.'},
  {id:'m3',n:'Misi 3 · Forge of Integrated Strategies',t:'Menyusun, memilih, dan membandingkan strategi.'},
  {id:'m4',n:'Misi 4 · Citadel of Integrated Thinking',t:'Memadukan semuanya lalu memvalidasi solusi.'}
];
const READY=[{id:'siap',t:'Siap merefleksikan'},{id:'ragu',t:'Masih ragu'},{id:'fokus',t:'Kurang fokus'}];
const CONCEPTS=[
  {id:'c1',ok:1,t:'Perkalian pecahan'},
  {id:'c2',ok:1,t:'Pembagian pecahan'},
  {id:'c3',ok:1,t:'Pecahan dan desimal'},
  {id:'c4',ok:1,t:'Operasi hitung'},
  {id:'c5',ok:1,t:'Hubungan antaroperasi'},
  {id:'c6',t:'Luas lingkaran'},
  {id:'c7',t:'Bilangan prima'},
  {id:'c8',t:'Hafalan langkah tanpa makna'}
];
const LINK=[
  {id:'a',lv:2,t:'Dalam satu masalah, beberapa konsep dipakai bergantian: pecahan dan desimal menyatakan nilai yang sama, dan perkalian serta pembagian saling berkebalikan.'},
  {id:'b',lv:1,t:'Setiap konsep dipakai sendiri-sendiri pada soal yang berbeda.'},
  {id:'c',lv:0,t:'Konsep tidak perlu dihubungkan, cukup hafal langkahnya.'}
];
const REPS=[{id:'pec',t:'Pecahan'},{id:'des',t:'Desimal'},{id:'vis',t:'Visual (batang atau area)'},{id:'gar',t:'Garis bilangan'},{id:'sim',t:'Simbol'}];
const GOALS=[
  {id:'g1',t:'Melihat bagian dari suatu keseluruhan, misalnya 2/5 dari 7,5 L jus.',ok:['vis']},
  {id:'g2',t:'Menempatkan 3/4 dan 0,8 untuk dibandingkan mana yang lebih besar.',ok:['gar']},
  {id:'g3',t:'Menuliskan langkah hitung secara ringkas, misalnya 2/5 × 7,5 = 3,0.',ok:['sim','pec']}
];
const WHYREP=[
  {id:'a',lv:2,t:'Setiap representasi menonjolkan hal yang berbeda, jadi memilih yang sesuai tujuan membuat masalah lebih jelas.'},
  {id:'b',lv:1,t:'Satu representasi yang kukuasai sudah cukup untuk semua soal.'},
  {id:'c',lv:0,t:'Representasi hanya hiasan dan tidak memengaruhi cara berpikir.'}
];
const ROLE_START=['Model membantu aku…','Tanpa model, aku…','Model menghubungkan situasi dengan…'];
const BUKTI=[
  {id:'a',lv:2,t:'Sisa jus 4,5 L dibagi menurut rasio 3 : 2 : 1, jadi A mendapat 3/6 × 4,5 = 2,25 L.'},
  {id:'b',lv:1,t:'Aku menghitungnya memakai kalkulator.'},
  {id:'c',lv:0,t:'Wilayah A pasti paling banyak karena namanya huruf pertama.'}
];
const ALASAN=[
  {id:'a',lv:0,t:'Hasilnya pasti benar karena aku sudah yakin.'},
  {id:'b',lv:2,t:'A mendapat 3 dari 6 bagian, dan hasilnya bisa diperiksa ulang: 2,25 + 1,5 + 0,75 = 4,5 L, sama dengan sisa jus.'},
  {id:'c',lv:1,t:'Angkanya terlihat masuk akal.'}
];
const KENAPA=[
  {id:'a',lv:1,t:'Supaya jawabanku terlihat lebih panjang.'},
  {id:'b',lv:2,t:'Supaya orang lain dan aku sendiri dapat memeriksa, dan kesalahan lebih mudah ditemukan.'},
  {id:'c',lv:0,t:'Alasan dan bukti tidak perlu kalau hasilnya benar.'}
];
const STRAT_CRIT=[{id:'ef',t:'Efektif (cepat dan tidak bertele-tele)'},{id:'ak',t:'Akurat (hasilnya tepat)'},{id:'ko',t:'Sesuai konteks soal'}];
const STRATS={
  A:{t:'Strategi A',d:'Hitung 2/5 × 7,5 = 3,0 L, kurangkan untuk mendapat sisa 4,5 L, lalu bagi sisa menurut rasio 3 : 2 : 1.',ok:{ef:1,ak:1,ko:1}},
  B:{t:'Strategi B',d:'Bagi 7,5 L sama rata untuk tiga wilayah.',ok:{ef:1,ak:0,ko:0}}
};
const FLOW=[
  {id:'f1',t:'Pahami masalah'},{id:'f2',t:'Hubungkan konsep'},{id:'f3',t:'Pilih representasi'},{id:'f4',t:'Bangun model'},
  {id:'f5',t:'Tentukan strategi'},{id:'f6',t:'Hitung dan jelaskan'},{id:'f7',t:'Validasi hasil'},{id:'f8',t:'Ambil keputusan'}
];
const FLOW_START=['f8','f6','f1','f7','f4','f2','f5','f3'];
const TANT=[
  {id:'t1',t:'Memahami masalah'},{id:'t2',t:'Menentukan konsep'},{id:'t3',t:'Memilih representasi'},{id:'t4',t:'Membuat model'},
  {id:'t5',t:'Memilih strategi'},{id:'t6',t:'Memberi alasan'},{id:'t7',t:'Memvalidasi hasil'},{id:'t8',t:'Lainnya'}
];
const WHY_START=['Aku merasa sulit karena…','Aku mulai paham ketika…'];
const BETTER=[
  {id:'b1',t:'Aku lebih berani mencoba soal yang tampak rumit.'},
  {id:'b2',t:'Aku lebih tahu langkah pertama yang harus kulakukan.'},
  {id:'b3',t:'Aku tidak terlalu takut salah.'},
  {id:'b4',t:'Aku lebih sering memeriksa kembali jawabanku.'},
  {id:'b5',t:'Belum ada yang terasa berubah.'}
];
const FEEL=[
  {id:'f1',t:'Aku merasa berhasil: aku bisa menghubungkan banyak hal sekaligus.'},
  {id:'f2',t:'Aku menyadari perkembanganku, dan aku masih ingin berlatih.'},
  {id:'f3',t:'Aku masih merasa kesulitan dan ingin dibantu.'}
];

/* ---------- adegan ---------- */
const SCENES=[
/* ===== S21 ===== */
{
  id:'E6-S21',tag:'OPENING',short:'Buka',title:'Selamat datang kembali',stageHint:'Ingat kembali misi 1 sampai 4',gate:[],
  npc:'Kamu telah menyelesaikan seluruh misi Episode 6. Sekarang saatnya merefleksikan apa yang kamu pelajari dan bagaimana kamu berpikir.',
  npcDone:'Terima kasih sudah jujur. Mari kita periksa kembali cara berpikirmu, satu per satu.',
  instruction:'Ketuk keempat kartu misi untuk mengingatnya, lalu pilih kesiapanmu dan seberapa yakin kamu di awal Episode 6.',
  init(){this.st={seen:[],ready:null,pre:0,locked:false};ev('OnStart(E6_R1)');ev('PlayBGM(Reflection)');ev('ShowDialog(Opening)');},
  render(el){
    const st=this.st,dis=st.locked?' disabled':'';
    el.innerHTML=`
    <div class="intro"><img src="assets/icon-open.svg" alt=""><p>Ingat kembali misi 1 sampai 4. Apa yang telah kamu lakukan?</p></div>
    <div class="mcards">${MISI.map(m=>`<button type="button" class="mcard${st.seen.includes(m.id)?' on':''}" data-id="${m.id}" data-key="m:${m.id}" aria-pressed="${st.seen.includes(m.id)}"${dis}><b>${esc(m.n)}</b><small>${st.seen.includes(m.id)?esc(m.t):'Ketuk untuk mengingat'}</small></button>`).join('')}</div>
    <fieldset class="qblock" style="margin-top:14px"><legend>Bagaimana kesiapanmu merefleksikan?</legend><div class="opts">${radios('ready',READY,st.ready,dis)}</div></fieldset>
    <div class="qblock2"><p class="qlegend">Di awal Episode 6, seberapa yakin kamu pada matematika? <span class="muted">(1 bintang sampai 5 bintang)</span></p>${stars('pre',st.pre,dis,'Keyakinan di awal Episode 6')}</div>`;
    el.querySelectorAll('.mcard').forEach(b=>b.addEventListener('click',()=>{if(st.locked)return;if(!st.seen.includes(b.dataset.id))st.seen.push(b.dataset.id);redraw();}));
    el.querySelectorAll('input[name=ready]').forEach(r=>r.addEventListener('change',()=>{st.ready=r.value;redraw();}));
    el.querySelectorAll('.sb').forEach(b=>b.addEventListener('click',()=>{if(st.locked)return;st.pre=+b.dataset.v;redraw();}));
  },
  check(){
    const st=this.st;
    if(st.seen.length<4)return info('Ingat keempat misi','Ketuk kartu yang belum terbuka agar semua misi teringat kembali.');
    if(!st.ready)return info('Pilih kesiapanmu','Pilih salah satu: siap, masih ragu, atau kurang fokus. Semuanya boleh.');
    if(!st.pre)return info('Beri bintang','Pilih berapa yakin kamu di awal Episode 6.');
    S.vars.Readiness=st.ready;S.vars.ConfidencePre=st.pre;S.rec[S.i].level=2;
    const T={siap:'Bagus, kamu siap. Kita mulai dari yang paling mudah diingat.',ragu:'Wajar kalau masih ragu. Kita jalan pelan, satu pertanyaan sekali, dan tidak ada jawaban yang dihakimi.',fokus:'Tarik napas dulu. Kita hanya mengerjakan satu adegan sekali, dan itu cukup.'};
    return{kind:'ok',done:true,title:'Refleksi dimulai',text:T[st.ready]};
  },
  hint(l){return l<2?'Mulailah dari kartu misi. Tidak perlu mengingat semuanya dengan sempurna.':'Tidak ada pilihan yang salah di sini. Pilih yang paling jujur menggambarkan dirimu saat ini.';}
},
/* ===== S22 ===== */
{
  id:'E6-S22',tag:'CONNECT THE CONCEPTS',short:'Konsep',title:'Hubungkan konsep-konsepmu',stageHint:'Pilih konsep yang relevan',gate:['connect'],
  npc:'Konsep apa saja yang berhubungan dalam menyelesaikan masalah-masalah di Episode 6?',
  npcDone:'Konsep-konsep itu bukan pulau terpisah. Mereka bekerja bersama.',
  instruction:'Pilih konsep yang kamu pakai di Episode 6, lalu pilih pernyataan yang paling menggambarkan hubungan antar konsep itu.',
  init(){this.st={sel:[],link:null,locked:false,tries:0};ev('OnSelectConcept()');ev('SetVar(ConceptList)');},
  render(el){
    const st=this.st,dis=st.locked?' disabled':'';
    el.innerHTML=`
    <div class="intro"><img src="assets/icon-concept.svg" alt=""><p>Perhatikan: tidak semua kartu relevan untuk Episode 6.</p></div>
    <fieldset class="qblock"><legend>Konsep yang kamu pakai</legend><div class="opts cards-sel">${checks('conc',CONCEPTS,st.sel,dis)}</div></fieldset>
    <fieldset class="qblock"><legend>Bagaimana konsep-konsep itu saling terhubung?</legend><div class="opts">${radios('link',LINK,st.link,dis)}</div></fieldset>`;
    el.querySelectorAll('input[name=conc]').forEach(r=>r.addEventListener('change',()=>{const s=new Set(st.sel);r.checked?s.add(r.value):s.delete(r.value);st.sel=Array.from(s);redraw();}));
    el.querySelectorAll('input[name=link]').forEach(r=>r.addEventListener('change',()=>{st.link=r.value;redraw();}));
  },
  check(){
    const st=this.st;ev('CheckSelection()');
    if(!st.sel.length)return info('Pilih konsepnya','Pilih konsep yang menurutmu terpakai di Episode 6.');
    if(!st.link)return info('Pilih hubungannya','Pilih satu pernyataan tentang hubungan antar konsep.');
    const rel=st.sel.filter(id=>CONCEPTS.find(c=>c.id===id).ok).length,extra=st.sel.length-rel;
    const sl=(rel>=4&&extra===0)?2:(rel>=3&&extra<=1)?1:0;
    const ll=LINK.find(o=>o.id===st.link).lv,level=Math.min(sl,ll);
    S.vars.ConceptReflect={dipilih:st.sel.slice(),hubungan:st.link,level};
    return assess(st,level,[
      ['Belum terhubung','Jawabanmu masih memilih sedikit konsep yang relevan atau menganggap konsep berdiri sendiri. Coba cari konsep yang benar-benar dipakai dalam masalah jus dan pecahan.'],
      ['Sebagian terhubung','Kamu menyebut beberapa konsep penting. Masih ada konsep lain atau hubungan antar konsep yang bisa kamu perjelas.'],
      ['Konsepmu terhubung','Kamu mengenali banyak konsep yang relevan dan melihat bahwa mereka dipakai bergantian dalam satu masalah.']]);
  },
  hint(l){return l<2?'Ingat soal jus: 2/5 dari 7,5 L, lalu sisanya dibagi menurut rasio. Konsep apa saja yang muncul?':'Lima kartu pertama dipakai di Episode 6. Luas lingkaran, bilangan prima, dan hafalan tanpa makna tidak membantu menyelesaikan masalah itu.';}
},
/* ===== S23 ===== */
{
  id:'E6-S23',tag:'REFLECT ON REPRESENTATION',short:'Wakil',title:'Pilih representasi yang tepat',stageHint:'Tujuan menentukan representasi',gate:['rep'],
  npc:'Bagaimana kamu menentukan representasi yang digunakan?',
  npcDone:'Representasi yang tepat membuat hubungan terlihat jelas.',
  instruction:'Untuk setiap tujuan, pilih representasi yang paling membantu. Lalu jelaskan mengapa kamu memilih representasi berbeda untuk tujuan berbeda.',
  init(){this.st={g:{},why:null,locked:false,tries:0};ev('OnChooseRep()');ev('SaveVar(RepReason)');},
  render(el){
    const st=this.st,dis=st.locked?' disabled':'';
    const rows=GOALS.map((g,i)=>{
      const mark=st.res&&st.res[g.id]!==undefined?(st.res[g.id]?'<span class="fmark ok">✓ sesuai</span>':'<span class="fmark bad">✕ coba lagi</span>'):'';
      return `<div class="prow${st.res&&st.res[g.id]!==undefined?(st.res[g.id]?' ok':' bad'):''}"><div class="prow-h"><span>Tujuan ${i+1}</span><span class="mark">${mark}</span></div><p style="margin-bottom:8px;font-weight:700">${esc(g.t)}</p><select class="sel" id="goal-${g.id}" data-key="goal:${g.id}" aria-label="Representasi untuk tujuan ${i+1}"${dis}><option value="">Pilih representasi…</option>${REPS.map(r=>`<option value="${r.id}"${st.g[g.id]===r.id?' selected':''}>${esc(r.t)}</option>`).join('')}</select></div>`;
    }).join('');
    el.innerHTML=`<div class="intro"><img src="assets/icon-rep.svg" alt=""><p>Pecahan, desimal, visual, garis bilangan, dan simbol: masing-masing punya kekuatan.</p></div><div class="plan">${rows}</div>
    <fieldset class="qblock" style="margin-top:12px"><legend>Mengapa tidak cukup satu representasi saja?</legend><div class="opts">${radios('whyrep',WHYREP,st.why,dis)}</div></fieldset>`;
    GOALS.forEach(g=>{const s=el.querySelector('#goal-'+g.id);s.addEventListener('change',()=>{st.g[g.id]=s.value;if(st.res)delete st.res[g.id];redraw();});});
    el.querySelectorAll('input[name=whyrep]').forEach(r=>r.addEventListener('change',()=>{st.why=r.value;redraw();}));
  },
  check(){
    const st=this.st;
    if(GOALS.some(g=>!st.g[g.id]))return info('Lengkapi pilihanmu','Pilih satu representasi untuk setiap tujuan.');
    if(!st.why)return info('Pilih alasanmu','Pilih alasan mengapa satu representasi tidak cukup.');
    st.res={};let ok=0;GOALS.forEach(g=>{const good=g.ok.includes(st.g[g.id]);st.res[g.id]=good;if(good)ok++;});
    const sl=ok===3?2:ok>=2?1:0,wl=WHYREP.find(o=>o.id===st.why).lv,level=Math.min(sl,wl);
    S.vars.RepReflect={pilihan:Object.assign({},st.g),alasan:st.why,cocok:ok,level};
    return assess(st,level,[
      ['Belum menimbang tujuan','Kamu masih memilih representasi tanpa melihat tujuannya. Tanyakan dulu: apa yang ingin kulihat atau lakukan?'],
      ['Sebagian sesuai tujuan',`${ok} dari 3 pilihan sesuai tujuan. Periksa tujuan yang bertanda merah dan alasanmu.`],
      ['Representasimu sesuai tujuan','Kamu memilih representasi berdasarkan tujuan, bukan kebiasaan. Itulah penggunaan representasi yang strategis.']]);
  },
  hint(l){return l<2?'Tanyakan pada diri sendiri: untuk tujuan ini, apa yang paling ingin kulihat?':'Bagian dari keseluruhan paling jelas dengan gambar batang. Perbandingan dua bilangan paling jelas pada garis bilangan. Langkah ringkas paling pas dengan simbol atau pecahan.';}
},
/* ===== S24 ===== */
{
  id:'E6-S24',tag:'REFLECT ON MODELING',short:'Model',title:'Peran model dalam penyelesaian',stageHint:'Tuliskan dengan kata-katamu',gate:['model'],
  npc:'Apa peran model dalam menyelesaikan masalah kompleks?',
  npcDone:'Model adalah jembatan: dari cerita nyata ke matematika, lalu kembali ke cerita nyata.',
  instruction:'Perhatikan bagan di atas. Tuliskan dengan kata-katamu: apa peran model dalam menyelesaikan masalah?',
  init(){this.st={text:'',locked:false,tries:0};ev('InputText(ModelRole)');},
  render(el){
    const st=this.st,dis=st.locked?' disabled':'';
    el.innerHTML=`${bridgeSVG()}
    <p class="lbl">Awalan kalimat <span class="muted">· ketuk untuk memakai</span></p>
    <div class="starters">${ROLE_START.map((s,i)=>`<button type="button" data-i="${i}" data-key="st:${i}"${dis}>${esc(s)}</button>`).join('')}</div>
    <label class="lbl" for="role24" style="display:block;margin-top:6px">Peran model menurutku</label>
    <textarea id="role24" data-key="ta:role24" aria-label="Peran model" placeholder="Tuliskan 2 sampai 3 kalimat…"${dis}>${esc(st.text)}</textarea>
    <p class="tiny muted" style="margin-top:6px">${words(st.text)} kata</p>`;
    const ta=el.querySelector('#role24');ta.addEventListener('input',()=>{st.text=ta.value;const p=el.querySelector('.tiny');if(p)p.textContent=words(st.text)+' kata';});
    el.querySelectorAll('.starters button').forEach(b=>b.addEventListener('click',()=>{if(st.locked)return;st.text=(st.text?st.text.trimEnd()+' ':'')+ROLE_START[+b.dataset.i]+' ';redraw();const t=$('#role24');if(t){t.focus();t.setSelectionRange(t.value.length,t.value.length);}}));
  },
  check(){
    const st=this.st;ev('ValidateText()');
    if(words(st.text)<4)return info('Tulis dulu','Tuliskan setidaknya satu kalimat tentang peran model (minimal 4 kata).');
    const t=st.text.toLowerCase();
    const A=/(wakili|mewakili|terjemah|ubah|mengubah|gambar|menggambar|visual|susun|menyusun|sederhana|menyederhanakan|bayang|memperlihatkan|menunjukkan|menyatakan|bentuk)/.test(t);
    const B=/(hitung|menghitung|selesai|menyelesaikan|strategi|langkah|jawab|jawaban|menemukan|mencari|rencana|memeriksa|memvalidasi)/.test(t);
    const C=/(situasi|masalah|soal|konteks|nyata|cerita|kenyataan|keadaan)/.test(t);
    const score=(A?1:0)+(B?1:0)+(C?1:0);
    const level=score>=3||(score>=2&&words(st.text)>=14)?2:score>=1?1:0;
    S.vars.ModelReflect={teks:st.text,level};ev('SaveVar(ModelReflect)');
    return assess(st,level,[
      ['Belum mengaitkan dengan konteks','Jawabanmu belum menyebut hubungan antara model, situasi, dan penyelesaian. Coba tulis: model membantu apa, dan terhubung ke apa?'],
      ['Jawaban masih umum','Kamu sudah menyebut sebagian peran model. Tambahkan bagaimana model menghubungkan situasi nyata dengan cara menyelesaikannya.'],
      ['Peran model dijelaskan dengan baik','Kamu menjelaskan model sebagai penghubung antara situasi, penyelesaian, dan kembali ke konteks.']]);
  },
  hint(l){return l<2?'Lihat bagan: model berada di antara situasi nyata dan penyelesaian. Apa yang dilakukan model di sana?':'Contoh kerangka: "Model mengubah situasi nyata menjadi bentuk matematika, sehingga aku bisa menyusun langkah dan memeriksa hasilnya."';}
},
/* ===== S25 ===== */
{
  id:'E6-S25',tag:'REFLECT ON REASONING',short:'Nalar',title:'Klaim, bukti, dan alasan',stageHint:'Mengapa hasil perlu dibuktikan?',gate:['reason'],
  npc:'Mengapa hasil perhitungan perlu disertai alasan dan bukti?',
  npcDone:'Hasil tanpa bukti hanyalah tebakan yang rapi. Bukti membuatnya bisa dipercaya.',
  instruction:'Pilih bukti dan alasan terbaik untuk klaim di atas, lalu pilih mengapa alasan dan bukti itu penting.',
  init(){this.st={bk:null,al:null,kn:null,locked:false,tries:0};ev('MatchClaimEvidence()');},
  render(el){
    const st=this.st,dis=st.locked?' disabled':'';
    el.innerHTML=`<div class="prob"><img src="assets/icon-reason.svg" alt=""><div><p><b>Klaim:</b> Wilayah A menerima 2,25 liter jus.</p></div></div>
    <fieldset class="qblock" style="margin-top:12px"><legend>Bukti (data atau perhitungan)</legend><div class="opts">${radios('bk',BUKTI,st.bk,dis)}</div></fieldset>
    <fieldset class="qblock"><legend>Alasan (penjelasan)</legend><div class="opts">${radios('al',ALASAN,st.al,dis)}</div></fieldset>
    <fieldset class="qblock"><legend>Mengapa hasil perlu disertai bukti dan alasan?</legend><div class="opts">${radios('kn',KENAPA,st.kn,dis)}</div></fieldset>`;
    ['bk','al','kn'].forEach(n=>el.querySelectorAll('input[name='+n+']').forEach(r=>r.addEventListener('change',()=>{st[n]=r.value;redraw();})));
  },
  check(){
    const st=this.st;ev('CheckReasoning()');
    if(!st.bk||!st.al||!st.kn)return info('Lengkapi bagiannya','Pilih satu jawaban untuk bukti, alasan, dan pentingnya bukti.');
    const sum=BUKTI.find(o=>o.id===st.bk).lv+ALASAN.find(o=>o.id===st.al).lv+KENAPA.find(o=>o.id===st.kn).lv;
    const level=lvlOf(sum,3);
    S.vars.ReasonReflect={bukti:st.bk,alasan:st.al,penting:st.kn,level};ev('SetVar(ReasonReflect)');
    return assess(st,level,[
      ['Alasan dan bukti belum kuat','Jawabanmu belum menunjukkan bukti dan alasan yang dapat diperiksa orang lain. Bukti yang kuat memuat perhitungan, bukan perasaan.'],
      ['Sebagian kuat','Sebagian jawabanmu sudah memuat bukti atau alasan. Cari yang bisa diperiksa langkahnya oleh orang lain.'],
      ['Bukti dan alasanmu kuat','Kamu memilih perhitungan sebagai bukti dan penjelasan yang dapat diperiksa. Itu ciri penalaran yang meyakinkan.']]);
  },
  hint(l){return l<2?'Bukti yang kuat bisa diperiksa orang lain. Perasaan yakin saja belum cukup.':'Bukti memuat angka dan perhitungan. Alasan menjelaskan mengapa perhitungan itu masuk akal, misalnya lewat pemeriksaan ulang.';}
},
/* ===== S26 ===== */
{
  id:'E6-S26',tag:'REFLECT ON STRATEGY',short:'Strategi',title:'Bandingkan dua strategi',stageHint:'Efektif, akurat, sesuai konteks',gate:['strategy'],
  npc:'Mana strategi yang lebih efisien? Mengapa?',
  npcDone:'Strategi yang baik bukan hanya cepat. Ia juga tepat dan sesuai dengan soalnya.',
  instruction:'Untuk setiap strategi, centang kriteria yang dipenuhinya. Lalu pilih strategi yang lebih baik untuk soal jus.',
  init(){this.st={c:{A:{},B:{}},pick:null,locked:false,tries:0,res:null};ev('OnCompareStrategy()');},
  render(el){
    const st=this.st,dis=st.locked?' disabled':'';
    const tbl=['A','B'].map(k=>`<div><b>${STRATS[k].t}</b><p style="margin:4px 0 8px">${esc(STRATS[k].d)}</p><table class="cmp"><tbody>${STRAT_CRIT.map(c=>{
      const r=st.res?(!!st.c[k][c.id]===!!STRATS[k].ok[c.id]):null;
      return `<tr${r===null?'':r?' class="ok"':' class="bad"'}><td>${esc(c.t)}</td><td class="c"><input type="checkbox" name="cr-${k}" value="${c.id}" data-key="cr:${k}:${c.id}" aria-label="${esc(STRATS[k].t+': '+c.t)}"${st.c[k][c.id]?' checked':''}${dis}></td></tr>`;}).join('')}</tbody></table></div>`).join('');
    el.innerHTML=`<div class="intro"><img src="assets/icon-strategy.svg" alt=""><p>Soalnya: bagi 7,5 L jus. Sebanyak 2/5 dipakai bersama, sisanya dibagi ke tiga wilayah dengan rasio 3 : 2 : 1.</p></div>
    <div class="strat">${tbl}</div>
    <fieldset class="qblock"><legend>Strategi mana yang lebih baik untuk soal ini?</legend><div class="opts">${radios('pick26',[{id:'A',t:'Strategi A'},{id:'B',t:'Strategi B'}],st.pick,dis)}</div></fieldset>`;
    ['A','B'].forEach(k=>el.querySelectorAll('input[name=cr-'+k+']').forEach(r=>r.addEventListener('change',()=>{st.c[k][r.value]=r.checked;st.res=null;redraw();})));
    el.querySelectorAll('input[name=pick26]').forEach(r=>r.addEventListener('change',()=>{st.pick=r.value;redraw();}));
  },
  check(){
    const st=this.st;
    if(!st.pick)return info('Pilih strateginya','Pilih strategi yang menurutmu lebih baik.');
    let ok=0;['A','B'].forEach(k=>STRAT_CRIT.forEach(c=>{if(!!st.c[k][c.id]===!!STRATS[k].ok[c.id])ok++;}));
    st.res=true;if(st.pick==='A')ok++;
    const level=ok===7?2:ok>=5?1:0;
    S.vars.StrategyReflect={kriteria:JSON.parse(JSON.stringify(st.c)),pilihan:st.pick,cocok:ok,level};ev('SetVar(StrategyEval)');ev('SetVar(Feedback)');
    return assess(st,level,[
      ['Belum dapat membandingkan','Penilaianmu belum memakai kriteria efektif, akurat, dan sesuai konteks. Periksa baris yang bertanda merah.'],
      ['Menilai sebagian aspek',`${ok} dari 7 penilaian tepat. Periksa baris merah, terutama apakah strategi itu tepat untuk soal yang memiliki rasio berbeda.`],
      ['Penilaian strategimu jelas','Strategi A efektif, akurat, dan sesuai konteks. Strategi B cepat tetapi tidak akurat karena rasio 3 : 2 : 1 tidak membagi sama rata.']]);
  },
  hint(l){return l<2?'Soal memakai rasio 3 : 2 : 1. Apakah pembagian sama rata menghasilkan bagian yang sesuai rasio?':'Strategi B memang cepat, tetapi hasilnya tidak sesuai rasio dan tidak memperhitungkan bagian yang dipakai bersama.';}
},
/* ===== S27 ===== */
{
  id:'E6-S27',tag:'INTEGRATION MAP',short:'Peta',title:'Susun peta berpikir terpadu',stageHint:'Urutkan dari awal sampai keputusan',gate:['integrate'],
  npc:'Susun kembali alur berpikir terpadu yang kamu gunakan.',
  npcDone:'Itulah alur berpikir terpadumu: dari memahami sampai memutuskan.',
  instruction:'Seret kartu atau pakai tombol panah untuk mengurutkan langkah berpikir dari awal sampai keputusan akhir.',
  init(){this.st={order:FLOW_START.slice(),locked:false,tries:0,res:null};ev('OnDragFlowStep()');},
  render(el){
    const st=this.st,dis=st.locked?' disabled':'';
    const n=st.order.length;
    el.innerHTML=`<div class="intro"><img src="assets/icon-map.svg" alt=""><p>Delapan langkah berikut sedang acak. Susun menjadi alur yang runtut.</p></div>
    <ol class="ordl" id="ord">${st.order.map((id,i)=>{
      const f=FLOW.find(x=>x.id===id),r=st.res?(FLOW[i].id===id):null;
      return `<li class="ordi${r===null?'':r?' ok':' bad'}" draggable="${st.locked?'false':'true'}" data-i="${i}"><span class="num">${i+1}</span><span>${esc(f.t)}</span><span class="mv"><button type="button" class="mvb" data-i="${i}" data-d="-1" data-key="mv:${id}:u" aria-label="Naikkan ${esc(f.t)}"${dis||(i===0?' disabled':'')}>↑</button><button type="button" class="mvb" data-i="${i}" data-d="1" data-key="mv:${id}:d" aria-label="Turunkan ${esc(f.t)}"${dis||(i===n-1?' disabled':'')}>↓</button></span></li>`;}).join('')}</ol>`;
    const mv=(i,d)=>{const j=i+d;if(j<0||j>=n||st.locked)return;const o=st.order;[o[i],o[j]]=[o[j],o[i]];st.res=null;ev('OnDragFlowStep()');redraw();};
    el.querySelectorAll('.mvb').forEach(b=>b.addEventListener('click',()=>mv(+b.dataset.i,+b.dataset.d)));
    let from=null;
    el.querySelectorAll('.ordi').forEach(li=>{
      li.addEventListener('dragstart',e=>{if(st.locked)return;from=+li.dataset.i;li.classList.add('drag');if(e.dataTransfer){e.dataTransfer.effectAllowed='move';try{e.dataTransfer.setData('text/plain',String(from));}catch(_){}}});
      li.addEventListener('dragend',()=>li.classList.remove('drag'));
      li.addEventListener('dragover',e=>{if(from!==null)e.preventDefault();});
      li.addEventListener('drop',e=>{e.preventDefault();if(from===null||st.locked)return;const to=+li.dataset.i;if(to!==from){const o=st.order,[x]=o.splice(from,1);o.splice(to,0,x);st.res=null;ev('OnDragFlowStep()');}from=null;redraw();});
    });
  },
  check(){
    const st=this.st;ev('CheckSequence()');
    st.res=true;
    const inPlace=st.order.filter((id,i)=>FLOW[i].id===id).length;
    const level=inPlace===8?2:inPlace>=5?1:0;
    S.vars.ThinkingFlow={urutan:st.order.slice(),tepat:inPlace,level};ev('SetVar(ThinkingFlow)');
    return assess(st,level,[
      ['Urutan belum runtut',`${inPlace} dari 8 langkah sudah di tempat yang tepat. Mulailah dari memahami masalah dan akhiri dengan mengambil keputusan.`],
      ['Urutan sebagian benar',`${inPlace} dari 8 langkah sudah tepat. Perhatikan kartu yang bertanda merah: apa yang harus ada sebelum langkah itu?`],
      ['Alur lengkap dan logis','Kamu memahami, menghubungkan konsep, memilih representasi, membangun model, menentukan strategi, menghitung, memvalidasi, lalu memutuskan.']]);
  },
  hint(l){return l<2?'Awal: memahami masalah. Akhir: mengambil keputusan. Validasi hasil terjadi sebelum keputusan.':'Urutan: pahami, hubungkan konsep, pilih representasi, bangun model, tentukan strategi, hitung dan jelaskan, validasi, putuskan.';}
},
/* ===== S28 ===== */
{
  id:'E6-S28',tag:'CHALLENGE REFLECTION',short:'Tantangan',title:'Tantangan terbesarmu',stageHint:'Bagian mana yang paling sulit?',gate:[],
  npc:'Bagian mana yang paling menantang pada Episode 6?',
  npcDone:'Mengenali bagian yang sulit adalah langkah awal untuk menguasainya.',
  instruction:'Pilih satu bagian yang paling menantang, lalu tuliskan mengapa bagian itu terasa sulit atau kapan mulai terasa lebih mudah.',
  init(){this.st={ch:null,other:'',why:'',locked:false,tries:0};ev('OnSelectChallenge()');},
  render(el){
    const st=this.st,dis=st.locked?' disabled':'';
    el.innerHTML=`<div class="intro"><img src="assets/icon-challenge.svg" alt=""><p>Memilih bagian yang sulit bukan tanda lemah. Itu tanda kamu mengenal dirimu.</p></div>
    <fieldset class="qblock"><legend>Pilih satu tantangan utama</legend><div class="opts cards-sel">${radios('ch',TANT,st.ch,dis)}</div>${st.ch==='t8'?`<label class="lbl" for="oth28" style="display:block">Tuliskan tantanganmu</label><input type="text" class="txt-in" id="oth28" data-key="in:oth28" value="${esc(st.other)}" autocomplete="off"${dis}>`:''}</fieldset>
    <p class="lbl">Awalan kalimat</p><div class="starters">${WHY_START.map((s,i)=>`<button type="button" data-i="${i}" data-key="st:${i}"${dis}>${esc(s)}</button>`).join('')}</div>
    <label class="lbl" for="why28" style="display:block;margin-top:6px">Alasanku</label>
    <textarea id="why28" data-key="ta:why28" aria-label="Alasan tantangan"${dis}>${esc(st.why)}</textarea><p class="tiny muted" style="margin-top:6px">${words(st.why)} kata</p>`;
    el.querySelectorAll('input[name=ch]').forEach(r=>r.addEventListener('change',()=>{st.ch=r.value;ev('InputReason()');redraw();}));
    const o=el.querySelector('#oth28');if(o)o.addEventListener('input',()=>{st.other=o.value;});
    const ta=el.querySelector('#why28');ta.addEventListener('input',()=>{st.why=ta.value;const p=el.querySelector('.tiny');if(p)p.textContent=words(st.why)+' kata';});
    el.querySelectorAll('.starters button').forEach(b=>b.addEventListener('click',()=>{if(st.locked)return;st.why=(st.why?st.why.trimEnd()+' ':'')+WHY_START[+b.dataset.i]+' ';redraw();const t=$('#why28');if(t){t.focus();t.setSelectionRange(t.value.length,t.value.length);}}));
  },
  check(){
    const st=this.st;
    if(!st.ch)return info('Pilih tantanganmu','Pilih satu bagian yang paling menantang bagimu.');
    if(st.ch==='t8'&&!st.other.trim())return info('Tuliskan tantanganmu','Kamu memilih Lainnya. Tuliskan tantangan itu di kotak yang muncul.');
    if(!st.why.trim())return info('Tuliskan alasanmu','Tuliskan satu atau dua kalimat tentang mengapa bagian itu terasa menantang.');
    const w=words(st.why),level=(w>=6&&st.why.trim().length>=25)?2:w>=3?1:0;
    const name=st.ch==='t8'?st.other.trim():TANT.find(t=>t.id===st.ch).t;
    S.vars.ChallengeName=name;S.vars.ChallengeReason=st.why.trim();ev('SaveVar(Challenge)');
    return assess(st,level,[
      ['Tantangan belum dijelaskan','Alasanmu masih sangat singkat. Coba tulis apa yang terjadi saat kamu merasa sulit.'],
      ['Alasan masih umum','Coba lebih spesifik: pada saat apa bagian itu terasa sulit, dan apa yang membuatnya sulit?'],
      ['Alasan yang spesifik','Kamu menyebut tantangan dan alasannya dengan jelas. Kamu bisa melatih bagian itu satu langkah demi satu langkah.']]);
  },
  hint(l){return l<2?'Tidak ada tantangan yang salah. Pilih bagian yang paling sering membuatmu ragu.':'Gunakan awalan kalimat, lalu lengkapi dengan kejadian nyata: soal apa, langkah apa, dan apa yang kamu rasakan.';}
},
/* ===== S29 ===== */
{
  id:'E6-S29',tag:'AFFECTIVE REFLECTION',short:'Rasa',title:'Seberapa yakin kamu sekarang?',stageHint:'Bandingkan awal dan akhir',gate:[],
  npc:'Seberapa yakin kamu sekarang menghadapi masalah matematika yang tidak langsung menunjukkan cara penyelesaiannya?',
  npcDone:'Apa pun angkanya, kamu sudah jujur menilai dirimu, dan itu bagian penting dari belajar.',
  instruction:'Beri bintang untuk keyakinanmu sekarang, lalu pilih hal yang terasa berubah dibanding awal Episode 6.',
  init(){this.st={post:0,better:[],locked:false};ev('OnSelectStarRating()');},
  render(el){
    const st=this.st,dis=st.locked?' disabled':'',pre=S.vars.ConfidencePre||0;
    const bars=(v)=>`<span class="mini" style="width:${v*34}px" aria-hidden="true"></span> ${v?v+' bintang':'belum dinilai'}`;
    el.innerHTML=`<div class="intro"><img src="assets/icon-heart.svg" alt=""><p>Perasaanmu valid. Tidak ada angka yang salah.</p></div>
    <div class="qblock2"><p class="qlegend">Keyakinanku sekarang</p>${stars('post',st.post,dis,'Keyakinan sekarang')}</div>
    <div class="cmpbox" aria-label="Perbandingan keyakinan awal dan sekarang"><div class="row"><span>Awal Episode 6</span><span>${bars(pre)}</span></div><div class="row"><span>Sekarang</span><span>${bars(st.post)}</span></div></div>
    <fieldset class="qblock"><legend>Apa yang terasa lebih baik dibanding awal Episode 6?</legend><div class="opts">${checks('bet',BETTER,st.better,dis)}</div></fieldset>`;
    el.querySelectorAll('.sb').forEach(b=>b.addEventListener('click',()=>{if(st.locked)return;st.post=+b.dataset.v;ev('InputConfidence()');redraw();}));
    el.querySelectorAll('input[name=bet]').forEach(r=>r.addEventListener('change',()=>{const s=new Set(st.better);r.checked?s.add(r.value):s.delete(r.value);st.better=Array.from(s);redraw();}));
  },
  check(){
    const st=this.st;
    if(!st.post)return info('Beri bintang','Pilih berapa yakin kamu sekarang.');
    if(!st.better.length)return info('Pilih satu hal','Pilih setidaknya satu pernyataan tentang apa yang terasa berubah.');
    const pre=S.vars.ConfidencePre||0,d=st.post-pre;ev('CompareConfidence()');
    S.vars.ConfidencePost=st.post;S.vars.ConfidenceChange=d;S.vars.Improved=st.better.slice();S.rec[S.i].level=2;
    const lead=st.post>=4?'Kamu yakin dan positif.':st.post===3?'Kamu cukup yakin, dan masih ada ruang untuk ragu. Itu wajar.':'Kamu masih kurang yakin, dan itu jujur. Keyakinan tumbuh lewat latihan kecil.';
    const cmp=!pre?'':d>0?` Keyakinanmu naik ${d} bintang dibanding awal Episode 6.`:d===0?' Keyakinanmu tetap sama dengan awal Episode 6, dan kini kamu punya lebih banyak alat untuk memulai.':` Keyakinanmu ${-d} bintang lebih rendah dibanding awal. Soal yang lebih sulit membuatmu lebih sadar apa yang belum kamu kuasai, dan itu bukan kegagalan.`;
    return{kind:'ok',done:true,title:'Perasaanmu tercatat',text:lead+cmp};
  },
  hint(l){return l<2?'Pikirkan soal rumit yang tidak langsung kamu tahu caranya. Seberapa tenang kamu mencobanya sekarang?':'Bandingkan dengan kamu di awal Episode 6 pada panel perbandingan. Pilih pernyataan yang paling jujur, termasuk "belum ada yang berubah".';}
},
/* ===== S30 ===== */
{
  id:'E6-S30',tag:'COMPLETION',short:'Selesai',title:'Selamat, Episode 6 selesai',stageHint:'Rangkuman pencapaian',gate:[],
  npc:'Selamat! Kamu telah menyelesaikan perjalanan belajar dari Episode 1 sampai 6. Apa pesan utama yang kamu bawa pulang?',
  npcDone:'Pengetahuan yang terintegrasi adalah kekuatanmu. Sampai jumpa di petualangan berikutnya!',
  instruction:'Lihat rangkuman capaianmu, lalu pilih pernyataan yang paling menggambarkan perasaanmu saat ini.',
  init(){this.st={feel:null,locked:false};ev('ShowSummary()');},
  render(el){
    const st=this.st,dis=st.locked?' disabled':'';
    const items=[['connect','Menghubungkan beberapa konsep'],['rep','Menggunakan representasi secara strategis'],['model','Membangun model sesuai konteks'],['strategy','Memilih, melaksanakan, dan mengevaluasi strategi'],['reason','Memberikan alasan, bukti, dan validasi'],['integrate','Mengintegrasikan seluruh proses berpikir']];
    const lv=(i)=>{const l=S.rec[i].level;return l==null?'':` <span class="lvtag l${l}">${LVNAME[l]}</span>`;};
    const idx={connect:1,rep:2,model:3,strategy:5,reason:4,integrate:6};
    el.innerHTML=`<div class="intro"><img src="assets/icon-done.svg" alt=""><p>Rangkuman capaian Episode 6. Setiap butir menunjukkan seberapa kuat refleksimu pada adegan terkait.</p></div>
    <ul class="recap6">${items.map(([g,t])=>`<li class="${S.gate[g]?'on':''}"><span>${esc(t)}${lv(idx[g])}</span></li>`).join('')}</ul>
    <fieldset class="qblock"><legend>Apa pesan utamamu dari Episode 6?</legend><div class="opts">${radios('feel',FEEL,st.feel,dis)}</div></fieldset>`;
    el.querySelectorAll('input[name=feel]').forEach(r=>r.addEventListener('change',()=>{st.feel=r.value;redraw();}));
  },
  check(){
    const st=this.st;
    if(!st.feel)return info('Pilih pesanmu','Pilih satu pernyataan yang paling menggambarkan perasaanmu.');
    S.vars.FinalFeeling=st.feel;S.rec[S.i].level=2;
    const T={f1:'Kamu merasa berhasil, dan itu pantas. Kamu sudah membuktikan bahwa banyak hal bisa kamu hubungkan sekaligus.',f2:'Menyadari perkembangan sambil tetap ingin berlatih adalah sikap pembelajar sejati.',f3:'Merasa kesulitan itu manusiawi. Kamu sudah menyelesaikan seluruh perjalanan, dan bantuan guru atau teman akan membuatnya lebih ringan.'};
    return{kind:'ok',done:true,title:'Refleksi selesai',text:T[st.feel]};
  },
  hint(l){return l<2?'Pilih yang paling jujur. Ketiganya adalah perasaan yang wajar.':'Tidak ada pilihan yang lebih baik atau lebih buruk. Guru akan membaca pilihanmu untuk membantu langkah berikutnya.';}
}
];

/* ---------- mesin ---------- */
function redraw(){
  const a=document.activeElement,key=a&&a.dataset?a.dataset.key:null;
  const ta=a&&a.tagName==='TEXTAREA'?a:null,pos=ta?ta.selectionStart:0;
  SCENES[S.i].render($('#stage'));
  if(key){const n=$('[data-key="'+key+'"]');if(n&&!n.disabled){n.focus({preventScroll:true});if(ta&&n.setSelectionRange)n.setSelectionRange(pos,pos);}}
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
  $('#crystal-n').textContent=n+'/'+N;
  $('#chip-crystal').innerHTML=crownSVG(n,20);
  $('#gate-crystal').className='gate-crystal'+(n>=N?' full':'');
  $('#gate-crystal').innerHTML=crownSVG(n,84)+`<span>${S.gateE6?'Refleksi Episode 6 selesai':'Integrated Thinking Crown: '+n+' dari '+N+' adegan'}</span>`;
  document.querySelectorAll('#gate li').forEach(li=>li.classList.toggle('on',!!S.gate[li.dataset.g]));
  $('#progress').style.width=(n/N*100)+'%';
  $('#rail').innerHTML=SCENES.map((sc,i)=>{
    const cls=S.done[i]?'done':(i===S.i?'now':'wait');
    return `<li class="${cls}"${i===S.i?' aria-current="step"':''}><span class="code">${sc.id.replace('E6-','')}</span><span class="nm">${sc.short}</span></li>`;
  }).join('');
  const bc=$('#btn-check');
  if(S.mode==='result')bc.innerHTML='Ulangi refleksi <span>↺</span>';
  else if(S.done[S.i])bc.innerHTML=(S.i<N-1?'Lanjut ke '+SCENES[S.i+1].id:'Lihat hasil refleksi')+' <span>→</span>';
  else bc.innerHTML=(S.i===N-1?'Selesaikan refleksi':'Periksa refleksiku')+' <span>→</span>';
  $('#btn-hint').hidden=S.mode==='result'||S.done[S.i];
}
function load(i,scroll){
  S.i=i;S.mode='play';S.vars.E6_R_Scene=i+21;
  const sc=SCENES[i];sc.init();
  S.rec[i].t0=Date.now();
  $('#scene-tag').textContent=sc.tag;
  $('#stage-hint').textContent=sc.stageHint;
  $('#scene-id').textContent='ADEGAN '+sc.id.replace('E6-','');
  $('#scene-count').textContent=(i+1)+' dari '+N;
  $('#npc').textContent=sc.npc;
  $('#title').textContent=sc.title;
  $('#instruction').textContent=sc.instruction;
  $('#panel-note').textContent='Refleksi boleh diperkuat satu kali. Tidak ada jawaban yang memalukan.';
  setFeedback(null);
  renderChrome();
  sc.render($('#stage'));
  if(scroll){const g=$('.grid');if(g&&g.scrollIntoView)g.scrollIntoView({block:'start',behavior:reduced?'auto':'smooth'});}
}
function complete(r){
  const i=S.i,sc=SCENES[i],rec=S.rec[i];
  rec.ms+=Date.now()-rec.t0;
  const lv=rec.level==null?2:rec.level;
  const pts=Math.max(5,[6,8,10][lv]-Math.min(rec.hints,2));
  rec.pts=pts;S.score+=pts;S.done[i]=true;
  (sc.gate||[]).forEach(g=>{S.gate[g]=true;});
  if(i===N-1){S.gateE6=true;ev('SetGate_E6_Complete');ev('ShowSummary()');ev('GiveReward(FinalBadge)');}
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
  if(r.kind==='part')rec.wrong++;
  setFeedback({kind:r.kind==='info'?'hint':r.kind,title:r.title,text:r.text,extra:r.extra});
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
function next(){if(S.i<N-1)load(S.i+1,true);else showResult();}
function restart(){S=fresh();ev('OnStart(E6_R1)');load(0,true);}

/* ---------- hasil ---------- */
function analytics(){
  const v=S.vars;
  return {
    episode:'E6',section:'Reflection',E6_R_Scene:30,score:S.score,Gate_E6:S.gateE6?'Complete':'Open',
    ConceptReflect:v.ConceptReflect,RepReflect:v.RepReflect,ModelReflect:v.ModelReflect,StrategyReflect:v.StrategyReflect,ReasonReflect:v.ReasonReflect,
    ThinkingFlow:v.ThinkingFlow,ChallengeName:v.ChallengeName,ChallengeReason:v.ChallengeReason,
    Readiness:v.Readiness,ConfidencePre:v.ConfidencePre,ConfidencePost:v.ConfidencePost,ConfidenceChange:v.ConfidenceChange,Improved:v.Improved,FinalFeeling:v.FinalFeeling,
    scenes:SCENES.map((sc,i)=>({id:sc.id,kualitas:S.rec[i].level==null?null:LVNAME[S.rec[i].level],revisi:S.rec[i].wrong,petunjuk:S.rec[i].hints,poin:S.rec[i].pts,detik:Math.round(S.rec[i].ms/1000)})),
    events:S.events
  };
}
function showResult(){
  S.mode='result';
  const stars=S.score>=85?3:S.score>=65?2:1;
  const revs=S.rec.reduce((a,r)=>a+r.wrong,0),hints=S.rec.reduce((a,r)=>a+r.hints,0),secs=Math.round(S.rec.reduce((a,r)=>a+r.ms,0)/1000);
  const mm=Math.floor(secs/60),ss=String(secs%60).padStart(2,'0');
  const v=S.vars,json=JSON.stringify(analytics(),null,2);
  const d=v.ConfidenceChange;
  const cc=v.ConfidencePre?`${v.ConfidencePre} → ${v.ConfidencePost} bintang${d>0?` (naik ${d})`:d===0?' (tetap)':` (turun ${-d})`}`:'-';
  $('#scene-tag').textContent='REFLEKSI SELESAI';
  $('#stage-hint').textContent='Integrated Thinking Crown didapat';
  $('#scene-id').textContent='REFLEKSI';
  $('#scene-count').textContent='selesai';
  $('#npc').textContent='Kamu menghubungkan konsep, memilih representasi, membangun model, menimbang strategi, memberi bukti, dan menilai dirimu sendiri. Itulah berpikir matematis terpadu.';
  $('#title').textContent='Episode 6 selesai';
  $('#instruction').textContent='Bintang menunjukkan kedalaman refleksi, bukan kecepatan atau benar-salah.';
  setFeedback(null);
  renderChrome();
  $('#stage').innerHTML=`<div class="rv">
    ${crownSVG(N,180)}
    <h3>Integrated Thinking Crown didapat</h3>
    <div class="stars" aria-label="${stars} dari 3 bintang">${'★'.repeat(stars)}<span class="off">${'★'.repeat(3-stars)}</span></div>
    <div class="stats">
      <div class="stat"><b>${S.score}</b>skor dari 100</div>
      <div class="stat"><b>${revs}</b>revisi</div>
      <div class="stat"><b>${hints}</b>petunjuk</div>
      <div class="stat"><b>${mm}:${ss}</b>waktu</div>
    </div>
    <div class="tablewrap"><table><thead><tr><th>Adegan</th><th>Kualitas refleksi</th><th>Revisi</th><th>Petunjuk</th><th>Poin</th></tr></thead><tbody>
      ${SCENES.map((sc,i)=>{const l=S.rec[i].level;return `<tr><td>${sc.id.replace('E6-','')} ${esc(sc.short)}</td><td>${l==null?'-':`<span class="lvtag l${l}">${LVNAME[l]}</span>`}</td><td>${S.rec[i].wrong}</td><td>${S.rec[i].hints}</td><td>${S.rec[i].pts}</td></tr>`;}).join('')}
    </tbody></table></div>
    <p class="muted">Keyakinan diri: <b>${esc(cc)}</b> · Tantangan utama: <b>${esc(v.ChallengeName||'-')}</b></p>
    <p><a class="ghost" href="../E01_M01_S02-S05_8_Alternatif/index.html#episodes">Kembali ke pemilih episode →</a></p>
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
