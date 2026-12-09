const G=625,W=1280,H=720;
const names=['market-produce','market-staples','market-tea','market-checkout'];
const sections=['01  ·  ОВОЩИ И ФРУКТЫ','02  ·  БАКАЛЕЯ','03  ·  ЧАЙ И КОФЕ','04  ·  КАССЫ'];
const signBg=['#27685c','#304765','#324b64','#633c55'];
const signs=['СКИДКИ ДО 30%','2 ПО ЦЕНЕ 1','ЧАЙ БЕЗ АКЦИИ','КАССА № 4'];
const bound=(n,l,h)=>Math.max(l,Math.min(h,n));
const fill=(c,x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
const line=(c,pts,color,w=2)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=w;c.stroke();};
function oval(c,x,y,rx,ry,color){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=color;c.fill();}
function ticket(c,x,y,txt,{w=120,h=32,color='#ffdc7f',ink='#303241',angle=0}={}){
 c.save();c.translate(Math.round(x),Math.round(y));c.rotate(angle);
 fill(c,-w/2+3,4,w,h,'#101d2bb8');fill(c,-w/2,0,w,h,color);fill(c,-w/2,0,w,3,'#fff5bf72');
 c.textAlign='center';c.textBaseline='middle';c.font='900 '+Math.min(18,h*.62)+'px monospace';c.fillStyle=ink;c.fillText(txt,0,h*.54);c.restore();
}
export function supermarket(c,cam,time,images){
 c.save();c.imageSmoothingEnabled=false;
 const panel=1060;
 fill(c,0,0,W,H,'#283947');
 for(let i=0;i<4;i++){
  const x=i*panel-cam;if(x>W||x+panel<0)continue;
  const im=images[names[i]];
  if(im?.complete&&im.naturalWidth)c.drawImage(im,Math.round(x),0,panel+1,H);
  else{
   fill(c,x,0,panel+1,468,['#70998a','#7f8279','#6e938e','#918579'][i]);
   fill(c,x,459,panel+1,H-459,'#aba29a');
   for(let j=25;j<panel-100;j+=114)for(let k=0;k<4;k++){
    const y=188+62*k;fill(c,x+j,y-12,106,65,'#30464e');
    for(let n=0;n<5;n++)fill(c,x+j+5+n*19,y+((n+k)%3)*4,13,35-((n+k)%3)*4,['#cf9469','#d5a861','#6d9887','#9e5963'][(n+j+k)%4]);
    fill(c,x+j,y+35,106,6,'#ad9c84');
   }
  }
  if(i) {
    fill(c,x-3,0,11,483,'#273946');fill(c,x+1,0,3,480,'#e1d7bc81');
  }
  fill(c,x+34,122,264,37,'#192e3fc9');fill(c,x+34,122,5,37,'#e6be79');
  c.font='900 17px monospace';c.fillStyle='#fff4d5';c.textAlign='left';c.fillText(sections[i],x+50,146);
  ticket(c,x+panel*.75,148,signs[i],{w:172,h:29,color:i===2?'#f0dfab':'#ffd775',angle:i%2?.025:-.03});
 }
 // A single continuous walk plane across every art join.
 const g=c.createLinearGradient(0,480,0,720);
 g.addColorStop(0,'#a8a49900');g.addColorStop(.21,'#c7c1ade8');g.addColorStop(.64,'#aea5a0');g.addColorStop(1,'#655f6c');
 fill(c,0,480,W,240,g);
 for(let row=0;row<5;row++){
  const y=538+row*28,tw=135+row*21,leftShift=row%2?tw/2:0;
  for(let n=Math.floor((cam-leftShift)/tw)-1;n*tw+leftShift-cam<W;n++){
   const x=n*tw+leftShift-cam;
   fill(c,x,y,tw-2,26,(n+row)%3===0?'#ead6b622':'#eedcbe0a');
   line(c,[[x,y],[x-10,y+28]],'#4e50523a',2);
  }
  fill(c,0,y,W,1,'#f1dfc850');
 }
 // Hanging lane sign movement uses a different rate from the shelf art.
 const x=966-(cam*.72%1060);
 if(x>-50&&x<W+50){
   line(c,[[x,43],[x,77]],'#243640',3);
   ticket(c,x,75,'ЦЕНЫ ↑',{w:112,h:24,color:'#c56e51',ink:'#fff4d5',angle:.018*Math.sin(time*.7)});
 }
 c.restore();
}
const meat=[['oil','МАСЛО','1 790 ₽'],['cheese','СЫР','1 390 ₽'],['coffee','КОФЕ','2 490 ₽']];
export function grocery(c,a,time,images,projectile=false){
 const kind=meat.find(k=>k[0]===a.variant)??meat[0],x=a.x,y=a.y,im=images['market-foe-'+kind[0]],h=a.h;
 if(!projectile)oval(c,x,y,Math.min(41,h*.31),7,'#22263570');
 c.save();c.translate(Math.round(x),Math.round(y));
 const gait=projectile?0:Math.sin(time*(a.mode==='rush'?17:9)+(a.id??0));
 const roll=projectile?(a.age??time)*5:gait*(a.mode==='rush'?.09:.028);
 c.translate(0,-h/2);c.rotate(roll);c.translate(0,h/2);
 if(!projectile&&a.flash>0)c.filter='brightness(1.48)';
 if(im?.complete&&im.naturalWidth){const sw=h*im.naturalWidth/im.naturalHeight;c.imageSmoothingEnabled=false;c.drawImage(im,-sw/2,-h-(projectile?0:Math.abs(gait)*3),sw,h);}else ticket(c,0,-h,kind[1],{w:60,h:35});
 c.restore();
 if(!projectile&&!a.dead)ticket(c,x,y-h-23,kind[2],{w:73,h:21,color:a.mode==='charge'?'#ff8b67':'#ffdf83',angle:gait*.035});
}
function cart(c,x,y,dir,active){
 c.save();c.translate(x,y);c.scale(dir,1);
 oval(c,0,1,55,7,'#212a3c6b');
 line(c,[[-62,-67],[-46,-67],[-23,-11],[44,-11]],'#364450',7);
 line(c,[[-47,-64],[-40,-44],[50,-44],[43,-24],[-30,-22],[-47,-57]],'#fbc68a',5);
 fill(c,-37,-43,81,18,'#627c7a');fill(c,-35,-42,78,3,'#f6dab7');
 for(let i=-30;i<45;i+=11)fill(c,i,-39,3,13,'#b3c5b7');
 fill(c,-23,-58,17,14,'#dc9e51');fill(c,-2,-60,19,16,'#a95852');fill(c,22,-54,16,10,'#527d70');
 for(const k of [-20,36]){oval(c,k,-6,8,7,'#282d38');oval(c,k,-6,3,3,'#b1b8ae');}
 if(active)for(let i=0;i<3;i++)line(c,[[-62-i*11,-29+i*6],[-83-i*15,-29+i*6]],'#fff0be89',3);
 c.restore();
}
function lane(c,x0,x1,color,active,dir=1){
 const l=Math.min(x0,x1),w=Math.max(8,Math.abs(x0-x1));fill(c,l,G-9,w,13,color+(active?'b0':'78'));
 c.save();c.setLineDash([12,7]);line(c,[[l,G-9],[l+w,G-9]],color,2);c.restore();
 if(w>115)for(let x=l+21;x<l+w-15;x+=45)line(c,[[x-dir*7,G-28],[x,G-22],[x-dir*7,G-16]],color,3);
}
export function marketThreat(c,b){
 if(!b?.active||!['windup','attack'].includes(b.mode))return;
 const active=b.mode==='attack',u=active?bound(1-b.timer/(b.attackDuration||1),0,1):0,dir=b.facing||-1;
 const {laneStart:l,laneEnd:r}=b;
 if(!Number.isFinite(l+r))return;
 if(b.pattern==='market-cart'){
  lane(c,Math.min(l,r)-57,Math.max(l,r)+57,'#ffb162',active,dir);
  cart(c,active?b.marketCartX:l,G,dir,active);
 }else if(b.pattern==='market-scanner'){
  const rad=(r-l)/2,x=(l+r)/2,beat=b.lastBeat??-1,hot=active&&u>=.12&&u<=.62;
  oval(c,x,G-4,rad,hot?18:8,hot?'#ff947ca0':'#ffb6aa4c');
  for(const d of [-1,1])line(c,[[x+rad*d,G-24],[x+rad*d,G+2]],'#ffccb0',4);
  if(hot){for(const dy of [15,56,94])line(c,[[l+dy*.43,G-dy],[x,G-dy-8],[r-dy*.43,G-dy]],'#ff776a',5);}
  else for(let j=0;j<3;j++)fill(c,x-22+j*17,G-45,12,5,j<=beat?'#fff5cc':'#936d65');
 }else if(b.pattern==='market-tags'){
  for(const [i,z] of (b.marketZones??[]).entries()){
   const x=z.x,w=z.w,hot=active&&u>=.65&&u<=.92;
   fill(c,x-w/2,G-12,w,16,hot?'#f1936eaf':'#e6896890');
   for(let j=x-w/2+4;j<x+w/2-9;j+=12)line(c,[[j,G+3],[j+8,G-8]],'#ffe0b0',2);
   if(active){
    const t=bound(u/.68,0,1),y=166+(G-212)*t*t;
    line(c,[[x,y-52],[x,y-4]],'#ffdd976c',2);
    ticket(c,x,y,i===1?'АКЦИЯ?':'ЦЕНА ↑',{w:w*.83,h:31,color:hot?'#ff966a':'#ffe19f',angle:(i-1)*.08});
   }else line(c,[[x-9,G-29],[x,G-20],[x+9,G-29]],'#ffe0b0',3);
  }
 }else if(b.pattern==='market-toss'&&!active){
  oval(c,r,G-2,27,6,'#ffbf6a99');line(c,[[r-25,G-10],[r-25,G+3],[r+25,G+3],[r+25,G-10]],'#ffdfad',2);
 }
}
