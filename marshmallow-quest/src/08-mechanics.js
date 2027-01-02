// ---------- mechanics: choices, shops, followers, items, world clock, gauntlet ----------
// ---- photo mode: the world freezes, the HUD steps aside, the camera pans free, and A saves a PNG ----
const PHOTO_FRAMES=['none','polaroid','film','postcard'],PHOTO_CAPS=['none','place','quote','time'];
function startPhoto(){G.paused=false;G.photo={frame:G.opts.photoFrame||0,cap:G.opts.photoCap||0,hud:false,cx:G.cam.x,cy:G.cam.y,t:0,hint:240,saved:0};audio.sfx('menu');}
function endPhoto(){G.photo=null;clearActions();audio.sfx('menu');}
function photoCaption(){const p=G.photo;if(!p)return '';const kind=PHOTO_CAPS[p.cap];if(kind==='place')return areaName().toUpperCase();if(kind==='time')return areaName().toUpperCase()+'  '+(nightAmount()>0.5?'NIGHT':dayPhase())+'  '+fmtTime(G.playT);if(kind==='quote')return PHOTO_QUOTES[(G.mapName.length+p.frame)%PHOTO_QUOTES.length];return '';}
const PHOTO_QUOTES=['Still white, so far.','Wish you were here. It is warm.','Puff went outside today.','Toasted? Not yet.','The buddies send their love.','Marshmallows do not tan.'];
function dayPhase(){const t=G.dayT/14400;return t<0.25?'MORNING':t<0.5?'NOON':t<0.75?'EVENING':'DUSK';}
function updatePhoto(){const p=G.photo;p.t++;if(p.hint>0)p.hint--;if(p.saved>0)p.saved--;
  if(justPressed('start')||justPressed('c')){endPhoto();return;}
  if(justPressed('b')){p.hud=!p.hud;audio.sfx('menu');}
  if(justPressed('left')){p.frame=(p.frame+PHOTO_FRAMES.length-1)%PHOTO_FRAMES.length;G.opts.photoFrame=p.frame;audio.sfx('menu');saveOpts();}
  if(justPressed('right')){p.frame=(p.frame+1)%PHOTO_FRAMES.length;G.opts.photoFrame=p.frame;audio.sfx('menu');saveOpts();}
  if(justPressed('up')){p.cap=(p.cap+PHOTO_CAPS.length-1)%PHOTO_CAPS.length;G.opts.photoCap=p.cap;audio.sfx('menu');saveOpts();}
  if(justPressed('down')){p.cap=(p.cap+1)%PHOTO_CAPS.length;G.opts.photoCap=p.cap;audio.sfx('menu');saveOpts();}
  const sp=keys.run?4:2;let dx=(keys.right?sp:0)-(keys.left?sp:0),dy=(keys.down?sp:0)-(keys.up?sp:0); // a held direction pans; a tap cycles the frame or caption
  if(pressedT.left!=null&&keys.left&&performance.now()-pressedT.left<140)dx=0;if(pressedT.right!=null&&keys.right&&performance.now()-pressedT.right<140)dx=0;if(pressedT.up!=null&&keys.up&&performance.now()-pressedT.up<140)dy=0;if(pressedT.down!=null&&keys.down&&performance.now()-pressedT.down<140)dy=0;
  const m=G.map;p.cx=Math.max(Math.min(0,(m.w*T-W)/2),Math.min(Math.max(0,m.w*T-W),p.cx+dx));p.cy=Math.max(Math.min(0,(m.h*T-(H-HUD))/2),Math.min(Math.max(0,m.h*T-(H-HUD)),p.cy+dy));G.cam.x=p.cx;G.cam.y=p.cy;
  if(justPressed('item')){p.noPuff=!p.noPuff;audio.sfx('menu');}
  if(justPressed('a')){savePhoto();}pressed.a=0;pressed.b=0;pressed.c=0;pressed.item=0;}
function photoSize(){const p=G.photo;const sh=p.hud?H:H-HUD;const fr=PHOTO_FRAMES[p.frame];const pad=fr==='polaroid'?{l:10,t:10,r:10,b:34}:fr==='film'?{l:14,t:6,r:14,b:6}:fr==='postcard'?{l:8,t:8,r:8,b:22}:{l:0,t:0,r:0,b:0};return {w:W+pad.l+pad.r,h:sh+pad.t+pad.b,pad,sh,fr};}
function drawPhotoFrame(c,sz){const {pad,sh,fr}=sz;const cap=photoCaption();c.save();c.font='8px "Press Start 2P", monospace';c.textBaseline='top';
  if(fr==='polaroid'){c.fillStyle='#fffaf0';c.fillRect(0,0,sz.w,sz.h);c.fillStyle='#e6dccb';c.fillRect(0,sz.h-1,sz.w,1);c.fillRect(sz.w-1,0,1,sz.h);}
  else if(fr==='film'){c.fillStyle='#17111c';c.fillRect(0,0,sz.w,sz.h);c.fillStyle='#3a3042';for(let y=4;y<sz.h-6;y+=12){c.fillRect(3,y,8,6);c.fillRect(sz.w-11,y,8,6);}}
  else if(fr==='postcard'){c.fillStyle='#f4e7c8';c.fillRect(0,0,sz.w,sz.h);c.fillStyle='#e0303c';for(let i=0;i<sz.w;i+=8){c.fillRect(i,0,4,2);c.fillRect(i+4,sz.h-2,4,2);}c.fillStyle='#3e6fd8';for(let i=0;i<sz.h;i+=8){c.fillRect(0,i+4,2,4);c.fillRect(sz.w-2,i,2,4);}}
  c.drawImage(cv,0,0,W,sh,pad.l,pad.t,W,sh);
  if(cap){const dark=fr==='film'||fr==='none';const y=fr==='none'?pad.t+sh-14:sz.h-(fr==='polaroid'?22:fr==='film'?0:16);if(fr==='none'){c.fillStyle='rgba(23,17,28,0.7)';c.fillRect(pad.l,y-4,W,18);}
    if(fr!=='film'){c.textAlign='center';c.fillStyle=dark?'#fffaf0':'#4a2a14';c.fillText(cap,sz.w/2,y);}else{c.textAlign='left';c.fillStyle='#fffaf0';c.fillText(cap,pad.l+4,pad.t+sh-12);}}
  c.restore();}
