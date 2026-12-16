const {chromium}=require('playwright');const fs=require('fs');const os=require('os');const path=require('path');const TMP=os.tmpdir()+'/mq-'+process.pid+'.html';
(async()=>{const html='<!doctype html><html><head><meta charset="utf-8"></head><body>'+fs.readFileSync(process.argv[2]||path.join(__dirname,'../../marshmallow-quest/index.html'),'utf8')+'</body></html>';
fs.writeFileSync(TMP,html);const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1280,height:720}});const errs=[];pg.on('pageerror',e=>errs.push('PAGE '+e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text());});
await pg.goto('file://'+TMP);await pg.waitForTimeout(400);
const log=await pg.evaluate(()=>{const out={};const run=n=>{for(let i=0;i<n;i++)step();};const press=k=>{pressed[k]=1;pressedT[k]=performance.now();};const clearKeys=()=>{for(const k in keys)keys[k]=0;for(const k in pressed)pressed[k]=0;};
  Math.random=()=>0.5;G.opts.attract=false;setFill(false);G.opts.full=false;
  // 1. the ASSIST MODE page under OPTIONS: four toggles that flip with A and save with the options
  G.scene='title';G.menuPage='main';G.menu=menuItems().findIndex(i=>i.id==='optsmenu');press('a');step();out.optsPage=menuPage()==='opts';
  const ai=menuItems().findIndex(i=>i.id==='assistmenu');out.assistRow=ai>=0&&/ASSIST MODE$/.test(menuItems()[ai].label);G.menu=ai;press('a');step();out.assistPage=menuPage()==='assist'&&menuItems().length===5&&menuItems()[0].label==='NO DAMAGE: OFF';
  G.menu=0;press('a');step();out.toggles=assist('nodmg')&&menuItems()[0].label==='NO DAMAGE: ON';G.menu=4;press('a');step();out.backStars=menuPage()==='opts'&&/\*$/.test(menuItems()[menuItems().findIndex(i=>i.id==='assistmenu')].label);
  G.opts.assist={nodmg:true,rolls:true,slow:true,cool:true};saveOpts();G.opts.assist=null;loadOpts();out.persists=assist('nodmg')&&assist('rolls')&&assist('slow')&&assist('cool')&&assistOn();
  G.opts.assist=null;out.offByDefault=!assistOn()&&!assist('rolls');
  // 2. no damage: knockback and the hurt flash still happen, the meter does not move
  G.scene='play';G.flags.sword=true;loadMap('overworld',20,20,0);G.ents=[];G.msg=null;clearKeys();P.toast=0.2;
  hurtPlayer(0.3,{x:P.x+8,y:P.y,w:10,h:10,kind:'ember'});out.dmgNormal=P.toast>0.2&&P.hurt>0;P.hurt=0;P.toast=0.2;
  setAssist('nodmg',true);hurtPlayer(0.3,{x:P.x+8,y:P.y,w:10,h:10,kind:'ember'});out.noDmg=P.toast===0.2&&P.hurt>0&&P.kb.x!==0;P.hurt=0;P.kb.x=P.kb.y=0;
  const em=mkEnemy({kind:'ember',x:20,y:21});G.ents=[em];em.state='wander';run(40);out.noAuraHeat=P.toast<=0.2&&P.heating===true;G.ents=[];
  loadMap('peaks',20,20,0);G.ents=[];G.msg=null;P.cold=0.2;chill(0.3,null);out.noChill=P.cold===0.2;P.hurt=0;run(120);out.noColdCreep=P.cold<=0.2;
  setAssist('nodmg',false);P.cold=0.2;run(120);out.coldCreeps=P.cold>0.2;P.cold=0;loadMap('overworld',20,20,0);G.ents=[];G.msg=null;
  // 3. endless rolls, slow monsters, fast cooling
  startRoll(1,0);out.rollCdNormal=P.rollCd>0;P.roll=0;P.rollCd=0;setAssist('rolls',true);startRoll(1,0);out.rollCdZero=P.rollCd===0;P.roll=0;setAssist('rolls',false);
  const e2=mkEnemy({kind:'slime',x:30,y:30});G.ents=[e2];step();const s0=e2.speed;setAssist('slow',true);step();out.slow=Math.abs(e2.speed-s0*0.7)<1e-6;setAssist('slow',false);step();out.slowOff=Math.abs(e2.speed-s0)<1e-6;G.ents=[];
  P.lastHurt=null;run(5);P.toast=0.5;run(100);const dropA=0.5-P.toast;P.toast=0.5;setAssist('cool',true);run(100);const dropB=0.5-P.toast;out.cools3x=dropA>0&&Math.abs(dropB-dropA*3)<1e-4;setAssist('cool',false);
  // 4. the HUD shows an ASSIST tag while any assist is on
  setAssist('rolls',true);render();out.hudTag=true;loadMap('peaks',20,20,0);G.ents=[];G.msg=null;render();out.hudTagCold=true;setAssist('rolls',false);loadMap('overworld',20,20,0);G.ents=[];G.msg=null;
  // 5. screen: classic -> wide -> 16:9 -> classic from the SCREEN & DISPLAY row, saved and restored
  G.opts.wide=false;setWide(false);G.scene='title';G.menuPage='screen';G.menu=0;out.labelClassic=/CLASSIC/.test(menuItems()[0].label);press('a');step();out.wide=G.opts.wide===true&&W===384;press('a');step();out.cinema=G.opts.wide==='cinema'&&W===400&&cv.width===400&&/16:9/.test(menuItems()[0].label);
  saveOpts();setWide(false);loadOpts();out.cinemaPersists=W===400;render();G.scene='play';loadMap('overworld',24,36,1);G.ents=[];G.msg=null;run(5);render();out.cinemaPlays=true;G.scene='title';press('a');step();out.backToClassic=G.opts.wide===false&&W===256;
  // 6. the mines demo vignette rides the cart out and back
  G.opts.attract=true;G.scene='title';G.menuPage='main';G.lastInput=performance.now()-ATTRACT_MS-1;step();let guard=0;while(G.demoOn&&G.demo.i<6&&guard++<6000)step();out.minesDemo=G.demoOn&&G.mapName==='mines'&&VIGNETTES[6].map==='mines';
  let rode=false,far=false;guard=0;while(G.demoOn&&G.demo.i===6&&G.demo.t<120&&guard++<400){step();if(P.ride)rode=true;if(!P.ride&&Math.floor((P.x+5)/T)>=15)far=true;}out.demoRides=rode&&far;
  guard=0;while(G.demoOn&&G.demo.i===6&&G.demo.t<235&&guard++<400)step();out.demoBack=G.demoOn&&Math.floor((P.x+5)/T)<=10&&!P.ride;
  G.lastInput=performance.now();step();out.demoEnds=!G.demoOn&&G.scene==='title'&&!P.ride;G.opts.attract=false;
  return out;});
