const src=n=>new URL('assets/'+n+'.webp',import.meta.url).href;
export const TEA_TIMING={sip:1600,question:4940,answer:7950,reunion:12350,end:13900};
const approved=['tea-wide','tea-dad','tea-son-plate','tea-son-0','tea-son-1','tea-son-2','tea-son-3','tea-son-4','tea-son-5'];
const SPEECH={dad:'И зачем ты взял мою кружку?',son:'Хотел, чтобы ты приехал. Ну как чай?'};
const ease=p=>p*p*(3-2*p),frac=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)));
export function mountTeaOutro(host,{captions=true,onCue}={}){
 if(!host)throw new Error('Tea ending requires a host');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const scene=document.createElement('section');scene.className='tea-outro';scene.hidden=true;
 scene.setAttribute('role','dialog');scene.setAttribute('aria-modal','true');scene.setAttribute('aria-label','Чай после встречи');
 const image=(name,cls,wrapper)=>{const i=new Image();i.alt='';i.className=cls;i.src=src(name);wrapper.append(i);return i;};
 const room=(name,imgName)=>{const r=document.createElement('div');r.className='tea-room';r.dataset.teaShot=name;
 const plate=image(imgName,'tea-plate',r);scene.append(r);return {r,plate};};
 const rooms={wide:room('wide','tea-wide'),son:room('son','tea-son-plate'),dad:room('dad','tea-dad')};
 const acting=document.createElement('div');acting.className='tea-son-acting';rooms.son.r.append(acting);
 const poses=Array.from({length:6},(_,i)=>image('tea-son-'+i,'tea-son-cel',acting));
 const table=image('tea-son-plate','tea-table',rooms.son.r);
 const steam=document.createElement('div');steam.className='tea-steam';steam.setAttribute('aria-hidden','true');
 for(let i=0;i<3;i++)steam.append(document.createElement('i'));rooms.son.r.append(steam);
 const bubble=document.createElement('p');bubble.className='tea-bubble';bubble.hidden=true;bubble.setAttribute('aria-hidden','true');
 const visualText=document.createElement('span');bubble.append(visualText);scene.append(bubble);
 const status=document.createElement('p');status.className='tea-a11y';status.setAttribute('aria-live','polite');scene.append(status);
 const controls=document.createElement('div');controls.className='tea-controls';
 const skipButton=document.createElement('button');skipButton.type='button';skipButton.textContent='Пропустить финал';
 const replayButton=document.createElement('button');replayButton.type='button';replayButton.textContent='Повторить';
 controls.append(replayButton,skipButton);scene.append(controls);host.append(scene);
 let currentTime=0, frame=0,playing=false,done=null,activeRoom=null,activePose=-1,previousSpeaker=null,restoreFocus,captionOn=captions;
 function pose(i){
  if(i===activePose)return;activePose=i;
  poses.forEach((v,c)=>v.classList.toggle('on',c===i));
 }
 function shot(which){
  if(which===activeRoom)return;activeRoom=which;
  for(const [name,{r}] of Object.entries(rooms))r.classList.toggle('on',name===which);
 }
 function say(who,elapsed){
  if(who!==previousSpeaker){
   previousSpeaker=who;
   if(who){const line=SPEECH[who];status.textContent=(who==='dad'?'Папа: ':'Сын: ')+line;bubble.style.setProperty('--tea-ch',line.length+'ch');bubble.dataset.speaker=who;}else status.textContent='';
  }
  bubble.hidden=!who||!captionOn;
  if(!bubble.hidden){
   const line=SPEECH[who],n=reduced.matches?line.length:Math.min(line.length,Math.floor(elapsed/34)+1);
   visualText.textContent=line.slice(0,n);
  }
 }
 function seeking(t){
  currentTime=Math.max(0,Math.min(t,TEA_TIMING.end)); t=currentTime;
  const still=reduced.matches;
  let p=0, speaking=null, age=0;
  if(t<TEA_TIMING.sip){shot('wide');}
  else if(t<TEA_TIMING.question){
   shot('son');
   const z=t-TEA_TIMING.sip;
   p=still?(z<1800?2:5):z<360?0:z<720?1:z<1800?2:z<2150?3:5;
   pose(p);scene.dataset.pose=String(p);
   steam.hidden=p===2||still;
   steam.style.setProperty('--steam-shift',p===1?'14%':p===3?'9%':'0%');
  }else if(t<TEA_TIMING.answer){
   shot('dad');age=t-TEA_TIMING.question-490;if(age>=0)speaking='dad';
  }else if(t<TEA_TIMING.reunion){
   shot('son');const z=t-TEA_TIMING.answer;
   p=z<500?5:z<3250?(still?4:Math.floor((z-500)/220)%2?4:5):5;
   pose(p);scene.dataset.pose=String(p);
   if(z>=510){speaking='son';age=z-510;}
   steam.hidden=still;steam.style.setProperty('--steam-shift','0%');
  }else {shot('wide');}
  scene.dataset.beat=t<TEA_TIMING.sip?'settle':t<TEA_TIMING.question?'sip':t<TEA_TIMING.answer?'question':t<TEA_TIMING.reunion?'answer':'reunion';
  say(speaking,age);
  if(!still){
   const z=t<TEA_TIMING.sip?frac(t,0,TEA_TIMING.sip):t>=TEA_TIMING.reunion?frac(t,TEA_TIMING.reunion,TEA_TIMING.end):0;
   rooms.wide.plate.style.transform='scale('+(1+.037*ease(z))+')';
  }else rooms.wide.plate.style.transform='none';
 }
 const cues=[[1840,'mug-lift'],[2640,'sip'],[3910,'exhale'],[4960,'dad-breath'],[8460,'son-answer']];
 let last=0;
 function stop(skipped){
  if(!playing)return;
  playing=false;cancelAnimationFrame(frame);scene.hidden=true;
  const cb=done;done=null;document.removeEventListener('keydown',keys,true);
  if(restoreFocus?.isConnected)restoreFocus.focus({preventScroll:true});
  cb?.({skipped,elapsed:currentTime,ending:'tea'});
 }
 function skip(){stop(true);}
 function run(){
  cancelAnimationFrame(frame);
  seeking(0);last=0;let start=performance.now();
  function tick(now){
   if(!playing)return;
   const t=Math.max(0,now-start);
   seeking(t);
   for(const [when,key] of cues)if(last<when&&when<=t&&t-when<160)onCue?.(key);
   last=t;
   if(t>=TEA_TIMING.end){stop(false);return;}
   frame=requestAnimationFrame(tick);
  }
  frame=requestAnimationFrame(tick);
 }
 function play({onDone}={}){
  if(playing)return;
  restoreFocus=document.activeElement;done=typeof onDone==='function'?onDone:null;playing=true;scene.hidden=false;
  document.addEventListener('keydown',keys,true);skipButton.focus({preventScroll:true});run();
 }
 function replay(){if(playing)run();else play();}
 function keys(e){if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();skip();}else if(e.key==='Tab'){e.preventDefault();(document.activeElement===skipButton?replayButton:skipButton).focus();}}
 replayButton.onclick=replay;skipButton.onclick=skip;
 return {play,replay,skip,seek:seeking,setCaptions:v=>{captionOn=Boolean(v);seeking(currentTime);},section:scene};
}
