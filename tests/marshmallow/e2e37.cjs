const {chromium}=require('playwright');const fs=require('fs');const os=require('os');const path=require('path');const TMP=os.tmpdir()+'/mq-'+process.pid+'.html';
(async()=>{const html='<!doctype html><html><head><meta charset="utf-8"></head><body>'+fs.readFileSync(process.argv[2]||path.join(__dirname,'../../marshmallow-quest/index.html'),'utf8')+'</body></html>';
fs.writeFileSync(TMP,html);const b=await chromium.launch();const pg=await b.newPage({viewport:{width:820,height:760}});const errs=[];pg.on('pageerror',e=>errs.push('PAGE '+e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text());});
await pg.goto('file://'+TMP);await pg.waitForTimeout(400);
const log=await pg.evaluate(()=>{const out={};const run=n=>{for(let i=0;i<n;i++)step();};const press=k=>{pressed[k]=1;pressedT[k]=performance.now();};
  // 1. options page lists the four new items
  G.menuPage='opts';out.optsLink=menuItems().some(i=>i.id==='screenmenu');G.menuPage='screen';const ids=menuItems().map(i=>i.id);out.optsItems=['wide','full','install','savefile'].every(k=>ids.includes(k));G.menuPage='main';
  // 2. wide screen: the canvas and buffers widen, menus stay centred, tap zones shift, small maps centre, and it persists
  setWide(true);out.wide=W===384&&cv.width===384&&buf.width===384;G.scene='title';G.menu=0;tapZones=[];render();const tz=tapZones.find(z=>z.w===184);out.menuShifted=!!tz&&tz.x===36+64;
  G.opts.wide=true;saveOpts();setWide(false);loadOpts();out.persists=W===384;
  G.menu=menuItems().findIndex(i=>i.id==='new');press('a');step();if(G.scene==='intro')newGame();loadMap('home',5,5,1);G.msg=null;run(25);out.smallMapCentred=G.cam.x<0&&Math.abs(G.cam.x-(12*16-384)/2)<1;
  G.paused=true;G.pauseTab='map';tapZones=[];render();const tab=tapZones.find(z=>z.w===48);out.tabShifted=!!tab&&tab.x===8+64;G.paused=false;G.hat=null;say(['Wide dialog'],null,'Elder');render();G.msg=null;G.msgQ=[];
  loadMap('overworld',24,40,0);G.msg=null;run(25);out.overworldCam=G.cam.x>=0;render();out.wideRenders=true;
  // 3. back to classic
  G.opts.wide=false;saveOpts();setWide(false);out.classic=W===256&&cv.width===256;render();
  // 4. full screen toggles without throwing, from the option, the pause System tab, and the F key
  setFill(false);G.opts.full=false;let calls=0;document.documentElement.requestFullscreen=()=>{calls++;return Promise.reject(new Error('no fullscreen in tests'));};toggleFullscreen();out.fsOption=calls===1;
  G.scene='play';G.paused=true;G.pauseTab='system';const rows=systemRows();G.sysIdx=rows.findIndex(r=>/Full screen/.test(r.label));press('a');step();out.fsSystem=calls===2&&G.sysIdx>=0;G.paused=false;
  dispatchEvent(new KeyboardEvent('keydown',{code:'KeyF'}));out.fsKey=calls===3;G.opts.keys={KeyF:'a'};dispatchEvent(new KeyboardEvent('keydown',{code:'KeyF'}));out.fsKeyRebound=calls===3&&keys.a===1;G.opts.keys={};keys.a=0;
  // 5. install: a captured prompt is used; otherwise instructions explain the browser menu
  installPrompt={prompt(){out.prompted=true;}};out.installPrompt=installApp()==='prompt'&&!installPrompt;G.msg=null;out.installHelp=installApp()==='help'&&!!G.msg&&/Install/.test(G.msg.lines.join(' ')+G.msgQ.map(q=>q.t).join(' '));G.msg=null;G.msgQ=[];
  out.manifest=/^data:application\/manifest\+json,/.test(document.getElementById('mf').href)&&decodeURIComponent(document.getElementById('mf').href).includes('"display":"standalone"');
  // 6. save game file: a pristine copy of this page, big and whole
  const blob=gameFileBlob();out.blobBig=blob.size>200000;out.srcWhole=PAGE_SRC.includes('<script>')&&PAGE_SRC.includes('</script>')&&PAGE_SRC.includes('MARSHMALLOW QUEST');
  let clicked=false;const realCreate=URL.createObjectURL;URL.createObjectURL=()=>'blob:test';HTMLAnchorElement.prototype.click=function(){clicked=this.download==='marshmallow-quest.html';};out.saves=saveGameFile()&&clicked&&!!G.msg;URL.createObjectURL=realCreate;G.msg=null;G.msgQ=[];
  // inside the claude.ai viewer: downloads and desktop-install capabilities
  window.claude={use:n=>Promise.resolve(n==='downloads'?{save:r=>{window.capSaved=r;return Promise.resolve({ok:true});}}:n==='desktop'?{install:{state:()=>Promise.resolve('available'),request:()=>{window.capInstall=true;return Promise.resolve('installed');}}}:null)};initCaps();
  return out;});
await pg.waitForTimeout(150);Object.assign(log,await pg.evaluate(()=>{const o={};G.msg=null;G.msgQ=[];o.capSave=saveGameFile()===true&&!!window.capSaved&&window.capSaved.filename==='marshmallow-quest.html'&&window.capSaved.data.size>200000;o.capInstall=installApp()==='desktop'&&window.capInstall===true;G.msg=null;G.msgQ=[];return o;}));
await pg.evaluate(()=>{setWide(true);G.msg=null;G.scene='play';loadMap('overworld',24,36,1);G.msg=null;for(let i=0;i<25;i++)step();render();});await pg.waitForTimeout(60);await pg.screenshot({path:'/tmp/mq_v30_wide.png'});
await pg.evaluate(()=>{G.paused=true;G.pauseTab='map';render();});await pg.waitForTimeout(60);await pg.screenshot({path:'/tmp/mq_v30_widepause.png'});
log.errs=errs;console.log(JSON.stringify(log,null,1));await b.close();fs.unlinkSync(TMP);const ok=Object.entries(log).every(([k,v])=>k==='errs'?v.length===0:v===true);if(!ok){console.log('FAILED');process.exit(1);}})().catch(e=>{console.log('FAILED',e.message);process.exit(1);});
