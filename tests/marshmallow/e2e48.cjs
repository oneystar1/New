// e2e48: Fudge Swamp: the way south off the coast, mud that slows and warms (and the Fudge Crust that ignores it), pools, bog lights that lead and flare, the Bog Toad and his mud, chest, badge, quest, pause map
const {chromium}=require('playwright');const fs=require('fs');const os=require('os');const path=require('path');const TMP=os.tmpdir()+'/mq-'+process.pid+'.html';
(async()=>{const html='<!doctype html><html><head><meta charset="utf-8"></head><body>'+fs.readFileSync(process.argv[2]||path.join(__dirname,'../../marshmallow-quest/index.html'),'utf8')+'</body></html>';
fs.writeFileSync(TMP,html);const b=await chromium.launch();const pg=await b.newPage({viewport:{width:820,height:760}});const errs=[];pg.on('pageerror',e=>errs.push('PAGE '+e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('CONSOLE '+m.text());});
await pg.goto('file://'+TMP);await pg.waitForTimeout(400);
const log=await pg.evaluate(()=>{const out={};const run=n=>{for(let i=0;i<n;i++)step();};const press=k=>{pressed[k]=1;pressedT[k]=performance.now();};const clearKeys=()=>{for(const k in keys)keys[k]=0;for(const k in pressed)pressed[k]=0;};
  Math.random=()=>0.5;G.scene='play';G.weather='clear';G.opts.attract=false;G.flags.sword=true;G.flags.spear=true;G.items.mitt=false;
  const m=MAPS.swamp,co=MAPS.coast;
  // 1. the south exit of the coast, and the swamp itself
  out.coastExit=co.t[29][5]==='d'&&co.t[28][5]==='d'&&co.objs.some(o=>o.type==='warp'&&o.to==='swamp'&&o.x===5&&o.y===29)&&co.objs.some(o=>o.type==='sign'&&o.x===3&&o.y===27);
  out.mapOk=m.w===40&&m.h===30&&m.t[10][5]==='m'&&!SOLID.has('m')&&!!tile('m',0,0,0)&&!!tile('m',0,1,0)&&m.t[0][8]==='p'&&m.objs.some(o=>o.type==='warp'&&o.to==='coast'&&o.x===8&&o.y===0)&&m.objs.some(o=>o.type==='npc'&&o.id==='bogwit')&&m.objs.some(o=>o.id==='fudgechest'&&o.item==='topfudge'&&o.needs==='bogtoadDead')&&m.objs.some(o=>o.type==='trigger'&&o.id==='bogtoad')&&m.enemies.filter(e=>e.kind==='willo').length===4&&m.enemies.some(e=>e.kind==='bogtoad');
  out.tables=!!ARRIVALS.swamp&&m.t[ARRIVALS.swamp.ty][ARRIVALS.swamp.tx]==='.'&&CAUSE_NAMES.bogtoad==='Bog Toad'&&CAUSE_NAMES.willo==='bog light'&&!!TOPPINGS.fudge&&TOPPINGS.fudge.slot==='crust'&&BADGES.length===27&&BADGES.some(b=>b.id==='bog')&&deathStyle({kind:'willo'})==='feathers'&&BOGTOAD.length===TOAD.length&&BOGTOAD_L.length===TOAD.length&&WILLO.length===WISP.length&&FLYERS.has('willo')&&BOSS_FLAGS.includes('bogtoadDead')&&audio.ambient.toString().includes("m==='swamp'");
  // the recolour really recoloured: the bog toad has no magma red left in it
  out.recolored=(()=>{const c=document.createElement('canvas');c.width=BOGTOAD[0].width;c.height=BOGTOAD[0].height;const x=c.getContext('2d');x.drawImage(BOGTOAD[0],0,0);const d=x.getImageData(0,0,c.width,c.height).data;let red=0,green=0;for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;if(d[i]===255&&d[i+1]===59)red++;if(d[i+1]>d[i]&&d[i+1]>d[i+2])green++;}return red===0&&green>20;})();
  // walking south off the beach lands in the swamp with its arrival card
  loadMap('coast',5,26,0);G.trans=null;G.ents=[];G.msg=null;clearKeys();delete G.visited.swamp;keys.down=1;let guard=0;while(guard++<80&&G.mapName!=='swamp')step();clearKeys();run(30);
  out.walksIn=G.mapName==='swamp'&&!!G.cut&&G.visited.swamp===true;if(G.cut)endScript();G.msg=null;G.msgQ=[];G.weather='storm';out.rains=rainHere()===true;G.weather='clear';
  // 2. mud: slow and warm; the Fudge Crust ignores both; pools make Puff soggy
  const walk=(tx,ty)=>{P.x=tx*T+3;P.y=ty*T+3;P.toast=0;P.snared=0;P.soggy=0;clearKeys();keys.right=1;const x0=P.x;run(8);clearKeys();return P.x-x0;};
  loadMap('swamp',8,8,3);G.trans=null;G.ents=[];G.msg=null;tops().eq.crust=null;const dFirm=walk(8,8);const firmDry=inMud()===false;const dMud=walk(4,4);out.mudSlows=firmDry&&dFirm>0&&dMud<dFirm*0.65;
  P.x=4*T+3;P.y=4*T+3;out.inMud=inMud()===true;P.toast=0;run(60);out.mudWarms=P.toast>0.012&&P.heatSrc==='warm mud';
  P.x=8*T+3;P.y=8*T+3;P.toast=0;run(60);out.firmCool=P.toast===0;
  tops().owned.fudge=true;tops().eq.crust='fudge';const dFudge=walk(4,4);P.x=4*T+3;P.y=4*T+3;P.toast=0;run(60);out.fudgeCrust=inMud()===false&&dFudge>dMud*1.5&&P.toast===0;tops().eq.crust=null;
  P.x=13*T+3;P.y=4*T+3;P.soggy=0;run(2);out.poolSoggy=P.soggy>0;P.soggy=0;
  // 3. bog lights: harmless and drifting away when close, drawing nearer when far, flaring when Puff stands in the mud
  loadMap('swamp',8,8,3);G.trans=null;G.ents=[];G.msg=null;P.x=8*T+3;P.y=8*T+3;P.toast=0;P.hurt=0;const w=mkEnemy({kind:'willo',x:9,y:8});G.ents=[w];out.harmless=w.harmless===true&&w.willo===true;
  const d0=Math.hypot(w.x-P.x,w.y-P.y);run(20);const d1=Math.hypot(w.x-P.x,w.y-P.y);out.leads=d1>d0+6&&P.toast===0&&w.state!=='flare';
  w.x=P.x+110;w.y=P.y;const d2=Math.hypot(w.x-P.x,w.y-P.y);run(20);out.lures=Math.hypot(w.x-P.x,w.y-P.y)<d2-3;
  P.x=4*T+3;P.y=4*T+3;w.x=P.x+30;w.y=P.y;w.st=40;w.state='wander';P.toast=0;run(2);out.flares=w.state==='flare'&&w.harmless===false&&w.heat>1;run(20);out.flareToasts=P.toast>0.05;guard=0;while(w.state==='flare'&&guard++<60)step();out.flareEnds=w.state==='wander'&&w.harmless===true&&w.heat===0;
  // rolling through the mud does not set a light off
  P.x=4*T+3;P.y=4*T+3;w.x=P.x+30;w.y=P.y;w.st=40;w.state='wander';P.roll=10;P.rollDir={x:1,y:0};run(2);out.rollSafe=w.state!=='flare';P.roll=0;
  // 4. the pit: the trigger wakes the Bog Toad with an introduction
  loadMap('swamp',33,11,1);G.trans=null;G.ents=[];G.msg=null;G.banner=null;clearKeys();keys.up=1;guard=0;while(guard++<200&&!G.flags.trig_bogtoad)step();clearKeys();run(2);
  out.triggered=G.flags.trig_bogtoad===true&&!!G.cut;guard=0;while(G.cut&&guard++<400){press('start');step();}guard=0;while(G.msg&&guard++<200){press('a');step();}
  const bt=G.ents.find(e=>e.bogtoad);out.toadUp=!!bt&&G.flags.bossFight===true&&G.flags.bogtoadMet===true&&bt.hp===7&&bt.mini===true;
  // 5. he spits mud that snares, hops at Puff, and late in the fight every landing splashes a ring
  P.x=bt.x-60;P.y=bt.y;bt.state='wander';bt.st=17;G.shots=[];run(2);out.spits=G.shots.filter(s=>s.mud).length===3;
  P.hurt=0;P.toast=0;P.snared=0;const s=G.shots.find(x=>x.mud);s.x=P.x+P.w/2;s.y=P.y+P.h/2;step();out.mudSnares=P.snared>=59&&P.toast>0;P.snared=0;P.hurt=0;G.shots=[];
  bt.state='wander';bt.st=47;run(1);out.hops=bt.state==='hop'&&Math.hypot(bt.vx,bt.vy)>1;guard=0;while(bt.state==='hop'&&guard++<60)step();out.lands=bt.state==='wander'&&G.shots.filter(x=>x.mud).length===0;
  bt.hp=3;bt.state='wander';bt.st=35;G.shots=[];run(1);out.hopsSooner=bt.state==='hop';guard=0;while(bt.state==='hop'&&guard++<60)step();out.splashRing=G.shots.filter(x=>x.mud).length===6;G.shots=[];
  // 6. deflated: flag, chest, topping, badge, quest; stays down; a return visit gets a banner
  bt.hp=1;damageEnemy(bt,1,false);out.dead=bt.dead>0&&G.flags.bogtoadDead===true&&G.flags.bossFight===false&&!!G.msg;G.msg=null;G.msgQ=[];
  P.x=33*T+3;P.y=5*T+3;P.dir=1;tops().owned.fudge=false;out.chest=interact()===true&&G.opened.fudgechest===true&&tops().owned.fudge===true;G.msg=null;G.msgQ=[];
  checkBadges();out.badge=!!(G.badges&&G.badges.bog);out.quest=questList().some(q=>q.id==='swamp'&&q.status==='done');
  loadMap('swamp',33,11,1);G.ents=[];run(3);out.staysDead=!G.ents.some(e=>e.bogtoad)&&G.flags.trig_bogtoad===true;
  G.flags.bogtoadDead=false;loadMap('swamp',33,11,1);G.trans=null;out.rearmed=G.flags.trig_bogtoad===false;G.ents=[];G.banner=null;clearKeys();keys.up=1;guard=0;while(guard++<200&&!G.flags.trig_bogtoad)step();clearKeys();run(2);
  out.returnBanner=G.ents.some(e=>e.bogtoad)&&!G.cut&&!!G.banner&&/BOG TOAD/.test(G.banner.title);G.flags.bogtoadDead=true;G.flags.bossFight=false;G.ents=[];
  // 7. the slot card and the pause map know the swamp
  saveGame();out.slotBosses=(()=>{const i=slotInfo(G.slot||1);return !!i&&i.bosses>=1&&BOSS_FLAGS.length===9;})();
  G.paused=true;G.pauseTab='map';render();out.pauseMapDraws=true;G.paused=false;
  // 8. smaller items: Mae greets by the hour on later visits; photo mode's hint changes on touch
  const mae=MAPS.market.objs.find(o=>o.id==='mae');mae.talked=true;G.dayT=1000;G.msg=null;talk(mae);out.maeMorning=!!G.msg&&/Morning prices/.test(G.msg.lines.join(' '));G.msg=null;G.msgQ=[];G.dayT=10000;talk(mae);out.maeNight=!!G.msg&&/Still open/.test(G.msg.lines.join(' '));G.msg=null;G.msgQ=[];
  const h0=photoHint();document.body.classList.add('touch');const h1=photoHint();document.body.classList.remove('touch');out.touchHint=/START DONE/.test(h0)&&/TAP:/.test(h1)&&h1.length<=30;
  return out;});
await pg.evaluate(()=>{G.scene='play';loadMap('swamp',8,4,0);G.trans=null;G.ents=[];G.msg=null;G.banner=null;G.ents.push(mkEnemy({kind:'willo',x:12,y:6}));G.ents.push(mkEnemy({kind:'slime',x:16,y:8}));for(let i=0;i<3;i++)step();render();});await pg.waitForTimeout(60);await pg.screenshot({path:'/tmp/mq_v41_entrance.png'});
await pg.evaluate(()=>{G.flags.bogtoadDead=false;G.flags.bogtoadMet=true;loadMap('swamp',32,8,1);G.trans=null;G.ents=[];G.msg=null;G.banner=null;const e=G.map.enemies.find(x=>x.kind==='bogtoad');const bt=mkEnemy(e);bt.state='hop';bt.st=12;bt.vx=-0.5;bt.vy=0.4;G.ents.push(bt);G.flags.bossFight=true;for(let k=-1;k<=1;k++)G.shots.push({x:bt.x+8,y:bt.y+16,vx:k*0.5,vy:1.4,life:100,mud:true});for(let i=0;i<2;i++)step();render();});await pg.waitForTimeout(60);await pg.screenshot({path:'/tmp/mq_v41_pit.png'});
await pg.evaluate(()=>{G.flags.bossFight=false;G.flags.bogtoadDead=true;G.visited.swamp=true;G.paused=true;G.pauseTab='map';render();});await pg.waitForTimeout(60);await pg.screenshot({path:'/tmp/mq_v41_map.png'});
log.errs=errs;console.log(JSON.stringify(log,null,1));await b.close();fs.unlinkSync(TMP);const ok=Object.entries(log).every(([k,v])=>k==='errs'?v.length===0:v===true);if(!ok){console.log('FAILED');process.exit(1);}})().catch(e=>{console.error(e);process.exit(1);});
