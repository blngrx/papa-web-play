export const fieldCritical=name=>/^(?:chinatown-|train-glass-icon$|dad-|power-|gi-|sparrer-|son-stage-|son-train-idle$|mug$|table$|teapot$|toolbox$|robot$|flyer$)/.test(name);
const waitLimit=(fn,signal,ms=45000)=>new Promise((resolve,reject)=>{
 if(signal.aborted){reject(Error('Load deadline'));return;}
 const end=()=>reject(new Error('Load deadline'));
 const timer=setTimeout(end,ms);
 signal.addEventListener('abort',end,{once:true});
 Promise.resolve().then(fn).then(resolve,reject).finally(()=>{clearTimeout(timer);signal.removeEventListener('abort',end);});
});
export function createArcadeBoot({panel,front,startButton,jobs,onReady}){
 const meter=panel.querySelector('progress'),status=panel.querySelector('[data-boot-status]'),retry=panel.querySelector('[data-boot-retry]');
 const count=panel.querySelector('[data-boot-count]');
 const good=new Set(), control={ready:false};let running=false;
 const report=(label='')=>{meter.max=jobs.length;meter.value=good.size;count.textContent=good.size+' / '+jobs.length;if(label)status.textContent=label;};
 async function run(manual=false){
  if(running||control.ready)return;
  running=true;retry.hidden=true;panel.dataset.state='loading';panel.setAttribute('aria-busy','true');report('Готовим вступление и Чайна-таун…');
  const controller=new AbortController(), signal=controller.signal;
  const deadline=setTimeout(()=>controller.abort(),45000);
  const failed=new Set(),pending=jobs.filter(({key})=>!good.has(key));
  async function worker(){
   while(pending.length){
    const job=pending.shift();
    if(signal.aborted){failed.add(job.label);continue;}
    try{
     if(await waitLimit(()=>job.load({signal,manual}),signal)===false)throw Error('Asset not ready');
     good.add(job.key);report(job.label);
    }catch{failed.add(job.label);}
   }
  }
  await Promise.all(Array.from({length:7},worker));
  clearTimeout(deadline);controller.abort();
  running=false;panel.setAttribute('aria-busy','false');
  if(failed.size){
   panel.dataset.state='error';report('Не удалось загрузить: '+[...failed].join(', ')+'. Проверьте соединение и повторите.');
   retry.hidden=false;return;
  }
  control.ready=true;panel.dataset.state='ready';panel.hidden=true;front.hidden=false;startButton.disabled=false;onReady?.();
 }
 retry.addEventListener('click',()=>run(true));
 return Object.assign(control,{run});
}
export function residentImageJob(key,im,label='Игровые ресурсы готовы'){
 return {key,label,async load({manual,signal}){
  if(manual&&(!im.complete||!im.naturalWidth)){
   const u=new URL(im.src);u.searchParams.set('retry',Date.now().toString(36));im.src=u.href;
  }
  // Promise can be interrupted only at the runner; preserving this element
  // means the actual renderer uses the decoded resource with no second URL.
  await im.decode();return !signal.aborted&&im.naturalWidth>0;
 }};
}
