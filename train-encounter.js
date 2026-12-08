const asset=n=>new URL('assets/'+n+'.webp?v=stage-05-scenes-1',import.meta.url).href;
const source=(n)=>asset('train-'+n);
const steps=['train-dad-0','train-dad-1','train-dad-2','train-dad-3'];
const labels={dad:'Так это мой подстаканник! Ты его забрал?',son:'Сначала допью. Потом покажу, чему научился в зале.'};
export const TRAIN_TIMING={son:2800,glass:5600,recognise:7400,reply:10300,end:15900};
const fraction=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)));
const ease=x=>x*x*(3-2*x);
const cues=[[340,'step'],[720,'step'],[1100,'step'],[1480,'step'],[1980,'step'],[4050,'sip'],[6350,'cup'],[7810,'recognise']];
export function mountTrainEncounter(host,{onCue,captions=true}={}){
 if(!host)throw new Error('Train encounter needs a display stage');
 const root=document.createElement('section');root.className='train-encounter';root.hidden=true;
 root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','Перед поединком: чай в подстаканнике');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const image=(wrap,p,cls)=>{let i=new Image();i.alt='';i.className=cls;i.src=p;wrap.append(i);return i;};
 const room=(key)=>{const r=document.createElement('div');r.className='train-room';r.dataset.trainRoom=key;root.append(r);image(r,source(key),'train-plate');return r;};
 const wide=room('wide'), close=room('close'), glass=room('glass'), dad=room('dad');
 const build=(r,cls)=>Array.from({length:3},(_,i)=>image(r,source('son-'+i),'train-cel '+cls));
 const wideSon=build(wide,'train-wide-son'), closeSon=build(close,'train-close-son');
 const walkAssets=steps.map(k=>{const a=new Image();a.src=asset(k);return a;});
 const walker=image(wide,asset('train-dad-stand'),'train-walker');
 image(wide,source('wide'),'train-front-wide');
 image(close,source('close'),'train-front-close');
 image(dad,source('dad-portrait'),'train-dad-close');
 const bubble=document.createElement('p');bubble.className='train-bubble';bubble.hidden=true;bubble.setAttribute('aria-hidden','true');
 const status=document.createElement('p');status.className='train-sr';status.setAttribute('aria-live','polite');
 const skipButton=document.createElement('button');skipButton.type='button';skipButton.className='train-skip';skipButton.textContent='К поединку';
 root.append(bubble,status,skipButton);host.append(root);
 let lastShot=null,lastPose=-1,lastSpeaker=null,playing=false,prior=null,frame=0,finishedCb=null,t=0;
 function setPose(p){
  if(p===lastPose)return;
  lastPose=p;root.dataset.pose=String(p);
  for(const list of [wideSon,closeSon])list.forEach((v,i)=>v.classList.toggle('on',i===p));
 }
 function seek(ms){
  t=Math.max(0,Math.min(ms,TRAIN_TIMING.end));const less=reduced.matches;
  const shot=t>=TRAIN_TIMING.reply?'close':t>=TRAIN_TIMING.recognise?'dad':t>=TRAIN_TIMING.glass?'glass':t>=TRAIN_TIMING.son?'close':'wide';
  if(shot!==lastShot){[wide,close,glass,dad].forEach(r=>r.classList.toggle('on',r.dataset.trainRoom===shot));lastShot=shot;root.dataset.shot=shot;}
  const pose=shot==='wide'?(less?0:t<1710?0:1):shot==='close'&&t<TRAIN_TIMING.glass?(less?1:t<4750?1:2):2;
  setPose(pose);
  if(shot==='wide'){
    const q=less?1:fraction(t,300,2210);
    walker.style.left=(0+q*42)+'%';
    const name=less||q===0||q===1?'train-dad-stand':steps[Math.floor((t-300)/178)%4];
    if(walker.dataset.asset!==name){walker.src=asset(name);walker.dataset.asset=name;}
  }
  const who=shot==='dad'&&t>=TRAIN_TIMING.recognise+360?'dad':shot==='close'&&t>=TRAIN_TIMING.reply+360?'son':null;
  if(who!==lastSpeaker){lastSpeaker=who;status.textContent=who?(who==='dad'?'Папа: ':'Сын: ')+labels[who]:'';}
  bubble.hidden=!(who&&captions);
  if(who&&captions){
    const text=labels[who], lead=(who==='dad'?TRAIN_TIMING.recognise:TRAIN_TIMING.reply)+360;
    bubble.dataset.speaker=who;bubble.textContent=less?text:text.slice(0,Math.floor((t-lead)/35)+1);
  }
  const blackout=less?0:ease(fraction(t,15320,15900));
  root.style.setProperty('--train-blackout',String(blackout));
 }
 function finish(skipped=true){
  if(!playing)return;playing=false;cancelAnimationFrame(frame);root.hidden=true;
  document.removeEventListener('keydown',keys,true);
  const fn=finishedCb;finishedCb=null;if(prior?.isConnected)prior.focus({preventScroll:true});
  fn?.({skipped,elapsed:t,encounter:'train-glass',direction:'right'});
 }
 const skip=()=>finish(true);
 function keys(e){if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();skip();}else if(e.key==='Tab'){e.preventDefault();skipButton.focus();}}
 skipButton.addEventListener('click',skip);
 function play({onDone}={}){
  if(playing)return;prior=document.activeElement;finishedCb=typeof onDone==='function'?onDone:null;playing=true;root.hidden=false;
  document.addEventListener('keydown',keys,true);skipButton.focus({preventScroll:true});seek(0);
  let previous=0,start=performance.now();
  function tick(now){if(!playing)return;seek(now-start);for(const [time,key] of cues)if(previous<time&&time<=t&&t-time<140)onCue?.(key);previous=t;if(t>=TRAIN_TIMING.end)finish(false);else frame=requestAnimationFrame(tick);}
  frame=requestAnimationFrame(tick);
 }
 return {ready:()=>Promise.all(walkAssets.map(im=>im.decode())),play,skip,seek,section:root,setCaptions:v=>{captions=Boolean(v);seek(t);}};
}
