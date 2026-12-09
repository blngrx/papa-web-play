const duration=14.2;
const beats=[
 [0,2.7,'site','Супермаркет. Чайная полка.'],
 [2.7,5.6,'dad','Ты зачем чай забрала?'],
 [5.6,9.7,'sister','Смотри: чай подорожал. Акций нет. Покупать сейчас невыгодно.'],
 [9.7,12.1,'dad','Вот как. Ну, тогда держись.'],
 [12.1,14.2,'site','ДЕЛО № 02  ·  БИТВА ЗА ЧАЙ']
];
const assets={plate:'market-tea',choose:'market-sister-select',offer:'market-sister-show',ready:'market-sister-wind',idle:'market-sister-idle',dad:'dad-idle',dadL:'dad-run0',dadR:'dad-run2',guard:'dad-high-wind'};
const smooth=(a,b,t)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u);};
export function mountMarketEncounter(host,{onCue=()=>{}}={}){
 const section=document.createElement('section');
 section.className='train-encounter market-film';section.hidden=true;section.setAttribute('aria-label','Встреча с сестрой в супермаркете');
 section.innerHTML='<canvas aria-hidden="true" width="1280" height="720"></canvas><div class="market-slate">ГЛАВА 02 · ЧАЙНЫЙ ОТДЕЛ</div><p class="market-caption" aria-live="polite"></p><button class="train-skip" type="button">ПРОПУСТИТЬ СЦЕНУ</button>';
 host.append(section);
 const c=section.querySelector('canvas'),ctx=c.getContext('2d'),caption=section.querySelector('p');
 const art=Object.fromEntries(Object.entries(assets).map(([k,name])=>{const im=new Image();im.src='assets/'+name+'.webp?v=market-01';return [k,im];}));
 let raf=0,onDone=null,last=-1,playing=false,origin=0;
 function cell(key,x,y,h,mirror=false){const im=art[key];if(!im?.naturalWidth)return;const w=h*im.naturalWidth/im.naturalHeight;ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(mirror?-1:1,1);ctx.drawImage(im,-w/2,-h,w,h);ctx.restore();}
 function shape(x,y,w,h,fill){ctx.fillStyle=fill;ctx.fillRect(x,y,w,h);}
 function shadow(x,y,r){ctx.beginPath();ctx.ellipse(x,y,r,10,0,0,Math.PI*2);ctx.fillStyle='#19283765';ctx.fill();}
 function closeTea(){
  // Insert shot: the package stands on the shelf; the price is fixed to the rail.
  ctx.save();ctx.translate(850,396);
  shape(-168,-120,337,206,'#344e5f');shape(-163,-115,327,180,'#573e42');
  for(const [i,t] of ['#4c6756','#923f4d','#54657e'].entries()){
   const x=-130+i*94;shape(x,-84,73,125,t);shape(x+7,-78,58,18,'#eabb82');
   shape(x+14,-53,43,56,'#24394d');ctx.font='900 22px monospace';ctx.fillStyle='#ffdfa8';ctx.textAlign='center';ctx.fillText('ЧАЙ',x+35,-25);
   shape(x,37,73,5,'#f2bf8c');
  }
  shape(-164,42,328,18,'#ae8070');shape(-60,51,120,31,'#fee3ad');
  ctx.font='900 22px monospace';ctx.fillStyle='#512d3b';ctx.textAlign='center';ctx.fillText('549 ₽',0,74);
  ctx.restore();
 }
 function draw(t){
  const shot=t>=9.7?3:t>=7.4?2:t>=2.7?1:0;
  ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;
  shape(0,0,1280,720,'#423544');
  const plate=art.plate;
  if(plate.naturalWidth)ctx.drawImage(plate,0,0,1280,720);
  const dark=ctx.createLinearGradient(0,0,0,720);dark.addColorStop(0,'#1c243f4f');dark.addColorStop(.64,'#141a2200');dark.addColorStop(1,'#231d32e2');shape(0,0,1280,720,dark);
  ctx.save();
  if(shot===2){ctx.translate(-190,-64);ctx.scale(1.17,1.17);}
  const feet=602,sisX=883;
  if(shot===0){shadow(sisX,feet,59);cell(t<1.42?'choose':'offer',sisX,feet,365);}
  if(shot===1){
   const f=smooth(2.72,3.8,t),x=115+360*f;
   shadow(x,feet,70);shadow(sisX,feet,62);
   cell(f<.99?(Math.floor(t*9)%2?'dadL':'dadR'):'dad',x,feet,400);
   cell('offer',sisX,feet,365);
  }
  if(shot===2){
   shape(272,186,795,378,'#132534b9');closeTea();cell('offer',553,588,345);
  }
  if(shot===3){
   shadow(475,feet,70);shadow(sisX,feet,62);
   cell(t>11.30?'guard':'dad',475,feet,400);
   cell(t>11.65?'ready':'offer',sisX,feet,365);
  }
  ctx.restore();
  if(t>13.65)shape(0,0,1280,720,'rgba(24,22,32,'+smooth(13.65,14.2,t)+')');
 }
 function loop(now){
  if(!playing)return;
  const t=(now-origin)/1000;
  const ix=Math.max(0,beats.findIndex(([a,b])=>t>=a&&t<b));
  if(t>=duration){done();return;}
  if(ix!==last){last=ix;const [, ,who,words]=beats[ix];caption.dataset.speaker=who;caption.textContent=words;if(ix>0)onCue(['','step','paper','notice','set'][ix]);}
  draw(t);raf=requestAnimationFrame(loop);
 }
 function done(){
  if(!playing)return;
  playing=false;cancelAnimationFrame(raf);section.hidden=true;const f=onDone;onDone=null;f?.();
 }
 section.querySelector('button').onclick=done;
 return{section,ready:()=>Promise.all(Object.values(art).map(im=>im.decode())),play({onDone:next}){playing=true;onDone=next;last=-1;origin=performance.now();section.hidden=false;loop(origin);},skip:done};
}
