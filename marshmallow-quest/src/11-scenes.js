// ---------- title, intro, ending ----------
function nightSky(){const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0d0a2a');g.addColorStop(1,'#2a1a48');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  const rnd=seeded(9);for(let i=0;i<40;i++){const sx=rnd()*W|0,sy=rnd()*120|0;ctx.fillStyle=((G.t>>4)+i)%7===0?'#ffffff':'#c8c8ff';ctx.fillRect(sx,sy,1,1);}
  ctx.fillStyle='#fff5c0';ctx.beginPath();ctx.arc(210,34,12,0,7);ctx.fill();ctx.fillStyle='#0d0a2a';ctx.beginPath();ctx.arc(216,30,10,0,7);ctx.fill();}
function dawnSky(k){const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,`rgb(${13+k*120|0},${10+k*90|0},${42+k*120|0})`);g.addColorStop(1,`rgb(${42+k*213|0},${26+k*150|0},${72+k*60|0})`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  ctx.fillStyle=`rgba(255,220,120,${k})`;ctx.beginPath();ctx.arc(200,120-k*60,14,0,7);ctx.fill();}
function villageBack(){for(let i=0;i<Math.ceil(W/16);i++)for(let j=0;j<5;j++)ctx.drawImage(tile(((i*7+j*13)%9===0)?'f':'.',0,0,(i+j)%3),i*T,144+j*T);
  for(let i=0;i<Math.ceil(W/16);i++)ctx.drawImage(tile('p',0,0,i%3),i*T,176);ctx.fillStyle='rgba(10,6,40,0.45)';ctx.fillRect(0,144,W,H-144);
  drawDonutHouse(14,96,0,G.t);drawDonutHouse(190,96,2,G.t);ctx.fillStyle='rgba(10,6,40,0.3)';ctx.fillRect(0,90,W,60);}
function drawTitle(){nightSky();villageBack();uiShift(drawTitleBody);}
function drawTitleBody(){drawMallow(120,162,0,(G.t>>4)&1?0:2,0,'happy',Math.sin(G.t/18)*1.3);ctx.drawImage(EMBER[(G.t>>3)&1],56,162);ctx.drawImage(EMBER[(G.t>>3)&1^1],180,162);lights=[{x:64,y:170,r:24},{x:188,y:170,r:24}];
  drawLogo(W/2,22,G.t);drawLights();
  const items=menuItems();const rh=items.length>9?10:11;const by=items.length>11?62:items.length>9?70:80;const page=menuPage();
  const head=page!=='main'?12:0;drawBox(36,by,184,18+head+items.length*rh);if(head){text(page==='slots'?'SAVE SLOTS':page==='keys'?'KEYS':page==='screen'?'SCREEN':page==='assist'?'ASSIST':'OPTIONS',44,by+5,'#ffb347','left');text(document.body.classList.contains('touch')?'B:back':'X:back',212,by+5,'#7a5a30','right');}
  tapZones=items.map((s,i)=>({x:36,y:by+head+4+i*rh,w:184,h:rh,cb:()=>{if(G.menu===i)pressed.a=1;else{G.menu=i;audio.sfx('menu');}}}));
  items.forEach((s,i)=>{const sel=G.menu===i;text((sel?'> ':'')+s.label,W/2,by+head+6+i*rh,sel?'#fffaf0':'#b9a5c6','center');});
  if(G.t>>5&1)text('A to choose',W/2,by+head+6+items.length*rh,'#7a5a30','center');}
function drawHelp(){const touch=document.body.classList.contains('touch');ctx.fillStyle='rgba(23,17,28,0.96)';ctx.fillRect(0,0,W,H);text('HOW TO PLAY',W/2,6,'#ffb347','center');
  const rows=touch?[['Move','Joystick'],['Sword, talk','A'],['Spear thrust','B'],['Spear throw','B twice fast'],['Frost sweep','hold B, release'],['Vault gap','B while rolling'],['Roll / sprint','ROLL tap / hold'],['Item / Mallo','ITEM'],['Pause, map','START'],['Menus','flick stick, tap']]
    :[['Move','Arrows / WASD'],['Sword, talk','Z or J'],['Spear thrust','X or K'],['Spear throw','X twice fast'],['Frost sweep','hold X, release'],['Vault gap','X while rolling'],['Roll / sprint','C / L, hold Shift'],['Item / Mallo','V or I'],['Pause, map','Enter'],['Mute','M']];
  rows.forEach((r,i)=>{text(r[0],14,20+i*11,'#b9a5c6');text(r[1],118,20+i*11,'#fffaf0');});
  ctx.fillStyle='#4a3756';ctx.fillRect(14,132,W-28,1);
  ['Fire TOASTS you. Full = melt.','Jars, water, houses cool you.','Soggy Puff cannot be toasted.','Saves at doors, chests, beds,','or PAUSE, SYSTEM, Save game.'].forEach((l,i)=>text(l,14,138+i*11,'#e9d6c4'));
  if(G.t>>4&1)text(touch?'TAP OR A TO CLOSE':'A OR ENTER TO CLOSE',W/2,H-16,'#ffb347','center');tapZones=[{x:0,y:0,w:W,h:H,cb:()=>{pressed.a=1;}}];}
