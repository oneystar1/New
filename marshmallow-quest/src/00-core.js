// ===================== MARSHMALLOW QUEST =====================
// A 16-bit top-down adventure. You are Puff, a marshmallow. Your buddies were
// carried off to Ember Keep by the fire monsters. Get too close to fire and you
// toast; toast all the way and you melt. Find the Fire Spear to put flames out.
'use strict';
let W=256;const H=224,T=16,HUD=24;const UW=256; // UW: the classic width the menus were laid out for
const PAGE_SRC=(()=>{try{return '<!doctype html>\n'+document.documentElement.outerHTML;}catch(e){return '';}})(); // pristine copy of this file, for SAVE GAME FILE
const cv=document.getElementById('c'),ctx=cv.getContext('2d');
ctx.imageSmoothingEnabled=false;
const buf=document.createElement('canvas');buf.width=W;buf.height=H;const bctx=buf.getContext('2d');
// ---------- screen: classic 256 wide or wide 384; full screen; install as an app; save a copy of the game file ----------
function wideW(v){return v==='cinema'?400:v?384:256;} // classic 256, wide 384, 16:9 400
function setWide(on){W=wideW(on);cv.width=W;buf.width=W;snap.width=W;if(typeof fit==='function')fit();}
// full screen: the real thing where the browser allows it (needs a click or key first), and always 'fill' mode,
// where the canvas takes the whole window with no strip or frame. Inside an embedded viewer only fill mode is possible.
function fullOn(){return !!document.fullscreenElement||document.body.classList.contains('fill');}
function setFill(on){document.body.classList.toggle('fill',!!on);if(typeof fit==='function')fit();}
function enterFull(){G.fsAsked=true;let p=null;try{if(document.fullscreenEnabled&&document.documentElement.requestFullscreen)p=document.documentElement.requestFullscreen();}catch(e){p=null;}
  if(p&&p.then)p.then(()=>setFill(true),()=>setFill(true));else setFill(true);return !!p;}
