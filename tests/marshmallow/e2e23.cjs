const {chromium}=require('playwright');const fs=require('fs');const os=require('os');const path=require('path');const TMP=os.tmpdir()+'/mq-'+process.pid+'.html';
(async()=>{const html='<!doctype html><html><head><meta charset="utf-8"></head><body>'+fs.readFileSync(process.argv[2]||path.join(__dirname,'../../marshmallow-quest/index.html'),'utf8')+'</body></html>';
fs.writeFileSync(TMP,html);const b=await chromium.launch();const pg=await b.newPage({viewport:{width:820,height:760}});const errs=[];pg.on('pageerror',e=>errs.push('PAGE '+e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text());});
await pg.goto('file://'+TMP);await pg.waitForTimeout(400);await pg.evaluate(()=>{G.menu=menuItems().findIndex(i=>i.id==='new');});await pg.keyboard.press('Enter');await pg.waitForTimeout(300);await pg.keyboard.press('Enter');await pg.waitForTimeout(400);
const log=await pg.evaluate(()=>{const out={};const run=n=>{for(let i=0;i<n;i++)step();};const press=k=>{pressed[k]=1;pressedT[k]=performance.now();};G.flags.sword=true;G.msg=null;
  // 1. the toad sign now stands at the corridor mouth, outside the fight trigger
  const m=MAPS.cave;const sign=m.objs.find(o=>o.type==='sign'&&/MAGMA TOAD/.test(o.text));const trig=m.objs.find(o=>o.type==='trigger'&&o.id==='toad');
  out.signMoved=sign.x===20&&sign.y===9;out.outsideTrigger=!(sign.x>=trig.x&&sign.x<trig.x+trig.w&&sign.y>=trig.y&&sign.y<trig.y+trig.h);out.signOnFloor=m.t[sign.y][sign.x]==='x'&&m.t[sign.y][sign.x+1]==='x';
  // 2. facing a sign with no enemies around, A reads it
  loadMap('cave',21,10,1);G.msg=null;G.ents=[];run(25);P.x=20*16+3;P.y=10*16+3;P.dir=1;press('a');run(1);out.readsWhenSafe=!!G.msg&&G.msg.who==='SIGN'&&!P.atk;G.msg=null;G.msgQ=[];run(30);
  // 3. with an ember close by, the same press swings the sword instead
  const e=mkEnemy({kind:'ember',x:21,y:12});e.think=1e9;e.vx=e.vy=0;G.ents.push(e);P.x=20*16+3;P.y=10*16+3;P.dir=1;P.atk=0;P.hurt=0;press('a');run(1);out.swingsNearEnemy=!G.msg&&P.atk>0&&P.atkType==='sword';run(30);
  // 4. standing beside a sign (not facing it) is ignored too while an enemy is close
  P.x=21*16+3;P.y=9*16+3;P.dir=0;P.atk=0;press('a');run(1);out.sideIgnored=!G.msg&&P.atk>0;run(30);G.ents=[];
  // 5. during a boss fight the sign is ignored even with no enemy in reach
  G.flags.bossFight=true;P.x=20*16+3;P.y=10*16+3;P.dir=1;P.atk=0;press('a');run(1);out.bossIgnored=!G.msg&&P.atk>0;G.flags.bossFight=false;run(30);
  // 6. far enemies do not block reading
  const far=mkEnemy({kind:'ember',x:6,y:15});far.think=1e9;far.vx=far.vy=0;G.ents.push(far);P.x=20*16+3;P.y=10*16+3;P.dir=1;P.atk=0;press('a');run(1);out.farOk=!!G.msg&&G.msg.who==='SIGN';G.msg=null;G.msgQ=[];
  // 7. NPC talk still works with enemies around (only signs step aside)
  loadMap('house0',5,7,1);G.msg=null;run(25);const npc=G.map.objs.find(o=>o.type==='npc');P.x=npc.x*16+3;P.y=(npc.y+1)*16+3;P.dir=1;const ghost=mkEnemy({kind:'ember',x:npc.x+1,y:npc.y+1});ghost.think=1e9;G.ents.push(ghost);press('a');run(1);out.npcStillTalks=!!G.msg&&G.msg.who==='Elder';G.msg=null;G.msgQ=[];G.ents=[];
  return out;});
log.errs=errs;console.log(JSON.stringify(log,null,1));await b.close();fs.unlinkSync(TMP);const ok=Object.entries(log).every(([k,v])=>k==='errs'?v.length===0:v===true);if(!ok){console.log('FAILED');process.exit(1);}})().catch(e=>{console.log('FAILED',e.message);process.exit(1);});
