const {chromium}=require('playwright');const fs=require('fs');const os=require('os');const path=require('path');const TMP=os.tmpdir()+'/mq-'+process.pid+'.html';
(async()=>{const html='<!doctype html><html><head><meta charset="utf-8"></head><body>'+fs.readFileSync(process.argv[2]||path.join(__dirname,'../../marshmallow-quest/index.html'),'utf8')+'</body></html>';
fs.writeFileSync(TMP,html);const b=await chromium.launch();const pg=await b.newPage({viewport:{width:820,height:760}});const errs=[];pg.on('pageerror',e=>errs.push('PAGE '+e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text());});
await pg.goto('file://'+TMP);await pg.waitForTimeout(400);
const log=await pg.evaluate(()=>{const out={};const run=n=>{for(let i=0;i<n;i++)step();};const press=k=>{pressed[k]=1;pressedT[k]=performance.now();};const clearKeys=()=>{for(const k in keys)keys[k]=0;for(const k in pressed)pressed[k]=0;};
  Math.random=()=>0.5;G.scene='play';G.weather='clear';G.opts.attract=false;G.flags.sword=true;G.flags.spear=true;
  const tile=()=>({i:Math.floor((P.x+5)/T),j:Math.floor((P.y+5)/T)});const ride=()=>{let n=0;while(P.ride&&n++<600)step();while(P.hop&&n++<600)step();return n<600;};
  const m=MAPS.mines;
  // 1. the second fork, the shaft and the hollow are on the map; the golem waits for its trigger
  out.mapOk=m.rail.has('33,12')&&m.rail.has('36,20')&&m.t[12][33]==='L'&&m.t[16][36]==='L'&&m.t[24][34]==='x'&&m.objs.some(o=>o.type==='lever'&&o.id==='fork2')&&m.objs.some(o=>o.type==='trigger'&&o.id==='golem')&&m.objs.some(o=>o.id==='coalchest'&&o.needs==='golemDead');
  out.hardSlimeMoved=MAPS.overworld.hard.some(e=>e.kind==='slime'&&e.x===41&&e.y===17)&&MAPS.overworld.t[17][41]==='x';
  loadMap('mines',30,17,1);G.msg=null;out.golemWaits=!G.ents.some(e=>e.kind==='golem')&&m.enemies.some(e=>e.kind==='golem')&&!!TOPPINGS.coal&&BADGES.length===22;
  // 2. fork2 off: a cart from the locker runs north and takes the first fork east to the landing
  G.ents=[];const c2=m.objs.find(o=>o.type==='cart'&&o.ox===18);c2.x=30;c2.y=16;refreshSolids();P.dir=1;out.boards=interact()===true&&!!P.ride&&P.ride.dj===-1;out.ride1=ride();out.toLanding=c2.x===36&&c2.y===8;
  // 3. fork2 on: the same ride turns east at the second fork, drops down the shaft and the trigger wakes the golem
  loadMap('mines',30,17,1);G.ents=[];G.msg=null;c2.x=30;c2.y=16;refreshSolids();P.x=29*T+3;P.y=14*T+3;P.dir=1;out.lever2=interact()===true&&G.flags.lever_fork2===true&&/EAST/.test(G.msg.lines.join(' '));G.msg=null;
  P.x=30*T+3;P.y=17*T+3;P.dir=1;out.boards2=interact()===true&&!!P.ride;out.ride2=ride();run(2);const t2=tile();out.inHollow=c2.x===36&&c2.y===24&&t2.j>=21&&t2.j<=27&&t2.i>=31&&t2.i<=38;
  out.triggered=G.flags.trig_golem===true&&!!G.cut;let guard=0;while(G.cut&&guard++<400){press('start');step();}guard=0;while(G.msg&&guard++<200){press('a');step();}
  const g=G.ents.find(e=>e.golem);out.golemUp=!!g&&G.flags.bossFight===true&&G.flags.golemMet===true&&g.hp===6&&g.mini===true;
  // 4. armor: hits clank off until a charge ends in a wall
  const hp0=g.hp;damageEnemy(g,1,false);out.armored=g.hp===hp0&&!!G.flags.tip_golem;damageEnemy(g,1,true);out.armoredSpear=g.hp===hp0;
  g.x=32*T;g.y=24*T;P.x=37*T+3;P.y=24*T+3;g.state='windup';g.st=31;clearKeys();step();out.charges=g.state==='charge'&&g.vx>0;guard=0;while(g.state==='charge'&&guard++<120)step();out.stunned=g.state==='stun';
  damageEnemy(g,1,false);out.dazedHurt=g.hp===hp0-1;guard=0;while(g.state==='stun'&&guard++<200)step();out.recovers=g.state==='wander'&&guard>80;
  // 5. the kill: flag, music, badge, quest, chest with the Coal Crust, lava half as hot with it on
  g.state='stun';g.st=0;g.hp=1;damageEnemy(g,1,false);out.dead=g.dead>0&&G.flags.golemDead===true&&G.flags.bossFight===false&&!!G.msg;G.msg=null;G.msgQ=[];checkBadges();out.badge=!!(G.badges&&G.badges.coal);
  out.quest=questList().some(q=>q.id==='golem'&&q.status==='done');
  G.ents=[];P.x=32*T+3;P.y=23*T+3;P.dir=1;out.chest=interact()===true&&G.opened.coalchest===true&&tops().owned.coal===true;G.msg=null;G.msgQ=[];G.banner=null;
  const heatAt=()=>{P.x=35*T+3;P.y=15*T+3;P.toast=0;P.lastHurt=null;run(60);return P.toast;};tops().eq.crust=null;heatAt();const h1=heatAt();tops().eq.crust='coal';const h2=heatAt();tops().eq.crust=null;out.coalHalves=h1>0&&Math.abs(h2/h1-0.5)<0.02;
  // 6. a later visit: the golem stays dead; with the flag cleared the trigger re-arms and the return is a banner, not a cutscene
  loadMap('mines',36,25,1);G.ents=[];G.msg=null;run(3);out.staysDead=!G.ents.some(e=>e.golem)&&G.flags.trig_golem===true;
  G.flags.golemDead=false;loadMap('mines',36,20,0);out.rearmed=G.flags.trig_golem===false;G.ents=[];P.x=36*T+3;P.y=25*T+3;run(2);out.returnBanner=G.ents.some(e=>e.golem)&&!G.cut&&!!G.banner&&/GOLEM/.test(G.banner.title);G.flags.golemDead=true;G.flags.bossFight=false;
  // 7. riding back from the hollow always lands at the locker; the cart draws in the hollow after a reload
  loadMap('mines',36,25,1);G.ents=[];G.msg=null;c2.x=36;c2.y=24;refreshSolids();P.dir=1;out.boards3=interact()===true&&!!P.ride&&P.ride.dj===-1;out.ride3=ride();out.backAtLocker=c2.x===30&&c2.y===16&&tile().j>=13&&tile().j<=18;
  // 8. assist toggles from the pause menu and the melt report line
  G.paused=true;const row=systemRows().find(r=>/^Assist mode/.test(r.label));out.pauseRow=!!row;row.act();out.asks=!!G.choice&&G.choice.opts.length===5&&!G.paused;
  G.choice.idx=1;press('a');step();out.toggled=assist('rolls')&&!!G.choice&&/ENDLESS ROLLS: ON/.test(G.choice.opts[1]);G.choice.idx=4;press('a');step();out.done=!G.choice;
  G.showStats=true;render();out.reportDraws=true;G.showStats=false;setAssist('rolls',false);G.opts.assist=null;
  return out;});
await pg.evaluate(()=>{G.scene='play';G.flags.golemDead=false;G.flags.golemMet=true;loadMap('mines',36,25,1);G.ents=[];G.msg=null;G.banner=null;G.items.lamp=true;const e=G.map.enemies.find(x=>x.kind==='golem');const g=mkEnemy(e);g.state='windup';g.st=10;G.ents.push(g);G.flags.bossFight=true;P.x=36*T+3;P.y=23*T+3;for(let i=0;i<3;i++)step();render();});await pg.waitForTimeout(60);await pg.screenshot({path:'/tmp/mq_v36_golem.png'});
await pg.evaluate(()=>{const g=G.ents.find(x=>x.golem);g.state='stun';g.st=5;g.hp=2;g.x=31*T;g.y=25*T;for(let i=0;i<2;i++)step();render();});await pg.waitForTimeout(60);await pg.screenshot({path:'/tmp/mq_v36_dazed.png'});
await pg.evaluate(()=>{G.flags.bossFight=false;G.flags.golemDead=true;loadMap('mines',30,14,1);G.ents=[];G.msg=null;G.banner=null;for(let i=0;i<3;i++)step();render();});await pg.waitForTimeout(60);await pg.screenshot({path:'/tmp/mq_v36_fork2.png'});
log.errs=errs;console.log(JSON.stringify(log,null,1));await b.close();fs.unlinkSync(TMP);const ok=Object.entries(log).every(([k,v])=>k==='errs'?v.length===0:v===true);if(!ok){console.log('FAILED');process.exit(1);}})().catch(e=>{console.log('FAILED',e.message);process.exit(1);});
