'use strict';
/* tiny generated sounds, no audio files */
const SFX=(()=>{let ctx=null;
 function c(){if(!ctx){try{ctx=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(ctx&&ctx.state==='suspended')ctx.resume();return ctx}
 function tone(f,t0,d,type='square',v=.08,f2){const x=c();if(!x||!S.set.sound)return;const o=x.createOscillator(),g=x.createGain();o.type=type;o.frequency.setValueAtTime(f,x.currentTime+t0);if(f2)o.frequency.exponentialRampToValueAtTime(f2,x.currentTime+t0+d);g.gain.setValueAtTime(v,x.currentTime+t0);g.gain.exponentialRampToValueAtTime(.0001,x.currentTime+t0+d);o.connect(g);g.connect(x.destination);o.start(x.currentTime+t0);o.stop(x.currentTime+t0+d+.02)}
 function noise(t0,d,v=.1){const x=c();if(!x||!S.set.sound)return;const n=x.sampleRate*d,b=x.createBuffer(1,n,x.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);const s=x.createBufferSource(),g=x.createGain();s.buffer=b;g.gain.value=v;s.connect(g);g.connect(x.destination);s.start(x.currentTime+t0)}
 return{
  tap(){tone(520,0,.06,'triangle',.07)},
  tick(){tone(880,0,.05,'square',.05)},
  flip(){noise(0,.12,.08);tone(300,0,.25,'triangle',.06,900)},
  land(){noise(0,.08,.12);tone(160,0,.12,'sine',.12,80)},
  coin(){tone(988,0,.08,'square',.06);tone(1319,.07,.18,'square',.06)},
  win(){[523,659,784,1047].forEach((f,i)=>tone(f,i*.11,.2,'square',.07))},
  lose(){[392,330,262,196].forEach((f,i)=>tone(f,i*.13,.22,'sawtooth',.06))},
  tie(){tone(440,0,.15,'triangle',.07);tone(440,.2,.15,'triangle',.07)},
  err(){tone(180,0,.18,'sawtooth',.07)},
  unlock(){c();[392,523,659,784,1047].forEach((f,i)=>tone(f,i*.09,.25,'triangle',.08))}
 }})();
