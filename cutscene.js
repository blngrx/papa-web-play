import {mountCinema, TIMING} from './cinema.js?v=opening-calm-01';
export function createCutscene(options={}){
 const mounted=mountCinema(document.getElementById('stage'),{captions:true});
 let playing=false,raf=0,nextCue=0,start=0;
 const cues=[[450,'clock'],[1040,'foot'],[1590,'foot'],[2140,'foot'],[2690,'foot'],[3240,'foot'],[5320,'set'],[6550,'chair'],[7610,'clock'],[9600,'clock'],[11390,'clock'],[13820,'clock'],[15640,'notice'],[17600,'clock'],[20410,'foot'],[20920,'foot'],[21430,'foot']];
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
