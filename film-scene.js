/** Fixed edit for each cinematic, with the original scene as a no-video fallback. */
export function mountFilm(host,{kind,label,skipLabel,ad,poster,filename,muted,legacy,direction}){
 const section=document.createElement('section');
 section.hidden=true;section.className='film-scene';section.dataset.film=kind;
 section.setAttribute('role','dialog');section.setAttribute('aria-modal','true');
 section.setAttribute('aria-label',label);
 if(ad)section.setAttribute('aria-description',ad);
 const video=document.createElement('video');video.playsInline=true;video.preload='metadata';
 video.setAttribute('aria-hidden','true');video.poster=poster;video.src=filename;
 const status=document.createElement('div');status.className='film-loading';status.setAttribute('aria-hidden','true');status.textContent='Загрузка…';
 const skipButton=document.createElement('button');skipButton.type='button';skipButton.className='film-skip';skipButton.textContent=skipLabel;
 section.append(video,status,skipButton);host.append(section);
 let sequence=0,live=false,completion,fallback=null,timer;
 function disarm(){clearTimeout(timer);document.removeEventListener('keydown',keys,true);delete host.dataset.filmPlaying;}
 function complete(token,details={}){
  if(!live||token!==sequence)return;
  live=false;disarm();video.pause();section.hidden=true;fallback=null;
  const fn=completion;completion=null;fn?.({direction,skipped:false,...details});
 }
 function useFallback(token){
  if(token!==sequence||!live||fallback)return;
  clearTimeout(timer);video.pause();status.hidden=false;
  try{
   fallback=legacy?.();
   if(fallback){
    const assets=typeof fallback.ready==='function'?fallback.ready():fallback.ready;
    const timeout=new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('Scene unavailable')),2700);});
    Promise.race([Promise.resolve(assets),timeout]).then(()=>{
     if(!live||token!==sequence)return;
     disarm();section.hidden=true;
     fallback.play({onDone:info=>complete(token,info)});
    }).catch(()=>complete(token,{skipped:true}));
    return;
   }
  }catch{}
  complete(token,{skipped:true});
 }
 function keys(e){if(e.code==='Escape'||e.code==='Space'){e.preventDefault();e.stopImmediatePropagation();skip();}}
 function skip(){
  if(!live)return;
  if(fallback){try{fallback.skip();}finally{complete(sequence,{skipped:true});}return;}
  complete(sequence,{skipped:true,elapsed:video.currentTime*1000});
 }
 function checkPlayback(token){
  if(token!==sequence||!live||fallback)return;
  const at=video.currentTime;
  clearTimeout(timer);
  timer=setTimeout(()=>{if(token!==sequence||!live||fallback)return;if(video.ended)complete(token);else if(video.currentTime-at<.025&&!document.hidden)useFallback(token);else checkPlayback(token);},5200);
 }
 function play({onDone}={}){
  if(live)return;
  live=true;completion=onDone;const token=++sequence;
  section.hidden=false;host.dataset.filmPlaying=kind;status.hidden=false;
  video.muted=Boolean(muted?.());
  try{video.currentTime=0;}catch{}
  document.addEventListener('keydown',keys,true);skipButton.focus({preventScroll:true});
  checkPlayback(token);
  video.play().catch(error=>{
   if(token!==sequence||!live||fallback)return;
   if(error.name==='NotAllowedError'&&!video.muted){video.muted=true;video.play().catch(()=>useFallback(token));}
   else useFallback(token);
  });
 }
 video.addEventListener('playing',()=>{status.hidden=true;});
 video.addEventListener('ended',()=>{if(!fallback)complete(sequence,{elapsed:video.duration*1000});});
 video.addEventListener('error',()=>{if(live)useFallback(sequence);});
 skipButton.onclick=skip;
 return {section,play,skip,setMuted(value){video.muted=Boolean(value);}};
}
