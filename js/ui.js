'use strict';
const stage=$('#stage'),scr=$('#scr'),modalEl=$('#modal'),toastEl=$('#toast');
let CUR='',STAGEH=740;
const R={},P={},A={};
function fit(){const s=Math.min(innerWidth/380,innerHeight/640,1.7);STAGEH=innerHeight/s;stage.style.height=STAGEH+'px';stage.style.transform=`translate(${(innerWidth-380*s)/2}px,0) scale(${s})`;stage.dataset.s=s}
addEventListener('resize',fit);
function toast(t){const d=document.createElement('div');d.textContent=t;toastEl.appendChild(d);setTimeout(()=>d.remove(),3100)}
function modal(html,lock){modalEl.innerHTML='<div class="mbox">'+html+'</div>';modalEl.classList.add('on');modalEl.dataset.lock=lock?'1':''}
function closeModal(){modalEl.classList.remove('on');modalEl.innerHTML=''}
modalEl.addEventListener('click',e=>{if(e.target===modalEl&&!modalEl.dataset.lock)closeModal()});
function go(name,arg){if((name==='mp'||name==='home')&&!(window.G&&G.active))Net.close();closeModal();CUR=name;scr.innerHTML=R[name](arg)||'';if(P[name])P[name](arg)}
function rerender(){go(CUR,window.__arg)}
stage.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el)return;SFX.tap();const f=A[el.dataset.a];if(f)f(el,e)});
const head=(id,sil)=>`<div class="pf ${sil?'sil':''}"><img src="${himg(id)}"></div>`;
const tabs=on=>'<div class="tabs">'+[['🏠','Home','home'],['🧍','Character','character'],['🎒','Inventory','inventory'],['🛒','Shop','shop'],['⋯','More','more']].map(([i,n,t])=>`<div class="${n===on?'on':''}" data-a="to" data-to="${t}"><span>${i}</span>${n}</div>`).join('')+'</div>';
const pills=(extra='')=>`<div class="res"><div class="pill">${coinI}${S.coins}</div><div class="pill">${tekI}${S.teks}</div><div class="pill">${powI}${S.power}</div>${extra}</div>`;
const backBar=(title,to='home')=>`<div class="bar2"><span class="bk" data-a="to" data-to="${to}">‹ BACK</span><span class="ttl">${title}</span><span style="width:60px"></span></div>`;
A.to=el=>{if(el.dataset.to==='character')CV=null;go(el.dataset.to)};
A.close=()=>closeModal();

/* ---------- splash + onboarding ---------- */
R.splash=()=>`<div class="full"></div><div style="position:absolute;left:0;right:0;top:140px;text-align:center"><img src="assets/logo.webp" style="width:300px;filter:drop-shadow(0 8px 10px #0005);animation:pop .6s"><div class="an" style="color:var(--cream);font-size:20px;margin-top:10px;text-shadow:0 2px 0 var(--navy),0 0 10px var(--navy)">TSA TSUB · MOBILE</div></div>
<div class="an" data-a="start" style="position:absolute;left:0;right:0;bottom:90px;text-align:center;color:var(--cream);font-size:22px;letter-spacing:3px;text-shadow:0 2px 0 var(--navy),0 0 8px var(--navy);animation:wig 1.2s infinite">TAP TO START</div><div data-a="start" style="position:absolute;inset:0"></div>`;
A.start=()=>{SFX.flip();go(S.profile?'home':'onboard')};
let OB={char:'Eren',name:'',street:'Ka Medo St.',touched:false};
R.onboard=()=>{
 const tiles=CHARS.map(c=>{const open=c.start,cur=QSTREETS[0].boss===c.id;return `<div class="tile ${open?'':'lk'} ${OB.char===c.id?'sel':''}" ${open?`data-a="obc" data-id="${c.id}"`:''}><img src="${himg(c.id)}">${open?'':`<div class="q ${cur?'':'big'}">${cur?esc(c.name)+'<br>🔒':'?'}</div>`}</div>`}).join('');
 return `<div class="hd" style="padding-top:18px">CHOOSE YOUR CHARACTER</div>
<div style="padding:10px 16px 0"><input id="obn" class="inp" maxlength="12" placeholder="Your username" value="${esc(OB.name)}"></div>
<div style="text-align:center;margin-top:4px"><img class="cimg" src="${cimg(OB.char)}" style="height:215px"></div><div style="text-align:center;margin-top:4px"><span class="nameplate">${esc(charName(OB.char))}</span></div>
<div class="pn" style="margin:10px 16px 0;padding:10px"><div class="tg">${tiles}</div></div>
<div style="margin:8px 16px 0"><div style="font-size:11px;font-weight:700;margin:0 4px 3px">Your street <span style="color:#6b5a46;font-weight:400">· default for ${esc(charName(OB.char))}, you can change it</span></div><input id="obs" class="inp" style="height:42px" maxlength="20" value="${esc(OB.street)}"></div>
<div style="position:absolute;left:22px;right:22px;bottom:16px"><div class="plate t" data-a="obsave">SAVE &amp; START</div></div>`};
P.onboard=()=>{$('#obn').oninput=e=>OB.name=e.target.value;$('#obs').oninput=e=>{OB.street=e.target.value;OB.touched=true}};
A.obc=el=>{OB.char=el.dataset.id;if(!OB.touched)OB.street=CH[OB.char].street;go('onboard')};
A.obsave=()=>{const n=($('#obn').value||'').trim();if(!n){toast('Type your username first');SFX.err();return}
 S.profile={name:n,street:($('#obs').value||'').trim(),charId:OB.char};save();SFX.unlock();Pres.start();go('home')};

/* ---------- home ---------- */
function claimable(){dailyCheck();let n=0;const d=S.daily;if(S.login.last!==today())n++;if(d.games>=3&&!d.claimed[0])n++;if(d.wins>=2&&!d.claimed[1])n++;if(d.mp>=1&&!d.claimed[2])n++;return n}
R.home=()=>{dailyCheck();const p=S.profile,c=claimable();return `<div class="top"><div data-a="profile">${head(p.charId)}</div><div class="wel"><b>WELCOME, ${esc(p.name.toUpperCase())}!</b><i>Ano, bet pati pato na?</i></div><div style="width:42px"></div></div>
${pills()}
<div class="side"><div class="task" data-a="to" data-to="tasks">📋${c?`<b>${c}</b>`:''}</div><div class="task" data-a="to" data-to="draw">🎡${S.daily.draw?'':'<b>!</b>'}</div><div class="task" data-a="to" data-to="friends">👥</div></div>
<div style="position:absolute;left:0;right:0;top:118px;text-align:center"><img class="cimg" src="${cimg(p.charId)}" style="height:${clamp(STAGEH-118-310,170,320)}px"></div>
<div style="position:absolute;left:0;right:0;bottom:252px;text-align:center"><span class="nameplate">${esc(charName(p.charId).toUpperCase())}</span></div>
<div style="position:absolute;left:22px;right:22px;bottom:78px;display:flex;flex-direction:column;gap:10px"><div class="plate r" data-a="to" data-to="quick">QUICK GAME</div><div class="plate n" data-a="to" data-to="qmap">QUEST</div><div class="plate t" data-a="to" data-to="mp">MULTIPLAYER</div></div>${tabs('Home')}`};
A.profile=()=>modal(`<h3>PROFILE</h3><div class="plate sm n" data-a="pedit" style="margin-top:6px">EDIT PROFILE</div><div class="plate sm t" data-a="pswitch">SWITCH CHARACTER</div><div class="plate sm r" data-a="pdelete">DELETE ACCOUNT</div><div class="plate sm g" data-a="close" style="background:#d9cdb0;color:var(--navy);pointer-events:auto;box-shadow:0 3px 0 #8a7a60">CLOSE</div>`);
A.pedit=()=>modal(`<h3>EDIT PROFILE</h3><p>Username</p><input id="pn" class="inp" maxlength="12" value="${esc(S.profile.name)}"><p>Your street</p><input id="ps" class="inp" maxlength="20" value="${esc(S.profile.street)}"><div class="plate t" data-a="pesave">SAVE</div>`);
A.pesave=()=>{const n=$('#pn').value.trim();if(!n){toast('Username can’t be empty');return}S.profile.name=n;S.profile.street=$('#ps').value.trim();save();go('home')};
A.pswitch=()=>modal(`<h3>SWITCH CHARACTER</h3><p>Each character keeps its own stats and resources.</p><div class="tg" style="grid-template-columns:repeat(4,1fr)">${S.unlocked.map(id=>`<div class="tile ${S.profile.charId===id?'sel':''}" data-a="pickchar" data-id="${id}"><img src="${himg(id)}"></div>`).join('')}</div>`);
A.pickchar=el=>{const id=el.dataset.id;if(switchChar(id)){toast('Switched to '+charName(id));SFX.unlock()}closeModal();go(CUR)};
A.pdelete=()=>modal(`<h3>DELETE ACCOUNT</h3><p>This erases everything on this phone. Type your username <b>${esc(S.profile.name)}</b> to confirm.</p><input id="pdel" class="inp"><div class="plate r" data-a="pdelgo">DELETE FOREVER</div>`);
A.pdelgo=()=>{if($('#pdel').value.trim()!==S.profile.name){toast('Username doesn’t match');SFX.err();return}Pres.reset();S=freshSave();save();OB={char:'Eren',name:'',street:'Ka Medo St.',touched:false};go('onboard')};

