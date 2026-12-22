// e2e45: Gingerbread Manor: the facade in the forest, gingerbread walls, bookcase plates that open doors, the pantry, the Gumdrop Butler, his bow tie, quest, badge and pause map
const {chromium}=require('playwright');const fs=require('fs');const os=require('os');const path=require('path');const TMP=os.tmpdir()+'/mq-'+process.pid+'.html';
(async()=>{const html='<!doctype html><html><head><meta charset="utf-8"></head><body>'+fs.readFileSync(process.argv[2]||path.join(__dirname,'../../marshmallow-quest/index.html'),'utf8')+'</body></html>';
fs.writeFileSync(TMP,html);const b=await chromium.launch();const pg=await b.newPage({viewport:{width:820,height:760}});const errs=[];pg.on('pageerror',e=>errs.push('PAGE '+e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('CONSOLE '+m.text());});
await pg.goto('file://'+TMP);await pg.waitForTimeout(400);
const log=await pg.evaluate(()=>{const out={};const run=n=>{for(let i=0;i<n;i++)step();};const press=k=>{pressed[k]=1;pressedT[k]=performance.now();};const clearKeys=()=>{for(const k in keys)keys[k]=0;for(const k in pressed)pressed[k]=0;};
  Math.random=()=>0.5;G.scene='play';G.weather='clear';G.opts.attract=false;G.flags.sword=true;G.flags.spear=true;
  const f=MAPS.forest,m=MAPS.manor;
  // 1. the facade on the north edge of the forest, and the manor itself
  out.facade=[36,37,38,39,40,41,42].every(i=>f.t[0][i]==='G'&&(f.t[1][i]==='G'||f.t[1][i]==='D'))&&f.t[1][38]==='D'&&f.t[1][39]==='D'&&f.objs.some(o=>o.type==='warp'&&o.to==='manor'&&o.x===38&&o.y===2&&o.w===2)&&f.objs.some(o=>o.type==='sign'&&o.x===40&&o.y===3);
  out.mapOk=m.w===30&&m.h===26&&m.interior===true&&SOLID.has('G')&&!!tile('G',0,0,0)&&m.rooms.length===4&&m.objs.filter(o=>o.type==='plate').length===2&&m.objs.filter(o=>o.type==='block'&&o.look==='book').length===2&&m.objs.filter(o=>o.type==='pdoor').length===2&&m.objs.some(o=>o.type==='warp'&&o.to==='forest')&&m.enemies.some(e=>e.kind==='butler');
  out.tables=!!ARRIVALS.manor&&m.t[ARRIVALS.manor.ty][ARRIVALS.manor.tx]==='c'&&CAUSE_NAMES.butler==='Gumdrop Butler'&&BADGES.length===25&&BADGES.some(b=>b.id==='butler')&&!!HATS.bowtie&&typeof BUTLER!=='undefined'&&BUTLER.length===2&&BUTLER_L.length===2;
  // walking north through the door takes Puff inside, with the arrival card
  loadMap('forest',38,4,1);G.ents=[];G.msg=null;clearKeys();delete G.visited.manor;keys.up=1;let guard=0;while(guard++<80){step();if(G.mapName==='manor')break;}clearKeys();run(30);
  out.walksIn=G.mapName==='manor'&&!!G.cut&&G.visited.manor===true;if(G.cut)endScript();G.msg=null;G.msgQ=[];
  P.x=14*T+3;P.y=20*T+3;out.roomLock=(()=>{const r=roomAt(m);return !!r&&r[0]===11&&r[3]===24;})();P.x=4*T+3;P.y=20*T+3;out.roomLib=(()=>{const r=roomAt(m);return !!r&&r[0]===2&&r[2]===9;})();
  // 2. the library bookcase rolls onto the brass plate and the great hall door opens
  loadMap('manor',8,20,2);G.ents=[];G.msg=null;const push=(blk,dx,dy)=>{P.x=(blk.x-dx)*T+3;P.y=(blk.y-dy)*T+3;P.dir=dx>0?3:dx<0?2:dy<0?1:0;P.pushT=11;return tryPush(dx,dy);};
  const lib=m.objs.find(o=>o.type==='block'&&o.x===6&&o.y===19);out.hallShut=tileFree(14,16)===false&&tileFree(15,16)===false&&!G.flags.manorFoyerDoor;
  push(lib,0,1);push(lib,0,1);push(lib,0,1);out.bookSlides=lib.x===6&&lib.y===22;push(lib,-1,0);push(lib,-1,0);out.notYet=!G.flags.manorFoyerDoor&&lib.x===4;push(lib,-1,0);
  out.hallOpens=lib.x===3&&lib.y===22&&G.flags.manorFoyerDoor===true&&tileFree(14,16)===true&&tileFree(15,16)===true&&!!G.msg&&/door grinds open/.test(G.msg.lines.join(' '));G.msg=null;G.msgQ=[];
  // 3. the kitchen cookbook opens the pantry, which holds frost jars
  const kit=m.objs.find(o=>o.type==='block'&&o.x===22&&o.y===22);out.pantryShut=tileFree(27,21)===false;
  for(let i=0;i<4;i++)push(kit,1,0);for(let i=0;i<4;i++)push(kit,0,-1);out.pantryOpens=kit.x===26&&kit.y===18&&G.flags.manorPantryDoor===true&&tileFree(27,21)===true;G.msg=null;G.msgQ=[];
  P.x=28*T+3;P.y=21*T+3;P.dir=1;const fj=G.items.frost;out.pantryChest=interact()===true&&G.opened.pantry===true&&G.items.frost===fj+3;G.msg=null;G.msgQ=[];
  // 4. the great hall: locked chest, then the butler is announced
  loadMap('manor',14,3,0);G.ents=[];G.msg=null;P.dir=1;P.y=3*T+3;out.chestLocked=interact()===true&&!!G.msg&&/locked tight/.test(G.msg.lines.join(' '))&&!G.opened.bowtie;G.msg=null;G.msgQ=[];
  loadMap('manor',14,14,1);G.ents=[];G.msg=null;G.banner=null;clearKeys();keys.up=1;guard=0;while(guard++<60&&!G.flags.trig_butler)step();clearKeys();run(2);
  out.triggered=G.flags.trig_butler===true&&!!G.cut;guard=0;while(G.cut&&guard++<400){press('start');step();}guard=0;while(G.msg&&guard++<200){press('a');step();}
  const bu=G.ents.find(e=>e.butler);out.butlerUp=!!bu&&G.flags.bossFight===true&&G.flags.butlerMet===true&&bu.hp===8&&bu.mini===true&&bu.maxhp===8;
  // 5. he keeps a polite distance, serves a tray of gumdrops, and late in the fight follows it with a dash
  P.x=bu.x-20;P.y=bu.y;bu.state='wander';bu.st=0;const d0=Math.hypot(bu.x-P.x,bu.y-P.y);run(12);out.backsOff=Math.hypot(bu.x-P.x,bu.y-P.y)>d0+4;
  P.x=bu.x+160;bu.state='wander';bu.st=0;const d1=Math.hypot(bu.x-P.x,bu.y-P.y);run(12);out.closesIn=Math.hypot(bu.x-P.x,bu.y-P.y)<d1-4;
  P.x=bu.x-80;P.y=bu.y;bu.state='wander';bu.st=91;G.shots=[];run(2);out.serves=bu.state==='windup';run(23);out.gumdrops=G.shots.filter(s=>s.gum).length===3&&bu.state==='wander';
  P.hurt=0;P.toast=0;P.snared=0;const s=G.shots.find(x=>x.gum);s.x=P.x+P.w/2;s.y=P.y+P.h/2;step();out.gumSnares=P.snared>0&&P.toast>0;P.snared=0;P.hurt=0;G.shots=[];
  bu.hp=4;bu.state='wander';bu.st=61;P.x=bu.x-80;P.y=bu.y;run(2);out.servesFaster=bu.state==='windup';run(23);out.dashes=bu.state==='dash'&&Math.hypot(bu.vx,bu.vy)>2;guard=0;while(bu.state==='dash'&&guard++<60)step();out.dashEnds=bu.state==='wander';
  // 6. dismissed: flag, music back, chest unlocks with the bow tie, badge, quest
  bu.hp=1;damageEnemy(bu,1,false);out.dead=bu.dead>0&&G.flags.butlerDead===true&&G.flags.bossFight===false&&!!G.msg;G.msg=null;G.msgQ=[];
  P.x=14*T+3;P.y=3*T+3;P.dir=1;out.bowtie=interact()===true&&G.opened.bowtie===true&&G.flags.hat_bowtie===true&&hatUnlocked('bowtie')===true;G.msg=null;G.msgQ=[];
  G.hat=null;const seen=[];for(let i=0;i<12&&!seen.includes('bowtie');i++){cycleHat();seen.push(G.hat);}out.hatCycles=seen.includes('bowtie');G.hat='bowtie';render();out.hatDraws=true;G.hat=null;
  checkBadges();out.badge=!!(G.badges&&G.badges.butler);out.quest=questList().some(q=>q.id==='manor'&&q.status==='done');
  loadMap('manor',14,23,1);G.ents=[];G.msg=null;run(3);out.staysDead=!G.ents.some(e=>e.butler)&&G.flags.trig_butler===true;
  // 7. a return visit before he is beaten gets a banner, not the whole introduction
  G.flags.butlerDead=false;loadMap('manor',14,14,1);out.rearmed=G.flags.trig_butler===false;G.ents=[];G.banner=null;clearKeys();keys.up=1;guard=0;while(guard++<60&&!G.flags.trig_butler)step();clearKeys();run(2);
  out.returnBanner=G.ents.some(e=>e.butler)&&!G.cut&&!!G.banner&&/BUTLER/.test(G.banner.title);G.flags.butlerDead=true;G.flags.bossFight=false;G.ents=[];
  // 8. the slot card counts him, the pause map shows the forest box once the manor is known
  out.slotBosses=(()=>{G.flags.butlerDead=true;saveGame();const i=slotInfo(G.slot||1);return !!i&&i.bosses>=1;})();
  delete G.visited.forest;G.visited.manor=true;G.paused=true;G.pauseTab='map';render();out.pauseMapDraws=true;G.paused=false;G.visited.forest=true;
  out.questBefore=(()=>{const bd=G.flags.butlerDead;G.flags.butlerDead=false;const q=questList().find(q=>q.id==='manor');G.flags.butlerDead=bd;return !!q&&q.status==='active';})();
  // 9. smaller items: the golem's lighter palette and crack glow, the slot card's boss total, the manor's ambience branch
  out.golemPalette=typeof GPAL!=='undefined'&&GPAL.z==='#56566e'&&GPAL.O==='#ffb347'&&GOLEM.length===3&&GOLEM_L.length===3;
  out.bossTotal=BOSS_FLAGS.length===8&&BOSS_FLAGS.includes('butlerDead')&&(()=>{G.flags.golemDead=true;G.flags.butlerDead=true;saveGame();const i=slotInfo(G.slot||1);return !!i&&i.bosses>=2;})();
  out.manorAmbient=audio.ambient.toString().includes("m==='manor'");
  out.golemGlow=(()=>{loadMap('mines',33,22,1);G.ents=[];G.flags.golemDead=false;const g=mkEnemy({kind:'golem',x:33,y:25});g.state='windup';G.ents=[g];lights=[];drawEnemy(g,40,40,0);const lit=lights.some(l=>l.r===26);g.state='stun';lights=[];drawEnemy(g,40,40,0);const dark=lights.length===0;G.ents=[];G.flags.golemDead=true;return lit&&dark;})();
  return out;});
await pg.evaluate(()=>{G.scene='play';G.flags.butlerDead=false;loadMap('manor',14,21,1);G.ents=[];G.msg=null;G.banner=null;for(let i=0;i<3;i++)step();render();});await pg.waitForTimeout(60);await pg.screenshot({path:'/tmp/mq_v38_foyer.png'});
await pg.evaluate(()=>{loadMap('manor',6,21,1);G.ents=[];G.msg=null;const blk=G.map.objs.find(o=>o.type==='block'&&o.x<10);blk.x=6;blk.y=19;refreshSolids();G.ents.push(mkEnemy({kind:'bat',x:4,y:20}));for(let i=0;i<3;i++)step();render();});await pg.waitForTimeout(60);await pg.screenshot({path:'/tmp/mq_v38_library.png'});
await pg.evaluate(()=>{G.flags.butlerMet=true;loadMap('manor',14,12,1);G.ents=[];G.msg=null;G.banner=null;const e=G.map.enemies.find(x=>x.kind==='butler');const bu=mkEnemy(e);bu.state='windup';bu.st=10;G.ents.push(bu);G.flags.bossFight=true;for(let k=-1;k<=1;k++)G.shots.push({x:bu.x+7,y:bu.y+20,vx:k*0.5,vy:1.6,life:100,gum:true});for(let i=0;i<2;i++)step();render();});await pg.waitForTimeout(60);await pg.screenshot({path:'/tmp/mq_v38_hall.png'});
await pg.evaluate(()=>{G.flags.bossFight=false;G.flags.butlerDead=true;G.flags.hat_bowtie=true;G.hat='bowtie';loadMap('forest',38,5,1);G.ents=[];G.msg=null;G.banner=null;for(let i=0;i<2;i++)step();render();});await pg.waitForTimeout(60);await pg.screenshot({path:'/tmp/mq_v38_facade.png'});
log.errs=errs;console.log(JSON.stringify(log,null,1));await b.close();fs.unlinkSync(TMP);const ok=Object.entries(log).every(([k,v])=>k==='errs'?v.length===0:v===true);if(!ok){console.log('FAILED');process.exit(1);}})().catch(e=>{console.error(e);process.exit(1);});
