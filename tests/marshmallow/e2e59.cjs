// e2e59: the Meringue Loft: a crust stair off the Sky Bakery's east cloud leads up; planks and wind between three clouds; the Gull Regent circles out of reach, dives, perches and is open only then; its death grounds the gulls and opens the nest chest with the Regent's Crown; quest, badge, arrival, trigger reset; its dives and thrown crumbs name it; wreck, manor and loft hazards on NG+
const {chromium}=require('playwright');const fs=require('fs');const os=require('os');const path=require('path');const TMP=os.tmpdir()+'/mq-'+process.pid+'.html';
(async()=>{const html='<!doctype html><html><head><meta charset="utf-8"></head><body>'+fs.readFileSync(process.argv[2]||path.join(__dirname,'../../marshmallow-quest/index.html'),'utf8')+'</body></html>';
  fs.writeFileSync(TMP,html);const browser=await chromium.launch();const page=await browser.newPage({viewport:{width:820,height:760}});
  const errs=[];page.on('pageerror',e=>errs.push('PAGE '+e.message));page.on('console',m=>{if(m.type()==='error')errs.push('CONSOLE '+m.text());});
  await page.goto('file://'+TMP);await page.waitForTimeout(400);
  const out=await page.evaluate(async()=>{const out={};const run=n=>{for(let i=0;i<n;i++)step();};const press=k=>{pressed[k]=1;pressedT[k]=performance.now();};const skipCut=()=>{let g=0;while(G.cut&&g++<400){press('start');step();}};const endFade=()=>{for(let k=0;k<120&&(G.fade||G.fadeTo);k++)step();};const skipMsg=()=>{let g=0;while(G.msg&&g++<300){press('a');step();}};
    window.__rnd=Math.random;Math.random=()=>0.5;if(G.demoOn)endDemo();G.scene='play';G.weather='clear';G.opts.attract=false;G.flags.sword=true;G.flags.spear=true;G.msg=null;G.snack=null;if(!G.lastHome)G.lastHome={map:'home',x:5,y:8};
    const m=MAPS.loft;
    out.map=m.w===32&&m.h===20&&m.wind.length===2&&m.objs.some(o=>o.type==='warp'&&o.to==='sky'&&o.x===1&&o.y===12)&&MAPS.sky.objs.some(o=>o.type==='warp'&&o.to==='loft'&&o.x===37&&o.y===12)&&m.objs.some(o=>o.type==='trigger'&&o.id==='regent')&&m.objs.some(o=>o.type==='chest'&&o.item==='capregent'&&o.needs==='regentDead')&&m.enemies.some(e=>e.kind==='regent');
    out.tables=!!ARRIVALS.loft&&m.t[ARRIVALS.loft.ty][ARRIVALS.loft.tx]==='C'&&BADGES.length===34&&BADGES.some(b=>b.id==='loft')&&!!HATS.regent&&CAUSE_NAMES.regent==='Gull Regent'&&m.t[12][1]==='C'&&m.t[11][9]==='E'&&m.t[11][20]==='E';
    // 1. quest states and the walk up the stair
    G.visited={};out.locked=!questList().some(q=>q.id==='loft');
    loadMap('sky',36,12,1);G.trans=null;G.msg=null;skipCut();G.ents=[];out.fresh=questList().some(q=>q.id==='loft'&&q.status==='new');
    P.x=36*T+3;P.y=12*T+3;keys.right=1;let g=0;while(G.mapName!=='loft'&&g++<90)step();keys.right=0;endFade();G.trans=null;out.climbed=G.mapName==='loft'&&G.checkpoint&&G.checkpoint.map==='loft';G.msg=null;skipCut();
    out.active=questList().some(q=>q.id==='loft'&&q.status==='active');
    // 2. the regent: out of reach on the wing, open when perched
    G.ents=G.ents.filter(e=>e.kind!=='gull').concat([mkEnemy({kind:'gull',x:15,y:5})]);P.x=23*T+3;P.y=8*T+3;run(3);out.intro=G.flags.regentMet===true&&!!G.cut;skipCut();skipMsg();run(2);
    const b=G.ents.find(e=>e.regent);out.spawned=!!b&&b.mini===true&&b.fly===true&&b.state==='circle'&&G.flags.bossFight===true;if(!b)return out;
    run(40);out.circles=b.state==='circle'&&b.z>0;const hp0=b.hp;damageEnemy(b,1,false);out.glances=b.hp===hp0&&G.flags.tip_regent===true;
    b.st=500;P.hurt=0;step();out.dives=b.state==='dive'&&b.dives===2;g=0;while(b.state!=='perch'&&g++<300)step();out.perches=b.state==='perch'&&b.z===0;
    damageEnemy(b,1,false);run(6);out.hurtWhenPerched=b.hp===hp0-1;
    out.render=(()=>{try{render();return true;}catch(e){return false;}})();
    b.hp=1;b.state='perch';damageEnemy(b,1,true);run(10);out.dead=G.flags.regentDead===true&&G.flags.bossFight===false&&!!G.msg&&/shriek/.test(G.msg.lines.join(' '))&&G.ents.every(e=>e.kind!=='gull'||e.dead>0);skipMsg();G.hitstop=0; // a message blocks the tick ahead of the hitstop countdown, so the kill's hitstop is still pending here
    out.done=questList().some(q=>q.id==='loft'&&q.status==='done')&&BADGES.find(x=>x.id==='loft').cond()===true;
    // 3. the nest chest
    const ch=m.objs.find(o=>o.id==='nest');P.x=ch.x*T+3;P.y=(ch.y+1)*T+3;P.dir=1;G.msg=null;interact();out.crown=G.flags.hat_regent===true&&hatUnlocked('regent')&&!!G.msg&&/CROWN/.test(G.msg.lines.join(' '));G.msg=null;G.msgQ=[];
    G.hat='regent';out.hatDraw=(()=>{try{render();return true;}catch(e){return false;}})();G.hat=null;
    // 4. no second spawn once grounded; the trigger resets while it is not
    loadMap('loft',2,12,1);G.trans=null;G.msg=null;skipCut();G.ents=[];P.x=23*T+3;P.y=8*T+3;run(3);out.staysGone=!G.ents.some(e=>e.regent)&&!G.cut;
    G.flags.regentDead=false;loadMap('loft',2,12,1);G.trans=null;G.msg=null;out.trigReset=G.flags.trig_regent===false;skipCut();G.ents=[];
    // 5. its dive and its thrown crumbs name it
    const r=mkEnemy({kind:'regent',x:2,y:12});r.state='dive';r.st=1;r.dives=1;r.vx=r.vy=0;r.x=P.x-6;r.y=P.y-2;G.ents.push(r);P.hurt=0;step();out.diveHurts=P.hurt>0&&P.lastHurt.cause==='Gull Regent'&&r.st===2;G.ents=[];
    P.hurt=0;G.shots.push({x:P.x,y:P.y,vx:0,vy:0,life:50,who:'Gull Regent',crumb:true});step();out.crumbHurts=P.hurt>0&&P.lastHurt.cause==='Gull Regent';G.shots=[];
    // 6. NG+ hazards for the two regions that had none, and the loft
    out.hazards=['wreck','manor','loft'].every(n=>NG_HAZARDS[n]&&NG_HAZARDS[n].every(h=>{for(let j=0;j<(h.h||1);j++)for(let i=0;i<(h.w||1);i++){const c=MAPS[n].t[h.y+j]?.[h.x+i];if(c==null||SOLID.has(c)||FALL.has(c))return false;}return true;}));
    // 7. the pause map knows the loft is sky
    G.paused=true;G.pauseTab='map';out.pauseMap=(()=>{try{render();return true;}catch(e){return false;}})();G.paused=false;
    return out;});
  await page.evaluate(()=>{Math.random=window.__rnd;G.msg=null;G.banner=null;G.flags.regentDead=false;G.flags.regentMet=false;loadMap('loft',2,12,1);G.trans=null;let g=0;while(G.cut&&g++<400){pressed.start=1;pressedT.start=performance.now();step();}G.msg=null;for(let i=0;i<20;i++)step();G.banner=null;render();});
  await page.screenshot({path:'/tmp/mq_v52_loft.png'});
  await page.evaluate(()=>{G.ents=[];P.x=23*T+3;P.y=8*T+3;for(let i=0;i<3;i++)step();let g=0;while(G.cut&&g++<400){pressed.start=1;pressedT.start=performance.now();step();}g=0;while(G.msg&&g++<200){pressed.a=1;pressedT.a=performance.now();step();}const b=G.ents.find(e=>e.regent);for(let i=0;i<40;i++)step();if(b){b.st=500;step();g=0;while(b.state!=='perch'&&g++<300)step();for(let i=0;i<6;i++)step();}G.banner=null;render();});
  await page.screenshot({path:'/tmp/mq_v52_regent.png'});
  const fails=Object.entries(out).filter(([k,v])=>v!==true);console.log(JSON.stringify(out,null,1));console.log('errs:',errs);
  if(fails.length||errs.length){console.log('FAILED',fails.map(f=>f[0]));process.exit(1);}console.log('OK');fs.unlinkSync(TMP);await browser.close();})();