function photoCanvas(){const sz=photoSize();const c=document.createElement('canvas');c.width=sz.w;c.height=sz.h;const x=c.getContext('2d');x.imageSmoothingEnabled=false;drawPhotoFrame(x,sz);
  const big=document.createElement('canvas');big.width=sz.w*3;big.height=sz.h*3;const bx=big.getContext('2d');bx.imageSmoothingEnabled=false;bx.drawImage(c,0,0,big.width,big.height);return big;}
function photoName(){return 'marshmallow-quest-'+areaName().toLowerCase().replace(/[^a-z0-9]+/g,'-')+'-'+String(G.playT).padStart(6,'0')+'.png';}
function savePhoto(){const p=G.photo;p.hint=0;const wasHud=p.hud;renderPhotoClean();const big=photoCanvas();const name=photoName();addScrap(big);G.stats=G.stats||{};G.stats.photos=(G.stats.photos||0)+1;
  const done=()=>{p.saved=90;p.flash=8;audio.sfx('item');};const fail=()=>{p.saved=-90;};
  const toBlob=cb=>{if(big.toBlob)big.toBlob(b=>cb(b),'image/png');else{try{const d=atob(big.toDataURL('image/png').split(',')[1]);const u=new Uint8Array(d.length);for(let i=0;i<d.length;i++)u[i]=d.charCodeAt(i);cb(new Blob([u],{type:'image/png'}));}catch(e){cb(null);}}};
  toBlob(blob=>{if(!blob){fail();return;}G.lastPhoto={name,size:blob.size};if(capDownloads){capDownloads.save({filename:name,data:blob}).then(done,e=>{if(e&&e.code==='declined')p.saved=0;else fail();});return;}
    try{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},2000);done();}catch(e){fail();}});p.hud=wasHud;}
// ---------- scrapbook: a small print of every saved photo, kept by place, per save slot ----------
const SCRAP_MAX=24,SCRAP_W=96,SCRAP_H=72;
// ---------- postcards: villagers collect prints of the places they miss ----------
const POSTCARDS={
  baker:{who:'Baker',place:'The Great Oven',coins:15,wish:"If you ever see the GREAT OVEN up in the clouds, take a picture for me. I want to know what I am up against.",ask:"Is that... a print of the GREAT OVEN? Puff. Puff, I need that for the wall.",thanks:"Look at those coils. LOOK at them. I will never complain about my stove again. Here, for your trouble."},
  granny:{who:'Granny',place:'Frosted Peaks',coins:15,wish:"I knitted on the FROSTED PEAKS as a girl, dearie. A picture of the snow would do my old eyes good.",ask:"Is that the PEAKS in your book, dearie? The snow! Oh, the snow.",thanks:"Just as I remember. Colder, maybe. Take these, and mind you wear a scarf up there."},
  elder:{who:'Elder',place:'Ember Keep',coins:20,wish:"The old sword hung in EMBER KEEP once. I should like to see the throne room again, even in a picture.",ask:"That print. That is the keep, is it not? Let me see it.",thanks:"The same stones. The same bad carpet. Thank you, Puff. The village owes you, and so does this old marshmallow."},
  mae:{who:'Mae',place:'Caramel Coast',coins:12,wish:"Bring me a picture of the CARAMEL COAST some time. I have not had a day off in years.",ask:"Is that the coast? Let me look. Oh, the tide is out in it, too.",thanks:"I can almost hear the gulls. Almost. Here, take a few sprinkles off the till, and do not tell Pim."},
  nibs:{who:'Nibs',place:'Sky Bakery',coins:12,wish:"Is the SKY BAKERY real? Take a picture! Nobody believes me when I say the clouds are bread.",ask:"You HAVE one? A picture of the SKY BAKERY? Gimme gimme gimme.",thanks:"I KNEW it. Clouds are bread. Here, all my sprinkles. Well. Most of them."},
  pim:{who:'Pim',place:'Fudge Swamp',coins:12,wish:"My cousin keeps a light in the FUDGE SWAMP. A picture of the place would tell me he is still at it.",ask:"The swamp! Is the light still lit in that print? It is. Good.",thanks:"He always did like the damp. Here, some sprinkles for the postage."},
  stoker:{who:'Stoker Stan',place:'Sugar Mines',coins:12,wish:"I came up from the SUGAR MINES. A print of the old rails would go nicely over the firebox.",ask:"Is that the mines? The carts! Look at the carts.",thanks:"Every one of those rails, I laid. Or watched somebody lay. Here, take these."},
  minty:{who:'Minty',place:'Gingerbread Manor',coins:15,wish:"The GINGERBREAD MANOR is behind the canes. I would like to see inside, but I would not like to go inside.",ask:"Is that the manor? Inside it? Let me see, let me see.",thanks:"All that icing, and nobody to eat it. Thank you, soft one. Here, something for the frame."}};
function postSent(id){return !!(G.post&&G.post[id]);}
function postCount(){return Object.keys(POSTCARDS).filter(postSent).length;}
function printsOf(place){return loadScrap().filter(e=>e.place===place&&!e.sent);}
function sendPostcard(id){const pc=POSTCARDS[id];const list=loadScrap();const e=list.find(x=>x.place===pc.place&&!x.sent);if(!e)return false;e.sent=id;saveScrap(list);G.scrapCache=null;G.post=G.post||{};G.post[id]=1;G.coins+=pc.coins;G.stats=G.stats||{};G.stats.sent=(G.stats.sent||0)+1;audio.sfx('item');saveGame();return true;}
function scrapKey(){return 'marshmallow-quest-scrap-s'+curSlot();}
function loadScrap(){try{const d=JSON.parse(localStorage.getItem(scrapKey()));return Array.isArray(d)?d:[];}catch(e){return [];}}
function saveScrap(list){try{localStorage.setItem(scrapKey(),JSON.stringify(list));return true;}catch(e){return false;}}
function scrapThumb(big){const c=document.createElement('canvas');const s=Math.min(SCRAP_W/big.width,SCRAP_H/big.height);c.width=Math.max(1,Math.round(big.width*s));c.height=Math.max(1,Math.round(big.height*s));const x=c.getContext('2d');x.imageSmoothingEnabled=true;x.drawImage(big,0,0,c.width,c.height);return c.toDataURL('image/png');}
function addScrap(big){const list=loadScrap();list.push({id:list.reduce((m,x)=>Math.max(m,x.id||0),0)+1,d:scrapThumb(big),place:areaName(),cap:G.photo?photoCaption():'',at:Date.now(),night:nightAmount()>0.5});while(list.length>SCRAP_MAX)list.shift();
  while(list.length&&!saveScrap(list))list.shift(); // storage full: drop the oldest prints until it fits
  G.scrapCache=null;tip('postcard','Villagers collect PRINTS of the places they miss. Talk to them with one in the scrapbook.');return list.length;}