/* ---------- character tab ---------- */
let CV=null;
R.character=()=>{const cur=S.profile.charId,id=CV&&S.unlocked.includes(CV)?CV:cur,isCur=id===cur,d=charData(id),boss=QSTREETS.map(x=>x.boss).find(b=>!S.unlocked.includes(b));
 const tiles=CHARS.map(c=>{const own=S.unlocked.includes(c.id);return `<div class="tile ${own?'':'lk'} ${id===c.id?'sel':''}" ${own?`data-a="viewchar" data-id="${c.id}"`:''}><img src="${himg(c.id)}">${cur===c.id?'<div class="cur">★</div>':''}${own?'':`<div class="q ${boss===c.id?'':'big'}">${boss===c.id?esc(c.name)+'<br>🔒':'?'}</div>`}</div>`}).join('');
 const st=d.stats;
 return `<div class="hd" style="padding-top:12px;font-size:28px">${esc(charName(id).toUpperCase())}</div><div style="text-align:center;margin-top:0"><img class="cimg" src="${cimg(id)}" style="height:${clamp(STAGEH-440,130,240)}px"></div>
<div class="pn" style="margin:6px 16px 0;padding:8px 10px"><div style="display:flex;justify-content:space-around;align-items:center"><div class="pill">${coinI}${d.coins}</div><div class="pill">${tekI}${d.teks}</div><div class="pill">${powI}${d.power}</div><div class="pill">${luckIcon(18)}${d.luckPool}</div></div><div style="display:flex;justify-content:space-around;margin-top:6px;font-size:11px;font-weight:700"><span>Games ${st.games}</span><span>Wins ${st.wins}</span><span>Quest ${Math.min(d.qs+1,6)}/6</span></div></div>
<div style="margin:8px 16px 0">${isCur?'<div class="plate sm g">✔ CURRENT CHARACTER</div>':`<div class="plate sm t" data-a="swchar" data-id="${id}">SWITCH TO ${esc(charName(id).toUpperCase())}</div>`}</div>
<div class="pn" style="margin:8px 16px 0;padding:9px"><div style="display:flex;justify-content:space-between;font-size:11px;font-weight:700;margin-bottom:6px"><span>ALL CHARACTERS <span style="font-weight:400;color:#6b5a46">· tap to view</span></span><span>${S.unlocked.length} / 10</span></div><div class="tg">${tiles}</div></div>${tabs('Character')}`};
A.viewchar=el=>{CV=el.dataset.id;go('character')};
A.swchar=el=>{const id=el.dataset.id;if(switchChar(id)){CV=null;toast('Switched to '+charName(id));SFX.unlock()}go('character')};

/* ---------- inventory ---------- */
let INV='Aswang';
R.inventory=()=>{const pm=INV,lk=S.pl[pm]||0,own=ownedP().includes(pm);
 const grid=ALLP.map(n=>{const o=ownedP().includes(n);return `<div style="position:relative" data-a="invsel" data-n="${n}"><img class="card" src="${pimg(n)}" style="width:62px;${o?'':'filter:grayscale(1) brightness(.55);'}${n===pm?'outline:3px solid var(--red);outline-offset:1px':''}">${o?`<div class="lucktag">${luckIcon(11)}${S.pl[n]||0}</div>`:'<div style="position:absolute;inset:0;display:grid;place-items:center;font-size:22px">🔒</div>'}${S.bp.includes(n)?'<div style="position:absolute;bottom:3px;right:3px;font-size:12px">🎒</div>':''}</div>`}).join('');
 const nx=nextNewP(),howto=own?'':PNEW.includes(pm)?(canBuyP(pm)?'Win it in the Quest or buy it in the Shop':'Unlocks after '+PNEW[PNEW.indexOf(pm)-1]):'';
 return `<div class="top"><div style="width:70px"></div><div class="hd" style="padding:0">INVENTORY</div><div class="pill">${luckIcon(24)}${S.luckPool}</div></div>
<div style="text-align:center;margin-top:6px"><img class="card" src="${pimg(pm)}" style="width:96px;${own?'':'filter:grayscale(1) brightness(.55)'}"></div><div style="text-align:center;margin-top:5px"><span class="nameplate" style="font-size:15px;padding:2px 14px">${pm.toUpperCase()}</span></div>
${own?`<div style="display:flex;justify-content:center;gap:28px;margin-top:5px;font-size:11px;font-weight:700"><span><b class="an" style="font-size:16px">${lk} / ${MAXLUCK}</b> LUCK</span><span><b class="an" style="font-size:16px">+${(lk*.5).toFixed(1)}%</b> WIN CHANCE</span></div>
<div style="display:flex;gap:10px;margin:7px 16px 0"><div class="plate sm n" style="flex:1" data-a="invuse">USE FOR BATTLE</div><div class="plate sm ${S.luckPool>0&&lk<MAXLUCK?'t':'g'}" style="flex:1" data-a="invluck">+1 LUCK</div></div>`:`<div style="margin:9px 16px 0"><div class="plate sm g">🔒 ${howto}</div></div>`}
<div style="display:flex;justify-content:center;align-items:center;gap:10px;margin-top:7px"><span style="font-size:22px">🎒</span><img class="card" style="width:44px;margin:0" src="${pimg(S.bp[0])}"><img class="card" style="width:44px;margin:0" src="${pimg(S.bp[1])}"><span style="font-size:11px;font-weight:700">BACKPACK 2 / 2</span></div>
<div class="pn" style="margin:8px 16px 0;padding:9px"><div style="display:flex;justify-content:space-between;font-size:11px;font-weight:700;margin-bottom:6px"><span>MY PAMATOS</span><span>${ownedP().length} / ${ALLP.length}</span></div><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;justify-items:center;max-height:${clamp(STAGEH-505,96,230)}px;overflow-y:auto;padding-bottom:2px">${grid}</div></div>${tabs('Inventory')}`};
A.invsel=el=>{INV=el.dataset.n;go('inventory')};
A.invluck=()=>{if(!ownedP().includes(INV))return;if(S.luckPool<1){toast('No Luck points in your pool');SFX.err();return}if(S.pl[INV]>=MAXLUCK){toast('Max Luck reached');return}S.luckPool--;S.pl[INV]++;save();SFX.coin();go('inventory')};
A.invuse=()=>ownedP().includes(INV)&&modal(`<h3>USE ${INV.toUpperCase()}</h3><p>Put it in which backpack slot?</p><div style="display:flex;gap:12px;justify-content:center"><div data-a="invslot" data-i="0" style="text-align:center"><img class="card" style="width:64px" src="${pimg(S.bp[0])}"><div class="lbl">SLOT 1</div></div><div data-a="invslot" data-i="1" style="text-align:center"><img class="card" style="width:64px" src="${pimg(S.bp[1])}"><div class="lbl">SLOT 2</div></div></div>`);
A.invslot=el=>{const i=+el.dataset.i,j=1-i;if(S.bp[j]===INV)S.bp[j]=S.bp[i];S.bp[i]=INV;save();toast(INV+' is in your backpack');go('inventory')};

