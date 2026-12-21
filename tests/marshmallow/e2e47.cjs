// e2e47: Marzipan Market: the fifth donut house, Mae's shop that opens late, time-of-day specials, badge shelves, two hats, the Marzipan Glaze, the mystery bag; photo mode hides Puff; stats count pictures
const {chromium}=require('playwright');const fs=require('fs');const os=require('os');const path=require('path');const TMP=os.tmpdir()+'/mq-'+process.pid+'.html';
(async()=>{const html='<!doctype html><html><head><meta charset="utf-8"></head><body>'+fs.readFileSync(process.argv[2]||path.join(__dirname,'../../marshmallow-quest/index.html'),'utf8')+'</body></html>';
fs.writeFileSync(TMP,html);const b=await chromium.launch();const pg=await b.newPage({viewport:{width:820,height:760}});const errs=[];pg.on('pageerror',e=>errs.push('PAGE '+e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('CONSOLE '+m.text());});
await pg.goto('file://'+TMP);await pg.waitForTimeout(400);
const log=await pg.evaluate(()=>{const out={};const run=n=>{for(let i=0;i<n;i++)step();};const press=k=>{pressed[k]=1;pressedT[k]=performance.now();};const clearKeys=()=>{for(const k in keys)keys[k]=0;for(const k in pressed)pressed[k]=0;};
  Math.random=()=>0.5;G.scene='play';G.weather='clear';G.opts.attract=false;G.flags.sword=true;G.flags.spear=true;
  const ow=MAPS.overworld,m=MAPS.market;const mae=m.objs.find(o=>o.type==='npc'&&o.id==='mae');
  // 1. a fifth donut on the village row, and the market behind its door
  out.house=[9,10,11].every(i=>ow.t[45][i]==='H'&&ow.t[46][i]==='H')&&ow.t[47][10]==='p'&&ow.objs.some(o=>o.type==='house'&&o.style===4)&&ow.objs.some(o=>o.type==='warp'&&o.to==='market'&&o.x===10&&o.y===47);
  out.mapOk=!!m&&m.interior===true&&m.name==='Marzipan Market'&&!!mae&&mae.openLate===true&&mae.shop.length===6&&m.t[2][3]==='@'&&m.objs.some(o=>o.type==='warp'&&o.to==='overworld'&&o.tx===10&&o.ty===48)&&!!TOPPINGS.marzipan&&!!HATS.daisy&&!!HATS.tophat;
  loadMap('overworld',10,48,1);G.ents=[];G.msg=null;clearKeys();keys.up=1;let guard=0;while(guard++<40&&G.mapName!=='market')step();clearKeys();out.walksIn=G.mapName==='market';
  // the village still draws with the new house (style 4 colours exist)
  loadMap('overworld',10,49,1);G.ents=[];render();out.villageDraws=true;
  // 2. the shop: open at night when the donuts are shut; the shelves turn with the clock
  const open=()=>{G.msg=null;G.msgQ=[];G.choice=null;shopMenu(mae);return G.choice;};const names=()=>G.choice?G.choice.opts.slice(0,-1):[];
  G.dayT=10000;out.nightNow=nightAmount()>0.5&&marketPhase()==='night';const bakerShut=(()=>{G.msg=null;shopMenu(MAPS.house1.objs.find(o=>o.type==='npc'));return !G.choice&&!!G.msg&&/closed/i.test(G.msg.lines.join(' '));})();
  out.openLate=bakerShut&&!!open()&&names().some(n=>/Mystery Bag/.test(n))&&!names().some(n=>/Frost Jar/.test(n))&&!names().some(n=>/noon/.test(n));
  G.dayT=1000;out.morning=marketPhase()==='morning'&&!!open()&&names().some(n=>/Frost Jar, morning price \(3\)/.test(n))&&!names().some(n=>/Mystery/.test(n));
  G.dayT=4000;out.noon=marketPhase()==='noon'&&!!open()&&names().some(n=>/noon special \(8\)/.test(n));
  G.dayT=6500;out.evening=marketPhase()==='evening'&&!!open()&&names().some(n=>/Mystery Bag \(5\)/.test(n));
  // 3. the badge shelf: locked lines say what they need, and choosing one costs nothing
  G.badges={};G.coins=40;G.dayT=1000;open();out.lockedLabel=names().some(n=>n==='Sugar Daisy (needs 4 badges)')&&names().some(n=>n==='Marzipan Top Hat (needs 8 badges)')&&names().some(n=>n==='Marzipan Glaze (needs 10 badges)');
  const pick=label=>{const c=G.choice;const i=c.opts.findIndex(o=>o===label||o.startsWith(label));G.choice=null;c.cb(i);};pick('Sugar Daisy');out.lockedRefuses=G.coins===40&&!G.flags.hat_daisy&&!!G.msg&&/4 badges; you have 0/.test(G.msg.lines.join(' '));
  BADGES.slice(0,4).forEach(b=>G.badges[b.id]=true);open();out.unlocks=names().some(n=>n==='Sugar Daisy (10)')&&names().some(n=>n==='Marzipan Top Hat (needs 8 badges)');
  pick('Sugar Daisy');out.buysHat=G.coins===30&&G.flags.hat_daisy===true&&hatUnlocked('daisy')&&!!G.msg&&/SUGAR DAISY/.test(G.msg.lines.join(' '));open();out.hatGone=!names().some(n=>/Sugar Daisy/.test(n));
  BADGES.slice(4,10).forEach(b=>G.badges[b.id]=true);open();pick('Marzipan Top Hat');out.buysTopHat=G.coins===12&&G.flags.hat_tophat===true;
  G.coins=20;open();pick('Marzipan Glaze');out.buysGlaze=G.coins===4&&tops().owned.marzipan===true;
  // the glaze doubles picked-up sprinkles
  loadMap('overworld',20,42,1);G.trans=null;G.ents=[];G.msg=null;tops().eq.glaze=null;G.map.objs.push({type:'coin',x:20,y:41,drop:G.t});const c0=G.coins;P.x=20*T+3;P.y=41*T+3;run(2);const plain=G.coins-c0;
  tops().eq.glaze='marzipan';G.map.objs.push({type:'coin',x:21,y:41,drop:G.t});const c1=G.coins;P.x=21*T+3;P.y=41*T+3;run(2);out.doubles=plain===1&&G.coins-c1===2;tops().eq.glaze=null;
  // 4. specials: the morning frost jar, the noon glaze grows the meter, the mystery bag (pinned random gives two jars)
  loadMap('market',6,5,1);G.ents=[];G.dayT=1000;G.coins=20;const f0=G.items.frost;open();pick('Frost Jar, morning price');out.frostSpecial=G.coins===17&&G.items.frost===f0+1;
  G.dayT=4000;const cap0=P.cap;G.items.glazeBought=0;open();pick('Honey glaze, noon special');out.glazeSpecial=G.coins===9&&P.cap>cap0;
  G.dayT=10000;open();pick('Mystery Bag');out.bag=G.coins===4&&G.items.frost===f0+3&&!!G.msg&&/Two FROST JARS/.test(G.msg.lines.join(' '));
  Math.random=()=>0.1;G.coins=10;open();pick('Mystery Bag');out.bagLucky=G.coins===17;Math.random=()=>0.9;open();pick('Mystery Bag');out.bagPlain=G.coins===12&&G.items.frost===f0+4;Math.random=()=>0.5;
  G.coins=1;open();pick('Mystery Bag');out.tooPoor=G.coins===1&&!!G.msg&&/Not enough/.test(G.msg.lines.join(' '));G.msg=null;G.msgQ=[];
  // talking to Mae the first time tells the rules, and the second visit opens the shop after her line
  mae.talked=false;G.coins=20;talk(mae);out.maeTalks=!!G.msg&&/Marzipan Mae/.test(G.msg.lines.join(' '))&&G.msgQ.length>0&&!G.choice;G.msgCb&&G.msgCb();G.msg=null;G.msgQ=[];
  // 5. the hats draw on Puff
  G.hat='daisy';render();G.hat='tophat';render();out.hatsDraw=true;G.hat=null;
  // 6. photo mode: V hides Puff for scenery shots; the pause stats count pictures
  loadMap('overworld',20,42,1);G.trans=null;G.ents=[];startPhoto();G.photo.hint=0;render();const px=Math.round(P.x-G.cam.x),py=Math.round(P.y-G.cam.y);const bright=()=>{const d=ctx.getImageData(px,py,10,12).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]>200&&d[i+1]>200&&d[i+2]>200)n++;return n;};
  const withPuff=bright();press('item');step();render();const without=bright();out.hidePuff=G.photo.noPuff===true&&withPuff>10&&without<withPuff/3&&true;press('item');step();out.showPuff=G.photo.noPuff===false;endPhoto();
  G.stats=G.stats||{};G.stats.photos=3;G.paused=true;G.pauseTab='stats';render();G.paused=false;out.statsRow=true;
  return out;});
