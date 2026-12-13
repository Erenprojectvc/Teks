'use strict';
/* Game controller: starts matches, renders views, plays the throw, settles rewards */
const G={m:null,mode:'',level:0,qi:0,active:false,guest:false,view:null,arr:[null,null,null],arrKey:'',tsId:0,settled:false,dl:0,tick:null,pending:null,palitSel:null,disc:null,discT:null,lastPhase:'',lastNotice:''};
const LNAME=['EASY','NORMAL','HARD'];
G.startSolo=function(c){G.reset();G.mode=c.mode;G.level=c.level;G.qi=c.qi||0;
 const chip=c.mode==='quest'?`QUEST · ${QSTREETS[G.qi].n.toUpperCase()} · ${LNAME[c.level]}`:`QUICK GAME · ${LNAME[c.level]}`;
 const stack=Math.min(S.teks,10),own=ownedP(),bp=shuffle(own).slice(0,2);
 const players=[{name:S.profile.name,charId:S.profile.charId,kind:'human',stack,power:S.power,bp:S.bp.slice(),own,luck:Object.assign({},S.pl)},{name:c.opp.name,charId:c.opp.charId,sil:c.opp.sil,kind:'bot',stack,power:999,bp,own,luck:{}}];
 window.__arg={chip,ms:2400};go('preload',window.__arg);G.active=true;
 setTimeout(()=>{if(!G.active)return;G.m=new Match({mode:c.mode,level:c.level,players,send:(s,v)=>{if(s===0)G.onView(v)}});G.m.start()},2400)};
G.startHost=function(guest,fair){G.reset();G.mode='mp';G.active=true;Net.send({t:'go'});
 const players=[{name:S.profile.name,charId:S.profile.charId,kind:'human',stack:Math.min(S.teks,10),power:S.power,bp:S.bp.slice(),own:ownedP(),luck:Object.assign({},S.pl)},
  {name:guest.name,charId:guest.charId,kind:'human',stack:Math.min(guest.teks,10),power:guest.power,bp:guest.bp,own:guest.own,luck:guest.luck||{}}];
 window.__arg={chip:'MULTIPLAYER · ROOM '+MPS.code,ms:2400};go('preload',window.__arg);
 setTimeout(()=>{if(!G.active)return;G.m=new Match({mode:'mp',fair,players,send:(s,v)=>{if(s===0)G.onView(v);else Net.send({t:'v',v})}});G.m.start()},2400)};
G.guestGo=function(){G.reset();G.mode='mp';G.guest=true;G.active=true;window.__arg={chip:'MULTIPLAYER · ROOM '+MPS.code,ms:2400};go('preload',window.__arg);
 setTimeout(()=>{G.ready=true;if(G.pending){const v=G.pending;G.pending=null;G.onView(v)}},2400)};
G.reset=function(){if(G.m)G.m.destroy();clearInterval(G.tick);clearTimeout(G.discT);Object.assign(G,{m:null,guest:false,view:null,arr:[null,null,null],arrKey:'',tsId:0,settled:false,pending:null,ready:false,palitSel:null,disc:null,lastPhase:'',lastNotice:'',active:false})};
G.act=function(a){if(G.guest)Net.send({t:'a',a});else if(G.m)G.m.act(0,a)};
G.onView=function(v){
 if(G.guest&&!G.ready){G.pending=v;return}
 if(v.seq<(G.view?G.view.seq:-1)&&!G.guest)return;
 G.view=v;G.dl=Date.now()+v.timer.left;
 if(CUR!=='game'&&CUR!=='over'){go('game');clearInterval(G.tick);G.tick=setInterval(tickUI,200)}
 if(CUR==='game')renderGame(v)};
function tickUI(){const v=G.view;if(!v||CUR!=='game')return;const left=Math.max(0,G.dl-Date.now()),r=$('#gring');
 if(r){const show=left<=10000&&['arrange','rearrange'].includes(v.phase)||(v.phase==='flip'&&left<=10000);r.style.display=show?'grid':'none';const s=Math.ceil(left/1000);if(r.textContent!=s){r.textContent=s;if(show&&s<=5&&s>0)SFX.tick()}}
 const b=$('#bign');if(b&&v.phase==='count'){const s=Math.max(1,Math.ceil(left/1000));if(b.textContent!=s){b.textContent=s;b.style.animation='none';void b.offsetWidth;b.style.animation='';SFX.tick()}}}
