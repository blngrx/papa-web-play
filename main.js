import {mountCampaignTitle} from './title-campaign.js?v=campaign-01';
import {createStreetDepth} from './street-depth.js?v=campaign-01';
import {createArcadeBoot,residentImageJob,fieldCritical} from './boot.js?v=arcade-boot-02';
import {warmRobePalette} from './robe-palette.js?v=son-boss-01';
import {mountMarketEncounter} from './market-encounter.js?v=market-01';
import {supermarket,grocery,marketThreat} from './market-view.js?v=market-01';
import {mountTrainEncounter} from './train-encounter.js?v=arcade-boot-02';
import {mountTrainEpilogue} from './train-epilogue.js?v=campaign-01';
import {createTeaFlow} from './tea-flow.js?v=arcade-boot-02';
import {createStreetAudio} from './street-audio.js?v=arcade-boot-02';
import {createGame,CHINATOWN,SNOWY_DOCK,DOCK_STOMP_RADIUS,TEA_GARDEN,GARDEN_STEAM,GARDEN_SWEEP} from './gameplay.js?v=market-01';
import {createInput} from './input.js?v=boot-click-01';
import {createCutscene} from './cutscene.js?v=intro-ready-01';
import {createIntroLoader} from './intro-loader.js?v=son-boss-01';
const get=id=>document.getElementById(id);
const c=get('screen'),ctx=c.getContext('2d',{alpha:false}),W=1280,H=720,G=625;
const intro=createCutscene({entryWalk:true,onCue:cutsceneSound});
const introLoader=createIntroLoader(document.getElementById('stage'),intro);
const checkpointKey='tea-trial.chapter.v1';
function savedChapter(){
 try{const x=localStorage.getItem(checkpointKey);return /^[1-3]$/.test(x||'')?Number(x):0;}catch{return 0;}
}
function saveChapter(index){
 try{
  if(index===0)localStorage.removeItem(checkpointKey);
  else if(Number.isInteger(index)&&index>savedChapter()&&index<=3)localStorage.setItem(checkpointKey,String(index));
 }catch{}
}
const launchQuery=new URL(location.href);
const requestedChapter=launchQuery.searchParams.get('chapter')==='2'?1:0;
const startChapter=requestedChapter||savedChapter();
function consumeChapterLink(){
 if(!requestedChapter)return;
 try{const url=new URL(location.href);url.searchParams.delete('chapter');history.replaceState(null,'',url);}catch{}
}
const D=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const streetDepth=createStreetDepth('assets/',()=>frames['chinatown-railway']);
const heartsMask='M2 0H6V1H8V0H12V1H13V2H14V6H13V7H12V8H11V9H10V10H9V11H8V12H6V11H5V10H4V9H3V8H2V7H1V6H0V2H1V1H2Z';
function makeHeart(full){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 14 13');
 svg.setAttribute('aria-hidden','true');svg.classList.add('heart');if(!full)svg.classList.add('empty');
 for(const [name,d] of [['edge',heartsMask],['mid','M2 1H5V2H6V3H8V2H9V1H12V2H13V6H12V7H11V8H10V9H9V10H8V11H6V10H5V9H4V8H3V7H2V6H1V2H2Z'],['top','M2 1H5V2H6V3H8V2H9V1H12V2H13V5H12V6H11V7H10V8H8V9H6V8H4V7H3V6H2V5H1V2H2Z'],['shine','M3 2H5V3H3V5H2V3H3Z M10 2H12V3H10Z']]){
  const el=document.createElementNS(ns,'path');el.setAttribute('d',d);el.classList.add('heart-'+name);svg.append(el);
 }
 return svg;
}
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const clockArt=new Set(['market-produce','market-staples','market-tea','market-checkout','market-foe-oil','market-foe-cheese','market-foe-coffee','market-sister-idle','market-sister-wind','market-sister-action','market-sister-recover']);
const dockArt=new Set(['dock','toolbox',...['idle','rush-wind','rush-drive','stomp-land','stomp-recover','win'].map(p=>'brother-registered-'+p)]);
const gardenArt=new Set(['garden','teapot','mum-win','mum-garden-idle',...['sweep','steam'].flatMap(a=>['wind','hit','recover'].map(p=>'mum-'+a+'-'+p))]);
const image=(f)=>{const a=new Image();if(/^(gi-|son-stage-)/.test(f))a.fetchPriority='high';a.dataset.source='assets/'+f+'?v='+(f.startsWith('market-')?'market-01':(f.startsWith('sister-c2-')||f.startsWith('clock-c2-'))?'clock-corridor-01':f.startsWith('brother-registered-')?'snowy-dock-01':f.startsWith('mum-')?'tea-veranda-01':f.startsWith('son-stage-')?'campaign-01':'stage-05');if(fieldCritical(f.slice(0,-5))||clockArt.has(f.slice(0,-5))||dockArt.has(f.slice(0,-5))||gardenArt.has(f.slice(0,-5)))a.src=a.dataset.source;return a;};
const frames=Object.fromEntries([...clockArt,'chinatown-panorama','chinatown-railway','train-glass-icon','street-home','street-clock','street-port','street-tea','street-stone','porch-v3','bench-v3','bridge-v3','terrace-v3','workshop','clocks','clock-c2-arena','garden','dock','dad-idle','dad-run','dad-jump','dad-punch','dad-power','dad-wave','dad-run0','dad-run1','dad-run2','dad-run3','dad-wind','dad-drink','dad-low-wind','dad-low-hit','dad-low-return','power-low-wind','power-low-hit','power-low-return','dad-high-wind','dad-high-hit','dad-high-return','power-high-wind','power-high-hit','power-high-return','son-idle','son-guard','son-win','son-idle-v4','son-guard-v4','son-win-v4','son-dash','son-vault','son-reel','son-idle-v5','son-guard-v5','son-win-v5','son-dash-v5','son-vault-v5','son-reel-v5','son-kf-guard','son-kf-kick','son-kf-palm','son-train-idle','son-train-guard','son-train-win','sister-idle','sister-win','sister-c2-dash-wind','sister-c2-dash','sister-c2-vault','sister-c2-recover','brother-idle','brother-win',...[...dockArt].filter(name=>name.startsWith('brother-registered-')),'mum-idle','mum-win',...[...gardenArt].filter(name=>/^mum-(?!win$)/.test(name)),'robot','flyer','toolbox','teapot','table','mug','sparrer-idle','sparrer-guard','sparrer-strike','sparrer-recover','sparrer-reel','sparrer-down','son-stage-idle','son-stage-guard','son-stage-leap','son-stage-kick','son-stage-recover','son-stage-surrender','son-stage-sweep','gi-dad-drink','gi-dad-high-hit','gi-dad-high-return','gi-dad-high-wind','gi-dad-idle','gi-dad-jump','gi-dad-low-hit','gi-dad-low-return','gi-dad-low-wind','gi-dad-power','gi-dad-punch','gi-dad-run','gi-dad-run0','gi-dad-run1','gi-dad-run2','gi-dad-run3','gi-dad-stand','gi-dad-walk0','gi-dad-walk1','gi-dad-walk2','gi-dad-walk3','gi-dad-wave','gi-dad-wind','gi-power-high-hit','gi-power-high-return','gi-power-high-wind','gi-power-low-hit','gi-power-low-return','gi-power-low-wind',...['b','c'].flatMap(variant=>['idle','guard','strike','recover','reel','down'].map(pose=>'sparrer-'+variant+'-'+pose))].map(n=>[n,image(n+'.webp')]));
function ready(im){if(im&&!im.src&&im.dataset.source)im.src=im.dataset.source;return im?.complete&&im.naturalWidth;}
function rect(x,y,w,h,fill){ctx.fillStyle=fill;ctx.fillRect(x,y,w,h);}
function poly(a,fill){ctx.beginPath();ctx.moveTo(a[0][0],a[0][1]);for(const pt of a.slice(1))ctx.lineTo(...pt);ctx.closePath();ctx.fillStyle=fill;ctx.fill();}
function line(a,stroke,w=1){ctx.beginPath();ctx.moveTo(a[0][0],a[0][1]);for(const pt of a.slice(1))ctx.lineTo(...pt);ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke();}
function oval(x,y,rx,ry,col){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,7);ctx.fillStyle=col;ctx.fill();}
let bossWarning=null,bossVoiceIndex=0;
let active=false,starting=false,loadingChapter=false,muted=false,flash=0,kick=0,entrance=0,now=0,last=0,acc=0,ac,timer,phase='';
const audioManifest=Object.fromEntries(
 Object.entries({'boss-stance':.86,'boss-launch':.94,'boss-kick-1':.88,'boss-kick-2':.92,'boss-kick-3':.94,'boss-landing':.84,'boss-kiai-1-short':.69,'boss-kiai-2':.70,'boss-flip-swish':.59,'boss-sweep-breath':.66,'title-cat-meow':.85,'title-dad-roar':.70,'title-cat-run':.64,kettle:.76,mug:.72,'foot-a':.54,'foot-b':.54,chair:.61,punch:.66,hit:.72,hurt:.68,'heavy-hit':.75,pickup:.69,notice:.53,'two-cups':.81,market:.51})
 .map(([name,gain])=>[name,{url:'assets/audio/'+name+'.mp3?v=son-boss-01',gain}])
);
const recordings=createStreetAudio(audioManifest,()=>ac);
const sceneAudio=key=>{
 if(key==='clock'){cutsceneSound('clock');return;}
 if(/mug|glass|cup|ceramic/.test(key))recordings.cue('mug',{volume:.72});
 else if(/step|foot/.test(key))recordings.cue('foot-a',{volume:.77});
 else if(/tin|lid|set/.test(key))recordings.cue('kettle',{volume:.48});
 else if(/paper|note|notice/.test(key))recordings.cue('notice');
};
let paintedRobes;
function readyRobes(){
 if(!paintedRobes){
  const son=[];
  paintedRobes=Promise.allSettled([warmRobePalette(frames),...son]);
 }
 return paintedRobes;
}
function removeOverlays(){get('modal').hidden=true;get('toast').classList.remove('show');}
const encounterFlow=createTeaFlow({
 host:get('stage'),extraReady:readyRobes,
 mount:()=>mountTrainEncounter(get('stage'),{onCue:sceneAudio}),
 hideReplay:removeOverlays,
 showReplay:()=>{loop.beginBossFight();c.focus({preventScroll:true});},
 resetActions:()=>raw.clearActionEdges?.()
});
const marketFlow=createTeaFlow({
 host:get('stage'),
 mount:()=>mountMarketEncounter(get('stage'),{onCue:sceneAudio}),
 hideReplay:removeOverlays,
 showReplay:()=>{loop.beginBossFight();c.focus({preventScroll:true});},
 resetActions:()=>raw.clearActionEdges?.()
});
const teaFlow=createTeaFlow({
 host:get('stage'),
 mount:()=>mountTrainEpilogue(get('stage'),{onCue:sceneAudio}),
 hideReplay:removeOverlays,
 showReplay:()=>{setModal(statePhase());get('resume').focus({preventScroll:true});},
 resetActions:()=>raw.clearActionEdges?.()
});
let footIndex=0;
const titleMusic=get('title-music');
let titleSound=false;
const titleScreen=mountCampaignTitle(get('front'),{
 music:titleMusic,depth:streetDepth,background:frames['chinatown-railway'],
 readyToSound:()=>titleSound&&!muted&&ac?.state==='running',
 onCue:key=>recordings.cue(key),
});
const arcade=createArcadeBoot({
 panel:get('arcade-boot'),front:get('front'),startButton:get('play'),
 onReady(){if(startChapter)get('play').textContent='Продолжить · Глава '+(startChapter+1);get('level-card').style.backgroundImage='url('+frames['chinatown-railway'].src+')';raw.clear?.();raw.clearActionEdges?.();readyRobes();titleScreen.start();},
 jobs:[
  ...Array.from(document.querySelectorAll('link[data-arcade-css]')).map((link,i)=>({
   key:'style:'+i,label:'Оформление игры готово',
   load:({manual,signal})=>new Promise((resolve,reject)=>{
    if(!manual&&link.dataset.failed){reject(Error('Stylesheet unavailable'));return;}
    if(!manual&&link.sheet){link.media='all';resolve(true);return;}
    const clean=()=>{link.removeEventListener('load',ok);link.removeEventListener('error',bad);signal.removeEventListener('abort',bad);};
    const ok=()=>{clean();link.media='all';resolve(true);},bad=()=>{clean();reject(Error('Stylesheet unavailable'));};
    link.addEventListener('load',ok);link.addEventListener('error',bad);signal.addEventListener('abort',bad,{once:true});
    if(manual){const u=new URL(link.href);u.searchParams.set('retry',Date.now().toString(36));link.href=u.href;}
   })
  })),
  {key:'title-art',label:'Герой готов',load:opts=>titleScreen.ready(opts)},
  ...Array.from(document.querySelectorAll('.arcade-copy h1 img')).map((im,i)=>residentImageJob('title-logo:'+i,im,'Название готово')),
  ...(!D?[{key:'depth',label:'Фон Чайна-тауна готов',load:opts=>streetDepth.preload(opts)}]:[]),
  {key:'intro',label:'Вступление готово',load:async({signal,manual})=>(await intro.prepare({signal,timeoutMs:40000,retry:manual})).ready},
  {key:'encounter',label:'Сцена с сыном готова',load:({manual})=>encounterFlow.warm(manual)},
  {key:'market-encounter',label:'Сцена с сестрой готова',load:({manual})=>marketFlow.warm(manual)},
  {key:'epilogue',label:'Финальная сцена готова',load:({manual})=>teaFlow.warm(manual)},
  ...Object.entries(frames).filter(([name])=>fieldCritical(name)||clockArt.has(name)||dockArt.has(name)||gardenArt.has(name)).map(([key,im])=>residentImageJob(key,im)),
  ...Object.keys(audioManifest).map(name=>({key:'sound:'+name,label:'Звуки готовы',load:({signal,manual})=>recordings.preload(name,signal,manual)}))
 ]
});
queueMicrotask(()=>arcade.run());



