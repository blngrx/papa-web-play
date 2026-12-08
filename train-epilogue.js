const AS='assets/';
const W=1400,H=788, END=19500;
const beats=[2850,12100,15000,END];
const clamp=x=>Math.max(0,Math.min(1,x)),e=(t,a,b)=>{let x=clamp((t-a)/(b-a));return x*x*(3-2*x)};
const media={wide:'ep2-study-wide.webp',bob:'ep2-pendulum.webp',table:'study-insert-plate.webp',face:'cutscene-reaction.webp',box:'ep2-tin.webp',lid:'ep2-lid.webp',grip:'ep2-grip.webp',glass:'ep2-glass.webp',reach:'ep2-reach.webp',paper:'ep2-paper.webp'};
export function mountTrainEpilogue(host,{onCue}={}){
 const scene=document.createElement('section');scene.hidden=true;scene.className='train-epi';scene.setAttribute('role','dialog');scene.setAttribute('aria-modal','true');scene.setAttribute('aria-label','Папа возвращается домой');
 scene.innerHTML='<canvas aria-hidden="true" width="'+W+'" height="'+H+'"></canvas><p class="train-dialogue" aria-hidden="true" hidden></p><span class="train-reader" role="status"></span><button class="train-skip" type="button">Пропустить эпилог</button>';
 host.append(scene);
 const canvas=scene.querySelector('canvas'),ctx=canvas.getContext('2d'), btn=scene.querySelector('button'),say=scene.querySelector('p'),reader=scene.querySelector('span'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const art=Object.fromEntries(Object.entries(media).map(([k,v])=>{let img=new Image();img.src=AS+v+'?v=stage-05-scenes-1';return [k,img]}));
 let running=false, raf=0, elapsed=0, callback=null, lastBeat='', start=0, cue=0;
 const cues=[[620,'clock'],[1620,'clock'],[4210,'glass-set'],[6480,'tin-grasp'],[8180,'tin-open'],[15200,'note']];
 function draw(k,...a){const im=art[k];if(im?.complete&&im?.naturalWidth)ctx.drawImage(im,...a);}
 function poly(color, points){ctx.beginPath();for(let i=0;i<points.length;i++){const [x,y]=points[i];i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.closePath();ctx.fillStyle=color;ctx.fill();}
 function ellipse(x,y,a,b,color){ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill();}
 function sleeve(im, edge, y, h, sh){
    if(edge<=0)return;
    const top=y+Math.max(3,h*.02), bottom=y+h*.85;
    ctx.save();ctx.beginPath();ctx.moveTo(-2,top-18);ctx.quadraticCurveTo(edge*.47,top-3,edge+3,top);ctx.lineTo(edge+3,bottom);ctx.quadraticCurveTo(edge*.45,bottom+1,-2,bottom+59);ctx.closePath();ctx.clip();
    // Tile the actual patterned cuff textile instead of stretching its flowers.
    const stride=h*.63, crop=Math.min(123,im.naturalWidth*.27);
    for(let i=0,x=edge-stride;x>-stride;i++,x-=stride){
     ctx.save();ctx.translate(x,top-23);
     if(i%2){ctx.translate(stride,0);ctx.scale(-1,1);}
     ctx.drawImage(im,4,sh,crop,im.naturalHeight*.73,0,0,stride+1,h+54);ctx.restore();
    }
    const shade=ctx.createLinearGradient(0,top,0,bottom+46);
    shade.addColorStop(0,'rgba(25,21,34,.10)');shade.addColorStop(.59,'rgba(25,21,34,0)');shade.addColorStop(1,'rgba(23,18,29,.46)');
    ctx.fillStyle=shade;ctx.fillRect(0,top-22,edge+4,h+66);ctx.restore();
 }
 function reach(x,y,w,h){
   const im=art.reach;
   if(im.complete&&im.naturalWidth){
    sleeve(im,x,y,h,12);
    ctx.drawImage(im,x,y,w,h);
   }
 }

 function drawLid(angle){
   // Anchor the entire panel to the same horizontal hinge axis; one physical axis.
   const x=625,y=448,b=380,backRise=-50,depth=73,L=176;
   const shift=94*Math.cos(angle)+24*Math.sin(angle), offsetY=depth*Math.cos(angle)-L*Math.sin(angle);
   const leftX=x+shift,leftY=y+offsetY;
   const frontW=b+39*Math.cos(angle), rightRise=backRise+6;
   poly('#382920',[[x,y],[x+b,y+backRise],[leftX+frontW,leftY+rightRise],[leftX,leftY]]);
   let im=art.lid;
   if(im.complete&&im.naturalWidth&&Math.abs(offsetY)>3){
     ctx.save();ctx.translate(x,y);
     ctx.transform((b+20)/im.naturalWidth,backRise/im.naturalWidth,shift/im.naturalHeight,offsetY/im.naturalHeight,0,0);
     ctx.drawImage(im,0,0);
     if(offsetY<0){ctx.globalCompositeOperation='source-atop'; /* decorative plate sits inside the rolled lip */ctx.globalCompositeOperation='source-over';}
     ctx.restore();
   }
   const gx=leftX+frontW*.50,topY=leftY+rightRise*.5;
   ctx.lineCap='round';ctx.lineWidth=7;ctx.strokeStyle='#4b3428';ctx.beginPath();ctx.moveTo(gx-20,topY+2);ctx.lineTo(gx+20,topY-2);ctx.stroke();ctx.lineWidth=3;ctx.strokeStyle='#c9a264';ctx.stroke();
   return [gx,topY];
 }
 // Sample the same note artwork on a flat, slanted surface below the front lip.
 function tinPaper(){
   const im=art.paper;
   if(!im.complete||!im.naturalWidth)return;
   ctx.save();ctx.beginPath();
   [[636,433],[996,397],[1134,449],[731,490]].forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
   ctx.closePath();ctx.clip();
   ctx.transform(1,-.078,.46,.39,772,439);
   ctx.fillStyle='rgba(25,16,12,.53)';ctx.fillRect(2,5,229,109);
   ctx.drawImage(im,0,0,229,109);
   ctx.restore();
 }
 function tin(angle,showPaper){
   draw('box',610,386,555,278);
   if(showPaper)tinPaper();
   // Lid and then the original hand are composited in front of the note.
   return drawLid(angle);
 }
 function seek(t){
   elapsed=Math.max(0,Math.min(END,t));t=elapsed;
   const rm=reduced.matches;
   let beat=t<beats[0]?'home':t<beats[1]?'tin':t<beats[2]?'react':'note';
   if(beat!==lastBeat){lastBeat=beat;scene.dataset.beat=beat;reader.textContent=beat==='note'?'Пап, чай я забрала. Твоя дочь.':'';}
   ctx.fillStyle='#17141b';ctx.fillRect(0,0,W,H);say.hidden=true;
   if(beat==='home'){
      draw('wide',0,0,W,H);
      // The clock body is a static photographic-derived plate; bob rotates at a fixed joint.
      ctx.save();ctx.translate(228,167);ctx.rotate(rm?0:.118*Math.sin(t*Math.PI/540));draw('bob',-24,-4,48,105);ctx.restore();
   }else if(beat==='tin'||beat==='note'){
      const z=beat==='note'?10000:t-beats[0];
      draw('table',0,0,W,H);
      if(beat==='note'){
        // Magnify the very same open tin and note rather than moving the note onto the felt.
        ctx.save();ctx.translate(700,430);ctx.scale(3.0,3.0);ctx.translate(-889,-460);
        draw('table',0,0,W,H);tin(2.01,true);ctx.restore();
      }else{
        ellipse(491,654,75,13,'rgba(22,33,28,.37)');
        ellipse(865,661,246,35,'rgba(19,38,27,.44)');
        const phase=rm?1:e(z,250,1370);
        const yy=409+52*phase,xx=207+31*phase;
        if(z<1540&&!rm){const grip=art.grip;
         if(grip.complete&&grip.naturalWidth){
          sleeve(grip,xx,yy+11,146,34);ctx.save();ctx.translate(xx,yy);ctx.scale(.39,.39);
          ctx.drawImage(grip,0,0);ctx.restore();
         }}
        else{
         draw('glass',407,461,140,190);
         if(z<2180&&!rm){
          const leave=e(z,1530,2140);
          reach(-34-350*leave,435-130*leave,415,191);
         }
        }
        const a=(rm?(z>5350?1:0):e(z,4050,5930))*2.01;
        const [gx,gy]=tin(a,a>.025);
        const approach=e(z,2710,3880),away=e(z,6180,7060);
        if(!rm&&z>2710&&z<7070){
         const offset=(1-approach+away)*290;
         const y=gy-63-(1-approach)*120-away*195;
         const x=gx-324-offset;
         reach(x,y,350,167);
        }
      }
   }else{
      draw('face',0,0,W,H);const z=t-beats[1], line='Чая нет.';
      say.textContent=rm?line:line.slice(0,Math.max(0,Math.floor((z-590)/53)+1));say.hidden=!say.textContent;
      if(z>=590&&reader.textContent!==line)reader.textContent=line;
   }
   const shade=rm?0:Math.max((1-e(t,0,470))*.83,e(t,18800,END)*.89);
   if(shade){ctx.fillStyle='rgba(23,20,27,'+shade+')';ctx.fillRect(0,0,W,H);}
 }
 function key(event){if(event.key==='Escape'||event.key===' '){event.preventDefault();event.stopImmediatePropagation();done(true);}}
 function done(skipped){if(!running)return;running=false;cancelAnimationFrame(raf);scene.hidden=true;document.removeEventListener('keydown',key,true);const fn=callback;callback=null;fn?.({skipped,elapsed});}
 function play({onDone}={}){if(running)return;running=true;callback=onDone;start=performance.now();cue=0;lastBeat='';scene.hidden=false;
   btn.focus({preventScroll:true});document.addEventListener('keydown',key,true);seek(0);
   const tick=now=>{seek(now-start);while(cue<cues.length&&cues[cue][0]<=elapsed){const [at,id]=cues[cue++];if(elapsed-at<135)onCue?.(id);}
        if(elapsed>=END)done(false);else raf=requestAnimationFrame(tick);};raf=requestAnimationFrame(tick);
 }
 btn.addEventListener('click',()=>done(true));
 return{ready:()=>Promise.all(Object.values(art).map(im=>im.decode().catch(()=>{const u=new URL(im.src,location.href);u.searchParams.set('retry',Date.now().toString(36));im.src=u.href;return im.decode();}))),play,skip:()=>done(true),seek,section:scene,duration:END};
}
