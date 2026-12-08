/** Isolated cinematic. The boot stage can use play({onDone}), skip(), and seek(ms). */
const LEGACY='assets/';
const LOCAL='assets/';
const WALK=[0,1,2,3].map(i=>LOCAL+'dad-walk'+i+'.webp');
const HAND=[0,1,2,3,4,5].map(i=>LOCAL+'study-hand'+i+'.webp');
const stand=LOCAL+'dad-stand.webp', sit=LOCAL+'dad-sit-prep.webp';
const DTS=[0,1650,2070,2620,3150,3680];
const POSES=[0,1,2,3,4,5];
export const TIMING={place:4150,settle:5790,seat:7150,insert:11100,reaction:15200,exit:19800,end:22200};
const css=(n,val)=>n+'('+val+')';
const smooth=x=>x*x*(3-2*x);
const norm=(value,start,end)=>Math.max(0,Math.min(1,(value-start)/(end-start)));
export function mountCinema(host,{captions=false,files={}}={}){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const scene=document.createElement('section');scene.className='cinema';scene.setAttribute('aria-label','Папа и пропавшая кружка');
 const stage=document.createElement('div');stage.className='cinema-stage';scene.append(stage);
 const img=(section,src,cls)=>{let i=new Image();i.alt='';i.src=src+'?v=acting-pass';i.className=cls;section.append(i);return i;};
 const room=(id)=>{let el=document.createElement('div');el.className='cina-room';el.dataset.room=id;stage.append(el);return el};
 const entry=room('entry'), place=room('place'), seated=room('seat'), insert=room('insert'), reaction=room('reaction'), exit=room('exit'), settle=room('settle');
 const walk=files.walk||WALK, hand=files.hand||HAND;
 for(const source of [...walk,stand,sit]){const preload=new Image();preload.src=source+'?v=acting-pass';}
 const hallSrc=files.entry||LOCAL+'study-entry-plate.webp';
 const sourceWithFallback=(scene,primary,fallback,cls)=>{
   const node=img(scene,primary,cls);
   node.addEventListener('error',()=>node.src=fallback+'?v=acting-pass',{once:true});return node;
 };
 sourceWithFallback(entry,hallSrc,LEGACY+'cutscene-entry.webp','cina-arrival');
 sourceWithFallback(exit,hallSrc,LEGACY+'cutscene-entry.webp','cina-arrival');
 const walking=img(entry,stand,'cina-walker');
 const leaving=img(exit,stand,'cina-leaver');
 const settlePlate=sourceWithFallback(settle,hallSrc,LEGACY+'cutscene-entry.webp','cina-arrival');
 const sitting=img(settle,stand,'cina-sitting');
 sourceWithFallback(settle,hallSrc,LEGACY+'cutscene-entry.webp','cina-chair-foreground');
 sourceWithFallback(settle,files.kettle||LOCAL+'study-kettle.webp',LEGACY+'cutscene-kettle.webp','cina-kettle cina-kettle-rest');
 sourceWithFallback(exit,hallSrc,LEGACY+'cutscene-entry.webp','cina-exit-door');
 // No detached prop on the wide walk. Reveal the connected hand and kettle in the contact insert.
 img(place,files.placePlate||LOCAL+'study-place-plate.webp','cina-detail');
 const placing=img(place,files.placeActor||LOCAL+'study-place-actor.webp','cina-place-grip');
 sourceWithFallback(exit,files.kettle||LOCAL+'study-kettle.webp',LEGACY+'cutscene-kettle.webp','cina-kettle cina-kettle-rest');
 // Keep the laid-down kettle in the wide exit shot.
 const plate=files.seat||'assets/study-seat-plate.webp';
 img(seated,plate,'cina-plate');
 const clock=document.createElement('div');clock.className='cina-clock';clock.setAttribute('aria-hidden','true');
 clock.innerHTML='<i class="cina-clock-erase"></i><svg viewBox="0 0 42 100" class="cina-pendulum"><path d="M16 3H26V71H16Z" fill="#17202b"/><path d="M19 3H23V69H19Z" fill="#be8957"/><circle cx="21" cy="78" r="17" fill="#151922"/><circle cx="21" cy="76" r="12.5" fill="#bd7f43"/><circle cx="23" cy="73" r="10" fill="#f0bd6a"/></svg>';
 seated.append(clock);
 const actor=document.createElement('div');actor.className='cina-seated';seated.append(actor);
 const cels=Array.from({length:6},(_,i)=>img(actor,'assets/dad-reach-'+i+'.webp','cina-cel'));
 img(seated,plate,'cina-arm');
 const detail=sourceWithFallback(insert,files.insert||LOCAL+'study-insert-plate.webp',LEGACY+'cutscene-empty.webp','cina-detail');
 const mount=document.createElement('div');mount.className='cina-hand-mount';insert.append(mount);
 const handCels=hand.map(path=>img(mount,path,'cina-hand'));
 detail.addEventListener('error',()=>mount.hidden=true,{once:true});
 const decide=img(reaction,files.reaction||LEGACY+'cutscene-reaction.webp','cina-detail');
 const cue=document.createElement('p');cue.className='cina-caption';cue.setAttribute('aria-hidden','true');stage.append(cue);
 const spoken=document.createElement('span');spoken.className='cina-spoken';spoken.setAttribute('role','status');spoken.setAttribute('aria-live','polite');stage.append(spoken);
 const skip=document.createElement('button');skip.className='cina-skip';skip.textContent='Пропустить';skip.type='button';stage.append(skip);
 host.append(scene);
 let isPlaying=false,elapsed=0,token=0,onDone=null,previous=-1,previousPose=-1,usingCaption=captions;
 function applyCel(pose){
   if(pose===previousPose)return;
   previousPose=pose;cels.forEach((c,i)=>c.classList.toggle('on',i===pose));
 }
 const anchor=[[0,0],[.6,0],[1,.1],[1.8,.4],[.9,-.35],[-.05,-.2]]; // hip fixed; shoulder leads by <2% of cel width
 function seek(time){
   elapsed=Math.max(0,Math.min(time,TIMING.end));
   const t=elapsed, st=t>=TIMING.exit?4:t>=TIMING.reaction?3:t>=TIMING.insert?2:t>=TIMING.seat?1:t>=TIMING.settle?6:t>=TIMING.place?5:0;
   if(st!==previous){
     [entry,seated,insert,reaction,exit,place,settle].forEach((room,i)=>room.classList.toggle('on',i===st));
     previous=st;scene.dataset.beat=['entry','seat','clue','decision','exit','place','sit'][st];
   }
   const hold=reduced.matches;
   if(st===0){
     const approach=hold?1:norm(t,900,3520), x=-17+approach*73;
     const walkingNow=t>=900&&t<3520;
     const k=walkingNow?Math.floor((t-900)/195)%walk.length:0;
     const path=hold?stand:walkingNow?walk[k]:stand;
     if(walking.dataset.src!==path){walking.src=path+'?v=acting-pass';walking.dataset.src=path;}
     walking.style.left=x+'%';
     walking.style.height='67%';
     walking.style.transform='none';
   }else if(st===5){
     const dt=t-TIMING.place;
     const descend=hold?1:smooth(norm(dt,260,1160));
     // The prop and gripping hand share a single cel, so no wrist slip.
     const y=descend*8;
     placing.style.transform='translateY('+y+'%)';
   }else if(st===6){
     // Feet stay at the chair; the pelvis folds towards the cushion before match-cutting.
     const down=hold?1:smooth(norm(t,TIMING.settle+120,TIMING.seat-230));
     const crouch=down>.24;
     const pose=crouch?sit:stand;
     if(sitting.dataset.src!==pose){sitting.src=pose+'?v=acting-pass';sitting.dataset.src=pose;}
     sitting.style.left=(58.8+down*1.35)+'%';
     sitting.style.height=(hold?52:62-down*9)+'%';
   }else if(st===1){
     clock.firstElementChild.nextElementSibling.style.transform='rotate('+(hold?0:Math.sin(t/1000*Math.PI*2/1.94)*11)+'deg)';

     const z=t-TIMING.seat, step=Math.max(0,DTS.findLastIndex(d=>z>=d));
     const p=hold?(z>1650?4:0):POSES[step];applyCel(p);
     scene.dataset.pose=String(p);
     const [dx,dy]=hold?[0,0]:anchor[p];
     actor.style.transform='translate('+dx+'%,'+dy+'%)';
     // Camera holds identically through anticipation, actual reach and initial recognition.
     seated.style.transform='none';
   }else if(st===2){
     const z=t-TIMING.insert;
     detail.style.transform='none'; // no parallax of contact points
     const h=hold?5:z<420?0:z<620?1:z<830?2:z<1620?3:z<2020?4:5;
     const align=[[25,34,65],[27,33,66],[28,29,69],[25,32,69],[24,27,66],[17,32,61]][h];
     const retract=hold?0:smooth(norm(z,2200,2670))*74;
     mount.style.left=(align[0]-retract-28)+'%';
     mount.style.top=align[1]+'%';mount.style.width=align[2]+'%';
     handCels.forEach((im,k)=>im.classList.toggle('on',h===k&&z<2670&&!hold));
   }else if(st===3){
     decide.style.transform='none';
   }else{
     const z=t-TIMING.exit, travel=hold?.65:norm(z,530,2150);
     leaving.style.left=(53-travel*76)+'%';leaving.style.transform='scaleX(-1)';
     const w=Math.max(0,Math.floor((z-530)/170))%walk.length;
     const path=!hold&&z>=530?walk[w]:stand;
     if(leaving.dataset.src!==path){leaving.src=path+'?v=acting-pass';leaving.dataset.src=path;}
     stage.style.setProperty('--exit-shade',hold?'0':String(.9*smooth(norm(z,1810,2400))));
   }
   if(st!==4)stage.style.setProperty('--exit-shade','0');
   // Tea, recognition, decision: silent action gets the priority in every shot.
   const line=st===3&&t>=TIMING.reaction+570
      ?[t<TIMING.reaction+2850?'Где моя кружка?':'Придётся искать.',t-TIMING.reaction-(t<TIMING.reaction+2850?570:2850)]
      :['',0];
   const text=usingCaption?(hold?line[0]:line[0].slice(0,Math.floor(line[1]/42)+1)):'';
   cue.dataset.side='face';
   if(cue.textContent!==text)cue.textContent=text;
   const announcement=usingCaption?line[0]:'';
   if(spoken.textContent!==announcement)spoken.textContent=announcement;
 }
 function finish(){
    if(!isPlaying)return;
    isPlaying=false;cancelAnimationFrame(token);const f=onDone;onDone=null;f?.({direction:'left',skipped:elapsed<TIMING.end,elapsed});
 }
 function play({onDone:done}={}){
    cancelAnimationFrame(token);isPlaying=true;onDone=done;let start=performance.now();seek(0);
    const step=now=>{seek(now-start);if(elapsed>=TIMING.end)finish();else token=requestAnimationFrame(step)};
    token=requestAnimationFrame(step);
 }
 skip.addEventListener('click',()=>finish());
 scene.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();finish();}});
 seek(0);
 return {play,seek,skip:finish,setCaptions:(v)=>{usingCaption=v;seek(elapsed)},section:scene};
}
