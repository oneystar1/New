// e2e56: the Dream Oven: the bed offers a dream at twenty badges with the keep cool; three camera rooms joined by one-tile gaps; the Dream Lord spawns from the trigger with a halo, dies into Dream Glaze and a wake-up at home; a melt in the dream wakes Puff too; quest and badge; snack saved; the glaze drains toast
const {chromium}=require('playwright');const fs=require('fs');const os=require('os');const path=require('path');const TMP=os.tmpdir()+'/mq-'+process.pid+'.html';
(async()=>{const html='<!doctype html><html><head><meta charset="utf-8"></head><body>'+fs.readFileSync(process.argv[2]||path.join(__dirname,'../../marshmallow-quest/index.html'),'utf8')+'</body></html>';
  fs.writeFileSync(TMP,html);const browser=await chromium.launch();const page=await browser.newPage({viewport:{width:820,height:760}});
  const errs=[];page.on('pageerror',e=>errs.push('PAGE '+e.message));page.on('console',m=>{if(m.type()==='error')errs.push('CONSOLE '+m.text());});
  await page.goto('file://'+TMP);await page.waitForTimeout(400);
  const out=await page.evaluate(async()=>{const out={};const run=n=>{for(let i=0;i<n;i++)step();};const press=k=>{pressed[k]=1;pressedT[k]=performance.now();};const skipCut=()=>{let g=0;while(G.cut&&g++<400){press('start');step();}};const endFade=()=>{for(let k=0;k<120&&(G.fade||G.fadeTo);k++)step();};
    window.__rnd=Math.random;Math.random=()=>0.5;if(G.demoOn)endDemo();G.scene='play';G.weather='clear';G.opts.attract=false;G.flags.sword=true;G.flags.spear=true;G.msg=null;G.snack=null;
    if(!G.lastHome)G.lastHome={map:'home',x:5,y:8};
    const m=MAPS.dream;
    out.map=m.w===20&&m.h===60&&m.rooms.length===3&&m.dream===true&&m.objs.some(o=>o.type==='warp'&&o.to==='home'&&o.x===10&&o.y===59)&&m.objs.some(o=>o.type==='trigger'&&o.id==='dream')&&m.enemies.some(e=>e.kind==='boss')&&m.spawn.x===10&&m.spawn.y===57;
    out.gaps=['x','_'].includes(m.t[39][10])&&m.t[40][10]==='x'&&m.t[19][10]==='_'&&m.t[20][10]==='x'&&m.t[19][2]==='O';
    out.tables=!!TOPPINGS.dream&&TOPPINGS.dream.slot==='glaze'&&BADGES.some(b=>b.id==='dream')&&BADGES.length===31&&!!ARRIVALS.dream&&m.t[ARRIVALS.dream.ty][ARRIVALS.dream.tx]==='x';
    // 1. the bed: two options short of ready, three when ready
    G.badges={};G.flags.bossDead=false;out.locked=!questList().some(q=>q.id==='dream')&&!dreamReady();
    const bed=MAPS.home.objs.find(o=>o.type==='bed');loadMap('home',bed.x,bed.y+1,1);G.trans=null;G.msg=null;skipCut();P.x=bed.x*T+3;P.y=(bed.y+1)*T+3;P.dir=1;
    interact();out.twoOpts=!!G.choice&&G.choice.opts.length===2;G.choice=null;
    BADGES.slice(0,20).forEach(b=>G.badges[b.id]=1);G.flags.bossDead=true;out.ready=dreamReady()&&questList().some(q=>q.id==='dream'&&q.status==='new');
    interact();out.threeOpts=!!G.choice&&G.choice.opts.length===3&&G.choice.opts[1]==='Dream'&&/dream/.test(G.choice.title);
    let c=G.choice;G.choice=null;c.cb(2);out.notNow=G.mapName==='home';
    interact();c=G.choice;G.choice=null;const dn=dayN();c.cb(1);endFade();G.trans=null;out.dreaming=G.mapName==='dream'&&dayN()===dn+1&&G.dayT===2600&&!!G.msg&&/dreams/.test(G.msg.lines.join(' '))&&P.toast===0;G.msg=null;G.msgQ=[];skipCut();
    out.visited=G.visited.dream===true&&questList().some(q=>q.id==='dream'&&q.status==='active');
    // 2. rooms: the camera room follows Puff through the gaps
    const room=()=>{const r=roomAt(G.map);return r?m.rooms.indexOf(r):-1;};P.x=10*T+3;P.y=50*T+3;const r1=room();P.y=30*T+3;const r2=room();P.y=10*T+3;const r3=room();out.rooms=r1===2&&r2===1&&r3===0;
    out.walkGap=tileFree(10,39)&&tileFree(10,40)&&tileFree(10,19)&&tileFree(10,20)&&!tileFree(9,40)&&!tileFree(11,20);
    // 3. the Dream Lord
    out.noBoss=!G.ents.some(e=>e.boss);P.x=10*T+3;P.y=12*T+3;run(3);out.intro=!!G.flags.dreamMet&&!!G.cut;skipCut();let g=0;while(G.msg&&g++<200){press('a');step();}run(2);
    const b=G.ents.find(e=>e.boss);if(!b)return out;out.spawned=!!b&&b.dream===true&&G.flags.bossFight===true&&b.maxhp>=9;
    out.halo=(()=>{try{render();return true;}catch(e){return false;}})();
    run(30);b.hp=Math.ceil(b.maxhp/2)-1;run(5);out.noRing=!MAPS.castle.ringOn;
    b.hp=1;damageEnemy(b,1,true);run(12);out.dead=G.flags.dreamDead===true&&G.flags.bossFight===false&&!!G.msg&&/candle/.test(G.msg.lines.join(' '));
    g=0;while(G.msg&&g++<300){press('a');step();}out.glaze=tops().owned.dream===true;endFade();G.trans=null;g=0;while(G.msg&&g++<300){press('a');step();}
    out.woke=G.mapName==='home'&&G.dayT>=2600;
    out.badge=BADGES.find(x=>x.id==='dream').cond()===true&&questList().some(q=>q.id==='dream'&&q.status==='done');
    // 4. no second spawn once he is out; the trigger resets while he is not
    loadMap('dream',10,57,1);G.trans=null;G.msg=null;skipCut();G.ents=[];P.x=10*T+3;P.y=12*T+3;run(3);out.staysOut=!G.ents.some(e=>e.boss)&&!G.cut;
    G.flags.dreamDead=false;loadMap('dream',10,57,1);G.trans=null;G.msg=null;out.trigReset=G.flags.trig_dream===false;skipCut();
    // 5. a melt in the dream wakes Puff at home
    recordMelt();P.melting=1;updateMelt();endFade();G.trans=null;out.meltWakes=G.mapName==='home'&&!!G.msg&&/Dream Oven/.test(G.msg.lines.join(' '));G.msg=null;G.msgQ=[];
    // 6. Dream Glaze drains toast slowly
    loadMap('overworld',20,42,1);G.trans=null;G.ents=[];G.msg=null;skipCut();G.dayT=5000;P.lastHurt=null;G.fireNear=false;tops().owned.dream=true;tops().eq.glaze='dream';G.snack=null;P.toast=0.5;run(200);const t1=P.toast;tops().eq.glaze=null;P.toast=0.5;run(200);out.drain=t1<P.toast-0.05&&t1>0.2;
    // 7. a snack survives a save
    G.snack={id:'pepper',t:500};saveGame();const d=JSON.parse(localStorage.getItem(saveKey()));out.snackSaved=!!d&&d.snack&&d.snack.id==='pepper';G.snack=null;loadSave();out.snackLoaded=!!G.snack&&G.snack.id==='pepper'&&G.snack.t===500;G.snack=null;
    return out;});
  await page.evaluate(()=>{Math.random=window.__rnd;G.msg=null;G.msgQ=[];G.banner=null;G.flags.dreamDead=false;G.flags.dreamMet=false;loadMap('dream',10,57,1);G.trans=null;let g=0;while(G.cut&&g++<400){pressed.start=1;pressedT.start=performance.now();step();}G.msg=null;for(let i=0;i<30;i++)step();G.banner=null;render();});
  await page.screenshot({path:'/tmp/mq_v49_dream.png'});
  await page.evaluate(()=>{G.ents=[];P.x=10*T+3;P.y=12*T+3;for(let i=0;i<3;i++)step();let g=0;while(G.cut&&g++<400){pressed.start=1;pressedT.start=performance.now();step();}g=0;while(G.msg&&g++<200){pressed.a=1;pressedT.a=performance.now();step();}for(let i=0;i<90;i++)step();G.banner=null;render();});
  await page.screenshot({path:'/tmp/mq_v49_lord.png'});
  const fails=Object.entries(out).filter(([k,v])=>v!==true);console.log(JSON.stringify(out,null,1));console.log('errs:',errs);
  if(fails.length||errs.length){console.log('FAILED',fails.map(f=>f[0]));process.exit(1);}console.log('OK');fs.unlinkSync(TMP);await browser.close();})();
