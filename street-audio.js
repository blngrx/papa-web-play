/** Same-origin, optional recorded foley. Keep game input independent of audio readiness. */
export function createStreetAudio(manifest, getContext) {
 const buffers=new Map(), started=new Set(), staged=new Map();
 let offline;
 let bed=null, muted=false, street=false;
 const live=new Set();
 async function prepare(){
   const context=getContext();
   if(!context)return;
   await Promise.all(Object.entries(manifest).map(async([name,item])=>{
     if(started.has(name)||buffers.has(name))return;
     started.add(name);
     try{
       const buffer=staged.get(name)||await fetch(item.url).then(r=>{if(!r.ok)throw Error('Audio unavailable');return r.arrayBuffer();});
       buffers.set(name,await context.decodeAudioData(buffer.slice(0)));
       staged.delete(name);
       if(name==='market')syncBed();
     }catch{started.delete(name);}
   }));
 }
 async function preload(name,signal,retry){
  if(buffers.has(name)||staged.has(name))return true;
  const item=manifest[name];if(!item)return false;
  const response=await fetch(item.url,{signal,cache:retry?'reload':'default'});
  if(!response.ok)throw Error('Audio unavailable');
  const data=await response.arrayBuffer();
  const Offline=window.OfflineAudioContext||window.webkitOfflineAudioContext;
  if(Offline)try{offline??=new Offline(1,1,44100);}catch{}
  if(offline){buffers.set(name,await offline.decodeAudioData(data));}else staged.set(name,data);
  return true;
 }
 function cue(name,{volume=1,rate=1}={}){
   const context=getContext(),buffer=buffers.get(name);
   if(muted||!context||context.state!=='running'||!buffer)return false;
   if(live.size>=10)return true;
   const source=context.createBufferSource(), gain=context.createGain();
   source.buffer=buffer;source.playbackRate.value=rate;
   gain.gain.value=(manifest[name]?.gain??.5)*volume;
   source.connect(gain);gain.connect(context.destination);
   live.add(source);source.onended=()=>{live.delete(source);source.disconnect();gain.disconnect();};
   source.start();return true;
 }
 function syncBed(){
   const context=getContext(),buffer=buffers.get('market');
   if(!context||!buffer||context.state!=='running')return;
   if(!bed&&street&&!muted){
     const source=context.createBufferSource(), gain=context.createGain();
     source.buffer=buffer;source.loop=true;gain.gain.value=0;
     source.connect(gain);gain.connect(context.destination);source.start();bed={source,gain};
   }
   if(!bed)return;
   bed.gain.gain.setTargetAtTime(street&&!muted?(manifest.market.gain??.12):0,context.currentTime,.11);
 }
 return {
    prepare,preload,cue,
    ambience(value){if(street===value)return;street=value;syncBed();},
    mute(value){
      muted=value;
      if(muted)for(const source of live){try{source.stop();}catch{}}
      syncBed();
    }
 };
}
