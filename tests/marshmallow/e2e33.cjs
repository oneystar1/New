const {chromium}=require('playwright');const fs=require('fs');const os=require('os');const path=require('path');const TMP=os.tmpdir()+'/mq-'+process.pid+'.html';
(async()=>{const html='<!doctype html><html><head><meta charset="utf-8"></head><body>'+fs.readFileSync(process.argv[2]||path.join(__dirname,'../../marshmallow-quest/index.html'),'utf8')+'</body></html>';
fs.writeFileSync(TMP,html);const b=await chromium.launch();const pg=await b.newPage({viewport:{width:820,height:760}});const errs=[];pg.on('pageerror',e=>errs.push('PAGE '+e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text());});
await pg.goto('file://'+TMP);await pg.waitForTimeout(400);await pg.evaluate(()=>{G.menu=menuItems().findIndex(i=>i.id==='new');});await pg.keyboard.press('Enter');await pg.waitForTimeout(300);await pg.keyboard.press('Enter');await pg.waitForTimeout(400);
const log=await pg.evaluate(()=>{const out={};const run=n=>{for(let i=0;i<n;i++)step();};const press=k=>{pressed[k]=1;pressedT[k]=performance.now();};const adv=()=>{G.msgChar=1e9;press('a');step();};const drain=()=>{for(let i=0;i<12&&(G.msg||G.choice);i++){if(G.choice){G.choice=null;}else adv();}};
  const npc=()=>G.map.objs.find(o=>o.type==='npc');const chat=(house)=>{loadMap(house,5,7,1);G.msg=null;run(25);const n=npc();P.x=n.x*16+3;P.y=(n.y+1)*16+3;P.dir=1;interact();};const said=()=>(G.msg?G.msg.lines.join(' '):'')+' '+G.msgQ.map(q=>q.t).join(' ');
  // 1. the Elder's errand only offers itself once Puff has the sword and Fluff
  G.flags.sword=true;G.freed={};chat('house0');out.elderWaits=!G.q.specs;drain();G.freed={fluff:1};chat('house0');out.elderStarts=G.q.specs===1&&/SPECTACLES/.test(said());drain();
  out.logActive=questList().some(q=>q.id==='specs'&&q.status==='active');
  // 2. the specs hide in a woods bush; they cannot be picked up before the errand, and can after
  loadMap('overworld',4,18,1);G.msg=null;run(25);const bush=G.map.objs.find(o=>o.type==='bush'&&o.hides==='specs');out.bushThere=!!bush;
  P.x=bush.x*16+3;P.y=(bush.y+1)*16+3;P.dir=1;P.atkType='sword';P.atk=14;hitThings();const item=G.map.objs.find(o=>o.type==='qitem'&&o.q==='specs');out.specsAppear=!!item&&item.x===bush.x;render();
  G.q.specs=0;P.x=item.x*16+3;P.y=item.y*16+3;run(20);out.noEarlyPickup=!G.taken[takenKey(item)]&&!G.msg;G.q.specs=1;run(4);out.pickedUp=G.q.specs===2&&!!G.msg&&/SPECTACLES/.test(said());drain();
  out.logReturn=questList().find(q=>q.id==='specs').line.includes('back to the Elder');
  // 3. returning hands over the Nightcap; it unlocks, cycles, draws, saves, and the log closes
  chat('house0');out.elderDone=G.q.specs===3&&/NIGHTCAP/.test(said());adv();for(let i=0;i<4&&G.msg&&!/got the NIGHTCAP/.test(said());i++)adv();out.rewardMsg=/got the NIGHTCAP/.test(said());drain();
  out.hatUnlocked=hatUnlocked('nightcap')&&!!G.flags.hat_nightcap;G.hat=null;G.badges={};cycleHat();out.cycles=G.hat==='nightcap';render();saveGame();out.saved=JSON.parse(localStorage.getItem(SAVE_KEY)).flags.hat_nightcap===true;
  out.logDone=questList().some(q=>q.id==='specs'&&q.status==='done');chat('house0');out.thanks=/nightcap suits/.test(said());drain();
  // 4. the Baker's pantry raid counts douses from the moment it starts
  G.flags.spear=true;G.stats.kills=40;chat('house1');out.bakerStarts=G.q.pantry===1&&G.q.pantryStart===40;drain();G.stats.kills=45;chat('house1');out.bakerHint=/Doused 5 of 12/.test(said())&&G.q.pantry===1;drain();
  out.logCount=questList().find(q=>q.id==='pantry').line.includes('5 of 12');G.stats.kills=52;chat('house1');out.bakerDone=G.q.pantry===3&&/CHEF HAT/.test(said());drain();out.chefHat=hatUnlocked('chefhat');
  // 5. Granny's yarn sits on a free Peaks tile and comes back for the Bonnet
  G.visited.peaks=true;chat('house2');out.grannyStarts=G.q.knit===1&&/YARN/.test(said());drain();
  loadMap('peaks',17,32,1);G.msg=null;run(25);const yarn=MAPS.peaks.objs.find(o=>o.type==='qitem'&&o.q==='knit');out.yarnTile=!!yarn&&tileFree(yarn.x,yarn.y);P.x=yarn.x*16+3;P.y=yarn.y*16+3;run(2);out.yarnTaken=G.q.knit===2;drain();
  chat('house2');out.grannyDone=G.q.knit===3&&/BONNET/.test(said());drain();out.bonnet=hatUnlocked('bonnet');G.hat='bonnet';render();G.hat='chefhat';render();
  // 6. the ending parade and the gear tab carry the hat
  G.hat='nightcap';G.scene='ending';G.endT=100;render();G.scene='play';out.paradeOk=true;G.paused=true;G.pauseTab='gear';out.gearHat=gearRows()[0].label==='Hat: Nightcap';G.paused=false;
  // 7. all three errands show in the log with a hat each and never twice
  const ids=questList().map(q=>q.id);out.allListed=['specs','pantry','knit'].every(k=>ids.filter(x=>x===k).length===1);
  return out;});
await pg.evaluate(()=>{G.msg=null;G.msgQ=[];G.hat='chefhat';loadMap('overworld',24,50,1);G.msg=null;for(let i=0;i<25;i++)step();P.dir=0;render();});await pg.waitForTimeout(60);await pg.screenshot({path:'/tmp/mq_v26_hat.png'});
log.errs=errs;console.log(JSON.stringify(log,null,1));await b.close();fs.unlinkSync(TMP);const ok=Object.entries(log).every(([k,v])=>k==='errs'?v.length===0:v===true);if(!ok){console.log('FAILED');process.exit(1);}})().catch(e=>{console.log('FAILED',e.message);process.exit(1);});