/* ---- net trouble ---- */
G.netGone=function(bad){if(!G.active||G.settled)return;
 if(!bad){clearInterval(G.discT);G.disc=null;const d=$('#gdisc');if(d)d.innerHTML='';return}
 if(G.disc!==null)return;G.disc=10;const upd=()=>{const d=$('#gdisc');if(d)d.innerHTML=`<div class="disc">${G.guest?'Host':'Opponent'} disconnected… ${G.disc}s</div>`};upd();
 G.discT=setInterval(()=>{G.disc--;upd();if(G.disc<=0){clearInterval(G.discT);G.disc=null;
   if(G.guest){const v=Object.assign({},G.view||{},{phase:'over',over:{reason:'hostgone',winner:'draw'}});G.finish(v)}else if(G.m)G.m.drop(1)}},1000)};
/* ---- skeleton ---- */
R.game=()=>`<div class="gh" id="gh"></div><div class="gb" id="gb"></div><div class="gf" id="gf"></div><div id="gdisc" style="position:absolute;inset:0;z-index:40;pointer-events:none"></div>`;
const cardOf=(v,id)=>id==='P'?v.pan:(id===v.role?v.me.play:v.opp.play);
const LBL={T:'YOURS',Y:"OPPONENT'S",P:'PANANGGULO'};
const backCard=w=>`<div class="cback" style="width:${w}px;height:${Math.round(w*1.5)}px;margin:0 auto"><img src="assets/logo.webp"></div>`;
const roleTxt=r=>r==='T'?'TAGATIRA':'TAGATAYA';
function renderGame(v){
 if(v.notice&&v.notice!==G.lastNotice){toast(v.notice);G.lastNotice=v.notice}
 $('#gh').innerHTML=`${head(v.opp.charId,v.opp.sil)}<div style="flex:1;min-width:0"><b>${esc(v.opp.name)}</b><small>Stack ${v.opp.stack} · ${esc(v.opp.play)}</small></div><span class="badge" style="background:${v.role==='T'?'var(--teal)':'var(--red)'};font-size:11px;padding:3px 8px">${roleTxt(v.role==='T'?'Y':'T')}</span><div id="gring" class="ring" style="display:none;width:42px;height:42px;font-size:18px"></div>`;
 $('#gf').innerHTML=`${head(v.me.charId)}<div style="flex:1;min-width:0"><b>${esc(v.me.name)}</b><small>Stack ${v.me.stack}${v.fair?'':' · 🔥 '+v.me.power}</small></div><span class="badge" style="background:${v.role==='T'?'var(--red)':'var(--teal)'};font-size:11px;padding:3px 8px">${roleTxt(v.role)}</span>${v.canQuit&&v.phase!=='over'?'<div class="plate sm n" style="height:32px;font-size:13px;box-shadow:0 3px 0 #0006;border-color:var(--cream)" data-a="gquit">QUIT</div>':''}`;
 const b=$('#gb');
 if(v.phase!=='palit'&&modalEl.dataset.lock&&G.palitOpen){closeModal();G.palitOpen=false}
 if(v.phase==='over'){G.finish(v);return}
 if(v.phase==='flip'||v.phase==='flipres')b.innerHTML=bodyFlip(v);
 else if(v.phase==='arrange'||v.phase==='rearrange'){G.tsId=0;const key=v.phase+':'+v.turn+':'+v.throws;
   if(G.arrKey!==key){G.arrKey=key;G.arr=v.phase==='rearrange'&&v.arr?v.arr.slice():[null,null,null];if(v.role==='Y'&&v.phase==='arrange')setTimeout(()=>G.act({t:'bet',kind:'custom',n:1}),50)}
   b.innerHTML=v.role==='T'?bodyArrT(v):bodyArrY(v);if(v.role==='T')bindDrag()}
 else if(v.phase==='count')b.innerHTML=bodyCount(v);
 else if(v.phase==='throw'||v.phase==='result'){if(G.tsId!==v.th.id)buildThrow(v,v.phase==='throw');if(v.phase==='result')showResult(v)}
 else if(v.phase==='palit'){if(G.tsId!==-1&&!$('#gov'))b.innerHTML='';showPalit(v)}
 tickUI()}
