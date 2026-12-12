'use strict';
/* ===== constants ===== */
const KEY='teks_tsa_tsub_save_v1';
const CHARS=[
 {id:'Eren',name:'Eren',street:'Ka Medo',start:1},{id:'Sheng',name:'Sheng',street:'Ka Toyang',start:1},
 {id:'Jak',name:'Jak',street:'Felo 2',start:1},{id:'Tin',name:'Tin',street:'Angeles',start:1},
 {id:'Toy',name:'Toy',street:'Angeles'},{id:'Met',name:'Met',street:'Ka Toyang'},
 {id:'JeyEm',name:'Jey Em',street:'Ka Medo'},{id:'Abby',name:'Abby',street:'Felo 2'},
 {id:'Yanyan',name:'Yanyan',street:'Domingo'},{id:'Ivy',name:'Ivy',street:'Felo 1'}];
const CH=Object.fromEntries(CHARS.map(c=>[c.id,c]));
const QSTREETS=[{n:'Angeles',boss:'Toy'},{n:'Ka Medo',boss:'JeyEm'},{n:'Ka Toyang',boss:'Met'},{n:'Felo 2',boss:'Abby'},{n:'Domingo',boss:'Yanyan'},{n:'Felo 1',boss:'Ivy'}];
const SHOP_CHAR_COINS=[500,650,800,1000,1250,1500], SHOP_CHAR_PESO=[79,109,129,169,209,249];
const PAMATOS=['Aswang','Mang Kepweng','Manananggal','Nuno','White Lady','Tikbalang','Aling Nena','Mang Jose'];
const RANDOS=[['Bebang','F'],['Makmak','M'],['Jangjang','M'],['Tong','M'],['Min','M'],['Cess','F'],['Jiji','F'],['Mae','F'],['Badong','M'],['Carl','M']];
const MAXPOWER=10, MAXLUCK=20;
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
function freshSave(){
 const pl={};PAMATOS.forEach(p=>pl[p]=0);
 return {v:1,profile:null,coins:100,teks:20,power:10,luckPool:10,pl,bp:['Aswang','Nuno'],
  unlocked:['Eren','Sheng','Jak','Tin'],qs:0,qdone:{},lastTopup:0,
  daily:{date:'',free:{coins:0,teks:0,power:0},games:0,wins:0,mp:0,claimed:[0,0,0],mpWins:0,luckG:0,ads:0},
  login:{day:0,last:''},stats:{games:0,wins:0,losses:0,mp:0,mpWins:0,quest:0},
  set:{sound:1,lang:'en'}};
}
let S=load();
function load(){try{const r=localStorage.getItem(KEY);if(r){const o=JSON.parse(r);return Object.assign(freshSave(),o)}}catch(e){}return freshSave()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function dailyCheck(){const t=today();if(S.daily.date!==t){S.daily={date:t,free:{coins:0,teks:0,power:0},games:0,wins:0,mp:0,claimed:[0,0,0],mpWins:0,luckG:0,ads:0};save()}}
function topupCheck(){ // free top-up to 5 Teks every 4 hours
 if(S.teks<5&&Date.now()-S.lastTopup>=4*3600e3){S.teks=5;S.lastTopup=Date.now();save();return true}return false}
function topupLeft(){return Math.max(0,S.lastTopup+4*3600e3-Date.now())}
function backupCode(){return 'TEKS1.'+btoa(unescape(encodeURIComponent(JSON.stringify(S))))}
function restoreCode(c){try{c=c.trim();if(!c.startsWith('TEKS1.'))return false;const o=JSON.parse(decodeURIComponent(escape(atob(c.slice(6)))));if(!o||o.v!==1)return false;S=Object.assign(freshSave(),o);save();return true}catch(e){return false}}
function charName(id){return CH[id]?CH[id].name:id}
function opponentPool(){ // quick game: unlocked characters (not mine) + random silhouettes
 const pool=S.unlocked.filter(c=>!S.profile||c!==S.profile.charId).map(c=>({name:charName(c),charId:c}));
 RANDOS.forEach(([n,g])=>pool.push({name:n,charId:g==='F'?'Sheng':'Jak',sil:1}));
 return pool}