function scrapList(){if(!G.scrapCache||G.scrapCache.key!==scrapKey()){const list=loadScrap();const places=[];for(const e of list)if(!places.includes(e.place))places.push(e.place);const sorted=[];for(const p of places)for(const e of list)if(e.place===p)sorted.push(e);
    G.scrapCache={key:scrapKey(),list:sorted,places,imgs:sorted.map(e=>{const im=new Image();im.src=e.d;return im;})};}return G.scrapCache;}
function openScrap(){G.paused=false;G.scrap={i:0,view:false};G.scrapCache=null;audio.sfx('menu');}
function removeScrap(i){const e=scrapList().list[i];if(!e)return;saveScrap(loadScrap().filter(x=>x.id!==e.id));G.scrapCache=null;}
function updateScrap(){const sc=G.scrap;const n=scrapList().list.length;
  if(sc.view){if(justPressed('b')||justPressed('a')||justPressed('start')){sc.view=false;audio.sfx('menu');}pressed.c=0;pressed.item=0;return;}
  if(justPressed('b')||justPressed('start')){G.scrap=null;clearActions();audio.sfx('menu');return;}
  if(n){if(justPressed('left')){sc.i=(sc.i+n-1)%n;audio.sfx('menu');}if(justPressed('right')){sc.i=(sc.i+1)%n;audio.sfx('menu');}if(justPressed('up')){sc.i=Math.max(0,sc.i-4);audio.sfx('menu');}if(justPressed('down')){sc.i=Math.min(n-1,sc.i+4);audio.sfx('menu');}
    if(justPressed('a')){sc.view=true;audio.sfx('menu');}
    if(justPressed('item')){const i=sc.i;ask('Tear this page out of the scrapbook?',['Keep it','Tear it out'],k=>{if(k===1){removeScrap(i);const m=scrapList().list.length;sc.i=Math.min(i,Math.max(0,m-1));audio.sfx('kill');}});}}
  pressed.c=0;pressed.item=0;}
function drawScrap(){const sc=G.scrap;const s=scrapList();const n=s.list.length;ctx.fillStyle='rgba(23,17,28,0.96)';ctx.fillRect(0,0,W,H);text('SCRAPBOOK',W/2,6,'#ffb347','center');
  if(!n){text('No pictures yet.',W/2,66,'#e9d6c4','center');text('Take one in PHOTO MODE (pause,',W/2,86,'#b9a5c6','center');text('SYSTEM) and press A to keep it.',W/2,96,'#b9a5c6','center');text('B: back',W/2,H-HUD-12,'#ffb347','center');drawChoice();return;}
  sc.i=Math.min(sc.i,n-1);const e=s.list[sc.i],im=s.imgs[sc.i];const ok=im.complete&&im.naturalWidth>0;
  if(sc.view){const nw=im.naturalWidth||96,nh=im.naturalHeight||72;const sw=Math.min(W-40,nw*2,Math.round(118*nw/nh)),sh=Math.round(nh*(sw/nw));const x=Math.round((W-sw)/2),y=20;ctx.fillStyle='#fffaf0';ctx.fillRect(x-5,y-5,sw+10,sh+22);ctx.fillStyle='#17111c';ctx.fillRect(x,y,sw,sh);if(ok)ctx.drawImage(im,x,y,sw,sh);
    text(e.place.toUpperCase(),x+sw/2,y+sh+5,'#3a2214','center');text((e.cap?e.cap+'  ':'')+(e.night?'night':'day')+(e.sent&&POSTCARDS[e.sent]?'  sent to '+POSTCARDS[e.sent].who:''),W/2,y+sh+26,'#b9a5c6','center');text('A OR B: BACK',W/2,H-HUD-12,'#ffb347','center');drawChoice();return;}
  const per=8,page=Math.floor(sc.i/per),pages=Math.ceil(n/per);
  for(let k=0;k<per;k++){const idx=page*per+k;if(idx>=n)break;const cx=10+(k%4)*60,cy=20+Math.floor(k/4)*58;const sel=idx===sc.i;const ent=s.list[idx],img=s.imgs[idx];
    ctx.fillStyle=sel?'#ffb347':'#fffaf0';ctx.fillRect(cx,cy,56,54);ctx.fillStyle='#17111c';ctx.fillRect(cx+3,cy+3,50,38);
    if(img.complete&&img.naturalWidth>0){const sc2=Math.min(50/img.naturalWidth,38/img.naturalHeight);const dw=Math.round(img.naturalWidth*sc2),dh=Math.round(img.naturalHeight*sc2);ctx.drawImage(img,cx+3+Math.round((50-dw)/2),cy+3+Math.round((38-dh)/2),dw,dh);}
    if(ent.sent){ctx.fillStyle='rgba(200,60,60,0.9)';ctx.fillRect(cx+22,cy+29,32,10);text('SENT',cx+38,cy+30,'#fffaf0','center');} // a print given away stays in the book with a stamp
    text(ent.place.split(' ')[0].slice(0,7),cx+28,cy+44,sel?'#1a0d12':'#3a2214','center');}
  text(e.place+(e.cap?' / '+e.cap:''),W/2,140,'#e9d6c4','center');text('page '+(page+1)+'/'+pages+'   '+n+' of '+SCRAP_MAX+'   '+s.places.length+' place'+(s.places.length===1?'':'s'),W/2,152,'#b9a5c6','center');
  text('A: VIEW   '+pauseKey('item')+': TEAR OUT   B: BACK',W/2,H-HUD-12,'#ffb347','center');drawChoice();}