/* ---------- shop ---------- */
const FREE={coins:20,teks:5,power:3};
R.shop=()=>{dailyCheck();const fr=k=>{const f=S.daily.fr[k];if(f.n>=3)return '<div class="plate sm g">3 / 3 DONE</div>';const at=f.t+1800e3;if(f.n>0&&at>Date.now())return `<div class="plate sm g" data-cd="${at}">${mmss(at-Date.now())}</div>`;return `<div class="plate sm t" data-a="free" data-k="${k}">FREE</div>`};
 const fl=k=>`${3-S.daily.fr[k].n} of 3 free left today · 30 min apart`;
 const tk=[[5,10],[10,18],[25,40],[50,75]].map(([n,c])=>`<div class="item"><span class="grow">${tekI} ${n} Teks</span><div class="plate sm ${S.coins>=c?'r':'g'}" data-a="buyteks" data-n="${n}" data-c="${c}">${c} ${'🪙'}</div></div>`).join('');
 const pw=[[1,2],[3,5],[5,8]].map(([n,c])=>`<div class="item"><span class="grow">${powI} ${n} Power</span><div class="plate sm ${S.teks>=c&&S.power<MAXPOWER?'r':'g'}" data-a="buypow" data-n="${n}" data-c="${c}">${c} Teks</div></div>`).join('');
 const cn=[[100,20],[275,50],[600,100],[1600,250],[3500,500]].map(([n,p])=>`<div class="item"><span class="grow">${coinI} ${n} Coins<small>Coming soon</small></span><div class="plate sm g">🔒 ₱${p}</div></div>`).join('');
 const pm=PNEW.map(n=>{const own=S.pown.includes(n),ok=canBuyP(n),c=PNEW_COST[n],prev=PNEW[PNEW.indexOf(n)-1];return `<div class="item"><img class="card" src="${pimg(n)}" style="width:34px;margin:0;${own?'':'filter:grayscale(1) brightness(.6)'}"><span class="grow">${n}<small>${own?'You own this':ok?'Quest reward or buy':'Unlocks after '+prev}</small></span>${own?'<div class="plate sm g">OWNED</div>':ok?`<div class="plate sm ${S.coins>=c?'r':'g'}" data-a="buypam" data-n="${n}">${c} 🪙</div>`:'<div class="plate sm g">🔒</div>'}</div>`}).join('');
 const ch=QSTREETS.map((s,i)=>{const b=s.boss,own=S.unlocked.includes(b),open=i===S.qs;return `<div class="item"><div class="pf ${own?'':'sil'}" style="width:40px;height:40px"><img src="${himg(b)}" style="width:100%;height:100%;object-fit:cover"></div><span class="grow">${open||own?esc(charName(b)):'???'}<small>Street ${i+1} · ${open||own?esc(s.n):'locked'}</small></span>${own?'<div class="plate sm g">OWNED</div>':open?`<div class="plate sm ${S.coins>=SHOP_CHAR_COINS[i]?'r':'g'}" data-a="buychar" data-i="${i}">${SHOP_CHAR_COINS[i]} 🪙</div>`:'<div class="plate sm g">🔒</div>'}</div>`}).join('');
 return `<div class="hd" style="padding-top:12px">SHOP</div>${pills()}<div class="sc pad" style="top:84px;bottom:64px"><div class="sec">COINS</div><div class="item"><span class="grow">${coinI} 20 Coins<small>${fl('coins')}</small></span>${fr('coins')}</div>${cn}
<div class="sec">TEKS</div><div class="item"><span class="grow">${tekI} 5 Teks<small>${fl('teks')}</small></span>${fr('teks')}</div>${tk}
<div class="sec">POWER</div><div class="item"><span class="grow">${powI} 3 Power<small>${fl('power')} · max ${MAXPOWER}</small></span>${fr('power')}</div>${pw}
<div class="sec">PAMATOS <span style="font-size:10px;color:#6b5a46;font-family:Roboto">(also won in Quest · bought in order)</span></div>${pm}
<div class="sec">CHARACTERS <span style="font-size:10px;color:#6b5a46;font-family:Roboto">(look only · Quest street stays locked)</span></div>${ch}<div style="height:10px"></div></div>${tabs('Shop')}`};
A.free=el=>{const k=el.dataset.k,f=S.daily.fr[k];if(f.n>=3||(f.n>0&&f.t+1800e3>Date.now()))return;f.n++;f.t=Date.now();if(k==='coins')S.coins+=20;if(k==='teks')S.teks+=5;if(k==='power')S.power=Math.min(MAXPOWER,S.power+3);save();SFX.coin();go('shop')};
A.buyteks=el=>{const n=+el.dataset.n,c=+el.dataset.c;if(S.coins<c){toast('Not enough coins');SFX.err();return}S.coins-=c;S.teks+=n;save();SFX.coin();go('shop')};
A.buypow=el=>{const n=+el.dataset.n,c=+el.dataset.c;if(S.teks<c){toast('Not enough Teks');SFX.err();return}if(S.power>=MAXPOWER){toast('Power is full');return}S.teks-=c;S.power=Math.min(MAXPOWER,S.power+n);save();SFX.coin();go('shop')};
A.buypam=el=>{const n=el.dataset.n,c=PNEW_COST[n];if(!PNEW.includes(n)||S.pown.includes(n)||!canBuyP(n))return;if(S.coins<c){toast('Not enough coins');SFX.err();return}S.coins-=c;grantP(n);save();SFX.unlock();toast(n+' unlocked!');go('shop')};
A.buychar=el=>{const i=+el.dataset.i;if(S.coins<SHOP_CHAR_COINS[i]){toast('Not enough coins');SFX.err();return}S.coins-=SHOP_CHAR_COINS[i];S.unlocked.push(QSTREETS[i].boss);save();SFX.unlock();toast(charName(QSTREETS[i].boss)+' unlocked!');go('shop')};

