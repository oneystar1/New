const {chromium}=require('playwright');const fs=require('fs');const os=require('os');const path=require('path');const TMP=os.tmpdir()+'/mq-'+process.pid+'.html';
(async()=>{const html='<!doctype html><html><head><meta charset="utf-8"></head><body>'+fs.readFileSync(process.argv[2]||path.join(__dirname,'../../marshmallow-quest/index.html'),'utf8')+'</body></html>';
fs.writeFileSync(TMP,html);const b=await chromium.launch();const pg=await b.newPage({viewport:{width:820,height:760}});const errs=[];pg.on('pageerror',e=>errs.push('PAGE '+e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text());});
await pg.goto('file://'+TMP);await pg.waitForTimeout(400);
const log=await pg.evaluate(()=>{const out={};const run=n=>{for(let i=0;i<n;i++)step();};const clearKeys=()=>{for(const k in keys)keys[k]=0;for(const k in pressed)pressed[k]=0;};
  Math.random=()=>0.5;G.scene='play';G.weather='clear';G.opts.attract=false;G.flags.sword=true;
  const tile=()=>({i:Math.floor((P.x+5)/T),j:Math.floor((P.y+5)/T)});const ride=()=>{let n=0;while(P.ride&&n++<400)step();while(P.hop&&n++<400)step();return n<400;};
  // 1. the mine mouth on the Peaks and the way back
  const pk=MAPS.peaks;out.mouth=pk.t[32][8]==='x'&&pk.t[31][8]==='r'&&pk.objs.some(o=>o.type==='warp'&&o.to==='mines'&&o.x===8&&o.y===32)&&pk.objs.some(o=>o.type==='sign'&&o.x===10&&o.y===33);
  const m=MAPS.mines;out.mapOk=m.w===40&&m.h===30&&m.rail instanceof Set&&m.rail.has('12,24')&&m.rail.has('30,12')&&!m.rail.has('12,23')&&m.objs.some(o=>o.type==='warp'&&o.to==='peaks');
  out.arrival=!!ARRIVALS.mines&&m.t[ARRIVALS.mines.ty][ARRIVALS.mines.tx]==='x';out.badges20=BADGES.length===27&&!!HATS.helmet;
  // 2. ride the first cart over the lava river without a scorch, step off on the far platform
  loadMap('mines',8,24,3);G.ents=[];G.msg=null;clearKeys();const cart=m.objs.find(o=>o.type==='cart'&&o.ox===9);out.cartSolid=!tileFree(9,24);P.toast=0;P.dir=3;
  out.boards=interact()===true&&!!P.ride&&P.ride.di===1;out.rideEnds=ride();const t1=tile();out.farSide=t1.i>=15&&t1.i<=24&&!P.ride&&!m.rail.has(t1.i+','+t1.j)&&tileFree(t1.i,t1.j);out.cartMoved=cart.x===16&&cart.y===24&&cart.px==null;out.noScorch=P.toast<0.02;out.rides=(G.stats.rides||0)===1;
  G.msg=null;P.x=17*T+3;P.y=24*T+3;P.dir=2;out.boardsBack=interact()===true&&!!P.ride&&P.ride.di===-1;out.backEnds=ride();const t2=tile();out.homeSide=t2.i<=10&&cart.x===9;
  // 3. the fork: lever off sends the cart east to the north landing; the lever there throws it south to the locker
  loadMap('mines',17,8,3);G.ents=[];G.msg=null;const c2=m.objs.find(o=>o.type==='cart'&&o.ox===18);out.leverOff=!G.flags.lever_fork;P.dir=3;out.boards2=interact()===true&&!!P.ride;out.ride2=ride();out.northLanding=c2.x===36&&c2.y===8&&tile().i>=34&&tile().j<=9;
  P.x=36*T+3;P.y=7*T+3;P.dir=1;G.msg=null;out.lever=interact()===true&&G.flags.lever_fork===true&&!!G.msg&&/SOUTH/.test(G.msg.lines.join(' '));G.msg=null;
  P.x=37*T+3;P.y=8*T+3;P.dir=2;out.boards3=interact()===true&&!!P.ride&&P.ride.di===-1;out.ride3=ride();const t3=tile();out.locker=c2.x===30&&c2.y===16&&t3.j>=13&&t3.j<=18&&t3.i>=28&&t3.i<=35;
  out.deadEnd=(()=>{P.x=31*T+3;P.y=16*T+3;P.dir=2;G.msg=null;const r=interact();return r===true&&!!P.ride;})();out.ride4=ride();out.backNorth=c2.x===36||c2.x===18; // northbound through the fork with the lever on still finds a way
  // 4. the foreman's locker: helmet hat, longer meter, Rail Rider badge
  loadMap('mines',33,16,1);G.ents=[];G.msg=null;const cap0=P.cap;P.dir=1;out.chest=interact()===true&&G.opened.helmet===true&&G.flags.hat_helmet===true&&Math.abs(P.cap-cap0-0.3)<1e-9;checkBadges();out.badge=!!(G.badges&&G.badges.railrider);out.hatOk=hatUnlocked('helmet');
  G.hat='helmet';render();out.hatDraws=true;G.hat=null;G.msg=null;G.msgQ=[];G.banner=null;
  // 5. loading the map puts the carts back and clears the ride
  loadMap('mines',6,26,1);out.reset=cart.x===9&&cart.y===24&&c2.x===18&&c2.y===8&&!P.ride;out.quest=questList().some(q=>q.id==='mines'&&q.status==='done');
  // 6. the night pearl on Lighthouse Island shows only on lit nights; jellies flee the lamp
  loadMap('coast',40,25,1);G.ents=[];G.msg=null;const ch=MAPS.coast.objs.find(o=>o.id==='nightpearl');G.flags.beaconLit=true;G.dayT=4000;P.dir=1;interact();G.msg=null;out.hiddenByDay=chestHidden(ch)&&tileFree(40,24)&&!G.opened.nightpearl; // by day the chest is neither solid nor openable
  G.dayT=10800;refreshSolids();out.shownAtNight=!chestHidden(ch)&&!tileFree(40,24);const coins=G.coins;P.dir=1;out.pearl=interact()===true&&G.opened.nightpearl===true&&G.coins===coins+25;G.msg=null;
  const j=mkEnemy({kind:'jelly',x:38,y:22});G.ents=[j];const lx=37*T+16,ly=24*T-40;const d0=Math.hypot(j.x-lx,j.y-ly);run(60);out.jellyFlees=Math.hypot(j.x-lx,j.y-ly)>d0+20;
  G.flags.beaconLit=false;const j2=mkEnemy({kind:'jelly',x:38,y:22});G.ents=[j2];const dp=()=>Math.hypot(j2.x-P.x,j2.y-P.y);const d1=dp();run(60);out.jellyChasesUnlit=dp()<d1-10; // with the lamp dark it drifts at Puff instead
  return out;});
await pg.evaluate(()=>{G.scene='play';loadMap('mines',17,8,3);G.ents=[];G.msg=null;P.dir=3;interact();for(let i=0;i<58;i++)step();render();});await pg.waitForTimeout(60);await pg.screenshot({path:'/tmp/mq_v34_ride.png'});
await pg.evaluate(()=>{loadMap('mines',8,24,3);G.ents=[];G.msg=null;for(let i=0;i<3;i++)step();render();});await pg.waitForTimeout(60);await pg.screenshot({path:'/tmp/mq_v34_hall.png'});
await pg.evaluate(()=>{G.flags.lever_fork=true;loadMap('mines',36,7,1);G.ents=[];G.msg=null;G.items.lamp=true;for(let i=0;i<3;i++)step();render();});await pg.waitForTimeout(60);await pg.screenshot({path:'/tmp/mq_v34_landing.png'});
await pg.evaluate(()=>{G.hat='helmet';G.flags.hat_helmet=true;loadMap('peaks',8,33,1);G.ents=[];G.msg=null;for(let i=0;i<3;i++)step();render();});await pg.waitForTimeout(60);await pg.screenshot({path:'/tmp/mq_v34_mouth.png'});
log.errs=errs;console.log(JSON.stringify(log,null,1));await b.close();fs.unlinkSync(TMP);const ok=Object.entries(log).every(([k,v])=>k==='errs'?v.length===0:v===true);if(!ok){console.log('FAILED');process.exit(1);}})().catch(e=>{console.log('FAILED',e.message);process.exit(1);});