function renderPhotoClean(){const p=G.photo;const h0=p.hint,s0=p.saved;p.hint=0;p.saved=0;p.clean=true;render();p.clean=false;p.hint=h0;p.saved=s0;}
function photoHint(){return document.body.classList.contains('touch')?'TAP: PICK  HOLD: PAN  A: SAVE':'A SAVE  B HUD  V PUFF  START DONE';} // touch players tap the pad to cycle and hold it to pan
function drawPhotoOverlay(){const p=G.photo;if(!p||p.clean)return;const f=PHOTO_FRAMES[p.frame],cp=PHOTO_CAPS[p.cap];
  if(p.flash>0){ctx.fillStyle='rgba(255,250,240,'+(p.flash/8*0.8)+')';ctx.fillRect(0,0,W,H);p.flash--;}
  if(!p.hud){ctx.fillStyle='#17111c';ctx.fillRect(0,H-HUD,W,HUD);ctx.fillStyle='#4a3756';ctx.fillRect(0,H-HUD,W,1);}
  const cap=photoCaption();if(cap){ctx.fillStyle='rgba(23,17,28,0.7)';ctx.fillRect(0,H-HUD-18,W,18);text(cap,W/2,H-HUD-13,'#fffaf0','center');}
  if(p.saved>0){text('SAVED',W/2,H-HUD+8,'#8fe38f','center');}else if(p.saved<0){text('COULD NOT SAVE',W/2,H-HUD+8,'#ff6a6a','center');}
  else if(p.hint>0||!p.hud){const a=p.hint>0?1:0.6;ctx.globalAlpha=a;text('FRAME '+f.toUpperCase()+'  CAPTION '+cp.toUpperCase(),W/2,H-HUD+4,'#e9d6c4','center');text(photoHint(),W/2,H-HUD+14,'#8a7a8c','center');ctx.globalAlpha=1;}}
