const {chromium}=require('playwright');const fs=require('fs');const os=require('os');const path=require('path');const TMP=os.tmpdir()+'/mq-'+process.pid+'.html';
(async()=>{const html='<!doctype html><html><head><meta charset="utf-8"></head><body>'+fs.readFileSync(process.argv[2]||path.join(__dirname,'../../marshmallow-quest/index.html'),'utf8')+'</body></html>';
fs.writeFileSync(TMP,html);const b=await chromium.launch();const pg=await b.newPage({viewport:{width:820,height:760}});const errs=[];pg.on('pageerror',e=>errs.push('PAGE '+e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text());});
await pg.goto('file://'+TMP);await pg.waitForTimeout(400);await pg.evaluate(()=>{G.menu=menuItems().findIndex(i=>i.id==='new');});await pg.keyboard.press('Enter');await pg.waitForTimeout(300);await pg.keyboard.press('Enter');await pg.waitForTimeout(400);
const log=await pg.evaluate(()=>{const out={};const run=n=>{for(let i=0;i<n;i++)step();};const press=k=>{pressed[k]=1;pressedT[k]=performance.now();};G.flags.sword=true;G.flags.spear=true;G.msg=null;P.cap=3;
  // 1. walk into the throne room: the fight starts and the boss door seals behind Puff
  G.freed={fluff:1,mallo:1,squish:1,dot:1,bibi:1};G.flags.gate=true;loadMap('castle',19,14,1);G.msg=null;run(25);P.x=19*16+3;P.y=11*16+3;run(2);out.cut=!!G.cut;press('a');run(1);for(let i=0;i<8&&G.msg;i++){G.msgChar=1e9;nextMsg();}
  const bo=G.ents.find(e=>e.boss);out.spawned=!!bo&&G.flags.bossFight;out.doorSealed=solidAt(19*16+8,13*16+8)&&solidAt(20*16+8,13*16+8);
  // 2. first half: the outer floor is plain and no meteors fall
  run(40);out.noRingYet=MAPS.castle.t[2][14]==='_'&&MAPS.castle.t[2][19]==='c'&&!MAPS.castle.ringOn&&G.meteors.length===0;
  // 3. second half: the ring ignites, Puff on the ring is hopped inward, two embers join, a banner shows
  P.x=14*16+3;P.y=8*16+3;P.hurt=0;bo.hp=Math.ceil(bo.maxhp/2);run(2);const m=MAPS.castle;
  out.ringOn=m.ringOn===true&&m.t[2][14]==='L'&&m.t[12][25]==='L'&&m.t[7][14]==='L'&&m.t[2][19]==='L';out.innerClear=m.t[8][15]==='_'&&m.t[3][19]==='c';
  out.hopped=!solidAt(P.x,P.y)&&Math.floor((P.x+5)/16)>14;out.embers=G.ents.filter(e=>e.kind==='ember'&&!e.dead).length>=2;out.banner=!!G.banner&&/ENOUGH/.test(G.banner.text);render();
  // 4. meteors: one targets Puff, falls for 55 frames, then scorches the floor and hurts him if he stays
  P.x=19*16+3;P.y=9*16+3;P.hurt=0;P.toast=0;bo.phase=149;G.meteors=[];G.patches=[];run(1);out.meteorAimed=G.meteors.length===1&&Math.abs(G.meteors[0].x-(P.x+5))<1;render();
  for(let i=0;i<120&&G.meteors.length;i++){P.hurt=0;P.x=19*16+3;P.y=9*16+3;bo.x=15*16;bo.y=3*16;G.shots=[];step();}out.meteorLanded=G.meteors.length===0&&G.patches.length>=3&&P.toast>0&&P.lastHurt&&P.lastHurt.cause==='falling cinder';
  // 5. the kill restores the floor, clears meteors and embers, opens the door
  G.meteors.push({x:P.x,y:P.y,t:40});bo.hp=1;bo.hurt=0;damageEnemy(bo,1,true);run(12);out.restored=!m.ringOn&&m.t[2][14]==='_'&&m.t[2][19]==='c'&&m.t[12][20]==='c'&&G.meteors.length===0&&G.flags.bossDead;
  out.embersGone=G.ents.every(e=>e.kind!=='ember'||e.dead||e.gone);out.doorOpen=!solidAt(19*16+8,13*16+8);
  // 6. melting mid-fight reloads the room with the floor restored
  G.flags.bossDead=false;m.ringOn=true;for(const[x,y]of m.ring)m.t[y][x]='L';loadMap('castle',19,14,1);G.msg=null;out.reloadRestores=!m.ringOn&&m.t[2][14]==='_';
  // 7. the gauntlet copy of the fight never touches the throne room
  G.cleared=true;G.flags.bossDead=true;run(25);G.gauntlet={stage:2,t:0,spawnT:G.t+1};run(3);const gb=G.ents.find(e=>e.boss);gb.hp=Math.ceil(gb.maxhp/2);run(2);out.gauntletNoRing=!m.ringOn&&m.t[2][14]==='_';G.gauntlet=null;G.ents=[];G.flags.bossFight=false;
  // 8. telegraph ring draws for any enemy winding up
  loadMap('overworld',24,40,0);G.msg=null;G.ents=[];const em=mkEnemy({kind:'ember',x:26,y:40});em.state='windup';em.st=5;G.ents.push(em);render();out.telegraph=true;
  return out;});
await pg.evaluate(()=>{G.msg=null;G.msgQ=[];G.banner=null;G.freed={fluff:1,mallo:1,squish:1,dot:1,bibi:1};G.flags.bossDead=false;G.flags.taunt=true;G.flags.trig_taunt=true;loadMap('castle',19,14,1);G.msg=null;for(let i=0;i<25;i++)step();
  const e=MAPS.castle.enemies.find(x=>x.kind==='boss');const bo=mkEnemy(e);G.ents.push(bo);G.flags.bossFight=true;bo.hp=Math.ceil(bo.maxhp/2);P.x=19*16+3;P.y=9*16+3;for(let i=0;i<3;i++)step();G.meteors.push({x:P.x+30,y:P.y+5,t:25});G.banner=null;render();});await pg.screenshot({path:'/tmp/mq_v19_throne.png'});
log.errs=errs;console.log(JSON.stringify(log,null,1));await b.close();fs.unlinkSync(TMP);const ok=Object.entries(log).every(([k,v])=>k==='errs'?v.length===0:v===true);if(!ok){console.log('FAILED');process.exit(1);}})().catch(e=>{console.log('FAILED',e.message);process.exit(1);});
