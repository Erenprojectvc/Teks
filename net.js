'use strict';
/* PeerJS wrapper. Host = referee. Messages are small JSON objects. */
const Net=(()=>{
 let peer=null,conn=null,handlers={},lastSeen=0,pingT=null,watchT=null,role=null;
 const ALPHA='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
 const newCode=()=>Array.from({length:4},()=>ALPHA[Math.floor(Math.random()*ALPHA.length)]).join('');
 const pid=c=>'tsatsub-'+c.toUpperCase();
 function on(h){handlers=h}
 function emit(n,a){handlers[n]&&handlers[n](a)}
 function close(){clearInterval(pingT);clearInterval(watchT);try{conn&&conn.close()}catch(e){}try{peer&&peer.destroy()}catch(e){}peer=null;conn=null;role=null}
 function setupConn(c){
  conn=c;lastSeen=Date.now();
  c.on('data',d=>{lastSeen=Date.now();if(d&&d.t==='ping')return;emit('data',d)});
  c.on('close',()=>emit('gone'));c.on('error',()=>emit('gone'));
  clearInterval(pingT);clearInterval(watchT);
  pingT=setInterval(()=>{try{c.open&&c.send({t:'ping'})}catch(e){}},1500);
  let warned=false;watchT=setInterval(()=>{const late=Date.now()-lastSeen>4500;if(late&&!warned){warned=true;emit('late',true)}else if(!late&&warned){warned=false;emit('late',false)}},700)}
 function host(cb,tries=0){
  close();role='host';const code=newCode();
  try{peer=new Peer(pid(code),{debug:0})}catch(e){return cb({err:'nopeer'})}
  let opened=false;
  peer.on('open',()=>{opened=true;cb({code})});
  peer.on('connection',c=>{if(conn&&conn.open){c.close();return}c.on('open',()=>{setupConn(c);emit('joined')})});
  peer.on('error',e=>{if(e&&e.type==='unavailable-id'&&tries<5){host(cb,tries+1);return}if(!opened)cb({err:e&&e.type||'error'});else emit('gone')});
  peer.on('disconnected',()=>{try{peer.reconnect()}catch(e){}});
  setTimeout(()=>{if(!opened){cb({err:'timeout'})}},12000)}
 function join(code,cb){
  close();role='guest';let done=false;const fin=r=>{if(!done){done=true;cb(r)}};
  try{peer=new Peer({debug:0})}catch(e){return fin({err:'nopeer'})}
  peer.on('open',()=>{const c=peer.connect(pid(code),{reliable:true});
    c.on('open',()=>{setupConn(c);fin({ok:1})});
    c.on('error',()=>fin({err:'error'}));
    setTimeout(()=>fin({err:'timeout'}),12000)});
  peer.on('error',e=>fin({err:e&&e.type||'error'}));
  setTimeout(()=>fin({err:'timeout'}),14000)}
 function send(m){try{if(conn&&conn.open)conn.send(m)}catch(e){}}
 return{newCode,on,host,join,send,close,get role(){return role},get ok(){return !!(conn&&conn.open)}}})();