function assistAsk(){ask('ASSIST MODE',ASSISTS.map(a=>a.label+': '+(assist(a.id)?'ON':'OFF')).concat(['Done']),i=>{if(i<ASSISTS.length){setAssist(ASSISTS[i].id,!assist(ASSISTS[i].id));saveOpts();audio.sfx('menu');assistAsk();}});} // the pause menu's way into the assist toggles
function ask(title,opts,cb){if(G.demoOn)return;G.choice={title,opts,idx:0,cb};pressed.up=0;pressed.down=0;pressed.a=0;pressed.b=0;}
function hasFollower(id){return !!(G.F&&G.F.id===id&&!G.F.parked);}
function tideHigh(){const t=(G.dayT%14400)/14400;return (t>0.1&&t<0.4)||(t>0.6&&t<0.9);}
function nightAmount(){const t=(G.dayT%14400)/14400;return t<0.5?0:t<0.6?(t-0.5)/0.1:t<0.9?1:1-(t-0.9)/0.1;}
function fmtTime(f){const s=Math.floor(f/60);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');}
function inSteam(e){const cx=e.x+e.w/2,cy=e.y+e.h/2;return G.steam.some(s=>Math.hypot(s.x-cx,s.y-cy)<s.r);}
function inGoo(e){return G.goo.some(g=>overlap({x:g.x,y:g.y,w:12,h:8},e));}
function nearestFree(i,j){if(tileFree(i,j))return{i,j};for(let r=1;r<6;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){if(Math.max(Math.abs(a),Math.abs(b))!==r)continue;if(tileFree(i+a,j+b))return{i:i+a,j:j+b};}return{i,j};}
function hopTo(ti,tj,dur,noHeat){P.hop={t:0,dur,fx:P.x,fy:P.y,tx:ti*T+3,ty:tj*T+3};P.roll=0;clearActions();}
// ---------- Toppings: three equipment slots (crust, glaze, sprinkle) ----------
const TOPPINGS={
  graham:{slot:'crust',name:'Graham Crust',desc:'Hits toast you 20% less.'},
  cracker:{slot:'crust',name:'Cracker Crust',desc:'Rolls recover 20% faster.'},
  honey:{slot:'glaze',name:'Honey Glaze',desc:'Cool down 50% faster.'},
  mint:{slot:'glaze',name:'Mint Glaze',desc:'Cold creeps in half as fast.'},
  gold:{slot:'sprinkle',name:'Gold Sprinkles',desc:'Monsters drop 25% more sprinkles.'},
  fire:{slot:'sprinkle',name:'Fire Sprinkles',desc:'Sword hits flames +1.'},
  star:{slot:'sprinkle',name:'Star Sprinkles',desc:'Rolls go 20% farther.'},
  cloud:{slot:'glaze',name:'Cloud Glaze',desc:'Wind cannot push Puff.'},
  coal:{slot:'crust',name:'Coal Crust',desc:'Lava and hot trails burn half as hot.'},
  cane:{slot:'sprinkle',name:'Cane Sprinkles',desc:'Sword swings 15% faster.'},
  marzipan:{slot:'glaze',name:'Marzipan Glaze',desc:'Picked-up sprinkles count double.'},
  fudge:{slot:'crust',name:'Fudge Crust',desc:'Mud neither slows nor warms Puff.'},
  dream:{slot:'glaze',name:'Dream Glaze',desc:'Toast fades on its own, slowly.'}};
function tops(){if(!G.toppings)G.toppings={owned:{},eq:{crust:null,glaze:null,sprinkle:null}};return G.toppings;}
function hasTop(id){const t=tops();return t.eq[TOPPINGS[id].slot]===id;}
function giveTopping(id,who){const t=tops();t.owned[id]=true;audio.sfx('item');const d=TOPPINGS[id];
  say([`Puff got the ${d.name.toUpperCase()}! (${d.slot}) ${d.desc} Equip toppings from the pause screen with C (ROLL).`],null,who||'ITEM');saveGame();}
function toppingsMenu(){const t=tops();const ids=Object.keys(TOPPINGS).filter(id=>t.owned[id]);
  if(!ids.length){say(["Puff has no toppings yet. The Baker and Granny sell them, and the Baker can craft rarer ones."],null,'TOPPINGS');return;}
  const eq=['crust','glaze','sprinkle'].map(sl=>t.eq[sl]?TOPPINGS[t.eq[sl]].name:'-').join(' / ');
  ask('TOPPINGS: '+eq,ids.map(id=>(hasTop(id)?'[on] ':'[  ] ')+TOPPINGS[id].name).concat(['Done']),i=>{if(i<0||i>=ids.length)return;const id=ids[i];const sl=TOPPINGS[id].slot;t.eq[sl]=hasTop(id)?null:id;audio.sfx('menu');saveGame();toppingsMenu();});}
function marketPhase(){if(nightAmount()>0.5)return 'night';const t=(G.dayT%14400)/14400;return t<0.2?'morning':t<0.4?'noon':'evening';} // the market's shelves turn with the clock
// ---------- New Game+ hazards: one marked change per region, present only on a second run ----------
const NG_HAZARDS={
  overworld:[{k:'bramble',x:16,y:22,w:2,h:1},{k:'bramble',x:40,y:41,w:1,h:2}],forest:[{k:'bramble',x:10,y:9,w:2,h:1},{k:'bramble',x:36,y:21,w:2,h:1}],swamp:[{k:'bramble',x:14,y:7,w:2,h:1},{k:'bramble',x:20,y:23,w:2,h:1}],
  cave:[{k:'flue',x:6,y:10},{k:'flue',x:20,y:13}],grotto:[{k:'flue',x:18,y:5},{k:'flue',x:20,y:17}],oven:[{k:'flue',x:5,y:6},{k:'flue',x:14,y:6}],mines:[{k:'flue',x:20,y:12},{k:'flue',x:31,y:14}],yard:[{k:'flue',x:5,y:12},{k:'flue',x:30,y:24}],castle:[{k:'flue',x:8,y:8},{k:'flue',x:24,y:15}],dream:[{k:'flue',x:10,y:50}],
  coast:[{k:'gust',x:8,y:20,w:3,h:2,dx:1}],wreck:[{k:'gust',x:12,y:10,w:2,h:2,dx:1}],manor:[{k:'flue',x:10,y:7},{k:'flue',x:20,y:20}],loft:[{k:'gust',x:14,y:10,w:2,h:3,dx:1}],lighthouse:[{k:'gust',x:7,y:36,w:2,h:4,dx:1}],tower:[{k:'gust',x:4,y:16,w:2,h:3,dx:1},{k:'gust',x:3,y:30,w:2,h:3,dx:1}],sky:[{k:'gust',x:17,y:11,w:2,h:3,dx:1}],
  peaks:[{k:'icicle',x:13,y:2},{k:'icicle',x:26,y:20}],glacier:[{k:'icicle',x:5,y:7},{k:'icicle',x:24,y:7}]};
function hazInView(x,y){return x>=G.cam.x-16&&x<G.cam.x+W+16&&y>=G.cam.y-16&&y<G.cam.y+H+16;}
function mapHazards(name){return (G.ngplus&&NG_HAZARDS[name]||[]).map(h=>Object.assign({t:0},h));}
function updateHazards(){const hz=G.hazards;if(!hz||!hz.length||G.cut)return;let near=false;for(const h of hz){h.t++;const hx=h.x*T,hy=h.y*T,w=(h.w||1)*T,hh=(h.h||1)*T;
    if(h.k==='flue'){h.on=h.t%240>=170;if(h.t%240===170){puff(hx+8,hy+4,'#ffb347',6);if(hazInView(hx,hy))audio.sfx('steam');const box={x:hx+2,y:hy+2,w:12,h:12};for(const e of G.ents)if(e.type==='enemy'&&!e.boss&&!e.mini&&!e.dead&&!FLYERS.has(e.kind)&&overlap(e,box))damageEnemy(e,0.5);}
      if(h.on&&!P.hop&&!P.roll&&overlap({x:hx+3,y:hy+3,w:10,h:10},P))hurtPlayer((hasFollower('fluff')?0.05:0.1)*(G.items.mitt?0.5:1),null,1.5,'fire flue');}
    else if(h.k==='bramble'){if(!P.hop&&!P.roll&&!P.carried&&overlap({x:hx+2,y:hy+2,w:w-4,h:hh-4},P)){P.snared=Math.max(P.snared,8);if(h.t%45===0)hurtPlayer(0.04,null,0.5,'bramble');}}
    else if(h.k==='gust'){if(!P.hop&&!P.carried&&overlap({x:hx,y:hy,w,h:hh},P)){moveEnt(P,(h.dx||0)*0.6,(h.dy||0)*0.6);if(h.t%40===0)puff(P.x+5,P.y+5,'#ffffff',2);}}
    else if(h.k==='icicle'){if(!h.state)h.state='hang';
      if(h.state==='hang'){if(h.rearm>0)h.rearm--;else if(Math.abs(P.x+5-(hx+8))<9&&P.y>hy&&P.y-hy<6*T&&!P.hurt){h.state='fall';h.fy=hy+6;h.ty=P.y;if(hazInView(hx,hy))audio.sfx('push');}}
      else if(h.state==='fall'){h.fy+=4;if(h.fy>=h.ty){h.state='shard';h.st=70;G.shake=Math.max(G.shake||0,3);puff(hx+8,h.fy+8,'#dff4ff',8);if(!P.roll&&overlap({x:hx+3,y:h.fy+2,w:10,h:12},P)){chill(0.3,null);hurtPlayer(0.06,null,2,'icicle');}}}
      else if(h.state==='shard'){if(--h.st<=0){h.state='hang';h.rearm=200;}}}
    if(Math.abs(hx-P.x)<96&&Math.abs(hy-P.y)<80)near=true;}
  if(near)tip('nghaz','NEW GAME+: the land has changed. Flues, brambles, gusts and icicles mark where.');}
function dayN(){return G.dayN||0;}
function pantryToday(){const d=dayN();return [0,1,2].map(k=>SNACK_IDS[(d*2+k)%SNACK_IDS.length]);}
function snackOn(id){return !!(G.snack&&G.snack.id===id&&G.snack.t>0);}
function eatSnack(id,who){const s=SNACKS[id];G.snack={id,t:SNACK_DUR};bump('snacks');audio.sfx('glaze');puff(P.x+5,P.y+5,s.col,8);say([s.name.toUpperCase()+': '+s.desc+' It lasts about '+Math.round(SNACK_DUR/60)+' seconds.'],null,who);}
function updateSnack(){if(!G.snack)return;G.snack.t--;if(G.snack.id==='cocoa'&&!P.melting)P.toast=Math.max(0,P.toast-0.0012);if(G.snack.t<=0){const s=SNACKS[G.snack.id];G.snack=null;if(!G.banner)G.banner={title:'SNACK',text:'The '+s.name+' has worn off.',t:120};}}
function tradeIn(o){const t=tops();const list=Object.keys(t.owned).filter(id=>t.owned[id]&&TOPPINGS[id]&&!hasTop(id));if(!list.length){say(["Nothing to trade. I take toppings you own but are not wearing; six sprinkles each."],null,o.name);return;}
  ask('Trade in a topping? Six sprinkles each.',list.map(id=>TOPPINGS[id].name).concat(['Nothing']),i=>{if(i<0||i>=list.length)return;const id=list[i];delete t.owned[id];G.coins+=6;bump('tradeins');audio.sfx('coin');say([TOPPINGS[id].name+' handed over. Six sprinkles. '+(list.length>1?'Anything else?':'That is the lot.')],null,o.name);saveGame();});}
function shopMenu(o){if(nightAmount()>0.5&&!o.openLate){say(["We're closed for the night, dearie. Come back in the morning, or sleep it off at home."],null,o.name);return;}
  const items=o.shop.filter(it=>!(it.once&&G.items[it.id])&&!(it.id==='glaze'&&(G.items.glazeBought||0)>=3)&&!(it.top&&tops().owned[it.top])&&!(it.needs&&!G.flags[it.needs])&&!(it.hat&&G.flags['hat_'+it.hat])&&!(it.when&&!it.when.includes(marketPhase()))&&!(it.snack&&!pantryToday().includes(it.snack)));if(!items.length){say(["Nothing left to sell you today!"],null,o.name);return;}
  const locked=it=>it.badges&&badgeCount()<it.badges;
  ask(`Buy something? You have ${G.coins} sprinkles.`,items.map(it=>locked(it)?`${it.name} (needs ${it.badges} badges)`:it.price?`${it.craft?'Craft: ':''}${it.name} (${it.price})`:it.name).concat(['Nothing']),i=>{if(i<0||i>=items.length)return;const it=items[i];
    if(locked(it)){say([`That one's for the badge shelf. Come back with ${it.badges} badges; you have ${badgeCount()}.`],null,o.name);return;}
    if(G.coins<it.price){say(["Not enough sprinkles, I'm afraid. Monsters and bushes drop them."],null,o.name);return;}
    if(it.id==='tradein'){tradeIn(o);return;}
    G.coins-=it.price;audio.sfx('item');
    if(it.snack){eatSnack(it.snack,o.name);}
    else if(it.top){giveTopping(it.top,o.name);}
    else if(it.id==='frost'){G.items.frost++;say(["One FROST JAR. Press V (ITEM) to throw it. Freezes lava into a crust and snuffs any flame, even the blue ones."],null,o.name);}
    else if(it.id==='lamp'){G.items.lamp=true;say(["A sturdy LAMP. Dark caves and dark nights will be a lot friendlier now."],null,o.name);}
    else if(it.id==='glaze'){G.items.glazeBought=(G.items.glazeBought||0)+1;giveCap(0.1);say(["Honey glaze, fresh from the oven. Your TOAST meter grows a little."],null,o.name);}
    else if(it.id==='swordlv'){G.items.swordLv=2;say(["There. Sharp enough to split a sprinkle. Your sword now hits twice as hard."],null,o.name);}
    else if(it.hat){G.flags['hat_'+it.hat]=true;say([`Puff got the ${HATS[it.hat].name.toUpperCase()}! Put it on from the GEAR tab or the badge wall.`],null,o.name);}
    else if(it.id==='bag'){const r=Math.random();if(r<0.3){G.coins+=12;say(["The bag held... twelve sprinkles! More than you paid. Don't tell the others."],null,o.name);}else if(r<0.7){G.items.frost+=2;say(["Two FROST JARS, wrapped in wax paper. Not bad for a bag."],null,o.name);}else{G.items.frost++;say(["One FROST JAR and a lot of crumpled paper. That's the gamble, dear."],null,o.name);}}
    saveGame();});}
function updateFollower(){const F=G.F;if(!F)return;F.frame++;
  if(F.parked){F.toast=Math.max(0,F.toast-0.002);return;}
  F.trail.push({x:P.x,y:P.y});if(F.trail.length>14)F.trail.shift();
  const d=Math.hypot(P.x-F.x,P.y-F.y);if(d>120){F.x=P.x;F.y=P.y+12;F.trail=[];}
  else if(d>16){const t=F.trail[0];F.x+=(t.x-F.x)*0.25;F.y+=(t.y-F.y)*0.25;}
  if(FALL.has(G.map.t[Math.floor((F.y+5)/T)]?.[Math.floor((F.x+5)/T)])){F.x=P.x;F.y=P.y+12;F.trail=[];} // buddies never step off a cloud
  let heat=0;for(const e of G.ents){if(e.type!=='enemy'||e.dead)continue;const dd=dist(e,F);if(dd<e.radius)heat+=e.heat*(1-dd/e.radius);}
  const ci=Math.floor((F.x+5)/T),cj=Math.floor((F.y+5)/T);for(let j=cj-1;j<=cj+1;j++)for(let i=ci-1;i<=ci+1;i++){if(G.map.t[j]?.[i]==='L'&&!(G.frozen[i+','+j]>0))heat+=F.id==='fluff'?0:0.5;}
  F.heating=heat>0;if(heat>0)F.toast=Math.min(1,F.toast+heat*0.002*G.map.heat);else F.toast=Math.max(0,F.toast-0.001);
  if(F.toast>=1){const n=BUDDY_NAMES[F.id];G.follower=null;G.F=null;say([`${n} is too toasty to go on! "S-sorry Puff, I'm heading home to cool off!"`],null,n);saveGame();}}
function frostThrow(){const d=dirVec(P.dir);P.frostProj={x:P.x+3,y:P.y+2,vx:d[0]*3,vy:d[1]*3,t:0};audio.sfx('throw');}
function frostLand(x,y){const i=Math.floor(x/T),j=Math.floor(y/T);for(const[a,b]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]]){if(G.map.t[j+b]?.[i+a]==='L')G.frozen[(i+a)+','+(j+b)]=360;}
  for(const e of G.ents){if(e.type==='enemy'||e.dead)if(!e.boss&&!e.mini&&(e.flame||e.blue)&&Math.hypot(e.x+5-x,e.y+5-y)<26){e.hp=0;e.dead=20;puff(e.x+5,e.y+5,'#8fc0ff',8);}}
  G.shots=G.shots.filter(s=>Math.hypot(s.x-x,s.y-y)>30);
  for(const o of G.map.objs)if(o.type==='torch'&&!o.out&&Math.hypot(o.x*T+8-x,o.y*T+4-y)<26)douseTorch(o);
  for(let k=0;k<14;k++)G.fx.push({x,y,vx:Math.cos(k/14*6.28)*1.5,vy:Math.sin(k/14*6.28)*1.5,life:18,col:'#bfefff'});audio.sfx('freeze');refreshSolids();}
