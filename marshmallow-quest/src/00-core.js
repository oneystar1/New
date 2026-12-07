// ===================== MARSHMALLOW QUEST =====================
// A 16-bit top-down adventure. You are Puff, a marshmallow. Your buddies were
// carried off to Ember Keep by the fire monsters. Get too close to fire and you
// toast; toast all the way and you melt. Find the Fire Spear to put flames out.
'use strict';
const W=256,H=224,T=16,HUD=24;
const cv=document.getElementById('c'),ctx=cv.getContext('2d');
ctx.imageSmoothingEnabled=false;
const buf=document.createElement('canvas');buf.width=W;buf.height=H;const bctx=buf.getContext('2d');
const snap=document.createElement('canvas');snap.width=W;snap.height=H;const sctx=snap.getContext('2d');

// ---------- input ----------
const keys={up:0,down:0,left:0,right:0,a:0,b:0,c:0,item:0,start:0,mute:0};const released={};
const pressed={};
const KEYMAP={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',
  KeyZ:'a',KeyJ:'a',Space:'a',KeyX:'b',KeyK:'b',KeyC:'c',KeyL:'c',ShiftLeft:'c',ShiftRight:'c',KeyV:'item',KeyI:'item',Enter:'start',Escape:'start',KeyM:'mute'};
const pressedT={};
const ACTION_NAMES={up:'Up',down:'Down',left:'Left',right:'Right',a:'Sword/talk',b:'Spear',c:'Roll',item:'Item',start:'Pause'};
function keyAction(code){const c=(typeof G!=='undefined'&&G.opts&&G.opts.keys)||null;return (c&&c[code])||KEYMAP[code];}
function keyShort(code){return code.replace(/^Key|^Arrow|^Digit/,'').replace('Left','L').replace('Right','R').replace('Escape','Esc').replace('Space','Spc');}
function bindingsFor(act){const c=(G.opts&&G.opts.keys)||{};const custom=Object.keys(c).filter(k=>c[k]===act);const defs=Object.keys(KEYMAP).filter(k=>KEYMAP[k]===act&&!c[k]);return custom.concat(defs).map(keyShort);}
addEventListener('keydown',e=>{if(typeof G!=='undefined'&&G.rebind){e.preventDefault();if(!G.opts.keys)G.opts.keys={};G.opts.keys[e.code]=G.rebind;G.rebind=null;saveOpts();audio.sfx('item');return;}const k=keyAction(e.code);if(!k)return;e.preventDefault();if(!keys[k]){pressed[k]=1;pressedT[k]=performance.now();}keys[k]=1;if(typeof G!=='undefined')G.lastInput=performance.now();audio.unlock();});
addEventListener('keyup',e=>{const k=keyAction(e.code);if(!k)return;e.preventDefault();keys[k]=0;released[k]=1;});
function justReleased(k){const v=released[k];released[k]=0;return !!v;}
// a press is remembered for about 8 frames so an attack queued at the end of a roll still fires, but stale presses do not
function justPressed(k){const v=pressed[k];if(v&&pressedT[k]!=null&&performance.now()-pressedT[k]>140){pressed[k]=0;return false;}pressed[k]=0;return !!v;}
function clearActions(){pressed.a=0;pressed.b=0;pressed.c=0;pressed.item=0;}
const pad=document.getElementById('pad');
function bindBtn(btn){const k=btn.dataset.k;
  const on=e=>{e.preventDefault();btn.classList.add('on');if(!keys[k]){pressed[k]=1;pressedT[k]=performance.now();}keys[k]=1;if(typeof G!=='undefined')G.lastInput=performance.now();audio.unlock();};
  const off=e=>{e.preventDefault();btn.classList.remove('on');if(keys[k])released[k]=1;keys[k]=0;};
  btn.addEventListener('pointerdown',on);btn.addEventListener('pointerup',off);btn.addEventListener('pointercancel',off);btn.addEventListener('pointerleave',off);
  btn.addEventListener('contextmenu',e=>e.preventDefault());}