/* ---------- more + sub pages ---------- */
R.more=()=>`<div class="hd" style="padding-top:14px">MORE</div><div class="pad" style="margin-top:14px;display:flex;flex-direction:column;gap:12px"><div class="plate n" data-a="to" data-to="howto">HOW TO PLAY</div><div class="plate n" data-a="to" data-to="settings">SETTINGS</div><div class="plate n" data-a="to" data-to="stats">MY STATS</div><div class="plate n" data-a="to" data-to="backup">BACKUP &amp; RESTORE</div><div class="plate n" data-a="to" data-to="about">ABOUT</div></div>${tabs('More')}`;
const sub=(t,body)=>`${backBar(t,'more')}<div class="sc pad" style="top:70px;bottom:14px"><div class="pn" style="padding:14px">${body}</div></div>`;
const HOW={en:`<div class="txt"><p><b>The idea.</b> Each player has a stack of Teks and 2 Pamatos. Three Teks are thrown: your Pamato, your opponent’s Pamato and the Pananggulo (a dummy Pamato for the whole game). Each lands <b>tsa</b> (face up) or <b>tsub</b> (face down).</p><p><b>Who wins a throw?</b> If the Pananggulo lands the same as one Pamato, the <b>other, lone Pamato wins</b>. If all three match, or both Pamatos match and the Pananggulo is alone, it is a <b>Tabla</b> (tie) and the Tagatira throws again.</p><p><b>Roles.</b> The <b>Tagatira</b> throws. The <b>Tagataya</b> places the bet. If the Tagataya wins, the roles swap. If the Tagatira wins, nothing changes.</p><p><b>Bets.</b> <b>Pati pato na</b> = your whole stack. <b>Pati pato n’ya</b> = match the Tagatira’s stack. Or choose your own number.</p><p><b>Power.</b> Spend Power before a throw to nudge the odds. Only you can see what you spent. <b>Luck</b> belongs to each Pamato and is private too. Luck is capped at +65% and a loss lowers the Luck of the Pamatos you used.</p><p><b>Palit Pato.</b> After a result, only the player who will be the <b>Tagataya</b> next turn may swap their Pamato once (not after a Tabla). The Tagatira has to wait until becoming Tagataya. You can’t take the one your opponent is using.</p><p><b>Time.</b> 20 seconds per turn. Quit unlocks after turn 5 in multiplayer. The game ends when someone’s stack hits 0.</p></div>`,
fil:`<div class="txt"><p><b>Ang laro.</b> May stack ng Teks at 2 Pamato ang bawat manlalaro. Tatlong Teks ang ihahagis: Pamato mo, Pamato ng kalaban, at ang Pananggulo (dummy sa buong laro). Lalapag ang bawat isa na <b>tsa</b> (nakaharap) o <b>tsub</b> (nakataob).</p><p><b>Sino ang panalo?</b> Kapag kapareho ng isang Pamato ang Pananggulo, <b>panalo ang kabilang Pamato na mag-isa</b>. Kapag pare-pareho ang tatlo, o magkapareho ang dalawang Pamato at nag-iisa ang Pananggulo, <b>Tabla</b> at uulit ang hagis.</p><p><b>Papel.</b> Ang <b>Tagatira</b> ang humahagis. Ang <b>Tagataya</b> ang tumataya. Kapag nanalo ang Tagataya, magpapalitan ng papel. Kapag nanalo ang Tagatira, walang pagbabago.</p><p><b>Taya.</b> <b>Pati pato na</b> = buong stack mo. <b>Pati pato n’ya</b> = kasing dami ng stack ng Tagatira. O pumili ng sarili mong bilang.</p><p><b>Power.</b> Gamitin bago humagis para dumagdag sa tsansa. Ikaw lang ang nakakakita. Pribado rin ang <b>Luck</b> ng bawat Pamato. Hanggang +65% lang ang max, at kapag natalo ay bababa ang Luck ng mga ginamit na Pamato.</p><p><b>Palit Pato.</b> Pagkatapos ng resulta, ang magiging <b>Tagataya</b> lang sa susunod na turn ang puwedeng magpalit ng Pamato nang isang beses (hindi pagkatapos ng Tabla). Maghintay ang Tagatira hanggang maging Tagataya. Hindi puwede ang gamit ng kalaban.</p><p><b>Oras.</b> 20 segundo kada turn. Sa multiplayer, may Quit pagkatapos ng turn 5. Tapos ang laro kapag naubos ang stack.</p></div>`};
R.howto=()=>sub('HOW TO PLAY',`<div class="row" style="justify-content:center;margin-bottom:8px"><div class="plate sm ${S.set.lang==='en'?'r':'n'}" data-a="lang" data-l="en">ENGLISH</div><div class="plate sm ${S.set.lang==='fil'?'r':'n'}" data-a="lang" data-l="fil">FILIPINO</div></div>${HOW[S.set.lang]||HOW.en}`);
A.lang=el=>{S.set.lang=el.dataset.l;save();go('howto')};
R.settings=()=>sub('SETTINGS',`<div class="item"><span class="grow">Sound effects</span><div class="tog ${S.set.sound?'on':''}" data-a="snd"></div></div><p class="txt" style="color:#6b5a46">Free top-up: if you have fewer than 5 Teks, you get back to 5 once every 4 hours.</p>`);
A.snd=()=>{S.set.sound=S.set.sound?0:1;save();go('settings')};
R.stats=()=>{const s=S.stats;return sub('MY STATS',`<div class="item"><span class="grow">Games played</span><b class="an">${s.games}</b></div><div class="item"><span class="grow">Wins</span><b class="an">${s.wins}</b></div><div class="item"><span class="grow">Losses</span><b class="an">${s.losses}</b></div><div class="item"><span class="grow">Multiplayer games</span><b class="an">${s.mp}</b></div><div class="item"><span class="grow">Multiplayer wins</span><b class="an">${s.mpWins}</b></div><div class="item"><span class="grow">Quest streets opened</span><b class="an">${Math.min(S.qs+1,6)} / 6</b></div><div class="item"><span class="grow">Characters unlocked</span><b class="an">${S.unlocked.length} / 10</b></div>`)};
R.backup=()=>sub('BACKUP & RESTORE',`<p class="txt">Your data lives only on this phone. Copy this code somewhere safe. If you clear your browser data or change phones, paste it below to restore.</p><textarea id="bk" readonly class="inp" style="height:90px;padding:8px;font-size:11px;word-break:break-all">${backupCode()}</textarea><div class="plate sm t" data-a="bkcopy" style="margin-top:8px">COPY CODE</div><p class="txt" style="margin-top:12px"><b>Restore from a code</b> (replaces what is on this phone)</p><textarea id="bkin" class="inp" style="height:70px;padding:8px;font-size:11px" placeholder="Paste your TEKS1… code"></textarea><div class="plate sm r" data-a="bkrest" style="margin-top:8px">RESTORE</div>`);
A.bkcopy=()=>{const t=$('#bk');t.select();try{navigator.clipboard.writeText(t.value).then(()=>toast('Code copied'),()=>{document.execCommand('copy');toast('Code copied')})}catch(e){document.execCommand('copy');toast('Code copied')}};
A.bkrest=()=>{const v=$('#bkin').value;if(restoreCode(v)){Pres.reset();toast('Restored!');SFX.unlock();if(S.profile)Pres.start();go(S.profile?'home':'onboard')}else{toast('That code didn’t work');SFX.err()}};
R.about=()=>sub('ABOUT',`<div style="text-align:center"><img src="assets/logo.webp" style="width:220px"><p class="txt" style="margin-top:8px"><b>Tsa Tsub · Mobile</b></p><p class="txt">A free card game inspired by the Filipino street game <b>teks</b>.<br>Version 1.0</p><p class="txt" style="color:#6b5a46">Multiplayer connects phones directly with a room code. Your progress is saved on this phone only.</p></div>`);

/* ---------- tasks ---------- */
const LOGIN=[['🔥','3 Power'],['tek','5 Teks'],['🪙','50 Coins'],['🔥','5 Power'],['tek','10 Teks'],['🪙','100 Coins'],['🎁','Full Power + 15 Teks + 150 Coins + 3 Luck']];
function nextLoginDay(){const l=S.login;if(l.last===today())return null;const y=new Date();y.setDate(y.getDate()-1);const ys=y.getFullYear()+'-'+String(y.getMonth()+1).padStart(2,'0')+'-'+String(y.getDate()).padStart(2,'0');return(l.last===ys&&l.day<7)?l.day+1:1}
R.tasks=()=>{dailyCheck();const d=S.daily,nd=nextLoginDay();
 const days=LOGIN.map((x,i)=>{const done=S.login.last===today()?i<S.login.day:i<S.login.day&&nd!==1&&nd!==null?i<S.login.day:false;const cur=nd===i+1;return `<div style="flex:1;min-width:0;text-align:center;border:3px solid var(--navy);border-radius:9px;padding:4px 0;background:${(S.login.last===today()&&i<S.login.day)?'var(--teal)':cur?'var(--mustard)':'var(--cream)'};color:${(S.login.last===today()&&i<S.login.day)?'#fff':'var(--navy)'}"><div style="font-size:9px;font-weight:700">D${i+1}</div><div style="font-size:15px">${x[0]==='tek'?tekI:x[0]}</div></div>`}).join('');
 const tk=[['Play 3 games',d.games,3,'10 Coins'],['Win 2 games',d.wins,2,'5 Teks'],['Play 1 multiplayer game',d.mp,1,'1 Luck']].map(([t,v,n,r],i)=>`<div class="item"><span class="grow">${t}<small>${Math.min(v,n)} / ${n} · reward ${r}</small></span>${d.claimed[i]?'<div class="plate sm g">DONE</div>':v>=n?`<div class="plate sm t" data-a="tclaim" data-i="${i}">CLAIM</div>`:'<div class="plate sm g">…</div>'}</div>`).join('');
 const adAt=d.adT+1800e3,ads=[0,1,2,3,4].map(i=>{const done=i<d.ads,next=i===d.ads;let t;if(done)t='✔';else if(next&&d.ads>0&&adAt>Date.now())t=`<span data-cd="${adAt}">${mmss(adAt-Date.now())}</span>`;else if(next)t='▶<br>+5 Teks';else t='🔒';
  return `<div data-a="ad" style="flex:1;aspect-ratio:1;border:3px solid var(--navy);border-radius:11px;background:${done||!next?'#d9cdb0':'var(--mustard)'};display:grid;place-items:center;text-align:center;font-size:10px;font-weight:700;color:var(--navy);padding:2px">${t}</div>`}).join('');
 return `${backBar('TASKS')}<div class="sc pad" style="top:70px;bottom:14px"><div class="sec" style="margin-top:4px">7-DAY LOGIN</div><div class="row" style="gap:4px">${days}</div><div class="txt" style="margin:6px 2px;font-size:12px">${LOGIN[(nd||S.login.day||1)-1][1].replace(/^/,'Today: ')}</div>${nd?`<div class="plate sm t" data-a="lclaim">CLAIM DAY ${nd}</div>`:'<div class="plate sm g">CLAIMED TODAY</div>'}
<div class="sec">DAILY TASKS</div>${tk}<div class="sec">WATCH &amp; EARN <span style="font-size:10px;color:#6b5a46;font-family:Roboto">(${d.ads}/5 today · 30 min apart)</span></div><div class="row" style="gap:6px">${ads}</div><div class="txt" style="font-size:10px;color:#6b5a46;margin:4px 2px 0">Demo videos for now. Real ads aren’t added yet.</div><div style="height:10px"></div></div>`};
A.lclaim=()=>{const nd=nextLoginDay();if(!nd)return;S.login={day:nd,last:today()};
 const g={1:()=>S.power=Math.min(MAXPOWER,S.power+3),2:()=>S.teks+=5,3:()=>S.coins+=50,4:()=>S.power=Math.min(MAXPOWER,S.power+5),5:()=>S.teks+=10,6:()=>S.coins+=100,7:()=>{S.power=MAXPOWER;S.teks+=15;S.coins+=150;S.luckPool+=3}};g[nd]();save();SFX.unlock();toast('Day '+nd+' claimed!');go('tasks')};
