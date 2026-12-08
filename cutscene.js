import {mountCinema, TIMING} from './cinema.js?v=acting-pass';
export function createCutscene(options={}){
 const mounted=mountCinema(document.getElementById('stage'),{captions:true});
 let playing=false,raf=0,nextCue=0,start=0;
 const cues=[[300,'clock'],[630,'foot'],[1120,'foot'],[1460,'clock'],[1630,'foot'],[2120,'foot'],[2770,'set'],[3320,'chair'],[4490,'clock'],[5480,'clock'],[6480,'clock'],[7440,'clock'],[8260,'notice']];
 const section=mounted.section;
 section.dataset.gameIntro='true';section.hidden=true;section.setAttribute('role','dialog');section.setAttribute('aria-modal','true');
 const skipButton=section.querySelector('button');skipButton.textContent='Пропустить вступление';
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
