// e2e46: photo mode: the System row, frozen world, pan, frame and caption cycling, HUD toggle, PNG save through the downloads capability and the anchor fallback, badge
const {chromium}=require('playwright');const fs=require('fs');const os=require('os');const path=require('path');const TMP=os.tmpdir()+'/mq-'+process.pid+'.html';
(async()=>{const html='<!doctype html><html><head><meta charset="utf-8"></head><body>'+fs.readFileSync(process.argv[2]||path.join(__dirname,'../../marshmallow-quest/index.html'),'utf8')+'</body></html>';
fs.writeFileSync(TMP,html);const b=await chromium.launch();const pg=await b.newPage({viewport:{width:820,height:760}});const errs=[];pg.on('pageerror',e=>errs.push('PAGE '+e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('CONSOLE '+m.text());});
await pg.goto('file://'+TMP);await pg.waitForTimeout(400);
const log=await pg.evaluate(async()=>{const out={};const run=n=>{for(let i=0;i<n;i++)step();};const press=k=>{pressed[k]=1;pressedT[k]=performance.now();};const clearKeys=()=>{for(const k in keys)keys[k]=0;for(const k in pressed)pressed[k]=0;};const tick=()=>new Promise(r=>setTimeout(r,30));
  Math.random=()=>0.5;G.scene='play';G.weather='clear';G.opts.attract=false;G.flags.sword=true;G.flags.spear=true;G.opts.photoFrame=0;G.opts.photoCap=0;
  const bright=(x0,y0,w,h)=>{const d=ctx.getImageData(x0,y0,w,h).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]+d[i+1]+d[i+2]>300)n++;return n;};
  // 1. the pause menu row starts photo mode and closes the pause screen
  loadMap('forest',20,16,3);G.ents=[];G.msg=null;G.banner=null;const bt=mkEnemy({kind:'beetle',x:24,y:16});G.ents=[bt];run(5);
  G.paused=true;G.pauseTab='system';const row=systemRows().find(r=>r.label==='Photo mode');out.pauseRow=!!row;row.act();out.starts=!!G.photo&&G.paused===false&&G.photo.hud===false&&G.photo.frame===0;
  // 2. the world freezes: play time, the beetle and Puff stay put, enemies cannot hurt
  const pt=G.playT,bx=bt.x,px=P.x;clearKeys();keys.right=1;pressedT.right=performance.now()-1000;run(30);clearKeys();out.frozen=G.playT===pt&&bt.x===bx&&P.x===px&&G.photo.t===30;
  // 3. a held direction pans the camera within the map; a tap cycles the frame or caption instead
  const cx0=G.photo.cx;keys.right=1;pressedT.right=performance.now()-1000;run(10);clearKeys();out.pans=G.photo.cx>cx0&&G.cam.x===G.photo.cx&&G.photo.frame===0;
  keys.left=1;pressedT.left=performance.now()-1000;run(400);clearKeys();out.clampLeft=G.photo.cx===0;keys.right=1;pressedT.right=performance.now()-1000;run(900);clearKeys();out.clampRight=G.photo.cx===MAPS.forest.w*T-W;
  press('right');step();out.frameCycles=G.photo.frame===1&&PHOTO_FRAMES[1]==='polaroid'&&G.opts.photoFrame===1;press('left');step();press('left');step();out.frameWraps=G.photo.frame===PHOTO_FRAMES.length-1;
  press('down');step();out.capCycles=G.photo.cap===1&&PHOTO_CAPS[1]==='place'&&photoCaption()===areaName().toUpperCase();press('down');step();out.quote=PHOTO_QUOTES.includes(photoCaption());press('down');step();out.timeCap=/MORNING|NOON|EVENING|DUSK|NIGHT/.test(photoCaption())&&photoCaption().includes(fmtTime(G.playT));press('down');step();out.capWraps=G.photo.cap===0;
  // 4. the HUD steps aside unless B brings it back; the frame hint sits in the HUD strip
  G.photo.frame=0;G.photo.cap=0;G.photo.hint=0;render();const hidden=bright(4,H-HUD+4,18,16);press('b');step();render();const shown=bright(4,H-HUD+4,18,16);out.hudToggle=G.photo.hud===true&&hidden===0&&shown>0;press('b');step();out.hudBack=G.photo.hud===false;
  G.photo.hint=100;render();out.hintDrawn=bright(60,H-HUD+2,136,20)>0;
  // 5. frames and the photo canvas: each frame has its own size, the picture is rendered three times larger, a caption rides along
  const sizes=PHOTO_FRAMES.map((f,i)=>{G.photo.frame=i;const s=photoSize();return [s.w,s.h];});out.frameSizes=sizes[0][0]===W&&sizes[0][1]===H-HUD&&sizes[1][1]>sizes[0][1]+30&&sizes[2][0]>W&&sizes[3][1]>sizes[0][1];
  G.photo.frame=1;G.photo.cap=1;renderPhotoClean();const big=photoCanvas();out.bigCanvas=big.width===sizes[1][0]*3&&big.height===sizes[1][1]*3;out.cleanRender=G.photo.clean===false;
  // 6. saving through the downloads capability: filename, PNG blob, SAVED tag, stat and badge
  const saves=[];capDownloads={save:o=>{saves.push(o);return Promise.resolve();}};savePhoto();await tick();await tick();
  out.saved=saves.length===1&&/^marshmallow-quest-candy-cane-forest-\d{6}\.png$/.test(saves[0].filename)&&saves[0].data instanceof Blob&&saves[0].data.type==='image/png'&&saves[0].data.size>1000&&G.photo.saved>0&&G.stats.photos===1&&G.lastPhoto.size===saves[0].data.size;
  checkBadges();out.badge=!!(G.badges&&G.badges.photo)&&BADGES.length===25;
  // a declined save is quiet; a failed save says so
  capDownloads={save:()=>Promise.reject({code:'declined'})};G.photo.saved=0;savePhoto();await tick();await tick();out.declinedQuiet=G.photo.saved===0;
  capDownloads={save:()=>Promise.reject(new Error('nope'))};savePhoto();await tick();await tick();out.failTag=G.photo.saved<0;render();out.failDrawn=bright(60,H-HUD+4,136,14)>0;
  // 7. without the capability the picture goes out through a download link
  capDownloads=null;let clicked=0;const oc=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){clicked++;};savePhoto();await tick();await tick();HTMLAnchorElement.prototype.click=oc;out.anchorFallback=clicked===1&&G.photo.saved>0&&G.stats.photos===4;
  // 8. A on the pad also saves; START leaves and the game runs again
  capDownloads={save:o=>{saves.push(o);return Promise.resolve();}};press('a');step();await tick();await tick();out.aSaves=saves.length===2;
  press('start');step();out.leaves=G.photo===null;const pt2=G.playT;run(5);out.runsAgain=G.playT===pt2+5;
  // 9. a second visit remembers the frame and caption choice
  G.opts.photoFrame=2;G.opts.photoCap=2;startPhoto();out.remembers=G.photo.frame===2&&G.photo.cap===2;endPhoto();
  return out;});
