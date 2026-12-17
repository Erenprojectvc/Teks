'use strict';
Net.on({
 data:d=>{
  if(d.t==='hello'&&Net.role==='host'){MPS.guest={name:String(d.name||'Player').slice(0,12),charId:CH[d.charId]?d.charId:'Eren',bp:Array.isArray(d.bp)&&d.bp.length===2&&d.bp.every(x=>ALLP.includes(x))?d.bp:['Aswang','Nuno'],own:Array.isArray(d.own)?PAMATOS.concat(PNEW.filter(n=>d.own.includes(n))):PAMATOS.slice(),luck:d.luck||{},teks:+d.teks||0,power:clamp(+d.power||0,0,MAXPOWER)};Net.send({t:'welcome',name:S.profile.name,charId:S.profile.charId});SFX.coin();if(CUR==='mphost')go('mphost')}
  else if(d.t==='go'&&Net.role==='guest')G.guestGo();
  else if(d.t==='v'&&G.guest)G.onView(d.v);
  else if(d.t==='a'&&G.m&&!G.guest)G.m.act(1,d.a);
 },
 gone:()=>{if(G.active)G.netGone(true);else if(CUR==='mphost'){MPS.guest=null;toast('Your friend left the room');go('mphost')}else if(CUR==='mpjoin'){MPS.msg='The host left.';go('mpjoin')}},
 late:l=>{if(G.active)G.netGone(l)}
});
function boot(){fit();dailyCheck();topupCheck();
 go('splash');
 if('serviceWorker' in navigator&&location.protocol!=='file:'){const had=!!navigator.serviceWorker.controller;let pend=false;
  const reload=()=>{if(window.G&&G.active){pend=true;return}location.reload()};
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had)reload()});
  setInterval(()=>{if(pend&&!(window.G&&G.active)){pend=false;location.reload()}},3000);
  navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>{r.update().catch(()=>{});document.addEventListener('visibilitychange',()=>{if(!document.hidden)r.update().catch(()=>{})})}).catch(()=>{})}
 if(S.profile)Pres.start();
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){dailyCheck();if(S.profile)Pres.ensure();if(CUR==='home')go('home')}})}
document.fonts&&document.fonts.load('20px Anton').finally(boot);
if(!document.fonts)boot();
setTimeout(()=>{if(!CUR)boot()},2500);
