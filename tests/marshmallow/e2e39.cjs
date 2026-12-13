const {chromium}=require('playwright');const fs=require('fs');const os=require('os');const path=require('path');const TMP=os.tmpdir()+'/mq-'+process.pid+'.html';
(async()=>{const html='<!doctype html><html><head><meta charset="utf-8"></head><body>'+fs.readFileSync(process.argv[2]||path.join(__dirname,'../../marshmallow-quest/index.html'),'utf8')+'</body></html>';
fs.writeFileSync(TMP,html);const b=await chromium.launch();const pg=await b.newPage({viewport:{width:820,height:760}});const errs=[];pg.on('pageerror',e=>errs.push('PAGE '+e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text());});
await pg.goto('file://'+TMP);await pg.waitForTimeout(400);
const log=await pg.evaluate(()=>{const out={};const press=k=>{pressed[k]=1;pressedT[k]=performance.now();};const clearKeys=()=>{for(const k in keys)keys[k]=0;for(const k in pressed)pressed[k]=0;};
  // 1. full screen is the default: a fresh options record turns fill mode on at load
  localStorage.removeItem('marshmallow-quest-opts');G.opts={timer:false,cooling:'normal'};loadOpts();out.defaultOn=G.opts.full===true;out.fillOn=document.body.classList.contains('fill')&&fullOn();
  out.stripHidden=getComputedStyle(document.getElementById('top')).display==='none';out.noFrame=getComputedStyle(cv).borderTopWidth==='0px';out.fillsWindow=cv.clientHeight>=innerHeight*0.85&&cv.clientWidth>=W*3;
  G.menuPage='screen';out.labelOn=menuItems().some(i=>i.id==='full'&&i.label==='FULL SCREEN: ON');
  // 2. toggling off leaves fill mode, saves the option, and the frame comes back
  toggleFullscreen();out.off=!fullOn()&&G.opts.full===false&&JSON.parse(localStorage.getItem('marshmallow-quest-opts')).opts.full===false;out.labelOff=menuItems().some(i=>i.id==='full'&&i.label==='FULL SCREEN: OFF');out.frameBack=getComputedStyle(cv).borderTopWidth!=='0px'&&getComputedStyle(document.getElementById('top')).display!=='none';G.menuPage='main';
  // 3. toggling on asks the browser for real full screen, and falls back to fill mode when that is refused
  let calls=0;document.documentElement.requestFullscreen=()=>{calls++;return Promise.reject(new Error('refused'));};toggleFullscreen();out.asked=calls===1&&G.opts.full===true;
  // 4. the first key press upgrades fill mode to real full screen once, never twice
  G.fsAsked=false;dispatchEvent(new KeyboardEvent('keydown',{code:'KeyZ'}));keys.a=0;out.gestureAsks=calls===2&&G.fsAsked===true;dispatchEvent(new KeyboardEvent('keydown',{code:'KeyZ'}));keys.a=0;out.onlyOnce=calls===2;
  G.opts.full=false;G.fsAsked=false;dispatchEvent(new KeyboardEvent('keydown',{code:'KeyZ'}));keys.a=0;out.offNoAsk=calls===2;G.opts.full=true;
  // 5. a gamepad stick moves the title menu like a d-pad, repeats while held, and releases cleanly
  const pad={connected:true,buttons:Array.from({length:17},()=>({pressed:false})),axes:[0,0,0,0]};navigator.getGamepads=()=>[pad];G.scene='title';G.menuPage='main';G.menu=0;checkSave();clearKeys();
  pad.axes=[0,1];pollGamepad();out.stickDown=pressed.down===1&&keys.down===1;step();out.menuMoved=G.menu===1;
  pollGamepad();out.noDouble=!pressed.down;gp.dirT=performance.now()-1000;pollGamepad();out.repeats=pressed.down===1;step();out.menuMovedAgain=G.menu===2;
  pad.axes=[0,0.2];pollGamepad();out.released=!gp.dir&&keys.down===0;pad.axes=[-1,0];pollGamepad();out.stickLeft=pressed.left===1&&keys.left===1&&keys.down===0;clearKeys();pad.axes=[0,0];pollGamepad();
  // 6. a stick push also answers a yes/no choice
  G.scene='play';loadMap('overworld',24,36,1);G.ents=[];ask('Stick?',['No','Yes'],()=>{});pad.axes=[0,1];pollGamepad();step();out.choiceMoved=!!G.choice&&G.choice.idx===1;pad.axes=[0,0];pollGamepad();G.choice=null;
  return out;});
await pg.waitForTimeout(50);Object.assign(log,await pg.evaluate(()=>({fellBack:document.body.classList.contains('fill')})));
await pg.evaluate(()=>{G.scene='title';G.menuPage='screen';G.menu=1;render();});await pg.waitForTimeout(60);await pg.screenshot({path:'/tmp/mq_v32_fill.png'});
log.errs=errs;console.log(JSON.stringify(log,null,1));await b.close();fs.unlinkSync(TMP);const ok=Object.entries(log).every(([k,v])=>k==='errs'?v.length===0:v===true);if(!ok){console.log('FAILED');process.exit(1);}})().catch(e=>{console.log('FAILED',e.message);process.exit(1);});