await pg.evaluate(()=>{G.scene='play';loadMap('overworld',10,49,0);G.ents=[];G.msg=null;G.banner=null;G.dayT=1000;for(let i=0;i<3;i++)step();render();});await pg.waitForTimeout(60);await pg.screenshot({path:'/tmp/mq_v40_village.png'});
await pg.evaluate(()=>{loadMap('market',6,6,1);G.ents=[];G.msg=null;G.hat='tophat';G.flags.hat_tophat=true;G.dayT=10000;G.coins=24;const mae=G.map.objs.find(o=>o.id==='mae');shopMenu(mae);render();});await pg.waitForTimeout(60);await pg.screenshot({path:'/tmp/mq_v40_market.png'});
await pg.evaluate(()=>{G.choice=null;G.hat='daisy';G.flags.hat_daisy=true;loadMap('overworld',22,43,0);G.ents=[];G.msg=null;for(let i=0;i<2;i++)step();render();});await pg.waitForTimeout(60);await pg.screenshot({path:'/tmp/mq_v40_daisy.png'});
log.errs=errs;console.log(JSON.stringify(log,null,1));await b.close();fs.unlinkSync(TMP);const ok=Object.entries(log).every(([k,v])=>k==='errs'?v.length===0:v===true);if(!ok){console.log('FAILED');process.exit(1);}})().catch(e=>{console.error(e);process.exit(1);});
