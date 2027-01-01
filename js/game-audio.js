/* In-game sound only: no media element, no media metadata, no background playback. */
(function(root){
'use strict';
const TRACKS=Object.freeze({
 birth:'./assets/birth-theme.mp3?v=r7',
 farm:'./assets/pasture-theme.mp3?v=20270101r2',
 stable:'./assets/stable-theme.mp3?v=r7',
 race:'./assets/race-theme.mp3?v=r7',
 retired:'./assets/retired-theme.mp3?v=r7'
});
const policy=scene=>!scene?null:scene.type==='birth'?'birth':scene.type==='farm'?'farm':scene.type==='race'?'race':scene.type==='retired'?'retired':'stable';
function create(){
 let ac=null,master=null,wanted=null,playing=null,revision=0,primed=false;
 const loads=new Map(),voices=new Set(),effects=new Set();
 function ambient(){
  try{if(root.navigator.audioSession)root.navigator.audioSession.type='ambient'}catch{}
 }
 function ctx(){
  if(ac&&ac.state!=='closed')return ac;
  const C=root.AudioContext||root.webkitAudioContext;
  if(!C)return null;
  ambient();ac=new C();master=ac.createGain();master.gain.value=.30;master.connect(ac.destination);
  ac.addEventListener?.('statechange',()=>{if(ac?.state==='running'&&!wanted)ac.suspend().catch(()=>{});});
  return ac;
 }
 function load(key){
  if(loads.has(key))return loads.get(key);
  const c=ac;
  const p=root.fetch(TRACKS[key],{cache:'force-cache'}).then(r=>{if(!r.ok)throw Error('BGM_LOAD_'+key);return r.arrayBuffer()}).then(b=>c.decodeAudioData(b)).catch(e=>{if(loads.get(key)===p)loads.delete(key);throw e});
  loads.set(key,p);return p;
 }
 function cleanup(v){voices.delete(v);try{v.source.disconnect();v.gain.disconnect()}catch{}}
 function stop(v,fade=0){
  if(!v||v.stopped)return;
  v.stopped=true;
  const t=ac.currentTime;
  try{v.gain.gain.cancelScheduledValues(t);v.gain.gain.setValueAtTime(v.gain.gain.value,t);
   if(fade)v.gain.gain.linearRampToValueAtTime(0,t+fade);
   else v.gain.gain.setValueAtTime(0,t);
   v.source.stop(t+fade);
  }catch{cleanup(v)}
  if(!fade)cleanup(v);
 }
 function stopAll(){
  for(const v of [...voices]){
   if(v.stopped){try{v.source.stop();}catch{}cleanup(v);}
   else stop(v);
  }
  playing=null;
  for(const e of effects){try{e.o.stop();e.o.disconnect();e.g.disconnect()}catch{}}effects.clear();
 }
 function silence(){
  wanted=null;revision++;
  if(!ac)return;
  stopAll();
  if(ac.state==='running')ac.suspend().catch(()=>{});
 }
 function play(scene){
  const key=policy(scene);
  if(!key){silence();return}
  ambient();
  const c=ctx();if(!c)return;
  // resume is invoked in the originating user gesture, before asynchronous loading.
  const oldWanted=wanted;
  wanted=key;
  const change=oldWanted!==key;
  const ticket=change?++revision:revision;
  const resumed=c.state==='running'?Promise.resolve():c.resume();
  Promise.resolve(resumed).then(()=>{
   if(!wanted){if(c.state==='running')c.suspend().catch(()=>{});return;}
   if(ticket!==revision||wanted!==key)return;
   if(!primed){primed=true;for(const k of Object.keys(TRACKS))if(k!==key)load(k).catch(()=>{});}
   if(playing?.key===key&&!playing.stopped)return;
   return load(key).then(buffer=>{
    if(ticket!==revision||wanted!==key||c.state!=='running'||playing?.key===key&&!playing.stopped)return;
    const source=c.createBufferSource(),gain=c.createGain(),t=c.currentTime,v={key,source,gain,stopped:false};
    source.buffer=buffer;source.loop=true;
    gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(1,t+.18);
    source.connect(gain).connect(master);source.onended=()=>cleanup(v);
    if(playing)stop(playing,.14);
    voices.add(v);playing=v;source.start();
   });
  }).catch(()=>{});
 }
 function tone(freq=520,duration=.1){
  if(!wanted||!ac||ac.state!=='running')return;
  try{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime,e={o,g};
   o.type='sine';o.frequency.value=freq;g.gain.setValueAtTime(.055,t);g.gain.exponentialRampToValueAtTime(.001,t+duration);
   o.connect(g).connect(ac.destination);effects.add(e);o.onended=()=>{effects.delete(e);try{o.disconnect();g.disconnect()}catch{}};
   o.start();o.stop(t+duration+.01);
  }catch{}
 }
 return {play,silence,tone};
}
root.DL_AUDIO=Object.freeze({create,policy,tracks:TRACKS});
})(window);
