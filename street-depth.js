/** Chapter 1 painted street layers. Rendering only: no game state is written. */
export const STREET_DEPTH_RATES=Object.freeze({sky:.11,skyline:.31,facade:1,near:1.24});
export function createStreetDepth(url='assets/',getFacade=()=>null){
 const roofMask=new Image(), skyline=new Image();
 let starting=false, roofStrip=null;
 function ready(im){return im?.complete&&im.naturalWidth;}
 function prepareStrip(){
  if(roofStrip)return roofStrip;
  const facade=getFacade();
  if(!ready(facade)||!ready(roofMask)||facade.naturalWidth!==roofMask.naturalWidth)return null;
  try{
   const strip=document.createElement('canvas');strip.width=roofMask.naturalWidth;strip.height=roofMask.naturalHeight;
   const c=strip.getContext('2d');if(!c)return null;
   c.drawImage(facade,0,0,strip.width,strip.height,0,0,strip.width,strip.height);
   c.globalCompositeOperation='destination-in';c.drawImage(roofMask,0,0);
   c.globalCompositeOperation='source-over';roofStrip=strip;
   return strip;
  }catch{return null;}
 }
 function warm(){
  if(starting)return;
  starting=true;
  roofMask.src=url+'chinatown-roof-mask.png?v=depth-2';
  skyline.src=url+'chinatown-skyline.webp?v=depth-1';
 }
 const S=1800,PH=268;
 const sky=document.createElement('canvas');sky.width=S;sky.height=PH;
 const sc=sky.getContext('2d',{alpha:false});
 const night=sc.createLinearGradient(0,0,0,PH);night.addColorStop(0,'#1c254d');night.addColorStop(.55,'#263461');night.addColorStop(1,'#515473');sc.fillStyle=night;sc.fillRect(0,0,S,PH);
 // Sparse composed night cloud shapes, no wrapping or stroked background artifacts.
 const cloud=[[62,69,106],[283,37,163],[629,26,145],[812,87,98],[1107,44,121],[1424,27,99],[1640,77,102]];
 const poly=(ctx,p,fill)=>{ctx.beginPath();ctx.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)ctx.lineTo(p[i][0],p[i][1]);ctx.closePath();ctx.fillStyle=fill;ctx.fill();};
 for(const [x,y,a] of cloud){
  poly(sc,[[x,y],[x+a*.12,y-4],[x+a*.26,y-3],[x+a*.32,y-9],[x+a*.48,y-13],[x+a*.61,y-8],[x+a*.67,y-6],[x+a*.83,y-3],[x+a,y+1],[x+a*.79,y+6],[x+a*.36,y+6],[x+a*.19,y+3]],'#465382');
  poly(sc,[[x+a*.18,y],[x+a*.39,y-4],[x+a*.53,y-9],[x+a*.62,y-5],[x+a*.76,y-3],[x+a*.86,y]],'#57628e');
 }
 const mx=438,my=66,mr=20;
 const halo=sc.createRadialGradient(mx,my,2,mx,my,52);halo.addColorStop(0,'#ede1a852');halo.addColorStop(1,'#edd99900');sc.fillStyle=halo;sc.fillRect(mx-54,my-54,108,108);
 sc.fillStyle='#ffdc9a';sc.beginPath();sc.arc(mx,my,mr,0,Math.PI*2);sc.fill();sc.fillStyle='#e6bd84';for(const [dx,dy,rr] of [[-8,5,4],[4,-7,4],[7,7,5],[-5,-7,2],[-3,10,3]]){sc.beginPath();sc.arc(mx+dx,my+dy,rr,0,Math.PI*2);sc.fill();}
 for(const [x,y,z] of [[17,36,1],[202,104,2],[541,29,1],[589,83,1],[771,32,1],[925,47,2],[1057,30,1],[1239,17,1],[1479,53,2],[1730,22,1]]){sc.fillStyle=z===1?'#8190a8':'#a9a7aa';sc.fillRect(x,y,z,1);}
 const objects=[{x:210,width:107,kind:0},{x:1049,width:108,kind:1},{x:1910,width:97,kind:2},{x:2582,width:144,kind:0},{x:3387,width:119,kind:1},{x:4112,width:97,kind:2},{x:4570,width:108,kind:0}];
 function draw(ctx,cam,W,G,{reduced=false}={}){
  if(reduced)return false;
  warm();
  const facade=getFacade(),strip=prepareStrip();if(!strip||!ready(skyline))return false;
  const c=Math.max(0,cam), lerpSky=Math.min(sky.width-W,Math.round(c*STREET_DEPTH_RATES.sky));
  const l=Math.min(skyline.naturalWidth-W,Math.round(c*STREET_DEPTH_RATES.skyline));
  const x=Math.min(facade.naturalWidth-W,Math.round(c));
  ctx.save();ctx.imageSmoothingEnabled=false;
  ctx.drawImage(sky,lerpSky,0,W,PH,0,0,W,300);
  ctx.drawImage(skyline,l,0,W,280,0,0,W,307);
  // One fixed bottom edge: distant gaps open above but buildings and doors
  // are still at the original world x and the approved collision floor y.
  const over=12;
  const sy=strip.height,ty=Math.round(over+sy*(G-over)/facade.naturalHeight);
  ctx.drawImage(strip,x,0,W,sy,0,over,W,ty-over);
  ctx.drawImage(facade,x,sy,W,facade.naturalHeight-sy,0,ty,W,G-ty);
  ctx.restore();
  return true;
 }
 function near(ctx,cam,W,H,G,{reduced=false,boss=false}={}){
  if(reduced||boss||!roofStrip)return;
  // Sparse near-side silhouettes. Geographic anchors differ; no modulus/tiling.
  // Scissor guarantees scenery cannot cover anyone's feet, floor markers or attack cues.
  const top=G+48;
  ctx.save();ctx.beginPath();ctx.rect(0,top,W,H-top);ctx.clip();
  for(const p of objects){
   const x=Math.round(p.x-cam*STREET_DEPTH_RATES.near);
   if(x>W+12||x+p.width< -12)continue;
   const y=H-13,a=p.width;
   if(p.kind===0){
    poly(ctx,[[x-3,y+22],[x+a*.16,y+11],[x+a*.22,y-8],[x+a*.4,y-15],[x+a*.52,y-12],[x+a*.58,y-25],[x+a*.72,y-23],[x+a*.91,y-4],[x+a,y+13],[x+a,y+30]],'#202535dc');
    poly(ctx,[[x+a*.15,y+9],[x+a*.33,y-6],[x+a*.47,y-5],[x+a*.52,y+3],[x+a*.42,y+8]],'#465063aa');
    poly(ctx,[[x+a*.53,y+8],[x+a*.64,y-18],[x+a*.73,y-17],[x+a*.82,y-7],[x+a*.73,y+1]],'#4b5264b2');
   }else if(p.kind===1){
    poly(ctx,[[x+2,y+22],[x+a*.03,y+2],[x+a*.08,y-7],[x+a*.21,y-8],[x+a*.29,y-4],[x+a*.28,y+15],[x+a*.52,y+8],[x+a*.6,y+2],[x+a*.64,y-1],[x+a*.79,y+4],[x+a*.85,y+14],[x+a,y+22]],'#242634dc');
    poly(ctx,[[x+a*.06,y-5],[x+a*.17,y-14],[x+a*.25,y-11],[x+a*.26,y-6],[x+a*.21,y-2],[x+a*.08,y-2]],'#6c5763b8');
    poly(ctx,[[x+a*.6,y+4],[x+a*.66,y-2],[x+a*.78,y+2],[x+a*.79,y+8],[x+a*.72,y+11]],'#66596ebd');
   }else{
    poly(ctx,[[x,y+25],[x+a*.19,y+19],[x+a*.3,y-3],[x+a*.43,y-15],[x+a*.54,y-17],[x+a*.55,y-8],[x+a*.64,y-18],[x+a*.76,y-10],[x+a*.79,y+5],[x+a,y+23]],'#172e36dc');
    poly(ctx,[[x+a*.32,y+13],[x+a*.40,y-4],[x+a*.58,y-16],[x+a*.51,y-4],[x+a*.46,y+6]],'#425659bb');
    poly(ctx,[[x+a*.57,y+15],[x+a*.65,y-10],[x+a*.76,y-12],[x+a*.72,y-4],[x+a*.66,y+7]],'#435b5dbb');
   }
  }
  ctx.restore();
 }
 async function preload({manual=false}={}){warm();if(manual){for(const img of [roofMask,skyline]){if(!img.naturalWidth){const path=new URL(img.src);path.searchParams.set('retry',Date.now().toString(36));img.src=path.href;}}} await Promise.all([roofMask.decode(),skyline.decode()]);return true;}
 return Object.freeze({warm,preload,draw,near});
}
