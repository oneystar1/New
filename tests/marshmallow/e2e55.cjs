// e2e55: Pim's Pantry: a second shopkeeper in the market; three of six snacks on the shelf each day, turning at midnight and on sleep; each snack has a timed effect (pepper speed, mint leaf cold, caramel damage, lucky drops, glow radius, cocoa toast), one at a time, HUD label, wears off with a banner; trade-in of unworn toppings; day counter saved; plaque colours
const {chromium}=require('playwright');const fs=require('fs');const os=require('os');const path=require('path');const TMP=os.tmpdir()+'/mq-'+process.pid+'.html';
(async()=>{const html='<!doctype html><html><head><meta charset="utf-8"></head><body>'+fs.readFileSync(process.argv[2]||path.join(__dirname,'../../marshmallow-quest/index.html'),'utf8')+'</body></html>';
  fs.writeFileSync(TMP,html);const browser=await chromium.launch();const page=await browser.newPage({viewport:{width:820,height:760}});
  const errs=[];page.on('pageerror',e=>errs.push('PAGE '+e.message));page.on('console',m=>{if(m.type()==='error')errs.push('CONSOLE '+m.text());});
  await page.goto('file://'+TMP);await page.waitForTimeout(400);
  const out=await page.evaluate(async()=>{const out={};const run=n=>{for(let i=0;i<n;i++)step();};const press=k=>{pressed[k]=1;pressedT[k]=performance.now();};
    window.__rnd=Math.random;Math.random=()=>0.5;if(G.demoOn)endDemo();G.scene='play';G.weather='clear';G.opts.attract=false;G.flags.sword=true;G.flags.spear=true;G.msg=null;G.snack=null;G.dayN=0;
    if(!G.lastHome)G.lastHome={map:'overworld',x:24,y:50};
    const m=MAPS.market;const pim=m.objs.find(o=>o.type==='npc'&&o.id==='pim');
    out.pim=!!pim&&pim.x===3&&pim.y===7&&pim.lines.length===3&&pim.openLate===true&&pim.shop.length===7&&pim.shop.filter(it=>it.snack).length===6&&pim.shop.some(it=>it.id==='tradein');
    out.tables=SNACK_IDS.length===6&&SNACK_IDS.every(id=>SNACKS[id].price>0&&SNACKS[id].desc&&SNACKS[id].col)&&SNACK_DUR>600;
    loadMap('market',4,6,1);G.trans=null;G.ents=[];G.msg=null;let g0=0;while(g0++<400&&G.cut){press('start');step();}G.msg=null;
    const open=()=>{G.msg=null;G.msgQ=[];G.choice=null;shopMenu(pim);return G.choice;};const names=()=>G.choice?G.choice.opts.slice(0,-1):[];
    const pick=label=>{const c=G.choice;const i=c.opts.findIndex(o=>o===label||o.startsWith(label));G.choice=null;c.cb(i);return i;};
    // 1. three snacks on the shelf, plus the trade-in; the shelf turns with the day and comes back after three
    G.dayN=0;const d0=pantryToday();open();out.shelf=names().length===4&&d0.every(id=>names().some(n=>n.startsWith(SNACKS[id].name)))&&names().includes('Trade in a topping');
    G.dayN=1;const d1=pantryToday();G.dayN=2;const d2=pantryToday();G.dayN=3;out.turns=JSON.stringify(d1)!==JSON.stringify(d0)&&JSON.stringify(d2)!==JSON.stringify(d1)&&JSON.stringify(pantryToday())===JSON.stringify(d0)&&new Set(d0.concat(d1,d2)).size===6;
    // 2. midnight and sleep advance the day
    G.choice=null;G.msg=null;G.dayN=0;G.dayT=14399;run(1);out.midnight=dayN()===1&&G.dayT===0;G.dayT=5000;
    const bed=MAPS.home.objs.find(o=>o.type==='bed');out.bedThere=!!bed;const dn=dayN();loadMap('home',bed.x,bed.y+1,1);G.trans=null;G.msg=null;P.x=bed.x*T+3;P.y=(bed.y+1)*T+3;P.dir=1;interact();let c=G.choice;G.choice=null;c.cb(0);out.sleepDay=dayN()===dn+1;for(let k=0;k<80&&G.fade;k++)step();G.fade=0;G.fadeTo=null;G.msg=null;G.msgQ=[];
    // 3. buying a snack eats it: coins down, label on the HUD, effect on
    loadMap('market',4,6,1);G.trans=null;G.ents=[];G.msg=null;G.dayN=0;G.coins=50;
    open();pick('Pepper Drop');out.ate=G.coins===44&&snackOn('pepper')&&G.snack.t===SNACK_DUR&&!!G.msg&&/PEPPER DROP/.test(G.msg.lines.join(' '));G.msg=null;G.msgQ=[];
    out.hud=(()=>{try{render();return true;}catch(e){return false;}})();
    const spd=()=>{P.x=5*T+3;P.y=5*T+3;P.hurt=0;P.kb={x:0,y:0};keys.right=1;step();step();const x0=P.x;for(let i=0;i<6;i++)step();keys.right=0;return P.x-x0;};
    const fast=spd();G.snack=null;const plain=spd();out.pepper=fast>plain*1.15;
    // 4. a second snack replaces the first; it wears off with a banner
    G.coins=50;open();pick('Mint Leaf');out.replaces=snackOn('mintleaf')&&!snackOn('pepper');G.msg=null;G.msgQ=[];G.snack.t=2;G.banner=null;run(3);out.wearsOff=!G.snack&&!!G.banner&&/worn off/.test(G.banner.text);
    // 5. the other effects
    G.snack={id:'caramel',t:SNACK_DUR};P.toast=0;P.hurt=0;G.map.heat=0;tops().eq.crust=null;hurtPlayer(0.4,{kind:'ember'});const tc=P.toast;P.hurt=0;P.toast=0;G.snack=null;hurtPlayer(0.4,{kind:'ember'});out.caramel=tc>0&&tc<P.toast*0.6;P.toast=0;P.hurt=0;
    loadMap('peaks',42,18,2);G.trans=null;G.ents=[];G.msg=null;G.items.mitten=false;G.snack={id:'mintleaf',t:SNACK_DUR};P.cold=0.3;run(60);const cm=P.cold;G.snack=null;P.cold=0.3;run(60);out.mint=cm<0.3&&P.cold>0.3;P.cold=0;
    G.snack={id:'glow',t:SNACK_DUR};G.items.lamp=false;G.hat=null;loadMap('cave',5,5,1);G.trans=null;G.ents=[];G.msg=null;out.glow=(()=>{try{render();return true;}catch(e){return false;}})();
    G.snack={id:'cocoa',t:SNACK_DUR};P.toast=0.5;G.map.heat=0;run(120);out.cocoa=P.toast<0.5&&P.toast>0.3;G.snack=null;
    // lucky: a kill with the random pinned just above the plain drop rate drops a coin only with the snack
    loadMap('overworld',20,42,1);G.trans=null;G.ents=[];G.msg=null;G.dayT=5000;tops().eq.sprinkle=null;const drops=()=>{G.map.objs=G.map.objs.filter(o=>!o.drop);const e=mkEnemy({kind:'slime',x:22,y:42});G.ents.push(e);e.hp=0;e.dead=1;Math.random=()=>0.7;step();Math.random=()=>0.5;return G.map.objs.some(o=>o.type==='coin'&&o.drop);};
    G.snack=null;const plainDrop=drops();G.snack={id:'lucky',t:SNACK_DUR};const luckyDrop=drops();out.lucky=plainDrop===false&&luckyDrop===true;G.snack=null;
    // 6. trade-in: only unworn toppings, six sprinkles each, gone from the owned list
    loadMap('market',4,6,1);G.trans=null;G.ents=[];G.msg=null;const t=tops();t.owned={};t.eq={crust:null,glaze:null,sprinkle:null};open();pick('Trade in a topping');out.nothing=!G.choice&&!!G.msg&&/Nothing to trade/.test(G.msg.lines.join(' '));
    t.owned.graham=true;t.owned.honey=true;t.eq.glaze='honey';G.coins=10;open();pick('Trade in a topping');out.offers=!!G.choice&&G.choice.opts.length===2&&G.choice.opts[0]==='Graham Crust';
    pick('Graham Crust');out.traded=G.coins===16&&!t.owned.graham&&t.owned.honey===true&&t.eq.glaze==='honey'&&!!G.msg&&/handed over/.test(G.msg.lines.join(' '));G.msg=null;
    // 7. the day counter is saved; stats row names the day
    G.dayN=4;saveGame();const d=JSON.parse(localStorage.getItem(saveKey()));out.saved=!!d&&d.dayN===4;G.dayN=0;loadSave();out.loaded=dayN()===4;
    G.paused=true;out.stats=(()=>{try{drawPauseStats();return true;}catch(e){return false;}})();G.paused=false;
    out.plaqueCol=Object.keys(PLAQUE_COL).length===9&&RUSH_ORDER.every(r=>!!PLAQUE_COL[r[0]]);
    return out;});
  await page.evaluate(()=>{Math.random=window.__rnd;G.msg=null;G.msgQ=[];G.banner=null;G.snack=null;G.dayN=0;loadMap('market',4,6,1);G.trans=null;G.ents=[];let g0=0;while(g0++<400&&G.cut){pressed.start=1;pressedT.start=performance.now();step();}G.msg=null;P.x=3*T+3;P.y=8*T+3;P.dir=1;const pim=G.map.objs.find(o=>o.id==='pim');pim.talked=true;G.coins=30;for(let i=0;i<4;i++)step();shopMenu(pim);render();});
  await page.screenshot({path:'/tmp/mq_v48_pantry.png'});
  await page.evaluate(()=>{G.choice=null;G.snack={id:'pepper',t:2000};G.msg=null;loadMap('overworld',24,48,1);G.trans=null;G.msg=null;let g0=0;while(g0++<400&&G.cut){pressed.start=1;pressedT.start=performance.now();step();}G.msg=null;G.banner=null;for(let i=0;i<4;i++)step();render();});
  await page.screenshot({path:'/tmp/mq_v48_snack.png'});
  const fails=Object.entries(out).filter(([k,v])=>v!==true);console.log(JSON.stringify(out,null,1));console.log('errs:',errs);
  if(fails.length||errs.length){console.log('FAILED',fails.map(f=>f[0]));process.exit(1);}console.log('OK');fs.unlinkSync(TMP);await browser.close();})();