function exitFull(){try{if(document.fullscreenElement&&document.exitFullscreen){const p=document.exitFullscreen();if(p&&p.catch)p.catch(()=>{});}}catch(e){}setFill(false);}
function toggleFullscreen(){if(fullOn()){G.opts.full=false;exitFull();}else{G.opts.full=true;enterFull();}saveOpts();}
// the first real click or key press upgrades fill mode to true full screen when the option is on
function wantFull(){if(typeof G==='undefined'||!G.opts||!G.opts.full||G.fsAsked||document.fullscreenElement)return;enterFull();}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&G.fsReal)setFill(false);G.fsReal=!!document.fullscreenElement;}); // Esc out of full screen returns the normal page too
addEventListener('pointerdown',wantFull,{capture:true,passive:true});
function uiShift(fn){const real=W;const ux=Math.round((real-UW)/2);const n0=tapZones.length;W=UW;ctx.save();ctx.translate(ux,0);try{fn();}finally{ctx.restore();W=real;}for(let k=n0;k<tapZones.length;k++)tapZones[k].x+=ux;}
let installPrompt=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;});
function appIcon(size){const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d');x.fillStyle='#17111c';x.fillRect(0,0,size,size);x.imageSmoothingEnabled=false;const s=size/24;x.fillStyle='#3a2420';x.fillRect(4*s,3*s,16*s,18*s);x.fillStyle='#fffaf0';x.fillRect(5*s,4*s,14*s,16*s);x.fillStyle='#3a2420';x.fillRect(8*s,9*s,2*s,3*s);x.fillRect(14*s,9*s,2*s,3*s);x.fillRect(10*s,14*s,4*s,s);x.fillStyle='#ff9bb0';x.fillRect(6*s,13*s,s,s);x.fillRect(17*s,13*s,s,s);return c.toDataURL('image/png');}
function setManifest(){try{const mf=document.getElementById('mf');if(!mf)return;const m={name:'Marshmallow Quest',short_name:'Marshmallow',description:'A 16-bit top-down adventure. Free the buddies, douse the fire.',start_url:location.href,scope:location.href.replace(/[^/]*$/,''),display:'standalone',orientation:'any',background_color:'#17111c',theme_color:'#ffb347',icons:[{src:appIcon(192),sizes:'192x192',type:'image/png'},{src:appIcon(512),sizes:'512x512',type:'image/png'}]};mf.href='data:application/manifest+json,'+encodeURIComponent(JSON.stringify(m));}catch(e){}}
// claude.ai viewer capabilities (resolved once at start; null anywhere else)
let capDownloads=null,capDesktop=null,capDesktopState='unavailable';
function initCaps(){if(!(window.claude&&typeof claude.use==='function'))return;try{claude.use('downloads').then(d=>{capDownloads=d||null;},()=>{});claude.use('desktop').then(d=>{if(d&&d.install){capDesktop=d;return d.install.state().then(st=>{capDesktopState=st;});}},()=>{});}catch(e){}}
function installApp(){if(installPrompt){const p=installPrompt;installPrompt=null;p.prompt();return 'prompt';}
  if(capDesktop&&capDesktopState==='available'){capDesktop.install.request().then(r=>{if(r==='installed'){capDesktopState='installed';say(['Marshmallow Quest is installing as a desktop app. Look for it in your apps.'],null,'INSTALL');}},()=>{});return 'desktop';}
  if(capDesktop&&capDesktopState==='installed'&&capDesktop.install.open){capDesktop.install.open().catch(()=>{});return 'desktop';}
  const file=location.protocol==='file:';say(file?["To install from this file: open it in Chrome or Edge, open the browser menu, then 'Cast, save and share' > 'Install page as app' (Chrome) or 'Apps' > 'Install this site as an app' (Edge).","Tick 'Open as window' if asked. A desktop icon appears and the game runs in its own window."]:["Open the browser menu and look for 'Install Marshmallow Quest' or 'Install page as app' (Chrome), or 'Apps' > 'Install this site as an app' (Edge).","No install option? Use SAVE GAME FILE, open the saved file in Chrome or Edge, and install from there."],null,'INSTALL');return 'help';}
function gameFileBlob(){return new Blob([PAGE_SRC||('<!doctype html>\n'+document.documentElement.outerHTML)],{type:'text/html'});}
function saveGameFile(){if(capDownloads){capDownloads.save({filename:'marshmallow-quest.html',data:gameFileBlob()}).then(()=>say(["Saved marshmallow-quest.html. Double-click it on your PC to play offline, or install it as an app from Chrome or Edge."],null,'SAVED'),e=>{if(!e||e.code!=='declined')say(["Could not save the file here. Open the game in a browser tab and try again."],null,'SAVED');});return true;}
  try{const a=document.createElement('a');a.href=URL.createObjectURL(gameFileBlob());a.download='marshmallow-quest.html';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},2000);say(["Saved marshmallow-quest.html. Double-click it on your PC to play offline, or install it as an app from Chrome or Edge."],null,'SAVED');return true;}catch(e){say(["The browser blocked the download. Use the browser's Save page option instead."],null,'SAVED');return false;}}
const snap=document.createElement('canvas');snap.width=W;snap.height=H;const sctx=snap.getContext('2d');

// ---------- input ----------
const keys={up:0,down:0,left:0,right:0,a:0,b:0,c:0,run:0,item:0,start:0,mute:0};const released={};
const pressed={};
const KEYMAP={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',
  KeyZ:'a',KeyJ:'a',Space:'a',KeyX:'b',KeyK:'b',KeyC:'c',KeyL:'c',ShiftLeft:'run',ShiftRight:'run',KeyV:'item',KeyI:'item',Enter:'start',Escape:'start',KeyM:'mute'};
