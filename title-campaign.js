import {CAT_TIMING,drawTitleCat} from './title-cat.js?v=campaign-01';
const poses=['idle','lunge','hair','comb'];
const CYCLE=13.8,CAT_AT=9.0;
const cap=(x,a,b)=>Math.max(a,Math.min(x,b));
function selection(t) {
 if(t<.65)return 'idle';
 if(t<3.25)return ['lunge','idle','arms','lunge','arms','hero'][Math.min(5,Math.floor((t-.65)/.44))];
 if(t<4.2)return 'hero';
 if(t<5.55)return Math.floor((t-4.2)/.32)%2?'hero':'hair';
 if(t<6.12)return 'hero';
 if(t<8.08)return Math.floor((t-6.12)/.40)%2?'hero':'comb';
 if(t<CAT_AT+CAT_TIMING.shout)return 'hero';
 if(t<CAT_AT+3.18)return 'roar';
 return 'hero';
}
export function mountCampaignTitle(front,{music,readyToSound,depth,background,onCue}){
 const canvas=front.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:false});
 const portrait=new Map(poses.map(p=>{const im=new Image();im.src='assets/title/dad-'+p+'.webp?v=campaign-01';return [p,im]}));
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const notes=[[CAT_AT+CAT_TIMING.meow,'title-cat-meow'],[CAT_AT+CAT_TIMING.shout,'title-dad-roar'],[CAT_AT+CAT_TIMING.scurry,'title-cat-run']];
 let raf=0,base=0,prior=-1,camera=0,aim=0,last=0,live=true;
 const W=canvas.width,H=canvas.height,G=625;
 const snap=n=>Math.round(n/3)*3;
 function poly(points,colour){ctx.fillStyle=colour;ctx.beginPath();for(const [i,p] of points.entries())i?ctx.lineTo(...p):ctx.moveTo(...p);ctx.closePath();ctx.fill();}
 function platform(dx){
  let x=dx+88,y=644;
  poly([[x,y],[x+42,y-34],[x+126,y-46],[x+345,y-49],[x+484,y-28],[x+617,y-13],[x+664,y+38],[x+566,718],[x+34,718]],'#282738');
  poly([[x,y],[x+42,y-34],[x+126,y-46],[x+345,y-49],[x+484,y-28],[x+617,y-13],[x+560,y+1],[x+374,y+13],[x+122,y+13]],'#70646b');
  poly([[x+54,y-30],[x+140,y-42],[x+333,y-44],[x+470,y-27],[x+386,y-17],[x+119,y-17]],'#978178');
  poly([[x+54,y+6],[x+179,y+15],[x+278,y+8],[x+328,y+32],[x+195,y+39],[x+78,y+37]],'#403c4b');
  poly([[x+341,y+14],[x+490,y+7],[x+562,y+9],[x+590,y+26],[x+475,y+44],[x+362,y+40]],'#4e444d');
  ctx.fillStyle='#be9070';for(const [ox,oy,w] of [[47,-23,54],[141,-37,37],[300,-41,53],[385,-33,34],[477,-21,56]])ctx.fillRect(x+ox,y+oy,w,3);
 }
 function show(t){
  const px=snap(-camera*.11);if(!depth.draw(ctx,Math.max(0,camera+68),W,G,{reduced:reduce.matches})){
    ctx.fillStyle='#241e2a';ctx.fillRect(0,0,W,H);
    if(background?.naturalWidth)ctx.drawImage(background,px-65,0,W+170,G);
  }
  ctx.fillStyle='#221e2c';ctx.fillRect(0,625,W,95);
  const dark=ctx.createLinearGradient(380,0,1200,0);dark.addColorStop(0,'#12101a00');dark.addColorStop(.58,'#12101a9c');dark.addColorStop(1,'#11101bee');
  ctx.fillStyle=dark;ctx.fillRect(0,0,W,H);
  const x=snap(camera*.29),stat=reduce.matches?'hero':selection(t);
  platform(x);
  const img=portrait.get(stat==='hero'||stat==='roar'?'idle':stat==='arms'?'lunge':stat);
  const safe=img?.naturalWidth?img:portrait.get('idle');
  if(safe?.naturalWidth){
   const syllable=stat==='roar'?Math.sin(cap((t-(CAT_AT+CAT_TIMING.shout))/.43,0,1)*Math.PI):0;
   const h=Math.round(567+syllable*13),w=Math.round(h*safe.naturalWidth/safe.naturalHeight);
   const cx=x+366,gy=624;
   ctx.fillStyle='#211c28a8';ctx.beginPath();ctx.ellipse(cx,gy-8,100,12,0,0,Math.PI*2);ctx.fill();
   if(syllable>.15){ctx.fillStyle='#ffcb73';ctx.fillRect(cx-13,gy-h-23,5,12);ctx.fillRect(cx+31,gy-h-9,11,4);ctx.fillRect(cx-36,gy-h-8,8,4);}
   ctx.imageSmoothingEnabled=false;ctx.drawImage(safe,Math.round(cx-w/2),gy-h,w,h);
  }
  if(!reduce.matches)drawTitleCat(ctx,{time:t-CAT_AT,fromX:68+x,stoneX:223+x,exitX:-65+x,groundY:626,scale:2});
 }
 function render(now){
  raf=0;if(!live||front.hidden||document.hidden)return;
  base||=now;let t=((now-base)/1000)%CYCLE;
  if(reduce.matches)t=4.0;
  const dt=last?Math.min(now-last,45):16;last=now;
  camera+=(cap((reduce.matches?0:Math.sin(t*.57)*46+aim),-65,82)-camera)*(1-Math.exp(-dt/240));
  if(t<prior)prior=-1;
  if(readyToSound?.()&&prior>=0&&t-prior<.45){for(const [at,key] of notes)if(prior<at&&t>=at)onCue?.(key);}
  show(t);prior=t;
  if(!reduce.matches)raf=requestAnimationFrame(render);
 }
 function sync(){if(raf)cancelAnimationFrame(raf);raf=0;last=0;if(live&&!front.hidden&&!document.hidden)raf=requestAnimationFrame(render);}
 function steer(e){if(e.pointerType==='touch'||reduce.matches)return;const b=front.getBoundingClientRect();aim=(e.clientX-b.left-b.width/2)/b.width*65;}
 function leave(){aim=0}
 front.addEventListener('pointermove',steer,{passive:true});front.addEventListener('pointerleave',leave);
 document.addEventListener('visibilitychange',sync);reduce.addEventListener?.('change',sync);
 return {
  ready({manual=false}={}){return Promise.all([...portrait.values()].map(im=>{
    if(manual&&!im.naturalWidth){const url=new URL(im.src);url.searchParams.set('retry',Date.now().toString(36));im.src=url.href;}
    return im.decode();
  }))},
  start:sync,
  stop(){live=false;if(raf)cancelAnimationFrame(raf);raf=0;music?.pause();front.removeEventListener('pointermove',steer);front.removeEventListener('pointerleave',leave);document.removeEventListener('visibilitychange',sync);reduce.removeEventListener?.('change',sync);},
 };
}
