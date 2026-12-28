// e2e54: record board: nine plaques on the trophy room's east wall; a blank one before the boss is beaten; a beaten one asks for a rematch; the rematch runs one boss on the clock, keeps a per-boss best per save, names the boss in the HUD, ends cleanly; quest, badge Second Helpings; weather badge Four Seasons; rush quest says nine
const {chromium}=require('playwright');const fs=require('fs');const os=require('os');const path=require('path');const TMP=os.tmpdir()+'/mq-'+process.pid+'.html';
(async()=>{const html='<!doctype html><html><head><meta charset="utf-8"></head><body>'+fs.readFileSync(process.argv[2]||path.join(__dirname,'../../marshmallow-quest/index.html'),'utf8')+'</body></html>';
  fs.writeFileSync(TMP,html);const browser=await chromium.launch();const page=await browser.newPage({viewport:{width:820,height:760}});
  const errs=[];page.on('pageerror',e=>errs.push('PAGE '+e.message));page.on('console',m=>{if(m.type()==='error')errs.push('CONSOLE '+m.text());});
  await page.goto('file://'+TMP);await page.waitForTimeout(400);
  const out=await page.evaluate(async()=>{const out={};const run=n=>{for(let i=0;i<n;i++)step();};const press=k=>{pressed[k]=1;pressedT[k]=performance.now();};
    window.__rnd=Math.random;Math.random=()=>0.5;if(G.demoOn)endDemo();G.scene='play';G.weather='clear';G.opts.attract=false;G.flags.sword=true;G.flags.spear=true;G.cleared=true;G.msg=null;G.bestBoss={};
    if(!G.lastHome)G.lastHome={map:'overworld',x:24,y:50};
    const m=MAPS.castle;const pl=m.objs.filter(o=>o.type==='plaque');
    out.plaques=pl.length===9&&pl.every((o,i)=>o.i===i&&o.x===37&&o.y===4+i&&m.t[o.y][o.x]==='_')&&m.objs.some(o=>o.type==='sign'&&o.x===35&&o.y===4);
    out.tables=Object.keys(BOSS_FLAG_OF).length===9&&RUSH_ORDER.every(r=>BOSS_FLAGS.includes(BOSS_FLAG_OF[r[0]]))&&BADGES.some(b=>b.id==='rematch')&&BADGES.some(b=>b.id==='seasons')&&BADGES.length===30;
    loadMap('castle',36,6,3);G.trans=null;G.ents=[];G.msg=null;let g0=0;while(G.cut&&g0++<400){press('start');step();}G.msg=null;
    out.walkable=!G.map.solidObj['37,5'];
    // 1. a blank plaque
    for(const k of BOSS_FLAGS)G.flags[k]=false;P.x=36*T+3;P.y=5*T+3;P.dir=3;out.blank=interact()===true&&!!G.msg&&/blank plaque/.test(G.msg.lines.join(' '))&&!G.choice;G.msg=null;
    // 2. a beaten boss asks; Not now does nothing
    G.flags.golemDead=true;out.ask=interact()===true&&!!G.choice&&/COAL GOLEM rematch/.test(G.choice.title)&&/No time yet/.test(G.choice.title)&&G.choice.opts.length===2;
    let c=G.choice;G.choice=null;c.cb(1);out.declined=!G.gauntlet;
    // 3. fight: the golem spawns alone, the HUD names it, killing it ends the rematch with a best time
    interact();c=G.choice;G.choice=null;c.cb(0);out.started=!!G.gauntlet&&G.gauntlet.rush===true&&G.gauntlet.rematch===1&&G.gauntlet.i===1&&G.flags.bossFight===true&&!!G.msg&&/seconds/.test(G.msg.lines.join(' '));G.msg=null;G.msgQ=[];
    let guard=0;while(guard++<200&&!G.ents.some(e=>e.golem))step();const gl=G.ents.find(e=>e.golem);out.spawned=!!gl&&G.ents.filter(e=>e.boss||e.mini).length===1&&!!G.banner&&G.banner.title==='COAL GOLEM';
    out.pedestalBusy=(()=>{const ped=m.objs.find(o=>o.type==='pedestal');const px=P.x,py=P.y;P.x=ped.x*T+3;P.y=(ped.y+1)*T+2;P.dir=1;const r=interact();P.x=px;P.y=py;P.dir=3;G.choice=null;return r!==true||!G.choice;})();
    out.hud=(()=>{try{G.paused=false;render();return true;}catch(e){return false;}})();
    run(100);const t0=G.gauntlet.t;gl.hp=1;gl.state='stun';damageEnemy(gl,1);run(12);
    out.won=!G.gauntlet&&G.flags.bossFight===false&&G.bestBoss.golem===t0+1&&!!G.msg&&/COAL GOLEM rematch won/.test(G.msg.lines.join(' '))&&/new best/.test(G.msg.lines.concat(G.msgQ.map(q=>q.t)).join(' '));G.msg=null;G.msgQ=[];
    out.flagKept=G.flags.golemDead===true&&!G.ents.some(e=>e.golem&&!e.dead);
    // 4. slower second run keeps the best; faster one replaces it
    G.gauntlet={rush:true,rematch:1,i:1,t:t0+500,spawnT:0,stage:3,splits:[]};updateGauntlet();out.keepsBest=G.bestBoss.golem===t0+1&&/Best: /.test(G.msg.lines.concat(G.msgQ.map(q=>q.t)).join(' '));G.msg=null;G.msgQ=[];
    G.gauntlet={rush:true,rematch:1,i:1,t:30,spawnT:0,stage:3,splits:[]};updateGauntlet();out.newBest=G.bestBoss.golem===31;G.msg=null;G.msgQ=[];
    // 5. the plaque now quotes the best; quest active; saved per slot
    interact();out.quotes=!!G.choice&&/Best: 0:00/.test(G.choice.title);G.choice=null;
    out.questActive=questList().some(q=>q.id==='rematch'&&q.status==='active'&&/1 of 9/.test(q.line));
    saveGame();const d=JSON.parse(localStorage.getItem(saveKey()));out.saved=!!d&&d.bestBoss&&d.bestBoss.golem===31;G.bestBoss={};loadSave();out.loaded=G.bestBoss&&G.bestBoss.golem===31;
    // 6. all nine: badge and quest done; the pyre lord rematch does not ring the throne
    for(const k of BOSS_FLAGS)G.flags[k]=true;for(const r of RUSH_ORDER)G.bestBoss[r[0]]=100;for(let k=0;k<40;k++)checkBadges();out.badge=!!(G.badges&&G.badges.rematch)&&rematchCount()===9&&questList().some(q=>q.id==='rematch'&&q.status==='done');
    out.rushNine=questList().some(q=>q.id==='rush'&&/of 9|Nine|menu/.test(q.line));
    loadMap('castle',36,12,3);G.trans=null;G.ents=[];G.msg=null;g0=0;while(G.cut&&g0++<400){press('start');step();}P.x=36*T+3;P.y=12*T+3;P.dir=3;interact();c=G.choice;G.choice=null;out.pyreAsk=!!c&&/PYRE LORD/.test(c.title);c.cb(0);G.msg=null;G.msgQ=[];
    guard=0;while(guard++<200&&!G.ents.some(e=>e.boss))step();const pl2=G.ents.find(e=>e.boss);out.pyre=!!pl2&&G.gauntlet&&G.gauntlet.rematch===8;pl2.hp=Math.ceil(pl2.maxhp/2)-1;run(5);out.noRing=!m.ringOn;
    pl2.hp=1;damageEnemy(pl2,1,true);run(12);out.pyreWon=!G.gauntlet&&G.bestBoss.boss<100&&G.flags.bossDead===true;G.msg=null;G.msgQ=[];
    // 7. a melt during a rematch ends it without a time
    run(80);G.msg=null;G.msgQ=[];interact();c=G.choice;G.choice=null;c.cb(0);G.msg=null;G.msgQ=[];guard=0;while(guard++<200&&!G.ents.some(e=>e.boss))step();const before=G.bestBoss.boss;P.melting=1;updateMelt();run(2);out.meltEnds=!G.gauntlet&&G.bestBoss.boss===before;G.msg=null;G.msgQ=[];
    // 8. Four Seasons: the three weathers seen outdoors
    for(let k=0;k<80&&G.fade;k++)step();G.fade=0;G.fadeTo=null;G.msg=null;G.msgQ=[];G.flags.seen_storm=G.flags.seen_fog=G.flags.seen_hail=false;G.trans=null;loadMap('coast',10,14,3);G.trans=null;G.msg=null;g0=0;while(G.cut&&g0++<400){press('start');step();}
    rollWeather('fog');run(2);rollWeather('storm');run(2);out.seenTwo=G.flags.seen_fog===true&&G.flags.seen_storm===true&&!G.flags.seen_hail&&!BADGES.find(b=>b.id==='seasons').cond();
    loadMap('peaks',42,18,2);G.trans=null;G.msg=null;rollWeather('hail');run(2);out.seasons=BADGES.find(b=>b.id==='seasons').cond()===true;rollWeather('clear');
    return out;});
  await page.evaluate(()=>{Math.random=window.__rnd;G.msg=null;G.msgQ=[];G.banner=null;G.gauntlet=null;G.flags.bossFight=false;loadMap('castle',36,8,3);G.trans=null;G.ents=[];let g0=0;while(G.cut&&g0++<400){pressed.start=1;pressedT.start=performance.now();step();}G.msg=null;G.bestBoss={golem:900,toad:1500};P.x=36*T+3;P.y=8*T+3;P.dir=3;for(let i=0;i<4;i++)step();interact();render();});
  await page.screenshot({path:'/tmp/mq_v47_board.png'});
  await page.evaluate(()=>{const c=G.choice;G.choice=null;c.cb(0);G.msg=null;G.msgQ=[];let g=0;while(g++<200&&!G.ents.some(e=>e.boss||e.mini))step();for(let i=0;i<60;i++)step();G.banner=null;render();});
  await page.screenshot({path:'/tmp/mq_v47_rematch.png'});
  const fails=Object.entries(out).filter(([k,v])=>v!==true);console.log(JSON.stringify(out,null,1));console.log('errs:',errs);
  if(fails.length||errs.length){console.log('FAILED',fails.map(f=>f[0]));process.exit(1);}console.log('OK');fs.unlinkSync(TMP);await browser.close();})();