function frostSweep(){const cx=P.x+5,cy=P.y+5;P.atk=12;P.atkType='sweep';P.toast=Math.min(P.cap,P.toast+0.15);
  for(const e of G.ents){if(e.type!=='enemy'||e.dead||e.boss||e.mini)continue;if((e.flame||e.blue)&&dist(e,P)<44){e.hp=0;e.dead=20;puff(e.x+5,e.y+5,'#8fc0ff',8);douseAt(e.x+5,e.y+5);}}
  for(const o of G.map.objs)if(o.type==='torch'&&!o.out&&Math.hypot(o.x*T+8-cx,o.y*T+4-cy)<44)douseTorch(o);
  G.shots=G.shots.filter(s=>Math.hypot(s.x-cx,s.y-cy)>50);
  for(let k=0;k<20;k++)G.fx.push({x:cx,y:cy,vx:Math.cos(k/20*6.28)*2.2,vy:Math.sin(k/20*6.28)*2.2,life:20,col:'#bfefff'});audio.sfx('freeze');G.shake=4;}
function spearThrow(){const d=dirVec(P.dir);P.spearOut={x:P.x+3,y:P.y+2,vx:d[0]*3.5,vy:d[1]*3.5,t:0,ret:false,dir:P.dir};audio.sfx('throw');}
function updateMechanics(){
  if(G.scene==='play'&&!G.paused){G.dayT=(G.dayT+1)%14400;if(G.dayT===0)G.dayN=dayN()+1;G.playT++;updateWeather();updateSnack();updateHazards();if(hasTop('dream')&&!P.melting&&G.t%2===0)P.toast=Math.max(0,P.toast-0.0012);if(G.playT%60===0){G.stats=G.stats||{melts:{},causes:{},time:{}};const a=areaName();G.stats.time[a]=(G.stats.time[a]||0)+1;}if(G.playT%45===7&&!G.cut)checkBadges();}
  for(const s of G.steam)s.ttl--;G.steam=G.steam.filter(s=>s.ttl>0);
  for(const g of G.goo)g.ttl--;G.goo=G.goo.filter(g=>g.ttl>0);for(const g of G.taffy)g.ttl--;G.taffy=G.taffy.filter(g=>g.ttl>0);
  let thaw=false;for(const k in G.frozen){G.frozen[k]--;if(G.frozen[k]<=0){delete G.frozen[k];thaw=true;}}
  if(thaw){refreshSolids();if(hitsWall(P.x,P.y,P.w,P.h)&&!P.hop){const t=nearestFree(Math.floor((P.x+5)/T),Math.floor((P.y+5)/T));hopTo(t.i,t.j,12,true);audio.sfx('hop');}}
  if(P.spearOut){const s=P.spearOut;s.t++;
    if(!s.ret){s.x+=s.vx;s.y+=s.vy;if(s.t>40||solidAt(s.x+5,s.y+5)&&!G.map.solidObj[Math.floor((s.x+5)/T)+','+Math.floor((s.y+5)/T)])s.ret=true;
      const sb={x:s.x,y:s.y,w:10,h:10};
      for(const e of G.ents){if(e.type==='enemy'||!e.dead)if(!e.dead&&!e.pinned&&(e.flame||e.blue)&&!e.boss&&overlap(sb,e)){e.pinned=120;e.vx=e.vy=0;puff(e.x+5,e.y+5,'#8fc0ff',6);audio.sfx('douse');s.ret=true;}}
      for(const o of G.map.objs)if(o.type==='torch'&&!o.out&&overlap(sb,{x:o.x*T,y:o.y*T-6,w:16,h:20}))douseTorch(o);
      for(const sh of G.shots)if(overlap(sb,{x:sh.x,y:sh.y,w:6,h:6})){sh.life=0;puff(sh.x+3,sh.y+3,'#9cc8ff',3);}}
    else{const dx=P.x+3-s.x,dy=P.y+2-s.y;const d=Math.hypot(dx,dy);if(d<6){P.spearOut=null;}else{s.x+=dx/d*4;s.y+=dy/d*4;}}}
  if(P.frostProj){const f=P.frostProj;f.t++;f.x+=f.vx;f.y+=f.vy;if(f.t>=16||solidAt(f.x+5,f.y+5)&&G.map.t[Math.floor((f.y+5)/T)]?.[Math.floor((f.x+5)/T)]!=='L'){frostLand(f.x+5,f.y+5);P.frostProj=null;}}
  // a block pushed into a dead corner slides back to its start after a few seconds
  for(const o of G.map.objs){if(o.type!=='block')continue;const onPlate=G.map.t[o.y]?.[o.x]==='o';const free=[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>tileFree(o.x+a,o.y+b)).length;
    const dead=!onPlate&&free<4; // against any wall it can never be pushed back toward the plate
    o.stuckT=dead?(o.stuckT||0)+1:0;if(o.stuckT>180&&(o.x!==o.ox||o.y!==o.oy)){o.ax=(o.x-o.ox)*16;o.ay=(o.y-o.oy)*16;o.x=o.ox;o.y=o.oy;o.stuckT=0;refreshSolids();audio.sfx('push');G.banner={title:'BLOCK',text:'The block grinds back to where it started.',t:150};}}
  if(G.flags.bossFight!==G.lastFight){G.lastFight=G.flags.bossFight;refreshSolids();}
  const th=tideHigh();if(th!==G.lastTide){G.lastTide=th;if(G.map.objs.some(o=>o.type==='tide')){refreshSolids();if(th&&hitsWall(P.x,P.y,P.w,P.h)){const t=nearestFree(Math.floor((P.x+5)/T),Math.floor((P.y+5)/T));hopTo(t.i,t.j,12,true);P.soggy=600;audio.sfx('splash');}G.banner={title:'TIDE',text:th?'The tide is coming in. The pools are deep water now.':'The tide is going out. The pools are shallow again.',t:150};}}
  if(G.gauntlet)updateGauntlet();}