function menuPage(){return G.menuPage||'main';}
function menuItems(){const it=[];const page=menuPage();
  if(page==='slots'){it.push({id:'slot',label:slotLabel(curSlot())});it.push({id:'slots',label:'SLOT DETAILS'});const empty=G.hasSave?[1,2,3].find(n=>n!==curSlot()&&!slotInfo(n)):null;if(empty)it.push({id:'copy',label:'COPY TO SLOT '+empty});
    if(G.hasSave)it.push({id:'name',label:slotName(curSlot())?'RENAME SLOT':'NAME SLOT'});if(G.hasSave)it.push({id:'erase',label:'ERASE SAVE'});it.push({id:'back',label:'BACK'});return it;}
  if(page==='keys'){for(const act in ACTION_NAMES){it.push({id:'bind_'+act,label:(G.rebind===act?'> press a key...':ACTION_NAMES[act]+': '+bindingsFor(act).slice(0,2).join(' '))});}it.push({id:'keysreset',label:'RESET KEYS'});it.push({id:'back',label:'BACK'});return it;}
  if(page==='opts'){it.push({id:'diff',label:'DIFFICULTY: '+(hard()?'HARD':easy()?'EASY':'NORMAL')});it.push({id:'timer',label:'TIMER: '+(G.opts.timer?'ON':'OFF')});it.push({id:'flash',label:'FLASH: '+(G.opts.flash==='reduced'?'REDUCED':G.opts.flash==='normal'?'NORMAL':'AUTO')});it.push({id:'cool',label:'COOLING: '+(G.opts.cooling==='jars'?'JARS ONLY':'NORMAL')});it.push({id:'attract',label:'TITLE DEMO: '+(G.opts.attract===false?'OFF':'ON')});it.push({id:'assistmenu',label:'ASSIST MODE'+(assistOn()?' *':'')});it.push({id:'screenmenu',label:'SCREEN & DISPLAY'});if(!document.body.classList.contains('touch'))it.push({id:'keysmenu',label:'KEY BINDINGS'});it.push({id:'back',label:'BACK'});return it;}
  if(page==='assist'){for(const a of ASSISTS)it.push({id:'as_'+a.id,label:a.label+': '+(assist(a.id)?'ON':'OFF')});it.push({id:'back',label:'BACK'});return it;}
  if(page==='screen'){it.push({id:'wide',label:'SCREEN: '+(G.opts.wide==='cinema'?'16:9':G.opts.wide?'WIDE':'CLASSIC')});it.push({id:'full',label:'FULL SCREEN: '+(fullOn()?'ON':'OFF')});it.push({id:'install',label:'INSTALL AS APP'});it.push({id:'savefile',label:'SAVE GAME FILE'});
    if(document.body.classList.contains('touch')){const t=touchOpts();it.push({id:'bsize',label:'BUTTONS: '+['SMALL','NORMAL','LARGE'][t.size]});it.push({id:'hand',label:'LAYOUT: '+(t.left?'LEFT-HANDED':'RIGHT-HANDED')});it.push({id:'swipe',label:'SWIPE ROLL: '+(t.swipe?'ON':'OFF')});}it.push({id:'back',label:'BACK'});return it;}
  if(G.hasSave)it.push({id:'cont',label:'CONTINUE'});it.push({id:'new',label:'NEW GAME'});if(G.savedCleared)it.push({id:'ngp',label:'NEW GAME+'});
  it.push({id:'slotsmenu',label:'SAVE SLOTS'+(slotName(curSlot())?': '+slotName(curSlot()):' '+curSlot())});it.push({id:'optsmenu',label:'OPTIONS'});it.push({id:'help',label:'HOW TO PLAY'});return it;}
function setMenuPage(p){G.menuPage=p;G.menu=0;audio.sfx('menu');}
function touchOpts(){if(!G.opts.touch)G.opts.touch={size:1,left:false,swipe:true};return G.opts.touch;}
function applyTouchOpts(){const t=touchOpts();document.documentElement.style.setProperty('--btnscale',[0.85,1,1.2][t.size]);document.body.classList.toggle('lefty',!!t.left);if(typeof fit==='function')fit();}
function saveOpts(){try{localStorage.setItem('marshmallow-quest-opts',JSON.stringify({diff:G.diff,opts:G.opts}));}catch(e){}}
function loadOpts(){try{const d=JSON.parse(localStorage.getItem('marshmallow-quest-opts'));if(d){G.diff=d.diff||'normal';G.opts=d.opts||G.opts;}if(wideW(G.opts.wide)!==W)setWide(G.opts.wide);const b=localStorage.getItem('marshmallow-quest-best');if(b)G.best=+b;const br=localStorage.getItem('marshmallow-quest-best-rush');if(br)G.bestRush=+br;const sv=JSON.parse(localStorage.getItem(saveKey()));G.savedCleared=!!(sv&&sv.cleared);}catch(e){}applyTouchOpts();if(G.opts.full==null)G.opts.full=true;if(G.opts.full&&!fullOn())setFill(true);else if(!G.opts.full&&!document.fullscreenElement)setFill(false);}
const INTRO=[{len:260,txt:'Donut Village, one warm summer night. Puff and the buddies are out watching the stars.'},
  {len:300,txt:'Fire monsters from EMBER KEEP! They grab every marshmallow they can reach...'},
  {len:260,txt:'...except Puff. Fluff, Mallo, Squish, Dot and Bibi are carried off to the castle in the north.'},
  {len:1e9,txt:''}];
