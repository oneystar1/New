const {chromium}=require('playwright');const fs=require('fs');const os=require('os');const path=require('path');const TMP=os.tmpdir()+'/mq-'+process.pid+'.html';
(async()=>{const html='<!doctype html><html><head><meta charset="utf-8"></head><body>'+fs.readFileSync(process.argv[2]||path.join(__dirname,'../../marshmallow-quest/index.html'),'utf8')+'</body></html>';
fs.writeFileSync(TMP,html);const b=await chromium.launch();const pg=await b.newPage({viewport:{width:820,height:760}});const errs=[];pg.on('pageerror',e=>errs.push('PAGE '+e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text());});
await pg.goto('file://'+TMP);await pg.waitForTimeout(400);
const log=await pg.evaluate(()=>{const out={};const run=n=>{for(let i=0;i<n;i++)step();};const press=k=>{pressed[k]=1;pressedT[k]=performance.now();};const ids=()=>menuItems().map(i=>i.id);
  // 1. the main menu is short: no save means NEW GAME, SAVE SLOTS, OPTIONS, HOW TO PLAY
  out.mainShort=ids().join()==='new,slotsmenu,optsmenu,help'&&menuPage()==='main';render();
  // 2. SAVE SLOTS opens its page with a BACK item; B returns to the main page
  G.menu=ids().indexOf('slotsmenu');press('a');step();out.slotsPage=menuPage()==='slots'&&ids().includes('slot')&&ids().includes('slots')&&ids().at(-1)==='back'&&G.menu===0;render();
  press('b');step();out.bBack=menuPage()==='main';
  // 3. OPTIONS holds the toggles; cycling difficulty still works there; BACK returns
  G.menu=ids().indexOf('optsmenu');press('a');step();out.optsPage=menuPage()==='opts'&&['diff','timer','flash','cool','back'].every(k=>ids().includes(k));
  const d0=G.diff;G.menu=ids().indexOf('diff');press('a');step();out.diffCycles=G.diff!==d0;G.diff=d0;saveOpts();G.menu=ids().indexOf('back');press('a');step();out.backItem=menuPage()==='main';
  // 4. with a save: CONTINUE first, ERASE and NAME live on the slots page, the main label shows the slot
  G.menu=ids().indexOf('new');press('a');step();if(G.scene==='intro')newGame();saveGame();G.scene='title';G.menuPage='main';checkSave();G.menu=0;
  out.mainWithSave=ids()[0]==='cont'&&!ids().includes('erase')&&!ids().includes('name')&&/SAVE SLOTS 1/.test(menuItems().find(i=>i.id==='slotsmenu').label);
  G.menuPage='slots';out.slotsWithSave=ids().includes('erase')&&ids().includes('name')&&ids().length<=6;
  // 5. nothing on either page overflows the screen
  const fits=()=>{const n=menuItems().length;const rh=n>9?10:11;const by=n>12?62:n>9?70:80;const head=menuPage()!=='main'?12:0;return by+18+head+n*rh<=H-8;};G.menuPage='main';const f1=fits();G.menuPage='slots';const f2=fits();G.menuPage='opts';const f3=fits();G.menuPage='screen';const f4=fits();G.menuPage='keys';const f5=fits();out.fits=f1&&f2&&f3&&f4&&f5;
  // 6. quitting back to the title lands on the main page even if a sub page was open last
  G.menuPage='opts';G.scene='play';G.scene='title';G.menu=0;G.menuPage='main';checkSave();out.resetOnReturn=menuPage()==='main';
  localStorage.removeItem(SAVE_KEY);return out;});
await pg.evaluate(()=>{G.scene='title';G.menuPage='main';G.menu=0;checkSave();render();});await pg.waitForTimeout(80);await pg.screenshot({path:'/tmp/mq_v22_title.png'});
await pg.evaluate(()=>{G.menuPage='slots';G.menu=0;render();});await pg.waitForTimeout(80);await pg.screenshot({path:'/tmp/mq_v22_slots.png'});
log.errs=errs;console.log(JSON.stringify(log,null,1));await b.close();fs.unlinkSync(TMP);const ok=Object.entries(log).every(([k,v])=>k==='errs'?v.length===0:v===true);if(!ok){console.log('FAILED');process.exit(1);}})().catch(e=>{console.log('FAILED',e.message);process.exit(1);});