/* ---- phase bodies ---- */
function bodyFlip(v){const f=v.flip,both=v.phase==='flipres',card=(n,face)=>face===0?backCard(104):`<img class="card" src="${pimg(n)}" style="width:104px">`;
 const lab=(x)=>x===1?'TSA':'TSUB';
 return `<div class="hd" style="padding-top:12px">WHO GOES FIRST?</div><div class="txt" style="text-align:center;font-weight:700">Tsa (face up) goes first as the Tagatira</div>
<div style="display:flex;justify-content:space-around;margin-top:22px;align-items:flex-start;padding:0 8px"><div style="text-align:center;width:150px"><div class="pf" style="margin:0 auto 6px">${head(v.me.charId).replace('class="pf','class="').replace(/^<div class="/,'<div class="pf ')}</div><b class="an" style="font-size:15px">${esc(v.me.name)}</b><div style="margin-top:8px">${card(v.me.play,both?f.mine:1)}</div>
${both?`<div class="an" style="margin-top:8px;font-size:20px;color:${f.mine?'var(--teal)':'var(--red)'}">${lab(f.mine)}</div>`:f.mineDone?'<div class="plate g" style="margin:14px auto 0;width:128px;height:44px;font-size:14px;letter-spacing:0">FLIPPED ✓</div>':'<div class="plate r" data-a="gflip" style="margin:14px auto 0;width:128px;height:44px">FLIP</div>'}</div>
<div class="an" style="font-size:26px;color:var(--red);margin-top:140px">VS</div>
<div style="text-align:center;width:150px"><div class="pf" style="margin:0 auto 6px">${head(v.opp.charId,v.opp.sil).replace(/^<div class="pf[^"]*">/,'').replace(/<\/div>$/,'')}</div><b class="an" style="font-size:15px">${esc(v.opp.name)}</b><div style="margin-top:8px">${card(v.opp.play,both?f.opp:1)}</div>
${both?`<div class="an" style="margin-top:8px;font-size:20px;color:${f.opp?'var(--teal)':'var(--red)'}">${lab(f.opp)}</div>`:`<div class="plate g" style="margin:14px auto 0;width:128px;height:44px;font-size:14px;letter-spacing:0">${f.oppDone?'FLIPPED ✓':'WAITING…'}</div>`}</div></div>
${both?`<div class="an" style="text-align:center;margin-top:22px;font-size:22px;color:var(--navy)">${f.mine===f.opp?'DRAW · FLIP AGAIN':(f.mine?'YOU GO FIRST!':esc(v.opp.name.toUpperCase())+' GOES FIRST')}</div>`:'<div class="txt" style="text-align:center;margin-top:20px;font-weight:700">Pure chance · auto-flip when time runs out</div>'}`}
function powerPanel(v,lock){if(v.fair)return `<div class="pn" style="margin:10px 14px 0;padding:10px;text-align:center;font-size:12px;font-weight:700">FAIR MODE · no Luck or Power</div>`;
 const pw=v.me.power,sp=v.me.sp,cells=Array.from({length:MAXPOWER},(_,i)=>`<i class="${i<pw-sp?'':(i<pw?'s':'o')}"></i>`).join('');
 return `<div class="pn" style="margin:10px 14px 0;padding:9px 14px"><div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700;margin-bottom:6px"><span>🔥 POWER (only you see this)</span><b class="an">${pw-sp} LEFT</b></div><div class="bar">${cells}</div><div style="display:flex;justify-content:center;gap:16px;align-items:center;margin-top:7px;font-weight:700"><div class="btn2 ${lock||sp<=0?'off':''}" data-a="gpow" data-d="-1">−</div>Spend <b class="an" style="font-size:20px">${sp}</b><div class="btn2 ${lock||sp>=pw?'off':''}" data-a="gpow" data-d="1">+</div></div></div>`}
