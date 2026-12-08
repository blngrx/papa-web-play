const styles=`
.intro-loader{position:absolute;inset:0;z-index:29;display:grid;place-items:center;overflow:auto;overscroll-behavior:contain;color:#fff4d8;background:radial-gradient(ellipse at 50% 45%,#26323a 0,#142028 60%,#0b1118 100%);padding:clamp(12px,4%,52px);box-sizing:border-box;font-family:system-ui;}
.intro-loader[hidden],.intro-loader [hidden]{display:none!important}
.intro-loader-inner{width:min(100%,36rem);text-align:center;align-self:center}
.intro-loader-eyebrow{margin:0 0 .45rem;font-weight:800;font-size:clamp(.65rem,1.9vw,.88rem);letter-spacing:.21em;color:#e5ad6a}
.intro-loader h2{margin:.16rem 0;font:700 clamp(1.35rem,5vw,3rem)/1.08 Georgia,serif;text-wrap:balance}
.intro-loader-info{margin:.7rem 0 0;font-size:clamp(.74rem,2.1vw,1.05rem);color:#e0d6c6}
.intro-loader progress{display:block;width:min(78%,28rem);height:.65rem;margin:1.04rem auto 0;color:#e4b46d;accent-color:#e4b46d}
.intro-loader-actions{margin-top:1rem;display:flex;flex-wrap:wrap;justify-content:center;gap:.45rem}
.intro-loader button{border:1px solid #b39268;border-radius:4px;padding:.45rem .8rem;background:#283840;color:#fff4d8;font:700 clamp(.65rem,1.8vw,.9rem) system-ui;cursor:pointer;min-height:36px}
.intro-loader button[data-main]{background:#e8bc78;color:#1b2028}
.intro-loader button:focus-visible{outline:2px solid #f9d496;outline-offset:3px}
.game-shell:has(.intro-loader:not([hidden])) .guide{visibility:hidden}
@media(max-height:360px){.intro-loader{padding:10px}.intro-loader-info{margin-top:.38rem}.intro-loader progress{margin-top:.58rem}.intro-loader-actions{margin-top:.58rem}}
`;
export function createIntroLoader(host,intro,{firstMs=6500,retryMs=7500}={}){
 const doc=host.ownerDocument;
 if(!doc.getElementById('intro-loader-styles')){
  const sheet=doc.createElement('style');sheet.id='intro-loader-styles';sheet.textContent=styles;doc.head.append(sheet);
 }
 const panel=doc.createElement('section');panel.className='intro-loader';panel.dataset.state='idle';panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-labelledby','intro-loader-heading');
 panel.innerHTML='<div class="intro-loader-inner"><p class="intro-loader-eyebrow">ЛЮБИМАЯ КРУЖКА</p><h2 id="intro-loader-heading">Загружаем вступление</h2><progress value="0" max="1" aria-label="Готовность вступления"></progress><p class="intro-loader-info" role="status" aria-live="polite"></p><div class="intro-loader-actions"><button data-main data-retry type="button" hidden>Повторить загрузку</button><button data-skip type="button">Начать без вступления</button></div></div>';
 host.append(panel);
 const heading=panel.querySelector('h2'),meter=panel.querySelector('progress'),status=panel.querySelector('[role=status]'),retry=panel.querySelector('[data-retry]'),skip=panel.querySelector('[data-skip]');
 let resolve=null,pending=null,controller=null,serial=0;
 let openedAt=0;
 const setProgress=({ready,total})=>{meter.max=total||1;meter.value=ready;status.textContent=ready+' из '+total+' кадров готовы';};
 function finish(skipped){
  if(!resolve)return;
  serial++;controller?.abort();controller=null;
  doc.removeEventListener('keydown',key,true);panel.hidden=true;panel.dataset.state=skipped?'skipped':'ready';
  const deliver=resolve;resolve=null;pending=null;deliver({skipped});
 }
 function key(e){if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();finish(true);}}
 async function run(manual=false){
  const turn=++serial;
  controller?.abort();controller=new AbortController();
  const signal=controller.signal;
  panel.dataset.state='loading';heading.textContent='Загружаем вступление';retry.hidden=true;meter.hidden=false;
  try{
   let result=await intro.prepare({signal,timeoutMs:firstMs,retry:manual,onProgress:setProgress});
   if(signal.aborted||turn!==serial)return;
   if(!result.ready){
    panel.dataset.state='retrying';heading.textContent='Догружаем кадры';
    result=await intro.prepare({signal,timeoutMs:retryMs,retry:true,onProgress:setProgress});
   }
   if(signal.aborted||turn!==serial)return;
   if(result.ready){
    // Even a warm cache presents one brief, real 100%-ready screen.
    const ms=Math.max(0,320-(performance.now()-openedAt));
    await new Promise(done=>setTimeout(done,ms));
    if(!signal.aborted&&turn===serial)finish(false);
    return;
   }
  }catch{if(signal.aborted||turn!==serial)return;}
  panel.dataset.state='error';heading.textContent='Вступление не загрузилось';
  status.textContent='Попробуйте ещё раз или начните сразу с игры.';
  meter.hidden=true;retry.hidden=false;retry.focus({preventScroll:true});
 }
 function open(){
  if(pending)return pending;
  pending=new Promise(done=>{resolve=done;});
  panel.hidden=false;panel.dataset.state='loading';openedAt=performance.now();
  meter.value=0;status.textContent='Готовим кадры…';
  doc.addEventListener('keydown',key,true);run();return pending;
 }
 retry.addEventListener('click',()=>run(true));
 skip.addEventListener('click',()=>finish(true));
 return{open,section:panel,skip:()=>finish(true)};
}
