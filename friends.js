'use strict';
/* Friends without a server: every player has a friend code. While the app is open it listens on its own PeerJS id
   (tsatsub-u-<CODE>) for follow / unfollow / invite messages. Friends = you follow each other. */
const Pres=(()=>{
 let peer=null,ready=false,waiters=[],asks={},timer=null;
 const pid=c=>'tsatsub-u-'+c, okCode=c=>typeof c==='string'&&/^[A-Z2-9]{6}$/.test(c);
 const F=()=>S.friends, validChar=c=>CH[c]?c:'Eren', nm=n=>String(n||'Player').slice(0,12);
 const isFriend=c=>!!(F().following[c]&&F().followers[c]);
 function start(){clearTimeout(timer);if(peer||!S.profile||typeof Peer==='undefined')return;
  try{peer=new Peer(pid(F().me),{debug:0})}catch(e){peer=null;return}
  peer.on('open',()=>{ready=true;waiters.splice(0).forEach(f=>f())});
  peer.on('connection',c=>c.on('data',d=>handle(c,d)));
  peer.on('disconnected',()=>{try{peer.reconnect()}catch(e){}});
  peer.on('error',e=>{const t=e&&e.type,m=String(e&&e.message||'');
   if(t==='peer-unavailable'){const x=/tsatsub-u-([A-Z2-9]{6})/.exec(m);if(x&&asks[x[1]])asks[x[1]](null);return}
   if(t==='network'||t==='server-error'||t==='socket-error'||t==='socket-closed')return;
   stop();timer=setTimeout(start,t==='unavailable-id'?25000:15000)})}
 function stop(){ready=false;try{peer&&peer.destroy()}catch(e){}peer=null}
 function ensure(){if(!peer)start();else if(peer.disconnected){try{peer.reconnect()}catch(e){}}}
 /* send msg to a friend code. reply:true waits for an answer. cb(answer|null) */
 function ask(code,msg,cb,reply,ms){start();let done=false,c=null;
  const fin=r=>{if(done)return;done=true;delete asks[code];clearTimeout(to);try{c&&c.close()}catch(e){}cb(r)};
  const to=setTimeout(()=>fin(null),ms||8000);asks[code]=fin;
  const run=()=>{if(done)return;try{c=peer.connect(pid(code),{reliable:true})}catch(e){fin(null);return}
   c.on('open',()=>{try{c.send(msg)}catch(e){fin(null);return}if(!reply)setTimeout(()=>fin({sent:1}),400)});
   c.on('data',d=>fin(d||{}));c.on('error',()=>fin(null))};
  if(ready)run();else waiters.push(run)}
 const me=()=>({code:F().me,name:S.profile.name,charId:S.profile.charId});
 function follow(code,cb){if(!okCode(code)){cb({err:'That friend code doesn’t look right.'});return}if(code===F().me){cb({err:'That’s your own code.'});return}
  ask(code,Object.assign({t:'follow'},me()),r=>{if(!r||r.t!=='ack'){cb({err:'Couldn’t reach that player. They need to have Teks open and be online.'});return}
   F().following[code]={name:nm(r.name),charId:validChar(r.charId)};save();cb({ok:1,name:nm(r.name)})},true)}
 function unfollow(code){delete F().following[code];save();ask(code,{t:'unfollow',code:F().me},()=>{})}
 function refresh(){const codes=[...new Set([...Object.keys(F().following),...Object.keys(F().followers)])].slice(0,30);
  codes.forEach(code=>ask(code,{t:'who'},r=>{const on=!!(r&&r.t==='here');$$(`[data-dot="${code}"]`).forEach(el=>el.classList.toggle('on',on));
   if(r&&r.t==='here'){const f=F().following[code]||F().followers[code];if(f&&(f.name!==nm(r.name))){f.name=nm(r.name)}}},true,5000))}
 function invite(code,room,fair,cb){ask(code,{t:'invite',code:F().me,name:S.profile.name,charId:S.profile.charId,room,fair:!!fair},r=>cb(!!r),false,8000)}
 function handle(c,d){if(!d||typeof d!=='object')return;const code=okCode(d.code)?d.code:null;
  if(d.t==='who'){c.send({t:'here',name:S.profile.name,charId:S.profile.charId})}
  else if(d.t==='follow'&&code&&code!==F().me){F().followers[code]={name:nm(d.name),charId:validChar(d.charId)};save();c.send({t:'ack',name:S.profile.name,charId:S.profile.charId});
   toast(nm(d.name)+(F().following[code]?' is now your friend!':' followed you'));SFX.coin();if(CUR==='friends')go('friends')}
  else if(d.t==='unfollow'&&code){if(F().followers[code]){delete F().followers[code];save();if(CUR==='friends')go('friends')}}
  else if(d.t==='invite'&&code&&isFriend(code)&&/^[A-Z2-9]{4}$/.test(String(d.room||''))){
   if(window.G&&G.active)return;if(modalEl.classList.contains('on')&&modalEl.dataset.lock)return;
   INVITE={room:d.room,name:nm(d.name),charId:validChar(d.charId),at:Date.now()};SFX.coin();
   modal(`<h3>GAME INVITE</h3><div class="row" style="justify-content:center">${head(INVITE.charId)}<b class="an" style="font-size:18px">${esc(INVITE.name)}</b></div><p>invites you to a multiplayer game.${d.fair?' (Fair mode)':''}</p><div style="display:flex;gap:10px"><div class="plate sm n" style="flex:1" data-a="close">LATER</div><div class="plate sm t" style="flex:1" data-a="invjoin">JOIN</div></div>`)}}
 return{reset:stop,start,ensure,ask,follow,unfollow,refresh,invite,isFriend,okCode}})();
let INVITE=null;
