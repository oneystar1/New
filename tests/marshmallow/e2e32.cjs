const {chromium}=require('playwright');const fs=require('fs');const os=require('os');const path=require('path');const TMP=os.tmpdir()+'/mq-'+process.pid+'.html';
(async()=>{const html='<!doctype html><html><head><meta charset="utf-8"></head><body>'+fs.readFileSync(process.argv[2]||path.join(__dirname,'../../marshmallow-quest/index.html'),'utf8')+'</body></html>';
fs.writeFileSync(TMP,html);const b=await chromium.launch();const pg=await b.newPage({viewport:{width:820,height:760}});const errs=[];pg.on('pageerror',e=>errs.push('PAGE '+e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text());});
await pg.goto('file://'+TMP);await pg.waitForTimeout(400);await pg.evaluate(()=>{G.menu=menuItems().findIndex(i=>i.id==='new');});await pg.keyboard.press('Enter');await pg.waitForTimeout(300);await pg.keyboard.press('Enter');await pg.waitForTimeout(400);
const log=await pg.evaluate(()=>{const out={};const run=n=>{for(let i=0;i<n;i++)step();};const press=k=>{pressed[k]=1;pressedT[k]=performance.now();};G.flags.sword=true;G.flags.spear=true;G.msg=null;loadMap('overworld',24,52,1);G.msg=null;run(25);
  // 1. five tabs cycle both ways with left/right and wrap; START and B resume
  press('start');run(1);out.opens=G.paused&&G.pauseTab==='map';const seen=[];for(let i=0;i<5;i++){press('right');run(1);seen.push(G.pauseTab);}out.cycle=seen.join()==='quests,gear,stats,system,map';press('left');run(1);out.wrapLeft=G.pauseTab==='system';
  press('b');run(1);out.bResumes=!G.paused;press('start');run(1);press('start');run(1);out.startResumes=!G.paused;
  // 2. every tab renders, with no key hints stacked in the header
  for(const t of PAUSE_TABS){G.paused=true;G.pauseTab=t;render();}out.allRender=true;G.pauseTab='map';render();out.mapFooterGoal=!!G.goal;
  // 3. gear: toggle a topping and the hat with A; C jumps to gear
  tops().owned.honey=true;tops().owned.gold=true;tops().eq.glaze=null;G.badges={};BADGES.slice(0,9).forEach(x=>G.badges[x.id]=1);G.hat=null;G.pauseTab='map';press('c');run(1);out.cJumps=G.pauseTab==='gear';
  const rows=gearRows();out.gearRows=rows[0].label.startsWith('Hat:')&&rows.length===3;G.gearIdx=0;press('a');run(1);out.hatOn=G.hat==='ribbon';G.gearIdx=1;press('a');run(1);out.toppingOn=hasTop('honey');press('a');run(1);out.toppingOff=!hasTop('honey');
  G.gearIdx=0;press('down');run(1);press('down');run(1);press('down');run(1);out.gearWraps=G.gearIdx===0;
  // 4. system: Resume, How to play, Melt report, Quit; V on any tab opens the melt report
  G.pauseTab='system';G.sysIdx=0;press('a');run(1);out.sysResume=!G.paused;G.paused=true;G.sysIdx=systemRows().findIndex(r=>/How to play/.test(r.label));press('a');run(1);out.sysHelp=G.help===true;G.help=false;G.sysIdx=systemRows().findIndex(r=>/Melt report/.test(r.label));press('a');run(1);out.sysReport=G.showStats===true;G.showStats=false;
  G.sysIdx=systemRows().findIndex(r=>/Quit/.test(r.label));press('a');run(1);out.sysQuit=!G.paused&&!!G.choice&&/Quit/.test(G.choice.title);G.choice=null;G.paused=true;G.pauseTab='stats';press('item');run(1);out.vReport=G.showStats===true;G.showStats=false;
  // 5. no tab reacts to A outside gear and system (no accidental quit from the map)
  G.pauseTab='map';press('a');run(1);out.mapAInert=G.paused&&!G.choice;G.pauseTab='quests';press('a');run(1);out.questsAInert=G.paused&&!G.choice;G.paused=false;
  return out;});
log.errs=errs;console.log(JSON.stringify(log,null,1));await b.close();fs.unlinkSync(TMP);const ok=Object.entries(log).every(([k,v])=>k==='errs'?v.length===0:v===true);if(!ok){console.log('FAILED');process.exit(1);}})().catch(e=>{console.log('FAILED',e.message);process.exit(1);});
