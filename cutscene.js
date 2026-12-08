const asset = name => new URL('./assets/'+name+'.webp?v=arcade-comic', import.meta.url).href;
const duration=10400;
const cues=[
 [300,'clock'],[630,'foot'],[1120,'foot'],[1460,'clock'],[1630,'foot'],[2120,'foot'],[2510,'clock'],[2620,'foot'],
 [3120,'chair'],[3940,'set'],[4490,'clock'],[5480,'clock'],[6480,'clock'],[7440,'clock'],[8650,'notice']
];
const phases=[
  {name:'entry',at:0,caption:''},
  {name:'reach',at:3540,caption:'Так… где кружка?'},
  {name:'empty',at:6660,caption:'Только след от кружки.'},
  {name:'reaction',at:8520,caption:'Пойду поищу.'}
];
export function createCutscene(options={}){
  const host=options.host??document.getElementById('stage');
  if(!host)throw new Error('Cutscene requires a stage.');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const root=document.createElement('section');
  root.className='papa-cutscene';root.hidden=true;
  root.dataset.walk=options.entryWalk?'overlay':'baked';
  root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');
  root.setAttribute('aria-label','Вступление: пропавшая кружка');
  const shots=Object.fromEntries(['entry','reach','empty','reaction'].map(name=>{
    const shot=document.createElement('div');shot.className='papa-shot';shot.dataset.shot=name;
    const plate=document.createElement('img');plate.alt='';plate.src=asset('cutscene-'+name);
    shot.append(plate);root.append(shot);return [name,{shot,plate}];
  }));
  const walker=document.createElement('div');walker.className='papa-walker';walker.setAttribute('aria-hidden','true');
  const hero=new Image();hero.alt='';const poses=Array.from({length:4},(_,i)=>{const a=new Image();a.src=asset('dad-run'+i);return a});
  const kettle=new Image();kettle.alt='';kettle.src=asset('cutscene-kettle');
  walker.append(hero,kettle);shots.entry.shot.append(walker);
  const steam=document.createElement('div');steam.className='papa-steam';steam.setAttribute('aria-hidden','true');
  for(let i=0;i<3;i++)steam.append(document.createElement('i'));
  shots.reach.shot.append(steam);
  const roomlight=document.createElement('i');roomlight.className='papa-roomlight';roomlight.setAttribute('aria-hidden','true');shots.entry.shot.append(roomlight);
  const letter=document.createElement('div');letter.className='papa-cutscene-letter';letter.setAttribute('aria-hidden','true');
  const captions=document.createElement('p');captions.className='papa-cutscene-caption';captions.setAttribute('aria-live','polite');
  const button=document.createElement('button');button.type='button';button.className='papa-cutscene-skip';button.textContent='Пропустить вступление';
  root.append(letter,captions,button);host.append(root);
  let live=false, frame=0, complete=null, prior=null, current=-1, started, previous,cueIdx=0;
  const smooth=x=>x*x*(3-2*x);
  function paint(now){
    if(!live)return;
    const elapsed=Math.max(0,now-started), idx=elapsed>=phases[3].at?3:elapsed>=phases[2].at?2:elapsed>=phases[1].at?1:0;
    while(cueIdx<cues.length&&cues[cueIdx][0]<=elapsed){const [at,key]=cues[cueIdx++];if(elapsed-at<140)options.onCue?.(key);}
    const spec=phases[idx], shot=shots[spec.name], progress=Math.max(0,Math.min(1,(elapsed-spec.at)/(idx===0?3540:idx===1?3120:idx===2?1860:1880)));
    if(idx!==current){
      if(current<0||phases[current].name!==spec.name){for(const v of Object.values(shots))v.shot.classList.toggle('is-current',v===shot);}
      captions.textContent=spec.caption;root.dataset.beat=String(idx);current=idx;
    }
    const p=smooth(progress);
    if(!reduce.matches){
      const pan=idx===0?[4-7*p,1.3*p,1.14+p*.055]:idx===1?[-2.1*p,-.4*p,1.025+p*.13]:idx===2?[1.1*(1-p),-1.6*p,1.005+p*.04]:[1.1*p,-2.2*p,1.025+.115*p];
      shot.plate.style.transform='translate('+pan[0]+'%,'+pan[1]+'%) scale('+pan[2]+')';
      if(idx===0&&options.entryWalk){
        const travel=Math.min(1,progress/.88), pos=1+travel*28;
        walker.style.setProperty('--along',pos+'%');
        walker.style.setProperty('--bounce',(-Math.abs(Math.sin(elapsed*.016))*1.6)+'cqh');
        const pose=travel>=1?1:Math.floor(elapsed/122)%4;
        if(pose!==previous){if(poses[pose].naturalWidth)hero.src=poses[pose].src;previous=pose;}
      }
    }else{
      shot.plate.style.transform='none';walker.style.setProperty('--along','26%');walker.style.setProperty('--bounce','0px');
      if(poses[0].naturalWidth)hero.src=poses[0].src;
    }
    if(elapsed>=duration){finish();return;}
    frame=requestAnimationFrame(paint);
  }
  function finish(){
    if(!live)return;
    live=false;cancelAnimationFrame(frame);root.hidden=true;
    const done=complete;complete=null;
    document.removeEventListener('keydown',keys,true);
    if(prior?.isConnected)prior.focus({preventScroll:true});
    done?.();
  }
  function keys(e){
    if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();finish();}
    else if(e.key==='Tab'){e.preventDefault();button.focus();}
  }
  button.addEventListener('click',finish);
  return {
    play({onDone}={}){
      if(live)return;
      live=true;current=-1;previous=-1;cueIdx=0;complete=typeof onDone==='function'?onDone:null;prior=document.activeElement;
      root.hidden=false;document.addEventListener('keydown',keys,true);button.focus({preventScroll:true});
      started=performance.now();paint(started);
    }, skip:finish
  };
}
