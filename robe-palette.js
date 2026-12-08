/** Derive a costume variant without altering geometry, alpha or any pixel outside the cloth mask. */
const robeClamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const robeLuma=(x, stops, vals)=>{
 for(let i=1;i<stops.length;i++)if(x<=stops[i]){
   const f=robeClamp((x-stops[i-1])/(stops[i]-stops[i-1]),0,1);
   return vals[i-1]+f*(vals[i]-vals[i-1]);
 }
 return vals[vals.length-1];
};
function robeMorph(bits,w,h,r,fill,axis){
 const out=new Uint8Array(bits.length);
 const stride=axis?w:1, span=axis?h:w, lanes=axis?w:h;
 for(let lane=0;lane<lanes;lane++){
  const start=axis?lane:lane*w;
  let sum=0;
  for(let k=0;k<=r&&k<span;k++)sum+=bits[start+k*stride];
  for(let p=0;p<span;p++){
   out[start+p*stride]=fill?(sum>0?1:0):(sum===2*r+1?1:0);
   if(p-r>=0)sum-=bits[start+(p-r)*stride];
   if(p+r+1<span)sum+=bits[start+(p+r+1)*stride];
  }
 }
 return out;
}
function robeShape(bits,w,h,onePiece){
 const closing=robeMorph(robeMorph(robeMorph(robeMorph(bits,w,h,2,true,0),w,h,2,true,1),w,h,2,false,0),w,h,2,false,1);
 const n=bits.length,labels=new Uint32Array(n),q=new Int32Array(n);
 let best=0,bestSize=0,next=0;const sizes=[0];
 for(let seed=0;seed<n;seed++){
  if(!closing[seed]||labels[seed])continue;
  const label=++next;let s=0,e=0;labels[seed]=label;q[e++]=seed;
  while(s<e){
   const p=q[s++],x=p%w;let k;
   if(x>0 && closing[k=p-1]&&!labels[k]) {labels[k]=label;q[e++]=k;}
   if(x<w-1 && closing[k=p+1]&&!labels[k]) {labels[k]=label;q[e++]=k;}
   if(p>=w && closing[k=p-w]&&!labels[k]) {labels[k]=label;q[e++]=k;}
   if(p<n-w && closing[k=p+w]&&!labels[k]) {labels[k]=label;q[e++]=k;}
  }
  sizes[label]=e;if(e>bestSize){bestSize=e;best=label;}
 }
 if(bestSize<100)return new Uint8Array(n);
 const alive=new Uint8Array(n);
 let s=0,e=0;
 const min=Math.max(110,bestSize*.025);
 function add(k){const id=labels[k],garment=onePiece?id===best:id!==0&&sizes[id]>=min;if(!garment&&!alive[k]){alive[k]=1;q[e++]=k;}}
 for(let x=0;x<w;x++){add(x);add(n-w+x);}
 for(let y=1;y<h-1;y++){add(y*w);add(y*w+w-1);}
 while(s<e){
  const p=q[s++],x=p%w;
  if(x>0)add(p-1);if(x<w-1)add(p+1);if(p>=w)add(p-w);if(p<n-w)add(p+w);
 }
 for(let p=0;p<n;p++)alive[p]^=1;
 return alive;
}
/** Call after sourceImage has decoded. Returns a Canvas drawable like existing frames. */
export function recolourRobe(sourceImage,key){
 const son=key.startsWith('son-stage-');
 if(!son&&!key.startsWith('gi-dad-')&&!key.startsWith('gi-power-'))return sourceImage;
 const w=sourceImage.naturalWidth,h=sourceImage.naturalHeight,n=w*h;
 if(!n)return sourceImage;
 const out=document.createElement('canvas');out.width=w;out.height=h;
 const ctx=out.getContext('2d',{willReadFrequently:true});
 ctx.drawImage(sourceImage,0,0);
 const im=ctx.getImageData(0,0,w,h), d=im.data, candidate=new Uint8Array(n);
 for(let i=0,p=0;p<n;p++,i+=4){
  const r=d[i],g=d[i+1],b=d[i+2],z=.213*r+.715*g+.072*b;
  candidate[p]=d[i+3]>32&&(son?g-r>=-1&&b-r>=4&&b-g>=1&&z<153:g-r>=4&&b-r>=8&&b-g>=0&&z>58)?1:0;
 }
 const body=robeShape(candidate,w,h,son),near=robeMorph(robeMorph(body,w,h,2,true,0),w,h,2,true,1);
 const cloth=new Uint8Array(n);
 for(let i=0,p=0;p<n;p++,i+=4){
  const r=d[i],g=d[i+1],b=d[i+2],z=.213*r+.715*g+.072*b;
  const eligible=son?b-r>=1&&g-r>=-5&&z<160:g-r>=-1&&b-r>=3&&z>=44;
  cloth[p]=d[i+3]>0&&r-g<=10&&r-b<=7&&(body[p]&&eligible||near[p]&&candidate[p])?1:0;
 }
 const stops=son?[14,29,51,78,106,141]:[45,79,115,153,187,228];
 const vals=son?[82,132,180,216,240,251]:[22,31,43,55,72,105];
 for(let i=0,p=0;p<n;p++,i+=4){
  if(!cloth[p])continue;
  const r=d[i],g=d[i+1],b=d[i+2],z=.213*r+.715*g+.072*b,l=robeLuma(z,stops,vals),x=p%w;
  const blend=robeClamp((.69+.14*((x>0?cloth[p-1]:0)+(x<w-1?cloth[p+1]:0)+(p>=w?cloth[p-w]:0)+(p<n-w?cloth[p+w]:0)))*Math.min(1,d[i+3]/160),0,1);
  const target=son?[l+6,l+3,l]:[l*.77+6,l*.90+7,l*1.35+9];
  d[i]=r+(target[0]-r)*blend;d[i+1]=g+(target[1]-g)*blend;d[i+2]=b+(target[2]-b)*blend;
 }
 ctx.putImageData(im,0,0);
 Object.defineProperties(out,{complete:{value:true},naturalWidth:{value:w},naturalHeight:{value:h},src:{value:sourceImage.src},isRecolouredRobe:{value:true}});
 return out;
}
/** Warm phase-specific frames off the first paint. The original remains a safe fallback. */
export function warmRobePalette(frames){
 const keys=Object.keys(frames).filter(k=>/^(son-stage-|gi-dad-|gi-power-)/.test(k));
 const next=()=>new Promise(resolve=>typeof requestIdleCallback==='function'?requestIdleCallback(resolve,{timeout:160}):setTimeout(resolve,1));
 return (async()=>{
  for(const name of keys){
   const raw=frames[name];
   try{await raw.decode();await next();frames[name]=recolourRobe(raw,name);}catch{}
  }
 })();
}
