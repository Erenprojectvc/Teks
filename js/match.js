'use strict';
/* Authoritative match engine. Runs on the host phone (or alone for bot games).
   Slot 0 = host / solo player, slot 1 = remote player or bot. */
const T={ARR:20000,COUNT:5000,THROW:3700,RES:2800,PALIT:5000,PALITYES:8000,TIE:5000,FLIP:10000,FLIPRES:2600};
const LUCKS=[0,3,8], BOTSPEND=[0,2,4];

class Match{
 constructor(o){
  this.mode=o.mode; this.level=o.level||0; this.fair=!!o.fair; this.sendFn=o.send;
  this.P=o.players.map(p=>Object.assign({sp:0,spent:0,flip:null,extra:0,notice:'',used:[p.play],palit:null,start:p.stack},p));
  this.pt=[];this.tg=0;this.throws=0;this.turn=0;this.phase='init';this.seq=0;this.dead=false;this.dl=0;
  const used=new Set([...this.P[0].bp,...this.P[1].bp]); const pool=[...new Set([...(this.P[0].own||PAMATOS),...(this.P[1].own||PAMATOS)])];this.pool=pool;let cand=pool.filter(x=>!used.has(x)); if(!cand.length)cand=pool.slice();
  this.pan=pick(cand);
  // conflict: both cannot have the same Pamato in play
  const a=this.P[0],b=this.P[1]; a.play=a.bp[0]; b.play=b.bp[0]!==a.play?b.bp[0]:(b.bp[1]!==a.play?b.bp[1]:pick(this.pool.filter(x=>x!==a.play)));
  if(b.play!==b.bp[0])b.notice='Both of you picked '+a.play+'. You start with '+b.play+'. You can switch with Palit Pato when you are the Tagataya.';
  a.used=[a.play];b.used=[b.play];
  this.P.forEach(p=>{if(p.kind==='bot'){p.power=999;p.luck={};p.luck[p.play]=LUCKS[this.level]}});
 }
 /* ---- plumbing ---- */
 at(ms,fn){const id=setTimeout(()=>{if(!this.dead)fn()},ms);this.pt.push(id);return id}
 clearT(){this.pt.forEach(clearTimeout);this.pt=[]}
 destroy(){this.dead=true;this.clearT()}
 setDl(ms){this.dl=Date.now()+ms}
 broadcast(){this.seq++;this.P.forEach((p,s)=>{if(p.kind==='human'&&!p.gone)this.sendFn(s,this.view(s))});this.P.forEach(p=>p.notice='')}
 start(){this.phase='flip';this.setDl(T.FLIP);this.P.forEach((p,s)=>{p.flip=null;if(p.kind==='bot')this.at(rnd(900,2500),()=>this.act(s,{t:'flip'}))});
  this.at(T.FLIP,()=>this.P.forEach((p,s)=>{if(p.flip===null)this.act(s,{t:'flip'})}));this.broadcast()}
 /* ---- actions ---- */
 act(s,a){
  if(this.dead)return; const p=this.P[s], o=this.P[1-s], role=s===this.tg?'T':'Y';
  switch(a.t){
  case 'flip': if(this.phase!=='flip'||p.flip!==null)return; p.flip=Math.random()<.5?1:0;
    if(this.P[0].flip!==null&&this.P[1].flip!==null){this.clearT();this.phase='flipres';this.setDl(T.FLIPRES);this.broadcast();
      this.at(T.FLIPRES,()=>{const f0=this.P[0].flip,f1=this.P[1].flip;if(f0===f1){this.start()}else{this.tg=f0===1?0:1;this.startTurn()}})}
    else this.broadcast();break;
  case 'arr': if(this.phase==='arrange'&&role==='T'&&!this.lockT){this.arr=this.cleanArr(a.arr)}else if(this.phase==='rearrange'&&role==='T'){this.arr=this.cleanArr(a.arr)}break;
  case 'pow': if((this.phase==='arrange')&&!(role==='T'?this.lockT:this.lockY)){p.sp=clamp(a.n|0,0,Math.min(p.power,MAXPOWER));this.broadcast()}break;
  case 'bet': if(this.phase==='arrange'&&role==='Y'&&!this.lockY){this.setBet(a.kind,a.n);this.broadcast()}break;
  case 'lock':
    if(this.phase==='arrange'){
      if(role==='T'&&!this.lockT){this.arr=this.cleanArr(a.arr||this.arr);this.lockT=true}
      else if(role==='Y'&&!this.lockY){if(!this.bet)this.setBet('custom',1);this.lockY=true}
      else return;
      this.broadcast(); if(this.lockT&&this.lockY)this.toCount();
    }else if(this.phase==='rearrange'&&role==='T'){this.arr=this.cleanArr(a.arr||this.arr);this.clearT();this.doThrow()}
    break;
  case 'palit': if(this.phase==='palit'&&p.palit.elig&&!p.palit.done){
      if(a.yes===true&&a.to===undefined){p.palit.yes=true;p.palit.dl=Date.now()+T.PALITYES;this.broadcast();this.at(T.PALITYES+50,()=>this.checkPalit())}
      else{p.palit.done=true;p.palit.to=(a.to&&this.palitOpts(s).includes(a.to))?a.to:null;this.broadcast();this.checkPalit()}}break;
  case 'quit': if(this.phase==='over')return; if(this.mode==='mp'&&this.throws<5)return;
    {const a0=this.P[0].stack,a1=this.P[1].stack;this.over('quit',a0===a1?-1:(a0>a1?0:1),s)}break;
  }
 }
 cleanArr(arr){const base=['T','P','Y'];if(!Array.isArray(arr)||arr.length!==3||[...arr].sort().join('')!=='PTY')return this.arr&&this.arr.length===3?this.arr:base;return arr.slice()}
 setBet(kind,n){const Y=this.P[1-this.tg],T_=this.P[this.tg];
  if(kind==='all')this.bet={kind,n:Y.stack};
  else if(kind==='match'){if(Y.stack<T_.stack)return;this.bet={kind,n:T_.stack}}
  else this.bet={kind:'custom',n:clamp(n|0,1,Math.max(1,Math.min(Y.stack,T_.stack)))}}
 /* ---- turn flow ---- */
 startTurn(){
  this.clearT();this.phase='arrange';this.turn++;this.spentDone=false;this.arr=['T','P','Y'];this.lockT=false;this.lockY=false;this.bet=null;this.revealed=false;this.th=null;this.res=null;
  this.P.forEach(p=>{p.sp=0});
  const ex=Math.max(this.P[0].extra,this.P[1].extra);this.P.forEach(p=>p.extra=0);
  this.setDl(T.ARR+ex);
  this.at(T.ARR+ex,()=>{ // auto-lock
    if(!this.lockT)this.act(this.tg,{t:'lock'}); if(!this.lockY)this.act(1-this.tg,{t:'lock'})});
  this.P.forEach((p,s)=>{if(p.kind!=='bot')return;
    const role=s===this.tg?'T':'Y';
    this.at(rnd(1400,3800),()=>{
      const mx=BOTSPEND[this.level];this.act(s,{t:'pow',n:rnd(0,mx)});
      if(role==='Y'){const Y=p,Tt=this.P[this.tg],cap=Math.max(1,Math.min(Y.stack,Tt.stack));
        let kind='custom',n=rnd(1,this.level===0?Math.min(2,cap):this.level===1?Math.ceil(cap/2):cap);
        if(this.level===2&&Y.stack>=Tt.stack&&Math.random()<.2){kind='match'}
        if(Y.stack<=2&&Math.random()<.3)kind='all';
        this.act(s,{t:'bet',kind,n})}
      this.at(rnd(200,900),()=>this.act(s,{t:'lock',arr:shuffle(['T','P','Y'])}))})});
  this.broadcast()}
 toCount(){this.clearT();this.phase='count';this.revealed=true;this.setDl(T.COUNT);this.broadcast();this.at(T.COUNT,()=>this.doThrow())}
 doThrow(){
  this.clearT();const T_=this.P[this.tg],Y=this.P[1-this.tg];
  if(!this.spentDone){this.spentDone=true;[T_,Y].forEach(p=>{p.spent=p.sp;if(p.kind==='human')p.power-=p.sp;p.totalSpent=(p.totalSpent||0)+p.sp})}
  const bT=this.fair?0:.005*((T_.luck[T_.play]||0)+T_.spent), bY=this.fair?0:.005*((Y.luck[Y.play]||0)+Y.spent);
  const pT=clamp(.5+bT-bY,.35,.65);
  const out=Math.random()<.5?'tie':(Math.random()<pT?'T':'Y');
  const sets={tie:[[0,0,0],[1,1,1],[0,0,1],[1,1,0]],T:[[0,1,1],[1,0,0]],Y:[[0,1,0],[1,0,1]]}; // [Tpamato,Ypamato,Pananggulo]
  this.th={faces:pick(sets[out]),out,order:this.arr.slice(),id:Date.now()};
  this.throws++;this.phase='throw';this.setDl(T.THROW);this.broadcast();
  this.at(T.THROW,()=>this.afterThrow())}
 afterThrow(){
  const out=this.th.out;this.phase='result';this.setDl(T.RES);
  if(out==='tie'){this.res={w:'tie',amt:0};this.broadcast();this.at(T.RES,()=>{this.phase='rearrange';this.setDl(T.TIE);this.broadcast();
     this.P.forEach((p,s)=>{if(p.kind==='bot'&&s===this.tg)this.at(rnd(800,2200),()=>this.act(s,{t:'lock',arr:shuffle(['T','P','Y'])}))});
     this.at(T.TIE,()=>this.act(this.tg,{t:'lock'}))});return}
  const T_=this.P[this.tg],Y=this.P[1-this.tg],bet=this.bet.n;
  let amt;if(out==='T'){amt=Math.min(bet,Y.stack);Y.stack-=amt;T_.stack+=amt}else{amt=Math.min(bet,T_.stack);T_.stack-=amt;Y.stack+=amt}
  this.res={w:out,amt};this.broadcast();
  this.at(T.RES,()=>{
   if(this.P[0].stack<=0||this.P[1].stack<=0){const w=this.P[0].stack>0?0:1;this.over('stack0',w);return}
   if(out==='Y')this.tg=1-this.tg;
   this.spentDone=false;this.toPalit(out)})}
 /* ---- Palit Pato ---- */
 palitOpts(s){const p=this.P[s],o=this.P[1-s];
  let list=p.bp.slice();if(p.bp.every(x=>o.bp.includes(x)))list=(p.own||PAMATOS).slice(); // identical backpacks expand to everything you own
  return list.filter(x=>x!==p.play&&x!==o.play&&x!==this.pan)}
 toPalit(out){
  this.clearT();this.phase='palit';this.setDl(T.PALIT);
  const nextY=1-this.tg; // only the next Tagataya may use Palit Pato
  this.P.forEach((p,s)=>{const elig=s===nextY;p.palit={done:!elig,yes:false,to:null,elig,dl:Date.now()+(elig?T.PALIT:0)};
   if(elig&&p.kind==='bot'){
     this.at(rnd(900,2600),()=>{if(Math.random()<(this.level===0?.1:.3)){const o=this.palitOpts(s);this.act(s,{t:'palit',yes:true,to:o.length?pick(o):undefined})}else this.act(s,{t:'palit',yes:false})})}});
  this.at(T.PALIT+60,()=>this.checkPalit());this.broadcast()}
 checkPalit(){
  if(this.phase!=='palit')return;const now=Date.now();
  const ready=this.P.every(p=>p.palit.done||now>=p.palit.dl);if(!ready)return;
  this.clearT();
  this.P.forEach((p,s)=>{const to=p.palit.done?p.palit.to:null;const o=this.P[1-s];
   if(to&&to!==o.play&&to!==p.play){p.play=to;if(!p.used.includes(to))p.used.push(to);if(p.bp.indexOf(to)<0)p.bp[0]=to;p.extra=5000;if(p.kind==='bot'){p.luck[to]=LUCKS[this.level]}}});
  this.startTurn()}
 /* ---- end ---- */
 over(reason,winner,quitter){
  this.clearT();this.phase='over';
  this.ov={reason,winner,quitter:quitter===undefined?-1:quitter};this.broadcast()}
 drop(s){if(this.phase==='over')return;this.P[s].gone=true;this.over('disconnect',1-s,s)}
 /* ---- views ---- */
 view(s){
  const me=this.P[s],op=this.P[1-s],role=s===this.tg?'T':'Y',now=Date.now();
  const left=Math.max(0,this.dl-now);
  const v={seq:this.seq,mode:this.mode,fair:this.fair,phase:this.phase,role,turn:this.throws+(['throw','result'].includes(this.phase)?0:1),throws:this.throws,
   me:{name:me.name,charId:me.charId,sil:me.sil,stack:me.stack,power:me.power,sp:me.sp,play:me.play,start:me.start},
   opp:{name:op.name,charId:op.charId,sil:op.sil,stack:op.stack,play:op.play,locked:role==='T'?!!this.lockY:!!this.lockT},
   pan:this.pan,timer:{left,show:left<=10000&&['flip','arrange','rearrange','palit'].includes(this.phase)&&!(this.phase==='palit')},
   canQuit:this.mode!=='mp'||this.throws>=5,notice:me.notice,myLock:role==='T'?!!this.lockT:!!this.lockY};
  if(['arrange','count','rearrange'].includes(this.phase)){if(role==='T')v.arr=this.arr;if(role==='Y'&&this.bet)v.myBet=this.bet;if(this.revealed)v.bet=this.bet;
    v.betOpts={max:Math.max(1,Math.min(me.stack,op.stack)),all:me.stack,match:role==='Y'&&me.stack>=op.stack?op.stack:0}}
  if(this.phase==='flip'||this.phase==='flipres'){const both=this.phase==='flipres';v.flip={mineDone:me.flip!==null,oppDone:op.flip!==null,mine:both?me.flip:null,opp:both?op.flip:null}}
  if(this.phase==='throw'||this.phase==='result'){v.th={faces:this.th.faces,order:this.th.order,id:this.th.id};v.bet=this.bet;v.tie=this.th.out==='tie'?1:0}
  if(this.phase==='result'){v.res=Object.assign({},this.res);v.res.winner=this.res.w==='tie'?'tie':(this.res.w===role?'me':'opp')}
  if(this.phase==='palit'){const p=me.palit;v.palit={elig:!!p.elig,opts:this.palitOpts(s),done:p.done,yes:p.yes,left:Math.max(0,p.dl-now),oppPlay:op.play}}
  if(this.phase==='over'){const w=this.ov.winner;v.over={reason:this.ov.reason,winner:w<0?'draw':(w===s?'me':'opp'),quitter:this.ov.quitter<0?'none':(this.ov.quitter===s?'me':'opp'),
    myStack:me.stack,oppStack:op.stack,myStart:me.start,spent:me.totalSpent||0,used:me.used,theirTotal:op.stack+(w===1-s?2:0),myTotal:me.stack+(w===s?2:0),reasonQuit:this.ov.reason==='quit'}}
  return v}
}
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
