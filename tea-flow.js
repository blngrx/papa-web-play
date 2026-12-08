/** Keep the game finished and the replay button hidden while the final scene runs. */
export function createTeaFlow({mount, hideReplay, showReplay, resetActions}){
 let playing=false, played=false, scene=null, pending=null, serial=0;
 function warm(){
   if(!scene)scene=mount();
   if(!pending){
     const nodes=Array.from(scene.section.querySelectorAll('img')).filter(image=>image.getAttribute('src')).map(image=>image.decode());
     const canvasAssets=typeof scene.ready==='function'?scene.ready():scene.ready;
     if(canvasAssets)nodes.push(canvasAssets);
     pending=Promise.all(nodes).then(()=>true,()=>false);
   }
   return pending;
 }
 function complete(){
   if(!playing)return;
   playing=false;
   resetActions?.();
   showReplay();
 }
 function start(){
   if(played)return false;
   played=true;
   playing=true;
   hideReplay();
   try{
     const ticket=++serial;
     const deadline=new Promise(resolve=>setTimeout(()=>resolve(false),1800));
     Promise.race([warm(),deadline]).then(ready=>{
       if(ticket!==serial||!playing)return;
       if(ready)scene.play({onDone:complete});
       else complete();
     }).catch(()=>{if(ticket===serial)complete();});
   }catch{
     complete();
   }
   return true;
 }
 function reset(){
   const wasPlaying=playing;++serial;
   playing=false;
   played=false;
   if(wasPlaying)scene?.skip();
   resetActions?.();
 }
 return {get playing(){return playing;},start,warm,reset,skip(){if(playing){scene?.skip();complete();}}};
}
