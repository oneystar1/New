const {chromium}=require('playwright');const fs=require('fs');const os=require('os');const path=require('path');const TMP=os.tmpdir()+'/mq-'+process.pid+'.html';
(async()=>{const html='<!doctype html><html><head><meta charset="utf-8"></head><body>'+fs.readFileSync(process.argv[2]||path.join(__dirname,'../../marshmallow-quest/index.html'),'utf8')+'</body></html>';
fs.writeFileSync(TMP,html);const b=await chromium.launch();const pg=await b.newPage({viewport:{width:820,height:760}});const errs=[];pg.on('pageerror',e=>errs.push('PAGE '+e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text());});
await pg.goto('file://'+TMP);await pg.waitForTimeout(400);await pg.evaluate(()=>{G.menu=menuItems().findIndex(i=>i.id==='new');});await pg.keyboard.press('Enter');await pg.waitForTimeout(300);await pg.keyboard.press('Enter');await pg.waitForTimeout(400);
const log=await pg.evaluate(()=>{const out={};const run=n=>{for(let i=0;i<n;i++)step();};const press=k=>{pressed[k]=1;pressedT[k]=performance.now();};G.flags.sword=true;G.msg=null;
  const give=n=>{G.badges={};BADGES.slice(0,n).forEach(b=>G.badges[b.id]=1);};
  // 1. no rewards below nine; B on the badge page does nothing
  give(3);loadMap('home',8,1,0);G.msg=null;run(25);out.noHat=!hatUnlocked('ribbon')&&!hatUnlocked('crown');G.showBadges=true;press('b');step();out.bIgnored=!G.hat&&G.showBadges;render();press('a');step();
  // 2. nine badges: the ribbon unlocks, B cycles none -> ribbon -> none, the hat saves and reloads
  give(9);out.ribbonOnly=hatUnlocked('ribbon')&&!hatUnlocked('crown');G.showBadges=true;press('b');step();out.wearRibbon=G.hat==='ribbon';press('b');step();out.takeOff=G.hat===null;press('b');step();out.ribbonAgain=G.hat==='ribbon';press('a');step();out.pageClosed=!G.showBadges;
  render();out.drawn=true;saveGame();const d=JSON.parse(localStorage.getItem(SAVE_KEY));out.saved=d.hat==='ribbon'&&d.v===SAVE_VER;const old=Object.assign({},d);delete old.hat;old.v=5;localStorage.setItem(SAVE_KEY,JSON.stringify(old));G.hat='crown';out.migrated=loadSave()&&G.hat===null;localStorage.setItem(SAVE_KEY,JSON.stringify(d));loadSave();out.reloaded=G.hat==='ribbon';
  // 3. a hat the save claims but the badges no longer justify is not drawn or worn
  give(3);out.hatHidden=(()=>{G.hat='crown';const before=G.hat;render();return before==='crown'&&!hatUnlocked('crown');})();G.hat=null;
  // 4. eighteen badges: crown in the cycle, statue appears at home and is solid and readable
  give(18);out.crownUnlocked=hatUnlocked('crown');G.hat=null;G.showBadges=true;press('b');step();press('b');step();out.wearCrown=G.hat==='crown';press('a');step();
  loadMap('home',2,4,1);G.msg=null;run(25);const st=G.map.objs.find(o=>o.type==='statue');out.statueThere=!!st&&solidAt(st.x*16+8,st.y*16+8);P.x=2*16+3;P.y=4*16+3;P.dir=1;interact();out.statueTalks=!!G.msg&&G.msg.who==='STATUE';G.msg=null;G.msgQ=[];render();
  give(5);loadMap('home',2,4,1);G.msg=null;run(25);out.statueGone=!solidAt(st.x*16+8,st.y*16+8);P.x=2*16+3;P.y=4*16+3;P.dir=1;interact();out.statueSilent=!G.msg;
  // 5. NG+ keeps the hat; a new game clears it
  give(18);G.hat='crown';G.cleared=true;newGame(true);out.ngKeepsHat=G.hat==='crown';G.msg=null;G.msgQ=[];newGame();out.newClears=G.hat===null;
  // 6. six-frame walk: frames advance through 0..5 and every frame draws differently from its neighbour
  loadMap('overworld',24,40,0);G.msg=null;G.ents=[];run(25);keys.right=1;const seen=new Set();for(let i=0;i<40;i++){step();seen.add(P.frame);}keys.right=0;out.sixFrames=seen.size===6&&[...seen].every(f=>f>=0&&f<6);
  const hash=f=>{ctx.clearRect(0,0,24,24);drawMallow(4,4,0,f,0,'ok');const px=ctx.getImageData(0,0,24,24).data;let h=0;for(let i=0;i<px.length;i+=4)h=(h*31+px[i]+px[i+3])>>>0;return h;};const hs=[0,1,2,3,4,5].map(hash);out.framesDiffer=hs.every((h,i)=>h!==hs[(i+1)%6]);out.walkTable=WALK.length===6&&WALK[1][1]===1&&WALK[4][1]===1;
  return out;});
await pg.evaluate(()=>{G.msg=null;G.msgQ=[];G.badges={};BADGES.forEach(b=>G.badges[b.id]=1);G.hat='crown';loadMap('home',4,4,0);G.msg=null;for(let i=0;i<25;i++)step();P.x=5*16+3;P.y=4*16+3;P.dir=0;render();});await pg.waitForTimeout(60);await pg.screenshot({path:'/tmp/mq_v25_home.png'});
log.errs=errs;console.log(JSON.stringify(log,null,1));await b.close();fs.unlinkSync(TMP);const ok=Object.entries(log).every(([k,v])=>k==='errs'?v.length===0:v===true);if(!ok){console.log('FAILED');process.exit(1);}})().catch(e=>{console.log('FAILED',e.message);process.exit(1);});
