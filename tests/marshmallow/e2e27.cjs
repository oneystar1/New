const {chromium}=require('playwright');const fs=require('fs');const os=require('os');const path=require('path');const {spawnSync}=require('child_process');const TMP=os.tmpdir()+'/mq-'+process.pid+'.html';
(async()=>{const root=path.join(__dirname,'../..');const log={};
  // 1. the build is deterministic and index.html matches src/
  const chk=spawnSync('node',[path.join(root,'tools/build_mq.mjs'),'--check'],{encoding:'utf8'});log.upToDate=chk.status===0;
  const mods=fs.readdirSync(path.join(root,'marshmallow-quest/src')).filter(f=>/^\d\d-.*\.js$/.test(f)).sort();log.modules=mods.length>=12&&mods[0].startsWith('00-')&&mods.every((m,i)=>i===0||parseInt(m)>=parseInt(mods[i-1]))&&new Set(mods.map(m=>parseInt(m))).size===12;
  const built=fs.readFileSync(path.join(root,'marshmallow-quest/index.html'),'utf8');log.banner=/Built from src\//.test(built)&&(built.match(/<script>/g)||[]).length===1;
  log.headTail=fs.readFileSync(path.join(root,'marshmallow-quest/src/head.html'),'utf8').includes('<style>')&&typeof fs.readFileSync(path.join(root,'marshmallow-quest/src/tail.html'),'utf8')==='string';
  // every module parses on its own as a script fragment when concatenated in order (the whole is checked by node)
  const all=mods.map(m=>fs.readFileSync(path.join(root,'marshmallow-quest/src',m),'utf8')).join('');const r=spawnSync('node',['--check','-'],{input:all,encoding:'utf8'});log.parses=r.status===0;
  // 2. the built game runs: a sixth vignette on the Coast and the Keep arrival's two pans
  const html='<!doctype html><html><head><meta charset="utf-8"></head><body>'+built+'</body></html>';fs.writeFileSync(TMP,html);const b=await chromium.launch();const pg=await b.newPage({viewport:{width:820,height:760}});const errs=[];pg.on('pageerror',e=>errs.push('PAGE '+e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text());});
  await pg.goto('file://'+TMP);await pg.waitForTimeout(400);
  Object.assign(log,await pg.evaluate(()=>{const out={};const run=n=>{for(let i=0;i<n;i++)step();};out.sixVignettes=VIGNETTES.length===8&&VIGNETTES[4].map==='coast'&&VIGNETTES[5].map==='coast'&&VIGNETTES[6].map==='mines'&&VIGNETTES[7].map==='castle';
    G.opts.attract=true;G.lastInput=performance.now()-ATTRACT_MS-1;step();let guard=0;while(G.demoOn&&G.demo.i<4&&guard++<3000)step();out.coastDemo=G.demoOn&&G.mapName==='coast'&&!tideHigh();const x0=P.x;run(60);out.coastWalks=P.x>x0+20;G.lastInput=performance.now();step();out.demoEnds=!G.demoOn&&G.scene==='title';
    G.menu=menuItems().findIndex(i=>i.id==='new');pressed.a=1;pressedT.a=performance.now();step();if(G.scene==='intro')newGame();G.flags.gate=true;G.flags.sword=true;G.flags.spear=true;loadMap('overworld',23,8,1);G.msg=null;run(25);delete G.visited.castle;P.x=23*16+3;P.y=7*16+3;run(30);
    out.keepArrival=G.mapName==='castle'&&!!G.cut&&G.cut.script.filter(s=>s.type==='pan').length===3;const ys=[];guard=0;while(G.cut&&guard++<400){step();ys.push(Math.round(G.cam.y));}out.keepPansUp=Math.min(...ys)<ys[0]-60;return out;}));
  log.errs=errs;console.log(JSON.stringify(log,null,1));await b.close();fs.unlinkSync(TMP);const ok=Object.entries(log).every(([k,v])=>k==='errs'?v.length===0:v===true);if(!ok){console.log('FAILED');process.exit(1);}})().catch(e=>{console.log('FAILED',e.message);process.exit(1);});
