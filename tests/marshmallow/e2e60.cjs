// e2e60: postcards: villagers ask once for a print of a place after Puff has taken a picture, ask outright when the scrapbook holds one, take it for sprinkles, and do not ask again; the print stays in the book with a SENT stamp and a caption; quest, badge, save and load; the manor names itself in prints and melt reports; the first print tips
const {chromium}=require('playwright');const fs=require('fs');const os=require('os');const path=require('path');const TMP=os.tmpdir()+'/mq-'+process.pid+'.html';
(async()=>{const html='<!doctype html><html><head><meta charset="utf-8"></head><body>'+fs.readFileSync(process.argv[2]||path.join(__dirname,'../../marshmallow-quest/index.html'),'utf8')+'</body></html>';
  fs.writeFileSync(TMP,html);const browser=await chromium.launch();const page=await browser.newPage({viewport:{width:820,height:760}});
  const errs=[];page.on('pageerror',e=>errs.push('PAGE '+e.message));page.on('console',m=>{if(m.type()==='error')errs.push('CONSOLE '+m.text());});
  await page.goto('file://'+TMP);await page.waitForTimeout(400);
  const out=await page.evaluate(async()=>{const out={};const run=n=>{for(let i=0;i<n;i++)step();};const press=k=>{pressed[k]=1;pressedT[k]=performance.now();};const skipCut=()=>{let g=0;while(G.cut&&g++<400){press('start');step();}};const skipMsg=()=>{let g=0;while(G.msg&&g++<300){press('a');step();}};const msgText=()=>(G.msg?G.msg.lines.join(' '):'')+' '+G.msgQ.map(q=>q.t).join(' ');
    window.__rnd=Math.random;Math.random=()=>0.5;if(G.demoOn)endDemo();G.scene='play';G.weather='clear';G.opts.attract=false;G.flags.sword=true;G.flags.spear=true;G.msg=null;G.snack=null;if(!G.lastHome)G.lastHome={map:'home',x:5,y:8};G.dayT=5000;
    const N=Object.keys(POSTCARDS).length;out.table=N===8&&Object.values(POSTCARDS).every(p=>p.who&&p.place&&p.coins>0&&p.wish&&p.ask&&p.thanks)&&Object.values(POSTCARDS).every(p=>Object.values(MAPS).some(m=>m.name===p.place));
    out.npcs=Object.keys(POSTCARDS).every(id=>Object.values(MAPS).some(m=>m.objs.some(o=>o.type==='npc'&&o.id===id)));
    const goTalk=(id)=>{const k=Object.keys(MAPS).find(k=>MAPS[k].objs.some(o=>o.type==='npc'&&o.id===id));const o=MAPS[k].objs.find(o=>o.type==='npc'&&o.id===id);loadMap(k,o.x,o.y+1,1);G.trans=null;G.msg=null;G.msgQ=[];skipCut();G.ents=[];P.x=o.x*T+3;P.y=(o.y+1)*T+3;P.dir=1;G.banner=null;interact();return o;};
    // 1. a wish, said once, only once Puff has taken a picture
    saveScrap([]);G.scrapCache=null;G.post={};G.stats={photos:0,melts:{},causes:{},time:{}};G.flags.postwish_granny=false;
    goTalk('granny');out.noWishYet=!/PEAKS/.test(msgText());skipMsg();
    G.stats.photos=1;const gr=goTalk('granny');out.wish=/FROSTED PEAKS/.test(msgText())&&G.flags.postwish_granny===true;skipMsg();out.noChoice=!G.choice||!/postcard/.test(G.choice.title);G.choice=null; // Granny's own shop menu may open; no postcard ask should
    goTalk('granny');out.wishOnce=!/FROSTED PEAKS/.test(msgText());skipMsg();G.choice=null;
    // 2. the book holds a print: the villager asks, and takes it for sprinkles
    saveScrap([{id:1,d:'data:,',place:'Sky Bakery',cap:'',at:1,night:false},{id:2,d:'data:,',place:'Frosted Peaks',cap:'',at:2,night:true},{id:3,d:'data:,',place:'Sky Bakery',cap:'',at:3,night:false}]);G.scrapCache=null;
    out.prints=printsOf('Sky Bakery').length===2&&printsOf('Frosted Peaks').length===1&&printsOf('Ember Keep').length===0;
    const c0=G.coins;goTalk('nibs');out.asks=/Gimme/.test(msgText());skipMsg();out.offer=!!G.choice&&/postcard of Sky Bakery/.test(G.choice.title)&&G.choice.opts[0]==='Give it';
    let c=G.choice;G.choice=null;c.cb(1);out.kept=!postSent('nibs')&&G.coins===c0&&printsOf('Sky Bakery').length===2;
    goTalk('nibs');skipMsg();c=G.choice;G.choice=null;c.cb(0);out.sent=postSent('nibs')&&G.coins===c0+POSTCARDS.nibs.coins&&G.stats.sent===1&&printsOf('Sky Bakery').length===1&&loadScrap().some(e=>e.sent==='nibs')&&/1 of 8 postcards/.test(msgText())&&/Clouds are bread/.test(msgText());skipMsg();
    goTalk('nibs');out.noSecondAsk=!/Gimme/.test(msgText());skipMsg();out.noSecondOffer=!G.choice;
    // 3. quest and badge
    out.quest=questList().some(q=>q.id==='post'&&q.status==='active'&&/1 of 8/.test(q.line));out.badgeOff=BADGES.length===34&&BADGES.find(b=>b.id==='penpal').cond()===false;
    for(const id in POSTCARDS)G.post[id]=1;out.badgeOn=BADGES.find(b=>b.id==='penpal').cond()===true&&questList().some(q=>q.id==='post'&&q.status==='done');G.post={nibs:1};
    // 4. saved and loaded
    saveGame();const d=JSON.parse(localStorage.getItem(saveKey()));out.saved=!!d.post&&d.post.nibs===1;G.post={};loadSave();out.loaded=postSent('nibs');
    // 5. the scrapbook shows the stamp and names the recipient
    openScrap();const s=scrapList();out.stampDraw=(()=>{try{render();return true;}catch(e){return false;}})();G.scrap.i=s.list.findIndex(e=>e.sent);G.scrap.view=true;
    const seen=[];const t0=text;window.text=(t,...r)=>{seen.push(String(t));return t0(t,...r);};try{render();}finally{window.text=t0;}out.viewCaption=seen.some(t=>/sent to Nibs/.test(t));G.scrap=null;
    // 6. the stats row counts prints sent; the manor names itself; the first print tips
    G.paused=true;G.pauseTab='stats';seen.length=0;window.text=(t,...r)=>{seen.push(String(t));return t0(t,...r);};try{render();}finally{window.text=t0;}G.paused=false;out.statsRow=seen.some(t=>/taken, 1 sent/.test(t));
    loadMap('manor',14,23,1);G.trans=null;G.msg=null;skipCut();out.manorName=areaName()==='Gingerbread Manor';loadMap('home',5,5,1);G.trans=null;G.msg=null;skipCut();out.homeName=areaName()==='Village';
    G.flags.tip_postcard=false;G.banner=null;const cv2=document.createElement('canvas');cv2.width=32;cv2.height=24;addScrap(cv2);out.tip=G.flags.tip_postcard===true&&!!G.banner&&/PRINTS/.test(G.banner.text);G.banner=null;
    return out;});
  await page.evaluate(()=>{Math.random=window.__rnd;G.msg=null;G.msgQ=[];G.banner=null;openScrap();G.scrap.i=0;render();});
  await page.screenshot({path:'/tmp/mq_v53_scrap.png'});
  await page.evaluate(()=>{G.scrap=null;G.post={};G.stats.sent=0;const o=MAPS.overworld.objs.find(o=>o.type==='npc'&&o.id==='nibs');loadMap('overworld',o.x,o.y+1,1);G.trans=null;let g=0;while(G.cut&&g++<400){pressed.start=1;pressedT.start=performance.now();step();}G.msg=null;G.ents=[];P.x=o.x*T+3;P.y=(o.y+1)*T+3;P.dir=1;interact();g=0;while(G.msg&&g++<300){pressed.a=1;pressedT.a=performance.now();step();}render();});
  await page.screenshot({path:'/tmp/mq_v53_nibs.png'});
  const fails=Object.entries(out).filter(([k,v])=>v!==true);console.log(JSON.stringify(out,null,1));console.log('errs:',errs);
  if(fails.length||errs.length){console.log('FAILED',fails.map(f=>f[0]));process.exit(1);}console.log('OK');fs.unlinkSync(TMP);await browser.close();})();
