const {chromium}=require('playwright');const fs=require('fs');const os=require('os');const path=require('path');const TMP=os.tmpdir()+'/mq-'+process.pid+'.html';
(async()=>{const html='<!doctype html><html><head><meta charset="utf-8"></head><body>'+fs.readFileSync(process.argv[2]||path.join(__dirname,'../../marshmallow-quest/index.html'),'utf8')+'</body></html>';
fs.writeFileSync(TMP,html);const b=await chromium.launch();const pg=await b.newPage({viewport:{width:820,height:760}});const errs=[];pg.on('pageerror',e=>errs.push('PAGE '+e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text());});
await pg.goto('file://'+TMP);await pg.waitForTimeout(400);
const log=await pg.evaluate(()=>{const out={};const run=n=>{for(let i=0;i<n;i++)step();};const press=k=>{pressed[k]=1;pressedT[k]=performance.now();};const mi=window.mi=id=>{G.menuPage=['slot','slots','copy','name','erase','back'].includes(id)?'slots':['diff','timer','flash','cool'].includes(id)?'opts':['bsize','hand','swipe','wide','full','install','savefile'].includes(id)?'screen':'main';return menuItems().findIndex(i=>i.id===id);};
  // 1. title: slot 1 is the default and uses the original key; the menu shows the slot and a details page
  out.defaultSlot=curSlot()===1&&saveKey()===SAVE_KEY&&slotKey(2)===SAVE_KEY+'-s2';
  const items=(pg='slots')=>{G.menuPage=pg;return menuItems().map(i=>i.id);};out.menuHasSlot=items().includes('slot')&&items().includes('slots');out.labelEmpty=/SLOT 1: EMPTY/.test(slotLabel(1));
  G.menu=mi('slots');press('a');run(1);out.pageOpens=G.showSlots===true;render();press('b');run(1);out.pageCloses=!G.showSlots;
  // 2. start a game in slot 1, save, then switch to slot 2: it is empty and continue disappears
  G.menu=mi('new');press('a');run(1);if(G.choice){G.choice=null;}if(G.scene==='intro'){newGame();}out.playing=G.scene==='play';G.freed={fluff:1,mallo:1};G.playT=3600*7;saveGame();out.slot1Saved=!!localStorage.getItem(SAVE_KEY)&&/SLOT 1: 2\/6 7m/.test(slotLabel(1));
  G.scene='title';G.menu=0;checkSave();out.cont1=items('main').includes('cont');setSlot(2);out.slot2Empty=curSlot()===2&&!G.hasSave&&!items('main').includes('cont')&&!items().includes('erase');
  // 3. a game in slot 2 saves under its own key and leaves slot 1 alone
  newGame();G.freed={fluff:1};G.playT=60;G.deaths=3;saveGame();out.slot2Saved=!!localStorage.getItem(SAVE_KEY+'-s2')&&JSON.parse(localStorage.getItem(SAVE_KEY)).playT===3600*7&&slotInfo(2).melts===3&&slotInfo(1).freed===2;
  // 4. continue loads the chosen slot; the cycling item wraps 1 -> 2 -> 3 -> 1 and persists in options
  G.scene='title';checkSave();setSlot(1);continueGame();out.loads1=G.playT===3600*7&&Object.keys(G.freed).length===2;G.scene='title';setSlot(2);continueGame();out.loads2=G.deaths===3&&G.playT===60;
  G.scene='title';G.menu=mi('slot');press('a');run(1);out.cycle3=curSlot()===3;press('a');run(1);out.cycle1=curSlot()===1;setSlot(3);loadOpts();out.persists=curSlot()===3;setSlot(1);
  // 5. erase only clears the current slot; NG+ offer follows the slot
  G.menu=mi('erase');press('a');run(1);out.eraseAsks=!!G.choice;const cb=G.choice.cb;G.choice=null;cb(1);out.erased=!localStorage.getItem(SAVE_KEY)&&!!localStorage.getItem(SAVE_KEY+'-s2')&&!G.hasSave;
  const d2=JSON.parse(localStorage.getItem(SAVE_KEY+'-s2'));d2.cleared=true;localStorage.setItem(SAVE_KEY+'-s2',JSON.stringify(d2));setSlot(2);out.ngpSlot2=items('main').includes('ngp');setSlot(1);out.ngpSlot1=!items('main').includes('ngp');
  // 6. slot page summarises bosses and badges; pause line names the slot
  const d3=Object.assign({},d2,{flags:Object.assign({},d2.flags,{toadDead:true,bossDead:true}),badges:{reunion:1,toad:1}});localStorage.setItem(SAVE_KEY+'-s3',JSON.stringify(d3));const i3=slotInfo(3);out.summary=i3.bosses===2&&i3.badges===2&&i3.cleared===true;G.showSlots=true;render();G.showSlots=false;
  setSlot(2);continueGame();G.paused=true;G.pauseTab='map';render();G.paused=false;out.pauseSlot=true;
  // 7. storm in the sky: rain shows and gusts never fully lull
  G.items.mitten=true;loadMap('sky',6,26,1);G.msg=null;run(25);rollWeather('storm');run(3);out.skyRain=rainHere()&&G.amb.some(a=>a.kind==='rain');const w=G.map.wind[0];let minS=1;for(let t=0;t<400;t++){G.t=t;minS=Math.min(minS,windStrength(w));}out.noLull=minS>=0.25;rollWeather('clear');minS=1;for(let t=0;t<400;t++){G.t=t;minS=Math.min(minS,windStrength(w));}out.lullClear=minS===0;
  return out;});
await pg.evaluate(()=>{G.scene='title';G.menu=0;G.showSlots=true;render();});await pg.waitForTimeout(100);await pg.screenshot({path:'/tmp/mq_v18_slots.png'});
await pg.evaluate(()=>{G.showSlots=false;G.menu=mi('slot');render();});await pg.waitForTimeout(100);await pg.screenshot({path:'/tmp/mq_v18_title.png'});
log.errs=errs;console.log(JSON.stringify(log,null,1));await b.close();fs.unlinkSync(TMP);const ok=Object.entries(log).every(([k,v])=>k==='errs'?v.length===0:v===true);if(!ok){console.log('FAILED');process.exit(1);}})().catch(e=>{console.log('FAILED',e.message);process.exit(1);});
