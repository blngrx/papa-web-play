const keys = {
  left: ['ArrowLeft', 'KeyA'],
  right: ['ArrowRight', 'KeyD'],
  jump: ['Space', 'ArrowUp', 'KeyW'],
  punch: ['KeyJ', 'KeyX'],
  start: ['Enter', 'Escape', 'KeyP'],
};
const controlled = new Set(Object.values(keys).flat());
export function createInput(target = window) {
  const held = new Set(), queued = new Set();
  const host = target.navigator ?? globalThis.navigator;
  let previousPad = { jump: false, punch: false, start: false };
  let active = true;
  function down(event) {
    if (!active || !controlled.has(event.code) || event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.target?.closest?.('input,textarea,select,[contenteditable=true]')) return;
    if (event.target?.closest?.('button,a') && ['Enter','Space'].includes(event.code)) return;
    event.preventDefault?.();
    if (!held.has(event.code)) queued.add(event.code);
    held.add(event.code);
  }
  function up(event) { held.delete(event.code); }
  function blur() { held.clear(); queued.clear(); previousPad = { jump: false, punch: false, start: false }; }
  target.addEventListener('keydown', down, { passive: false });
  target.addEventListener('keyup', up);
  target.addEventListener('blur', blur);
  return {
    sample() {
      let connected;
      try{connected=Array.from(host?.getGamepads?.() ?? []).filter(Boolean).find(p=>p.connected);}catch{connected=undefined;}
      const btn = i => Boolean(connected?.buttons[i]?.pressed);
      const axis = connected?.axes[0] ?? 0;
      const analog = Math.abs(axis) > .21 ? Math.sign(axis) * Math.min(1, (Math.abs(axis) - .21) / .79) : 0;
      const dir = (btn(15) ? 1 : 0) - (btn(14) ? 1 : 0);
      const pad = {jump: btn(0), punch: btn(2) || btn(1), start: btn(9)};
      const have = k => keys[k].some(code => held.has(code));
      const edge = k => keys[k].some(code => queued.has(code)) || (pad[k] && !previousPad[k]);
      const move = (Number(have('right')) - Number(have('left'))) || dir || analog;
      const result = {
        move, jump: have('jump') || pad.jump, punch: have('punch') || pad.punch,
        jumpPressed: edge('jump'), punchPressed: edge('punch'), startPressed: edge('start'),
        connected: Boolean(connected),
      };
      previousPad = pad; queued.clear(); return result;
    },
    clear: blur,
    destroy() {
      if (!active) return; active = false; blur();
      target.removeEventListener('keydown', down);
      target.removeEventListener('keyup', up);
      target.removeEventListener('blur', blur);
    },
  };
}
