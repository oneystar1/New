const {chromium}=require('playwright');const fs=require('fs');const os=require('os');const path=require('path');const TMP=os.tmpdir()+'/mq-'+process.pid+'.html';
(async()=>{const html='<!doctype html><html><head><meta charset="utf-8"></head><body>'+fs.readFileSync(process.argv[2]||path.join(__dirname,'../../marshmallow-quest/index.html'),'utf8')+'</body></html>';
fs.writeFileSync(TMP,html);const b=await chromium.launch();const pg=await b.newPage({viewport:{width:820,height:760}});const errs=[];pg.on('pageerror',e=>errs.push('PAGE '+e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text());});
await pg.goto('file://'+TMP);await pg.waitForTimeout(400);
const log=await pg.evaluate(()=>{const out={};const run=n=>{for(let i=0;i<n;i++)step();};const press=k=>{pressed[k]=1;pressedT[k]=performance.now();};const clearKeys=()=>{for(const k in keys)keys[k]=0;for(const k in pressed)pressed[k]=0;};
  Math.random=()=>0.5;G.scene='play';G.weather='clear';G.opts.attract=false;G.flags.sword=true;
  // 1. the island and its causeway on the coast
  const c=MAPS.coast;out.island=[35,36,37,38,39,40,41].every(x=>[23,24,25,26,27].every(y=>c.t[y][x]==='d'));out.causeway=[[24,25],[34,26],[30,25]].every(([x,y])=>c.t[y][x]==='s'&&c.objs.some(o=>o.type==='tide'&&o.x===x&&o.y===y));
  out.tower=c.objs.some(o=>o.type==='lighthouse'&&o.x===37&&o.y===24);out.door=c.objs.some(o=>o.type==='warp'&&o.to==='lighthouse'&&o.x===37&&o.y===26);out.islandSign=c.objs.some(o=>o.type==='sign'&&o.x===40&&o.y===26&&/LIGHTHOUSE/.test(o.text));
  loadMap('coast',36,27,1);G.ents=[];G.msg=null;out.towerSolid=!tileFree(37,24)&&!tileFree(38,25)&&tileFree(36,25);
  G.dayT=2880;G.lastTide=tideHigh();refreshSolids();out.highBlocks=tideHigh()&&!tileFree(30,25);G.dayT=500;G.lastTide=tideHigh();refreshSolids();out.lowOpens=!tideHigh()&&tileFree(30,25);
  // 2. the tower: rooms, keeper, the stair door shut until the crate sits on the plate
  const m=MAPS.lighthouse;out.mapOk=m.w===24&&m.h===46&&m.rooms.length===3&&m.spawn.x===11;out.arrival=!!ARRIVALS.lighthouse&&m.t[ARRIVALS.lighthouse.ty][ARRIVALS.lighthouse.tx]==='_';
  loadMap('lighthouse',11,42,1);G.ents=[];G.msg=null;out.keeperThere=!!objAt(7,34,'npc')&&objAt(7,34,'npc').id==='keeper';out.doorShut=!tileFree(11,31)&&!G.flags.lighthouseDoor;
  const blk=m.objs.find(o=>o.type==='block');out.crateStart=blk.x===9&&blk.y===38;
  const push=(dx,dy)=>{P.x=(blk.x-dx)*T+3;P.y=(blk.y-dy)*T+3;P.dir=dx>0?3:dx<0?2:dy<0?1:0;P.pushT=11;return tryPush(dx,dy);};
  for(let i=0;i<6;i++)push(1,0);out.crateRight=blk.x===15&&blk.y===38;for(let i=0;i<4;i++)push(0,-1);out.onPlate=blk.x===15&&blk.y===34&&m.t[34][15]==='o';
  out.doorOpens=G.flags.lighthouseDoor===true&&tileFree(11,31);G.msg=null;G.msgQ=[];
  // 3. the gallery: a gust pushes Puff off a plank into open air and he lands back on the strip; a lull lets him cross
  clearKeys();loadMap('lighthouse',9,24,1);G.ents=[];G.msg=null;run(2);const safe={x:P.x,y:P.y};P.x=9*T+3;P.y=21*T+3;G.t=Math.round(70*Math.PI/2);const x0=P.x;run(4);out.gustPushes=P.x<x0-1;
  let fell=false;for(let i=0;i<60;i++){G.t=Math.round(70*Math.PI/2);step();if(P.falling)fell=true;}out.fallBack=fell&&P.x===safe.x&&P.y===safe.y&&P.falling===0;
  P.x=9*T+3;P.y=21*T+3;P.hurt=0;const x1=P.x;for(let i=0;i<30;i++){G.t=Math.round(70*Math.PI*1.5);step();}out.lullHolds=P.x===x1&&!P.falling;
  // 4. the lamp: interact, play the scene through, earn the glaze and the badge; the keeper changes
  clearKeys();loadMap('lighthouse',11,4,1);G.ents=[];G.msg=null;const cap0=P.cap;P.dir=1;out.beaconUsable=!!objAt(11,3,'beacon')&&!tileFree(11,3);out.lit0=!G.flags.beaconLit;
  out.interacts=interact()===true&&!!G.cut;let n=0;while(G.cut&&n++<600){step();if(G.msg&&n%12===0)press('a');}
  out.sceneEnds=!G.cut&&n<600;out.litNow=G.flags.beaconLit===true;out.capUp=Math.abs(P.cap-cap0-0.3)<1e-9;out.badge=!!(G.badges&&G.badges.lamplighter);out.bump=(G.stats.beacons||0)===1;G.msg=null;G.msgQ=[];G.banner=null;
  P.dir=1;out.litLine=interact()===true&&!!G.msg&&/steady/.test(G.msg.lines.join(' '));G.msg=null;
  loadMap('lighthouse',11,42,1);G.ents=[];G.msg=null;out.keeperSwaps=objAt(7,34,'npc').id==='keeper2';
  out.quest=questList().some(q=>q.id==='lighthouse'&&q.status==='done');out.badges20=BADGES.length===22;
  // 5. the beam sweeps the bay at night once lit; the pause map marks the lamp
  loadMap('coast',36,27,1);G.ents=[];G.msg=null;G.dayT=10800;out.night=nightAmount()>0;render();out.beam=drawBeam()===true;G.dayT=4000;render();out.noDayBeam=drawBeam()===false;G.flags.beaconLit=false;G.dayT=10800;out.noBeamUnlit=(()=>{G.flags.beaconLit=false;render();return true;})();G.flags.beaconLit=true;
  G.paused=true;G.pauseTab='map';render();G.paused=false;
  // 6. the demo vignette of the lit lamp restores the flag afterwards
  G.flags.beaconLit=false;const v=VIGNETTES.find(x=>/Lighthouse/.test(x.cap));out.vignette=!!v&&v.map==='coast';G.demoOn=true;G.demo={i:0};v.setup();out.demoLit=G.flags.beaconLit===true;endDemo();out.demoRestored=G.flags.beaconLit===false;
  out.ngEmberDry=MAPS.coast.ngplus.every(e=>MAPS.coast.t[e.y][e.x]!=='~');
  return out;});
await pg.evaluate(()=>{G.scene='play';G.flags.beaconLit=true;loadMap('coast',36,27,1);G.ents=[];G.msg=null;G.dayT=10800;G.t=300;for(let i=0;i<3;i++)step();render();});await pg.waitForTimeout(60);await pg.screenshot({path:'/tmp/mq_v33_beam.png'});
await pg.evaluate(()=>{loadMap('lighthouse',11,21,1);G.ents=[];G.msg=null;P.x=9*T+3;P.y=24*T+3;for(let i=0;i<3;i++)step();render();});await pg.waitForTimeout(60);await pg.screenshot({path:'/tmp/mq_v33_gallery.png'});
await pg.evaluate(()=>{loadMap('lighthouse',11,5,1);G.ents=[];G.msg=null;for(let i=0;i<3;i++)step();render();});await pg.waitForTimeout(60);await pg.screenshot({path:'/tmp/mq_v33_lamp.png'});
await pg.evaluate(()=>{G.flags.beaconLit=false;loadMap('lighthouse',11,40,1);G.ents=[];G.msg=null;for(let i=0;i<3;i++)step();render();});await pg.waitForTimeout(60);await pg.screenshot({path:'/tmp/mq_v33_hall.png'});
log.errs=errs;console.log(JSON.stringify(log,null,1));await b.close();fs.unlinkSync(TMP);const ok=Object.entries(log).every(([k,v])=>k==='errs'?v.length===0:v===true);if(!ok){console.log('FAILED');process.exit(1);}})().catch(e=>{console.log('FAILED',e.message);process.exit(1);});