function bodyArrT(v){const lock=v.myLock,tray=['T','Y','P'].filter(x=>!G.arr.includes(x));const full=G.arr.every(x=>x);
 const slotH=G.arr.map((id,i)=>`<div class="slot" data-i="${i}">${id?`<img class="card dc" data-id="${id}" data-from="${i}" src="${pimg(cardOf(v,id))}" style="position:absolute;inset:-3px;width:104px;height:156px">`:'<span style="opacity:.6">drop here</span>'}</div>`).join('');
 const trayH=['T','Y','P'].map(id=>`<div style="width:104px;height:170px">${tray.includes(id)?`<img class="card dc" data-id="${id}" data-from="tray" src="${pimg(cardOf(v,id))}" style="width:100px"><div class="lbl">${LBL[id]}</div>`:''}</div>`).join('');
 return `<div class="txt" style="text-align:center;font-weight:700;margin-top:8px">${lock?'Pitik! Waiting for the Tagataya…':'Drag the cards into the slots (only you see this)'}</div>
<div style="display:flex;gap:8px;justify-content:center;margin-top:8px">${slotH}</div><div style="display:flex;gap:8px;justify-content:center;margin-top:8px">${trayH}</div>
${powerPanel(v,lock)}<div style="position:absolute;left:22px;right:22px;bottom:10px"><div class="plate ${lock||!full?'g':'r'}" data-a="gpitik">${lock?'LOCKED ✓':'PITIK / FLIP'}</div></div>`}
function bodyArrY(v){const lock=v.myLock,bo=v.betOpts,mb=v.myBet||{kind:'custom',n:1};
 const opt=(k,t,s,dis)=>`<div class="plate sm ${mb.kind===k?'r':'n'} ${dis||lock?'g':''}" style="flex:1;height:48px;font-size:12px;letter-spacing:.5px;line-height:1.1" data-a="gbet" data-k="${k}">${t}<br><span style="font-family:Roboto;font-size:10px;letter-spacing:0">${s}</span></div>`;
 return `<div class="txt" style="text-align:center;font-weight:700;margin-top:8px">${v.opp.locked?'Tagatira is ready ✓':'Tagatira is arranging the Teks…'}</div>
<div style="display:flex;gap:10px;justify-content:center;margin-top:8px"><div style="text-align:center"><img class="card" src="${pimg(v.me.play)}" style="width:70px"><div class="lbl">YOURS</div></div><div style="text-align:center"><img class="card" src="${pimg(v.opp.play)}" style="width:70px"><div class="lbl">OPPONENT'S</div></div><div style="text-align:center"><img class="card" src="${pimg(v.pan)}" style="width:70px"><div class="lbl">PANANGGULO</div></div></div>
<div class="pn" style="margin:10px 14px 0;padding:10px 12px"><div style="font-size:12px;font-weight:700;margin-bottom:6px">PLACE YOUR BET</div><div style="display:flex;gap:6px">${opt('all','PATI PATO NA',bo.all+' Teks',false)}${opt('match',"PATI PATO N'YA",bo.match?bo.match+' Teks':'not enough',!bo.match)}</div>
<div style="display:flex;justify-content:center;gap:12px;align-items:center;margin-top:10px;font-weight:700"><div class="btn2 ${lock||mb.kind!=='custom'&&false?'off':''} ${lock?'off':''}" data-a="gbetd" data-d="-1">−</div><div class="plate sm ${mb.kind==='custom'?'r':'n'} ${lock?'g':''}" style="min-width:150px" data-a="gbet" data-k="custom" data-n="${mb.kind==='custom'?mb.n:1}">CUSTOM · ${mb.kind==='custom'?mb.n:1}</div><div class="btn2 ${lock?'off':''}" data-a="gbetd" data-d="1">+</div></div><div class="lbl" style="margin-top:6px">Custom bet: 1 to ${bo.max} Teks · Your bet: <b>${mb.n} Teks</b></div></div>
${powerPanel(v,lock)}<div style="position:absolute;left:22px;right:22px;bottom:10px"><div class="plate ${lock?'g':'t'}" data-a="gtaya">${lock?'TAYA ✓ WAITING…':'TAYA!'}</div></div>`}
function bodyCount(v){const b=v.bet;return `<div class="hd" style="padding-top:20px">${b.kind==='all'?'PATI PATO NA!':b.kind==='match'?"PATI PATO N'YA!":'BET REVEALED'}</div><div class="an" style="text-align:center;font-size:26px;color:var(--navy);margin-top:6px">${b.n} TEKS ON THE LINE</div><div style="margin-top:26px"><div class="bigno" id="bign">5</div></div>
<div style="display:flex;gap:14px;justify-content:center;margin-top:24px"><div style="text-align:center"><img class="card" src="${pimg(v.me.play)}" style="width:64px"><div class="lbl">YOURS</div></div><div style="text-align:center"><img class="card" src="${pimg(v.pan)}" style="width:64px"><div class="lbl">PANANGGULO</div></div><div style="text-align:center"><img class="card" src="${pimg(v.opp.play)}" style="width:64px"><div class="lbl">OPPONENT'S</div></div></div><div class="txt" style="text-align:center;margin-top:20px;font-weight:700">Get ready… the Tagatira flicks!</div>`}
/* ---- actions ---- */
A.gflip=()=>{SFX.flip();G.act({t:'flip'})};
A.gpow=el=>{const v=G.view;if(!v)return;G.act({t:'pow',n:v.me.sp+(+el.dataset.d)})};
A.gbet=el=>{const v=G.view;if(!v||v.myLock)return;const k=el.dataset.k;if(k==='match'&&!v.betOpts.match){SFX.err();return}G.act({t:'bet',kind:k,n:k==='custom'?(+el.dataset.n||1):0})};
A.gbetd=el=>{const v=G.view;if(!v||v.myLock)return;const cur=v.myBet&&v.myBet.kind==='custom'?v.myBet.n:1;G.act({t:'bet',kind:'custom',n:clamp(cur+(+el.dataset.d),1,v.betOpts.max)})};
A.gpitik=()=>{const v=G.view;if(!v||v.myLock||!G.arr.every(x=>x))return;G.act({t:'lock',arr:G.arr.slice()})};
A.gtaya=()=>{const v=G.view;if(!v||v.myLock)return;G.act({t:'lock'})};
A.gquit=()=>{const v=G.view;modal(`<h3>QUIT THE GAME?</h3><p>The player with more Teks wins.${G.mode==='quest'?' In Quest, quitting counts as a loss.':''}</p><div class="plate r" data-a="gquit2">YES, QUIT</div><div class="plate n" data-a="close">KEEP PLAYING</div>`)};
A.gquit2=()=>{closeModal();G.act({t:'quit'})};
/* ---- drag & drop for the Tagatira arrangement ---- */
function bindDrag(){$$('.dc').forEach(el=>{el.onpointerdown=e=>{e.preventDefault();const id=el.dataset.id,from=el.dataset.from,r=el.getBoundingClientRect(),sx=e.clientX,sy=e.clientY;let moved=false,gh=null;
 const move=ev=>{if(!moved&&Math.hypot(ev.clientX-sx,ev.clientY-sy)<8)return;if(!moved){moved=true;gh=el.cloneNode();gh.className='card ghost';gh.style.width=r.width+'px';gh.style.height='auto';document.body.appendChild(gh);el.style.opacity=.35}
  gh.style.left=ev.clientX+'px';gh.style.top=ev.clientY+'px';$$('.slot').forEach(s=>s.classList.remove('hot'));const t=document.elementFromPoint(ev.clientX,ev.clientY);const s=t&&t.closest('.slot');if(s)s.classList.add('hot')};
 const up=ev=>{document.removeEventListener('pointermove',move);document.removeEventListener('pointerup',up);document.removeEventListener('pointercancel',up);if(gh)gh.remove();
  if(G.view&&G.view.myLock){renderGame(G.view);return}
  if(!moved){if(from==='tray'){const i=G.arr.indexOf(null);if(i>=0)G.arr[i]=id}else G.arr[+from]=null;SFX.tap()}
  else{const t=document.elementFromPoint(ev.clientX,ev.clientY),s=t&&t.closest('.slot');
   if(s){const i=+s.dataset.i;if(from==='tray')G.arr[i]=id;else{const j=+from,tmp=G.arr[i];G.arr[i]=id;G.arr[j]=tmp}SFX.tap()}else if(from!=='tray')G.arr[+from]=null}
  renderGame(G.view)};
 document.addEventListener('pointermove',move);document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up)}})}