A.tclaim=el=>{const i=+el.dataset.i;if(S.daily.claimed[i])return;S.daily.claimed[i]=1;if(i===0)S.coins+=10;if(i===1)S.teks+=5;if(i===2)S.luckPool+=1;save();SFX.coin();go('tasks')};
A.ad=()=>{const d=S.daily;if(d.ads>=5){toast('5 videos a day. Come back tomorrow');return}const at=d.adT+1800e3;if(d.ads>0&&at>Date.now()){toast('Next video in '+mmss(at-Date.now()));return}
 modal('<h3>DEMO VIDEO</h3><p>Real ads aren’t added yet. This is a 3-second stand-in.</p><div class="track"><i id="adbar" style="transition:width 3s linear"></i></div>',1);setTimeout(()=>{const b=$('#adbar');if(b)b.style.width='100%'},50);setTimeout(()=>{S.daily.ads++;S.daily.adT=Date.now();S.teks+=5;save();SFX.coin();toast('+5 Teks');go('tasks')},3200)};
setInterval(()=>{let hit=false;$$('[data-cd]').forEach(el=>{const rem=+el.dataset.cd-Date.now();if(rem<=0)hit=true;else el.textContent=mmss(rem)});if(hit&&(CUR==='shop'||CUR==='tasks')&&!modalEl.classList.contains('on'))go(CUR)},1000);

/* ---------- draw (daily roulette) ---------- */
const PRIZES=[{n:10,k:'coins',w:30},{n:3,k:'teks',w:22},{n:1,k:'power',w:16},{n:25,k:'coins',w:12},{n:5,k:'teks',w:9},{n:2,k:'power',w:5},{n:1,k:'luck',w:4},{n:50,k:'coins',w:2}];
const PUNIT={coins:'COINS',teks:'TEKS',power:'POWER',luck:'LUCK'},PCOL=['#e8ac42','#3f8f86','#b64935','#f4e8cf'];
let SPIN=false;
function wheelSvg(){const r=122;let g='';PRIZES.forEach((p,i)=>{const a0=i*45*Math.PI/180,a1=(i+1)*45*Math.PI/180,x0=r*Math.sin(a0),y0=-r*Math.cos(a0),x1=r*Math.sin(a1),y1=-r*Math.cos(a1),col=PCOL[i%4],dark=i%4===1||i%4===2;
  g+=`<path d="M0 0 L${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z" fill="${col}" stroke="#2c4a62" stroke-width="3"/><g transform="rotate(${i*45+22.5})"><text y="-82" text-anchor="middle" font-family="Anton" font-size="24" fill="${dark?'#f4e8cf':'#2c4a62'}">${p.n}</text><text y="-64" text-anchor="middle" font-family="Anton" font-size="11" letter-spacing="1" fill="${dark?'#f4e8cf':'#2c4a62'}">${PUNIT[p.k]}</text></g>`});
 return `<svg viewBox="-130 -130 260 260" width="270" height="270"><g id="wheel" style="transform-origin:0 0;transform-box:view-box">${g}<circle r="16" fill="#2c4a62"/><circle r="9" fill="#e8ac42"/></g></svg>`}
R.draw=()=>{dailyCheck();const used=S.daily.draw;
 return `${backBar('DAILY DRAW')}${pills()}<div class="pad" style="position:absolute;top:92px;left:0;right:0;text-align:center"><p class="txt" style="font-weight:700;margin:0">Spin once a day for free resources!</p>
<div style="position:relative;width:270px;margin:12px auto 0"><div style="position:absolute;left:50%;top:-8px;transform:translateX(-50%);z-index:3;width:0;height:0;border-left:13px solid transparent;border-right:13px solid transparent;border-top:28px solid #b64935;filter:drop-shadow(0 2px 0 #2c4a62)"></div>${wheelSvg()}</div>
<div style="margin:16px 40px 0">${used?'<div class="plate g">COME BACK TOMORROW</div>':'<div class="plate r" data-a="spin">SPIN!</div>'}</div>
<div class="pn" style="margin:14px 16px 0;padding:8px;font-size:11px;line-height:1.5"><b>Prizes:</b> 10 / 25 / 50 coins · 3 / 5 Teks · 1 / 2 Power · 1 Luck.<br>Small prizes come up more often. Rewards go to your current character.</div></div>`};
A.spin=()=>{if(SPIN||S.daily.draw)return;SPIN=true;dailyCheck();S.daily.draw=1;
 let t=Math.random()*100,i=0;for(;i<PRIZES.length-1;i++){if(t<PRIZES[i].w)break;t-=PRIZES[i].w}
 const p=PRIZES[i];if(p.k==='coins')S.coins+=p.n;if(p.k==='teks')S.teks+=p.n;if(p.k==='power')S.power=Math.min(MAXPOWER,S.power+p.n);if(p.k==='luck')S.luckPool+=p.n;save();
 const w=$('#wheel'),ang=360*6-(i*45+22.5)+(Math.random()*24-12);w.style.transition='transform 4.2s cubic-bezier(.12,.7,.1,1)';w.style.transform=`rotate(${ang}deg)`;
 let k=0;const tk=setInterval(()=>{if(CUR!=='draw'||++k>14)clearInterval(tk);else SFX.tick&&SFX.tick()},280);
 setTimeout(()=>{SPIN=false;SFX.unlock();if(CUR==='draw'){go('draw');modal(`<h3>YOU WON!</h3><div class="an" style="font-size:34px;color:var(--red);text-align:center">${p.n} ${PUNIT[p.k]}</div><div class="plate sm t" data-a="close">NICE!</div>`)}},4500)};

/* ---------- quick game ---------- */
function needTeks(){if(S.teks>=5)return false;if(topupCheck()){toast('Free top-up! You’re back to 5 Teks.');return false}
 const m=Math.ceil(topupLeft()/60000),h=Math.floor(m/60);
 modal(`<h3>SHORT ON TEKS</h3><p>You need at least 5 Teks to play. You have ${S.teks}. Get more:</p>
 <div class="item"><span class="grow">Free top-up<small>Back to 5 Teks in ${h}h ${m%60}m</small></span></div>
 <div class="item"><span class="grow">Shop · free Teks, 3 times a day</span><div class="plate sm r" data-a="to" data-to="shop">GO</div></div>
 <div class="item"><span class="grow">Tasks · daily Teks</span><div class="plate sm r" data-a="to" data-to="tasks">GO</div></div>
 <div class="item"><span class="grow">Quest · win Teks</span><div class="plate sm r" data-a="to" data-to="qmap">GO</div></div>`);return true}
R.quick=()=>{const L=[['EASY','5 coins','r'],['NORMAL','10 coins + 1 Power','n'],['HARD','20 coins + 1 Power','t']];
 return `${backBar('QUICK GAME')}<div class="pad" style="position:absolute;top:80px;left:0;right:0"><p class="txt" style="text-align:center;font-weight:700">Pick your opponent’s level.<br><span style="font-weight:400;color:#6b5a46">A random player is chosen for you.</span></p><div style="margin-top:16px;display:flex;flex-direction:column;gap:14px">${L.map((l,i)=>`<div><div class="plate ${l[2]}" data-a="qstart" data-l="${i}">${l[0]}</div><div class="lbl" style="margin-top:7px">Win: ${l[1]} · +2 coins for finishing</div></div>`).join('')}</div>
 <div class="pn" style="margin-top:22px;padding:10px;text-align:center;font-size:12px;font-weight:700">You play with your own Teks: ${tekI} ${S.teks} (up to 10 in the stack)</div></div>`};
A.qstart=el=>{if(needTeks())return;const o=pick(opponentPool());G.startSolo({mode:'quick',level:+el.dataset.l,opp:o})};

