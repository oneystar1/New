// e2e52: Licorice Rail Yard: a loop with three spurs and switches; the express rides the rails, shrugs off steel, crashes into a buffer when a thrown switch sends it up a spur, jams that switch, comes back faster, dies on the third buffer; chest, hat, badge, quest; mines door; NG+ toad mud
const {chromium}=require('playwright');const fs=require('fs');const os=require('os');const path=require('path');const TMP=os.tmpdir()+'/mq-'+process.pid+'.html';
(async()=>{const html='<!doctype html><html><head><meta charset="utf-8"></head><body>'+fs.readFileSync(process.argv[2]||path.join(__dirname,'../../marshmallow-quest/index.html'),'utf8')+'</body></html>';
  fs.writeFileSync(TMP,html);const browser=await chromium.launch();const page=await browser.newPage({viewport:{width:820,height:760}});
  const errs=[];page.on('pageerror',e=>errs.push('PAGE '+e.message));page.on('console',m=>{if(m.type()==='error')errs.push('CONSOLE '+m.text());});
  await page.goto('file://'+TMP);await page.waitForTimeout(400);
  const out=await page.evaluate(async()=>{const out={};const press=k=>{pressed[k]=1;pressedT[k]=performance.now();};const run=n=>{for(let i=0;i<n;i++)step();};
    Math.random=()=>0.5;G.scene='play';G.weather='clear';G.opts.attract=false;G.flags.sword=true;G.flags.spear=true;G.opts.festive=false;
    const m=MAPS.yard;out.map=!!m&&m.w===40&&m.h===30&&m.rail.size>0&&m.objs.filter(o=>o.type==='lever').length===3&&m.objs.filter(o=>o.type==='buffer').length===3&&m.enemies.some(e=>e.kind==='train');
    out.mines=MAPS.mines.objs.some(o=>o.type==='warp'&&o.to==='yard')&&MAPS.mines.t[24][2]==='x'&&m.objs.some(o=>o.type==='warp'&&o.to==='mines');
    out.tables=!!ARRIVALS.yard&&BADGES.some(b=>b.id==='yard')&&!!HATS.conductor&&CAUSE_NAMES.train==='Licorice Express';
    // walk through the mines door
    loadMap('mines',3,24);G.trans=null;P.x=3*T+3;P.y=24*T+3;P.dir=2;for(let i=0;i<60&&G.mapName==='mines';i++){keys.left=1;step();}keys.left=0;G.trans=null;out.door=G.mapName==='yard';
    // the express is not spawned until the trigger fires
    out.noTrain=!G.ents.some(e=>e.train);let guard=0;while(G.cut&&guard++<400){press('start');step();}P.x=31*T+3;P.y=19*T+3;run(3);out.intro=!!G.flags.trainMet&&!!G.cut;
    guard=0;while(G.cut&&guard++<400){press('start');step();}guard=0;while(G.msg&&guard++<200){press('a');step();}run(2);
    const tr=G.ents.find(e=>e.train);out.spawned=!!tr&&tr.hp===3&&!!G.flags.bossFight;
    // it rides the loop clockwise
    const x0=tr.x;run(60);out.rides=tr.x>x0&&tr.di===1;
    // steel does nothing
    const hp=tr.hp;damageEnemy(tr,1);out.steel=tr.hp===hp&&!!G.flags.tip_train;
    // throw the north switch and let it run into the buffer
    const lvA=m.objs.find(o=>o.type==='lever'&&o.id==='ya');G.flags.lever_ya=true;
    for(let i=0;i<4000&&tr.hp===3;i++)step();
    out.crash1=tr.hp===2&&G.flags.jam_ya===true&&G.flags.lever_ya===false&&tr.di===0&&tr.dj===1&&tr.tspeed>1.6&&/CRASH/.test(G.banner?.title||'');
    out.sparks=G.ents.filter(e=>e.kind==='ember'&&!e.dead).length>=3;
    // a jammed switch cannot be thrown again
    P.x=lvA.x*T+3;P.y=(lvA.y+1)*T+3;P.dir=1;G.msg=null;interact();out.jammed=!!G.msg&&/jammed/.test(G.msg.lines.join(' '));G.msg=null;
    // it rejoins the loop and keeps going east
    for(let i=0;i<300&&!(tr.rj===6&&tr.ri>14);i++)step();out.rejoin=tr.rj===6&&tr.di===1;
    // east spur, then south spur, last buffer kills it
    G.flags.lever_yb=true;for(let i=0;i<4000&&tr.hp===2;i++)step();out.crash2=tr.hp===1&&G.flags.jam_yb===true;
    G.flags.lever_yc=true;for(let i=0;i<6000&&!G.flags.trainDead;i++)step();out.dead=!!G.flags.trainDead&&!G.flags.bossFight&&tr.dead>0;
    G.msg=null;G.msgQ=[];run(90);out.gone=!G.ents.some(e=>e.train);
    out.badge=BADGES.find(b=>b.id==='yard').cond()===true;out.quest=questList().some(q=>q.id==='yard'&&q.status==='done');
    // chest opens now
    const ch=m.objs.find(o=>o.id==='yardchest');P.x=ch.x*T+3;P.y=(ch.y+1)*T+3;P.dir=1;refreshSolids();G.msg=null;interact();out.chest=!!G.opened.yardchest&&!!G.flags.hat_conductor;G.msg=null;G.msgQ=[];
    G.hat='conductor';out.hatDraw=(()=>{try{drawHat(50,50,0);return true;}catch(e){return false;}})();
    // reload while dead: no trigger, switches stay as they were; reload while alive resets jams
    G.flags.trainDead=false;G.flags.jam_ya=true;G.flags.lever_ya=true;loadMap('yard',37,20);G.trans=null;out.reset=G.flags.jam_ya===false&&G.flags.lever_ya===false&&G.flags.trig_train===false;
    G.flags.trainDead=true;G.flags.jam_ya=true;loadMap('yard',37,20);G.trans=null;out.keep=G.flags.jam_ya===true;
    // pause map puts the yard under the peaks; stoker has lines
    G.visited.yard=true;out.npc=m.objs.some(o=>o.id==='stoker'&&o.lines.length===3);
    // NG+ bog toad landings leave mud puddles that slow Puff
    loadMap('swamp',10,10);G.trans=null;G.ngplus=true;G.taffy=[];const toad=mkEnemy({kind:'bogtoad',x:10,y:8});G.ents.push(toad);toad.state='hop';toad.st=25;toad.z=5;toad.hp=toad.maxhp;updateEnemy(toad);out.mud=G.taffy.some(g=>g.mud);
    G.ngplus=false;
    return out;});
  await page.evaluate(()=>{G.flags.trainDead=false;G.flags.trig_train=false;G.flags.trainMet=false;G.ents=[];loadMap('yard',37,20);G.trans=null;let g0=0;while(G.cut&&g0++<400){pressed.start=1;pressedT.start=performance.now();step();}P.x=31*T+3;P.y=19*T+3;for(let i=0;i<3;i++)step();let g=0;while(G.cut&&g++<400){pressed.start=1;pressedT.start=performance.now();step();}g=0;while(G.msg&&g++<200){pressed.a=1;pressedT.a=performance.now();step();}const tr=G.ents.find(e=>e.train);for(let i=0;i<200;i++)step();P.x=tr.x-30;P.y=tr.y+20;G.flags.lever_ya=true;for(let i=0;i<8;i++)step();render();});
  await page.screenshot({path:'/tmp/mq_v45_yard.png'});
  await page.evaluate(()=>{const tr=G.ents.find(e=>e.train);for(let i=0;i<3000&&tr.hp===3;i++)step();P.x=tr.x+10;P.y=tr.y+30;for(let i=0;i<4;i++)step();render();});
  await page.screenshot({path:'/tmp/mq_v45_crash.png'});
  await page.evaluate(()=>{G.hat='conductor';P.x=19*T+3;P.y=15*T+3;G.cam.x=12*T;G.cam.y=8*T;for(let i=0;i<2;i++)step();render();});
  await page.screenshot({path:'/tmp/mq_v45_cap.png'});
  const fails=Object.entries(out).filter(([k,v])=>v!==true);console.log(JSON.stringify(out,null,1));console.log('errs:',errs);
  if(fails.length||errs.length){console.log('FAILED',fails.map(f=>f[0]));process.exit(1);}console.log('OK');fs.unlinkSync(TMP);await browser.close();})();