const touchKeys = new Set();
const raw = createInput(window);
const objective=get('objective'),region=get('region'),pad=get('pad'),hearts=get('hearts');
const familyLabels={son:'СЫН',sister:'СЕСТРА',brother:'БРАТ',mum:'МАМА'};
const eventIntro={son:'Пап, твой стакан здесь. Я только чай налил!',sister:'Смотри в оба, пап!',brother:'Термос у меня. Посмотрим, кто устоит на льду!',mum:'Место за столом есть. Но чай по моим правилам.'};
const eventWin={son:'Забирай, пап. Я уже заварил чай.',sister:'Ладно, ты быстрый. Чаю?',brother:'Твоя взяла. Термос на ящике.',mum:'Кружка, заварка, термос… Всё на месте. Зови всех к столу.'};
const levelNames=['ЧАЙНАТАУН','СУПЕРМАРКЕТ','ЗИМНЯЯ ПРИСТАНЬ','ЧАЙНАЯ ВЕРАНДА'];
const txt={
 jump:'',punch:'',hit:'',hurt:'',pickup:'',powerCharge:'ГОРЯЧИЙ ЧАЙ…',powerStart:'РЕЖИМ «ВСЁ ВКЛЮЧЕНО»',powerEnd:'',
 bossIntro:'СЫН: «ПАП, ГЛАВНОЕ — НЕ ПРОЛЕЙ ЧАЙ»',bossWarn:'',bossDefeat:'СЫН: «ЛАДНО, ТВОЯ ВЗЯЛА. ЧАЮ?»',finish:'',reset:'',pause:''
};
function toast(v,duration=2100){if(!v)return;get('toast').textContent=v;get('toast').classList.add('show');clearTimeout(timer);timer=setTimeout(()=>get('toast').classList.remove('show'),duration);}
const sounds={jump:[150,420,.15,'triangle'],punch:[190,52,.09,'triangle'],hit:[110,35,.12,'square'],hurt:[140,45,.21,'triangle'],pickup:[620,910,.16,'sine'],powerCharge:[190,640,.46,'sine'],powerStart:[380,880,.42,'triangle'],powerEnd:[460,125,.36,'sine'],bossWarn:[300,185,.18,'triangle'],bossDefeat:[500,850,.55,'triangle'],finish:[540,1000,.45,'sine']};
function beep(type){if(!ac||muted||!sounds[type])return;const [a,b,d,f]=sounds[type],t=ac.currentTime,s=ac.createOscillator(),v=ac.createGain();s.type=f;s.frequency.setValueAtTime(a,t);s.frequency.exponentialRampToValueAtTime(b,t+d);v.gain.setValueAtTime(.034,t);v.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(v).connect(ac.destination);s.start(t);s.stop(t+d+.02);}
function cutsceneSound(key){
 if(!ac||muted)return;
 const cue=key==='foot'?((footIndex++%2)?'foot-b':'foot-a'):key==='set'?'kettle':key;
 if(recordings.cue(cue))return;
 const t=ac.currentTime;
 // Quiet, original procedural foley: cabin step, chair scuff, clock and little brass resonances.
 if(key==='notice'){const o=ac.createOscillator(),v=ac.createGain();
  o.type='sine';o.frequency.setValueAtTime(508,t);o.frequency.exponentialRampToValueAtTime(336,t+.34);
  v.gain.setValueAtTime(.017,t);v.gain.exponentialRampToValueAtTime(.0001,t+.35);o.connect(v).connect(ac.destination);o.start(t);o.stop(t+.36);return;
 }
 const opt={clock:[.036,2280,.025],foot:[.13,185,.07],chair:[.36,570,.033],set:[.145,1240,.064]}[key];
 if(!opt)return;const [d,hz,vol]=opt,n=Math.round(d*ac.sampleRate),b=ac.createBuffer(1,n,ac.sampleRate),a=b.getChannelData(0);
 let smooth=0,prev=0;
 for(let i=0;i<n;i++){const noise=Math.random()*2-1;smooth=.77*smooth+.23*noise;const j=i/ac.sampleRate;
  const env=(1-Math.exp(-j*550))*Math.exp(-j/(d*.225));const ring=key==='set'?Math.sin(j*3470)*.35*Math.exp(-j*22):0;
  a[i]=(smooth*.65+(noise-prev)*.22+ring)*env;prev=noise;
 }
 const q=ac.createBufferSource(),f=ac.createBiquadFilter(),v=ac.createGain();q.buffer=b;f.type='lowpass';f.frequency.value=hz;v.gain.value=vol;
 q.connect(f).connect(v).connect(ac.destination);q.start(t);
}
function event(type,detail){if(typeof type==='object'){detail=type;type=type.type;}if(type==='reset'){if(active)saveChapter(0);teaFlow.reset();encounterFlow.reset();marketFlow.reset();bossWarning=null;if(active){clearTimeout(chapterCardTimer);loadingChapter=false;get('level-card').hidden=true;restoreLevelCard();}}
 if(type==='bossEncounter'&&detail.level===0){encounterFlow.start();return;}
 if(type==='bossEncounter'&&detail.level===1){marketFlow.start();return;}
 if(type==='bossWarn'){
  bossWarning={left:Math.min(detail.laneStart??detail.x,detail.laneEnd??detail.x),right:Math.max(detail.laneStart??detail.x,detail.laneEnd??detail.x),x:detail.x,pattern:detail.pattern,end:now+(detail.duration??.75)};
  if(detail.level===0)recordings.cue('boss-stance');
  else if(detail.level===1)recordings.cue(detail.pattern==='vault'?'notice':'boss-stance',{volume:.75});
  else if(detail.level===2)recordings.cue(detail.pattern==='dock-stomp'?'boss-stance':'foot-b',{volume:.76});
  else if(detail.level===3)recordings.cue(detail.pattern==='garden-steam'?'kettle':'foot-a',{volume:.55});
 }
 if(type==='bossAttack'){
  if(detail.level===1){if(detail.pattern==='market-toss')recordings.cue('boss-flip-swish',{volume:.58});else if(detail.pattern==='market-cart')recordings.cue('chair',{volume:.61});}
  else if(detail.level===2)recordings.cue(detail.pattern==='dock-stomp'?'boss-launch':'boss-flip-swish',{volume:.78});
  else if(detail.level===3&&detail.pattern==='garden-sweep')recordings.cue('boss-flip-swish',{volume:.62});
  else if(detail.level===3)recordings.cue('boss-sweep-breath',{volume:.45});
  else if(detail?.pattern==='aerial-flip'){
    recordings.cue('boss-flip-swish');
    recordings.cue((bossVoiceIndex++%2)?'boss-kiai-1-short':'boss-kiai-2',{volume:.74});
  }else if(detail?.pattern==='low-sweep'){
    recordings.cue('boss-sweep-breath',{rate:.94});
  }else{
    recordings.cue('boss-launch');
    if(detail?.pattern==='flying-kicks')recordings.cue((bossVoiceIndex++%2)?'boss-kiai-1-short':'boss-kiai-2',{rate:.94,volume:.77});
  }
 }
 if(type==='bossBeat'&&detail.level===1){if(detail.pattern==='market-scanner')recordings.cue('notice',{volume:detail.beat===3?.9:.45,rate:detail.beat===3?.8:1.25});else if(detail.pattern==='market-cart')recordings.cue('chair',{volume:.72});else if(detail.pattern==='market-tags')recordings.cue('boss-landing',{volume:.69});}
 if(type==='bossBeat'&&detail.level===0)recordings.cue(detail?.pattern==='low-sweep'?'boss-flip-swish':detail?.pattern==='aerial-flip'?'boss-landing':'boss-kick-'+Math.max(1,Math.min(3,Number(detail.beat)||1)));
 if(type==='bossBeat'&&detail.level===2){recordings.cue(detail.pattern==='dock-stomp'?'boss-landing':'foot-b',{volume:.86});if(detail.pattern==='dock-stomp')kick=D?0:9;}
 if(type==='bossBeat'&&detail.level===3)recordings.cue(detail.pattern==='garden-steam'?'boss-flip-swish':'foot-b',{volume:.58});
 if(type==='bossRecover'){bossWarning=null;if(detail.level===3&&detail.pattern==='garden-steam')recordings.cue('mug',{volume:.36});else if(detail.level===0&&detail?.pattern!=='aerial-flip')recordings.cue('boss-landing');}
 if(type==='bossDefeat')bossWarning=null;
 if(type==='campaignFinish'&&detail.level===3){get('toast').classList.remove('show');clearTimeout(timer);}
 if(type==='pickup'&&detail?.kind==='tea')toast(detail.healed?'ЧАЙ  +1 СЕРДЦЕ':'ЧАЙ  +1');
 if(type==='pickup'&&detail?.kind==='bun')toast('БАО  +1');
 const sample=type==='hit'&&detail?.boosted?'heavy-hit':type;if(type!=='finish'&&!recordings.cue(sample,{rate:type==='punch'&&detail?.low?0.94:1}))beep(type);if(type==='bossIntro'||type==='bossDefeat'){
 const k=['son','sister','brother','mum'][detail?.level??0];toast(familyLabels[k]+': «'+(type==='bossIntro'?eventIntro[k]:eventWin[k])+'»');
 }else if(type==='levelStart'&&detail.level>0){continuationCard(detail.level);}else if(type==='waveClear'){toast('ПУТЬ ОТКРЫТ →');if(!D)kick=2;}else if(type==='levelStart'){toast('УРОВЕНЬ '+String((detail?.level??0)+1).padStart(2,'0')+' · '+levelNames[detail?.level??0]);}else toast(txt[type]);if(type==='powerStart'){flash=.38;kick=4}if(type==='hit'||type==='hurt')kick=D?0:6;if(type==='bossDefeat')flash=.13;}