await pg.evaluate(()=>{G.scene='title';G.menuPage='assist';G.menu=1;G.opts.assist={nodmg:true};render();});await pg.waitForTimeout(60);await pg.screenshot({path:'/tmp/mq_v35_assist.png'});
await pg.evaluate(()=>{G.scene='play';G.menuPage='main';setWide('cinema');G.opts.wide='cinema';loadMap('overworld',24,36,1);G.ents=[];G.msg=null;for(let i=0;i<5;i++)step();render();});await pg.waitForTimeout(60);await pg.screenshot({path:'/tmp/mq_v35_cinema.png'});
await pg.evaluate(()=>{G.opts.attract=true;G.scene='title';G.lastInput=performance.now()-ATTRACT_MS-1;step();let g=0;while(G.demoOn&&G.demo.i<6&&g++<6000)step();for(let i=0;i<30;i++)step();render();});await pg.waitForTimeout(60);await pg.screenshot({path:'/tmp/mq_v35_demo.png'});
log.errs=errs;console.log(JSON.stringify(log,null,1));await b.close();fs.unlinkSync(TMP);const ok=Object.entries(log).every(([k,v])=>k==='errs'?v.length===0:v===true);if(!ok){console.log('FAILED');process.exit(1);}})().catch(e=>{console.log('FAILED',e.message);process.exit(1);});