function startGauntlet(){G.gauntlet={stage:1,t:0,spawnT:G.t+60};G.ents=G.ents.filter(e=>!e.boss&&!e.mini);say(["The plinths glow. Something heavy lands behind you..."]);}
// Boss Rush: every boss and mini-boss in the trophy room, back to back, on one clock. Opens at the pedestal once all eight are beaten.
const RUSH_ORDER=[['toad','MAGMA TOAD','"Back for seconds?"',35,9],['golem','COAL GOLEM','It does not speak. It leans.',35,8],['bogtoad','BOG TOAD','"Dry floor. Rude."',35,9],['butler','GUMDROP BUTLER','"The second course, sir."',35,8],['chewy','SIR CHEWY','"Have at thee, pudding."',35,8],
  ['marshal','FROST MARSHAL','"At ease. Forever."',35,8],['kraken','KRAKEN','Something wet rises through the flagstones.',35,8],['ovenlord','OVEN LORD','"Room for one more in the kitchen?"',35,8],['boss','PYRE LORD','"You again. Fine. AGAIN."',35,7]];
const BOSS_FLAG_OF={toad:'toadDead',golem:'golemDead',bogtoad:'bogtoadDead',butler:'butlerDead',chewy:'chewyDead',marshal:'marshalDead',kraken:'krakenDead',ovenlord:'ovenDead',boss:'bossDead'};
function rematchCount(){return RUSH_ORDER.filter(r=>G.bestBoss&&G.bestBoss[r[0]]!=null).length;}
function startRematch(i){const[kind,title]=RUSH_ORDER[i];G.gauntlet={rush:true,rematch:i,i,t:0,spawnT:G.t+60,stage:0,splits:[]};G.ents=G.ents.filter(e=>!e.boss&&!e.mini&&!e.tent);G.shots=[];G.flags.bossFight=true;say(["The plaque glows. One plinth hums. "+title.charAt(0)+title.slice(1).toLowerCase()+" is coming back for seconds."]);}
function finishRematch(g){const kind=RUSH_ORDER[g.rematch][0],title=RUSH_ORDER[g.rematch][1],t=g.t;G.bestBoss=G.bestBoss||{};const best=G.bestBoss[kind]==null||t<G.bestBoss[kind];if(best)G.bestBoss[kind]=t;
  G.gauntlet=null;G.flags.bossFight=false;G.bossPhase=0;audio.play('keep');say([title+' rematch won in '+fmtTime(t)+'!'+(best?' A new best time!':' Best: '+fmtTime(G.bestBoss[kind])+'.'),rematchCount()>=RUSH_ORDER.length?'Every plaque has a time under it. The trophy room is a kitchen record board now.':(RUSH_ORDER.length-rematchCount())+' plaque'+(RUSH_ORDER.length-rematchCount()===1?'':'s')+' still without a time.'],null,'REMATCH');saveGame();}