/* ---- the throw ---- */
function buildThrow(v,animate){
 G.tsId=v.th.id;const b=$('#gb'),BH=STAGEH-126,TW_=64,TH_=96,order=v.th.order,faces={T:v.th.faces[0],Y:v.th.faces[1],P:v.th.faces[2]};
 const land={};order.forEach((id,i)=>land[id]=[[22,0],[158,0],[294,0]][i]);const LY=Math.max(40,BH*.2);
 const hx=205,hy=BH+8; // hand box left, bottom
 b.innerHTML=`<div id="ts" style="position:absolute;inset:0;perspective:900px;overflow:hidden"><div class="an" style="position:absolute;top:8px;left:0;right:0;text-align:center;font-size:20px;color:var(--navy)">${roleTxt(v.role==='T'?'T':'Y')==='TAGATIRA'?'YOU FLICK!':esc(v.opp.name.toUpperCase())+' FLICKS!'}</div><div id="hand" style="left:${hx}px;bottom:-12px">${[1,2,3].map(i=>`<img src="assets/hand${i}.webp" id="hp${i}" style="opacity:${i===1?1:0}">`).join('')}</div></div><div id="gov"></div>`;
 const ts=$('#ts');const mk=id=>{const d=document.createElement('div');d.className='tkc';d.id='tk-'+id;d.innerHTML='<div class="cback"><img src="assets/logo.webp"></div>';ts.appendChild(d);return d};
 const cards={T:mk('T'),Y:mk('Y'),P:mk('P')};
 const reveal=()=>{order.forEach(id=>{const c=cards[id],f=faces[id];c.style.transform=`translate(${land[id][0]}px,${LY}px) rotate(${(order.indexOf(id)-1)*4}deg)`;
   if(f===1)c.innerHTML=`<img class="fr" src="${pimg(cardOf(v,id))}">`;c.insertAdjacentHTML('beforeend',`<div class="tag">${f?'TSA':'TSUB'}</div>`)})};
 if(!animate){order.forEach(id=>{cards[id].style.left='0';cards[id].style.top='0'});$('#hp1').style.opacity=0;$('#hp3').style.opacity=1;reveal();return}
 const start=[hx+75-68+0.62*136,BH-240];
 order.forEach(id=>{cards[id].style.left='0';cards[id].style.top='0';cards[id].style.transform=`translate(${hx+10}px,${BH-230}px) rotate(-8deg)`;cards[id].style.zIndex=3});
 const pose=n=>{[1,2,3].forEach(i=>{$('#hp'+i)&&($('#hp'+i).style.opacity=i===n?1:0)})};
 const setP2=()=>{pose(2);const h=$('#hand');if(h)h.style.transform='rotate(-4deg)'};
 setTimeout(()=>{if(G.tsId===v.th.id)setP2()},500);
 setTimeout(()=>{if(G.tsId!==v.th.id)return;pose(3);const h=$('#hand');if(h)h.style.transform='';SFX.flip();
  const t0=performance.now();
  order.forEach((id,k)=>{const x1=land[id][0]+TW_*0,y1=LY,x0=start[0]-32,y0=start[1],dur=1450,delay=k*70,H=BH*.3+k*14,spin=540+k*180,rot=(k-1)*16;
   (function f(t){if(G.tsId!==v.th.id)return;const u=Math.min(1,Math.max(0,(t-t0-delay)/dur));
    const x=x0+(x1-x0)*u,y=y0+(y1-y0)*u-4*H*u*(1-u),sc=.7+.45*Math.sin(Math.PI*u)+.3*u*0;
    cards[id].style.transform=`translate(${x}px,${y}px) rotateX(${u*spin}deg) rotateZ(${Math.sin(u*Math.PI*2)*rot}deg) scale(${sc>1?sc:Math.max(sc,.7)})`;
    if(u<1)requestAnimationFrame(f)})(t0)});
  setTimeout(()=>{if(G.tsId===v.th.id){SFX.land()}},1450+140);
  setTimeout(()=>{if(G.tsId===v.th.id){reveal();SFX.flip();const h=$('#hand');if(h)h.style.opacity=.0;}},1700)},1000)}