function drawIntro(){const ph=G.introPhase,it=G.introT;nightSky();villageBack();lights=[];
  const bx=[52,84,150,182,214],by=[160,166,164,160,166];
  let lift=0,toast=0,emberY=-30,shake=0;
  if(ph===1){const k=Math.min(1,it/120);emberY=-30+k*(170);toast=Math.max(0,(it-120)/150);}
  if(ph>=2){const k=Math.min(1,it/150);lift=k*k*220;toast=0.7;shake=ph===2?Math.sin(it/2)*(it<60?1:0):0;}
  for(let i=0;i<5;i++){const y=by[i]-lift;if(ph>=1&&ph<3){const ey=ph===1?Math.min(emberY,by[i]-14):by[i]-14-lift;ctx.drawImage(EMBER[(G.t>>3)&1],bx[i]-3,ey-6);lights.push({x:bx[i]+5,y:ey+2,r:22});}
    if(y>-20&&ph<3){drawShadow(bx[i]+5,by[i]+13,10);drawMallow(bx[i]-3,y-3,0,ph===0?((G.t>>4)&1?0:2):0,Math.min(1,toast),toast>0.2?'sad':'happy');}}
  drawMallow(117+shake,163,ph>=2?0:1,ph===0?((G.t>>5)&1?0:2):0,0,ph>=2?'sad':'ok');
  drawLights();
  if(ph<3){const lines=wrap(INTRO[ph].txt);drawBox(8,8,W-16,12+lines.length*11);lines.forEach((l,i)=>text(l,16,14+i*11));if(G.t>>4&1)text('A: next  START: skip',W-16,H-14,'#b9a5c6','right');}
  else{drawBox(24,36,W-48,130);text('YOUR QUEST',W/2,46,'#ffb347','center');ctx.fillStyle='#7a5a30';ctx.fillRect(40,58,W-80,1);
    const lines=['Rescue all 5 buddies from','Ember Keep.','','Fire TOASTS you. Toast all','the way and you melt!','','First: talk to the ELDER','in the PINK donut house.'];lines.forEach((l,i)=>text(l,W/2,64+i*10,i<2?'#fffaf0':'#e9d6c4','center'));
    if(G.t>>4&1)text('PRESS A TO BEGIN',W/2,152,'#fffaf0','center');}}
const CREDITS=['MARSHMALLOW QUEST','','Puff ........... You','Fluff, Mallo, Squish,','Dot and Bibi .. Rescued','King Mallow ... Restored','','Pyre Lord ..... Doused','Magma Toad .... Deflated','','Donut Village thanks you.','Glaze party at Crumb\'s.','','Thanks for playing!'];
function drawEnding(){const t=G.endT;const k=Math.min(1,t/900);dawnSky(k);
  for(let i=0;i<Math.ceil(W/16);i++)for(let j=0;j<5;j++)ctx.drawImage(tile(((i*7+j*13)%9===0)?'f':'.',0,0,(i+j)%3),i*T,144+j*T);for(let i=0;i<Math.ceil(W/16);i++)ctx.drawImage(tile('p',0,0,i%3),i*T,176);
  ctx.fillStyle=`rgba(10,6,40,${0.45*(1-k)})`;ctx.fillRect(0,144,W,H-144);drawDonutHouse(14,96,0,G.t);drawDonutHouse(190,96,2,G.t);ctx.fillStyle=`rgba(10,6,40,${0.3*(1-k)})`;ctx.fillRect(0,90,W,60);
  // the parade walks home from the right, Puff leading, the King last
  const start=W+20,speed=0.45;const px=start-t*speed;
  for(let i=0;i<6;i++){const x=px+i*22;const y=165+Math.sin(G.t/6+i)*1.5;if(x>-20&&x<W+20){drawShadow(x+5,y+13,10);if(i===5)drawCrown(x-1,y-8);drawMallow(x-3,y-3,2,(G.t>>3)&3,0,'happy');if(i===0)drawHat(x-3,y-3+WALK[(G.t>>3)&3][1],2);}}
  if(t>420){const alpha=Math.min(1,(t-420)/60);ctx.fillStyle=`rgba(23,17,28,${alpha*0.6})`;ctx.fillRect(0,0,W,H);ctx.globalAlpha=alpha;const sy=H-(t-420)*0.35;CREDITS.forEach((l,i)=>{const y=sy+i*14;if(y>-10&&y<H-HUD+10)text(l,W/2,y,i===0?'#ffb347':'#fffaf0','center');});ctx.globalAlpha=1;}
  if(t>180&&(G.t>>5&1))text('PRESS START',W/2,200,'#fffaf0','center');}

