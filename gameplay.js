export const VIEW_W = 1280, VIEW_H = 720, LEVEL_W = 5600;
export const CHINATOWN = Object.freeze({width:LEVEL_W,encounterX:4570,bossX:5040,arenaLeft:4540,arenaRight:5210,gateX:4510,exitX:5275,finishX:5340,teaX:5390});
export const MARKET_SCALE=Object.freeze({dad:222,dadW:79,powered:246,poweredW:91,sister:205,sisterW:87});
export const SUPERMARKET=Object.freeze({width:4240,encounterX:3150,bossX:3530,arenaLeft:3090,arenaRight:3860,gateX:3120,exitX:3935,finishX:4000,teaX:4050});
export const CLOCK_CORRIDOR=SUPERMARKET; // Old map import remains valid during the visual migration.
export const MARKET_CART=Object.freeze({w:116,h:69});
export const SNOWY_DOCK=Object.freeze({width:4210,encounterX:3140,bossX:3530,arenaLeft:3050,arenaRight:3860,gateX:3110,exitX:3935,finishX:3990,teaX:4035});
export const DOCK_STOMP_RADIUS=168;
export const TEA_GARDEN=Object.freeze({width:4130,encounterX:3075,bossX:3490,arenaLeft:3035,arenaRight:3800,gateX:3050,exitX:3935,finishX:3900,teaX:4020});
export const GARDEN_STEAM=Object.freeze({spout:70,bottom:45,width:54,height:65,speed:370,life:.63});
export const GARDEN_SWEEP=Object.freeze({extension:55,width:64,height:45,travel:32});
const DT = 1 / 120, FLOOR = 625, MUG_DURATION = 12;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const approach = (n, to, delta) => n + clamp(to - n, -delta, delta);
const lerp = (a,b,t) => a+(b-a)*t;
const sign = (x, fallback=1) => Math.sign(x)||fallback;
const P = (x,y,w,h,oneWay = false,skin='deck') => ({x,y,w,h,oneWay,skin});
const LEVELS = [
  { id:'workshop', boss:'son', enemy:'sparrer', title:'Chinatown', hp:6, pace:1,
    pits:[], ledges:[], enemies:[704,1495,1732,2495,2690,3300,3490,4130,4350],
    rivals:['a','b','a','c','b','c','a','b','c'],
    waves:[{start:422,gate:1080},{start:1210,gate:1940},{start:2220,gate:2910},{start:3090,gate:3650},{start:3880,gate:4500}],
    mug:[2055,572], speed:56, text:'“I was keeping your mug safe, Dad.”', safe:[],
    markers:[{x:395,y:480,key:'punch'},{x:2055,y:478,key:'mug'},{x:4520,y:486,key:'boss'}] },
  { id:'market', boss:'sister', enemy:'grocery', title:'Supermarket', hp:7, pace:1, map:SUPERMARKET,
    pits:[], ledges:[], enemies:[515,894,1330,1770,2150,2480,2770],
    rivals:['oil','cheese','coffee','oil','coffee','cheese','oil'],
    mug:[2570,561], speed:67, text:'«Не по акции!»', safe:[1040,1950,2900] },
  { id:'dock', boss:'brother', enemy:'toolbox', title:'The Snowy Dock', hp:6, pace:1, map:SNOWY_DOCK,
    pits:[], enemies:[540,1050,1560,2040,2460,2780],
    ledges:[[710,515,263],[1215,486,215],[1800,520,265],[2312,515,199],[2715,522,230]],
    mug:[2440,468], speed:64, text:'УСПЕЕШЬ УВЕРНУТЬСЯ?', safe:[665,1170,1695,2220,2890] },
  { id:'garden', boss:'mum', enemy:'teapot', title:'The Tea Veranda', hp:6, pace:.95, map:TEA_GARDEN,
    pits:[], enemies:[540,1000,1510,1870,2390,2800],
    ledges:[[655,527,188],[1280,508,217],[2160,521,209],[2630,508,203]],
    mug:[2315,477], speed:61, text:'ЧАЙ СЕМЕЙНЫЙ. ПРАВИЛА — МАМИНЫ.', safe:[640,1210,1710,2230,2730] },
];
// Keep future routes in source; only independently reviewed chapters may be made public.
const PLAYABLE_LEVEL_COUNT=4;
const routeHints=[
 'Head to the tea table. Move, jump, then punch the faulty gadgets.',
 'Clear the walkway. Mind the gaps in the floor.',
 'Look for the mug with the built-in clock and torch.',
 'Meet the challenger at the tea table.',
 'Dodge the wind-up. Punch during the recovery.',
 'Join them for tea.',
 'Tea is served. Press Start for the next chapter.',
];
const workshopBeats = [
 {x:0,id:'learn',objective:'Move right. J to punch. Jump is optional.'},
 {x:422,id:'punch',objective:'Friendly sparring is optional.'},
 {x:1210,id:'workshop',objective:'Spar or keep walking.'},
 {x:1940,id:'mug',objective:'Want a power-up? Press J by the mug.'},
 {x:2220,id:'brawl',objective:'Follow the market toward the tea house.'},
 {x:3090,id:'alley',objective:'Walk through the side alley.'},
 {x:3880,id:'night-market',objective:'The night market leads to the tea house.'},
 {x:4500,id:'arena',objective:'The tea house is just ahead.'},
];
const marketRouteHints=[
 'Через магазин к чайному отделу. J или клик — удар.',
 'Обойди или разбей дорогие продукты.',
 'Чайный отдел дальше по проходу.',
 'Сестра у полки с чаем.',
 'Избегай опасных зон. Бей, пока сестра переводит дух.',
 'Забери чай.',
 'Чай найден. Дальше — следующий уровень.',
];
const stageNames=['route','route','route','route','boss','surrender','intermission'];
function levelPlatforms(level){
 const floor=[];
 let start=-200;
 for(const [left,right] of level.pits){floor.push(P(start,FLOOR,left-start,180,false,'floor'));start=right;}
 floor.push(P(start,FLOOR,(level.map??CHINATOWN).width+130-start,180,false,'floor'));
 return floor.concat(level.ledges.map(([x,y,w],i)=>P(x,y,w,i===2||i===6?26:34,true,i===2||i===6?'bridge':'shelf')));
}
function levelBatteries(level){
 return [{x:300,y:551},...level.ledges.map(([x,y,w],i)=>({x:x+w*(i%2?.63:.36),y:y-72})),{x:2850,y:551}];
}
export function createGame({ onEvent = () => {}, cinematicBoss=false }={}) {
  const s = {
    player: null, platforms: [], foes: [], pickups: [], snacks:{tea:0,bun:0}, mug: null, boss: null, particles: [],
    viewport: {w: VIEW_W, h: VIEW_H}, levelWidth: LEVEL_W, floorY: FLOOR, cameraX: 0,
    stage: stageNames[0], objective: routeHints[0], chapter:0, level:0, levelCount:PLAYABLE_LEVEL_COUNT, levelId:LEVELS[0].id, levelTitle:LEVELS[0].title, routeMarkers:[], streetWaves:null, beat:'', hazards:[], campaignElapsed:0,
    elapsed: 0, realTime: 0, started: false, paused: false, finished: false,
    hitstop:0, shake:0, pulse:0, impact:null, feedback: null, batteries:0, checkpoints: [],
    bossEncounterPending:false,bossEncounterPlayed:false, tea: {x: CHINATOWN.teaX, y:FLOOR, visible:false}, gate: {x:CHINATOWN.gateX, active:false},
    exit: {x:CHINATOWN.exitX, active: false}, deaths:0,
  };
  let map=CHINATOWN;
  let acc=0, jumpEdge=false,punchEdge=false,startEdge=false, lastInput = {}, prng;
  function emit(type, payload={}) { onEvent(type, {...payload, level:s.level, levelId:s.levelId, stage:s.stage, t:s.elapsed}); }
  function random() { prng=(Math.imul(prng,1664525)+1013904223)|0; return (prng>>>0)/4294967296; }
  function announce(text, kind='info', duration=2.2) {s.feedback={text,kind,ttl:duration,total:duration};}
  function stage(n) {
    if(n===s.chapter)return;
    s.chapter=n; s.stage=stageNames[n]; s.objective=s.level===0&&n<4?(workshopBeats.find(beat=>beat.id===s.beat)?.objective??routeHints[n]):(s.level===1?marketRouteHints[n]:routeHints[n]);
    emit('chapter',{chapter:n,objective:s.objective});
  }
  function freshPlayer(x=170) {
    const street=s.level===0;
    const market=s.level===1;
    const w=street?72:market?MARKET_SCALE.dadW:64,h=street?170:market?MARKET_SCALE.dad:132;
    return {x,y:FLOOR,vx:0,vy:0,w,h,baseW:w,baseH:h,powerW:street?94:market?MARKET_SCALE.poweredW:76,powerH:street?198:market?MARKET_SCALE.powered:165,face:1,facing:1,
      hp:5,maxHp:5,grounded:true,coyote:0.105,buffer:0,jumpAge:0,airtime:0,gait:0,walkPhase:0,
      pose:'idle',attack:null,wind:0,stun:0,invul:0,charge:0,power:0,maxPower:MUG_DURATION,
      powered:false,flash:0,combo:0,punchBuffer:0,checkpoint:x,squash:0,landed:0};
  }
  function freshBoss() {
    const l=LEVELS[s.level];
    return {kind:l.boss,x:map.bossX,y:FLOOR,w:l.boss==='brother'?91:l.boss==='son'?86:l.boss==='sister'?MARKET_SCALE.sisterW:77,h:l.boss==='son'?194:l.boss==='brother'?142:l.boss==='sister'?MARKET_SCALE.sister:134,vx:0,vy:0,hp:l.hp,maxHp:l.hp,
      facing:-1,face:-1,mode:'standby',timer:0,phase:0,active:false,surrendered:false,downTime:0,
      pattern:'',pose:'idle',openingHits:0,flash:0,grounded:true,hitThis:false,hazardMade:false};
  }
  function loadLevel(index, keepStarted=false) {
    const l=LEVELS[index];
    map=l.map??CHINATOWN;s.levelWidth=map.width;
    s.tea.x=map.teaX;s.gate.x=map.gateX;s.exit.x=map.exitX;
    s.streetWaves=null;
    s.level=index;s.levelId=l.id;s.levelTitle=l.title;s.routeMarkers=(l.markers??[]).map(o=>({...o}));s.beat=index===0?'learn':'';s.player=freshPlayer();s.platforms=levelPlatforms(l);
    s.foes=l.enemies.map((x,i)=>({kind:l.enemy,x,id:i,home:x,rest:i%2?70:55,hp:l.enemy==='toolbox'||l.rivals?.[i]==='coffee'||(index===0&&[4,8].includes(i))?2:1,pace:l.speed,variant:l.rivals?.[i]??'a',
      wave:l.waves?l.waves.findIndex(w=>x>=w.start&&x<w.gate):null,active:true,dormant:false,
      y:FLOOR,w:l.enemy==='toolbox'?84:67,h:l.enemy==='sparrer'?({a:145,b:151,c:157}[l.rivals?.[i]]??145):l.enemy==='toolbox'?77:l.enemy==='grocery'?({oil:115,cheese:82,coffee:106}[l.rivals?.[i]]??100):72,vx:0,vy:0,alive:true,dead:false,
      face:i%2?1:-1,facing:i%2?1:-1,stun:0,flash:0,phase:i*.7,telegraph:0,mode:'patrol',sparTimer:0}));
    s.snacks={tea:0,bun:0};s.pickups=levelBatteries(l).map((o,i)=>({...o,id:i,kind:'battery',taken:false,w:21,h:32}));
    s.mug={x:l.mug[0],y:l.mug[1],w:58,h:58,taken:false,kind:'mug',manual:index<=1,ready:false};
    s.boss=freshBoss();s.particles=[];s.hazards=[];s.cameraX=0;s.elapsed=0;s.realTime=0;
    s.started=keepStarted;s.paused=false;s.finished=false;s.hitstop=0;s.shake=0;s.pulse=0;s.impact=null;s.feedback=null;s.batteries=0;
    s.checkpoints=[];s.mugRecovered=false;s.bossEncounterPending=false;s.bossEncounterPlayed=false;s.tea.visible=false;s.exit.active=false;s.gate.active=false;s.deaths=0;
    s.chapter=0;s.stage=stageNames[0];s.objective=index===0?workshopBeats[0].objective:index===1?marketRouteHints[0]:routeHints[0];
    emit('levelStart',{title:l.title,enemy:l.enemy,boss:l.boss});
  }
  function reset() {
    jumpEdge=punchEdge=startEdge=false;lastInput={};prng=0x5ff0971;s.campaignElapsed=0;
    loadLevel(0);emit('reset');
  }
  function resumeChapter(index) {
    if(!Number.isInteger(index)||index<1||index>=PLAYABLE_LEVEL_COUNT)return false;
    jumpEdge=punchEdge=startEdge=false;loadLevel(index,true);return true;
  }
  function nextLevel() {
    if(s.level===PLAYABLE_LEVEL_COUNT-1){reset();return;}
    jumpEdge=punchEdge=false;loadLevel(s.level+1,true);
  }
  function burst(x,y,n,flavour,direction=0) {
    for(let i=0;i<n;++i){
      const vx=(random()-.5)*350+direction*170, vy=-90-random()*240, ttl=.25+random()*.42;
      s.particles.push({x,y,vx,vy,ttl,total:ttl,flavour,kind:flavour,size:2+random()*5,angle:random()*6.28});
    }
  }
  function overlaps(a,b,px=0,py=0) {
    return Math.abs(a.x-b.x)<(a.w+b.w)*.5+px && a.y>b.y-b.h-py && a.y-a.h<b.y+py;
  }
  function face(p,d) { p.face=d;p.facing=d; }
  function colliders() {
    const walls=[];
    if(s.gate.active)walls.push(P(s.gate.x-9,270,18,FLOOR-270,false,'gate'));
    if(s.exit.active)walls.push(P(s.exit.x,270,18,FLOOR-270,false,'gate'));
    const w=s.streetWaves;
    if(w&&(w.mode==='approach'||w.mode==='combat'))walls.push(P(w.gateX,w.gateTop,22,FLOOR-w.gateTop,false,'wave'));

    return walls;
  }
  function sweepBody(a,dt,gravity,allowWalls=true) {
    const beforeX=a.x, beforeY=a.y;
    a.vy=Math.min(1450,a.vy+gravity*dt);
    a.x=clamp(a.x+a.vx*dt,a.w*.5,map.width-a.w*.5);
    const walls=allowWalls?colliders():[];
    for(const f of walls) {
      if(a.y<=f.y || a.y-a.h>=f.y+f.h)continue;
      if(beforeX+a.w*.5<=f.x+.1 && a.x+a.w*.5>f.x){a.x=f.x-a.w*.5;a.vx=0;}
      if(beforeX-a.w*.5>=f.x+f.w-.1 && a.x-a.w*.5<f.x+f.w){a.x=f.x+f.w+a.w*.5;a.vx=0;}
    }
    a.y+=a.vy*dt;
    a.grounded=false;
    const inset=Math.min(12,a.w*.23);
    let landing=Infinity;
    if(a.vy>=0) for(const f of s.platforms) {
      const footLeft=a.x-a.w*.5+inset, footRight=a.x+a.w*.5-inset;
      if(footRight>f.x && footLeft<f.x+f.w && beforeY<=f.y+.35 && a.y>=f.y)landing=Math.min(landing,f.y);
    }
    if(landing<Infinity) {a.y=landing;a.vy=0;a.grounded=true;}
  }
  function checkpoint(x) {
    if(s.player.checkpoint>=x)return;
    s.player.checkpoint=x;s.checkpoints.push(x);
  }
  function respawn() {
    const cp=s.player.checkpoint, combat=s.boss.active&&!s.boss.surrendered;
    const previous=s.player;
    s.player=freshPlayer(cp);s.player.invul=1.35;
    s.player.power=previous.power;s.player.powered=previous.power>0;
    if(s.player.powered){s.player.w=s.player.powerW;s.player.h=s.player.powerH;}
    s.player.checkpoint=cp;
    s.cameraX=clamp(cp-400,0,map.width-VIEW_W);s.deaths++;
    if(combat){s.boss=freshBoss();s.hazards=[];s.exit.active=false;s.gate.active=false; stage(3);}
    announce('Back on your feet.', 'hurt',1.25);emit('respawn',{x:cp});
  }
  function hurt(src,reason) {
    const p=s.player;
    if(p.invul>0||p.charge>0||s.boss.surrendered)return;
    p.hp--;if(p.hp<=0){respawn();return;}
    p.invul=1;p.stun=.22;p.vx=sign(p.x-src,-p.facing)*360;p.vy=-410;p.grounded=false;
    p.attack=null;p.flash=.15;
    s.shake=.16;s.hitstop=.065;burst(p.x,p.y-70,11,'hurt');emit('hurt',{reason,x:p.x,y:p.y,hp:p.hp});
    announce('Ouch!', 'hurt', .65);
  }
  function collect(pickupIntent) {
    const p=s.player;
    for(const b of s.pickups)if(!b.taken&&(b.readyAt??0)<=s.elapsed&&Math.abs(p.x-b.x)<p.w*.5+18 && b.y>=p.y-p.h-12 && b.y<=p.y+13){
      b.taken=true;
      if(b.kind==='tea'||b.kind==='bun'){
        s.snacks[b.kind]++;
        const healed=b.kind==='tea'&&p.hp<p.maxHp;
        if(healed)p.hp++;
        burst(b.x,b.y,8,'coin');
        emit('pickup',{kind:b.kind,x:b.x,y:b.y,foeId:b.foeId,snacks:{...s.snacks},healed});
        if(healed)announce('Jasmine tea. +1 heart', 'pickup');
        continue;
      }
      s.batteries++;burst(b.x,b.y,8,'coin');emit('pickup',{kind:'battery',x:b.x,y:b.y,batteries:s.batteries});
      if(s.batteries%3===0 && p.hp<p.maxHp){p.hp++;announce('A spare battery. +1 heart', 'pickup');}
    }
    const m=s.mug;
    m.ready=!m.taken&&Math.abs(p.x-m.x)<p.w*.5+36&&m.y>=p.y-p.h-24&&m.y<=p.y+15;
    if(m.ready&&(!m.manual||pickupIntent)){
      m.taken=true;m.ready=false;p.charge=.48;p.vx=0;p.flash=.4;p.attack=null;p.punchBuffer=0;
      announce(s.level===1?'Сделаем перерыв на чай.':'It’s a mug. It’s a clock. It lights up.', 'power',2.4);
      emit('powerCharge',{x:m.x,y:m.y});burst(m.x,m.y,23,'power');
    }
  }
  function applyPower(dt) {
    const p=s.player;
    if(p.charge>0){
      p.charge=Math.max(0,p.charge-dt);
      if(!p.charge){
        p.power=MUG_DURATION;p.powered=true;p.h=p.powerH;p.w=p.powerW;p.invul=.68;
        s.pulse=.38;s.shake=.22;s.hitstop=.11;
        burst(p.x,p.y-80,38,'power');emit('powerStart',{x:p.x,y:p.y,timer:p.power});
      }
    }else if(p.powered){
      const prior=p.power;p.power=Math.max(0,p.power-dt);
      if(prior>=2&&p.power<2){emit('powerWarning',{x:p.x,y:p.y});s.pulse=.25;}
      if(!p.power){
        p.powered=false;p.h=p.baseH;p.w=p.baseW;
        emit('powerEnd',{x:p.x,y:p.y});announce('Torch off. Tea still on.', 'info', 1.65);
      }
    }
  }
  function groundStrike(p, a) {
    // Relative to actor feet and facing. A compact horizontal band, not the player body AABB.
    const tip = a.boosted?(a.low?[118,-56,18]:[121,-136,19]):(a.low?[100,-50,15]:[103,-119,17]);
    const market=s.level===1,scale=market?(a.boosted?1.24:1.30):1;
    const front = p.x + tip[0]*(market?1.27:1)*p.facing, back = p.x + (a.boosted?26:20)*scale*p.facing;
    const y = p.y + tip[1]*scale;
    a.tip={x:front,y};
    a.hitbox={left:Math.min(front,back),right:Math.max(front,back),top:y-tip[2]*scale,bottom:y+tip[2]*scale};
  }
  function impactAt(p,a,e,blocked=false) {
    // Stage zero's visual cue is clipped to the actual edge reached by the live fist.
    const hand=a.tip??{x:p.x+p.facing*110,y:p.y-p.h*.53};
    const hit = {x:clamp(hand.x,e.x-e.w*.5,e.x+e.w*.5), y:clamp(hand.y,e.y-e.h,e.y),
      direction:p.facing,boosted:a.boosted,low:a.low,blocked,target:e.kind,ttl:blocked?.11:.19};
    s.impact=hit;a.impact=hit;
    return hit;
  }
  function beginPunch(p) {
    const boosted=p.powered, follow=p.attack?.age>.19, street=s.level===0;
    // Once selected, the strike style cannot silently change midway through a fist animation.
    const market=s.level===1;
    const low=(street||market)&&s.foes.some(e=>{
      const dx=(e.x-p.x)*p.facing;
      return e.kind===(street?'sparrer':'grocery')&&!e.dead&&!e.dormant&&dx>=-12&&dx<(boosted?180:158)&&Math.abs(e.y-p.y)<76;
    });
    p.combo=follow?1:0;
    p.attack={age:0,phase:'windup',duration:street?(boosted?.277:.286):(boosted?.31:.33),
      windup:street?(boosted?.046:.056):(boosted?.063:.082),
      end:street?(boosted?.139:.128):(boosted?.164:.153),
      boosted,low,targets:new Set(),impact:null,number:p.combo+1};
    if(street||market)groundStrike(p,p.attack);
    p.punchBuffer=0;emit('punch',{x:p.x,y:p.y,direction:p.facing,boosted,low,combo:p.combo});
  }
  function hero(dt, input) {
    const p=s.player;
    const preGround=p.grounded, pickupIntent=punchEdge;
    p.invul=Math.max(0,p.invul-dt);p.stun=Math.max(0,p.stun-dt);p.flash=Math.max(0,p.flash-dt);
    p.landed=Math.max(0,p.landed-dt);p.squash=approach(p.squash,0,3*dt);
    p.buffer=Math.max(0,p.buffer-dt);p.punchBuffer=Math.max(0,p.punchBuffer-dt);
    if(jumpEdge){p.buffer=.15;jumpEdge=false;}
    if(punchEdge){if(!s.mug.manual||!s.mug.ready)p.punchBuffer=.18;punchEdge=false;}
    if(preGround)p.coyote=.105;else p.coyote=Math.max(0,p.coyote-dt);
    const canControl=p.stun<=0&&p.charge<=0&&!s.finished;
    if(canControl){
      if(p.buffer>0&&p.coyote>0){
        p.buffer=p.coyote=0;p.vy=s.level===0?(p.powered?-770:-735):(p.powered?-1070:-1000);p.grounded=false;p.jumpAge=0;p.squash=-.12;
        burst(p.x,p.y-4,9,'dust');emit('jump',{x:p.x,y:p.y,powered:p.powered});
      }
      const move=clamp(Number(input.move)||0,-1,1);
      const canPunch=!p.attack||p.attack.age>=p.attack.duration-.095;
      if(Math.abs(move)>.06 && (!p.attack || (p.punchBuffer>0&&canPunch)))face(p,sign(move,p.facing));
      if(p.punchBuffer>0&&canPunch)beginPunch(p);
      const desired=move*(p.powered?483:447);
      const ramp=move?(preGround?2400:1850):(preGround?2950:700);
      p.vx=approach(p.vx,desired,ramp*dt*(p.attack?.phase==='windup'?.72:1));
    }else if(p.charge>0) p.vx=approach(p.vx,0,2300*dt);
    else p.vx=approach(p.vx,0,450*dt);
    if(!p.grounded){
      p.jumpAge+=dt;
      if(!input.jump && p.vy< -365 && p.jumpAge>.095)p.vy=-365;
    }
    const vyBefore=p.vy;
    sweepBody(p,dt,2350);
    if(p.grounded && !preGround && vyBefore>210){
      p.landed=.10;p.squash=.16;burst(p.x,p.y-2,7,'dust');
      emit('land',{x:p.x,y:p.y,strength:vyBefore/1000});
    }
    if(p.y>VIEW_H+140){respawn();return;}
    const vel=Math.abs(p.vx);p.airtime=p.grounded?0:p.airtime+dt;
    if(p.grounded&&vel>30){p.gait=(p.gait+vel*dt/130)%1;p.walkPhase=Math.floor(p.gait*4);}
    if(p.attack){
      const a=p.attack;a.age+=dt;
      if(a.age>=a.duration)p.attack=null;
      else {
        a.phase=a.age<a.windup?'windup':a.age<a.end?'strike':'recovery';
        if(s.level<=1)groundStrike(p,a);
      }
    }
    p.pose=p.charge>0?'drink':p.stun>0?'hurt':p.attack?p.attack.phase:!p.grounded?(p.vy<=0?'jump':'fall'):p.landed>0?'land':vel>32?'run':'idle';
    collect(pickupIntent);
  }
  function sparrer(e,p,dt) {
    const dist=Math.abs(p.x-e.x), look=sign(p.x-e.x,e.facing);
    const wind=e.variant==='a'?.62:e.variant==='b'?.67:.72;
    const rush=e.variant==='a'?266:e.variant==='b'?292:306;
    e.sparTimer=Math.max(0,e.sparTimer-dt);
    if(e.mode==='charge'){
      e.vx=0;e.telegraph=1-e.sparTimer/wind;
      if(!e.sparTimer){e.mode='rush';e.sparTimer=.38;e.telegraph=0;emit('enemyRush',{x:e.x,y:e.y,kind:e.kind});}
    }else if(e.mode==='rush'){
      e.vx=e.facing*rush;
      if(!e.sparTimer){e.mode='recover';e.sparTimer=.78;e.vx=0;}
    }else if(e.mode==='recover'){
      e.vx=0;
      if(!e.sparTimer)e.mode='patrol';
    }else{
      e.mode='patrol';e.telegraph=0;
      if(dist<220 && Math.abs(p.y-e.y)<120 && e.grounded){
        face(e,look);e.mode='charge';e.sparTimer=wind;e.vx=0;
        emit('enemyWarn',{x:e.x,y:e.y,kind:e.kind,windup:e.sparTimer});
      }else{
        if(Math.abs(e.x-e.home)>=e.rest&&sign(e.x-e.home)===e.facing)face(e,-e.facing);
        e.vx=e.facing*e.pace;
      }
    }
  }
  function grocery(e,p,dt) {
    const wind={oil:.57,cheese:.47,coffee:.68}[e.variant],rush={oil:276,cheese:339,coffee:247}[e.variant];
    e.sparTimer=Math.max(0,e.sparTimer-dt);
    if(e.mode==='charge'){
      e.vx=0;e.telegraph=1-e.sparTimer/wind;
      if(!e.sparTimer){e.mode='rush';e.sparTimer=.40;e.telegraph=0;emit('enemyRush',{x:e.x,y:e.y,kind:e.kind});}
    }else if(e.mode==='rush'){
      e.vx=e.facing*rush;
      if(!e.sparTimer){e.mode='recover';e.sparTimer=.89;e.vx=0;}
    }else if(e.mode==='recover'){
      e.vx=0;
      if(!e.sparTimer)e.mode='patrol';
    }else if(e.grounded&&Math.abs(p.x-e.x)<182&&Math.abs(p.y-e.y)<106&&Math.abs(e.x-e.home)<156){
      face(e,sign(p.x-e.x,e.facing));e.mode='charge';e.sparTimer=wind;e.vx=0;
      emit('enemyWarn',{x:e.x,y:e.y,kind:e.kind,windup:wind});
    }else{
      if(Math.abs(e.x-e.home)>=e.rest&&sign(e.x-e.home)===e.facing)face(e,-e.facing);
      e.vx=e.facing*e.pace;
    }
  }
  function gadgets(dt) {
    const p=s.player;
    for(const e of s.foes){
      if(e.dormant)continue;
      if(e.dead){
        e.ttl-=dt;e.vx=approach(e.vx,0,465*dt);e.vy+=960*dt;e.x+=e.vx*dt;e.y+=e.vy*dt;
        continue;
      }
      e.phase+=dt;e.stun=Math.max(0,e.stun-dt);e.flash=Math.max(0,e.flash-dt);
      if(e.stun<=0&&e.kind==='sparrer')sparrer(e,p,dt);
      else if(e.stun<=0&&e.kind==='grocery')grocery(e,p,dt);
      else if(e.stun<=0){
        if(Math.abs(e.x-e.home)>=e.rest&&sign(e.x-e.home)===e.facing)face(e,-e.facing);
        e.mode='patrol';e.vx=e.facing*e.pace;
        if(e.kind==='clock'){e.mode='hover';e.y=FLOOR-95+Math.sin(e.phase*2.7)*57;}
        if(e.kind==='toolbox'){
          if(e.grounded && e.phase>1.24){e.phase=0;e.vy=-520;face(e,sign(p.x-e.x,e.facing));}
          if(e.phase>.83 && e.grounded){e.mode='coil';e.vx=0;}
        }
        if(e.kind==='teapot'){
          const cycle=e.phase%2.1;
          e.mode=cycle<.59?'charge':cycle<.91?'rush':'patrol';
          if(e.mode==='charge'){face(e,sign(p.x-e.x,e.facing));e.vx=0;}
          if(e.mode==='rush')e.vx=e.facing*250;
        }
      }else e.vx=approach(e.vx,0,670*dt);
      if(e.kind==='clock'&&!e.stun){e.x+=e.vx*dt;e.vy=0;}
      else sweepBody(e,dt,1800,false);
      if(e.y>730){e.y=FLOOR;e.x=e.home;e.vy=0;}
      if(e.kind==='sparrer'){
        const end=LEVELS[0].waves[e.wave]?.gate??2900;
        if(e.x>end-e.w*.5-10){e.x=end-e.w*.5-10;e.vx=0;}
        if(e.x<e.home-195){e.x=e.home-195;e.vx=0;}
      }
      if(e.stun<=0&&(e.kind!=='sparrer'&&e.kind!=='grocery'||e.mode==='rush')&&overlaps(p,e,-11,-5))hurt(e.x,e.kind);
    }
  }
  function hitTargets() {
    const p=s.player,a=p.attack;
    if(!a||a.phase!=='strike')return;
    const reach=s.level===1?(a.boosted?151:123):(a.boosted?142:110);
    const hits=e=>{
      if(a.hitbox){
        const {left,right,top,bottom}=a.hitbox;
        const half=e.w*.5;
        return Math.max(left,e.x-half)<Math.min(right,e.x+half) &&
          Math.max(top,e.y-e.h)<Math.min(bottom,e.y);
      }
      const dx=(e.x-p.x)*p.facing;
      return dx>=-e.w*.24 && dx<=reach+e.w*.5 && p.y>e.y-e.h-7 && p.y-p.h<e.y+9;
    };
    for(const e of s.foes) if(!e.dormant&&!e.dead&&e.stun<=0&&!a.targets.has(e.id)&&hits(e)){
      a.targets.add(e.id);e.hp-=a.boosted?2:1;e.flash=.22;e.stun=.3;
      if(e.kind==='sparrer'||e.kind==='grocery'){e.mode='recover';e.sparTimer=.54;e.telegraph=0;}
      e.vx=p.facing*(a.boosted?635:355);e.vy=a.boosted?-395:-265;
      if(e.hp<=0){
        e.dead=true;e.alive=false;e.ttl=.75;e.mode='broken';
        if(e.kind==='sparrer'){
          const kind=e.id%2===0?'tea':'bun', wave=LEVELS[0].waves[e.wave];
          const x=clamp(e.x,16,wave.gate-24),y=FLOOR-26;
          const item={id:'spar-'+e.id,foeId:e.id,kind,x,y,w:34,h:30,taken:false,readyAt:s.elapsed+.24};
          s.pickups.push(item);emit('lootDrop',{kind,x,y,foeId:e.id});
          announce('Good spar! Take a refreshment.', 'hit',.85);
        }else if(e.kind==='grocery'){
          const kind=e.id%2===0?'tea':'bun',x=clamp(e.x,16,map.encounterX-24),y=FLOOR-26;
          s.pickups.push({id:'grocery-'+e.id,foeId:e.id,kind,x,y,w:34,h:30,taken:false,readyAt:s.elapsed+.24});
          emit('lootDrop',{kind,x,y,foeId:e.id});announce('Цена сбита!', 'hit',.85);
        }else announce('Warranty expired.', 'hit',.85);
      }
      s.hitstop=a.boosted?.095:.068;s.shake=a.boosted?.24:.12;
      const impact=s.level<=1?impactAt(p,a,e):null;
      burst(impact?.x??e.x,impact?.y??e.y-35,a.boosted?26:15,'spark',p.facing);
      emit('hit',{kind:e.kind,x:e.x,y:e.y-40,broken:e.dead,boosted:a.boosted,impact});
    }
    const b=s.boss;
    if(!b.active||b.surrendered||a.targets.has('boss')||b.flash>0||!hits(b))return;
    a.targets.add('boss');
    if(!['recover','stagger'].includes(b.mode)||b.openingHits>=(b.kind==='sister'&&b.phase<3?1:2)){
      const impact=s.level<=1?impactAt(p,a,b,true):null;
      s.hitstop=.033;burst(impact?.x??b.x,impact?.y??b.y-92,8,'block',p.facing);emit('block',{x:b.x,y:b.y-85,impact});return;
    }
    const impact=s.level<=1?impactAt(p,a,b):null;
    b.openingHits++;b.hp=Math.max(0,b.hp-(a.boosted?2:1));b.flash=.20;b.x=clamp(b.x+p.facing*20,map.arenaLeft,map.arenaRight);
    b.mode='stagger';b.timer=b.kind==='son'?.49:.62;b.pose='stagger';s.hitstop=.09;s.shake=.19;
    burst(impact?.x??b.x,impact?.y??b.y-87,a.boosted?25:16,'spark',p.facing);
    emit('hit',{kind:b.kind,x:b.x,y:b.y-85,boss:true,hp:b.hp,boosted:a.boosted,impact});
    if(!b.hp){
      b.surrendered=true;b.mode='surrender';b.pose='surrender';b.timer=0;b.active=false;b.vx=0;
      s.exit.active=false;s.gate.active=false;s.tea.visible=true;s.hazards=[];stage(5);
      announce('All right, Dad. Tea break?', 'win',4.1);emit('bossDefeat',{x:b.x,y:b.y});
    }
  }
  function sonBoss(dt,p,b){
    const distance=Math.abs(p.x-b.x);
    const open=()=>{b.mode='approach';b.pose='run';b.timer=0;};
    if(b.mode==='intro'){b.pose='idle';face(b,sign(p.x-b.x,b.facing));if(b.timer<=0)open();return;}
    if(b.mode==='approach'){
      b.pose='run';face(b,sign(p.x-b.x,b.facing));
      if(distance>142){b.x=clamp(b.x+b.facing*Math.min(275*dt,Math.max(0,distance-133)),map.arenaLeft,map.arenaRight);return;}
      b.pattern=['flying-kicks','low-sweep','aerial-flip'][b.phase%3];
      const flip=b.pattern==='aerial-flip';
      b.mode='windup';b.pose='windup';b.timer=flip?.86:b.pattern==='flying-kicks'?.63:.76;
      b.laneStart=b.x;
      // The flip marks one landing point, locks it before the jump, and never tracks Dad in the air.
      b.laneEnd=clamp(flip?p.x:b.x+b.facing*(b.pattern==='flying-kicks'?285:174),map.arenaLeft,map.arenaRight);
      b.attackDuration=flip?.94:b.pattern==='flying-kicks'?.59:.45;b.lastBeat=-1;b.hitThis=false;
      emit('bossWarn',{x:b.x,y:b.y,boss:b.kind,pattern:b.pattern,laneStart:b.laneStart,laneEnd:b.laneEnd,duration:b.timer,beats:b.pattern==='flying-kicks'?3:1});return;
    }
    const cue={x:b.x,y:b.y,boss:b.kind,pattern:b.pattern,laneStart:b.laneStart,laneEnd:b.laneEnd};
    if(b.mode==='windup'){
      if(b.timer<=0){b.mode='attack';b.timer=b.attackDuration;b.pose=b.pattern==='aerial-flip'?'flip':b.pattern==='flying-kicks'?'jump':'strike';emit('bossAttack',{...cue,duration:b.timer,beats:b.pattern==='flying-kicks'?3:1});}
      return;
    }
    if(b.mode==='attack'){
      const fly=b.pattern==='flying-kicks', t=clamp(1-b.timer/b.attackDuration,0,1);
      if(b.pattern==='low-sweep'){
        const head=lerp(b.laneStart,b.laneEnd,clamp(t/.67,0,1));
        b.x=lerp(b.laneStart,b.laneEnd,clamp(t/.72,0,1)*.52);b.y=FLOOR;
        const left=Math.min(b.laneStart,head),right=Math.max(b.laneStart,head);
        if(t>=.22&&b.lastBeat<0){
          b.lastBeat=0;emit('bossBeat',{...cue,x:head,y:FLOOR,beat:1,beats:1});
          burst(head,FLOOR-4,9,'dust',b.facing);
        }
        // Ground lane only, without steering or body damage: a timely jump
        // clears it, or step behind the start / beyond the marked endpoint.
        if(t>=.22&&t<=.73&&!b.hitThis&&p.y>FLOOR-37&&p.x+p.w*.30>=left&&p.x-p.w*.30<=right){
          b.hitThis=true;hurt(head,b.pattern);
        }
        if(b.timer<=0){
          b.mode='recover';b.pose='recover';b.openingHits=0;b.vx=b.vy=0;b.y=FLOOR;b.timer=1.48;
          emit('bossRecover',{...cue,x:b.x,duration:b.timer});
        }
        return;
      }
      if(b.pattern==='aerial-flip'){
        const air=clamp(t/.83,0,1);
        b.x=lerp(b.laneStart,b.laneEnd,air*air*(3-2*air));b.y=FLOOR-Math.sin(Math.PI*air)*157;
        if(t>=.83&&b.lastBeat<0){
          b.lastBeat=0;b.pose='land';burst(b.x,FLOOR-2,10,'dust',0);
          emit('bossBeat',{...cue,x:b.x,y:FLOOR,beat:1,beats:1});
        }
        // No body hit aloft: jump the impact or step clear of the gold ring.
        if(t>=.83&&t<=.98&&!b.hitThis&&overlaps(p,{x:b.laneEnd,y:FLOOR,w:112,h:40})){b.hitThis=true;hurt(b.x,b.pattern);}
        if(b.timer<=0){
          b.mode='recover';b.pose='recover';b.openingHits=0;b.vx=b.vy=0;b.y=FLOOR;b.timer=1.58;
          emit('bossRecover',{...cue,x:b.x,duration:b.timer});
        }
        return;
      }
      b.x=lerp(b.laneStart,b.laneEnd,Math.min(1,t*1.12));b.y=FLOOR-(fly?Math.sin(Math.PI*t)*63:0);
      const windows=fly?[[.12,.28],[.39,.55],[.66,.86]]:[[.22,.72]];
      windows.forEach(([start,end],i)=>{
        if(t>=start&&b.lastBeat<i){b.lastBeat=i;emit('bossBeat',{...cue,x:b.x,y:b.y,beat:i+1,beats:windows.length});}
        if(t>=start&&t<=end&&!b.hitThis&&overlaps(p,{...b,x:b.x+b.facing*19,w:b.w+25,h:fly?112:145},0,-8)){b.hitThis=true;hurt(b.x,b.pattern);}
      });
      if(b.timer<=0){b.mode='recover';b.pose='recover';b.openingHits=0;b.vx=b.vy=0;b.y=FLOOR;b.timer=fly?1.38:1.10;emit('bossRecover',{...cue,x:b.x,duration:b.timer});}
      return;
    }
    if((b.mode==='recover'||b.mode==='stagger')&&b.timer<=0){b.phase++;open();}
  }
  function boss(dt) {
    const p=s.player,b=s.boss;
    if(!b.active||b.surrendered)return;
    for(const h of s.hazards){
      h.x+=h.vx*dt;h.ttl-=dt;
      if(h.kind==='market-product'){
        h.y+=h.vy*dt;h.vy+=h.gravity*dt;
        if(h.y>=FLOOR){h.ttl=0;burst(h.x,FLOOR-2,7,'dust');continue;}
      }
      if(overlaps(p,h,-3,-5)){h.ttl=0;if(b.kind==='mum')b.hitThis=true;hurt(h.x,h.kind);}
    }
    s.hazards=s.hazards.filter(h=>h.ttl>0&&h.x>(s.level===3?map.arenaLeft-200:s.level===1?map.arenaLeft-330:map.gateX)&&h.x<map.exitX+20);
    b.flash=Math.max(0,b.flash-dt);b.timer-=dt;
    if(b.kind==='son'){sonBoss(dt,p,b);return;}
    if(b.kind==='sister'){marketBoss(dt,p,b);return;}
    if(b.kind==='brother'){dockBoss(dt,p,b);return;}
    if(b.kind==='mum')gardenBoss(dt,p,b);
  }
  function gardenBoss(dt,p,b) {
    const steam=b.phase%2===1, duration=steam?.66:.43, wind=steam?1.00:.84;
    const cue=()=>({x:b.x,y:b.y,boss:b.kind,pattern:b.pattern,laneStart:b.laneStart,laneEnd:b.laneEnd,facing:b.facing});
    if(b.mode==='intro'){
      b.pose='idle';face(b,sign(p.x-b.x,b.facing));
      if(b.timer<=0){b.mode='approach';b.timer=.40;}
    }else if(b.mode==='approach'){
      b.pose='run';face(b,sign(p.x-b.x,b.facing));
      const d=Math.abs(p.x-b.x),reach=steam?190:109;
      if(d>reach)b.x=clamp(b.x+b.facing*Math.min(242*dt,Math.max(0,d-reach+5)),map.arenaLeft,map.arenaRight);
      if(d<=reach){
        b.mode='windup';b.pose='windup';b.timer=wind;b.startX=b.x;
        b.pattern=steam?'garden-steam':'garden-sweep';
        b.travelX=clamp(b.startX+b.facing*GARDEN_SWEEP.travel,map.arenaLeft,map.arenaRight);
        const model=steam?GARDEN_STEAM:GARDEN_SWEEP;
        b.laneStart=b.startX+b.facing*((steam?model.spout:model.extension)-model.width*.5);
        b.laneEnd=steam?clamp(b.startX+b.facing*(model.spout+model.speed*model.life),map.arenaLeft-200,map.exitX+20)+b.facing*model.width*.5:
          b.travelX+b.facing*(model.extension+model.width*.5);
        emit('bossWarn',{...cue(),duration:wind});
      }
    }else if(b.mode==='windup'){
      if(b.timer<=0){b.mode='attack';b.timer=duration;b.attackDuration=duration;b.hitThis=false;b.lastBeat=-1;
       b.pose='strike';emit('bossAttack',{...cue(),duration});}
    }else if(b.mode==='attack'){
      const t=clamp(1-b.timer/duration,0,1);
      const live=steam?t>=.20:t>=.16&&t<=.81;
      b.x=steam?b.startX:lerp(b.startX,b.travelX,Math.min(1,t/.68));b.y=FLOOR;
      if(live&&b.lastBeat===-1){
        b.lastBeat=1;emit('bossBeat',{...cue(),beat:1,beats:1});
        if(steam){
          const m=GARDEN_STEAM;
          const puff={kind:'steam',x:b.x+b.facing*m.spout,y:FLOOR-m.bottom,w:m.width,h:m.height,vx:b.facing*m.speed,ttl:m.life,facing:b.facing};
          s.hazards.push(puff);emit('bossHazard',{...puff,pattern:b.pattern});
        }else burst(b.x+b.facing*76,FLOOR-7,9,'dust',b.facing);
      }
      if(!steam&&live&&!b.hitThis){
        const m=GARDEN_SWEEP;
        if(overlaps(p,{x:b.x+b.facing*m.extension,y:FLOOR,w:m.width,h:m.height},0,-4)){b.hitThis=true;hurt(b.x,b.pattern);}
      }
      if(b.timer<=0){
        b.mode='recover';b.pose='recover';b.openingHits=0;b.y=FLOOR;b.timer=steam?1.88:1.57;
        emit('bossRecover',{...cue(),duration:b.timer});
      }
    }else if((b.mode==='recover'||b.mode==='stagger')&&b.timer<=0){
      b.phase++;b.mode='approach';b.pose='idle';b.timer=.32;
    }
  }
  function marketBoss(dt,p,b) {
    const patterns=['market-toss','market-cart','market-scanner','market-tags'];
    const pattern=patterns[b.phase%patterns.length],toss=pattern===patterns[0],cart=pattern===patterns[1],scanner=pattern===patterns[2],tags=pattern===patterns[3];
    const distance=Math.abs(p.x-b.x),reach=toss?274:cart?218:scanner?134:255;
    const wind=toss?.72:cart?.90:scanner?1.06:.93, duration=toss?.69:cart?.66:scanner?.41:.52;
    const cue=()=>({x:b.x,y:b.y,boss:b.kind,pattern:b.pattern,laneStart:b.laneStart,laneEnd:b.laneEnd,zones:b.marketZones,facing:b.facing});
    if(b.mode==='intro'){
      b.pose='idle';face(b,sign(p.x-b.x,b.facing));
      if(b.timer<=0){b.mode='approach';b.timer=.36;}
    }else if(b.mode==='approach'){
      b.pose='run';face(b,sign(p.x-b.x,b.facing));
      if(distance>reach){
        b.x=clamp(b.x+b.facing*Math.min(248*dt,Math.max(0,distance-reach+9)),map.arenaLeft,map.arenaRight);
      }
      if(distance<=reach||(b.timer<=-.55&&(b.x===map.arenaRight||b.x===map.arenaLeft)&&distance<=reach+115)){
        b.mode='windup';b.pose='windup';b.pattern=pattern;b.timer=wind;b.windDuration=wind;b.attackDuration=duration;
        b.hitThis=false;b.lastBeat=0;b.marketZones=[];b.marketCartX=null;
        if(toss){
          // The marked landing spot is committed before the throw.
          b.laneStart=b.x+b.facing*42;b.laneEnd=clamp(p.x,2700,map.width-50);
        }else if(cart){
          b.laneStart=b.x+b.facing*54;
          b.laneEnd=clamp(b.x+b.facing*360,2730,map.width-69);
          b.marketCartX=b.laneStart;
        }else if(scanner){
          b.laneStart=b.x-128;b.laneEnd=b.x+128;
        }else{
          const target=clamp(p.x,2760,map.width-170);
          b.laneStart=target-36;b.laneEnd=target+36;
          b.marketZones=[-180,0,180].map(d=>({x:target+d,w:60})).filter(z=>z.x>=2650&&z.x<=map.width-55);
        }
        emit('bossWarn',{...cue(),duration:wind,beats:scanner?3:1});
      }
    }else if(b.mode==='windup'){
      if(scanner){
        const beat=b.timer<=.38?2:b.timer<=.73?1:0;
        if(beat>b.lastBeat){b.lastBeat=beat;emit('bossBeat',{...cue(),beat,beats:3});}
      }
      if(b.timer<=0){
        b.mode='attack';b.timer=duration;b.pose='strike';
        emit('bossAttack',{...cue(),duration,beats:scanner?3:1});
      }
    }else if(b.mode==='attack'){
      const u=clamp(1-b.timer/duration,0,1);
      const strike=(x,hitbox)=>{
        if(!b.hitThis&&overlaps(p,hitbox,-4,-4)){b.hitThis=true;hurt(x,b.pattern);}
      };
      if(toss&&b.lastBeat===0){
        b.lastBeat=1;
        const air=.56,gravity=1270,y0=FLOOR-100,v0=(FLOOR-y0-.5*gravity*air*air)/air;
        const h={kind:'market-product',variant:['oil','cheese','coffee'][Math.floor(b.phase/4)%3],x:b.laneStart,y:y0,w:40,h:43,vx:(b.laneEnd-b.laneStart)/air,vy:v0,gravity,ttl:air+.03,facing:b.facing};
        s.hazards.push(h);emit('bossHazard',{...h,pattern:b.pattern});
        emit('bossBeat',{...cue(),beat:1,beats:1});
      }
      if(cart){
        b.marketCartX=lerp(b.laneStart,b.laneEnd,clamp(u*1.14,0,1));
        if(u>=.07&&u<=.89)strike(b.marketCartX,{x:b.marketCartX,y:FLOOR,w:MARKET_CART.w,h:MARKET_CART.h});
        if(u>=.88&&b.lastBeat===0){b.lastBeat=1;burst(b.marketCartX,FLOOR-4,10,'dust');emit('bossBeat',{...cue(),beat:1,beats:1});}
      }
      if(scanner&&u>=.12&&u<=.62){
        if(b.lastBeat===2){b.lastBeat=3;emit('bossBeat',{...cue(),beat:3,beats:3});}
        strike(b.x,{x:b.x,y:FLOOR-16,w:256,h:107});
      }
      if(tags&&u>=.65&&u<=.92){
        if(b.lastBeat===0){
          b.lastBeat=1;for(const z of b.marketZones)burst(z.x,FLOOR-3,6,'dust');
          emit('bossBeat',{...cue(),beat:1,beats:1});
        }
        for(const z of b.marketZones)strike(z.x,{x:z.x,y:FLOOR,w:z.w,h:152});
      }
      if(b.timer<=0){
        b.mode='recover';b.pose='recover';b.openingHits=0;b.y=FLOOR;b.timer=1.58;
        emit('bossRecover',{...cue(),duration:b.timer});
      }
    }else if((b.mode==='recover'||b.mode==='stagger')&&b.timer<=0){
      b.phase++;b.mode='approach';b.pose='idle';b.timer=.36;
    }
  }
  function dockBoss(dt,p,b) {
    const stomp=b.phase%2===1, duration=stomp?.64:.44, warn=stomp?.90:.83, landing=.80;
    const cue=()=>({x:b.x,y:b.y,boss:b.kind,pattern:b.pattern,laneStart:b.laneStart,laneEnd:b.laneEnd});
    if(b.mode==='intro'){
      b.pose='idle';face(b,sign(p.x-b.x,b.facing));
      if(b.timer<=0){b.mode='approach';b.timer=.36;}
    }else if(b.mode==='approach'){
      b.pose='run';face(b,sign(p.x-b.x,b.facing));
      const d=Math.abs(p.x-b.x);
      if(d>139)b.x=clamp(b.x+b.facing*Math.min(274*dt,Math.max(0,d-131)),map.arenaLeft,map.arenaRight);
      if(d<=139){
        b.mode='windup';b.pose=stomp?'stomp-windup':'rush-windup';b.timer=warn;
        b.startX=b.x;b.pattern=stomp?'dock-stomp':'dock-rush';
        b.laneStart=stomp?b.x-DOCK_STOMP_RADIUS:b.x;
        b.laneEnd=stomp?b.x+DOCK_STOMP_RADIUS:clamp(b.x+b.facing*244,map.arenaLeft,map.arenaRight);
        emit('bossWarn',{...cue(),duration:warn});
      }
    }else if(b.mode==='windup'){
      if(b.timer<=0){
        b.mode='attack';b.timer=duration;b.attackDuration=duration;b.hitThis=false;b.lastBeat=-1;
        b.pose=stomp?'jump':'strike';emit('bossAttack',{...cue(),duration});
      }
    }else if(b.mode==='attack'){
      const t=clamp(1-b.timer/duration,0,1);
      if(stomp){
        b.x=b.startX;
        b.y=FLOOR-Math.sin(Math.PI*Math.min(1,t/landing))*107;
        if(t>=landing&&b.lastBeat===-1){
          b.y=FLOOR;b.pose='stomp-land';b.lastBeat=1;
          burst(b.x,FLOOR-3,13,'dust',0);emit('bossBeat',{...cue(),beat:1,beats:1,radius:DOCK_STOMP_RADIUS});
          if(Math.abs(p.x-b.x)<DOCK_STOMP_RADIUS&&p.y>FLOOR-55){b.hitThis=true;hurt(b.x,b.pattern);}
        }
      }else{
        const q=1-Math.pow(1-t,1.34);b.x=lerp(b.startX,b.laneEnd,q);b.y=FLOOR;
        if(t>=.13&&b.lastBeat===-1){b.lastBeat=1;emit('bossBeat',{...cue(),beat:1,beats:1});}
        if(t>=.13&&!b.hitThis&&overlaps(p,{x:b.x+b.facing*8,y:FLOOR,w:86,h:78},0,-5)){
          b.hitThis=true;hurt(b.x,b.pattern);
        }
      }
      if(b.timer<=0){
        b.mode='recover';b.pose='recover';b.openingHits=0;b.y=FLOOR;b.timer=stomp?1.67:1.55;
        emit('bossRecover',{...cue(),duration:b.timer});
      }
    }else if((b.mode==='recover'||b.mode==='stagger')&&b.timer<=0){
      b.phase++;b.mode='approach';b.pose='idle';b.timer=.33;
    }
  }
  function world(dt) {
    const p=s.player,l=LEVELS[s.level];

    if(s.level===0&&s.chapter<4){
      const beat=workshopBeats.findLast(o=>p.x>=o.x);
      if(beat&&beat.id!==s.beat){
        s.beat=beat.id;s.objective=beat.objective;
        emit('routeBeat',{beat:beat.id,x:beat.x,objective:beat.objective});
      }
    }
    if(p.x>810&&s.chapter<1)stage(1);
    if(p.x>1450&&s.chapter<2)stage(2);
    if(p.x>2330&&s.chapter<3)stage(3);
    for(const x of (s.level===0?[1100,1960,2930,3670,4470]:l.safe))if(p.x>x+5&&p.y>565&&p.grounded) checkpoint(x);
    if(p.x>map.encounterX&&s.chapter<=3&&!s.boss.surrendered&&!s.bossEncounterPending){
      checkpoint(map.encounterX-34);
      if(s.level<=1&&cinematicBoss&&!s.bossEncounterPlayed){
        p.vx=0;p.vy=0;p.attack=null;p.pose='idle';
        s.bossEncounterPending=true;s.stage='encounter';s.objective=s.level===1?'Отец встретил сестру у полки с чаем.':'Dad reaches the tea house.';
        s.cameraX=clamp(p.x-VIEW_W*.40,0,map.width-VIEW_W);
        emit('bossEncounter',{x:p.x,y:p.y,boss:s.boss.kind});
      }else activateBossFight();
    }
    if(s.boss.surrendered&&p.x>map.finishX&&!s.finished){
      p.vx=0;p.attack=null;p.pose='idle';stage(6);
      const final=s.level===PLAYABLE_LEVEL_COUNT-1;
      if(final){s.stage='finished';s.objective='Tea is served for the whole family.';s.finished=true;p.power=0;p.powered=false;p.w=p.baseW;p.h=p.baseH;p.vy=0;}
      if(s.level===0)s.mugRecovered=true;
      announce(s.level===3?'Чай на всех. Вместе.':s.level===2?'Dad recovered his thermos.':s.level===1?'Dad recovered his tea.':'Tea is served. Take a breather.', 'win',8);
      if(!final)burst(s.tea.x,s.tea.y-96,35,'party');
      emit('finish',{x:s.tea.x,y:s.tea.y,batteries:s.batteries,elapsed:s.elapsed,final});
      emit('levelClear',{elapsed:s.elapsed,final});
      if(final)emit('campaignFinish',{elapsed:s.campaignElapsed});
    }
    const target=clamp(p.x-VIEW_W*(s.boss.active?.48:.40)+p.vx*.12,0,map.width-VIEW_W);
    s.cameraX=lerp(s.cameraX,target,1-Math.exp(-dt*5.2));
  }
  function activateBossFight(){
    s.gate.active=false;
    const b=s.boss;b.active=true;b.mode='intro';b.timer=1.14;b.pose='idle';
    stage(4);announce(LEVELS[s.level].text,'boss',2.45);emit('bossIntro',{x:b.x,y:b.y,boss:b.kind});
  }
  function beginBossFight(){
    if(!s.bossEncounterPending||s.stage!=='encounter')return false;
    s.bossEncounterPending=false;s.bossEncounterPlayed=true;
    jumpEdge=punchEdge=startEdge=false;
    activateBossFight();return true;
  }
  function fixed(dt,input) {
    if(s.bossEncounterPending){jumpEdge=punchEdge=startEdge=false;return;}

    if(startEdge){startEdge=false;if(s.finished||s.stage==='intermission'){nextLevel();return;}
      if(s.started){s.paused=!s.paused;emit('pause',{paused:s.paused});}
      else {s.started=true;emit('start');}
    }
    if(s.paused){jumpEdge=punchEdge=false;return;}
    if(!s.started&&(jumpEdge||punchEdge||input.move)){s.started=true;emit('start');}
    if(!s.started)return;
    s.realTime+=dt;s.hitstop=Math.max(0,s.hitstop-dt);s.shake=Math.max(0,s.shake-dt);s.pulse=Math.max(0,s.pulse-dt);
    if(s.feedback){s.feedback.ttl-=dt;if(s.feedback.ttl<=0)s.feedback=null;}
    if(s.impact){s.impact.ttl-=dt;if(s.impact.ttl<=0)s.impact=null;}
    for(const pt of s.particles){pt.ttl-=dt;pt.vy+=630*dt;pt.x+=pt.vx*dt;pt.y+=pt.vy*dt;pt.angle+=dt*4;}
    s.particles=s.particles.filter(pt=>pt.ttl>0);
    if(s.hitstop||s.finished||s.stage==='intermission')return;
    s.elapsed+=dt;s.campaignElapsed+=dt;
    hero(dt,input);applyPower(dt);hitTargets();gadgets(dt);boss(dt);world(dt);
    s.foes=s.foes.filter(e=>!e.dead||e.ttl>0);
  }
  function update(dt, input={}) {
    if(dt>1)dt/=1000; // Allow timestamp deltas in ms as well as renderer seconds.
    jumpEdge ||= Boolean(input.jumpPressed);
    punchEdge ||= Boolean(input.punchPressed);
    startEdge ||= Boolean(input.startPressed);
    lastInput=input;acc+=clamp(Number(dt)||0,0,.065);
    while(acc>=DT){acc-=DT;fixed(DT,lastInput);}
    return s;
  }
  reset();return { state:s,update,reset,beginBossFight,resumeChapter };
}