pad.querySelectorAll('button').forEach(bindBtn);
const joy={x:0,y:0,on:false};
{const st=document.getElementById('stick'),kn=document.getElementById('knob');let pid=null;
  const upd=e=>{const r=st.getBoundingClientRect();const cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const max=r.width/2-12;const d=Math.hypot(dx,dy);
    if(d>max){dx=dx/d*max;dy=dy/d*max;}kn.style.transform=`translate(${dx}px,${dy}px)`;const m=Math.min(1,d/max);
    if(m<0.18){joy.x=joy.y=0;}else{const a=Math.atan2(dy,dx);const k=(m-0.18)/0.82;joy.x=Math.cos(a)*k;joy.y=Math.sin(a)*k;}
    let dir=null;if(m>0.5)dir=Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down');else if(m<0.3)dir=null;else dir=joy.lastDir;
    if(dir&&dir!==joy.lastDir){pressed[dir]=1;pressedT[dir]=performance.now();}joy.lastDir=dir;
    // swipe to roll: a fast flick from the centre
    if(G.opts.touch&&G.opts.touch.swipe&&!joy.swiped&&m>0.9&&performance.now()-joy.downT<130){joy.swiped=true;pressed.c=1;pressedT.c=performance.now();}};
  st.addEventListener('pointerdown',e=>{e.preventDefault();pid=e.pointerId;try{st.setPointerCapture(pid);}catch(err){}st.classList.add('on');joy.on=true;joy.downT=performance.now();joy.swiped=false;audio.unlock();upd(e);});
  st.addEventListener('pointermove',e=>{if(e.pointerId===pid)upd(e);});
  const end=e=>{if(e.pointerId!==pid)return;pid=null;joy.on=false;joy.x=joy.y=0;joy.lastDir=null;st.classList.remove('on');kn.style.transform='';};
  st.addEventListener('pointerup',end);st.addEventListener('pointercancel',end);st.addEventListener('contextmenu',e=>e.preventDefault());}
addEventListener('touchstart',()=>{document.body.classList.add('touch');if(typeof fit==='function')fit();},{once:true,passive:true});
let tapZones=[];
cv.addEventListener('pointerdown',e=>{e.preventDefault();audio.unlock();const r=cv.getBoundingClientRect();const x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H;
  for(const z of tapZones){if(x>=z.x&&x<z.x+z.w&&y>=z.y&&y<z.y+z.h){z.cb();return;}}
  if(typeof G!=='undefined'&&(G.msg||G.scene==='intro'||G.scene==='ending'))pressed.a=1;});
if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');
// gamepad: standard mapping. Left stick or d-pad moves, A sword, B/Y spear, X roll, Start pauses.
const gp={prev:{}};
function pollGamepad(){if(!navigator.getGamepads)return;const pads=navigator.getGamepads();let g=null;for(const p of pads)if(p&&p.connected){g=p;break;}if(!g)return;
  const b=i=>!!(g.buttons[i]&&g.buttons[i].pressed);const ax=g.axes[0]||0,ay=g.axes[1]||0;
  if(Math.hypot(ax,ay)>0.25){joy.on=true;joy.x=ax;joy.y=ay;gp.joy=true;}else if(gp.joy){joy.on=false;joy.x=joy.y=0;gp.joy=false;}
  const map={a:b(0),b:b(1),item:b(3),c:b(2)||b(4)||b(5),start:b(9),up:b(12),down:b(13),left:b(14),right:b(15)};
  for(const k in map){if(map[k]&&!gp.prev[k]){pressed[k]=1;pressedT[k]=performance.now();keys[k]=1;G.lastInput=performance.now();audio.unlock();}else if(!map[k]&&gp.prev[k]){keys[k]=0;released[k]=1;}gp.prev[k]=map[k];}}

