const keys = {
  left: ['ArrowLeft', 'KeyA'],
  right: ['ArrowRight', 'KeyD'],
  jump: ['Space', 'ArrowUp', 'KeyW'],
  punch: ['KeyJ', 'KeyX'],
  start: ['Enter', 'Escape', 'KeyP'],
};
const controlled = new Set(Object.values(keys).flat());
export function createInput(target = window) {
  const held = new Set(), queued = new Set(), actionBlocked = new Set();
  const padBlocked = {jump:false,punch:false,start:false};
  const host = target.navigator ?? globalThis.navigator;
  let previousPad = { jump: false, punch: false, start: false };
  let active = true, pointerPunch = false;
  function down(event) {
    if (!active || !controlled.has(event.code) || event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.target?.closest?.('input,textarea,select,[contenteditable=true]')) return;
    if (event.target?.closest?.('button,a') && ['Enter','Space'].includes(event.code)) return;
    event.preventDefault?.();
    if (!held.has(event.code)) queued.add(event.code);
    held.add(event.code);
  }
  function up(event) { held.delete(event.code);actionBlocked.delete(event.code); }
  function blur() {
    held.clear();queued.clear();pointerPunch=false;actionBlocked.clear();previousPad={jump:false,punch:false,start:false};
    for(const k of Object.keys(padBlocked))padBlocked[k]=false;
  }
  function selectedPad() {
    try{return Array.from(host?.getGamepads?.()??[]).find(p=>p?.connected);}
    catch{return undefined;}
  }
  function actionPad(pad) {
    const btn=i=>Boolean(pad?.buttons[i]?.pressed);
    return {jump:btn(0),punch:btn(2)||btn(1),start:btn(9)};
  }
  function clearActionEdges() {
    // Cinematic-to-play: a direction stays down, while already-held actions require a fresh press.
    queued.clear();pointerPunch=false;
    for(const code of [...keys.jump,...keys.punch,...keys.start])if(held.has(code))actionBlocked.add(code);
    previousPad=actionPad(selectedPad());
    for(const k of Object.keys(padBlocked))padBlocked[k]=previousPad[k];
  }
  target.addEventListener('keydown', down, { passive: false });
  target.addEventListener('keyup', up);
  target.addEventListener('blur', blur);
  return {
    sample() {
      const connected=selectedPad();
      const btn = i => Boolean(connected?.buttons[i]?.pressed);
      const axis = connected?.axes[0] ?? 0;
      const analog = Math.abs(axis) > .21 ? Math.sign(axis) * Math.min(1, (Math.abs(axis) - .21) / .79) : 0;
      const dir = (btn(15) ? 1 : 0) - (btn(14) ? 1 : 0);
      const pad=actionPad(connected);
      for(const k of Object.keys(padBlocked))if(!pad[k])padBlocked[k]=false;
      const have=k=>keys[k].some(code=>held.has(code)&&!actionBlocked.has(code));
      const edge=k=>keys[k].some(code=>queued.has(code)&&!actionBlocked.has(code)) ||
        (pad[k]&&!padBlocked[k]&&!previousPad[k]);
      const move = (Number(have('right')) - Number(have('left'))) || dir || analog;
      const pointer = pointerPunch; pointerPunch=false;
      const result = {
        move, jump: have('jump') || (pad.jump&&!padBlocked.jump), punch: pointer || have('punch') || (pad.punch&&!padBlocked.punch),
        jumpPressed: edge('jump'), punchPressed: pointer || edge('punch'), startPressed: edge('start'),
        connected: Boolean(connected),
      };
      previousPad = pad; queued.clear(); return result;
    },
    punchOnce(){if(active)pointerPunch=true;},
    clear: blur, clearActionEdges,
    destroy() {
      if (!active) return; active = false; blur();
      target.removeEventListener('keydown', down);
      target.removeEventListener('keyup', up);
      target.removeEventListener('blur', blur);
    },
  };
}
