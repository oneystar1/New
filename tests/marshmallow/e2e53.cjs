// e2e53: weather pass: four kinds with a forecast (nextWeather, saved), fog on the coast and woods (overlay, wisps, monsters calm beyond 56px), hail on the Peaks and in the sky (stones with shadows, sting Puff and ground monsters, not flyers), deeper swamp mud in rain, the village weather stone, the pause stats rows
const {chromium}=require('playwright');const fs=require('fs');const os=require('os');const path=require('path');const TMP=os.tmpdir()+'/mq-'+process.pid+'.html';
(async()=>{const html='<!doctype html><html><head><meta charset="utf-8"></head><body>'+fs.readFileSync(process.argv[2]||path.join(__dirname,'../../marshmallow-quest/index.html'),'utf8')+'</body></html>';
  fs.writeFileSync(TMP,html);const browser=await chromium.launch();const page=await browser.newPage({viewport:{width:820,height:760}});
  const errs=[];page.on('pageerror',e=>errs.push('PAGE '+e.message));page.on('console',m=>{if(m.type()==='error')errs.push('CONSOLE '+m.text());});
  await page.goto('file://'+TMP);await page.waitForTimeout(400);
  const out=await page.evaluate(async()=>{const out={};const run=n=>{for(let i=0;i<n;i++)step();};
    window.__rnd=Math.random;if(G.demoOn)endDemo();G.scene='play';G.opts.attract=false;G.flags.sword=true;G.flags.spear=true;G.opts.festive=false;G.msg=null;
    // 1. the roll: four kinds, and the next one is picked ahead of time
    const seq=[0.1,0.3,0.45,0.9];let k=0;Math.random=()=>seq[k++%seq.length];
    out.picks=pickWeather()==='storm'&&pickWeather()==='fog'&&pickWeather()==='hail'&&pickWeather()==='clear';
    G.nextWeather=null;rollWeather();out.rollFirst=G.weather==='storm'&&G.nextWeather==='fog';rollWeather();out.rollNext=G.weather==='fog'&&G.nextWeather==='hail';
    rollWeather('clear');out.forced=G.weather==='clear'&&typeof G.nextWeather==='string';
    Math.random=()=>0.5;
    // 2. saved and loaded
    if(!G.lastHome)G.lastHome={map:'overworld',x:24,y:50};loadMap('overworld',24,50,1);G.trans=null;G.msg=null;G.nextWeather='hail';saveGame();const d=JSON.parse(localStorage.getItem(saveKey()));out.saved=!!d&&d.nextWeather==='hail';G.nextWeather=null;loadSave();out.loaded=G.nextWeather==='hail';
    // 3. fog: where it is, the overlay, the wisps, calm monsters
    rollWeather('fog');loadMap('coast',10,14,3);G.trans=null;G.msg=null;out.fogCoast=fogHere()&&!rainHere()&&!hailHere();
    G.amb=[];run(40);out.wisps=G.amb.some(a=>a.kind==='fog');
    const before=ctx.getImageData(0,0,1,1);render();out.fogDraw=(()=>{try{drawFog();return true;}catch(e){return false;}})();
    G.ents=[];const far=mkEnemy({kind:'ember',x:10,y:14});far.x=P.x+90;far.y=P.y;G.ents.push(far);far.state='chase';for(let i=0;i<30;i++)updateEnemy(far);out.fogCalmFar=far.state==='wander';
    const near=mkEnemy({kind:'ember',x:10,y:14});near.x=P.x+30;near.y=P.y;G.ents.push(near);near.state='wander';near.st=100;for(let i=0;i<30;i++)updateEnemy(near);out.fogSeesNear=near.state==='chase'||dist(near,P)<30;
    loadMap('house0',5,7,1);G.trans=null;G.msg=null;out.noFogInside=!fogHere();loadMap('peaks',42,18,2);G.trans=null;G.msg=null;out.noFogPeaks=!fogHere();
    // 4. hail: where it is, stones fall and land, sting Puff and a slime, not a bat
    rollWeather('hail');out.hailPeaks=hailHere()&&!fogHere()&&!blizzardHere();G.hail=[];run(60);out.stones=G.hail.length>0&&G.hail.every(h=>h.t>=0&&h.dur===40);
    P.cold=0;P.hurt=0;G.items.mitten=false;hailLand({x:P.x+5,y:P.y+5,t:40,dur:40});out.stingPuff=P.cold>0&&P.lastHurt&&/hail/.test(P.lastHurt.cause||'');
    G.ents=[];const sl=mkEnemy({kind:'snowslime',x:40,y:18});G.ents.push(sl);const hp0=sl.hp;hailLand({x:sl.x+sl.w/2,y:sl.y+sl.h/2,t:40,dur:40});out.stingSlime=sl.hp<hp0;
    const bt=mkEnemy({kind:'icebat',x:40,y:18});G.ents.push(bt);const bh=bt.hp;hailLand({x:bt.x+bt.w/2,y:bt.y+bt.h/2,t:40,dur:40});out.sparesBat=bt.hp===bh;
    render();out.hailDraw=true;
    loadMap('sky',9,26,3);G.trans=null;G.msg=null;out.hailSky=hailHere();rollWeather('clear');run(2);out.hailCleared=G.hail.length===0&&!hailHere();
    // 5. rain in the swamp: deeper mud
    loadMap('swamp',10,10);G.trans=null;G.msg=null;const mi=(()=>{for(let j=1;j<MAPS.swamp.h-1;j++)for(let i=1;i<MAPS.swamp.w-1;i++)if(MAPS.swamp.t[j][i]==='m')return [i,j];})();
    const mudSpeed=()=>{P.x=mi[0]*T+3;P.y=mi[1]*T+3;P.hop=0;P.ride=null;P.hurt=0;P.kb={x:0,y:0};if(G.toppings&&G.toppings.eq)G.toppings.eq.crust=null;keys.right=1;step();step();const x0=P.x;for(let i=0;i<6;i++)step();keys.right=0;return P.x-x0;};
    rollWeather('clear');const dry=mudSpeed();rollWeather('storm');const wet=mudSpeed();rollWeather('clear');out.deepMud=wet>0&&wet<dry*0.85;
    // 6. the weather stone in the village
    loadMap('overworld',27,50,1);G.trans=null;G.msg=null;const st=MAPS.overworld.objs.find(o=>o.type==='wstone');out.stone=!!st&&st.x===27&&st.y===49&&!!G.map.solidObj['27,49'];
    P.x=27*T+3;P.y=50*T+3;P.dir=1;rollWeather('fog');G.nextWeather='hail';G.dayT=1000;out.stoneTalk=interact()===true&&!!G.msg&&/FOG/.test(G.msg.lines.join(' '))&&/Hail by noon/.test(G.msg.lines.concat(G.msgQ.map(q=>q.t)).join(' '));G.msg=null;G.msgQ=[];
    G.dayT=9000;rollWeather('clear');G.nextWeather='storm';interact();out.stoneLater=!!G.msg&&/dry/.test(G.msg.lines.join(' '))&&/Storm by midnight/.test(G.msg.lines.concat(G.msgQ.map(q=>q.t)).join(' '));G.msg=null;G.msgQ=[];
    // 7. pause stats name the weather and the forecast
    G.weather='hail';G.nextWeather='fog';G.paused=true;G.pauseTab='stats';out.stats=(()=>{try{drawPauseStats();return true;}catch(e){return false;}})();G.paused=false;
    out.names=WEATHER_NAMES.hail==='hail'&&CAUSE_NAMES.hail==='hailstone';
    return out;});
  await page.evaluate(()=>{Math.random=window.__rnd;G.msg=null;G.msgQ=[];G.banner=null;rollWeather('fog');loadMap('coast',10,14,3);G.trans=null;G.msg=null;G.dayT=5000;for(let i=0;i<120;i++)step();G.msg=null;G.banner=null;render();});
  await page.screenshot({path:'/tmp/mq_v46_fog.png'});
  await page.evaluate(()=>{rollWeather('hail');loadMap('peaks',28,12,0);G.trans=null;G.msg=null;for(let i=0;i<100;i++)step();G.msg=null;G.banner=null;render();});
  await page.screenshot({path:'/tmp/mq_v46_hail.png'});
  await page.evaluate(()=>{rollWeather('storm');G.nextWeather='fog';loadMap('overworld',27,50,1);G.trans=null;G.msg=null;P.x=27*T+3;P.y=50*T+3;P.dir=1;for(let i=0;i<20;i++)step();G.msg=null;G.banner=null;interact();render();});
  await page.screenshot({path:'/tmp/mq_v46_stone.png'});
  const fails=Object.entries(out).filter(([k,v])=>v!==true);console.log(JSON.stringify(out,null,1));console.log('errs:',errs);
  if(fails.length||errs.length){console.log('FAILED',fails.map(f=>f[0]));process.exit(1);}console.log('OK');fs.unlinkSync(TMP);await browser.close();})();
