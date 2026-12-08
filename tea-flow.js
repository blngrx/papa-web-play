/** Keep the encounter/finale visible even when an Android connection is slow.
 * Gameplay does not silently skip a scene; only explicit dismissal can do that. */
export function createTeaFlow({mount, hideReplay, showReplay, resetActions, extraReady, host}){
 let playing=false, played=false, scene=null, pending=null, loading=null, timer=0, serial=0;
 function decode(image){
   return image.decode().catch(()=>{
     const u=new URL(image.src,location.href);u.searchParams.set('retry',Date.now().toString(36));
     image.src=u.href;return image.decode();
   });
 }
 function warm(retry=false){
   if(retry&&scene&&!playing){scene.section.remove();scene=null;pending=null;}
   if(!scene)scene=mount();
   if(!pending){
     const nodes=Array.from(scene.section.querySelectorAll('img')).filter(image=>image.getAttribute('src')).map(decode);
     const canvasAssets=typeof scene.ready==='function'?scene.ready():scene.ready;
     if(canvasAssets)nodes.push(canvasAssets);
     pending=Promise.all(nodes).then(()=>true,()=>{pending=null;return false;});
   }
   return pending;
 }
 function clean(){
   clearTimeout(timer);
   loading?.remove();loading=null;
 }
 function waitCard(retry=false,ticket=serial){
   if(!host||ticket!==serial||!playing)return;
   clean();loading=document.createElement('section');
   loading.className='overlay centre';loading.style.zIndex='40';loading.dataset.sceneWait=retry?'retry':'loading';
   loading.innerHTML='<div class="rail-logo"><small>'+(retry?'СЦЕНА НЕ ЗАГРУЗИЛАСЬ':'ЗАГРУЖАЕТСЯ СЦЕНА…')+'</small></div>';
   const btn=document.createElement('button');btn.type='button';
   btn.textContent=retry?'ПОВТОРИТЬ ЗАГРУЗКУ':'ПРОПУСТИТЬ СЦЕНУ';
   btn.onclick=retry?()=>{scene?.section.remove();scene=null;pending=null;begin(++serial);}:skip;
   loading.append(btn);
   if(retry){
     const next=document.createElement('button');next.type='button';next.textContent='ПРОПУСТИТЬ СЦЕНУ';next.onclick=skip;loading.append(next);
   }
   host.append(loading);
 }
 function complete(){
   if(!playing)return;
   playing=false;++serial;clean();
   resetActions?.();showReplay();
 }
 function begin(ticket){
   clean();
   timer=setTimeout(()=>waitCard(false,ticket),200);
   let timeout;
   const deadline=new Promise(resolve=>{timeout=setTimeout(()=>resolve(false),15000);});
   Promise.race([warm(),deadline]).then(ready=>{
     clearTimeout(timeout);
     if(ticket!==serial||!playing)return;
     if(!ready){waitCard(true,ticket);return;}
     clean();
     scene.play({onDone:()=>{
       if(!extraReady){complete();return;}
       timer=setTimeout(()=>waitCard(false,ticket),200);
       Promise.race([Promise.resolve().then(extraReady).catch(()=>null),new Promise(resolve=>setTimeout(resolve,2400))]).then(()=>{
         if(ticket===serial&&playing)complete();
       });
     }});
   }).catch(()=>{clearTimeout(timeout);waitCard(true,ticket);});
 }
 function start(){
   if(played)return false;
   played=true;playing=true;hideReplay();begin(++serial);return true;
 }
 function reset(){
   const wasPlaying=playing;++serial;playing=false;played=false;clean();
   if(wasPlaying)scene?.skip();resetActions?.();
 }
 function skip(){if(playing){scene?.skip();complete();}}
 return {get playing(){return playing;},start,warm,reset,skip};
}
