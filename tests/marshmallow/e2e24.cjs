const {chromium}=require('playwright');const fs=require('fs');const os=require('os');const path=require('path');const TMP=os.tmpdir()+'/mq-'+process.pid+'.html';
(async()=>{const html='<!doctype html><html><head><meta charset="utf-8"></head><body>'+fs.readFileSync(process.argv[2]||path.join(__dirname,'../../marshmallow-quest/index.html'),'utf8')+'</body></html>';
fs.writeFileSync(TMP,html);const b=await chromium.launch();const pg=await b.newPage({viewport:{width:820,height:760}});const errs=[];pg.on('pageerror',e=>errs.push('PAGE '+e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text());});
await pg.goto('file://'+TMP);await pg.waitForTimeout(400);await pg.evaluate(()=>{G.menu=menuItems().findIndex(i=>i.id==='new');});await pg.keyboard.press('Enter');await pg.waitForTimeout(300);await pg.keyboard.press('Enter');await pg.waitForTimeout(400);
const log=await pg.evaluate(()=>{const out={};const run=n=>{for(let i=0;i<n;i++)step();};const press=k=>{pressed[k]=1;pressedT[k]=performance.now();};const mi=window.mi=id=>{G.menuPage=['slot','slots','copy','name','erase','back'].includes(id)?'slots':['diff','timer','flash','cool'].includes(id)?'opts':['bsize','hand','swipe','wide','full','install','savefile'].includes(id)?'screen':'main';return menuItems().findIndex(i=>i.id===id);};G.flags.sword=true;G.flags.spear=true;G.msg=null;P.cap=3;
  // 1. first walk into the Peaks: a script pans to the vista, shows the card, pans back, and hands control over
  loadMap('overworld',1,24,2);G.msg=null;run(25);delete G.visited.peaks;P.x=0*16+3;P.y=24*16+3;run(30);out.inPeaks=G.mapName==='peaks';out.scriptOn=!!G.cut&&!!G.cut.script;
  const cam0=G.cam.x;run(60);out.pannedAway=G.cam.x<cam0-40;let guard=0;while(G.cut&&!G.cut.card&&guard++<200)step();out.card=!!G.cut&&!!G.cut.card&&G.cut.card.name==='FROSTED PEAKS';render();
  guard=0;while(G.cut&&guard++<400)step();out.handsBack=!G.cut&&Math.abs(G.cam.x-cam0)<40;
  // 2. a second visit shows nothing; loading a map directly shows nothing either
  loadMap('overworld',1,24,2);G.msg=null;run(25);P.x=0*16+3;P.y=24*16+3;run(30);out.secondQuiet=G.mapName==='peaks'&&!G.cut;delete G.visited.coast;loadMap('coast',2,14,3);G.msg=null;run(25);out.directQuiet=!G.cut;
  // 3. START skips an arrival straight to play
  loadMap('overworld',46,30,3);G.msg=null;run(25);delete G.visited.coast;P.x=47*16+3;P.y=30*16+3;run(30);out.coastScript=G.mapName==='coast'&&!!G.cut;press('start');step();out.skipped=!G.cut;
  // 4. every arrival target sits on a real tile of its map
  out.targets=Object.entries(ARRIVALS).every(([k,a])=>MAPS[k]&&a.tx<MAPS[k].w&&a.ty<MAPS[k].h&&typeof a.name==='string');
  // 5. the King cheers during phase two of the throne room fight
  G.freed={fluff:1,mallo:1,squish:1,dot:1,bibi:1};G.flags.gate=true;G.flags.taunt=true;G.flags.trig_taunt=true;G.visited.castle=true;loadMap('castle',19,14,1);G.msg=null;run(25);const e=G.map.enemies.find(x=>x.kind==='boss');const bo=mkEnemy(e);G.ents.push(bo);G.flags.bossFight=true;bo.hp=Math.ceil(bo.maxhp/2);bo.phase=0;P.x=19*16+3;P.y=9*16+3;
  let kingSpoke=false;for(let i=0;i<430;i++){G.banner=null;P.hurt=0;P.toast=0;P.melting=0;step();if(G.banner&&G.banner.title==='KING MALLOW')kingSpoke=true;}out.kingCheers=kingSpoke;G.ents=[];G.flags.bossFight=false;if(MAPS.castle.ringOn)throneRing(false);G.meteors=[];
  // 6. naming a slot: the title item, the prompt, the label and the details page, then clearing it
  G.scene='title';G.opts.slot=1;saveGame();checkSave();G.menuPage='slots';const ids=()=>menuItems().map(i=>i.id);out.nameItem=ids().includes('name')&&/NAME SLOT/.test(menuItems().find(i=>i.id==='name').label);
  window.prompt=()=>'toasty puff';G.menu=mi('name');press('a');step();out.nameAsks=!!G.choice;let cb=G.choice.cb;G.choice=null;cb(0);out.named=slotName(1)==='TOASTY P'&&/^TOASTY P:/.test(slotLabel(1))&&/RENAME SLOT/.test(menuItems().find(i=>i.id==='name').label);
  G.showSlots=true;render();G.showSlots=false;loadOpts();out.namePersists=slotName(1)==='TOASTY P';
  G.menu=mi('name');press('a');step();cb=G.choice.cb;G.choice=null;cb(1);out.cleared=slotName(1)===''&&/^SLOT 1:/.test(slotLabel(1));
  window.prompt=()=>null;G.menu=mi('name');press('a');step();cb=G.choice.cb;G.choice=null;cb(0);out.cancelKeeps=slotName(1)==='';
  return out;});
await pg.evaluate(()=>{G.scene='play';G.msg=null;G.msgQ=[];G.cut=null;loadMap('overworld',46,30,3);G.msg=null;for(let i=0;i<25;i++)step();delete G.visited.coast;P.x=47*16+3;P.y=30*16+3;for(let i=0;i<30;i++)step();let g=0;while(G.cut&&!G.cut.card&&g++<200)step();for(let i=0;i<14;i++)step();render();});await pg.waitForTimeout(50);await pg.screenshot({path:'/tmp/mq_v21_arrival.png'});
log.errs=errs;console.log(JSON.stringify(log,null,1));await b.close();fs.unlinkSync(TMP);const ok=Object.entries(log).every(([k,v])=>k==='errs'?v.length===0:v===true);if(!ok){console.log('FAILED');process.exit(1);}})().catch(e=>{console.log('FAILED',e.message);process.exit(1);});