function showResult(v){const g=$('#gov');if(!g||g.dataset.done===String(v.th.id))return;g.dataset.done=v.th.id;const r=v.res;
 if(r.winner==='tie'){g.innerHTML=`<div class="banner">TABLA!<small>Same result · throw again</small></div>`;SFX.tie()}
 else{const lone=(r.w==='T')?'T':'Y',c=$('#tk-'+lone);if(c)c.classList.add('lone');
  if(r.winner==='me'){g.innerHTML=`<div class="banner win">YOU WIN!<small>+${r.amt} Teks</small></div>`;SFX.win()}else{g.innerHTML=`<div class="banner lose">YOU LOSE<small>−${r.amt} Teks</small></div>`;SFX.lose()}}}
/* ---- Palit Pato ---- */
function showPalit(v){const p=v.palit;G.palitOpen=true;
 const sel=G.palitSel,cardsH=p.opts.map(n=>`<div data-a="gpsel" data-n="${esc(n)}" style="text-align:center"><img class="card" src="${pimg(n)}" style="width:62px;${sel===n?'outline:3px solid var(--red);outline-offset:2px':''}"><div class="lbl" style="font-size:9px">${esc(n)}</div></div>`).join('');
 if(!p.elig){modal(`<h3>PALIT PATO</h3><p>Only the next <b>Tagataya</b> can swap Pamato. Wait for your turn as Tagataya.</p>`,1);return}
 if(p.done){modal(`<h3>PALIT PATO</h3><p>Waiting for the other player…</p>`,1);return}
 modal(`<h3>PALIT PATO?</h3><p>Swap your Pamato for the next turn? Now: <b>${esc(v.me.play)}</b>. You can’t pick ${esc(v.opp.play)} (your opponent’s).</p><div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;max-height:150px;overflow:auto">${p.opts.length?cardsH:'<p>No other Pamato is available.</p>'}</div>
 <div style="display:flex;gap:10px"><div class="plate sm n" style="flex:1" data-a="gpno">NO</div><div class="plate sm ${sel?'r':'g'}" style="flex:1" data-a="gpyes">SWITCH</div></div>`,1)}