// ---------- main loop ----------
function resetWorld(){for(const k in MAPS)for(const o of MAPS[k].objs){delete o.talked;delete o.hits;delete o.out;delete o.cut;}
  for(const k in MAPS)MAPS[k].objs=MAPS[k].objs.filter(o=>!o.fromBush&&!o.drop&&o.type!=='sprinkle');G.msg=null;G.msgQ=[];G.choice=null;G.goal='';G.banner=null;G.bossPhase=0;G.gauntlet=null;}
function newGame(plus){const keep=plus?{cap:P.cap,coins:G.coins,items:G.items,seals:G.seals,toppings:G.toppings,badges:G.badges||{},best:G.best,hat:G.hat}:null;
  G.flags={};G.freed={};G.opened={};G.q={};G.taken={};G.deaths=0;G.win=false;G.visited={};G.stats={melts:{},causes:{},time:{}};G.badges={};G.hat=null;G.bestBoss={};G.dayN=0;G.snack=null;G.post={};G.weather='clear';G.nextWeather=null;G.hail=[];G.puddles=null;G.coins=0;G.items={frost:0,lamp:false,swordLv:1};G.seals=0;G.toppings=null;G.follower=null;G.F=null;G.dayT=2600;G.playT=0;G.cleared=false;G.ngplus=!!plus;
  resetWorld();Object.assign(P,mkPlayer(0,0));G.lastHome={map:'home',x:5,y:7};
  if(plus){P.cap=keep.cap;G.coins=keep.coins;G.items=keep.items;G.seals=keep.seals;G.toppings=keep.toppings;G.badges=keep.badges;G.hat=keep.hat||null;G.flags.sword=true;G.flags.spear=true;G.diff='hard';for(let k=1;k<=4;k++)if(k<=keep.seals)G.flags['seal'+k]=true;}
  loadMap('overworld',24,52,1);G.scene='play';
  if(plus)say(["NEW GAME+. The fire came back, and this time it reached the village. Puff keeps the sword, the spear and every upgrade. The monsters keep nothing back."],null,'NG+');}
function continueGame(){resetWorld();Object.assign(P,mkPlayer(0,0));if(!loadSave())return newGame();
  loadMap(G.saved.map,G.saved.tx,G.saved.ty,0);G.scene='play';G.goal=goalText();}
// ---------- attract mode: after a while on the title, the game plays itself through a few vignettes ----------
const ATTRACT_MS=12000;
const VIGNETTES=[
  {map:'overworld',tx:24,ty:36,dir:1,dur:300,cap:'Toasty Woods: sword and roll',setup(){G.ents=G.ents.filter(e=>!e.wisp);G.ents.push(mkEnemy({kind:'ember',x:23,y:31}));},
    drive(t){if(t<70)keys.up=1;else if(t<95)keys.left=1;else if(t===100)tapKey('a');else if(t>120&&t<190)keys.right=1;else if(t===195)tapKey('a');else if(t>210&&t<260)keys.up=1;else if(t===265)tapKey('c');}},
  {map:'cave',tx:12,ty:13,dir:1,dur:300,cap:'Cinder Cave: the Fire Spear',setup(){G.ents.push(mkEnemy({kind:'ember',x:12,y:10}));G.ents.push(mkEnemy({kind:'ember',x:15,y:11}));},
    drive(t){if(t<30)keys.up=1;else if(t===40)tapKey('b');else if(t===47)tapKey('b');else if(t>110&&t<160)keys.right=1;else if(t===165)tapKey('b');else if(t>200&&t<250)keys.left=1;else if(t===255)tapKey('c');}},
  {map:'peaks',tx:38,ty:18,dir:2,dur:300,cap:'Frosted Peaks: a blizzard',setup(){G.weather='storm';G.puddles=null;},
    drive(t){if(t<130)keys.left=1;else if(t<150){keys.left=1;keys.up=1;}else if(t<260)keys.up=1;else keys.left=1;}},
  {map:'sky',tx:9,ty:26,dir:3,dur:320,cap:'Sky Bakery: mind the wind',setup(){G.weather='clear';G.ents.push(mkEnemy({kind:'gull',x:14,y:22}));},
    drive(t){if(t<50)keys.right=1;else if(t<120){keys.right=1;if(windStrength(G.map.wind[0])>0.5)keys.right=0;}else if(t<200)keys.right=1;else if(t===210)tapKey('a');else if(t>230)keys.up=1;}},
  {map:'coast',tx:3,ty:14,dir:3,dur:300,cap:'Caramel Coast: low tide',setup(){G.weather='clear';G.dayT=200;G.lastTide=tideHigh();refreshSolids();},
    drive(t){if(t<110)keys.right=1;else if(t<150){keys.right=1;keys.down=1;}else if(t===155)tapKey('a');else if(t>170&&t<230)keys.down=1;else if(t===235)tapKey('c');else if(t>250)keys.right=1;}},
  {map:'coast',tx:36,ty:27,dir:1,dur:260,cap:'Sugar Lighthouse: the lamp is lit',setup(){G.weather='clear';G.dayT=10800;G.demoLit=!!G.flags.beaconLit;G.flags.beaconLit=true;G.lastTide=tideHigh();refreshSolids();},
    drive(t){if(t<40)keys.up=1;else if(t<120)keys.left=1;else if(t<200)keys.right=1;else keys.up=1;}},
  {map:'mines',tx:8,ty:24,dir:3,dur:300,cap:'Sugar Mines: ride the rails',setup(){G.weather='clear';G.ents=G.ents.filter(e=>e.x<14*T);}, // the far platform is clear so the ride back is not a brawl
    drive(t){if(t===6)tapKey('a');else if(t>80&&t<110)keys.up=1;else if(t>110&&t<140)keys.down=1;else if(t>150&&t<162)keys.left=1;else if(t===168)tapKey('a');else if(t>235)keys.left=1;}},
  {map:'castle',tx:19,ty:10,dir:1,dur:420,cap:'Ember Keep: the Pyre Lord',setup(){G.freed={fluff:1,mallo:1,squish:1,dot:1,bibi:1};G.flags.gate=true;G.flags.taunt=true;G.flags.trig_taunt=true;const e=G.map.enemies.find(x=>x.kind==='boss');const b=mkEnemy(e);b.hp=Math.ceil(b.maxhp/2);G.ents.push(b);G.flags.bossFight=true;refreshSolids();audio.play('boss');},
    drive(t){const k=t%160;if(k<40)keys.left=1;else if(k<80)keys.up=1;else if(k<120)keys.right=1;else keys.down=1;if(t%75===20)tapKey('c');if(t%50===10)tapKey('b');}}];
