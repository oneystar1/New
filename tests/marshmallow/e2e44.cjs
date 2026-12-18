const {chromium}=require('playwright');const fs=require('fs');const os=require('os');const path=require('path');const TMP=os.tmpdir()+'/mq-'+process.pid+'.html';
(async()=>{const html='<!doctype html><html><head><meta charset="utf-8"></head><body>'+fs.readFileSync(process.argv[2]||path.join(__dirname,'../../marshmallow-quest/index.html'),'utf8')+'</body></html>';
fs.writeFileSync(TMP,html);const b=await chromium.launch();const pg=await b.newPage({viewport:{width:820,height:760}});const errs=[];pg.on('pageerror',e=>errs.push('PAGE '+e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text());});
await pg.goto('file://'+TMP);await pg.waitForTimeout(400);
const log=await pg.evaluate(()=>{const out={};const run=n=>{for(let i=0;i<n;i++)step();};const press=k=>{pressed[k]=1;pressedT[k]=performance.now();};const clearKeys=()=>{for(const k in keys)keys[k]=0;for(const k in pressed)pressed[k]=0;};
  Math.random=()=>0.5;G.scene='play';G.weather='clear';G.opts.attract=false;G.flags.sword=true;G.flags.spear=true;
  const m=MAPS.forest,ow=MAPS.overworld;
  // 1. the way in from Sugarfield, and the region itself
  out.owPath=[44,45,46,47].every(i=>ow.t[37][i]==='p')&&ow.objs.some(o=>o.type==='warp'&&o.to==='forest'&&o.x===47&&o.y===37)&&ow.objs.some(o=>o.type==='sign'&&o.x===43&&o.y===38);
  out.mapOk=m.w===44&&m.h===34&&SOLID.has('N')&&m.t[0][0]==='N'&&m.t[16][20]==='p'&&!!tile('N',0,0,0)&&m.objs.some(o=>o.type==='npc'&&o.id==='minty')&&m.objs.some(o=>o.id==='canechest'&&o.item==='topcane')&&m.objs.some(o=>o.type==='warp'&&o.to==='overworld');
  out.tables=!!ARRIVALS.forest&&m.t[ARRIVALS.forest.ty][ARRIVALS.forest.tx]==='p'&&CAUSE_NAMES.beetle==='peppermint beetle'&&!!TOPPINGS.cane&&BADGES.length===22&&deathStyle({kind:'beetle'})==='flip'&&deathStyle({kind:'vine'})==='deflate';
  loadMap('overworld',45,37,3);G.ents=[];G.msg=null;clearKeys();delete G.visited.forest;keys.right=1;let guard=0;while(G.mapName!=='overworld'||guard++<80){step();if(G.mapName==='forest')break;}clearKeys();run(30);
  out.walksIn=G.mapName==='forest'&&!!G.cut;if(G.cut)endScript();G.msg=null;G.msgQ=[];
  G.weather='storm';out.rains=rainHere()===true;G.weather='clear';
  // 2. peppermint beetle: wanders, winds up, rolls (armored), then wobbles dizzy (soft)
  loadMap('forest',20,16,3);G.ents=[];G.msg=null;const bt=mkEnemy({kind:'beetle',x:24,y:16});G.ents=[bt];bt.st=41;run(3);out.windsUp=bt.state==='windup';run(22);out.rolls=bt.state==='roll'&&Math.abs(bt.vx)+Math.abs(bt.vy)>1.5;
  const hp0=bt.hp;damageEnemy(bt,1,false);out.rollArmor=bt.hp===hp0;guard=0;while(bt.state==='roll'&&guard++<120)step();out.dizzy=bt.state==='dizzy';damageEnemy(bt,1,false);out.dizzyHurt=bt.hp===hp0-1;
  guard=0;while(bt.state==='dizzy'&&guard++<120){bt.hurt=0;step();}out.beetleRecovers=bt.state==='wander';
  // 3. licorice vine: hidden and harmless until Puff is close, grabs and snares, rests in the open
  loadMap('forest',4,4,3);G.ents=[];G.msg=null;const v=mkEnemy({kind:'vine',x:8,y:4});G.ents=[v];run(30);out.hides=v.state==='hide'&&v.harmless===true;
  P.x=7*T+3;P.y=4*T+3;run(4);out.rises=v.state==='rise';run(18);out.grabs=v.state==='grab'&&v.harmless===false;P.hurt=0;P.toast=0;P.x=v.x;P.y=v.y;step();out.snares=P.snared>0&&P.toast>0&&!!G.flags.tip_vine;
  keys.right=1;const x0=P.x;run(8);const dSnared=P.x-x0;clearKeys();P.snared=0;P.hurt=0;P.x=20*T+3;P.y=16*T+3;keys.right=1;const x1=P.x;run(8);const dFree=P.x-x1;clearKeys();out.snareSlows=dFree>0&&dSnared<dFree*0.6;
  guard=0;while(v.state==='grab'&&guard++<60)step();out.rests=v.state==='rest'&&v.harmless===true;damageEnemy(v,1,false);out.restHurt=v.hp===1;guard=0;while(v.state==='rest'&&guard++<120){v.hurt=0;step();}out.hidesAgain=v.state==='hide';
  const v2=mkEnemy({kind:'vine',x:8,y:4});G.ents=[v2];P.x=7*T+3;P.y=4*T+3;P.roll=10;P.rollDir={x:1,y:0};run(3);out.rollIgnored=v2.state==='hide';P.roll=0;
  // 4. Minty, the sweet spot, the Cane Sprinkles, the badge and the quest
  loadMap('forest',36,11,1);G.ents=[];G.msg=null;P.dir=1;out.minty=interact()===true&&!!G.msg&&/beetles/i.test(G.msg.lines.join(' '));G.msg=null;G.msgQ=[];
  loadMap('forest',40,29,1);G.ents=[];G.msg=null;P.dir=1;out.chest=interact()===true&&G.opened.canechest===true&&tops().owned.cane===true;G.msg=null;G.msgQ=[];G.banner=null;checkBadges();out.badge=!!(G.badges&&G.badges.cane);
  out.quest=questList().some(q=>q.id==='forest'&&q.status==='done');
  tops().eq.sprinkle=null;clearKeys();press('a');step();const atkPlain=P.atk;P.atk=0;run(30);tops().eq.sprinkle='cane';press('a');step();out.caneFaster=atkPlain===14&&P.atk===12;tops().eq.sprinkle=null;P.atk=0;
  // 5. the pause map shows the forest once visited
  G.paused=true;G.pauseTab='map';render();out.pauseMapDraws=true;G.paused=false;
  return out;});
await pg.evaluate(()=>{G.scene='play';loadMap('forest',4,16,3);G.ents=[];G.msg=null;G.banner=null;G.ents.push(mkEnemy({kind:'beetle',x:9,y:14}));G.ents.push(mkEnemy({kind:'vine',x:14,y:16}));for(let i=0;i<3;i++)step();render();});await pg.waitForTimeout(60);await pg.screenshot({path:'/tmp/mq_v37_forest.png'});
await pg.evaluate(()=>{loadMap('forest',34,28,3);G.ents=[];G.msg=null;const v=mkEnemy({kind:'vine',x:36,y:28});v.state='grab';v.st=5;v.harmless=false;G.ents.push(v);const b=mkEnemy({kind:'beetle',x:31,y:29});b.state='roll';b.vx=2;b.st=10;G.ents.push(b);for(let i=0;i<1;i++)step();render();});await pg.waitForTimeout(60);await pg.screenshot({path:'/tmp/mq_v37_vine.png'});
await pg.evaluate(()=>{G.paused=true;G.pauseTab='map';render();});await pg.waitForTimeout(60);await pg.screenshot({path:'/tmp/mq_v37_map.png'});
log.errs=errs;console.log(JSON.stringify(log,null,1));await b.close();fs.unlinkSync(TMP);const ok=Object.entries(log).every(([k,v])=>k==='errs'?v.length===0:v===true);if(!ok){console.log('FAILED');process.exit(1);}})().catch(e=>{console.log('FAILED',e.message);process.exit(1);});