A.gpsel=el=>{const n=el.dataset.n;if(G.palitSel!==n){G.palitSel=n;G.act({t:'palit',yes:true})}else G.palitSel=null;if(G.view)showPalit(G.view)};
A.gpno=()=>{G.palitSel=null;G.act({t:'palit',yes:false})};
A.gpyes=()=>{if(!G.palitSel)return;const n=G.palitSel;G.palitSel=null;G.act({t:'palit',yes:true,to:n})};
/* ---- settle + over screen ---- */
G.finish=function(v){if(G.settled)return;G.settled=true;clearInterval(G.tick);clearInterval(G.discT);closeModal();G.palitOpen=false;
 const sm=settle(v);if(G.m){G.m.destroy()}if(G.guest)Net.close();else setTimeout(()=>{if(!G.active)Net.close()},3000);G.active=false;SFX[sm.res==='win'?'win':sm.res==='loss'?'lose':'tie']();go('over',sm)};
function settle(v){const o=v.over,m=G.mode;
 if(o.reason==='hostgone')return{res:'none',title:'HOST LEFT',why:'The host disconnected. Nothing was changed.',lines:[],tk:null};
 let res=o.winner==='me'?'win':o.winner==='opp'?'loss':'draw';const quitMe=o.reason==='quit'&&o.quitter==='me';if(m==='quest'&&quitMe)res='loss';
 dailyCheck();const d=S.daily,st=S.stats;st.games++;d.games++;if(res==='win'){st.wins++;d.wins++}if(res==='loss')st.losses++;if(m==='mp'){st.mp++;d.mp++;if(res==='win')st.mpWins++}
 let dT=0;if(o.reason!=='disconnect'){dT=o.myStack-o.myStart;S.teks=Math.max(0,S.teks+dT);S.power=Math.max(0,S.power-(o.spent||0));if(res==='loss')(o.used||[]).forEach(n=>S.pl[n]=Math.max(0,(S.pl[n]||0)-3))}
 let c=0,t=0,p=0,l=0;const lines=[];
 if(m==='quick'){c+=2;if(res==='win'&&d.mpWins<10){d.mpWins++;c+=[5,10,20][G.level];p+=[0,1,1][G.level]}else if(res==='win')lines.push('Daily win rewards used up (10 wins)')}
 if(m==='mp'){c+=3;if(res==='win'&&d.mpWins<10){d.mpWins++;c+=15;p+=1;l+=1}else if(res==='win')lines.push('Daily win rewards used up (10 wins)')}
 if(m==='quest'&&res==='win'){const i=G.qi,k=G.level,mul=1+.2*i,rp=lvlDone(i,k),f=rp?.25:1;
  const base=[[20,5,0],[40,5,1],[80,10,2]][k];c+=Math.round(base[0]*mul*f);t+=Math.round(base[1]*mul*f);l+=rp?0:Math.round(base[2]*(1)),
  S.qdone[i]=S.qdone[i]||{};S.qdone[i][k]=1;if(!rp)st.quest++;
  if(k===1&&!rp){const np=nextNewP();if(np){grantP(np);lines.push('★ '+np+' Pamato unlocked!');SFX.unlock()}else{c+=50;lines.push('All Pamatos owned · +50 bonus coins')}}
  if(k===2&&!rp){S.qs=Math.max(S.qs,Math.min(5,i+1));const b=QSTREETS[i].boss;if(!S.unlocked.includes(b)){S.unlocked.push(b);lines.push('★ '+charName(b)+' unlocked!');SFX.unlock()}else{c+=100;lines.push('You already own '+charName(b)+' · +100 bonus coins')}}}
 const room=Math.max(0,3-d.luckG);if(l>room)l=room;d.luckG+=l;
 S.coins+=c;S.teks+=t;S.power=Math.min(MAXPOWER,S.power+p);S.luckPool+=l;save();
 if(c)lines.unshift(coinI+' +'+c+' coins');if(t)lines.unshift(tekI+' +'+t+' Teks');if(p)lines.push(powI+' +'+p+' Power');if(l)lines.push(luckIcon(16)+' +'+l+' Luck');
 const why=o.reason==='stack0'?(res==='win'?'You won every Teks!':'You ran out of Teks.'):o.reason==='disconnect'?'Your opponent disconnected.':o.reason==='quit'?(o.quitter==='me'?'You quit.':'Your opponent quit.')+(res==='draw'?' Same number of Teks: draw.':' The player with more Teks wins.'):'';
 return{res,title:res==='win'?'YOU WIN!':res==='loss'?'YOU LOSE':'DRAW',why,lines,tk:o.reason==='disconnect'?0:dT,my:o.myTotal,their:o.theirTotal,stack0:o.reason==='stack0'}}