function rushReady(){return BOSS_FLAGS.every(k=>G.flags[k]);}
function rushCount(){return BOSS_FLAGS.filter(k=>G.flags[k]).length;}
function startRush(){G.gauntlet={rush:true,i:0,t:0,spawnT:G.t+60,stage:0,splits:[]};G.ents=G.ents.filter(e=>!e.boss&&!e.mini&&!e.tent);G.shots=[];G.flags.bossFight=true;say(["Every plinth glows at once. The whole menu is coming out of the kitchen..."]);}
function rushSpawn(g){const[kind,title,text,x,y]=RUSH_ORDER[g.i];const b=mkEnemy({kind,x,y});G.ents.push(b);G.flags.bossFight=true;if(kind==='boss')audio.play('boss');audio.sfx('boss');G.shake=10;G.banner={title,text,t:150};}
function rushKill(e){const g=G.gauntlet;g.i++;(g.splits||(g.splits=[])).push(g.t);G.shots=[];G.meteors=[];G.patches=[];G.bossPhase=0;for(const x of G.ents)if((x.kind==='crumb'||x.kind==='tent'||x.kind==='snowslime'||x.kind==='ember')&&!x.dead)x.dead=20;
  P.toast=Math.max(0,P.toast-0.25);P.cold=0;P.snared=0;puff(P.x+5,P.y+5,'#9cc8ff',12);audio.sfx('steam'); // the plinths breathe out a cold mist between courses
  if(g.rematch!=null||g.i>=RUSH_ORDER.length)g.stage=3;else g.spawnT=G.t+90;}
function finishRush(g){if(g.rematch!=null)return finishRematch(g);const t=g.t;const best=G.bestRush==null||t<G.bestRush;if(best){G.bestRush=t;try{localStorage.setItem('marshmallow-quest-best-rush',String(t));}catch(e){}}
  const sp=(g.splits||[]).map((x,i)=>RUSH_ORDER[i][0].toUpperCase()+' '+fmtTime(x-(g.splits[i-1]||0)));G.flags.rushDone=true;
  G.gauntlet=null;G.flags.bossFight=false;G.bossPhase=0;audio.play('keep');say([`BOSS RUSH cleared in ${fmtTime(t)}!`+(best?' A new best time!':' Best: '+fmtTime(G.bestRush)+'.'),RUSH_ORDER.length+' courses, no seconds. The plinths go dark, satisfied.'].concat(sp.length?['Splits: '+sp.join(', ')+'.']:[]),null,'BOSS RUSH');saveGame();}
function updateGauntlet(){const g=G.gauntlet;g.t++;
  if(g.rush){if(g.spawnT&&G.t>=g.spawnT){g.spawnT=0;rushSpawn(g);}if(g.stage===3)finishRush(g);return;}
  if(g.stage===1&&g.spawnT&&G.t>=g.spawnT){g.spawnT=0;G.ents.push(mkEnemy({kind:'toad',x:35,y:9}));audio.sfx('boss');G.shake=6;}
  if(g.stage===2&&g.spawnT&&G.t>=g.spawnT){g.spawnT=0;const b=mkEnemy({kind:'boss',x:35,y:7});G.ents.push(b);G.flags.bossFight=true;audio.play('boss');audio.sfx('boss');G.shake=10;}
  if(g.stage===4&&g.spawnT&&G.t>=g.spawnT){g.spawnT=0;const b=mkEnemy({kind:'ovenlord',x:35,y:8});G.ents.push(b);G.flags.bossFight=true;audio.sfx('boss');G.shake=10;G.banner={title:'OVEN LORD',text:'"Room for one more in the kitchen?"',t:150};}
  if(g.stage===3){const t=g.t;const best=G.best==null||t<G.best;if(best){G.best=t;try{localStorage.setItem('marshmallow-quest-best',String(t));}catch(e){}}
    G.gauntlet=null;G.flags.bossFight=false;audio.play('keep');say([`Gauntlet cleared in ${fmtTime(t)}!`+(best?' A new best time!':' Best: '+fmtTime(G.best)+'.')],null,'GAUNTLET');}}