function tapKey(k){pressed[k]=1;pressedT[k]=performance.now();}
function startDemo(){G.demoOn=true;G.demoStart=performance.now();G.demo={i:-1,t:0};G.scene='play';G.cut=null;G.msg=null;G.msgQ=[];G.choice=null;G.help=false;G.showSlots=false;G.paused=false;
  resetWorld();Object.assign(P,mkPlayer(0,0));P.cap=3;G.flags={sword:true,spear:true,gate:true};G.freed={};G.opened={};G.q={};G.taken={};G.visited={};G.items={frost:3,lamp:true,swordLv:2,mitten:true};G.coins=12;G.seals=2;G.toppings=null;G.follower=null;G.F=null;G.weather='clear';G.puddles=null;G.dayT=4000;G.gauntlet=null;G.lastHome={map:'home',x:5,y:7};G.goal='';
  nextVignette();}
function nextVignette(){const d=G.demo;d.i++;d.t=0;if(d.i>=VIGNETTES.length){endDemo();return;}const v=VIGNETTES[d.i];for(const k in keys)keys[k]=0;clearActions();G.flags.bossFight=false;G.ents=[];G.meteors=[];G.cut=null;G.msg=null;
  loadMap(v.map,v.tx,v.ty,v.dir);P.toast=0;P.melting=0;P.hurt=0;P.cold=0;P.frozen=false;G.msg=null;G.banner=null;G.cut=null;G.goal=goalText();if(v.setup)v.setup();updateCam(true);}
function endDemo(){if(!G.demoOn)return;G.demoOn=false;G.demo=null;if(G.demoLit!=null){G.flags.beaconLit=G.demoLit;G.demoLit=null;}for(const k in keys)keys[k]=0;clearActions();P.ride=null;G.cut=null;G.msg=null;G.msgQ=[];G.msgCb=null;G.choice=null;G.paused=false;G.flags.bossFight=false;G.ents=[];G.meteors=[];if(MAPS.castle.ringOn)throneRing(false);G.weather='clear';G.puddles=null;G.zoom=1;
  resetWorld();Object.assign(P,mkPlayer(0,0));G.scene='title';G.menu=0;G.menuPage='main';checkSave();loadOpts();audio.play('village');G.lastInput=performance.now();}
function demoStep(){if((G.lastInput||0)>G.demoStart){endDemo();return;}const d=G.demo;const v=VIGNETTES[d.i];d.t++;
  if(P.melting||G.mapName!==v.map||d.t>=v.dur){nextVignette();return;}
  for(const k in keys)keys[k]=0;v.drive(d.t);}