// the picture itself, written out for a look
const png=await pg.evaluate(()=>{G.scene='play';loadMap('forest',18,14,3);G.ents=[];G.msg=null;G.banner=null;G.ents.push(mkEnemy({kind:'beetle',x:22,y:15}));for(let i=0;i<3;i++)step();startPhoto();G.photo.frame=1;G.photo.cap=1;G.photo.hint=0;render();renderPhotoClean();return photoCanvas().toDataURL('image/png');});
fs.writeFileSync('/tmp/mq_v39_photo.png',Buffer.from(png.split(',')[1],'base64'));
await pg.evaluate(()=>{G.photo.frame=3;G.photo.cap=2;G.photo.hint=100;render();});await pg.waitForTimeout(60);await pg.screenshot({path:'/tmp/mq_v39_photomode.png'});
await pg.evaluate(()=>{endPhoto();G.paused=true;G.pauseTab='system';G.sysIdx=5;render();});await pg.waitForTimeout(60);await pg.screenshot({path:'/tmp/mq_v39_system.png'});
const tilesPng=os.tmpdir()+'/mq-tiles-'+process.pid+'.png';try{require('child_process').execSync('node '+JSON.stringify(path.join(__dirname,'../../tools/sprites_mq.mjs'))+' tiles --png '+JSON.stringify(tilesPng),{stdio:'pipe'});}catch(e){errs.push('TILES '+e.message);}log.tileSheet=fs.existsSync(tilesPng)&&fs.statSync(tilesPng).size>2000;try{fs.unlinkSync(tilesPng);}catch(e){}
log.systemNote=await pg.evaluate(()=>{G.paused=true;G.pauseTab='system';const rows=systemRows();const y=42+rows.length*12+6;G.sysIdx=rows.length-1;render();const d=ctx.getImageData(Math.round((W-UW)/2)+14,y,120,8).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]+d[i+1]+d[i+2]>300)n++;G.paused=false;return n>0&&y>42+(rows.length-1)*12+8;});
log.errs=errs;console.log(JSON.stringify(log,null,1));await b.close();fs.unlinkSync(TMP);const ok=Object.entries(log).every(([k,v])=>k==='errs'?v.length===0:v===true);if(!ok){console.log('FAILED');process.exit(1);}})().catch(e=>{console.error(e);process.exit(1);});
