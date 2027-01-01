// e2e57: New Game+ hazards: every placement sits on a free tile (icicles under a solid one); none on a first run; flues ignite on a cycle and burn Puff and ground enemies; brambles snare and scratch; gusts push; icicles drop on Puff below, chill, shatter and re-arm; the tip; the NG+ extra-enemy placement no longer needs a solid table; the Twice Baked badge
const {chromium}=require('playwright');const fs=require('fs');const os=require('os');const path=require('path');const TMP=os.tmpdir()+'/mq-'+process.pid+'.html';
(async()=>{const html='<!doctype html><html><head><meta charset="utf-8"></head><body>'+fs.readFileSync(process.argv[2]||path.join(__dirname,'../../marshmallow-quest/index.html'),'utf8')+'</body></html>';
  fs.writeFileSync(TMP,html);const browser=await chromium.launch();const page=await browser.newPage({viewport:{width:820,height:760}});
  const errs=[];page.on('pageerror',e=>errs.push('PAGE '+e.message));page.on('console',m=>{if(m.type()==='error')errs.push('CONSOLE '+m.text());});
  await page.goto('file://'+TMP);await page.waitForTimeout(400);
  const out=await page.evaluate(async()=>{const out={};const run=n=>{for(let i=0;i<n;i++)step();};const press=k=>{pressed[k]=1;pressedT[k]=performance.now();};const skipCut=()=>{let g=0;while(G.cut&&g++<400){press('start');step();}};
    window.__rnd=Math.random;Math.random=()=>0.5;if(G.demoOn)endDemo();G.scene='play';G.weather='clear';G.opts.attract=false;G.flags.sword=true;G.flags.spear=true;G.msg=null;G.snack=null;if(!G.lastHome)G.lastHome={map:'home',x:5,y:8};
    const go=(n,x,y)=>{loadMap(n,x,y,1);G.trans=null;G.msg=null;skipCut();G.banner=null;P.hurt=0;P.toast=0;P.cold=0;P.snared=0;P.kb.x=P.kb.y=0;P.x=x*T+3;P.y=y*T+3;};
    // 1. placement
    const bad=[];let count=0;for(const n in NG_HAZARDS){const m=MAPS[n];for(const h of NG_HAZARDS[n]){count++;for(let j=0;j<(h.h||1);j++)for(let i=0;i<(h.w||1);i++){const ch=m.t[h.y+j]?.[h.x+i];if(h.k==='icicle'){if(!SOLID.has(m.t[h.y-1][h.x])||SOLID.has(ch))bad.push(n);}else if(ch==null||SOLID.has(ch)||FALL.has(ch))bad.push(n);}}}
    out.placed=bad.length===0&&count>=20&&Object.keys(NG_HAZARDS).length>=15&&['cave','forest','coast','glacier','peaks','castle','sky','tower'].every(k=>NG_HAZARDS[k]);
    // 2. none on a first run; present on NG+ even on a first visit with no solid table yet
    G.ngplus=false;go('cave',6,12);out.firstRun=G.hazards.length===0;
    G.ngplus=true;delete MAPS.cave.solidObj;go('cave',6,12);out.ngRun=G.hazards.length===2&&G.ents.length>MAPS.cave.enemies.length;
    // 3. flue cycle, Puff and an ember on it
    const f=G.hazards[0];const t0=f.t;run(10);out.ticks=f.t===t0+10;f.t=160;run(5);out.flueOff=f.on===false;run(6);out.flueOn=f.on===true&&f.t===171;f.t=239;step();out.flueCycles=f.on===false;
    P.x=f.x*T+3;P.y=f.y*T+3;P.hurt=0;P.toast=0;f.t=169;step();out.flueBurns=P.hurt>0&&P.lastHurt.cause==='fire flue'&&P.toast>0;
    const g2=G.hazards[1];const em=mkEnemy({kind:'ember',x:g2.x,y:g2.y});G.ents.push(em);const hp0=em.hp;P.x=3*T+3;P.y=12*T+3;g2.t=169;step();out.flueHitsEnemy=em.hp<hp0||em.dead>0;
    out.tip=G.flags.tip_nghaz===true;
    // 4. bramble
    const b=NG_HAZARDS.forest[0];go('forest',b.x,b.y);run(8);P.hurt=0;P.kb.x=P.kb.y=0;P.x=b.x*T+3;P.y=b.y*T+3;run(2);out.snared=P.snared>0; // a few frames of hitstop can be pending from the flue hitconst h=G.hazards[0];h.t=44;P.hurt=0;step();out.scratched=P.hurt>0&&P.lastHurt.cause==='bramble';
    P.x=(b.x+4)*T+3;P.snared=0;run(10);out.freed=P.snared===0;
    // 5. gust
    const gu=NG_HAZARDS.coast[0];go('coast',gu.x,gu.y);const x0=P.x;run(30);out.pushed=P.x>x0+10;const x1=P.x;run(200);out.pushEnds=P.x<x1+((gu.w)*T)+4;
    // 6. icicle
    const ic=NG_HAZARDS.glacier[0];go('glacier',ic.x,ic.y+3);const iz=G.hazards[0];step();out.hang=iz.state==='hang'||iz.state==='fall';P.hurt=0;step();out.falls=iz.state==='fall';
    let g=0;while(iz.state==='fall'&&g++<60)step();out.lands=iz.state==='shard'&&P.cold>0&&P.lastHurt.cause==='icicle';
    run(71);out.rearms=iz.state==='hang'&&iz.rearm>0;P.hurt=0;run(5);out.waits=iz.state==='hang';
    P.x=(ic.x+4)*T+3;iz.rearm=0;run(5);out.notUnder=iz.state==='hang';
    // 7. render on each map with hazards
    out.render=['cave','forest','coast','glacier','peaks','sky','tower','castle'].every(n=>{go(n,MAPS[n].spawn?MAPS[n].spawn.x:5,MAPS[n].spawn?MAPS[n].spawn.y:5);try{render();return G.hazards.length>0;}catch(e){return false;}});
    // 8. badge
    out.badge=BADGES.length===33&&BADGES.some(x=>x.id==='twice'&&!x.cond());G.flags.ngClear=true;out.badgeOn=BADGES.find(x=>x.id==='twice').cond()===true;G.flags.ngClear=false;
    return out;});
  await page.evaluate(()=>{Math.random=window.__rnd;G.msg=null;G.banner=null;loadMap('glacier',5,10,1);G.trans=null;let g=0;while(G.cut&&g++<400){pressed.start=1;pressedT.start=performance.now();step();}P.x=5*T+3;P.y=10*T+3;P.hurt=0;for(let i=0;i<4;i++)step();G.banner=null;render();});
  await page.screenshot({path:'/tmp/mq_v50_icicle.png'});
  await page.evaluate(()=>{G.msg=null;loadMap('cave',8,11,1);G.trans=null;let g=0;while(G.cut&&g++<400){pressed.start=1;pressedT.start=performance.now();step();}for(const h of G.hazards)h.t=165;for(let i=0;i<10;i++)step();G.banner=null;render();});
  await page.screenshot({path:'/tmp/mq_v50_flue.png'});
  const fails=Object.entries(out).filter(([k,v])=>v!==true);console.log(JSON.stringify(out,null,1));console.log('errs:',errs);
  if(fails.length||errs.length){console.log('FAILED',fails.map(f=>f[0]));process.exit(1);}console.log('OK');fs.unlinkSync(TMP);await browser.close();})();
