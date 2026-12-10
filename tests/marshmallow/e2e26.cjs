const {chromium}=require('playwright');const fs=require('fs');const os=require('os');const path=require('path');const TMP=os.tmpdir()+'/mq-'+process.pid+'.html';
(async()=>{const html='<!doctype html><html><head><meta charset="utf-8"></head><body>'+fs.readFileSync(process.argv[2]||path.join(__dirname,'../../marshmallow-quest/index.html'),'utf8')+'</body></html>';
fs.writeFileSync(TMP,html);const b=await chromium.launch();const pg=await b.newPage({viewport:{width:820,height:760}});const errs=[];pg.on('pageerror',e=>errs.push('PAGE '+e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text());});
await pg.goto('file://'+TMP);await pg.waitForTimeout(400);
const log=await pg.evaluate(()=>{const out={};const run=n=>{for(let i=0;i<n;i++)step();};
  // 1. fresh title: no demo until the idle timer runs out; then it starts in play mode on the first vignette
  G.opts.attract=true;run(5);out.quietAtFirst=!G.demoOn&&G.scene==='title';localStorage.setItem(SAVE_KEY,JSON.stringify({flags:{sword:true},freed:{fluff:1},opened:{},q:{},taken:{},lastHome:{map:'home',x:5,y:7},map:'home',tx:5,ty:7,playT:99}));checkSave();const before=localStorage.getItem(SAVE_KEY);
  G.lastInput=performance.now()-ATTRACT_MS-1;step();out.starts=G.demoOn===true&&G.scene==='play'&&G.mapName===VIGNETTES[0].map&&G.demo.i===0;render();
  // 2. the demo drives Puff, never saves, never opens dialog, and the overlay draws
  const y0=P.y;run(60);out.drives=P.y<y0-20;out.noSave=localStorage.getItem(SAVE_KEY)===before;say(['hi']);out.sayIgnored=!G.msg;ask('q',['a','b'],()=>{});out.askIgnored=!G.choice;
  // 3. vignettes advance on their timer and on a melt; the throne vignette has the boss in phase two
  run(VIGNETTES[0].dur);out.second=G.demo.i===1&&G.mapName===VIGNETTES[1].map;P.toast=P.cap;P.melting=1;step();out.meltSkips=G.demo.i===2&&G.mapName===VIGNETTES[2].map&&G.scene==='play';out.stormPeaks=G.weather==='storm'&&blizzardHere();
  const TH=VIGNETTES.findIndex(v=>v.map==='castle');while(G.demoOn&&G.demo.i<TH)step();out.throne=G.demoOn&&G.mapName==='castle'&&G.ents.some(e=>e.boss)&&G.flags.bossFight;run(40);render();
  // 4. real input ends the demo and lands on the main title page with the idle timer reset
  G.lastInput=performance.now();step();out.ends=!G.demoOn&&G.scene==='title'&&menuPage()==='main'&&!G.flags.bossFight&&!MAPS.castle.ringOn&&G.ents.length===0;run(3);out.staysOnTitle=!G.demoOn&&G.scene==='title';
  // 5. a full run through every vignette returns to the title by itself
  G.lastInput=performance.now()-ATTRACT_MS-1;step();out.restarts=G.demoOn;let guard=0;while(G.demoOn&&guard++<3000)step();out.loopsHome=!G.demoOn&&G.scene==='title'&&guard<3000;
  // 6. the option turns it off; the save is untouched by everything above
  G.opts.attract=false;G.lastInput=performance.now()-ATTRACT_MS-1;step();out.optionOff=!G.demoOn&&G.scene==='title';G.opts.attract=true;out.saveIntact=localStorage.getItem(SAVE_KEY)===before;
  G.menuPage='opts';out.optionItem=menuItems().some(i=>i.id==='attract'&&/TITLE DEMO: ON/.test(i.label));G.menuPage='main';
  // 7. arrival zoom: the script tweens G.zoom up and back to 1 by the end
  G.scene='play';G.items.mitten=true;loadMap('overworld',1,24,2);G.msg=null;run(25);delete G.visited.peaks;P.x=0*16+3;P.y=24*16+3;run(30);let zmax=1;guard=0;while(G.cut&&guard++<400){step();zmax=Math.max(zmax,G.zoom||1);}out.zoomed=zmax>1.2&&Math.abs((G.zoom||1)-1)<0.01;
  localStorage.removeItem(SAVE_KEY);return out;});
await pg.evaluate(()=>{G.scene='title';G.menuPage='main';checkSave();G.lastInput=performance.now()-ATTRACT_MS-1;step();const TH=VIGNETTES.findIndex(v=>v.map==='castle');while(G.demoOn&&G.demo.i<TH)step();for(let i=0;i<60;i++)step();render();});await pg.waitForTimeout(60);await pg.screenshot({path:'/tmp/mq_v23_demo.png'});
await pg.evaluate(()=>{G.lastInput=performance.now();step();});
log.errs=errs;console.log(JSON.stringify(log,null,1));await b.close();fs.unlinkSync(TMP);const ok=Object.entries(log).every(([k,v])=>k==='errs'?v.length===0:v===true);if(!ok){console.log('FAILED');process.exit(1);}})().catch(e=>{console.log('FAILED',e.message);process.exit(1);});
