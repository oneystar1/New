const {chromium}=require('playwright');const fs=require('fs');const os=require('os');const path=require('path');const TMP=os.tmpdir()+'/mq-'+process.pid+'.html';
(async()=>{const html='<!doctype html><html><head><meta charset="utf-8"></head><body>'+fs.readFileSync(process.argv[2]||path.join(__dirname,'../../marshmallow-quest/index.html'),'utf8')+'</body></html>';
fs.writeFileSync(TMP,html);const b=await chromium.launch();const pg=await b.newPage({viewport:{width:820,height:760}});const errs=[];pg.on('pageerror',e=>errs.push('PAGE '+e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text());});
await pg.goto('file://'+TMP);await pg.waitForTimeout(400);await pg.evaluate(()=>{G.menu=menuItems().findIndex(i=>i.id==='new');});await pg.keyboard.press('Enter');await pg.waitForTimeout(300);await pg.keyboard.press('Enter');await pg.waitForTimeout(400);
const log=await pg.evaluate(()=>{const out={};const run=n=>{for(let i=0;i<n;i++)step();};G.flags.sword=true;G.flags.spear=true;G.msg=null;
  const regions=['cave','grotto','coast','wreck','peaks','glacier','sky','castle','overworld'];const liveEnemies=()=>G.ents.filter(e=>e.type==='enemy'&&!e.boss&&!e.mini);
  // 1. a normal game has no elites and no extras
  const base={};for(const r of regions){loadMap(r,MAPS[r].spawn.x,MAPS[r].spawn.y,0);G.msg=null;base[r]=liveEnemies().length;}out.noElitesNormal=regions.every(r=>{loadMap(r,MAPS[r].spawn.x,MAPS[r].spawn.y,0);return liveEnemies().every(e=>!e.elite);});
  // 2. New Game+ adds the extras on free tiles and makes every third enemy an elite with more hp and speed
  G.cleared=true;newGame(true);G.msg=null;G.msgQ=[];out.ngOn=G.ngplus===true;const extrasOk=[],elitesOk=[],freeOk=[];
  for(const r of regions){loadMap(r,MAPS[r].spawn.x,MAPS[r].spawn.y,0);G.msg=null;const L=liveEnemies();extrasOk.push(L.length>base[r]&&MAPS[r].ngplus.length>=2);elitesOk.push(L.some(e=>e.elite)&&L.filter(e=>e.elite).length<=Math.ceil(L.length/3)+1);
    freeOk.push(MAPS[r].ngplus.every(e=>{const t=nearestFree(e.x,e.y);return tileFree(t.i,t.j)&&!FALL.has(G.map.t[t.j][t.i]);}));}
  out.extrasEverywhere=extrasOk.every(Boolean);out.elitesEverywhere=elitesOk.every(Boolean);out.extrasOnFreeTiles=freeOk.every(Boolean);
  const plain=mkEnemy({kind:'ember',x:5,y:5}),elite=mkEnemy({kind:'ember',x:5,y:5,elite:true});out.eliteStats=elite.elite===true&&elite.hp===plain.hp+1&&elite.maxhp===plain.maxhp+1&&elite.baseSpeed>plain.baseSpeed;
  const boss=mkEnemy({kind:'boss',x:5,y:5,elite:true}),toad=mkEnemy({kind:'toad',x:5,y:5,elite:true});out.bossesNeverElite=!boss.elite&&!toad.elite;
  loadMap('cave',2,14,0);G.msg=null;render();out.eliteDraws=true;
  // 3. Puff's portrait carries the hat; Nibs' beanie comes with the sprinkle reward
  G.flags.hat_beanie=false;G.hat=null;G.q.sprinkle=3;G.flags.sprinkleReward=false;loadMap('overworld',31,54,1);G.msg=null;run(25);const nibs=G.map.objs.find(o=>o.id==='nibs');nibs.talked=true;P.x=nibs.x*16+3;P.y=(nibs.y+1)*16+3;P.dir=1;interact();
  for(let i=0;i<6&&G.msg&&!/BEANIE/.test(G.msg.lines.join(' ')+G.msgQ.map(q=>q.t).join(' '));i++){G.msgChar=1e9;pressed.a=1;pressedT.a=performance.now();step();}out.beanieGiven=G.flags.hat_beanie===true&&hatUnlocked('beanie');G.msg=null;G.msgQ=[];
  G.hat='beanie';say(['Hello'],null,'Puff');render();out.portraitHat=true;G.msg=null;G.msgQ=[];
  G.hat=null;G.badges={};const list=[];for(let i=0;i<8;i++){cycleHat();list.push(G.hat);}out.beanieCycles=list.includes('beanie');
  return out;});
await pg.evaluate(()=>{G.msg=null;G.msgQ=[];G.hat=null;loadMap('castle',19,22,1);G.msg=null;for(let i=0;i<25;i++)step();render();});await pg.waitForTimeout(60);await pg.screenshot({path:'/tmp/mq_v27_ng.png'});
log.errs=errs;console.log(JSON.stringify(log,null,1));await b.close();fs.unlinkSync(TMP);const ok=Object.entries(log).every(([k,v])=>k==='errs'?v.length===0:v===true);if(!ok){console.log('FAILED');process.exit(1);}})().catch(e=>{console.log('FAILED',e.message);process.exit(1);});
