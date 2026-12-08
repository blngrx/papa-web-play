const epiRoot='assets/';
const epiTime={table:3800,react:10600,note:13700,end:19100};
const eClamp=x=>Math.max(0,Math.min(1,x)), eRamp=(x,a,b)=>eClamp((x-a)/(b-a)), eSmooth=x=>x*x*(3-2*x);
const epiWalk=[0,1,2,3].map(n=>epiRoot+'dad-walk'+n+'.webp');
const epiStand=epiRoot+'dad-stand.webp', epiHand=[0,2,3,4].map(n=>epiRoot+'study-hand'+n+'.webp');
const svgOpen='<svg viewBox="0 0 1400 788" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">';
const glass='<g stroke="#242935" stroke-width="4" stroke-linejoin="round"><path fill="#c3cad0" d="M66 49q49-19 41 22-5 24-37 25l4-11q18-1 22-18 4-17-25-10z"/><path fill="#bbdce9" fill-opacity=".29" d="M9 10Q45-5 83 11L73 93Q45 109 19 94z"/><ellipse cx="46" cy="11" rx="37" ry="9" fill="#d0edfa" fill-opacity=".47"/><path fill="none" stroke="#edf9ff" stroke-width="3" d="M18 18l7 35m48-35-5 27"/><path fill="#636d79" d="M16 53q31 11 61-1l-5 42q-25 16-52 2z"/><path fill="#a3abb1" d="M15 54q32 10 64-2l-2 11q-33 10-60 1zM20 92q25 12 53-2l-1 9q-25 15-51 2z"/><path stroke="#d7dcdf" stroke-width="2.4" fill="none" d="M20 70q12-8 20 4t18 2q6-9 13-7M22 83q7 5 14-1t15 2q8 6 19-4"/><path fill="#bdc9ce" stroke-width="2" d="M46 69l7 7-7 9-7-8z"/><ellipse cx="46" cy="104" rx="29" ry="5" fill="#7d8a95"/></g>';
const tinStatic='<ellipse cx="793" cy="682" rx="248" ry="69" fill="#1b3634" opacity=".42"/><path d="M543 454L944 454 1041 538 1025 660 602 660 527 578Z" fill="#41413d" stroke="#242232" stroke-width="8" stroke-linejoin="round"/><path d="M596 539H1041l-16 121H602Z" fill="#945741" stroke="#242232" stroke-width="7"/><path d="M527 578l16-124 53 85 6 121z" fill="#673f3b" stroke="#242232" stroke-width="7"/><path d="M537 455l408-1 96 84H595z" fill="#c8aa79" stroke="#242232" stroke-width="7"/><path d="M561 467h377l66 59H606z" fill="#32313b"/><path d="M562 467h376l-20 23H594z" fill="#64606a"/><path d="M594 490h324l86 36H606z" fill="#77736f"/><path d="M629 501h290l39 13H637z" fill="#8a8377"/><path d="M607 559H1026l-9 87H611z" fill="none" stroke="#d0ad78" stroke-width="3"/><path d="M619 568H1016l-7 67H623z" fill="none" stroke="#66393b" stroke-width="4" stroke-dasharray="11 4"/><text x="814" y="622" text-anchor="middle" fill="#ffe2a8" stroke="#472b31" stroke-width="2.5" paint-order="stroke" font-family="Georgia,serif" font-size="49" font-weight="800" letter-spacing="10">ЧАЙ</text><path d="M611 454h53m191 0h54" stroke="#e3c18a" stroke-width="9"/><path d="M615 454h45m198 0h46" stroke="#36323a" stroke-width="2"/>';
const note='<g transform="translate(165 548) rotate(-8 185 85)"><path d="M9 14L371 9 377 179 6 185Z" fill="#173931" opacity=".65"/><path d="M0 0L363 -6 367 160 0 177Z" fill="#e1c399" stroke="#684841" stroke-width="4"/><path d="M10 15L346 9M12 154L350 143M69 61l120-9m-119 24 200-13m-198 30 88-6m38 19 64-4" stroke="#ae8063" stroke-width="3" opacity=".76"/></g>';
const noteClose='<g transform="translate(345 286) rotate(-5 342 140)"><path d="M9 24L698 10 711 346 7 367Z" fill="#193633" opacity=".7"/><path d="M0 0L677 -8 688 321 0 347Z" fill="#f4dfb1" stroke="#684841" stroke-width="7"/><path d="M18 31L658 20M20 309L666 292" stroke="#ae8063" stroke-width="3"/><text x="58" y="129" font-size="62" font-family="Georgia,serif" font-style="italic" fill="#482e30">Пап, чай я забрала.</text><text x="300" y="243" font-size="59" font-family="Georgia,serif" font-style="italic" fill="#482e30">Твоя дочь</text></g>';
export function mountTrainEpilogue(host,{onCue}={}){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const scene=document.createElement('section');scene.className='train-epi';scene.hidden=true;scene.setAttribute('role','dialog');scene.setAttribute('aria-modal','true');scene.setAttribute('aria-label','Папа возвращается домой');
 const qs=(p,sel)=>p.querySelector(sel);
 function shot(src,overlay){
  const node=document.createElement('figure');node.hidden=true;node.innerHTML='<img class="train-epi-bg" alt="" src="'+epiRoot+src+'">'+(overlay||'');scene.append(node);return node;
 }
 const home=shot('study-entry-plate.webp',svgOpen+'<g id="g-carry">'+glass+'</g></svg><img class="train-actor" alt="">');
 const actor=qs(home,'.train-actor');const carried=qs(home,'#g-carry');home.insertBefore(actor,qs(home,'svg'));
 const table=shot('study-insert-plate.webp',svgOpen+note+'<g id="g-set" transform="translate(393 493) scale(1.37)">'+glass+'</g>'+tinStatic+'<path id="t-lid" stroke="#352936" stroke-width="9" stroke-linejoin="round"/><path id="t-lid-in" fill="none" stroke-width="4"/><path id="t-latch" stroke="#332633" stroke-width="12" stroke-linecap="round"/><path id="t-latch-hi" stroke="#d3ae79" stroke-width="5" stroke-linecap="round"/><defs><pattern id="fabric" patternUnits="userSpaceOnUse" width="28" height="28"><rect width="28" height="28" fill="#333f5b"/><path fill="#d97d61" d="M14 7l4 4 4 3-4 3-4 4-3-4-4-3 4-3z"/><circle cx="14" cy="14" r="2" fill="#f0c996"/></pattern></defs><path id="t-fabric" fill="url(#fabric)" stroke="#252331" stroke-width="5"/></svg><img class="train-hand" alt="">');
 const fabric=qs(table,'#t-fabric'), setGlass=qs(table,'#g-set');
 const lid=qs(table,'#t-lid'), lidIn=qs(table,'#t-lid-in'), latch=qs(table,'#t-latch'), latchHi=qs(table,'#t-latch-hi'), hand=qs(table,'.train-hand');
 const react=shot('cutscene-reaction.webp','<p class="train-dialogue" aria-hidden="true"></p>');
 const paper=shot('study-insert-plate.webp',svgOpen+'<g opacity=".82" transform="translate(625 140) scale(.43)">'+tinStatic+'<path d="M543 455H945l23-157H588z" fill="#baa381" stroke="#242232" stroke-width="9"/></g><g transform="translate(1030 432) scale(1.38)">'+glass+'</g>'+noteClose+'</svg>');
 const dialogue=qs(react,'.train-dialogue');
 const shade=document.createElement('div');shade.className='train-shade';scene.append(shade);
 const reader=document.createElement('p');reader.className='train-reader';reader.setAttribute('role','status');scene.append(reader);
 const skipBtn=document.createElement('button');skipBtn.type='button';skipBtn.textContent='Пропустить эпилог';skipBtn.className='train-skip';scene.append(skipBtn);host.append(scene);
 for(const src of [...epiWalk,epiStand,...epiHand])new Image().src=src;
 let current=-1,elapsed=0,raf=0,active=false,finishCallback,clockStart,sound=0;
 const cues=[[1050,'foot'],[1670,'foot'],[2320,'foot'],[2980,'foot'],[4640,'glass-set'],[6480,'tin-grasp'],[7810,'tin-open'],[13830,'note']];
 const setSrc=(img,src)=>{if(img.getAttribute('src')!==src)img.src=src};
 function seek(t){
   elapsed=Math.max(0,Math.min(epiTime.end,t));t=elapsed;
   const beat=t<epiTime.table?0:t<epiTime.react?1:t<epiTime.note?2:3;
   if(beat!==current){[home,table,react,paper].forEach((el,k)=>el.hidden=k!==beat);current=beat;scene.dataset.beat=['home','tin','react','note'][beat];reader.textContent=beat===3?'Пап, чай я забрала. Твоя дочь.':'';}
   const rm=reduced.matches;
   if(beat===0){
    const moving=t>=740&&t<3350, cx=rm?907:96+780*eRamp(t,740,3350);
    const frame=moving?Math.floor((t-740)/190)%4:0;
    setSrc(actor,!rm&&moving?epiWalk[frame]:epiStand);actor.style.left=(cx/14-10)+'%';
    const wrist=[[110,0],[106,-7],[102,-12],[108,-5]][frame];
    carried.setAttribute('transform','translate('+(cx+wrist[0]-22)+' '+(546+wrist[1])+') scale(.58)');
   }
   if(beat===1){
    const z=t-epiTime.table;
    const theta=(rm?(z>4200?1:0):eSmooth(eRamp(z,2760,4260)))*2.12;
    const left=543+50*Math.cos(theta)+28*Math.sin(theta),right=944+90*Math.cos(theta),fy=454+84*Math.cos(theta)-174*Math.sin(theta);
    lid.setAttribute('d','M543 454H944L'+right+' '+fy+'H'+left+'Z');lid.setAttribute('fill',theta>0.63?'#c2a887':'#a66e54');
    lidIn.setAttribute('d','M562 456H928L'+(right-13)+' '+(fy+(fy<454?8:-8))+'H'+(left+13)+'Z');lidIn.setAttribute('stroke',theta>.63?'#8f7467':'#deb981');
    const hx=(left+right)*.5; const hy=fy;
    const lock='M'+(hx-34)+' '+hy+'H'+(hx+20);
    latch.setAttribute('d',lock);latchHi.setAttribute('d',lock);
    const go=eSmooth(eRamp(z,1620,2640)), retract=eSmooth(eRamp(z,4390,5090));
    const grip=go*(1-retract);let width=530, dx=hx-443-(1-grip)*420, dy=hy-101-(1-grip)*168;
    const set=rm?1:eSmooth(eRamp(z,110,840)), release=eSmooth(eRamp(z,923,1450));
    const gx=393-(1-set)*44,gy=493-(1-set)*47;
    setGlass.setAttribute('transform','translate('+gx+' '+gy+') scale(1.37)');
    const setting=z<1450;
    if(setting){width=424;dx=gx-335-release*255;dy=gy-80-release*170;}
    hand.hidden=rm||(!setting&&z<1620)||z>=5090;
    fabric.style.display=hand.hidden||dx<0?'none':'';
    if(!hand.hidden&&dx>=0)fabric.setAttribute('d','M-10 '+(dy+11)+' Q'+(dx*.45)+' '+(dy+1)+' '+(dx+10)+' '+(dy+11)+' L'+(dx+10)+' '+(dy+190)+' Q'+(dx*.45)+' '+(dy+145)+' -10 '+(dy+133)+' Z');
    setSrc(hand,epiHand[setting?(z<923?2:0):z<2470?0:z<2660?1:z<4390?2:3]);
    hand.style.left=dx/14+'%';hand.style.top=dy/7.88+'%';hand.style.width=width/14+'%';
    table.dataset.open=String(theta>1.8);
   }
   if(beat===2){
    const z=t-epiTime.react;const line='Даже заварки нет.';
    dialogue.textContent=rm?line:line.slice(0,Math.max(0,Math.floor((z-660)/42)+1));
    dialogue.hidden=!dialogue.textContent;
    if(z>660&&reader.textContent!==line)reader.textContent=line;
   }
   shade.style.opacity=String(rm?0:Math.max((1-eRamp(t,0,470))*.83,eSmooth(eRamp(t,18450,epiTime.end))*.86));
 }
 function key(e){if(e.key==='Escape'||e.key===' '){e.preventDefault();e.stopImmediatePropagation();done(true)}}
 function done(skipped){if(!active)return;active=false;cancelAnimationFrame(raf);scene.hidden=true;document.removeEventListener('keydown',key,true);const callback=finishCallback;finishCallback=null;callback?.({skipped,elapsed});}
 function play({onDone}={}){if(active)return;active=true;sound=0;current=-1;finishCallback=onDone;clockStart=performance.now();scene.hidden=false;
   skipBtn.focus({preventScroll:true});document.addEventListener('keydown',key,true);seek(0);
   const tick=now=>{seek(now-clockStart);while(sound<cues.length&&cues[sound][0]<=elapsed){const [at,id]=cues[sound++];if(elapsed-at<140)onCue?.(id);}
     if(elapsed>=epiTime.end)done(false);else raf=requestAnimationFrame(tick);};raf=requestAnimationFrame(tick);
 }
 skipBtn.addEventListener('click',()=>done(true));
 return{play,skip:()=>done(true),seek,section:scene,duration:epiTime.end};
}