function drawDemoOverlay(){ctx.fillStyle='rgba(23,17,28,0.7)';ctx.fillRect(W/2-30,2,60,12);if(G.t>>4&1)text('DEMO',W/2,4,'#ffb347','center');const v=G.demo&&VIGNETTES[G.demo.i];if(v&&v.cap&&G.demo.t<150){const k=Math.min(1,G.demo.t/15)*(G.demo.t>120?Math.max(0,(150-G.demo.t)/30):1);ctx.fillStyle='rgba(23,17,28,'+(0.75*k)+')';ctx.fillRect(W/2-v.cap.length*4-6,18,v.cap.length*8+12,12);ctx.globalAlpha=k;text(v.cap,W/2,20,'#e9d6c4','center');ctx.globalAlpha=1;}ctx.fillStyle='rgba(23,17,28,0.7)';ctx.fillRect(W/2-76,H-HUD-14,152,12);text('PRESS ANY BUTTON',W/2,H-HUD-12,'#fffaf0','center');}
function step(){G.t++;pollGamepad();if(G.demoOn)demoStep();
  if(justPressed('mute')){audio.setMute(!audio.muted);}
  if(G.help){if(justPressed('a')||justPressed('b')||justPressed('start'))G.help=false;pressed.c=0;pressed.item=0;return;}
  if(G.showSlots){if(justPressed('a')||justPressed('b')||justPressed('start')){G.showSlots=false;clearActions();}pressed.c=0;pressed.item=0;return;}
  if(G.showStats){if(justPressed('a')||justPressed('item')||justPressed('start')||justPressed('b'))G.showStats=false;pressed.c=0;return;}
  if(G.showBadges){if(justPressed('b')&&Object.keys(HATS).some(hatUnlocked)){cycleHat();pressed.b=0;}if(justPressed('left')){G.badgePage=Math.max(0,(G.badgePage||0)-1);audio.sfx('menu');}if(justPressed('right')){G.badgePage=Math.min(Math.ceil(BADGES.length/6)-1,(G.badgePage||0)+1);audio.sfx('menu');}if(justPressed('a')||justPressed('item')||justPressed('start')||justPressed('b')){G.showBadges=false;clearActions();}pressed.c=0;return;}
  if(G.scrap&&!G.choice){updateScrap();return;}
  if(G.choice){const c=G.choice;if(justPressed('up')){c.idx=(c.idx+c.opts.length-1)%c.opts.length;audio.sfx('menu');}if(justPressed('down')){c.idx=(c.idx+1)%c.opts.length;audio.sfx('menu');}
    if(justPressed('a')||justPressed('start')){G.choice=null;audio.sfx('menu');c.cb(c.idx);}else if(justPressed('b')){G.choice=null;c.cb(-1);}pressed.c=0;pressed.item=0;released.b=0;return;}
  if(G.scene==='title'){if(!G.choice&&!G.help&&!G.showSlots&&G.opts.attract!==false&&(G.opts.attract===true||!navigator.webdriver)&&!G.demoOn&&performance.now()-(G.lastInput||0)>ATTRACT_MS){startDemo();return;} // automation only sees the demo when the option is set explicitly
    if(justPressed('b')&&menuPage()!=='main'){G.rebind=null;setMenuPage(menuPage()==='keys'||menuPage()==='screen'?'opts':'main');pressed.b=0;return;}const items=menuItems();const n=items.length;if(justPressed('up')){G.menu=(G.menu+n-1)%n;audio.sfx('menu');}if(justPressed('down')){G.menu=(G.menu+1)%n;audio.sfx('menu');}G.menu=Math.min(G.menu,n-1);
    if(justPressed('start')||justPressed('a')){audio.unlock();const id=items[G.menu].id;
      const startNew=()=>{if(G.opts.introSeen)ask('Play the opening again?',['Watch it','Skip it'],i=>{if(i===1){newGame();}else{G.scene='intro';G.introPhase=0;G.introT=0;audio.play('village');}});else{G.scene='intro';G.introPhase=0;G.introT=0;audio.play('village');}};
      if(id==='help'){G.help=true;audio.sfx('menu');}else if(id==='cont')continueGame();else if(id==='slotsmenu')setMenuPage('slots');else if(id==='optsmenu')setMenuPage('opts');else if(id==='keysmenu')setMenuPage('keys');else if(id==='screenmenu')setMenuPage('screen');else if(id==='assistmenu')setMenuPage('assist');else if(id.startsWith('as_')){setAssist(id.slice(3),!assist(id.slice(3)));audio.sfx('menu');saveOpts();}else if(id==='back')setMenuPage(menuPage()==='keys'||menuPage()==='screen'||menuPage()==='assist'?'opts':'main');else if(id==='keysreset'){G.opts.keys={};G.rebind=null;saveOpts();audio.sfx('douse');}else if(id.startsWith('bind_')){G.rebind=id.slice(5);audio.sfx('menu');}
      else if(id==='new'){if(G.hasSave)ask('Start a new game? Your saved game will be replaced at the first auto-save.',['Keep my save','Start new'],i=>{if(i===1)startNew();});else startNew();}
      else if(id==='erase'){ask('Erase the saved game? This cannot be undone.',['Keep it','Erase'],i=>{if(i===1){try{localStorage.removeItem(saveKey());}catch(e){}G.hasSave=false;G.savedCleared=false;G.menu=0;audio.sfx('douse');}});}
      else if(id==='ngp')newGame(true);
      else if(id==='slot'){setSlot(curSlot()%3+1);G.menu=menuItems().findIndex(i=>i.id==='slot');audio.sfx('menu');}else if(id==='slots'){G.showSlots=true;audio.sfx('menu');}else if(id==='name'){ask('Name slot '+curSlot()+'?',['Type a name','Clear name','Cancel'],i=>{if(i===0){let nm=null;try{nm=window.prompt('Name for slot '+curSlot()+' (8 letters):',slotName(curSlot()));}catch(e){}if(nm!=null){setSlotName(curSlot(),nm);audio.sfx('item');}}else if(i===1){setSlotName(curSlot(),'');audio.sfx('douse');}G.menu=Math.min(G.menu,menuItems().length-1);});}else if(id==='copy'){const to=[1,2,3].find(n=>n!==curSlot()&&!slotInfo(n));ask('Copy slot '+curSlot()+' into slot '+to+'?',['Copy','Not now'],i=>{if(i===0){try{localStorage.setItem(slotKey(to),localStorage.getItem(saveKey()));}catch(e){}audio.sfx('item');G.menu=Math.min(G.menu,menuItems().length-1);}});}
      else if(id==='diff'){G.diff=G.diff==='normal'?'hard':G.diff==='hard'?'easy':'normal';audio.sfx('menu');saveOpts();}else if(id==='timer'){G.opts.timer=!G.opts.timer;audio.sfx('menu');saveOpts();}else if(id==='flash'){G.opts.flash=G.opts.flash==='reduced'?'normal':G.opts.flash==='normal'?'auto':'reduced';audio.sfx('menu');saveOpts();}else if(id==='attract'){G.opts.attract=G.opts.attract===false?true:false;audio.sfx('menu');saveOpts();}else if(id==='wide'){G.opts.wide=G.opts.wide==='cinema'?false:G.opts.wide?'cinema':true;setWide(G.opts.wide);audio.sfx('menu');saveOpts();}else if(id==='full'){toggleFullscreen();audio.sfx('menu');}else if(id==='install'){audio.sfx('menu');installApp();}else if(id==='savefile'){audio.sfx('item');saveGameFile();}else if(id==='cool'){G.opts.cooling=G.opts.cooling==='jars'?'normal':'jars';audio.sfx('menu');saveOpts();}
      else if(id==='bsize'){const t=touchOpts();t.size=(t.size+1)%3;applyTouchOpts();audio.sfx('menu');saveOpts();}else if(id==='hand'){const t=touchOpts();t.left=!t.left;applyTouchOpts();audio.sfx('menu');saveOpts();}else if(id==='swipe'){const t=touchOpts();t.swipe=!t.swipe;audio.sfx('menu');saveOpts();}}
    pressed.b=0;pressed.c=0;pressed.item=0;return;}
  if(G.scene==='intro'){G.introT++;if(!G.opts.introSeen){G.opts.introSeen=true;saveOpts();}if(justPressed('start')){newGame();return;}
    if(justPressed('a')||G.introT>INTRO[G.introPhase].len){if(G.introPhase===3){newGame();return;}G.introPhase++;G.introT=0;}pressed.b=0;return;}
  if(G.scene==='ending'){G.endT++;if(G.endT>180&&(justPressed('start')||justPressed('a'))){G.scene='title';G.menu=0;G.menuPage='main';checkSave();loadOpts();audio.play('village');}return;}
  if(G.trans){G.trans.t++;if(G.trans.t>=22)G.trans=null;return;}
  if(G.photo){updatePhoto();return;}
  if(G.cut&&!(G.cut.script&&G.msg)){updateCut();return;}
  if(G.fade){G.fade+=G.fadeTo?0.08:-0.08;if(G.fade>=1&&G.fadeTo){const cb=G.fadeTo;G.fadeTo=null;cb();}if(G.fade<=0)G.fade=0;return;}
  if(justPressed('start')){G.paused=!G.paused;audio.sfx('menu');if(G.paused&&!PAUSE_TABS.includes(G.pauseTab))G.pauseTab='map';}if(G.paused){const ti=Math.max(0,PAUSE_TABS.indexOf(G.pauseTab));if(justPressed('left')){G.pauseTab=PAUSE_TABS[(ti+PAUSE_TABS.length-1)%PAUSE_TABS.length];audio.sfx('menu');}if(justPressed('right')){G.pauseTab=PAUSE_TABS[(ti+1)%PAUSE_TABS.length];audio.sfx('menu');}
    if(justPressed('b')){G.paused=false;audio.sfx('menu');}if(justPressed('item')){G.showStats=true;audio.sfx('menu');}if(justPressed('c')){G.pauseTab='gear';audio.sfx('menu');}
    if(G.pauseTab==='quests'){const pages=Math.max(1,Math.ceil(questList().length/4));if(justPressed('down')){G.questPage=((G.questPage||0)+1)%pages;audio.sfx('menu');}if(justPressed('up')){G.questPage=((G.questPage||0)+pages-1)%pages;audio.sfx('menu');}}
    else if(G.pauseTab==='gear'||G.pauseTab==='system'){const rows=G.pauseTab==='gear'?gearRows():systemRows();const key=G.pauseTab==='gear'?'gearIdx':'sysIdx';if(justPressed('down')){G[key]=((G[key]||0)+1)%rows.length;audio.sfx('menu');}if(justPressed('up')){G[key]=((G[key]||0)+rows.length-1)%rows.length;audio.sfx('menu');}
      if(justPressed('a')){const r=rows[Math.min(rows.length-1,G[key]||0)];if(r&&r.act)r.act();}}
    return;}
  const goal=goalText();if(goal!==G.goal){G.goal=goal;G.banner={text:goal,t:240};}
  if(G.msg){G.skipHold=keys.b?(G.skipHold||0)+1:0;if(G.skipHold===24){G.msgQ=[];G.msgChar=msgTotal();nextMsg();if(!G.msg)P.hurt=Math.max(P.hurt,20);audio.sfx('menu');}
    if(justPressed('a')||justPressed('b')||justPressed('start')){if(G.msgChar<msgTotal())G.msgChar=msgTotal();else{nextMsg();if(!G.msg)P.hurt=Math.max(P.hurt,20);}}pressed.a=0;pressed.b=0;pressed.c=0;pressed.item=0;released.b=0;return;}
  if(G.hitstop>0){G.hitstop--;return;}
  if(P.melting){updateMelt();return;}
  updatePlayer();updateEnemies();updateMechanics();updateCam(false);if(G.shake>0)G.shake--;}