const loop=createGame({onEvent:event,cinematicBoss:true});
const s=loop.state;clearTimeout(timer);
let chapterCardTimer;
const continuationCard=level=>{
 raw.clearActionEdges?.();bossWarning=null;loadingChapter=true;
 if(level===3){get('toast').classList.remove('show');clearTimeout(timer);}
 get('stage').dataset.chapter=String(level+1);
 const card=get('level-card'),num=String(level+1).padStart(2,'0');
 const brief=[null,
  ['ЧАЙ У СЕСТРЫ','Уровень два. Супермаркет.','Игровое поле: Супермаркет, отец ищет чай','market-tea'],
  ['ТЕРМОС У БРАТА','Уровень три. Зимняя пристань.','Игровое поле: Зимняя пристань, отец ищет термос','dock'],
  ['ЧАЙ ДЛЯ ВСЕХ','Уровень четыре. Чайная веранда.','Игровое поле: Чайная веранда, отец готовит чай для всей семьи','garden']
 ][level];
 card.querySelector('p').innerHTML='<span></span> УРОВЕНЬ '+num+' <span></span>';
 card.querySelector('strong').textContent=levelNames[level];
 card.querySelector('small').textContent='ДЕЛО № '+num+' · '+brief[0];
 card.setAttribute('aria-label',brief[1]);c.setAttribute('aria-label',brief[2]);
 card.style.backgroundImage='url('+frames[brief[3]].src+')';card.hidden=false;get('modal').hidden=true;
 clearTimeout(chapterCardTimer);chapterCardTimer=setTimeout(()=>{if(s.level!==level)return;card.hidden=true;loadingChapter=false;entrance=.48;raw.clearActionEdges?.();c.focus({preventScroll:true});},1200);
};
function restoreLevelCard(){
 delete get('stage').dataset.chapter;
 const card=get('level-card');card.querySelector('p').innerHTML='<span></span> УРОВЕНЬ 01 <span></span>';
 card.querySelector('strong').textContent='ЧАЙНАТАУН';card.querySelector('small').textContent='ДЕЛО № 01 · ПРОПАВШИЙ СТАКАН';
 card.setAttribute('aria-label','Уровень один. Чайна-таун.');card.style.backgroundImage='url('+frames['chinatown-railway'].src+')';
 c.setAttribute('aria-label','Игровое поле: Чайна-таун, отец и пропавшая кружка');
}
get('toast').classList.remove('show');
function sceneName(x){return x<1450?'workshop':x<2600?'clocks':'garden';}
function drawPanels(cam,time){
 const col=ctx.createLinearGradient(0,0,0,G);col.addColorStop(0,'#1c373b');col.addColorStop(.7,'#473831');col.addColorStop(1,'#172329');rect(0,0,W,H,col);
 const allThemes=[['workshop','workshop','workshop'],['clocks','clocks','clocks'],['dock','dock','dock'],['garden','garden','garden']];
 const special=!active||s.level===0;
 const theme=allThemes[active?s.level||0:0];
 const sections=special?[['street-home',0,1010],['street-clock',1010,2020],['street-port',2020,2980],['street-tea',2980,4235]]:[[theme[0],0,1450],[theme[1],1450,2600],[theme[2],2600,4200]];
 const panorama=special&&(ready(frames['chinatown-railway'])?frames['chinatown-railway']:frames['chinatown-panorama']);
 if(active&&s.level===1){supermarket(ctx,cam,time,frames);return;}
 else if(active&&s.level===2&&drawSnowyDock(cam,time)){}
 else if(active&&s.level===3&&drawTeaGarden(cam,time)){}
 else if(active&&s.level===0&&streetDepth.draw(ctx,cam,W,G,{reduced:D})){}
 else if(ready(panorama)){ctx.imageSmoothingEnabled=false;ctx.drawImage(panorama,-cam,3,CHINATOWN.width,622);}
 else for(const [name,l,r] of sections){const x=l-cam;if(r-cam< -40||x>W+40)continue;
  const im=frames[name];ctx.save();ctx.beginPath();ctx.rect(x-1,0,r-l+2,G+3);ctx.clip();
  if(ready(im)){
   // Thick overlapping art extends across the boundaries; room props travel at world speed.
   ctx.imageSmoothingEnabled=false;
   const sourceW=im.width,dw=special?Math.max(r-l+100,sourceW*1.48):Math.max(r-l+200,sourceW*1.28),dh=special?622:637;
   const drift=special?clamp((cam-l)*.035,-22,35):clamp((cam-l)*.19,-105,198);
   const dx=x-(dw-(r-l))/2+drift;
   if(l===1450){ctx.translate(dx*2+dw,0);ctx.scale(-1,1);}
   ctx.drawImage(im,dx,G-dh,dw,dh);
   if(special&&l>0){rect(x-8,292,11,G-292,'#382a2888');rect(x-2,294,3,G-294,'#e1ba9290');}
  } else {
   const col=['#363833','#23353a','#495045'][sections.findIndex(a=>a[0]===name)];rect(x,0,r-l,G,col);
   for(let j=40;j<r-l;j+=155){rect(x+j,99,110,296,'#152829');rect(x+j+13,113,84,268,'#56797b');rect(x+j+53,115,5,267,col);rect(x+j,327,110,8,col);}
  }
  ctx.restore();
 }
 const v=ctx.createLinearGradient(0,0,0,625);v.addColorStop(0,special?'#11242e31':'#0c161b9e');v.addColorStop(.24,'#0e181925');v.addColorStop(.71,'#11181710');v.addColorStop(1,special?'#17222011':'#1a211f31');rect(0,0,W,G,v);
 const rad=ctx.createRadialGradient(W/2,360,245,W/2,360,765);rad.addColorStop(0,'#15141c00');rad.addColorStop(1,special?'#10151f47':'#10151f9a');rect(0,0,W,H,rad);
 if(!D)for(let i=0;i<34;i++){
  const h=(i*173+.39*cam)%1320,k=(i*353)%570,px=(h+Math.sin(.61*time+i)*15)%1320,py=(k+time*(4+i%3))%590;
  rect(px,py,i%5===0?2:1,1,`rgba(255,215,155,${.23+.16*Math.sin(i+time*.9)})`);
 }
}
function drawSnowyDock(cam,time){
 const plate=frames.dock;if(!ready(plate))return false;
 ctx.save();ctx.imageSmoothingEnabled=false;
 const t=clamp(cam/(SNOWY_DOCK.width-W),0,1),height=G+3,width=height*plate.naturalWidth/plate.naturalHeight;
 const zoom=1.30,backgroundWidth=Math.ceil(Math.max(W+195,width*zoom)),backgroundHeight=height*zoom;
 ctx.drawImage(plate,-(backgroundWidth-W)*t,height-backgroundHeight,backgroundWidth,backgroundHeight);
 const wash=ctx.createLinearGradient(0,G-90,0,G+5);wash.addColorStop(0,'#1c344f00');wash.addColorStop(1,'#2033467d');rect(0,G-90,W,95,wash);
 for(const position of [600,1510,2520,3270,3810]){
   const x=position-cam;if(x<-70||x>W+70)continue;
   for(let j=0;j<3;j++){const r=74+j*22;oval(x,G-86,r,r/1.26,['#ffce7540','#ffb95925','#e0983f12'][j]);}
   rect(x-5,G-110,10,110,'#293146');rect(x-5,G-105,3,102,'#6d87a0');
   rect(x-15,G-110,30,31,'#292d3a');rect(x-12,G-107,24,23,'#e5a84f');rect(x-8,G-104,15,16,'#ffe6a0');
   rect(x-9,G-112,18,3,'#ecf1f8');
 }
 if(!D)for(let i=0;i<38;i++){
   const x=(((i*233-time*(14+i%3)*1.8-cam*.42)%(W+80))+(W+80))%(W+80)-40,y=(i*113+time*(11+i%6)*3.1)%(G-31);
   rect(x,y,i%6===0?3:2,i%5===0?3:2,i%5===0?'#edf7ffb0':'#b8d7e363');
 }
 ctx.restore();return true;
}
function drawTeaGarden(cam,time){
 const plate=frames.garden;if(!ready(plate))return false;
 ctx.save();ctx.imageSmoothingEnabled=false;
 const height=G+3,width=Math.ceil(height*plate.naturalWidth/plate.naturalHeight);
 // The original panorama has its veranda at its left. Travel into that
 // framing with a slow reverse background pan while world objects move right.
 const t=clamp(cam/(TEA_GARDEN.width-W),0,1);
 ctx.drawImage(plate,-Math.round((width-W)*(1-t)),0,width,height);
 const wash=ctx.createLinearGradient(0,G-75,0,G+5);wash.addColorStop(0,'#1c292100');wash.addColorStop(1,'#24392c70');rect(0,G-75,W,80,wash);
 if(!D)for(let i=0;i<22;i++){
  const drift=(i*173+time*(7+i%5)*2.1-cam*.20);
  const x=((drift%(W+80))+(W+80))%(W+80)-40,y=220+((i*97+time*(6+i%3)*1.3)%350);
  rect(x,y,i%6===0?3:2,i%5===0?2:1,i%3?'#ffe9a279':'#f9d6a64c');
 }
 ctx.restore();return true;
}
function ground(cam){
 const g=ctx.createLinearGradient(0,G-4,0,H+32),first=s.level===0;
 const bottom=first?H+32:H;
 g.addColorStop(0,first?'#a5825d':'#8e6246');g.addColorStop(.09,'#443433');g.addColorStop(.23,first?'#a48769':'#806453');g.addColorStop(1,first?'#556568':'#302c2e');
 ctx.save();ctx.beginPath();
 for(const p of s.platforms.filter(a=>a.skin==='floor'))ctx.rect(p.x-cam,G-6,p.w,bottom-G+8);
 ctx.clip();
 rect(0,G,W,bottom-G,g);
 if(first&&ready(frames['chinatown-panorama'])){
  rect(0,G-4,W,4,'#76808a');rect(0,G,W,2,'#303749');
  for(let row=0;row<5;row++){const y=G+3+row*24,w=104+row*22,shift=(row%2)*w*.5;
    for(let i=Math.floor((cam-shift)/w)-1; i*w+shift-cam<W;i++){const world=i*w+shift,x=world-cam;
      const tint=((i*43+row*29)%17+17)%17, warm=Math.max(0,1-Math.abs(((world%530+530)%530)-230)/120);
      rect(x,y,w-2,21,`rgb(${52+tint+warm*20},${61+tint+warm*8},${76+tint-warm*3})`);
      rect(x+1,y+1,w-5,1,'#a5a9ae36');rect(x+14+tint,y+9,13+tint,1,'#acb8bb22');
    }
  }
  const shade=ctx.createLinearGradient(0,G,0,H+47);shade.addColorStop(0,'#1b243000');shade.addColorStop(1,'#111a2bc2');rect(0,G,W,H+47-G,shade);
 }else if(s.level===2){
  rect(0,G-5,W,5,'#adc7dca8');rect(0,G,W,2,'#486579');
  for(let row=0;row<3;row++){
    const step=128+row*18,shift=row%2*step*.5,y=G+3+row*33;
    for(let n=Math.floor((cam-shift)/step);n*step+shift-cam<W;n++){
     const x=n*step+shift-cam,tone=((n+row*3)%4+4)%4;
     rect(x,y,step-2,31,['#4a586b','#4a576b','#4e596c','#475468'][tone]);
     rect(x+4,y+2,step-9,1,'#9cb3c865');rect(x+8,y+20,step-17,1,'#20364e9c');
     rect(x+8,y+10,3,3,'#172d44');rect(x+step-10,y+10,3,3,'#172d44');
    }
  }
  const shade=ctx.createLinearGradient(0,G+5,0,H);
  shade.addColorStop(0,'#1b243000');shade.addColorStop(1,'#141a2cb0');rect(0,G+5,W,H-G,shade);
 }else if(s.level===3){
  rect(0,G-3,W,4,'#b4ab77');rect(0,G+1,W,2,'#303a28');
  for(let row=0;row<3;row++){
    const step=98+row*23,shift=row%2*step*.5,y=G+4+row*32;
    for(let n=Math.floor((cam-shift)/step);n*step+shift-cam<W;n++){
      const x=n*step+shift-cam,tone=((n+row*3)%4+4)%4;
      rect(x,y,step-2,30,['#635d45','#6f654b','#595846','#696453'][tone]);
      rect(x+2,y,step-7,1,'#c4b0858f');rect(x+4,y+29,step-9,1,'#302f2b9c');
    }
  }
  const shade=ctx.createLinearGradient(0,G+10,0,H);
  shade.addColorStop(0,'#16231400');shade.addColorStop(1,'#152015b0');rect(0,G+10,W,H-G,shade);
 }else if(first&&ready(frames['street-stone'])){
  const grain=frames['street-stone'],period=grain.naturalWidth;
  ctx.imageSmoothingEnabled=false;
  for(let i=-(cam%period)-period;i<W;i+=period)ctx.drawImage(grain,i,G,period,bottom-G);
  const dark=ctx.createLinearGradient(0,G,0,bottom);dark.addColorStop(0,'#1b243000');dark.addColorStop(1,'#19252c80');rect(0,G,W,bottom-G,dark);
 }else{
 rect(0,G-5,W,5,'#c38d56');rect(0,G+2,W,4,'#261e22');rect(0,G+22,W,3,'#211d26');rect(0,G+51,W,2,'#262128');
 const o=-(cam%84);
 for(let i=-1;i<17;i++){const x=i*84+o;line([[x,G+5],[x+5,G+23],[x+31,G+53],[x+53,bottom]],'#373637',2);line([[x+2,G+8],[x+4,G+18]],'#ae796066',1);}
 for(let i=0;i<65;i++){const x=(i*167+13557-cam)%W;rect(x,G+11+(i*31)%81,1+i%8,1,'#d3986a36')}
 }
 ctx.restore();
 const floor=s.platforms.filter(a=>a.skin==='floor');
 for(const [a,b] of floor.slice(1).map((right,i)=>[floor[i].x+floor[i].w,right.x])){
  const ll=a-cam,rr=b-cam;rect(ll,G+3,rr-ll,H-G,'#121b1f');
  for(let i=0;i<5;i++){const y=G+35+i*14;line([[ll+4,y],[rr-6,y]],i%2?'#253f41':'#373834',2);}
  rect(ll-6,G-20,6,20,'#d59b52');rect(rr,G-20,6,20,'#d59b52');
 }
}
function quay(cam,time){
 if(ready(frames['chinatown-panorama'])){
   const curb=G+102;rect(0,curb,W,7,'#6d7989');rect(0,curb+6,W,16,'#292d3c');
   for(let x=-(cam%151);x<W;x+=151){rect(x,curb,2,7,'#45495c');rect(x+2,curb+1,36,1,'#a9a8b451');}
   rect(0,curb+20,W,H+47-(curb+20),'#1c2433');return;
 }
 const base=G+64;
 // One visual foreground plane; it never changes the street's floor or collision.
 rect(0,base,W,18,'#8e8d70');
 rect(0,base+2,W,4,'#c8baa0');
 rect(0,base+14,W,4,'#494c48');
 for(let i=-(cam*.98%98)-96;i<W;i+=98){
  rect(i,base+18,2,19,'#393c44');rect(i+2,base+18,2,19,'#a8a397');
  rect(i+49,base+2,2,12,'#51534e');
 }
 rect(0,base+33,W,61,'#205577');
 rect(0,base+63,W,H+56-(base+63),'#1a4466');
 for(let b=0;b<5;b++){
  const pts=[],off=time*(29+b*9)+b*157+cam*(.37+b*.031);
  const c=['#3984af','#2878a7','#bad9d8','#579aba','#b5d7d0'][b];
  for(let x=-8;x<=W+12;x+=8){
    const y=base+39+b*11+Math.round(Math.sin((x+off)/41)*4+Math.sin((x-off*.74)/87)*3);
    pts.push([x,y]);
  }
  if(!D||b%2===0)line(pts,c,b%2?2:3);
 }
 const freq=262;
 for(let i=(Math.floor(cam/freq)-1)*freq;i-cam<W+40;i+=freq){
   const x=i-cam, y=base-3;
   oval(x,y+3,18,4,'#26334182');
   rect(x-7,y-42,14,39,'#324f58');
   rect(x-6,y-39,4,36,'#638081');
   rect(x+5,y-36,4,34,'#223b47');
   oval(x,y-42,9,5,'#546a70');line([[x-6,y-43],[x+5,y-43]],'#a7af9f',2);
 }
}
function platform(p){
 const {x,y,w,h}=p;if(y>=G-2)return;
 rect(x-3,y+1,w+6,h+9,'#171b2099');rect(x,y,w,h,'#4f3d37');rect(x,y,w,4,'#e1a465');rect(x,y+5,w,3,'#926444');
 for(let i=9;i<w-3;i+=18){rect(x+i,y+9,4,3,'#372e2f');rect(x+i,y+8,2,1,'#bc8954');}
 if(h>17)for(let i=6;i<w;i+=25){rect(x+i,y+15,2,h-15,'#352b2e')}
 rect(x+2,y+h-2,w-4,2,'#251f25');
}
function sprite(name,x,y,h,face=1,extra={}){
 const im=frames[name];if(!ready(im)){if(name==='mug'){rect(x-14,y-28,28,25,'#efe0b8');rect(x-6,y-21,12,12,'#8b4e34');}else {oval(x,y-h*.74,h*.2,h*.2,'#e4be8e');rect(x-h*.18,y-h*.72,h*.36,h*.5,name.startsWith('dad')?'#437f9e':'#dfcdb1');}return;}
 const w=h*im.naturalWidth/im.naturalHeight;ctx.save();ctx.translate(x,zround(y));ctx.scale(face>=0?1:-1,1);
 if(extra.spin){ctx.translate(0,-h*.53);ctx.rotate(extra.spin);ctx.translate(0,h*.53);}
 if(extra.sway&&!D){ctx.rotate(extra.sway);}
 ctx.imageSmoothingEnabled=false;ctx.drawImage(im,-w*(extra.anchor??.5),-h,w,h);ctx.restore();
}
const zround=v=>Math.round(v);
const contactArt={
 'dad-low-hit':[.9493,.6861,.4382],'power-low-hit':[.9518,.6861,.44],
 'dad-high-hit':[.9746,.2686,.3938],'power-high-hit':[.9775,.2742,.3954]
};
// Pin the centroid of the soles to physics. Only the extension from the
// forearm outwards is warped horizontally, not the planted body and feet.
function strikePose(name,x,y,h,dir,tip){
 const im=ready(frames['gi-'+name])&&bossRobes()?frames['gi-'+name]:frames[name],a=contactArt[name];
 if(!ready(im)||!a||!tip)return false;
 const sw=im.naturalWidth,sh=im.naturalHeight,w=h*sw/sh,fy=Math.round(sh*a[1]);
 const off=(tip.x-x)*(dir>=0?1:-1),left=-w*a[2],dy=clamp(y-tip.y,8,h-8);
 const armStart=Math.round(sw*.64),normArm=left + w*(armStart/sw),tipFrac=(sw*a[0]-armStart)/(sw-armStart);
 const outerW=(off-normArm)/tipFrac;
 if(outerW<12)return false;
 ctx.save();ctx.translate(x,Math.round(y));ctx.scale(dir>=0?1:-1,1);ctx.imageSmoothingEnabled=false;
 const topH=h-dy;
 for(const [sx,sww,dx,dww] of [[0,armStart,left,normArm-left],[armStart,sw-armStart,normArm,outerW]]){
   ctx.drawImage(im,sx,0,sww,fy+1,dx,-h,dww,topH+1);
   ctx.drawImage(im,sx,fy,sww,sh-fy,dx,-dy,dww,dy);
 }
 ctx.restore();return true;
}
function bossRobes(){return Boolean(s?.level===0&&['boss','surrender'].includes(s.stage));}
function actor(a,kind,time){
 if(!a||a.gone||(a.active===false&&kind!=='son'))return;
 const flip=kind==='son'&&a.pattern==='aerial-flip';
 const flipT=flip&&a.mode==='attack'?clamp(1-a.timer/(a.attackDuration||1),0,1):0;
 const roll=clamp((flipT-.06)/.70,0,1);
 const sweep=kind==='son'&&a.pattern==='low-sweep';
 const swipe=sweep&&a.mode==='attack'?clamp(1-a.timer/(a.attackDuration||1),0,1):0;
 const x=a.x,y=a.y,dir=a.facing??a.face??a.dir??1,vel=Number(a.vx)||0;let h=kind==='dad'?(a.h||132):kind==='son'?(a.h||133):(a.h||65);
 const boosted=kind==='dad'&&(a.power>0 || a.powerTime>0 || s.powerTime>0);if(boosted)h=a.powerH||a.h||165;
 const atk=a.pose??a.attack?.phase;const attacking=['windup','active','recovery','strike','attack'].includes(atk);
 const inAir=kind==='dad'&&((a.grounded??a.onGround)===false);
 const run=Math.abs(vel)>35&&!inAir;
 let f=kind;const enemyBoss=kind==='son',bossId=enemyBoss?(a.kind||'son'):kind;
 if(kind==='dad')f=boosted?'dad-power':atk==='drink'&&ready(frames['dad-drink'])?'dad-drink':atk==='windup'&&ready(frames['dad-wind'])?'dad-wind':attacking&&!['windup','recovery'].includes(atk)?'dad-punch':inAir?'dad-jump':run?(ready(frames['dad-run0'])?'dad-run'+(a.walkPhase||0):'dad-run'):'dad-idle';
 if(enemyBoss)f=a.defeated||a.surrendered||a.mode==='surrender'?bossId+'-win':bossId==='son'&&(a.mode==='windup'||atk==='recover'||attacking)?'son-guard':bossId+'-idle';
 if(kind==='dad'&&s.level>0&&inAir&&!attacking)f='dad-jump';
 if(enemyBoss&&bossId==='sister'&&s.level===1){
   const pose=a.mode==='windup'?(a.pattern==='market-toss'?'wind':'idle'):a.mode==='attack'?'action':['recover','stagger','surrender'].includes(a.mode)?'recover':'idle';
   f='market-sister-'+pose;h=151;
 }

 if(enemyBoss&&bossId==='brother'&&s.level===2){
  const front=a.pattern==='dock-stomp';
  const pose=a.surrendered?'win':a.mode==='windup'?(front?'stomp-recover':'rush-wind'):
    a.mode==='attack'?(front?(a.pose==='stomp-land'?'stomp-land':'idle'):'rush-drive'):
    ['stagger','recover'].includes(a.mode)?'stomp-recover':'idle';
  const candidate='brother-registered-'+pose;
  if(ready(frames[candidate]))f=candidate;
 }
 if(enemyBoss&&bossId==='mum'&&s.level===3&&!a.surrendered){
   const attack=a.pattern==='garden-steam'?'steam':'sweep';
   const t=1-a.timer/(a.attackDuration||1);
   const pose=a.mode==='windup'?'wind':a.mode==='attack'?(t<(attack==='steam'?.20:.16)?'wind':attack==='sweep'&&t>.81?'recover':'hit'):
      ['recover','stagger'].includes(a.mode)?'recover':'';
   const candidate=pose?'mum-'+attack+'-'+pose:'mum-garden-idle';
   if(ready(frames[candidate]))f=candidate;
 }
 if(enemyBoss&&bossId==='son'){
  if(s.level===0&&!bossRobes())f='son-train-idle';
  const activeOutfit=bossRobes();
  if(s.level!==0){
  if(ready(frames[f+'-v5']))f+='-v5';
  else if(ready(frames[f+'-v4']))f+='-v4';
  const alt=a.mode==='stagger'?'son-reel':a.mode==='attack'&&(a.pattern==='hop'||a.pose==='jump')?'son-vault':a.mode==='attack'||a.pose==='run'?'son-dash':null;
  const kungfu=a.mode==='windup'?'son-kf-guard':a.mode==='attack'?(a.pattern==='hop'?'son-kf-kick':'son-kf-palm'):null;
  const likeness=a.mode==='surrender'||a.surrendered?'son-train-win':a.mode==='windup'||a.mode==='recover'?'son-train-guard':!alt&&!kungfu?'son-train-idle':null;
  if(likeness&&ready(frames[likeness]))f=likeness;
  else if(kungfu&&ready(frames[kungfu]))f=kungfu;
  else if(alt&&ready(frames[alt+'-v5']))f=alt+'-v5';
  else if(alt&&ready(frames[alt]))f=alt;
  }
  const fly=a.pattern==='flying-kicks';
  const attackT=clamp(1-a.timer/(a.attackDuration||1),0,1);
  const accented=fly&&[[.12,.28],[.39,.55],[.66,.86]].some(([x0,x1])=>attackT>=x0&&attackT<=x1);
  const pose=a.surrendered?'surrender':a.mode==='attack'?(flip?(flipT<.12?'guard':flipT<.80?'leap':'recover'):fly?(accented?'kick':'leap'):sweep?'sweep':'guard'):
    a.mode==='windup'||(a.mode==='intro'&&a.timer<.47)?'guard':['recover','stagger'].includes(a.mode)?'recover':'idle';
  const outfit='son-stage-'+pose;if(activeOutfit&&ready(frames[outfit]))f=outfit;

 }
 let poseAnchor=null;
 if(s.level===0&&kind==='dad'&&a.attack&&a.attack.tip){
   const b=a.attack,part=a.pose==='windup'?'wind':a.pose==='strike'?'hit':'return';
   const candidate=(boosted?'power':'dad')+'-'+(b.low?'low':'high')+'-'+part;
   if(ready(frames[candidate]))f=candidate;
   poseAnchor=b.faceAnchor||null;
 }
 if(s.level===0&&kind==='dad'&&atk==='hurt'&&ready(frames['dad-low-return']))f=boosted?'power-low-return':'dad-low-return';
 const step=run?Math.sin(time*28):0;
 if(kind==='dad'||enemyBoss)oval(x,flip||s.level===3&&kind==='dad'&&inAir?G+3:y+3,flip?(h*.24-(G-y)*.122):h*.24,h*.055,flip&&y<G-5?'#12171f63':s.level===3&&kind==='dad'&&inAir?'#12171f59':'#12171f85');
 if(flip&&a.mode==='attack'){
   const lx=a.laneEnd,k=clamp((flipT-.83)/.18,0,1);
   oval(lx,G+2,56+15*k,7+2*k,flipT<.83?'#ffc66468':'#ffe3abaf');
   line([[lx-56,G-4],[lx+56,G-4]],'#ffd078',flipT<.83?2:4);
 }
 if(sweep&&a.mode==='attack'){
   const lead=a.laneStart+(a.laneEnd-a.laneStart)*clamp(swipe/.67,0,1);
   const from=lead-dir*38;
   line([[from,G-11],[lead-dir*12,G-16],[lead,G-8]],'#ffe0a2',5);
   line([[from-dir*7,G-4],[lead-dir*2,G-4]],'#ec915a',2);
 }
 if(enemyBoss&&a.mode==='windup'){
   oval(x,y+2,49,10,'#ffc5546f');
   const front=dir>=0?1:-1;
   if(flip){
     line([[x-front*19,y-194],[x-front*9,y-205],[x+front*9,y-205],[x+front*20,y-194]],'#ffe0a2',3);
     line([[x+front*10,y-194],[x+front*20,y-194],[x+front*20,y-204]],'#ffe0a2',3);
   }else if(sweep){
     line([[x+front*20,G-37],[x+front*32,G-51],[x+front*44,G-37]],'#ffeeb5',3);
     line([[x+front*20,G-52],[x+front*32,G-66],[x+front*44,G-52]],'#ffd078',2);
   }else line([[x+front*50,y-101],[x+front*70,y-112],[x+front*87,y-102]],'#ffd078',3);
 }
 if(enemyBoss&&['recover','stagger'].includes(a.mode)){
   for(let j=0;j<3;j++){const v=time*3+j*2.094;oval(x+Math.cos(v)*23,y-h-15+Math.sin(v)*6,3,3,'#ffec93');}
 }
 if(boosted){const r=Math.sin(time*8)*5;
  oval(x,y-55,55+r,81+r,'#f8ba4d30');oval(x,y+1,60,8,'#ffb84e90');
  if(!D)for(let k=0;k<4;k++){const kT=(time*1.35+k*.24)%1;const sx=x+(k-1.5)*15+Math.sin(kT*Math.PI*2+k)*6,sy=y-90-kT*73;rect(sx,sy,2,7,'rgba(255,221,150,'+(.34*(1-kT))+')');}
 }
 if((a.kind==='kettle'||a.kind==='sparrer'||a.kind==='teapot')&&a.mode==='charge'){
   oval(x,y+3,h*.52,h*.08,'#f8ad49a0');
   ctx.font='bold 33px system-ui';ctx.textAlign='center';ctx.fillStyle='#fff0ad';ctx.fillText('!',x,y-h-12);
 }
 if(a.invul>0 && Math.floor(time*24)%3===0)ctx.globalAlpha=.6;
 if(kind==='sparrer'){
   f=a.stun>0?'sparrer-reel':a.mode==='rush'?'sparrer-strike':a.mode==='charge'||a.mode==='windup'||a.mode==='tell'?'sparrer-guard':a.mode==='recover'?'sparrer-recover':'sparrer-idle';
   oval(x,y+3,h*.24,h*.055,'#12171f85');
 }
 const authoredFace=enemyBoss||kind==='sparrer'?-dir:dir;
 const variant=f.startsWith('sparrer-')&&a.variant&&a.variant!=='a'?f.replace('sparrer-','sparrer-'+a.variant+'-'):null;
 if(variant&&ready(frames[variant]))f=variant;
 const npcAnchor={'sister-c2-dash-wind':.53,'sister-c2-dash':.57,'sister-c2-vault':.52,'sister-c2-recover':.52,'son-stage-idle':.45,'son-stage-guard':.51,'son-stage-leap':.53,'son-stage-kick':.67,'son-stage-recover':.55,'son-stage-surrender':.51,'son-stage-sweep':.69, 'sparrer-idle':.49,'sparrer-guard':.60,'sparrer-strike':.53,'sparrer-recover':.52,'sparrer-reel':.61, 'sparrer-b-idle':.51,'sparrer-b-guard':.54,'sparrer-b-strike':.47,'sparrer-b-recover':.48,'sparrer-b-reel':.48, 'sparrer-c-idle':.54,'sparrer-c-guard':.53,'sparrer-c-strike':.55,'sparrer-c-recover':.47,'sparrer-c-reel':.50 };
 const poseShift=enemyBoss&&bossId!=='mum'&&(a.mode==='attack'||a.mode==='stagger')?(a.mode==='attack'?dir*.05:-dir*.088):0;
 const recoil=kind==='dad'&&a.attack?.phase==='recovery'?-.030*dir:0;
 const fixedActor=s.level===0&&a.attack?.tip&&a.attack?.phase==='strike';
 if(!fixedActor||!strikePose(f,x,y,h,dir,a.attack.tip))
  sprite(kind==='dad'&&bossRobes()&&ready(frames['gi-'+f])?'gi-'+f:f,x,y+step*1.1,h,authoredFace,{sway:fixedActor?0:step*.038+poseShift+recoil,anchor:poseAnchor??npcAnchor[f]??(kind==='dad'&&f==='dad-punch'?.39:.5),spin:flip&&a.mode==='attack'&&!D&&flipT<.80?-roll*Math.PI*2:0});
 ctx.globalAlpha=1;
 if(kind==='dad'&&attacking&& !['windup','recovery'].includes(atk)){
  const dx=dir>=0?1:-1,info=a.attack,tip=info?.tip||{x:x+106*dx,y:y-69};
  const u=Math.sin(clamp((info?.age??.1)*12,0,Math.PI))*.44+.48;
  ctx.globalAlpha=u;
  line([[tip.x-dx*51,tip.y-8],[tip.x-dx*22,tip.y-10],[tip.x-1*dx,tip.y-3]],boosted?'#ffe9a8':'#fff1c8',3);
  line([[tip.x-dx*37,tip.y+12],[tip.x-dx*12,tip.y+7]],boosted?'#e09546':'#e9ad6a',1);
  ctx.globalAlpha=1;
 }
}
function drawDockThreat(){
 const b=s.boss;if(!bossWarning||s.stage!=='boss'||!['windup','attack'].includes(b.mode))return;
 if(b.pattern==='dock-stomp'){
   const landed=b.mode==='attack'&&b.pose==='stomp-land';
   ctx.save();ctx.beginPath();ctx.ellipse(b.startX,G-4,DOCK_STOMP_RADIUS,landed?15:10,0,0,Math.PI*2);
   ctx.fillStyle=landed?'#c5effcc8':'#76b7d26c';ctx.fill();ctx.strokeStyle='#c9effe';ctx.lineWidth=landed?5:3;ctx.stroke();ctx.restore();
   if(!landed)for(const d of [-48,0,48]){
     const x=b.startX+d;
     line([[x-8,G-21],[x,G-34],[x+8,G-21]],'#bfeeff',3);
   }
 }else{
   const x0=bossWarning.left-43,x1=bossWarning.right+43;
   rect(x0,G-19,x1-x0,21,'#e3ac5b60');line([[x0,G-4],[x1,G-4]],'#ffd490',3);
   for(let x=x0+13;x<x1-13;x+=33)line([[x-8*b.facing,G-15],[x+7*b.facing,G-9],[x-8*b.facing,G-4]],'#fff0ba',2);
 }
}
function drawGardenThreat(){
 const b=s.boss;if(!b?.active||!['windup','attack'].includes(b.mode))return;
 const steam=b.pattern==='garden-steam';
 const l=Math.min(b.laneStart,b.laneEnd),r=Math.max(b.laneStart,b.laneEnd);
 if(!Number.isFinite(l+r))return;
 if(steam){
   const y=G-GARDEN_STEAM.bottom,top=y-GARDEN_STEAM.height;
   if(b.mode==='windup'){
     const grd=ctx.createLinearGradient(0,top,0,y);grd.addColorStop(0,'#d7e7d019');grd.addColorStop(1,'#8bd6c55a');
     rect(l,top,r-l,y-top,grd);
     ctx.save();ctx.setLineDash([9,7]);line([[l,y],[r,y]],'#d9f5da',3);ctx.restore();
     for(let x=l+21;x<r-10;x+=41)line([[x-8*b.facing,y-21],[x,y-14],[x-8*b.facing,y-7]],'#d9f5da',3);
   }
 }else{
   const grd=ctx.createLinearGradient(0,G-23,0,G+4);grd.addColorStop(0,'#e7953e16');grd.addColorStop(1,b.mode==='windup'?'#d18d46b8':'#e9b64cb8');
   rect(l,G-24,r-l,28,grd);line([[l,G-4],[r,G-4]],'#ffe0a2',3);
   for(let x=l+16;x<r-8;x+=28)line([[x-7,G-8],[x,G-16],[x+7,G-8]],'#ffe7a4',2);
 }
}
function render(time){
 ctx.setTransform(1,0,0,1,0,0);if(!arcade.ready)return;if(!active){
  drawPanels(0,time);
  ctx.save();ctx.translate(0,-47);ground(0);quay(0,time);
  ctx.restore();
  return;
 }
 const cam=s.cameraX||0;
 ctx.save();if(kick>0&&!D){ctx.translate(Math.sin(time*140)*kick,Math.cos(time*116)*kick*.3)}
 if(s.level===0)ctx.translate(0,-47);
 drawPanels(cam,time);if(s.level!==1)ground(cam);
 ctx.save();ctx.translate(-cam,0);
 for(const p of s.platforms??[])platform(p);
 if(s.level===1)marketThreat(ctx,s.boss);
 if(s.level===2)drawDockThreat();
 if(s.level===3)drawGardenThreat();
 if(s.level===0&&bossWarning&&s.stage==='boss'&&bossWarning.end>=now&&s.boss?.mode==='windup'){
   const isFlip=bossWarning.pattern==='aerial-flip',isSweep=bossWarning.pattern==='low-sweep',isVault=false;
   const landing=s.boss.laneEnd;
   const x0=isFlip||isVault?landing-56:bossWarning.left-(s.level===1?47:0),x1=isFlip||isVault?landing+56:bossWarning.right+(s.level===1?47:0), k=clamp((bossWarning.end-now)*1.5,0,1);
   const grad=ctx.createLinearGradient(0,G-28,0,G+10);
   grad.addColorStop(0,'#e56a3900');grad.addColorStop(1,isVault?'#5eaddda8':isFlip?'#eea230a9':'#e46f40a1');
   rect(x0,G-27,Math.max(40,x1-x0),30,grad);
   line([[x0,G-4],[x1,G-4]],isFlip||isSweep?'#ffe5aa':'#ffc99e',4);
   if(isFlip){line([[x0,G-15],[x0,G],[x1,G],[x1,G-15]],'#ffd47e',3);}
   if(isVault){
     ctx.save();ctx.beginPath();ctx.ellipse(landing,G-5,56,11,0,0,Math.PI*2);ctx.strokeStyle='#b8e3ff';ctx.lineWidth=3;ctx.stroke();ctx.restore();
     line([[landing-8,G-22],[landing,G-12],[landing+8,G-22]],'#d5f1ff',3);
   }
   for(let x=x0+16;x<x1-8;x+=36){
    const y=G-12;line([[x-7,y+6],[x,y-1],[x+7,y+6]],k>.4?'#ffe09e':'#ff9b72',2);
   }
 }
 for(const p of s.pickups??[])if(!p.collected&&!p.taken&&p.active!==false){
  const x=p.x,y=p.y+Math.sin(time*4+p.x/90)*(p.grounded?3:1);
  if(p.kind==='tea'||p.kind==='bun'){
    oval(x,y+15,19,4,'#0a142868');oval(x,y,24,24,'#ffb74c46');
    if(p.kind==='tea'){
      poly([[x-15,y-11],[x+13,y-11],[x+8,y+13],[x-8,y+13]],'#3a2a3a');
      poly([[x-11,y-8],[x+10,y-8],[x+6,y+9],[x-6,y+9]],'#51978a');
      rect(x-12,y-10,23,4,'#f1cb83');rect(x-9,y-7,17,3,'#894527');rect(x-8,y+10,16,2,'#dab575');
    }else{
      oval(x,y+4,15,12,'#713c37');oval(x,y+1,14,10,'#f1c47f');oval(x-3,y-2,9,7,'#fff0bd');
      line([[x-5,y-7],[x-3,y-3],[x+2,y-2]],'#ad6747',2);
    }
  }else{oval(x,y,10,10,'#ffc47120');poly([[x,y-9],[x+5,y],[x,y+9],[x-5,y]],'#ffd078');line([[x,y-6],[x+2,y],[x,y+5]],'#fff4be')}
 }
 const m=s.mug;if(m&&!m.taken&&!m.collected&&m.active!==false){const y=m.y+Math.sin(time*4)*6;const a=ctx.createRadialGradient(m.x,y-20,2,m.x,y-20,57);a.addColorStop(0,'#ffde81a0');a.addColorStop(1,'#ffcb5400');oval(m.x,y-20,57,57,a);
 if(s.level===0){const x=m.x,q=y-41;
  poly([[x-18,q],[x+18,q],[x+13,y],[x-13,y]],'#d5c6a9');poly([[x-17,q+9],[x+17,q+9],[x+15,q+28],[x-15,q+28]],'#8d3331');
  rect(x-20,q-5,40,7,'#253241');rect(x-17,q-9,34,4,'#52656b');rect(x-5,q+15,10,7,'#e4be7e');
 }else sprite('mug',m.x,y,62);
 if(m.ready){ctx.font='900 22px ui-monospace,monospace';ctx.textAlign='center';rect(m.x-68,y-108,136,36,'#173846f2');rect(m.x-68,y-108,136,2,'#fcc267');ctx.fillStyle='#ffebb9';ctx.fillText('J  ВЫПИТЬ',m.x,y-83);}
 }
 for(const a of s.foes??[]){
  if(a.kind==='grocery'){if(!a.dead&&!a.dormant)grocery(ctx,a,time,frames);continue;}
  const name={clock:'flyer',toolbox:'toolbox',teapot:'teapot',kettle:'robot',sparrer:'sparrer'}[a.kind]||'robot';
  if(s.level===0&&a.dead&&a.ttl>0.48){
   const tum=(.75-a.ttl)*7*(a.vx>0?1:-1);
   ctx.globalAlpha=clamp((a.ttl-.48)/.12,0,1);
   const downVariant=name==='sparrer'&&a.variant&&a.variant!=='a'?'sparrer-'+a.variant+'-down':null;
   sprite(downVariant&&ready(frames[downVariant])?downVariant:name==='sparrer'?'sparrer-down':name,a.x,a.y,a.h,name==='sparrer'?-a.facing:a.facing,{sway:tum*.65});
   ctx.globalAlpha=1;
  }else if(a.hp!==0&&!a.dead&&!a.defeated&&!a.dormant)actor(a,name,time);
 }
 if(s.level===0&&s.impact){
  const p=s.impact,t=clamp(p.ttl/(p.blocked?.11:.19),0,1),len=12+(1-t)*26;
  ctx.globalAlpha=t;
  for(let i=0;i<8;i++){const f=i*.7854;line([[p.x+Math.cos(f)*6,p.y+Math.sin(f)*6],[p.x+Math.cos(f)*len,p.y+Math.sin(f)*len]],p.blocked?'#b8e3ff':i%2?'#ff8b40':'#fff1bc',i%2?2:4);}
  oval(p.x,p.y,4+t*4,4+t*4,'#fff6d2');ctx.globalAlpha=1;
 }
 const tea=s.tea;if(tea?.visible){
  const x=tea.x,y=tea.y;
  if(s.level===2){
   oval(x,y+2,58,8,'#111a29ae');
   rect(x-44,y-67,88,67,'#352f37');
   rect(x-40,y-66,80,61,'#785547');
   rect(x-44,y-70,88,7,'#c7c3bb');
   rect(x-39,y-55,78,2,'#ac8071');rect(x-39,y-36,78,2,'#ac8071');rect(x-39,y-17,78,2,'#ac8071');
   line([[x-36,y-7],[x+36,y-60]],'#8d6252',7);rect(x-40,y-65,5,62,'#443440');rect(x+34,y-65,6,62,'#493843');
  }else if(ready(frames.table))sprite('table',x,y+1,158);else{
  oval(x,y+3,70,10,'#161c1fa0');rect(x-43,y-61,7,60,'#583b33');rect(x+36,y-61,7,60,'#583b33');rect(x-57,y-69,114,11,'#cc9869');
  rect(x-49,y-61,98,12,'#713e36');rect(x-13,y-65,26,17,'#e1bd8d');}
  if(s.level===1){
    const y0=y-105;rect(x-21,y0,42,37,'#442d34');rect(x-19,y0+2,38,33,'#803735');rect(x-18,y0+1,36,5,'#cc8863');rect(x-15,y0+11,30,15,'#e5af7a');
    ctx.fillStyle='#502e2c';ctx.font='bold 10px sans-serif';ctx.textAlign='center';ctx.fillText('ЧАЙ',x,y0+22);
  }else if(s.level===2){
    const y0=y-124;rect(x-13,y0,26,54,'#192e3d');rect(x-11,y0+10,22,44,'#517b85');rect(x-8,y0+12,4,36,'#9bced1');
    rect(x-12,y0+2,24,12,'#b3cbd3');rect(x-12,y0+8,24,3,'#628190');rect(x-9,y0+36,18,8,'#ddb070');
  }else if(s.level===3){
    // Use the physical samovar table artwork; leave the pattern and cups unobscured.
    if(!D&&!s.finished)for(let i=0;i<3;i++){const drift=Math.sin(time*1.6+i);line([[x+i*4-12,y-163],[x+i*4-9+drift*4,y-178-i*5]],'#fbe5be8a',2);}
  }else sprite(ready(frames['train-glass-icon'])?'train-glass-icon':'mug',x,y-75,53);
  if(s.level<2)for(let i=0;i<3;i++){const v=Math.sin(time*2+i);line([[x+i*6,y-100],[x+2+i*6+v*5,y-120-i*8]],'#ffecca8a',2);}
 }
 
 for(const a of s.hazards??[]){
  if(a.kind==='market-product'){grocery(ctx,a,time,frames,true);continue;}
  if(a.kind==='shockwave'){poly([[a.x-a.w/2,a.y],[a.x-a.w*.27,a.y-a.h*.72],[a.x,a.y-a.h],[a.x+a.w*.35,a.y-a.h*.55],[a.x+a.w/2,a.y]],'#85e1f3a5');line([[a.x-a.w*.46,a.y-4],[a.x,a.y-a.h*.65],[a.x+a.w*.46,a.y-5]],'#dceff5',2);}
  else{
   const t=clamp(a.ttl/GARDEN_STEAM.life,0,1),y=a.y-a.h*.52;
   oval(a.x,y,a.w*.48,a.h*.47,'#d0ecdb9a');
   oval(a.x+a.facing*6,y-5,a.w*.32,a.h*.32,'#f4f3d9bb');
   oval(a.x-a.facing*17,y+5,a.w*.29,a.h*.29,'#c7e9d682');
   for(let i=0;i<4;i++){const x=a.x-a.facing*(12+i*7),dy=(i%2?-1:1)*(13+i*3);rect(x,y+dy,4,3,t>.35?'#f4f4cfb0':'#e3eee466');}
  }
 }
 const boss=s.boss;if(boss&&(!boss.hidden)){actor(boss,'son',time);if((boss.active||boss.engaged)&&boss.hp>0){rect(boss.x-43,boss.y-boss.h-21,86,8,'#151a22');rect(boss.x-41,boss.y-boss.h-19,82*clamp(boss.hp/(boss.maxHp||6),0,1),4,'#ee9664');}}
 actor(s.player,'dad',time);
 for(const p of s.particles??[])if(p.ttl>0){ctx.globalAlpha=clamp(p.ttl/(p.total||.5),0,1);rect(p.x,p.y,p.size||3,p.size||3,p.kind==='hurt'?'#eea165':p.kind==='dust'?'#caa581':'#ffd281');}ctx.globalAlpha=1;
 ctx.restore();if(s.level===0){quay(cam,D?0:time);if(active)streetDepth.near(ctx,cam,W,H,G,{reduced:D,boss:s.player.x>=CHINATOWN.arenaLeft});}ctx.restore();
 if(flash>0&&!D)rect(0,0,W,H,`rgba(255,211,119,${flash*.55})`);
 if(entrance>0&&!D)rect(0,0,W,H,`rgba(14,22,32,${clamp(entrance/.48,0,1)*.86})`);
}
function unlock(){if(!ac){try{ac=new (window.AudioContext||window.webkitAudioContext)();}catch{}}if(ac?.state==='suspended')ac.resume().catch(()=>{});recordings.prepare();}
function start(){
 if(!arcade.ready||active||starting)return;
 starting=true;unlock();teaFlow.warm().catch(()=>{});encounterFlow.warm().catch(()=>{});readyRobes();raw.clear?.();
 get('front').hidden=true;titleScreen.stop();
 if(startChapter){
  consumeChapterLink();saveChapter(startChapter);
  starting=false;active=true;get('hud').hidden=false;
  raw.clearActionEdges?.();loop.resumeChapter(startChapter);
  return;
 }
 const launchIntro=introLoader.open();
 const afterIntro=info=>{
  loadingChapter=true;get('level-card').hidden=false;
  setTimeout(()=>{
    loadingChapter=false;starting=false;active=true;entrance=.48;get('level-card').hidden=true;
    if(!info?.skipped&&info?.direction==='left'){s.player.face=-1;s.player.facing=-1;}
    raw.clearActionEdges?.();get('hud').hidden=false;c.focus({preventScroll:true});
    toast('ЗАПИСКА: «Пап, твой стакан у меня. Чайная в Чайна-тауне. — Сын»',5200);
  },1300);
 };
 launchIntro.then(({skipped})=>skipped?afterIntro({skipped:true}):intro.play({onDone:afterIntro}));
}
function statePhase(){return s.stage??s.mode??s.status??'playing';}
function setModal(phase){
 const modal=get('modal');const next=phase==='intermission';const done=['complete','finished','victory','won','win'].includes(phase),down=['dead','lost','gameover','defeat','retry'].includes(phase),paused=['pause','paused'].includes(phase)||s.paused===true;
 if(next)saveChapter(s.level+1);
 if(s.level===0&&(next||done)&&(teaFlow.playing||teaFlow.start()))return;
 if(done&&s.level===3)saveChapter(0);
 modal.dataset.familyTea=String(done&&s.level===3);
 modal.hidden=!(next||done||down||paused);
 if(modal.hidden)return;
 get('modal-tag').textContent=next?'УРОВЕНЬ '+String(s.level+1).padStart(2,'0')+' ПРОЙДЕН':done?(s.level===3?'ИСПЫТАНИЕ ЧАЕМ ПРОЙДЕНО':levelNames[s.level]+' ПРОЙДЕН'):down?'НЕ БЕДА':'ПЕРЕРЫВ';
 get('modal-title').textContent=next?(s.level===0?'Кружка на месте.':s.level===2?'Термос возвращён.':'Чай возвращён.'):done?'Чай на всех.':down?'Ещё раз?':'Пауза';
 get('modal-copy').textContent=next?'Дальше: '+levelNames[s.level+1].toLowerCase()+'.':done?'Кружка, заварка и термос снова на месте. Вся семья за одним столом.':down?'Нажми Start, чтобы повторить.':'На столе ещё тёплый чай.';
 get('resume').textContent=next?'СЛЕДУЮЩИЙ УРОВЕНЬ':done?'СЫГРАТЬ ЕЩЁ':down?'ПОВТОРИТЬ':'ПРОДОЛЖИТЬ';get('restart').hidden=!paused;
}
function updateHUD(q){
 pad.classList.toggle('connected',Boolean(q.connected));pad.textContent=q.connected?'● ГЕЙМПАД':'○ ГЕЙМПАД';
 if(!active)return;
 const pp=s.player||{},m=s.mug,done=s.boss?.defeated||s.boss?.surrendered;
 region.textContent=String((s.level||0)+1).padStart(2,'0')+' / '+levelNames[s.level||0];
 const pwr=pp.power||pp.powerTime||s.powerTime||0;
 objective.textContent=done?'Твой стакан на столе →':s.stage==='boss'?(s.boss?.mode==='recover'?'СЕЙЧАС: УДАР J / ЛКМ':s.boss?.pattern==='low-sweep'&&['windup','attack'].includes(s.boss.mode)?'ПРЫЖОК: ПРОБЕЛ':'УЙДИ С ЛИНИИ АТАКИ'):(pp.x||0)>CHINATOWN.gateX?'ЧАЙНАЯ ВПЕРЕДИ →':pwr||m?.collected||m?.taken?'Дойди до встречи →':'Найди стакан →';
 if(s.level===1){
  const b=s.boss;
  const hints={'market-toss':'ОТОЙДИ ОТ МЕТКИ','market-cart':'УЙДИ С ПУТИ ТЕЛЕЖКИ','market-scanner':'ОТОЙДИ ОТ КАССЫ','market-tags':'ВСТАНЬ МЕЖДУ МЕТКАМИ'};
  objective.textContent=done?'ЧАЙ У КАССЫ →':s.stage==='boss'?
    (['recover','stagger'].includes(b.mode)?'СЕЙЧАС: УДАР J / ЛКМ':['windup','attack'].includes(b.mode)?hints[b.pattern]??'УКЛОНИСЬ':'СЛЕДИ ЗА СЕСТРОЙ'):
    (pp.x>2200?'ЧАЙНЫЙ ОТДЕЛ →':'НАЙДИ СЕСТРУ →');
 }
 if(s.level===2){
  const b=s.boss;
  objective.textContent=done?'ТЕРМОС НА ЯЩИКЕ →':s.stage==='boss'?
    (['recover','stagger'].includes(b.mode)?'СЕЙЧАС: УДАР J / ЛКМ':b.mode==='windup'||b.mode==='attack'?
    (b.pattern==='dock-rush'?'ПЕРЕПРЫГНИ РЫВОК':'ПРЫЖОК ПРИ УДАРЕ О ЗЕМЛЮ'):'СЛЕДИ ЗА БРАТОМ'):
    ((pp.x||0)>2600?'БРАТ У ФОНАРЕЙ →':'НАЙДИ ТЕРМОС →');
 }
 if(s.level===3){
  const b=s.boss;
  objective.textContent=done?'ЧАЙ ДЛЯ ВСЕХ НА СТОЛЕ →':s.stage==='boss'?
    (['recover','stagger'].includes(b.mode)?'СЕЙЧАС: УДАР J / ЛКМ':b.mode==='windup'||b.mode==='attack'?
    (b.pattern==='garden-sweep'?'ПЕРЕПРЫГНИ ПОДСЕЧКУ':'УЙДИ С ЛИНИИ ПАРА'):'СЛЕДИ ЗА МАМОЙ'):
    ((pp.x||0)>2350?'МАМА НА ВЕРАНДЕ →':'К ЧАЙНОЙ ВЕРАНДЕ →');
 }
 if(s.level===0&&s.chapter<4){
  const w=s.streetWaves;
  if(m?.ready)objective.textContent='J / ЛКМ: выпить чай';
  else if(w?.mode==='combat')objective.textContent='СПАРРИНГ '+(w.index+1)+'/'+w.total+'  ·  ОСТАЛОСЬ '+w.remaining;
  else if(w?.mode==='done')objective.textContent='СЫН ЖДЁТ ВПЕРЕДИ →';
  else objective.textContent=(pp.x||0)<400?'← → ДВИЖЕНИЕ  ·  J / ЛКМ УДАР':'ДАЛЬШЕ →';
 }
 const hp=pp.hp??pp.health??5,max=pp.maxHp??pp.maxHealth??5,key=hp+'-'+max;
 if(hearts.dataset.key!==key){hearts.dataset.key=key;hearts.replaceChildren(...Array.from({length:Math.min(8,max)},(_,i)=>makeHeart(i<hp)));hearts.setAttribute('aria-label','Здоровье: '+hp+' из '+max);}
 const counters=get('snack-count'),snacks=s.snacks??{tea:0,bun:0};const labels=s.level===0?'ЧАЙ '+snacks.tea+' · БАО '+snacks.bun:s.level===1?'ЧЕКИ '+s.batteries:'ЗАПЧАСТИ '+s.batteries;if(counters.textContent!==labels)counters.textContent=labels;
 get('charge').hidden=!pwr;get('charge-bar').style.width=100*clamp(pwr/12,0,1)+'%';
 const st=statePhase()+'|'+s.paused+'|'+s.level;if(phase!==st){phase=st;setModal(statePhase());}
}
let viaUI=false;
function frame(timestamp){
 now=timestamp/1000;const dt=Math.min(.05,Math.max(0,last?now-last:0));last=now;
 flash=Math.max(0,flash-dt);kick=Math.max(0,kick-dt*42);entrance=Math.max(0,entrance-dt);
 const q=raw.sample();if(viaUI){q.startPressed=true;viaUI=false;}
 if(arcade.ready&&!active&&!starting&&(q.startPressed||q.jumpPressed)){start();q.startPressed=false;q.jumpPressed=false;q.jump=false;}
 if(starting&&q.startPressed){if(!loadingChapter)intro.skip();q.startPressed=false;}
 if(loadingChapter){q.startPressed=false;}else if(encounterFlow.playing){if(q.startPressed)encounterFlow.skip();}else if(marketFlow.playing){if(q.startPressed)marketFlow.skip();}else if(teaFlow.playing){if(q.startPressed)teaFlow.skip();}else if(active)loop.update(dt,q);recordings.ambience(active&&!s.paused&&!s.finished&&s.stage!=='encounter');updateHUD(q);render(now);requestAnimationFrame(frame);
}
function enterFullscreen(){
 const surface=document.querySelector('.game-shell');
 if(!document.fullscreenElement && typeof surface.requestFullscreen==='function'){
  try{const task=surface.requestFullscreen();if(task?.catch)task.catch(()=>{});}catch{}
 }
}
// Left click fires one punch only over the playable canvas, not UI overlays.
c.addEventListener('pointerdown', e=>{
 if(e.pointerType!=='mouse'||e.button!==0||!active||starting||loadingChapter||s.paused||s.finished||encounterFlow.playing||marketFlow.playing||teaFlow.playing||!get('modal').hidden)return;
 e.preventDefault();c.focus({preventScroll:true});raw.punchOnce();
});
get('play').addEventListener('click',()=>{if(!arcade.ready)return;enterFullscreen();start();});
get('pause').addEventListener('click',()=>{viaUI=true;c.focus({preventScroll:true});});
get('resume').addEventListener('click',()=>{if(['complete','finished','victory','won','win'].includes(statePhase()))loop.reset();else viaUI=true;c.focus({preventScroll:true});});
get('restart').addEventListener('click',()=>{loop.reset();c.focus({preventScroll:true});});
get('sound').onclick=()=>{unlock();
 if(get('front').hidden){muted=!muted;}else{
  titleSound=!titleSound;muted=!titleSound;
  if(titleSound){titleMusic.volume=.48;titleMusic.play().catch(()=>{});}else titleMusic.pause();
 }
 recordings.mute(muted);get('sound').setAttribute('aria-pressed',String(!muted));get('sound').innerHTML=muted?'✕ <span>БЕЗ ЗВУКА</span>':'♫ <span>ЗВУК</span>';};
get('full').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen?.();else enterFullscreen();};
const keys={ArrowLeft:'ArrowLeft',ArrowRight:'ArrowRight',KeyJ:'j',Space:' '};
const sendKey=(type,code)=>window.dispatchEvent(new KeyboardEvent(type,{bubbles:true,code,key:keys[code]}));
for(const bt of get('touch').querySelectorAll('button')){
 const code=bt.dataset.key;
 bt.onpointerdown=e=>{e.preventDefault();bt.setPointerCapture(e.pointerId);if(!active&&!starting)start();touchKeys.add(code);sendKey('keydown',code)};
 const up=e=>{e.preventDefault();if(touchKeys.delete(code))sendKey('keyup',code)};
 bt.onpointerup=bt.onpointercancel=bt.onlostpointercapture=up;
}
get('touch').hidden=!window.matchMedia('(any-pointer: coarse)').matches;
requestAnimationFrame(frame);
