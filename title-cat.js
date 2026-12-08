/** Original pixel silhouette and poses for the title's small shadow-black cat. */
export const CAT_TIMING=Object.freeze({
  arrives:1.65, looks:1.65, meow:2.05, meowEnds:2.37, shout:2.75, scurry:3.02, gone:3.80,
});
const ink='#121723',dark='#202735',fur='#303744',rim='#434754',lite='#575867';
const pupil='#f5cb6c',ear='#67535a';
const bounded=(n)=>Math.min(1,Math.max(0,n));
const smooth=n=>n*n*(3-2*n);
const lerp=(a,b,t)=>a+(b-a)*t;
const poly=(c,col,ps)=>{c.fillStyle=col;c.beginPath();c.moveTo(...ps[0]);for(const p of ps.slice(1))c.lineTo(...p);c.closePath();c.fill();};
const r=(c,col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
const heel=(c,x,y,foot,col)=>{
 const [fx,fy]=foot;
 const bend=[Math.round((x+fx)/2)+(fx>x?-1:1),Math.round((y+fy)/2)];
 poly(c,col,[[x-2,y],[x+2,y-1],[bend[0]+2,bend[1]],[fx+1,fy-2],[fx+3,fy-1],[fx+3,fy],[fx-2,fy],[bend[0]-1,bend[1]+1]]);
};
const steps=[
 {far:[[9,0],[24,-3]],near:[[8,-3],[26,0]],body:0},
 {far:[[13,0],[20,0]],near:[[12,-2],[21,0]],body:-1},
 {far:[[10,-3],[24,0]],near:[[8,0],[25,-3]],body:0},
 {far:[[8,-2],[27,0]],near:[[11,0],[24,-1]],body:-1},
];
function tail(c,wave,bristle=false){
 const h=bristle?4:0;
 const t=Math.round(wave);
 poly(c,ink,[[10,-12],[7,-10],[3,-12],[0,-16],[0,-20-h+t],[2,-22-h+t],[5,-22-h+t],[6,-20-h+t],[4,-18-h+t],[4,-16],[7,-14],[11,-15]]);
 r(c,rim,1,-20-h+t,2,2);
}
function face(c,x,y,{voice=false,blink=false,startle=false}={}){
 poly(c,ink,[[x,y+2],[x,y-6],[x+2,y-7],[x+5,y-3],[x+10,y-4],[x+12,y-8],[x+14,y-7],[x+15,y+1],[x+16,y+3],[x+17,y+5],[x+16,y+7],[x+11,y+9],[x+3,y+8],[x,y+5]]);
 poly(c,fur,[[x+2,y+2],[x+3,y-4],[x+6,y-2],[x+11,y-2],[x+13,y-5],[x+14,y+3],[x+16,y+4],[x+15,y+6],[x+11,y+8],[x+4,y+7]]);
 r(c,ear,x+12,y-5,1,3);
 r(c,rim,x+3,y-4,1,3);r(c,rim,x+11,y+3,2,1);
 if(blink)r(c,lite,x+12,y+2,2,1);
 else{r(c,pupil,x+12,y+1,2,startle?3:2);r(c,ink,x+13,y+1,1,1);}
 r(c,'#ad8380',x+16,y+4,1,1);
 if(voice){
  poly(c,ink,[[x+13,y+6],[x+16,y+5],[x+17,y+7],[x+15,y+10],[x+12,y+9]]);
  r(c,'#a17478',x+14,y+8,2,1);
 }
}
function walking(c,frame,wave,sprint=false){
 const q=steps[frame],y=q.body;
 tail(c,wave,sprint);
 heel(c,9,-9+y,q.far[0],ink);heel(c,24,-10+y,q.far[1],ink);
 poly(c,ink,[[5,-9+y],[6,-13+y],[10,-16+y],[15,-16+y],[22,-15+y],[25,-17+y],[29,-16+y],[31,-11+y],[28,-7+y],[23,-7+y],[21,-8+y],[13,-7+y],[8,-7+y]]);
 poly(c,fur,[[7,-11+y],[10,-15+y],[15,-15+y],[22,-14+y],[26,-16+y],[29,-14+y],[28,-9+y],[23,-8+y],[19,-9+y],[12,-8+y],[8,-8+y]]);
 poly(c,rim,[[9,-13+y],[12,-15+y],[17,-15+y],[21,-14+y],[16,-14+y],[12,-13+y]]);
 heel(c,10,-10+y,q.near[0],fur);heel(c,25,-10+y,q.near[1],fur);
 face(c,24,-14+y);
}
function planted(c,wave,voice,alert=false,blink=false){
 tail(c,wave,alert);
 heel(c,10,-9,[9,0],ink);heel(c,26,-9,[26,0],ink);
 poly(c,ink,[[5,-9],[6,-14],[10,-16],[15,-15],[19,-15],[24,-17],[29,-16],[30,-10],[28,-4],[25,-3],[22,-7],[14,-7],[10,-5],[6,-6]]);
 poly(c,fur,[[7,-11],[8,-14],[12,-15],[16,-14],[23,-15],[26,-16],[28,-13],[28,-9],[25,-5],[23,-7],[15,-8],[10,-7],[7,-8]]);
 r(c,rim,10,-14,5,1);r(c,rim,24,-15,3,1);
 heel(c,10,-9,[10,0],fur);heel(c,26,-9,[27,0],fur);
 face(c,24,alert?-17:-15,{voice,startle:alert,blink});
}
function airborne(c,wave){
 tail(c,wave,true);
 heel(c,10,-10,[7,-2],ink);heel(c,24,-11,[25,-3],ink);
 poly(c,ink,[[6,-9],[7,-14],[12,-19],[16,-20],[21,-18],[26,-17],[29,-18],[30,-11],[25,-8],[21,-9],[15,-9],[10,-6],[6,-7]]);
 poly(c,fur,[[8,-12],[11,-16],[15,-19],[19,-18],[23,-16],[27,-16],[28,-12],[25,-9],[18,-11],[13,-9],[9,-8]]);
 r(c,rim,14,-19,4,1);
 heel(c,10,-10,[11,-2],fur);heel(c,25,-10,[29,-4],fur);
 face(c,24,-16,{startle:true});
}
/**
 * Draws the cat with its feet centred at (x, groundY). Call each title RAF with
 * time in seconds relative to the cat beat. Caller can trigger foley at CAT_TIMING.
 */
export function drawTitleCat(ctx,{time=0,fromX,stoneX,exitX,groundY,scale=2}={}){
 const q=CAT_TIMING;
 if(!Number.isFinite(stoneX)||!Number.isFinite(groundY)||time<0||time>=q.gone)
  return {phase:'hidden',x:stoneX,visible:false};
 fromX=Number.isFinite(fromX)?fromX:stoneX-230;
 exitX=Number.isFinite(exitX)?exitX:fromX-60;
 const walkFace=fromX<=stoneX?1:-1,exitFace=exitX<=stoneX?-1:1;
 let x=stoneX,hop=0,facing=walkFace,phase;
 if(time<q.arrives){
  phase='walk';x=lerp(fromX,stoneX,smooth(bounded(time/q.arrives)));
 }else if(time<q.meow)phase='look';
 else if(time<q.meowEnds)phase='meow';
 else if(time<q.shout)phase='look';
 else if(time<q.scurry){
  phase='startle';
  const p=bounded((time-q.shout)/(q.scurry-q.shout));
  hop=18*4*p*(1-p);facing=p<.54?walkFace:exitFace;
  x=stoneX+exitFace*smooth(p)*11;
 }else{
  phase='scurry';facing=exitFace;
  const p=bounded((time-q.scurry)/(q.gone-q.scurry));
  x=lerp(stoneX+exitFace*11,exitX,1-(1-p)*(1-p));
 }
 ctx.save();
 ctx.translate(Math.round(x),Math.round(groundY-hop));
 ctx.scale((facing<0?-1:1)*scale,scale);
 ctx.translate(-20,0);
 const wave=Math.sin(time*7)*1.5;
 if(phase==='walk')walking(ctx,Math.floor(time*13)%4,wave);
 else if(phase==='scurry')walking(ctx,Math.floor((time-q.scurry)*23)%4,wave,true);
 else if(phase==='startle')airborne(ctx,wave);
 else planted(ctx,wave,phase==='meow'&&time<q.meow+.20,false,time>2.42&&time<2.48);
 ctx.restore();
 return {phase,x,visible:true,facing,groundY,hop};
}