const pressedT={};
const ACTION_NAMES={up:'Up',down:'Down',left:'Left',right:'Right',a:'Sword/talk',b:'Spear',c:'Roll',run:'Sprint',item:'Item',start:'Pause'};
function keyAction(code){const c=(typeof G!=='undefined'&&G.opts&&G.opts.keys)||null;return (c&&c[code])||KEYMAP[code];}
function keyShort(code){return code.replace(/^Key|^Arrow|^Digit/,'').replace('Left','L').replace('Right','R').replace('Escape','Esc').replace('Space','Spc');}
function bindingsFor(act){const c=(G.opts&&G.opts.keys)||{};const custom=Object.keys(c).filter(k=>c[k]===act);const defs=Object.keys(KEYMAP).filter(k=>KEYMAP[k]===act&&!c[k]);return custom.concat(defs).map(keyShort);}
addEventListener('keydown',e=>{wantFull();if(e.code==='KeyF'&&!e.repeat&&!(typeof G!=='undefined'&&G.rebind)&&!keyAction('KeyF')){e.preventDefault();toggleFullscreen();return;}if(typeof G!=='undefined'&&G.rebind){e.preventDefault();if(!G.opts.keys)G.opts.keys={};G.opts.keys[e.code]=G.rebind;G.rebind=null;saveOpts();audio.sfx('item');return;}const k=keyAction(e.code);if(!k)return;e.preventDefault();if(!keys[k]){pressed[k]=1;pressedT[k]=performance.now();}keys[k]=1;if(typeof G!=='undefined')G.lastInput=performance.now();audio.unlock();});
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
    const dir=axisDir(dx,dy,joy.lastDir,m);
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
// gamepad: standard mapping. Left stick or d-pad moves, A sword, B/Y spear, X roll (hold to sprint), L3/R3 sprint, Start pauses.
const gp={prev:{}};
// a stick pushed past half way counts as a d-pad press in that direction (menus, choices, pause tabs); held, it repeats
function axisDir(ax,ay,cur,m){if(m<=0.5)return m>=0.3?cur||null:null;const vert=cur==='up'||cur==='down',horz=cur==='left'||cur==='right';const bias=1.6; // a held direction keeps the stick's vote until the other axis clearly wins, so a diagonal wobble does not flip the menu
  const useX=vert?Math.abs(ax)>Math.abs(ay)*bias:horz?Math.abs(ax)*bias>Math.abs(ay):Math.abs(ax)>Math.abs(ay);return useX?(ax<0?'left':'right'):(ay<0?'up':'down');}
function stickDir(st,ax,ay){const m=Math.hypot(ax,ay);const now=performance.now();const dir=axisDir(ax,ay,st.dir,m);
  if(dir!==st.dir){if(st.dir)keys[st.dir]=0;if(dir){pressed[dir]=1;pressedT[dir]=now;keys[dir]=1;st.dirT=now;st.rep=0;if(typeof G!=='undefined')G.lastInput=now;}st.dir=dir;}
  else if(dir&&now-st.dirT>(st.rep?170:420)){pressed[dir]=1;pressedT[dir]=now;st.dirT=now;st.rep=1;}}
function pollGamepad(){if(!navigator.getGamepads)return;const pads=navigator.getGamepads();let g=null;for(const p of pads)if(p&&p.connected){g=p;break;}if(!g)return;
  const b=i=>!!(g.buttons[i]&&g.buttons[i].pressed);const ax=g.axes[0]||0,ay=g.axes[1]||0;
  if(Math.hypot(ax,ay)>0.25){joy.on=true;joy.x=ax;joy.y=ay;gp.joy=true;}else if(gp.joy){joy.on=false;joy.x=joy.y=0;gp.joy=false;}
  stickDir(gp,ax,ay);
  const map={a:b(0),b:b(1),item:b(3),c:b(2)||b(4)||b(5),run:b(10)||b(11),start:b(9),up:b(12),down:b(13),left:b(14),right:b(15)};
  for(const k in map){if(map[k]&&!gp.prev[k]){pressed[k]=1;pressedT[k]=performance.now();keys[k]=1;G.lastInput=performance.now();audio.unlock();}else if(!map[k]&&gp.prev[k]){keys[k]=0;released[k]=1;}gp.prev[k]=map[k];}}

