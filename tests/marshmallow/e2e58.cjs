// e2e58: stick menus and saving: the stick keeps its direction through a diagonal wobble, releases below the dead band, repeats slowly then steadily; the touch stick shares the rule; Save game in the System tab writes the slot and says so; every save in play shows SAVED on the HUD and tips once; the help screen and quit prompt say where saves happen
const {chromium}=require('playwright');const fs=require('fs');const os=require('os');const path=require('path');const TMP=os.tmpdir()+'/mq-'+process.pid+'.html';
(async()=>{const html='<!doctype html><html><head><meta charset="utf-8"></head><body>'+fs.readFileSync(process.argv[2]||path.join(__dirname,'../../marshmallow-quest/index.html'),'utf8')+'</body></html>';
  fs.writeFileSync(TMP,html);const browser=await chromium.launch();const page=await browser.newPage({viewport:{width:820,height:760}});
  const errs=[];page.on('pageerror',e=>errs.push('PAGE '+e.message));page.on('console',m=>{if(m.type()==='error')errs.push('CONSOLE '+m.text());});
  await page.goto('file://'+TMP);await page.waitForTimeout(400);
  const out=await page.evaluate(async()=>{const out={};const run=n=>{for(let i=0;i<n;i++)step();};const press=k=>{pressed[k]=1;pressedT[k]=performance.now();};const skipCut=()=>{let g=0;while(G.cut&&g++<400){press('start');step();}};
    if(G.demoOn)endDemo();G.scene='play';G.opts.attract=false;G.flags.sword=true;G.flags.spear=true;G.msg=null;if(!G.lastHome)G.lastHome={map:'home',x:5,y:8};
    const clearP=()=>{for(const k in pressed)pressed[k]=0;};
    // 1. the stick keeps a held direction through a diagonal wobble
    const realNow=performance.now.bind(performance);let now=1000;performance.now=()=>now;
    const st={};clearP();stickDir(st,0,0.9);out.down=pressed.down===1&&st.dir==='down'&&keys.down===1;clearP();
    stickDir(st,0.75,0.7);out.wobbleHeld=st.dir==='down'&&!pressed.right&&!pressed.down;
    stickDir(st,0.7,0.75);out.wobbleHeld2=st.dir==='down'&&!pressed.right;
    stickDir(st,0.95,0.4);out.turns=st.dir==='right'&&pressed.right===1&&keys.down===0;clearP();
    stickDir(st,0.4,0);out.deadBandHolds=st.dir==='right'&&!pressed.right;stickDir(st,0.2,0);out.releases=st.dir===null&&keys.right===0;
    // 2. repeat: nothing before the first delay, then a steady slower rate
    clearP();stickDir(st,0,1);clearP();now+=300;stickDir(st,0,1);out.noEarlyRepeat=!pressed.down;now+=140;stickDir(st,0,1);out.firstRepeat=pressed.down===1;clearP();
    now+=100;stickDir(st,0,1);out.noQuickSecond=!pressed.down;now+=80;stickDir(st,0,1);out.steadyRepeat=pressed.down===1;clearP();stickDir(st,0,0);
    // 3. the choice menu stays put under a wobbling stick
    const pad={connected:true,buttons:Array.from({length:17},()=>({pressed:false})),axes:[0,0,0,0]};const gpOld=navigator.getGamepads;navigator.getGamepads=()=>[pad];
    loadMap('home',5,5,1);G.trans=null;G.msg=null;skipCut();ask('Wobble?',['One','Two','Three'],()=>{});gp.dir=null;clearP();
    pad.axes=[0,1];pollGamepad();step();const i1=G.choice.idx;for(let k=0;k<12;k++){now+=16;pad.axes=[k%2?0.72:0.6,k%2?0.69:0.8];pollGamepad();step();}out.choiceSteady=G.choice&&G.choice.idx===i1&&i1===1;
    pad.axes=[0,0];pollGamepad();G.choice=null;navigator.getGamepads=gpOld;performance.now=realNow;
    // 4. the touch stick shares the rule
    out.touchRule=axisDir(0.75,0.7,'down',Math.hypot(0.75,0.7))==='down'&&axisDir(0.9,0.4,'down',Math.hypot(0.9,0.4))==='right'&&axisDir(0.4,0,'right',0.4)==='right'&&axisDir(0.2,0,'right',0.2)===null&&axisDir(0.7,0.75,'right',1)==='right'&&axisDir(0.3,0.95,null,1)==='down';
    // 5. Save game in the System tab
    localStorage.removeItem(saveKey());G.hasSave=false;G.paused=true;G.pauseTab='system';const rows=systemRows();const si=rows.findIndex(r=>r.label==='Save game');out.saveRow=si===1;
    rows[si].act();const d=JSON.parse(localStorage.getItem(saveKey()));out.saved=!!d&&d.lastHome&&d.lastHome.map==='home'&&G.hasSave===true&&/Saved to slot/.test(G.saveNote)&&G.savedT===G.t;
    out.systemNote=(()=>{try{render();return true;}catch(e){return false;}})();
    out.quitText=(()=>{G.sysIdx=rows.findIndex(r=>/Quit/.test(r.label));rows[G.sysIdx].act();const ok=!!G.choice&&/saved first/.test(G.choice.title);G.choice=null;G.paused=false;return ok;})();
    // 6. every save in play shows SAVED on the HUD and tips once
    G.paused=false;G.flags.tip_save=false;G.savedT=null;run(2);G.banner=null;saveGame();out.hudSaved=G.savedT===G.t&&!!G.banner&&/Save game/.test(G.banner.text)&&G.flags.tip_save===true;
    out.hudDraw=(()=>{try{render();return true;}catch(e){return false;}})();G.banner=null;saveGame();out.tipOnce=!G.banner;run(120);out.hudFades=G.t-G.savedT>=110;
    // 7. the help screen lists where saves happen
    out.helpText=(()=>{const seen=[];const t0=text;window.text=(s,...r)=>{seen.push(String(s));return t0(s,...r);};try{G.help=true;drawHelp();}finally{window.text=t0;G.help=false;}return seen.some(s=>/Saves at doors/.test(s))&&seen.some(s=>/Save game/.test(s));})();
    return out;});
  await page.evaluate(()=>{G.paused=true;G.pauseTab='system';G.sysIdx=1;systemRows()[1].act();render();});
  await page.screenshot({path:'/tmp/mq_v51_save.png'});
  const fails=Object.entries(out).filter(([k,v])=>v!==true);console.log(JSON.stringify(out,null,1));console.log('errs:',errs);
  if(fails.length||errs.length){console.log('FAILED',fails.map(f=>f[0]));process.exit(1);}console.log('OK');fs.unlinkSync(TMP);await browser.close();})();
