const {chromium}=require('playwright');const fs=require('fs');const os=require('os');const path=require('path');const {spawnSync}=require('child_process');const TMP=os.tmpdir()+'/mq-'+process.pid+'.html';
(async()=>{const root=path.join(__dirname,'../..');const log={};
  // 1. map modules: one per region, in order, and the build is current
  const mods=fs.readdirSync(path.join(root,'marshmallow-quest/src')).filter(f=>f.startsWith('04-maps-')).sort();log.mapFiles=mods.length===21&&mods[0]==='04-maps-00-core.js'&&mods.at(-1)==='04-maps-50-castle.js'&&!fs.existsSync(path.join(root,'marshmallow-quest/src/04-maps.js'));
  log.upToDate=spawnSync('node',[path.join(root,'tools/build_mq.mjs'),'--check'],{encoding:'utf8'}).status===0;
  const html='<!doctype html><html><head><meta charset="utf-8"></head><body>'+fs.readFileSync(path.join(root,'marshmallow-quest/index.html'),'utf8')+'</body></html>';fs.writeFileSync(TMP,html);
  const b=await chromium.launch();const pg=await b.newPage({viewport:{width:820,height:760}});const errs=[];pg.on('pageerror',e=>errs.push('PAGE '+e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text());});
  await pg.goto('file://'+TMP);await pg.waitForTimeout(400);
  Object.assign(log,await pg.evaluate(()=>{const out={};const run=n=>{for(let i=0;i<n;i++)step();};const press=k=>{pressed[k]=1;pressedT[k]=performance.now();};const kd=code=>dispatchEvent(new KeyboardEvent('keydown',{code}));const ku=code=>dispatchEvent(new KeyboardEvent('keyup',{code}));
    out.allMaps=['overworld','house0','house1','house2','home','cave','grotto','coast','wreck','peaks','sky','oven','glacier','castle','lighthouse','mines','forest','manor','swamp','tower','yard','dream','loft'].every(k=>MAPS[k]&&MAPS[k].w>0);
    // 2. defaults still work; a custom binding overrides a default and adds a new key
    G.opts.keys={};kd('KeyZ');out.defaultA=keys.a===1;ku('KeyZ');G.opts.keys={KeyZ:'b',KeyQ:'a'};for(const k in keys)keys[k]=0;kd('KeyZ');out.overridden=keys.b===1&&!keys.a;ku('KeyZ');kd('KeyQ');out.newKey=keys.a===1;ku('KeyQ');out.listed=bindingsFor('a').includes('Q')&&!bindingsFor('a').includes('Z')&&bindingsFor('b').includes('Z');
    // 3. the keys page: choose an action, press a key, it binds and the handler swallows that press
    for(const k in pressed)pressed[k]=0;for(const k in released)released[k]=0;for(const k in keys)keys[k]=0;G.opts.keys={};G.scene='title';G.menuPage='opts';const ids=()=>menuItems().map(i=>i.id);out.optsHasKeys=ids().includes('keysmenu');G.menu=ids().indexOf('keysmenu');press('a');step();out.keysPage=menuPage()==='keys'&&ids().includes('bind_c')&&ids().includes('keysreset');
    G.menu=ids().indexOf('bind_c');press('a');step();out.waiting=G.rebind==='c'&&/press a key/.test(menuItems()[G.menu].label);for(const k in keys)keys[k]=0;kd('KeyR');out.bound=G.opts.keys.KeyR==='c'&&!G.rebind&&!keys.c;ku('KeyR');for(const k in pressed)pressed[k]=0;for(const k in released)released[k]=0;
    out.labelShows=/Roll: R/.test(menuItems().find(i=>i.id==='bind_c').label);loadOpts();out.persisted=G.opts.keys&&G.opts.keys.KeyR==='c';
    G.menu=ids().indexOf('keysreset');press('a');step();out.reset=Object.keys(G.opts.keys||{}).length===0;press('b');step();out.bBackToOpts=menuPage()==='opts';press('b');step();out.bBackToMain=menuPage()==='main';
    // 4. a follower that drifts over open sky snaps back to Puff
    G.menu=ids().indexOf('new');press('a');step();if(G.scene==='intro')newGame();G.items.mitten=true;G.flags.sword=true;loadMap('sky',6,26,1);G.msg=null;run(25);G.follower='fluff';G.F={id:'fluff',x:P.x,y:P.y+12,w:10,h:10,toast:0,trail:[],parked:false,frame:0};
    G.F.x=12*16+3;G.F.y=22*16+3;step();const fi=Math.floor((G.F.x+5)/16),fj=Math.floor((G.F.y+5)/16);out.followerSnaps=!FALL.has(MAPS.sky.t[fj]?.[fi])&&Math.abs(G.F.x-P.x)<20;G.follower=null;G.F=null;
    // 5. snow slime now exports and still draws
    out.snowslime=Array.isArray(SNOWSLIME)&&SNOWSLIME.length===2&&SNOWSLIME[0].width===16;return out;}));
  log.snowSheet=fs.existsSync(path.join(root,'marshmallow-quest/art/sprites/SNOWSLIME.txt'));
  await pg.evaluate(()=>{G.scene='title';G.menuPage='keys';G.menu=0;checkSave();render();});await pg.waitForTimeout(60);await pg.screenshot({path:'/tmp/mq_v24_keys.png'});
  log.errs=errs;console.log(JSON.stringify(log,null,1));await b.close();fs.unlinkSync(TMP);const ok=Object.entries(log).every(([k,v])=>k==='errs'?v.length===0:v===true);if(!ok){console.log('FAILED');process.exit(1);}})().catch(e=>{console.log('FAILED',e.message);process.exit(1);});
