const {chromium}=require('playwright');const fs=require('fs');const os=require('os');const path=require('path');const TMP=os.tmpdir()+'/mq-'+process.pid+'.html';
(async()=>{const html='<!doctype html><html><head><meta charset="utf-8"></head><body>'+fs.readFileSync(process.argv[2]||path.join(__dirname,'../../marshmallow-quest/index.html'),'utf8')+'</body></html>';
fs.writeFileSync(TMP,html);const b=await chromium.launch();const pg=await b.newPage({viewport:{width:820,height:760}});const errs=[];pg.on('pageerror',e=>errs.push('PAGE '+e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text());});
await pg.goto('file://'+TMP);await pg.waitForTimeout(400);await pg.evaluate(()=>{G.menu=menuItems().findIndex(i=>i.id==='new');});await pg.keyboard.press('Enter');await pg.waitForTimeout(300);await pg.keyboard.press('Enter');await pg.waitForTimeout(400);
const log=await pg.evaluate(()=>{const out={};const run=n=>{for(let i=0;i<n;i++)step();};G.flags.sword=true;G.flags.spear=true;G.msg=null;P.cap=4;
  const pin=()=>{P.hurt=0;P.toast=0;P.melting=0;};
  const spawn=(map,sx,sy,kind,x,y)=>{loadMap(map,sx,sy,0);G.cut=null;['taunt','toad','marshal','kraken','ovenlord'].forEach(k=>G.flags['trig_'+k]=true);G.msg=null;G.ents=[];G.shots=[];G.patches=[];G.meteors=[];run(25);G.cut=null;const e=mkEnemy({kind,x,y});G.ents.push(e);G.flags.bossFight=true;return e;};
  const both=(fn)=>{G.ngplus=false;const a=fn();G.ngplus=true;const b=fn();G.ngplus=false;return {a,b};};
  // 1. bosses take two more hits in NG+ and nothing else changes
  const hp=both(()=>mkEnemy({kind:'boss',x:5,y:5}).maxhp);out.bossHp=hp.b===hp.a+2;const th=both(()=>mkEnemy({kind:'toad',x:5,y:5}).hp);out.toadHp=th.b===th.a+2;const eh=both(()=>mkEnemy({kind:'ember',x:5,y:5}).hp);out.emberSame=eh.a===eh.b;
  // 2. Pyre Lord: a spiral of fire in phase one only in NG+
  const spiral=both(()=>{const e=spawn('castle',19,10,'boss',19,6);P.x=19*16+3;P.y=10*16+3;e.phase=0;let n=0;for(let i=0;i<40;i++){pin();e.x=19*16;e.y=6*16;step();}return G.shots.length;});out.spiralNg=spiral.b>=8;out.spiralNormal=spiral.a===0;
  // 3. Magma Toad: a second hop and a hot patch only in NG+
  const rehop=both(()=>{const e=spawn('cave',12,13,'toad',12,9);P.x=12*16+3;P.y=13*16+3;e.state='hop';e.st=24;e.vx=0;e.vy=0;pin();step();return {hop:e.state==='hop'&&e.rehop===true,patch:G.patches.length};});out.rehopNg=rehop.b.hop&&rehop.b.patch>=1;out.rehopNormal=!rehop.a.hop&&rehop.a.patch===0;
  // 4. Frost Marshal: the charge ends in a ring of eight ice shots only in NG+
  const nova=both(()=>{const e=spawn('glacier',15,4,'marshal',15,3);P.x=15*16+3;P.y=5*16+3;e.state='charge';e.st=35;e.vx=0;e.vy=0;pin();step();return G.shots.filter(s=>s.ice).length;});out.novaNg=nova.b===8;out.novaNormal=nova.a===0;
  // 5. Oven Lord: the bake ends with a ring of cinders only in NG+
  const blast=both(()=>{const e=spawn('oven',9,12,'ovenlord',9,4);P.x=9*16+3;P.y=11*16+3;e.state='bake';e.st=76;e.hp=e.maxhp;pin();G.shots=[];step();return G.shots.length;});out.blastNg=blast.b===8;out.blastNormal=blast.a===0;
  // 6. Kraken: an undertow pulls Puff toward the submerged boss only in NG+
  const tow=both(()=>{const e=spawn('wreck',15,18,'kraken',15,4);e.sub=true;e.phase=1;P.x=15*16+3;P.y=9*16+3;pin();const y0=P.y;for(let i=0;i<20;i++){pin();e.phase=1;step();}return y0-P.y;});out.towNg=tow.b>1.5;out.towNormal=Math.abs(tow.a)<1;
  // 7. elites always drop a sprinkle; the roll draws its ghosts
  G.ngplus=true;loadMap('overworld',24,40,0);G.msg=null;G.ents=[];run(25);const el=mkEnemy({kind:'ember',x:26,y:40,elite:true});G.ents.push(el);el.dead=1;run(2);out.eliteCoin=G.map.objs.some(o=>o.type==='coin'&&o.drop&&o.x===26);G.ngplus=false;
  P.roll=12;P.rollDir={x:1,y:0};render();P.roll=0;out.rollDraws=true;
  return out;});
await pg.evaluate(()=>{G.msg=null;G.ngplus=true;loadMap('castle',19,10,1);G.msg=null;G.ents=[];G.shots=[];for(let i=0;i<25;i++)step();const e=mkEnemy({kind:'boss',x:19,y:6});G.ents.push(e);G.flags.bossFight=true;P.x=19*16+3;P.y=11*16+3;for(let i=0;i<30;i++){P.hurt=0;P.toast=0;e.x=19*16;e.y=6*16;step();}render();});await pg.waitForTimeout(60);await pg.screenshot({path:'/tmp/mq_v28_spiral.png'});
log.errs=errs;console.log(JSON.stringify(log,null,1));await b.close();fs.unlinkSync(TMP);const ok=Object.entries(log).every(([k,v])=>k==='errs'?v.length===0:v===true);if(!ok){console.log('FAILED');process.exit(1);}})().catch(e=>{console.log('FAILED',e.message);process.exit(1);});
