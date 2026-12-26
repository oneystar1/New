// e2e51: Scrapbook: every saved photo keeps a small print per slot, sorted by place, capped at 24; the System row opens it; grid, view, tear out, close; festive lights; toffee slows walkers but not flyers or Sir Chewy
const {chromium}=require('playwright');const fs=require('fs');const os=require('os');const path=require('path');const TMP=os.tmpdir()+'/mq-'+process.pid+'.html';
(async()=>{const html='<!doctype html><html><head><meta charset="utf-8"></head><body>'+fs.readFileSync(process.argv[2]||path.join(__dirname,'../../marshmallow-quest/index.html'),'utf8')+'</body></html>';
fs.writeFileSync(TMP,html);const b=await chromium.launch();const pg=await b.newPage({viewport:{width:820,height:760}});const errs=[];pg.on('pageerror',e=>errs.push('PAGE '+e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('CONSOLE '+m.text());});
await pg.goto('file://'+TMP);await pg.waitForTimeout(400);
const log=await pg.evaluate(async()=>{const out={};const run=n=>{for(let i=0;i<n;i++)step();};const press=k=>{pressed[k]=1;pressedT[k]=performance.now();};const clearKeys=()=>{for(const k in keys)keys[k]=0;for(const k in pressed)pressed[k]=0;};
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  Math.random=()=>0.5;G.scene='play';G.weather='clear';G.opts.attract=false;G.opts.slot=1;localStorage.removeItem('marshmallow-quest-scrap-s1');localStorage.removeItem('marshmallow-quest-scrap-s2');G.scrapCache=null;
  const fake=(w,h,col)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle=col;x.fillRect(0,0,w,h);return c;};
  // 1. prints: small, per slot, by place, capped
  loadMap('overworld',24,52,1);G.trans=null;G.ents=[];G.msg=null;out.empty=scrapList().list.length===0&&loadScrap().length===0;
  const n1=addScrap(fake(768,600,'#ff0000'));const e1=loadScrap()[0];out.oneKept=n1===1&&e1.place==='Village'&&/^data:image\/png/.test(e1.d)&&e1.d.length<20000&&typeof e1.at==='number';
  const im=new Image();im.src=e1.d;await new Promise(r=>{im.onload=r;im.onerror=r;});const s0=Math.min(SCRAP_W/768,SCRAP_H/600);out.thumbSize=im.naturalWidth===Math.round(768*s0)&&im.naturalHeight===Math.round(600*s0)&&im.naturalHeight===SCRAP_H;
  loadMap('tower',7,59,1);G.trans=null;G.ents=[];addScrap(fake(100,80,'#00ff00'));loadMap('overworld',24,52,1);G.trans=null;G.ents=[];addScrap(fake(100,80,'#0000ff'));
  const s=scrapList();out.byPlace=s.list.length===3&&s.places.join(',')==='Village,Toffee Tower'&&s.list[0].place==='Village'&&s.list[1].place==='Village'&&s.list[2].place==='Toffee Tower';
  G.opts.slot=2;out.perSlot=scrapList().list.length===0&&loadScrap().length===0;G.opts.slot=1;G.scrapCache=null;
  for(let i=0;i<30;i++)addScrap(fake(40,30,'#123456'));out.capped=loadScrap().length===SCRAP_MAX&&!loadScrap().some(x=>x.d===e1.d);
  // the saved photo path adds a print too
  localStorage.removeItem('marshmallow-quest-scrap-s1');G.scrapCache=null;const click0=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){};const cd0=window.capDownloads;window.capDownloads=null;
  startPhoto();G.photo.frame=1;const p0=(G.stats&&G.stats.photos)||0;savePhoto();await wait(50);endPhoto();HTMLAnchorElement.prototype.click=click0;window.capDownloads=cd0;
  const sp=loadScrap();out.photoKept=sp.length===1&&sp[0].place==='Village'&&G.stats.photos===p0+1;
  // 2. the System row opens it; the grid, the view, the tear-out, the close
  const row=systemRows().find(r=>/^Scrapbook/.test(r.label));out.row=!!row;G.paused=true;row.act();out.opens=!!G.scrap&&G.paused===false&&G.scrap.i===0;
  for(let i=0;i<9;i++){loadMap(i%2?'tower':'coast',i%2?7:22,i%2?59:12,1);G.trans=null;G.ents=[];addScrap(fake(60,40,'#abcdef'));}G.scrapCache=null;await wait(80);
  render();out.gridDraws=true;const n=scrapList().list.length;out.ten=n===10;
  press('right');step();out.right=G.scrap.i===1;press('down');step();out.down=G.scrap.i===5;press('up');step();out.up=G.scrap.i===1;press('left');step();press('left');step();out.wraps=G.scrap.i===n-1;
  render();out.page2Draws=true;press('a');step();out.views=G.scrap.view===true;render();out.viewDraws=true;press('b');step();out.back=G.scrap.view===false&&!!G.scrap;
  press('item');step();out.asks=!!G.choice&&/Tear/.test(G.choice.title);render();const c=G.choice;G.choice=null;c.cb(1);out.torn=scrapList().list.length===n-1&&G.scrap.i===n-2;
  press('item');step();const c2=G.choice;G.choice=null;c2.cb(0);out.kept=scrapList().list.length===n-1;
  press('b');step();out.closes=G.scrap===null;
  // the empty page draws too
  localStorage.removeItem('marshmallow-quest-scrap-s1');G.scrapCache=null;openScrap();render();out.emptyDraws=true;press('start');step();out.closesStart=G.scrap===null;
  // 3. festive lights follow the date unless the option says otherwise
  G.opts.festive=true;out.festOn=festive()===true;G.opts.festive=false;out.festOff=festive()===false;G.opts.festive=true;loadMap('overworld',24,50,1);G.trans=null;render();out.lightsDraw=true;delete G.opts.festive;out.festDate=typeof festive()==='boolean';
  // 4. toffee slows walkers, not flyers or Sir Chewy
  loadMap('tower',7,59,1);G.trans=null;G.ents=[];const k1=mkEnemy({kind:'knight',x:6,y:53}),k2=mkEnemy({kind:'knight',x:7,y:55}),bt=mkEnemy({kind:'bat',x:6,y:53}),ch=mkEnemy({kind:'chewy',x:7,y:53});G.ents=[k1,k2,bt,ch];k1.state=k2.state=bt.state=ch.state='wander';P.x=3*T;P.y=59*T;step();
  out.toffeeWalkers=onTaffyEnt(k1)===true&&onTaffyEnt(k2)===false&&k1.speed<k2.speed*0.6&&onTaffyEnt(bt)===false&&onTaffyEnt(ch)===false&&bt.speed===bt.baseSpeed&&ch.speed===ch.baseSpeed;G.ents=[];
  return out;});
