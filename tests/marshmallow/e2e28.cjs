const {chromium}=require('playwright');const fs=require('fs');const os=require('os');const path=require('path');const TMP=os.tmpdir()+'/mq-'+process.pid+'.html';
(async()=>{const html='<!doctype html><html><head><meta charset="utf-8"></head><body>'+fs.readFileSync(process.argv[2]||path.join(__dirname,'../../marshmallow-quest/index.html'),'utf8')+'</body></html>';
fs.writeFileSync(TMP,html);const b=await chromium.launch();const pg=await b.newPage({viewport:{width:820,height:760}});const errs=[];pg.on('pageerror',e=>errs.push('PAGE '+e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text());});
await pg.goto('file://'+TMP);await pg.waitForTimeout(400);await pg.evaluate(()=>{G.menu=menuItems().findIndex(i=>i.id==='new');});await pg.keyboard.press('Enter');await pg.waitForTimeout(300);await pg.keyboard.press('Enter');await pg.waitForTimeout(400);
const log=await pg.evaluate(()=>{const out={};const run=n=>{for(let i=0;i<n;i++)step();};G.flags.sword=true;G.msg=null;P.cap=2;G.opts.cooling='normal';G.diff='normal';
  const cooled=(frames)=>{P.toast=1;P.hurt=1e9;P.lastHurt=null;for(let i=0;i<frames;i++){step();}return 1-P.toast;};
  // 1. outdoors with no fire on screen: toast drops at the clear rate
  loadMap('overworld',24,52,1);G.msg=null;G.ents=[];run(25);const clear=cooled(600);out.clearCools=clear>0.2&&clear<0.3;out.noFire=!G.fireNear;
  // 2. a fire on screen slows it but no longer stops it
  loadMap('overworld',24,30,0);G.msg=null;G.ents=[mkEnemy({kind:'ember',x:30,y:30})];G.ents[0].baseSpeed=0;run(25);const near=cooled(600);out.fireNear=G.fireNear===true;out.fireSlows=near>0.07&&near<0.12&&near<clear;
  // 3. being heated stops it; a fresh hit pauses it for two seconds
  G.ents=[];const e=mkEnemy({kind:'ember',x:25,y:30});e.baseSpeed=0;G.ents.push(e);P.x=25*16+3;P.y=31*16+3;P.toast=1;P.hurt=1e9;run(60);out.heatWins=P.toast>1;G.ents=[];
  P.toast=1;P.hurt=1e9;P.lastHurt={cause:'test',t:G.t};run(100);out.hitPauses=P.toast===1;run(100);out.resumesAfter=P.toast<1;
  // 4. indoors is fastest; easy mode ignores fire in view; jars-only mode still cools only indoors
  loadMap('home',5,5,1);G.msg=null;run(25);const inside=cooled(120);out.indoorsFast=inside>0.4;
  loadMap('overworld',24,30,0);G.msg=null;G.ents=[mkEnemy({kind:'ember',x:30,y:30})];G.ents[0].baseSpeed=0;run(25);G.diff='easy';const easyNear=cooled(600);G.diff='normal';out.easyIgnoresFire=easyNear>0.2;
  G.opts.cooling='jars';const jars=cooled(600);G.opts.cooling='normal';out.jarsOnly=jars===0;
  return out;});
log.errs=errs;console.log(JSON.stringify(log,null,1));await b.close();fs.unlinkSync(TMP);const ok=Object.entries(log).every(([k,v])=>k==='errs'?v.length===0:v===true);if(!ok){console.log('FAILED');process.exit(1);}})().catch(e=>{console.log('FAILED',e.message);process.exit(1);});