R.over=sm=>`<div class="full"></div><div style="position:absolute;left:0;right:0;top:46px;text-align:center"><div class="an" style="font-size:46px;color:${sm.res==='win'?'#fff':sm.res==='loss'?'#ffd0c4':'var(--cream)'};text-shadow:0 4px 0 var(--navy),0 0 14px var(--navy)">${sm.title}</div></div>
<div class="pn" style="position:absolute;left:18px;right:18px;top:120px;padding:16px;text-align:center"><p class="txt" style="font-weight:700">${sm.why}</p>
${sm.tk===null?'':`<div class="row" style="justify-content:center;margin-top:8px;gap:18px"><div><div class="lbl">YOUR TEKS</div><b class="an" style="font-size:26px">${sm.my}</b></div><div class="an" style="color:var(--red);font-size:22px">VS</div><div><div class="lbl">THEIRS</div><b class="an" style="font-size:26px">${sm.their}</b></div></div>${sm.stack0?'<div class="lbl" style="margin-top:2px">The winner’s total counts the opponent’s 2 Pamatos (+2)</div>':''}<div class="item" style="margin-top:12px;justify-content:center">${tekI} Teks ${sm.tk>=0?'+':'−'}${Math.abs(sm.tk)} · now ${S.teks}</div>`}
${sm.lines.length?`<div class="sec" style="margin:12px 0 6px">REWARDS</div>${sm.lines.map(x=>`<div class="item" style="justify-content:center">${x}</div>`).join('')}`:''}
<div class="plate r" data-a="gdone" style="margin-top:14px">CONTINUE</div></div>`;
P.over=sm=>{};
A.gdone=()=>go('endload');
