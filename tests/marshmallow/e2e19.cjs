const {chromium}=require('playwright');const fs=require('fs');const os=require('os');const path=require('path');const TMP=os.tmpdir()+'/mq-'+process.pid+'.html';
(async()=>{const html='<!doctype html><html><head><meta charset="utf-8"></head><body>'+fs.readFileSync(process.argv[2]||path.join(__dirname,'../../marshmallow-quest/index.html'),'utf8')+'</body></html>';
fs.writeFileSync(TMP,html);const b=await chromium.launch();const pg=await b.newPage({viewport:{width:820,height:760}});const errs=[];pg.on('pageerror',e=>errs.push('PAGE '+e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text());});
await pg.goto('file://'+TMP);await pg.waitForTimeout(400);await pg.evaluate(()=>{G.menu=menuItems().findIndex(i=>i.id==='new');});await pg.keyboard.press('Enter');await pg.waitForTimeout(300);await pg.keyboard.press('Enter');await pg.waitForTimeout(400);
const log=await pg.evaluate(()=>{const out={};const run=n=>{for(let i=0;i<n;i++)step();};G.flags.sword=true;G.flags.spear=true;G.msg=null;
  // 1. eight facings draw differently; gameplay facing stays four-way
  const hash=d=>{ctx.clearRect(0,0,24,24);drawMallow(4,4,d,0,0,'ok');const px=ctx.getImageData(0,0,24,24).data;let h=0;for(let i=0;i<px.length;i+=4)h=(h*31+px[i]+px[i+1]*3+px[i+2]*7+px[i+3])>>>0;return h;};
  const hs=[0,1,2,3,4,5,6,7].map(hash);out.eightDistinct=new Set(hs).size===8;
  loadMap('overworld',24,40,0);G.msg=null;G.ents=[];run(25);keys.left=1;keys.up=1;run(3);out.diagDir8=P.dir8===6&&(P.dir===2||P.dir===1)&&faceDir()===6;keys.left=0;keys.up=0;run(2);out.idleKeepsDiag=faceDir()===6;
  keys.right=1;keys.down=1;run(3);out.diagDR=P.dir8===5;keys.right=0;keys.down=0;run(2);keys.down=1;run(3);out.straightResets=P.dir8===0&&faceDir()===0;keys.down=0;
  P.dir=1;out.staleDiagIgnored=(()=>{P.dir8=5;P.dir8For=0;return faceDir()===1;})();P.atk=5;P.atkType='sword';P.dir8=4;P.dir8For=1;out.attackUsesFour=faceDir()===1;P.atk=0;
  // 2. death styles map by family and every one renders through its whole countdown without errors
  const mk=(kind,x,y)=>{const e=mkEnemy({kind,x,y});G.ents.push(e);return e;};G.ents=[];
  const fam={ember:'douse',blue:'douse',crumb:'douse',snowslime:'shatter',icebat:'shatter',gull:'feathers',jelly:'deflate',crab:'flip',snail:'flip'};
  out.styles=Object.entries(fam).every(([k,v])=>deathStyle(mkEnemy({kind:k,x:20,y:40}))===v);out.bossStyle=deathStyle(mkEnemy({kind:'toad',x:20,y:40}))==='boss'&&deathStyle(mkEnemy({kind:'boss',x:20,y:40}))==='boss';
  const kinds=['ember','snowslime','gull','jelly','crab','toad'];for(const k of kinds){G.ents=[];const e=mk(k,24,40);e.dead=k==='toad'?50:20;e.hurt=0;for(let i=0;i<22;i++){render();step();}}
  out.deathRenders=true;G.ents=[];
  // dying enemies still leave drops and vanish
  const e=mk('ember',24,40);e.dead=1;run(3);out.gone=!G.ents.includes(e);
  // 3. lightning: a flash fades over ten frames, respects reduced motion, and thunder is safe without audio
  rollWeather('storm');run(2);G.lightning=10;G.opts.flash='normal';out.flashBright=lightningAlpha()>0.4;G.opts.flash='reduced';out.flashSoft=lightningAlpha()<0.1;G.opts.flash='auto';render();const R=Math.random;Math.random=()=>0.5;run(12);Math.random=R;out.flashFades=G.lightning===0;out.thunderSafe=(()=>{try{audio.thunder();return true;}catch(e){return false;}})();
  // 4. puddles linger after the rain and dry out
  run(5);out.puddlesWhileRaining=puddlesHere()&&G.puddles.list.length>0;const pd=G.puddles.list[0];rollWeather('clear');out.lingers=G.puddles&&G.puddles.drying===900&&puddleAt(pd.x,pd.y)&&!rainHere();run(30);out.drying=G.puddles&&G.puddles.drying<900&&G.puddles.drying>0;render();
  G.puddles.drying=3;run(5);out.dried=!G.puddles&&!puddleAt(pd.x,pd.y);
  rollWeather('storm');run(3);out.reseeded=puddlesHere()&&G.puddles.drying===undefined;rollWeather('clear');run(1);rollWeather('storm');run(1);out.rainClearsDrying=puddlesHere()&&!G.puddles.drying;
  return out;});
await pg.evaluate(()=>{G.msg=null;G.ents=[];rollWeather('clear');loadMap('overworld',24,44,0);G.msg=null;for(let i=0;i<25;i++)step();const ks=['ember','snowslime','gull','jelly','crab'];ks.forEach((k,i)=>{const e=mkEnemy({kind:k,x:20+i*2,y:42});e.dead=14-i*2;G.ents.push(e);});P.dir=0;P.dir8=5;P.dir8For=0;render();});await pg.screenshot({path:'/tmp/mq_v17_deaths.png'});
await pg.evaluate(()=>{G.ents=[];const ds=[0,1,2,3,4,5,6,7];ctx.fillStyle='#17111c';ctx.fillRect(0,0,W,H);ds.forEach((d,i)=>{drawMallow(8+i*30,40,d,0,0,'ok');drawMallow(8+i*30,70,d,0,0.5,'happy');drawMallow(8+i*30,100,d,2,0.9,'hurt');});});await pg.screenshot({path:'/tmp/mq_v17_faces.png'});
log.errs=errs;console.log(JSON.stringify(log,null,1));await b.close();fs.unlinkSync(TMP);const ok=Object.entries(log).every(([k,v])=>k==='errs'?v.length===0:v===true);if(!ok){console.log('FAILED');process.exit(1);}})().catch(e=>{console.log('FAILED',e.message);process.exit(1);});
