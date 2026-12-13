const {chromium}=require('playwright');const fs=require('fs');const os=require('os');const path=require('path');const TMP=os.tmpdir()+'/mq-'+process.pid+'.html';
(async()=>{const html='<!doctype html><html><head><meta charset="utf-8"></head><body>'+fs.readFileSync(process.argv[2]||path.join(__dirname,'../../marshmallow-quest/index.html'),'utf8')+'</body></html>';
fs.writeFileSync(TMP,html);const b=await chromium.launch();const pg=await b.newPage({viewport:{width:820,height:760}});const errs=[];pg.on('pageerror',e=>errs.push('PAGE '+e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text());});
await pg.goto('file://'+TMP);await pg.waitForTimeout(400);await pg.evaluate(()=>{G.menu=menuItems().findIndex(i=>i.id==='new');});await pg.keyboard.press('Enter');await pg.waitForTimeout(300);await pg.keyboard.press('Enter');await pg.waitForTimeout(400);
const log=await pg.evaluate(()=>{const out={};const run=n=>{for(let i=0;i<n;i++)step();};const press=k=>{pressed[k]=1;pressedT[k]=performance.now();};const mi=window.mi=id=>{G.menuPage=['slot','slots','copy','name','erase','back'].includes(id)?'slots':['diff','timer','flash','cool'].includes(id)?'opts':['bsize','hand','swipe','wide','full','install','savefile'].includes(id)?'screen':'main';return menuItems().findIndex(i=>i.id===id);};const adv=()=>{G.msgChar=1e9;press('a');step();};G.flags.sword=true;G.flags.spear=true;G.msg=null;P.cap=3;
  // 1. freeing the king starts the scripted victory instead of jumping to the ending
  G.freed={fluff:1,mallo:1,squish:1,dot:1,bibi:1};G.flags.gate=true;G.flags.bossDead=true;G.flags.taunt=true;G.flags.trig_taunt=true;loadMap('castle',19,14,1);G.msg=null;run(25);
  const king=G.map.objs.find(o=>o.id==='king');P.x=19*16+3;P.y=6*16+3;P.dir=1;P.atkType='spear';P.atk=14;hitThings();out.scriptStarts=!!G.cut&&!!G.cut.script&&G.freed.king===true&&G.scene==='play';step();
  out.kingSpeaks=!!G.msg&&G.msg.who==='King Mallow';render();
  // 2. advancing the king's line spawns five buddies at the door who walk to the throne while the camera pans
  for(let i=0;i<6&&G.msg;i++)adv();run(12);out.actors=G.cut.actors.length===5&&G.cut.actors.every(a=>a.moving);const y0=G.cut.actors[0].y,cam0=G.cam.y;run(40);out.walked=G.cut.actors[0].y<y0-30;out.panned=G.cam.y<cam0;render();
  run(80);out.arrived=G.cut.actors.every(a=>!a.moving)&&Math.abs(G.cut.actors[0].x-(16*16+3))<1;
  // 3. the buddies' lines carry portraits and A advances them; the card shows; then the ending rolls
  let guard=0;while(G.cut&&!G.msg&&guard++<200)step();out.fluffLine=!!G.msg&&G.msg.who==='Fluff';render();for(let i=0;i<6&&G.msg;i++)adv();guard=0;while(G.cut&&!G.msg&&guard++<200)step();out.squishLine=!!G.msg&&G.msg.who==='Squish';for(let i=0;i<6&&G.msg;i++)adv();
  guard=0;while(G.cut&&!G.msg&&guard++<200)step();out.kingLine2=!!G.msg&&G.msg.who==='King Mallow';for(let i=0;i<6&&G.msg;i++)adv();
  guard=0;while(G.cut&&!G.cut.card&&guard++<200)step();out.card=!!G.cut&&!!G.cut.card&&G.cut.card.name==='EMBER KEEP';render();
  guard=0;while(G.cut&&guard++<400)step();out.ending=!G.cut&&G.scene==='ending'&&G.cleared===true&&G.win===true;
  // 4. START skips the whole script straight to the ending, with no dialog left behind
  G.scene='play';G.win=false;G.cleared=false;G.freed.king=false;G.flags.bossDead=true;loadMap('castle',19,14,1);G.msg=null;run(25);P.x=19*16+3;P.y=6*16+3;P.dir=1;P.atkType='spear';P.atk=14;hitThings();step();for(let i=0;i<2&&G.msg;i++)adv();run(5);
  press('start');step();out.skipped=!G.cut&&G.scene==='ending'&&!G.msg;G.scene='play';G.endT=0;
  // 5. the boss intro now shows a skip hint and still works
  G.flags.bossDead=false;G.flags.taunt=false;G.flags.trig_taunt=false;G.freed.king=false;loadMap('castle',19,14,1);G.msg=null;run(25);P.x=19*16+3;P.y=11*16+3;run(2);out.introStill=!!G.cut&&!G.cut.script;render();press('start');step();out.introSkip=!G.cut&&!!G.msg;G.msg=null;G.msgQ=[];G.msgCb=null;G.ents=[];G.flags.bossFight=false;
  // 6. copy slot: offered only when another slot is empty, copies the current save byte for byte
  G.scene='title';G.opts.slot=1;saveGame();checkSave();G.menuPage='slots';[2,3].forEach(n=>localStorage.removeItem(slotKey(n)));const ids=()=>menuItems().map(i=>i.id);out.copyOffered=ids().includes('copy')&&/COPY TO SLOT 2/.test(menuItems().find(i=>i.id==='copy').label);
  G.menu=mi('copy');press('a');step();out.copyAsks=!!G.choice;const cb=G.choice.cb;G.choice=null;cb(0);out.copied=localStorage.getItem(slotKey(2))===localStorage.getItem(SAVE_KEY);
  localStorage.setItem(slotKey(3),localStorage.getItem(SAVE_KEY));out.copyGone=!ids().includes('copy');[2,3].forEach(n=>localStorage.removeItem(slotKey(n)));
  return out;});
await pg.evaluate(()=>{G.scene='play';G.msg=null;G.msgQ=[];G.freed={fluff:1,mallo:1,squish:1,dot:1,bibi:1};G.flags.bossDead=true;G.flags.taunt=true;G.flags.trig_taunt=true;loadMap('castle',19,14,1);G.msg=null;for(let i=0;i<25;i++)step();P.x=19*16+3;P.y=6*16+3;P.dir=1;P.atkType='spear';P.atk=14;hitThings();G.msgChar=1e9;pressed.a=1;pressedT.a=performance.now();step();for(let i=0;i<150;i++)step();render();});await pg.screenshot({path:'/tmp/mq_v20_victory.png'});
log.errs=errs;console.log(JSON.stringify(log,null,1));await b.close();fs.unlinkSync(TMP);const ok=Object.entries(log).every(([k,v])=>k==='errs'?v.length===0:v===true);if(!ok){console.log('FAILED');process.exit(1);}})().catch(e=>{console.log('FAILED',e.message);process.exit(1);});