function render(){ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,W,H);lights=[];tapZones=[];
  if(G.scene==='title'){drawTitle();drawChoice();if(G.help)uiShift(drawHelp);if(G.showSlots)uiShift(drawSlots);return;}if(G.scene==='intro'){drawIntro();return;}if(G.scene==='ending'){drawEnding();return;}
  drawScene();
  if(G.trans){const k=G.trans.t/22,e=1-Math.pow(1-k,3);const d=G.trans.dir;const dx=d===2?1:d===3?-1:0,dy=d===1?1:d===0?-1:0;const sw=W,sh=H-HUD;
    bctx.clearRect(0,0,W,H);bctx.drawImage(cv,0,0);ctx.clearRect(0,0,W,H-HUD);
    ctx.drawImage(snap,0,0,W,sh,Math.round(dx*e*sw),Math.round(dy*e*sh),W,sh);ctx.drawImage(buf,0,0,W,sh,Math.round(dx*(e-1)*sw),Math.round(dy*(e-1)*sh),W,sh);}
  if(G.photo){if(G.photo.hud)drawHUD();drawPhotoOverlay();return;}
  drawHUD();drawCut();drawMsg();drawChoice();if(!G.msg&&!G.choice)drawBanner();if(G.demoOn)drawDemoOverlay();
  if(G.paused){drawPauseScreen();}if(G.help)uiShift(drawHelp);if(G.showSlots)uiShift(drawSlots);if(G.showStats)uiShift(drawStats);if(G.showBadges)uiShift(drawBadges);if(G.scrap)uiShift(drawScrap);
  if(G.fade){ctx.fillStyle='rgba(23,17,28,'+Math.min(1,G.fade)+')';ctx.fillRect(0,0,W,H);}}
