// e2e49: Boss Rush: the pedestal offers it only once every boss is beaten, eight fights back to back on one clock in the trophy room, a best time on the slot card, badge, quest, HUD clock, pause stats; a doused flaring bog light always drops a sprinkle
const {chromium}=require('playwright');const fs=require('fs');const os=require('os');const path=require('path');const TMP=os.tmpdir()+'/mq-'+process.pid+'.html';
(async()=>{const html='<!doctype html><html><head><meta charset="utf-8"></head><body>'+fs.readFileSync(process.argv[2]||path.join(__dirname,'../../marshmallow-quest/index.html'),'utf8')+'</body></html>';
fs.writeFileSync(TMP,html);const b=await chromium.launch();const pg=await b.newPage({viewport:{width:820,height:760}});const errs=[];pg.on('pageerror',e=>errs.push('PAGE '+e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('CONSOLE '+m.text());});
await pg.goto('file://'+TMP);await pg.waitForTimeout(400);
const log=await pg.evaluate(()=>{const out={};const run=n=>{for(let i=0;i<n;i++)step();};const clearKeys=()=>{for(const k in keys)keys[k]=0;for(const k in pressed)pressed[k]=0;};
  Math.random=()=>0.5;G.scene='play';G.weather='clear';G.opts.attract=false;G.flags.sword=true;G.flags.spear=true;G.cleared=true;G.bestRush=null;localStorage.removeItem('marshmallow-quest-best-rush');
  out.tables=RUSH_ORDER.length===9&&BOSS_FLAGS.length===9&&RUSH_ORDER.every(r=>BOSS_FLAGS.length&&typeof r[0]==='string'&&MAPS.castle.t[r[4]][r[3]]==='_')&&BADGES.length===28&&BADGES.some(x=>x.id==='rush');
  // 1. seven of eight: the pedestal offers the old gauntlet only, and says how many are missing
  for(const k of BOSS_FLAGS)G.flags[k]=true;G.flags.bogtoadDead=false;out.notReady=rushReady()===false&&rushCount()===8;
  loadMap('castle',31,6,0);G.trans=null;G.ents=[];G.msg=null;const ped=G.map.objs.find(o=>o.type==='pedestal');P.x=ped.x*T+3;P.y=(ped.y+1)*T+2;P.dir=1;
  out.askLocked=interact()===true&&!!G.choice&&G.choice.opts.length===2&&/8 so far/.test(G.choice.title);G.choice=null;
  out.questNew=questList().some(q=>q.id==='rush'&&q.status==='new'&&/8 of 9/.test(q.line));
  // 2. all eight: a third option; choosing it starts the rush
  G.flags.bogtoadDead=true;out.ready=rushReady()===true&&questList().some(q=>q.id==='rush'&&q.status==='active');
  out.askOpen=interact()===true&&!!G.choice&&G.choice.opts.length===3&&G.choice.opts[1]==='Boss Rush'&&/RUSH open/.test(G.choice.title);
  const c=G.choice;G.choice=null;c.cb(1);out.started=!!G.gauntlet&&G.gauntlet.rush===true&&G.gauntlet.i===0&&G.flags.bossFight===true&&!!G.msg;G.msg=null;G.msgQ=[];
  // 3. eight courses: each boss arrives with its banner, dies without touching the world flags, and the next one follows
  const flagsBefore=JSON.stringify(BOSS_FLAGS.map(k=>G.flags[k]));const seen=[];let toastRelief=false;let guard=0;
  while(G.gauntlet&&guard++<4000){step();
    const e=G.ents.find(x=>(x.boss||x.mini)&&!x.dead);
    if(e&&!seen.includes(e.kind)){seen.push(e.kind);if(!G.banner||G.banner.title!==RUSH_ORDER[seen.length-1][1])out['banner_'+e.kind]=false;
      if(e.kind==='marshal'){e.hp=Math.ceil(e.maxhp/2);run(2);out.slimesInArena=G.ents.filter(x=>x.kind==='snowslime').every(x=>!SOLID.has(G.map.t[Math.floor((x.y+x.h/2)/T)][Math.floor((x.x+x.w/2)/T)]))&&G.ents.filter(x=>x.kind==='snowslime').length===2;}
      if(e.kind==='kraken'){e.sub=true;e.phase=9;P.x=30*T;P.y=11*T;run(2);out.tentsInArena=G.ents.some(x=>x.kind==='tent');P.x=ped.x*T+3;P.y=(ped.y+1)*T+2;}
      P.toast=0.6;e.hp=1;if(e.golem)e.state='stun';if(e.boss3)e.sub=false;damageEnemy(e,1,e.kind==='boss');if(P.toast<0.4)toastRelief=true;
      out['clean_'+e.kind]=!G.msg&&G.flags.bossFight===true;}
  }
  out.order=JSON.stringify(seen)===JSON.stringify(RUSH_ORDER.map(r=>r[0]));out.toastRelief=toastRelief;out.flagsKept=JSON.stringify(BOSS_FLAGS.map(k=>G.flags[k]))===flagsBefore;
  // 4. done: best time, storage, slot card, badge, quest, pause stats
  out.finished=!G.gauntlet&&G.bestRush!=null&&G.bestRush>60&&localStorage.getItem('marshmallow-quest-best-rush')===String(G.bestRush)&&G.flags.bossFight===false&&!!G.msg&&/BOSS RUSH cleared/.test(G.msg.lines[0]);G.msg=null;G.msgQ=[];
  checkBadges();out.badge=!!(G.badges&&G.badges.rush);out.questDone=questList().some(q=>q.id==='rush'&&q.status==='done'&&/Eight in a row/.test(q.line));
  saveGame();const info=slotInfo(curSlot());out.slotRush=!!info&&info.rush===G.bestRush;
  const first=G.bestRush;G.paused=true;G.pauseTab='stats';render();G.paused=false;out.statsDraws=true;
  // a second, slower run does not replace the best
  G.gauntlet={rush:true,i:9,t:first+500,spawnT:0,stage:3};updateGauntlet();out.keepsBest=G.bestRush===first&&/Best: /.test(G.msg.lines.join(' '));G.msg=null;G.msgQ=[];
  // the pedestal now reads the best time
  out.askBest=interact()===true&&!!G.choice&&/Rush best/.test(G.choice.title);G.choice=null;
  // 5. the HUD clock during a rush, and a melt that ends it
  G.gauntlet={rush:true,i:2,t:600,spawnT:0,stage:0};G.flags.bossFight=true;render();out.hudDraws=true;P.melting=1;updateMelt();out.meltEnds=G.gauntlet===null;run(90);G.msg=null;G.msgQ=[];G.trans=null;G.cut=null;
  // 6. the old gauntlet still runs its three waves untouched
  loadMap('castle',31,6,0);G.trans=null;G.ents=[];G.msg=null;startGauntlet();G.msg=null;run(61);const t1=G.ents.find(x=>x.kind==='toad');out.gauntletToad=!!t1&&G.gauntlet.stage===1;t1.hp=1;damageEnemy(t1,1,false);out.gauntletStage2=G.gauntlet.stage===2&&G.flags.toadDead===true;G.gauntlet=null;G.flags.bossFight=false;
  // 7. a doused flaring bog light always leaves a sprinkle; a calm one keeps the usual odds
  loadMap('swamp',8,8,3);G.trans=null;G.ents=[];G.msg=null;Math.random=()=>0.95;const w=mkEnemy({kind:'willo',x:9,y:8});w.state='flare';G.ents=[w];const n0=G.map.objs.filter(o=>o.type==='coin').length;damageEnemy(w,1,true);run(25);out.flareCoin=w.gone===true&&G.map.objs.filter(o=>o.type==='coin').length===n0+1;
  const w2=mkEnemy({kind:'willo',x:9,y:8});G.ents=[w2];damageEnemy(w2,1,true);run(25);out.calmNoCoin=w2.gone===true&&G.map.objs.filter(o=>o.type==='coin').length===n0+1;Math.random=()=>0.5;
  return out;});
await pg.evaluate(()=>{G.scene='play';G.msg=null;G.cut=null;G.trans=null;for(const k of BOSS_FLAGS)G.flags[k]=true;loadMap('castle',31,6,0);G.trans=null;G.ents=[];G.gauntlet={rush:true,i:5,t:5400,spawnT:0,stage:0};G.flags.bossFight=true;const k=mkEnemy({kind:'kraken',x:35,y:8});G.ents.push(k);G.ents.push(mkEnemy({kind:'tent',x:32,y:11}));G.banner={title:'KRAKEN',text:'Something wet rises through the flagstones.',t:120};for(let i=0;i<2;i++)step();render();});await pg.waitForTimeout(60);await pg.screenshot({path:'/tmp/mq_v42_rush.png'});
await pg.evaluate(()=>{G.gauntlet=null;G.flags.bossFight=false;G.ents=[];G.banner=null;const ped=G.map.objs.find(o=>o.type==='pedestal');P.x=ped.x*T+3;P.y=(ped.y+1)*T+2;P.dir=1;interact();render();});await pg.waitForTimeout(60);await pg.screenshot({path:'/tmp/mq_v42_pedestal.png'});
await pg.evaluate(()=>{G.choice=null;saveGame();G.scene='title';G.showSlots=true;render();});await pg.waitForTimeout(60);await pg.screenshot({path:'/tmp/mq_v42_slots.png'});
log.errs=errs;console.log(JSON.stringify(log,null,1));await b.close();fs.unlinkSync(TMP);const ok=Object.entries(log).every(([k,v])=>k==='errs'?v.length===0:v===true);if(!ok){console.log('FAILED');process.exit(1);}})().catch(e=>{console.error(e);process.exit(1);});