await pg.evaluate(async()=>{const wait=ms=>new Promise(r=>setTimeout(r,ms));localStorage.removeItem('marshmallow-quest-scrap-s1');G.scrapCache=null;G.scrap=null;G.choice=null;G.scene='play';G.paused=false;
  const shots=[['overworld',24,52,1],['tower',7,55,1],['coast',22,12,1],['castle',31,6,0],['swamp',8,8,3],['peaks',38,22,0]];
  for(const[mn,x,y,d]of shots){loadMap(mn,x,y,d);G.trans=null;G.ents=[];G.msg=null;G.cut=null;G.banner=null;for(let i=0;i<2;i++)step();startPhoto();G.photo.frame=1;renderPhotoClean();addScrap(photoCanvas());endPhoto();}
  loadMap('overworld',24,52,1);G.trans=null;G.ents=[];G.msg=null;G.scrapCache=null;scrapList();await wait(150);openScrap();render();});await pg.waitForTimeout(60);await pg.screenshot({path:'/tmp/mq_v44_scrap.png'});
await pg.evaluate(()=>{G.scrap.i=1;G.scrap.view=true;render();});await pg.waitForTimeout(60);await pg.screenshot({path:'/tmp/mq_v44_view.png'});
await pg.evaluate(()=>{G.scrap=null;G.opts.festive=true;loadMap('overworld',24,50,1);G.trans=null;G.ents=[];G.dayT=10000;for(let i=0;i<2;i++)step();render();delete G.opts.festive;});await pg.waitForTimeout(60);await pg.screenshot({path:'/tmp/mq_v44_lights.png'});
log.errs=errs;console.log(JSON.stringify(log,null,1));await b.close();fs.unlinkSync(TMP);const ok=Object.entries(log).every(([k,v])=>k==='errs'?v.length===0:v===true);if(!ok){console.log('FAILED');process.exit(1);}})().catch(e=>{console.error(e);process.exit(1);});