/* ---------- quest map ---------- */
const QM={i:0,x:0,sel:0,busy:false};
const lvlDone=(i,k)=>!!(S.qdone[i]&&S.qdone[i][k]);
function lvlState(i,k){if(i>S.qs)return'lock';if(lvlDone(i,k))return'done';if(k===0||lvlDone(i,k-1))return'cur';return'lock'}
function mapNode(cx,cy,st,label,tid,hd,boss,sil){const r=boss?27:21,col={done:'#3f8f86',cur:'#e8ac42',lock:'#b4a68b'}[st];let s='';
 if(st==='cur')s+=`<circle cx="${cx}" cy="${cy}" r="${r+9}" fill="#f4e8cf" fill-opacity=".6" stroke="#b64935" stroke-width="4" stroke-dasharray="6 5"/>`;
 s+=`<circle cx="${cx}" cy="${cy+3}" r="${r}" fill="#000" opacity=".25"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="${col}" stroke="#2c4a62" stroke-width="4"/>`;
 if(boss){s+=`<clipPath id="cp${tid}"><circle cx="${cx}" cy="${cy}" r="${r-3}"/></clipPath><circle cx="${cx}" cy="${cy}" r="${r-3}" fill="#e8ac42"/><image href="${himg(hd)}" x="${cx-r+3}" y="${cy-r+3}" width="${2*r-6}" height="${2*r-6}" clip-path="url(#cp${tid})" style="${sil?'filter:brightness(0) opacity(.5)':''}"/>`;
  if(st==='lock')s+=`<circle cx="${cx+r-3}" cy="${cy+r-3}" r="10" fill="#b4a68b" stroke="#2c4a62" stroke-width="3"/><rect x="${cx+r-8}" y="${cy+r-4}" width="10" height="8" rx="1.5" fill="#2c4a62"/>`;
  if(st==='done')s+=`<circle cx="${cx+r-3}" cy="${cy+r-3}" r="10" fill="#3f8f86" stroke="#2c4a62" stroke-width="3"/><path d="M${cx+r-8} ${cy+r-3} l3 4 l6 -7" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`}
 else if(st==='done')s+=`<path d="M${cx-9} ${cy+1} L${cx-3} ${cy+8} L${cx+10} ${cy-8}" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
 else if(st==='cur')s+=`<polygon points="${cx-6},${cy-10} ${cx-6},${cy+10} ${cx+10},${cy}" fill="#b64935" stroke="#2c4a62" stroke-width="2.5" stroke-linejoin="round"/>`;
 else s+=`<rect x="${cx-8}" y="${cy-2}" width="16" height="12" rx="2" fill="#2c4a62"/><path d="M${cx-5} ${cy-2} v-4 a5 5 0 0 1 10 0 v4" fill="none" stroke="#2c4a62" stroke-width="3"/>`;
 const ly=cy+r+5;return s+`<rect x="${cx-30}" y="${ly}" width="60" height="17" rx="8" fill="#f4e8cf" stroke="#2c4a62" stroke-width="2.5"/><text x="${cx}" y="${ly+13}" text-anchor="middle" font-family="Anton" font-size="11" fill="#2c4a62" letter-spacing="1">${label}</text>`}
function mapSign(txt,lock){const x=262,y=34,w=134,f=lock?'#8c9b95':'#2e8b57';return `<line x1="${x+14}" y1="${y+46}" x2="${x+14}" y2="${y+62}" stroke="#2c4a62" stroke-width="4"/><line x1="${x+w-14}" y1="${y+46}" x2="${x+w-14}" y2="${y+62}" stroke="#2c4a62" stroke-width="4"/><rect x="${x+3}" y="${y+4}" width="${w}" height="46" rx="5" fill="#000" opacity=".25"/><rect x="${x}" y="${y}" width="${w}" height="46" rx="5" fill="${f}" stroke="#2c4a62" stroke-width="3.5"/><rect x="${x+4}" y="${y+4}" width="${w-8}" height="38" rx="3" fill="none" stroke="#f4e8cf" stroke-width="2"/><text x="${x+w/2}" y="${y+31}" text-anchor="middle" font-family="Anton" font-size="${txt.length>9?17:21}" fill="#f4e8cf" letter-spacing="1.5">${txt}</text>`}
function mapWorld(){let s='';QSTREETS.forEach((st,i)=>{const lock=i>S.qs,boss=st.boss,own=S.unlocked.includes(boss);
 s+=`<g transform="translate(${i*560},0)">${MAPTILE[i]}<path d="M280 330 C305 295 255 270 280 235 C305 200 255 175 280 140" fill="none" stroke="#2c4a62" stroke-width="11" stroke-linecap="round"/><path d="M280 330 C305 295 255 270 280 235 C305 200 255 175 280 140" fill="none" stroke="#f4e8cf" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 11"/>
 <g data-a="qnode" data-i="${i}" data-k="0">${mapNode(280,330,lvlState(i,0),'EASY','a'+i)}</g><g data-a="qnode" data-i="${i}" data-k="1">${mapNode(280,235,lvlState(i,1),'NORMAL','b'+i)}</g>
 <g data-a="qnode" data-i="${i}" data-k="2">${mapNode(280,140,lvlState(i,2),(i<=S.qs||own)?charName(boss).toUpperCase():'???','c'+i,boss,true,!own)}</g>${mapSign(lock?'? ? ?':st.n.toUpperCase(),lock)}</g>`});return s}
const qOff=i=>i*560+96;
function defSel(i){for(let k=0;k<3;k++)if(i<=S.qs&&!lvlDone(i,k)&&(k===0||lvlDone(i,k-1)))return k;return 2}
R.qmap=()=>{QM.i=Math.min(QM.i,S.qs);QM.sel=defSel(QM.i);QM.x=qOff(QM.i);
 return `${backBar('QUEST')}<div class="mapbox" style="bottom:142px"><svg id="mapsvg" width="100%" height="100%" viewBox="${QM.x} 0 368 520" preserveAspectRatio="xMidYMid slice" style="display:block">${mapWorld()}</svg><div id="mapar"></div></div><div class="bot" id="mapbot"></div>`};
P.qmap=()=>{qpanel()};
function qpanel(){const i=QM.i,st=QSTREETS[i],lock=i>S.qs,boss=st.boss,own=S.unlocked.includes(boss),k=QM.sel;
 const names=['EASY','NORMAL','HARD'],ds=[0,1,2].map(j=>`<b class="${lvlState(i,j)==='done'?'d':(lvlState(i,j)==='cur'?'c':'')}">${names[j]}</b>`).join('');
 const can=!lock&&lvlState(i,k)!=='lock',replay=can&&lvlDone(i,k);
 $('#mapbot').innerHTML=`<div style="display:flex;gap:10px;align-items:center"><div class="med ${own?'':'sil'}"><img src="${himg(boss)}"></div><div><div class="an" style="color:var(--red);font-size:17px">${lock?'STREET '+(i+1)+' · ? ? ?':'STREET '+(i+1)+' · '+esc(st.n.toUpperCase())}</div><div style="font-size:11px;font-weight:700;color:var(--navy)">${lock?'Locked · beat '+QSTREETS[i-1].n+' first':(own?'vs '+esc(charName(boss)):'Beat HARD to unlock '+esc(charName(boss)))}</div><div class="dots">${ds}</div></div></div><div class="plate ${can?'r':'g'}" style="margin-top:10px;height:42px;font-size:18px" data-a="qplay">${can?(replay?'REPLAY ':'PLAY ')+names[k]:'LOCKED'}</div>`;
 $('#mapar').innerHTML=['l','r'].map(sd=>{const dis=(sd==='l'&&i===0)||(sd==='r'&&i===5);const pts=sd==='l'?'34,4 6,24 34,44':'6,4 34,24 6,44';return `<svg class="arrow" style="${sd==='l'?'left':'right'}:6px;opacity:${dis?.4:1}" width="40" height="48" viewBox="0 0 40 48" ${dis?'':`data-a="qnav" data-d="${sd==='l'?-1:1}"`}><polygon points="${pts}" fill="${dis?'#cdbf9f':'#e8ac42'}" stroke="${dis?'#8a7a60':'#2c4a62'}" stroke-width="5" stroke-linejoin="round"/></svg>`}).join('')}
A.qnav=el=>{if(QM.busy)return;const n=QM.i+(+el.dataset.d);if(n<0||n>5)return;QM.i=n;QM.sel=defSel(n);qpanel();const from=QM.x,to=qOff(n),t0=performance.now();QM.busy=true;
 (function f(t){const u=Math.min(1,(t-t0)/520),e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;QM.x=from+(to-from)*e;const sv=$('#mapsvg');if(sv)sv.setAttribute('viewBox',`${QM.x} 0 368 520`);if(u<1&&CUR==='qmap')requestAnimationFrame(f);else QM.busy=false})(t0)};
A.qnode=el=>{const i=+el.dataset.i,k=+el.dataset.k;if(i!==QM.i||i>S.qs||lvlState(i,k)==='lock')return;QM.sel=k;qpanel()};
A.qplay=()=>{const i=QM.i,k=QM.sel;if(i>S.qs||lvlState(i,k)==='lock')return;if(needTeks())return;const b=QSTREETS[i].boss;G.startSolo({mode:'quest',level:k,qi:i,opp:{name:charName(b),charId:b}})};

/* ---------- friends ---------- */
let FT='friends';
function friendRows(){const F=S.friends;let list=[];
 if(FT==='followers')list=Object.entries(F.followers);else if(FT==='following')list=Object.entries(F.following);else list=Object.entries(F.following).filter(([c])=>F.followers[c]);
 if(!list.length)return `<div class="txt" style="text-align:center;color:#6b5a46;padding:14px 4px">${FT==='followers'?'Nobody follows you yet. Share your friend code!':FT==='following'?'You aren’t following anyone yet. Type a friend code above.':'No friends yet. You become friends when you follow each other.'}</div>`;
 return list.map(([c,f])=>{const mutual=F.following[c]&&F.followers[c];let btn='';
  if(FT==='followers')btn=F.following[c]?'<div class="plate sm g">FRIENDS</div>':`<div class="plate sm t" data-a="ffollow" data-c="${c}">FOLLOW BACK</div>`;
  else btn=`<div class="plate sm n" data-a="funfollow" data-c="${c}">${FT==='friends'?'REMOVE':'UNFOLLOW'}</div>`;
  return `<div class="item"><div style="position:relative">${head(f.charId)}<i class="dot" data-dot="${c}"></i></div><span class="grow">${esc(f.name)}<small>${c}${mutual&&FT!=='friends'?' · friend':''}</small></span>${btn}</div>`}).join('')}
R.friends=()=>{const F=S.friends,n={followers:Object.keys(F.followers).length,following:Object.keys(F.following).length,friends:Object.keys(F.following).filter(c=>F.followers[c]).length};
 const tab=(k,l)=>`<div class="ftab ${FT===k?'on':''}" data-a="ftab" data-k="${k}">${l} <b>${n[k]}</b></div>`;
 return `${backBar('FRIENDS')}<div class="sc pad" style="top:66px;bottom:14px"><div class="pn" style="padding:10px;text-align:center"><div class="lbl" style="margin:0">YOUR FRIEND CODE</div><div class="an" style="font-size:30px;letter-spacing:5px;color:var(--red)">${F.me}</div><div class="row" style="gap:8px;margin-top:6px"><div class="plate sm n" style="flex:1" data-a="fcopy">COPY</div><div class="plate sm n" style="flex:1" data-a="fshare">SHARE</div></div></div>
<div class="row" style="gap:8px;margin-top:10px"><input id="fc" class="inp" style="flex:1;height:44px;text-align:center;font-family:Anton;font-size:20px;letter-spacing:3px;text-transform:uppercase" maxlength="6" placeholder="FRIEND CODE" autocomplete="off" autocapitalize="characters"><div class="plate sm t" style="width:96px;flex:none" data-a="fadd">FOLLOW</div></div>
<div class="ftabs">${tab('followers','Followers')}${tab('following','Following')}${tab('friends','Friends')}</div><div id="flist">${friendRows()}</div>
<div class="txt" style="font-size:11px;color:#6b5a46;margin:10px 2px 0">Follows and invites reach a player only while they have Teks open. Friends (following each other) can invite each other to multiplayer rooms.</div></div>`};
P.friends=()=>{Pres.ensure();Pres.refresh()};
A.ftab=el=>{FT=el.dataset.k;const v=($('#fc')||{}).value||'';go('friends');$('#fc').value=v};
A.fcopy=()=>{try{navigator.clipboard.writeText(S.friends.me)}catch(e){}toast('Friend code copied')};
A.fshare=()=>{const t='Add me on Teks! My friend code: '+S.friends.me+'  '+location.href.split('#')[0];if(navigator.share)navigator.share({text:t}).catch(()=>{});else{try{navigator.clipboard.writeText(t)}catch(e){}toast('Invite copied')}};
A.fadd=()=>doFollow(($('#fc').value||'').toUpperCase().replace(/[^A-Z0-9]/g,''));
A.ffollow=el=>doFollow(el.dataset.c);
function doFollow(c){if(S.friends.following[c]){toast('You already follow them');return}toast('Reaching player…');Pres.follow(c,r=>{if(r.err){toast(r.err);SFX.err();return}SFX.unlock();toast('Following '+r.name);if(CUR==='friends'){FT='following';go('friends')}})}
A.funfollow=el=>{Pres.unfollow(el.dataset.c);if(CUR==='friends')go('friends')};

/* ---------- multiplayer lobby ---------- */
const MPS={code:'',guest:null,fair:false,msg:'',role:''};
R.mp=()=>`${backBar('MULTIPLAYER')}<div class="pad" style="position:absolute;top:84px;left:0;right:0"><p class="txt" style="text-align:center;font-weight:700">Play a friend’s phone with a 4-letter room code.<br><span style="font-weight:400;color:#6b5a46">Both of you need an internet connection and at least 5 Teks.</span></p><div style="margin-top:20px;display:flex;flex-direction:column;gap:14px"><div class="plate t" data-a="mpcreate">CREATE ROOM</div><div class="plate n" data-a="mpjoinui">JOIN ROOM</div></div>
<div class="pn" style="margin-top:22px;padding:10px;font-size:12px;line-height:1.5;text-align:center"><b>Win:</b> 15 coins + 1 Power + 1 Luck · <b>Finish:</b> 3 coins<br>If someone disconnects, the other player wins.</div></div>`;
A.mpcreate=()=>{if(needTeks())return;MPS.role='host';MPS.guest=null;MPS.code='';MPS.msg='Connecting…';go('mphost');
 Net.host(r=>{if(CUR!=='mphost')return;if(r.err){MPS.msg='Couldn’t connect, try again.';Net.close();go('mphost');return}MPS.code=r.code;MPS.msg='Waiting for a friend…';go('mphost')})};
R.mphost=()=>`${backBar('ROOM','mp')}<div class="pad" style="position:absolute;top:84px;left:0;right:0;text-align:center"><p class="txt" style="font-weight:700">ROOM CODE</p><div class="codebox">${MPS.code||'····'}</div>
${MPS.code?`<div class="row" style="margin-top:12px;gap:10px"><div class="plate sm n" style="flex:1" data-a="mpcopy">COPY</div><div class="plate sm n" style="flex:1" data-a="mpshare">SHARE</div></div>`:''}
<div class="item" style="margin-top:12px"><span class="grow" style="text-align:left">Fair mode<small>No Luck or Power. Pure chance.</small></span><div class="tog ${MPS.fair?'on':''}" data-a="mpfair"></div></div>
${MPS.code&&!MPS.guest?inviteList():''}${MPS.guest?`<div class="pn" style="padding:10px;margin-top:6px"><div class="row" style="justify-content:center">${head(MPS.guest.charId)}<b class="an" style="font-size:18px">${esc(MPS.guest.name)} joined!</b></div></div><div class="plate r" style="margin-top:14px" data-a="mpstart">START GAME</div>`:`<p class="txt" style="margin-top:20px">${MPS.msg}${MPS.code?' <span class="spin">⏳</span>':''}</p>${MPS.msg.startsWith('Couldn')?'<div class="plate sm t" data-a="mpcreate">TRY AGAIN</div>':''}`}
${MPS.err?`<p class="txt" style="color:var(--red);font-weight:700">${MPS.err}</p>`:''}</div>`;
function inviteList(){const F=S.friends,fr=Object.entries(F.following).filter(([c])=>F.followers[c]);
 return `<div class="sec" style="text-align:left;margin:10px 0 4px">INVITE A FRIEND</div>`+(fr.length?`<div style="max-height:${clamp(STAGEH-470,70,170)}px;overflow:auto">`+fr.map(([c,f])=>`<div class="item" style="padding:5px 8px">${head(f.charId)}<span class="grow" style="text-align:left">${esc(f.name)}</span><div class="plate sm t" style="min-width:74px" data-a="finv" data-c="${c}">INVITE</div></div>`).join('')+'</div>':'<p class="txt" style="font-size:12px;color:#6b5a46;margin:0">No friends yet. Add some in Friends on the Home tab. Only friends can be invited.</p>')}
A.finv=el=>{const c=el.dataset.c,f=S.friends.following[c];if(!MPS.code)return;el.textContent='…';Pres.invite(c,MPS.code,MPS.fair,ok=>{el.textContent='INVITE';if(ok){toast('Invite sent to '+f.name);SFX.coin()}else{toast('Couldn’t reach '+f.name+'. They may be offline.');SFX.err()}})};
A.mpcopy=()=>{try{navigator.clipboard.writeText(MPS.code)}catch(e){}toast('Code copied')};
A.mpshare=()=>{const t='Join my Teks game! Room code: '+MPS.code+'  '+location.href.split('#')[0];if(navigator.share)navigator.share({text:t}).catch(()=>{});else{try{navigator.clipboard.writeText(t)}catch(e){}toast('Invite copied')}};
A.mpfair=()=>{MPS.fair=!MPS.fair;go('mphost')};
A.mpstart=()=>{if(!MPS.guest)return;MPS.err='';if(S.teks<5){needTeks();return}if(MPS.guest.teks<5){MPS.err=MPS.guest.name+' has fewer than 5 Teks.';go('mphost');return}G.startHost(MPS.guest,MPS.fair)};
R.mpjoin=()=>`${backBar('JOIN ROOM','mp')}<div class="pad" style="position:absolute;top:84px;left:0;right:0;text-align:center"><p class="txt" style="font-weight:700">TYPE THE 4-LETTER ROOM CODE</p><input id="jc" class="inp" maxlength="4" autocapitalize="characters" autocomplete="off" style="text-align:center;font-family:Anton;font-size:40px;letter-spacing:10px;height:76px;text-transform:uppercase" value="${esc(MPS.code)}"><div class="plate t" style="margin-top:16px" data-a="mpgo">${MPS.busy?'CONNECTING…':'CONNECT'}</div><p class="txt" style="margin-top:14px;color:var(--red);font-weight:700">${MPS.msg}</p></div>`;
A.mpjoinui=()=>{if(needTeks())return;MPS.role='guest';MPS.msg='';MPS.busy=false;go('mpjoin')};
A.mpgo=()=>{const c=($('#jc').value||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(c.length!==4){toast('Type all 4 letters');SFX.err();return}mpConnect(c)};
function mpConnect(c){if(MPS.busy)return;MPS.code=c;MPS.busy=true;MPS.msg='';go('mpjoin');
 Net.join(c,r=>{MPS.busy=false;if(r.err){MPS.msg='Couldn’t connect, try again. Check that the code is right and both phones are online. Some mobile networks block direct connections.';Net.close();if(CUR==='mpjoin')go('mpjoin');return}
  Net.send({t:'hello',name:S.profile.name,charId:S.profile.charId,bp:S.bp.slice(),own:ownedP(),luck:S.pl,teks:S.teks,power:S.power});MPS.msg='Connected! Waiting for the host to start…';go('mpjoin');setTimeout(()=>{const t=$('#jc');if(t)t.disabled=true},0)})}
A.invjoin=()=>{const i=INVITE;closeModal();if(!i)return;if(needTeks())return;MPS.role='guest';MPS.busy=false;mpConnect(i.room)};
P.mpjoin=()=>{const t=$('#jc');if(t&&!MPS.busy&&!MPS.msg.startsWith('Connected'))t.focus()};

/* ---------- loading screens ---------- */
const TIPS=['Power and Luck are private. Only you see yours.','Only the next Tagataya can use Palit Pato after a result.','Pati pato na puts your whole stack on the line.','Your arrangement is only visible to you.','A Tabla means the Tagatira throws again.'];
R.preload=a=>`<div class="full"></div><div style="position:relative;z-index:3;text-align:center;padding-top:26px"><span class="chip">${esc(a.chip)}</span><div class="an" style="font-size:38px;color:var(--cream);margin-top:10px;text-shadow:0 3px 0 var(--navy),0 0 14px var(--navy)">GET READY!</div><div style="font-size:14px;font-weight:700;color:var(--cream);text-shadow:0 0 4px var(--navy),0 0 8px var(--navy),0 2px 0 var(--navy)">Tossing the Teks…</div></div>
<div id="pl-card" class="cback" style="position:absolute;width:70px;height:104px;left:150px;top:300px;z-index:3"><img src="assets/logo.webp"></div>
<img src="assets/kids.webp" style="position:absolute;left:3px;width:374px;bottom:${96}px;filter:drop-shadow(0 4px 4px #0004);z-index:2">
<div class="load"><div class="r"><span>LOADING…</span><span id="pl-pct">0%</span></div><div class="track"><i id="pl-bar"></i></div><small>TIP: ${pick(TIPS)}</small></div>`;
P.preload=a=>{const t0=performance.now(),card=$('#pl-card'),bar=$('#pl-bar'),pc=$('#pl-pct');SFX.flip();
 (function f(t){if(CUR!=='preload')return;const u=((t-t0)%1800)/1800,y=300-Math.sin(u*Math.PI)*190,x=140+Math.sin(u*Math.PI*2)*30;card.style.transform=`translate(${x-150}px,${y-300}px) rotateX(${u*720}deg) rotate(${Math.sin(u*6)*14}deg)`;
  const p=a.manual?(window.__plp||0):Math.min(100,((t-t0)/a.ms)*100);bar.style.width=p+'%';pc.textContent=Math.floor(p)+'%';requestAnimationFrame(f)})(t0)};
const MOMS=[1,2,3,4,5],MOMHEAD={1:[.40,67],2:[.49,66],3:[.51,2],4:[.48,13],5:[.55,70]};
R.endload=()=>{const m=pick(MOMS),txt=pick(["’Di ka uuwi? Uwi!",'Umuwi ka ng bata ka!']),h=470,w=h*(m===1?240:m===2?264:m===3?248:m===4?235:223)/(m===1?457:m===2?444:m===3?366:m===4?382:453);
 const H=Math.min(STAGEH,820),sc=m===3||m===4?.86:.86;const ih=({1:457,2:444,3:366,4:382,5:453})[m]*.88,iw=({1:240,2:264,3:248,4:235,5:223})[m]*.88;const left=(380-iw)/2,gy=STAGEH-120,top=gy-ih,hx=left+MOMHEAD[m][0]*iw,hy=top+MOMHEAD[m][1]*.88,bb=top-12,bt=bb-100,L=Math.max(14,hy-bb-4);
 return `<div class="full"></div><div class="bubble" style="top:${Math.max(40,bt)}px;height:100px">${txt}</div><svg style="position:absolute;left:${hx-18}px;top:${Math.max(40,bt)+100-4}px;z-index:4" width="36" height="${Math.max(14,hy-(Math.max(40,bt)+100)-4)}"><path d="M5 0 L18 ${Math.max(14,hy-(Math.max(40,bt)+100)-4)} L31 0" fill="#f4e8cf" stroke="#2c4a62" stroke-width="5" stroke-linejoin="round"/><rect x="6" y="-4" width="24" height="8" fill="#f4e8cf"/></svg>
 <div style="position:absolute;left:${left+iw*.12}px;top:${gy-10}px;width:${iw*.76}px;height:22px;border-radius:50%;background:#0003"></div><img src="assets/mom${m}.webp" style="position:absolute;left:${left}px;top:${top}px;width:${iw}px;height:${ih}px;filter:drop-shadow(0 4px 4px #0004);transform-origin:50% 100%;animation:wig .5s infinite">
 <div class="load"><div class="r"><span>LOADING…</span><span id="pl-pct">0%</span></div><div class="track"><i id="pl-bar" style="transition:width 2.4s linear"></i></div><small>Back to Home in a moment</small></div>`};
P.endload=()=>{setTimeout(()=>{const b=$('#pl-bar');if(b)b.style.width='100%'},40);const pc=$('#pl-pct'),t0=performance.now();(function f(t){if(CUR!=='endload')return;const p=Math.min(100,(t-t0)/24);pc.textContent=Math.floor(p)+'%';if(p<100)requestAnimationFrame(f)})(t0);setTimeout(()=>{if(CUR==='endload')go('home')},2500)};
