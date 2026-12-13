'use strict';
/* ===== constants ===== */
const KEY='teks_tsa_tsub_save_v1';
const CHARS=[
 {id:'Eren',name:'Eren',street:'Ka Medo St.',start:1},{id:'Sheng',name:'Sheng',street:'Ka Toyang St.',start:1},
 {id:'Jak',name:'Jak',street:'Felo 2 St.',start:1},{id:'Tin',name:'Tin',street:'Angeles St.',start:1},
 {id:'Toy',name:'Toy',street:'Angeles St.'},{id:'Met',name:'Met',street:'Ka Toyang St.'},
 {id:'JeyEm',name:'Jey Em',street:'Ka Medo St.'},{id:'Abby',name:'Abby',street:'Felo 2 St.'},
 {id:'Yanyan',name:'Yanyan',street:'San Simon St.'},{id:'Ivy',name:'Ivy',street:'Domingo St.'}];
const CH=Object.fromEntries(CHARS.map(c=>[c.id,c]));
const QSTREETS=[{n:'Angeles St.',boss:'Toy'},{n:'Ka Medo St.',boss:'JeyEm'},{n:'Ka Toyang St.',boss:'Met'},{n:'Felo 2 St.',boss:'Abby'},{n:'San Simon St.',boss:'Yanyan'},{n:'Domingo St.',boss:'Ivy'}];
const SHOP_CHAR_COINS=[500,650,800,1000,1250,1500], SHOP_CHAR_PESO=[79,109,129,169,209,249];
const PAMATOS=['Aswang','Mang Kepweng','Manananggal','Nuno','White Lady','Tikbalang','Aling Nena','Mang Jose'];
const RANDOS=[['Bebang','F'],['Makmak','M'],['Jangjang','M'],['Tong','M'],['Min','M'],['Cess','F'],['Jiji','F'],['Mae','F'],['Badong','M'],['Carl','M']];
const MAXPOWER=10, MAXLUCK=20;
const PNEW=['Apolaki','Mayari','Babaylan','Bernardo','Magayon','Bathala'],ALLP=PAMATOS.concat(PNEW),PNEW_COST={Apolaki:250,Mayari:400,Babaylan:600,Bernardo:900,Magayon:1500,Bathala:2500};
const pimg=n=>'assets/pamato_'+n.replace(/ /g,'_')+'.webp';
const himg=id=>'assets/hd_'+id+'.webp', cimg=id=>'assets/ch_'+id+'.webp';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1)), pick=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const luckIcon=(z=20)=>`<svg width="${z}" height="${z}" viewBox="0 0 48 48"><use href="#cl"/></svg>`;
const coinI='<span class="coin">$</span>', tekI='<span class="stk"><i></i><i></i><i></i></span>', powI='<span class="pw">🔥</span>';

/* ===== save data ===== */
const ownedP=()=>PAMATOS.concat(PNEW.filter(n=>S.pown.includes(n)));
const nextNewP=()=>PNEW.find(n=>!S.pown.includes(n));
const canBuyP=n=>PNEW.slice(0,PNEW.indexOf(n)).every(x=>S.pown.includes(x));
function grantP(n){if(!S.pown.includes(n))S.pown.push(n)}
function fixPl(o){if(!o)return;if(!o.pl)o.pl={};ALLP.forEach(p=>{if(typeof o.pl[p]!=='number')o.pl[p]=0})}
const CHARKEYS=['coins','teks','power','luckPool','pl','bp','qs','qdone','lastTopup','stats'];
function freshChar(){const pl={};ALLP.forEach(p=>pl[p]=0);
 return {coins:100,teks:20,power:10,luckPool:10,pl,bp:['Aswang','Nuno'],qs:0,qdone:{},lastTopup:0,stats:{games:0,wins:0,losses:0,mp:0,mpWins:0,quest:0}}}
