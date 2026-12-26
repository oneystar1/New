// e2e50: Toffee Tower: the door on the Peaks, five camera rooms, shafts of drips you climb (slow, no sword or spear), sticky toffee (slow, no knockback), drips that let go, Sir Chewy (swing that snares, toffee fan, late puddles), plume hat, badge, quest, rush order; rush splits and the Elder's line
const {chromium}=require('playwright');const fs=require('fs');const os=require('os');const path=require('path');const TMP=os.tmpdir()+'/mq-'+process.pid+'.html';
(async()=>{const html='<!doctype html><html><head><meta charset="utf-8"></head><body>'+fs.readFileSync(process.argv[2]||path.join(__dirname,'../../marshmallow-quest/index.html'),'utf8')+'</body></html>';
fs.writeFileSync(TMP,html);const b=await chromium.launch();const pg=await b.newPage({viewport:{width:820,height:760}});const errs=[];pg.on('pageerror',e=>errs.push('PAGE '+e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('CONSOLE '+m.text());});
await pg.goto('file://'+TMP);await pg.waitForTimeout(400);
const log=await pg.evaluate(()=>{const out={};const run=n=>{for(let i=0;i<n;i++)step();};const press=k=>{pressed[k]=1;pressedT[k]=performance.now();};const clearKeys=()=>{for(const k in keys)keys[k]=0;for(const k in pressed)pressed[k]=0;};
  Math.random=()=>0.5;G.scene='play';G.weather='clear';G.opts.attract=false;G.flags.sword=true;G.flags.spear=true;G.items.mitt=false;
  const m=MAPS.tower,pk=MAPS.peaks;
  // 1. the map and its tables
  out.peaksDoor=pk.t[24][38]==='p'&&pk.objs.some(o=>o.type==='warp'&&o.to==='tower'&&o.x===38&&o.y===24)&&pk.objs.some(o=>o.type==='tower'&&o.x===37&&o.y===24)&&pk.objs.some(o=>o.type==='sign'&&o.x===36&&o.y===23);
  out.mapOk=m.w===16&&m.h===63&&m.rooms.length===5&&m.t[49][3]==='h'&&m.t[37][12]==='h'&&m.t[53][7]==='T'&&!SOLID.has('h')&&!SOLID.has('T')&&!!tile('h',0,0,0)&&!!tile('h',0,1,0)&&!!tile('T',0,0,1)&&m.objs.some(o=>o.type==='warp'&&o.to==='peaks'&&o.x===7&&o.y===61)&&m.objs.some(o=>o.id==='plumechest'&&o.item==='plume'&&o.needs==='chewyDead')&&m.objs.some(o=>o.type==='trigger'&&o.id==='chewy')&&m.enemies.filter(e=>e.kind==='drip').length===6&&m.enemies.some(e=>e.kind==='chewy');
  out.tables=!!ARRIVALS.tower&&m.t[ARRIVALS.tower.ty][ARRIVALS.tower.tx]==='_'&&CAUSE_NAMES.chewy==='Sir Chewy'&&CAUSE_NAMES.drip==='toffee drip'&&BADGES.length===28&&BADGES.some(x=>x.id==='tower')&&!!HATS.plume&&BOSS_FLAGS.length===9&&BOSS_FLAGS.includes('chewyDead')&&RUSH_ORDER.length===9&&RUSH_ORDER.some(r=>r[0]==='chewy')&&deathStyle({kind:'drip'})==='deflate'&&CHEWY.length===KNIGHT.length&&CHEWY_L.length===KNIGHT.length&&audio.ambient.toString().includes("m==='tower'");
  out.recolored=(()=>{const c=document.createElement('canvas');c.width=CHEWY[0].width;c.height=CHEWY[0].height;const x=c.getContext('2d');x.drawImage(CHEWY[0],0,0);const d=x.getImageData(0,0,c.width,c.height).data;let steel=0,amber=0;for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;if(d[i]===168&&d[i+1]===168)steel++;if(d[i]===214&&d[i+1]===150)amber++;}return steel===0&&amber>10;})();
  // 2. in through the door on the Peaks, with the arrival card; the Peaks draw the tower
  loadMap('peaks',38,22,0);G.trans=null;G.ents=[];G.msg=null;render();out.peaksDraw=true;clearKeys();delete G.visited.tower;keys.down=1;let guard=0;while(guard++<80&&G.mapName!=='tower')step();clearKeys();run(30);
  out.walksIn=G.mapName==='tower'&&!!G.cut&&G.visited.tower===true&&!!G.checkpoint&&G.checkpoint.map==='tower';if(G.cut)endScript();G.msg=null;G.msgQ=[];
  // camera rooms: one per floor
  P.x=7*T+3;P.y=55*T+3;const r0=roomAt(m);P.x=7*T+3;P.y=43*T+3;const r1=roomAt(m);P.x=4*T+3;P.y=49*T+3;const rs=roomAt(m);out.rooms=!!r0&&!!r1&&r0!==r1&&rs===r0;
  // 3. climbing: slow, and no sword or spear on the drips
  const walk=(tx,ty,dir)=>{P.x=tx*T+3;P.y=ty*T+3;P.toast=0;P.snared=0;P.atk=0;clearKeys();keys[dir]=1;const x0=P.x,y0=P.y;run(8);clearKeys();return Math.hypot(P.x-x0,P.y-y0);};
  loadMap('tower',7,59,1);G.trans=null;G.ents=[];G.msg=null;const dFloor=walk(7,55,'up');const dClimb=walk(3,50,'up');out.climbSlow=dFloor>0&&dClimb>0&&dClimb<dFloor*0.7;
  P.x=3*T+3;P.y=49*T+3;out.onDrips=onDrips()===true;P.atk=0;press('a');step();out.noSword=P.atk===0;P.atk=0;press('b');step();out.noSpear=P.atk===0&&!P.spearOut;
  P.x=7*T+3;P.y=55*T+3;out.offDrips=onDrips()===false;press('a');step();out.swordBack=P.atk>0;P.atk=0;
  // reaching the floor above by pushing up the shaft
  P.x=3*T+3;P.y=50*T+8;clearKeys();keys.up=1;guard=0;while(guard++<120&&P.y>47*T)step();clearKeys();out.climbsUp=P.y<=47*T&&roomAt(m)===r1;
  // 4. toffee: slow, and it holds Puff still when hit
  const dToffee=walk(6,53,'right');out.toffeeSlow=dToffee<dFloor*0.65;P.x=6*T+3;P.y=53*T+3;out.inTaffy=inTaffy()===true;
  P.hurt=0;hurtPlayer(0.1,{x:P.x+14,y:P.y,w:10,h:10},3,'test');out.toffeeHolds=P.hurt>0&&P.kb.x===0&&P.kb.y===0;P.hurt=0;P.kb.x=0;P.kb.y=0;
  P.x=7*T+3;P.y=55*T+3;out.offTaffy=inTaffy()===false;hurtPlayer(0.1,{x:P.x+14,y:P.y,w:10,h:10},3,'test');out.floorKnocks=P.hurt>0&&P.kb.x<0;P.hurt=0;P.kb.x=0;P.kb.y=0;P.toast=0;
  // 5. a drip lets go when Puff passes under it, and its drop snares
  const dr=mkEnemy({kind:'drip',x:7,y:52});G.ents=[dr];out.dripHarmless=dr.harmless===true&&dr.drip===true;P.x=7*T+3;P.y=56*T+3;dr.st=59;G.shots=[];step();out.dripDrops=G.shots.length===1&&G.shots[0].sticky===true&&G.shots[0].vy>0;
  P.hurt=0;P.snared=0;P.toast=0;const s=G.shots[0];s.x=P.x+P.w/2;s.y=P.y+P.h/2;step();out.stickySnares=P.snared>=49&&P.toast>0&&P.hurt>0;P.hurt=0;P.snared=0;G.shots=[];
  P.x=7*T+3;P.y=56*T+3;dr.st=59;dr.x=7*T+4+400;step();out.dripFar=G.shots.length===0;G.ents=[];
  // 6. Sir Chewy: the trigger, the intro, the fight
  loadMap('tower',12,13,1);G.trans=null;G.ents=[];G.msg=null;G.banner=null;clearKeys();keys.up=1;guard=0;while(guard++<200&&!G.flags.trig_chewy)step();clearKeys();run(2);
  out.triggered=G.flags.trig_chewy===true&&!!G.cut;guard=0;while(G.cut&&guard++<400){press('start');step();}guard=0;while(G.msg&&guard++<200){press('a');step();}
  const ch=G.ents.find(e=>e.chewy);out.chewyUp=!!ch&&G.flags.bossFight===true&&G.flags.chewyMet===true&&ch.hp===9&&ch.mini===true;
  P.x=ch.x+40;P.y=ch.y;ch.state='wander';ch.st=111;G.shots=[];run(1);out.pulls=ch.state==='pull';ch.st=15;run(1);out.fanOf3=G.shots.filter(x=>x.sticky&&x.who==='Sir Chewy').length===3;G.shots=[];
  ch.hp=4;ch.state='wander';ch.st=71;run(1);ch.st=15;run(1);out.fanOf5=ch.state==='pull'&&G.shots.filter(x=>x.sticky).length===5;G.shots=[];
  P.x=ch.x+ch.w+2;P.y=ch.y;P.hurt=0;P.snared=0;P.toast=0;ch.state='windup';ch.st=20;ch.sw=1;run(1);out.swings=ch.state==='swing';G.taffy=[];run(1);out.swingSnares=P.snared>=39&&P.toast>0;P.hurt=0;P.snared=0;
  ch.st=19;run(1);out.leavesTaffy=ch.state==='wander'&&G.taffy.length===1;P.x=G.taffy[0].x+2;P.y=G.taffy[0].y-4;out.puddleSticks=inTaffy()===true;G.taffy[0].ttl=1;run(2);out.puddleFades=G.taffy.length===0;
  // 7. unseated: flag, chest, hat, badge, quest; the rush needs him too
  ch.hp=1;damageEnemy(ch,1,false);out.dead=ch.dead>0&&G.flags.chewyDead===true&&G.flags.bossFight===false&&!!G.msg;G.msg=null;G.msgQ=[];
  P.x=7*T+3;P.y=5*T+3;P.dir=1;out.chest=interact()===true&&G.opened.plumechest===true&&G.flags.hat_plume===true;G.msg=null;G.msgQ=[];G.hat='plume';render();out.hatDraws=true;G.hat=null;
  checkBadges();out.badge=!!(G.badges&&G.badges.tower);out.quest=questList().some(q=>q.id==='tower'&&q.status==='done');
  for(const k of BOSS_FLAGS)G.flags[k]=true;G.flags.chewyDead=false;out.rushNeedsChewy=rushReady()===false;G.flags.chewyDead=true;out.rushReady=rushReady()===true;
  loadMap('tower',12,13,1);G.ents=[];run(3);out.staysDead=!G.ents.some(e=>e.chewy)&&G.flags.trig_chewy===true;
  G.flags.chewyDead=false;loadMap('tower',12,13,1);G.trans=null;out.rearmed=G.flags.trig_chewy===false;G.ents=[];G.banner=null;clearKeys();keys.up=1;guard=0;while(guard++<200&&!G.flags.trig_chewy)step();clearKeys();run(2);
  out.returnBanner=G.ents.some(e=>e.chewy)&&!G.cut&&!!G.banner&&/SIR CHEWY/.test(G.banner.title);G.flags.chewyDead=true;G.flags.bossFight=false;G.ents=[];
  // pause map: the tower counts as the Peaks
  G.paused=true;G.pauseTab='map';render();G.paused=false;out.pauseMapDraws=true;
  // 8. smaller items: rush splits in the clear message, and the Elder's line after a rush
  G.bestRush=null;G.gauntlet={rush:true,i:9,t:900,spawnT:0,stage:3,splits:[100,200,300,400,500,600,700,800,900]};G.flags.rushDone=false;updateGauntlet();const all=G.msg.lines.concat(G.msgQ.map(q=>q.t)).join(' ');out.splits=/Splits: TOAD 0:01, GOLEM 0:01/.test(all)&&/BOSS 0:01\./.test(all)&&G.flags.rushDone===true;G.msg=null;G.msgQ=[];
  const elder=MAPS.house0.objs.find(o=>o.id==='elder');elder.talked=true;talk(elder);out.elderLine=!!G.msg&&/Lie down\. I will fetch/.test(G.msg.lines.concat(G.msgQ.map(q=>q.t)).join(' '));G.msg=null;G.msgQ=[];
  return out;});
await pg.evaluate(()=>{G.scene='play';G.cut=null;G.msg=null;G.banner=null;loadMap('tower',7,55,1);G.trans=null;G.ents=[];G.ents.push(mkEnemy({kind:'drip',x:7,y:52}));G.ents.push(mkEnemy({kind:'slime',x:11,y:54}));G.shots.push({x:7*T+6,y:53*T,vx:0,vy:1.1,life:60,sticky:true});P.x=4*T+3;P.y=52*T+3;for(let i=0;i<2;i++)step();render();});await pg.waitForTimeout(60);await pg.screenshot({path:'/tmp/mq_v43_tower.png'});
await pg.evaluate(()=>{G.flags.chewyDead=false;G.flags.chewyMet=true;loadMap('tower',7,10,1);G.trans=null;G.ents=[];G.msg=null;G.banner=null;const e=G.map.enemies.find(x=>x.kind==='chewy');const c=mkEnemy(e);c.state='windup';c.face=-1;c.hp=4;G.ents.push(c);G.flags.bossFight=true;G.taffy.push({x:c.x+20,y:c.y+10,ttl:300});G.taffy.push({x:c.x-30,y:c.y+4,ttl:200});for(let k=0;k<3;k++)G.shots.push({x:c.x+5+k*10,y:c.y+20+k*6,vx:0,vy:1.2,life:80,sticky:true});P.x=7*T+3;P.y=10*T;G.banner={title:'SIR CHEWY',text:'"Thou again. Have at thee, pudding."',t:120};for(let i=0;i<2;i++)step();render();});await pg.waitForTimeout(60);await pg.screenshot({path:'/tmp/mq_v43_chewy.png'});
await pg.evaluate(()=>{G.flags.bossFight=false;G.ents=[];G.banner=null;loadMap('peaks',38,22,0);G.trans=null;G.ents=[];G.weather='clear';render();});await pg.waitForTimeout(60);await pg.screenshot({path:'/tmp/mq_v43_peaks.png'});
log.errs=errs;console.log(JSON.stringify(log,null,1));await b.close();fs.unlinkSync(TMP);const ok=Object.entries(log).every(([k,v])=>k==='errs'?v.length===0:v===true);if(!ok){console.log('FAILED');process.exit(1);}})().catch(e=>{console.error(e);process.exit(1);});