let last=0,acc=0;G.lastInput=performance.now();
function loop(ts){requestAnimationFrame(loop);const dt=Math.min(100,ts-last);last=ts;acc+=dt;while(acc>=1000/60){step();acc-=1000/60;}render();}
function fit(){const wrapEl=document.getElementById('wrap');const touch=document.body.classList.contains('touch');const land=innerWidth>innerHeight;
  let s=touch?(land?Math.min((innerWidth-40)/W,(innerHeight-20)/H):Math.min(wrapEl.clientWidth/W,innerHeight*0.56/H)):Math.min(wrapEl.clientWidth/W,wrapEl.clientHeight/H);
  // snap to a whole number of device pixels per game pixel so sprites never shimmer
  const dpr=window.devicePixelRatio||1;const dev=Math.floor(s*dpr);if(dev>=1)s=dev/dpr;else s=Math.max(0.9,s);cv.style.width=(W*s)+'px';cv.style.height=(H*s)+'px';}
addEventListener('orientationchange',()=>setTimeout(fit,100));
addEventListener('resize',fit);fit();checkSave();loadOpts();setManifest();initCaps();
// pause when the app goes to the background (calls, tab switches)
const autoPause=()=>{if(G.scene==='play'&&!G.paused&&!G.msg&&!G.choice){G.paused=true;}};document.addEventListener('visibilitychange',()=>{if(document.hidden)autoPause();});addEventListener('blur',autoPause);
if(document.fonts)document.fonts.load('8px "Press Start 2P"').then(()=>{logoCache=null;}).catch(()=>{});
requestAnimationFrame(loop);
