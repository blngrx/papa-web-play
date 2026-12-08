import {mountCinema, TIMING} from './cinema.js?v=stage-05';
const DYNAMIC=['dad-walk0','dad-walk1','dad-walk2','dad-walk3','dad-sit-prep'];
function reassign(img){
 const url=img.getAttribute('src');
 if(!url)return;
 img.removeAttribute('src');
 img.setAttribute('src',url); // same exact URL as cinema, including shared browser image cache
}
function boundedDecode(img,signal,timeoutMs,retry){
 if(signal?.aborted)return Promise.resolve(false);
 if(retry&&img.complete&&!img.naturalWidth)reassign(img);
 return new Promise(resolve=>{
  let settled=false, timer=0, fallbackCheck=0;
  let before='';
  function done(value){if(settled)return;settled=true;clearTimeout(timer);clearTimeout(fallbackCheck);signal?.removeEventListener('abort',cancel);img.removeEventListener('load',read);img.removeEventListener('error',error);resolve(value);}
  function cancel(){done(false);}
  function error(){
   const now=img.getAttribute('src');
   if(now!==before||!img.complete){if(fallbackCheck)clearTimeout(fallbackCheck);fallbackCheck=setTimeout(read,0);}
   else done(false);
  }
  function read(){
   if(settled)return;
   before=img.getAttribute('src');
   if(typeof img.decode==='function'){
    Promise.resolve().then(()=>img.decode()).then(()=>{if(img.naturalWidth)done(true);else error();},()=>{
     // The mounted cinema can swap a failed primary for its authored fallback
     // during the error event, so allow that event to settle first.
     if(fallbackCheck)clearTimeout(fallbackCheck);fallbackCheck=setTimeout(error,0);
    });
   }else if(img.complete){if(img.naturalWidth)done(true);else error();}
  }
  timer=setTimeout(()=>done(false),timeoutMs);
  signal?.addEventListener('abort',cancel,{once:true});
  img.addEventListener('load',read);img.addEventListener('error',error);read();
 });
}

export function createCutscene(options={}){
 const mounted=mountCinema(document.getElementById('stage'),{captions:true});
 // Keep decoded dynamic cels referenced for the life of this opening. The URL
 // exactly matches cinema.js's versions rather than preloading a separate copy.
 const dynamic=DYNAMIC.map(name=>{const img=new Image();img.src='assets/'+name+'.webp?v=acting-pass';return img;});
 const packs=new Map();
 for(const img of [...mounted.section.querySelectorAll('img'),...dynamic]){
  const key=img.getAttribute('src');
  if(!packs.has(key))packs.set(key,[]);
  packs.get(key).push(img);
 }
 const decoded=new Set();
 async function prepare({onProgress,signal,timeoutMs=6500,retry=false}={}){
  const total=packs.size;
  const tick=()=>{if(!signal?.aborted)onProgress?.({ready:decoded.size,total});};
  tick();
  await Promise.all([...packs.entries()].map(async ([key,nodes])=>{
   if(decoded.has(key)||signal?.aborted)return;
   const results=await Promise.all(nodes.map(img=>boundedDecode(img,signal,timeoutMs,retry)));
   if(!signal?.aborted&&results.every(Boolean)){decoded.add(key);tick();}
  }));
  return{ready:!signal?.aborted&&decoded.size===total,loaded:decoded.size,total};
 }
 let playing=false,raf=0,nextCue=0,start=0;
 const cues=[[450,'clock'],[1040,'foot'],[1590,'foot'],[2140,'foot'],[2690,'foot'],[3240,'foot'],[5320,'set'],[6410,'chair'],[7610,'clock'],[9600,'clock'],[11390,'clock'],[13820,'clock'],[15640,'notice'],[17600,'clock'],[20410,'foot'],[20920,'foot'],[21430,'foot']];
 const section=mounted.section;
 section.dataset.gameIntro='true';section.hidden=true;section.setAttribute('role','dialog');section.setAttribute('aria-modal','true');
 const skipButton=section.querySelector('button');skipButton.textContent='Пропустить вступление';skipButton.title='Esc / Пробел';
 const keyboard=e=>{
   if(e.key==='Escape'||e.key===' '){e.preventDefault();e.stopImmediatePropagation();mounted.skip();}
 };
 function soundFrame(now){
   if(!playing)return;
   const t=Math.max(0,now-start);
   while(nextCue<cues.length&&cues[nextCue][0]<=t){
    const [ft,key]=cues[nextCue++];if(t-ft<130)options.onCue?.(key);
   }
   raf=requestAnimationFrame(soundFrame);
 }
 return {
  prepare,section,
  play({onDone}={}){
   if(playing)return;
   playing=true;nextCue=0;start=performance.now();section.hidden=false;
   skipButton.focus({preventScroll:true});document.addEventListener('keydown',keyboard,true);
   mounted.play({onDone:info=>{
     playing=false;cancelAnimationFrame(raf);section.hidden=true;
     document.removeEventListener('keydown',keyboard,true);
     onDone?.(info);
   }});
   raf=requestAnimationFrame(soundFrame);
  },
  skip(){mounted.skip();},
  duration:TIMING.end
 };
}