function freshDaily(t){return {date:t||'',fr:{coins:{n:0,t:0},teks:{n:0,t:0},power:{n:0,t:0}},games:0,wins:0,mp:0,claimed:[0,0,0],mpWins:0,luckG:0,ads:0,adT:0,draw:0}}
const newFriendCode=()=>{const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';return Array.from({length:6},()=>A[Math.floor(Math.random()*A.length)]).join('')};
/* Active character's data lives on S top level (S.coins, S.teks ...). Other characters are stashed in S.chars. Account data (unlocked, daily limits, login, settings, friends) is shared. */
function freshSave(){
 return Object.assign({v:2,pown:[],profile:null,unlocked:['Eren','Sheng','Jak','Tin'],chars:{},daily:freshDaily(),
  login:{day:0,last:''},set:{sound:1,lang:'en'},friends:{me:newFriendCode(),following:{},followers:{}}},freshChar());
}
let S=load();
function migrate(o){const f=freshSave();o=Object.assign(f,o);
 if(!o.chars)o.chars={};if(!o.friends||!o.friends.me)o.friends=f.friends;o.friends.following=o.friends.following||{};o.friends.followers=o.friends.followers||{};
 const d=freshDaily(o.daily&&o.daily.date);o.daily=Object.assign(d,o.daily||{});
 if(!o.daily.fr||!o.daily.fr.coins||typeof o.daily.fr.coins.n!=='number')o.daily.fr=d.fr;
 if(o.profile&&o.profile.street){const m={'Angeles':'Angeles St.','Ka Medo':'Ka Medo St.','Ka Toyang':'Ka Toyang St.','Felo 2':'Felo 2 St.','Domingo':'San Simon St.','Felo 1':'Domingo St.'};if(m[o.profile.street])o.profile.street=m[o.profile.street]}
 if(!Array.isArray(o.pown))o.pown=[];o.pown=o.pown.filter(n=>PNEW.includes(n));
 /* Pamatos for Normal clears won before this reward existed: one per cleared street (any character), in order */
 {const done=new Set();[o,...Object.values(o.chars)].forEach(c=>{const q=c&&c.qdone||{};Object.keys(q).forEach(i=>{if(q[i]&&q[i][1])done.add(i)})});for(let i=o.pown.length;i<done.size&&i<PNEW.length;i++){const n=PNEW.find(x=>!o.pown.includes(x));if(n)o.pown.push(n)}}fixPl(o);Object.values(o.chars).forEach(fixPl);
 o.bp=(o.bp||[]).map(n=>ALLP.includes(n)&&(PAMATOS.includes(n)||o.pown.includes(n))?n:'Aswang');if(!o.pgrant){ // one-time: credit Pamatos for Normal clears won before Pamato rewards existed
  const done=new Set();[o.qdone,...Object.values(o.chars).map(c=>c&&c.qdone)].forEach(q=>{if(q)Object.keys(q).forEach(i=>{if(q[i]&&q[i][1])done.add(i)})});
  for(let n=o.pown.length;n<done.size&&n<PNEW.length;n++)o.pown.push(PNEW[n]);o.pgrant=1}
 o.v=2;return o}
function load(){try{const r=localStorage.getItem(KEY);if(r)return migrate(JSON.parse(r))}catch(e){}return freshSave()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function dailyCheck(){const t=today();if(S.daily.date!==t){S.daily=freshDaily(t);save()}}
function charData(id){ // snapshot of a character's own data (live one for the active character)
 if(S.profile&&id===S.profile.charId){const o={};CHARKEYS.forEach(k=>o[k]=S[k]);return o}
 return S.chars[id]||freshChar()}
function switchChar(id){if(!S.profile||S.profile.charId===id||!S.unlocked.includes(id))return false;
 const cur={};CHARKEYS.forEach(k=>cur[k]=S[k]);S.chars[S.profile.charId]=JSON.parse(JSON.stringify(cur));
 const nx=S.chars[id]||freshChar();delete S.chars[id];CHARKEYS.forEach(k=>S[k]=nx[k]);S.profile.charId=id;save();return true}
const mmss=ms=>{ms=Math.max(0,Math.ceil(ms/1000));return Math.floor(ms/60)+':'+String(ms%60).padStart(2,'0')};
function topupCheck(){ // free top-up to 5 Teks every 4 hours
 if(S.teks<5&&Date.now()-S.lastTopup>=4*3600e3){S.teks=5;S.lastTopup=Date.now();save();return true}return false}
function topupLeft(){return Math.max(0,S.lastTopup+4*3600e3-Date.now())}
function backupCode(){return 'TEKS1.'+btoa(unescape(encodeURIComponent(JSON.stringify(S))))}
function restoreCode(c){try{c=c.trim();if(!c.startsWith('TEKS1.'))return false;const o=JSON.parse(decodeURIComponent(escape(atob(c.slice(6)))));if(!o||!(o.v===1||o.v===2))return false;S=migrate(o);save();return true}catch(e){return false}}
function charName(id){return CH[id]?CH[id].name:id}
function opponentPool(){ // quick game: unlocked characters (not mine) + random silhouettes
 const pool=S.unlocked.filter(c=>!S.profile||c!==S.profile.charId).map(c=>({name:charName(c),charId:c}));
 RANDOS.forEach(([n,g])=>pool.push({name:n,charId:g==='F'?'Sheng':'Jak',sil:1}));
 return pool}
