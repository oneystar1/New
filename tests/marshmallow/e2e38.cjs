const {chromium}=require('playwright');const fs=require('fs');const os=require('os');const path=require('path');const TMP=os.tmpdir()+'/mq-'+process.pid+'.html';
(async()=>{const html='<!doctype html><html><head><meta charset="utf-8"></head><body>'+fs.readFileSync(process.argv[2]||path.join(__dirname,'../../marshmallow-quest/index.html'),'utf8')+'</body></html>';
fs.writeFileSync(TMP,html);const b=await chromium.launch();const pg=await b.newPage({viewport:{width:820,height:760}});const errs=[];pg.on('pageerror',e=>errs.push('PAGE '+e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text());});
await pg.goto('file://'+TMP);await pg.waitForTimeout(400);
const log=await pg.evaluate(()=>{const out={};const run=n=>{for(let i=0;i<n;i++)step();};const press=k=>{pressed[k]=1;pressedT[k]=performance.now();};const clearKeys=()=>{for(const k in keys)keys[k]=0;for(const k in pressed)pressed[k]=0;};
  Math.random=()=>0.5;G.scene='play';G.weather='clear';G.opts.attract=false;G.flags.sword=true;
  // 1. bindings: Shift sprints, C/L still roll, Sprint is on the keys page, pads map L3/R3
  out.shiftRuns=keyAction('ShiftLeft')==='run'&&keyAction('ShiftRight')==='run';out.cRolls=keyAction('KeyC')==='c'&&keyAction('KeyL')==='c';out.named=ACTION_NAMES.run==='Sprint';
  G.menuPage='keys';out.keysRow=menuItems().some(i=>i.id==='bind_run'&&/Sprint: ShiftL/.test(i.label));G.menuPage='main';
  // 2. sprinting on the village road is one and a half times walking speed
  const walk=(sprint,n)=>{loadMap('overworld',6,50,3);G.ents=[];G.msg=null;clearKeys();keys.right=1;keys.run=sprint?1:0;const x0=P.x;run(n);const d=P.x-x0;clearKeys();return d;};
  const dw=walk(false,40),ds=walk(true,40);out.walked=dw>35&&dw<50;out.sprinted=Math.abs(ds/dw-1.5)<0.08;out.sprintFlag=(()=>{loadMap('overworld',6,50,3);G.ents=[];clearKeys();keys.right=1;keys.run=1;run(3);const f=P.sprint;clearKeys();return f;})();
  out.sprintTip=!!G.flags.tip_sprint;out.sprintAnim=(()=>{loadMap('overworld',6,50,3);G.ents=[];clearKeys();keys.right=1;keys.run=1;P.anim=0;run(10);const a=P.anim;clearKeys();return a>=20;})();
  // 3. holding the roll button rolls first, then sprints; a tap only rolls
  loadMap('overworld',6,50,3);G.ents=[];clearKeys();P.rollCd=0;keys.right=1;keys.c=1;press('c');run(1);out.rollOnPress=P.roll>0;run(30);out.holdSprints=P.sprint===true;clearKeys();
  loadMap('overworld',6,50,3);G.ents=[];clearKeys();P.rollCd=0;keys.right=1;keys.c=1;press('c');run(1);keys.c=0;run(30);out.tapNoSprint=P.sprint===false;clearKeys();
  // 4. no walker spawns inside a tree, rock, lava or water on any map
  const FLY=new Set(['bat','icebat','gull','wisp','jelly','crumb']);const bad=[];for(const n of ['overworld','cave','coast','peaks','castle','wreck','grotto','sky','oven','glacier']){const m=MAPS[n];if(!m)continue;loadMap(n,m.spawn?m.spawn.x:2,m.spawn?m.spawn.y:2,0);for(const e of G.ents){if(FLY.has(e.kind)||e.boss)continue;const i=Math.floor((e.x+e.w/2)/T),j=Math.floor((e.y+e.h/2)/T);if(SOLID.has(m.t[j][i])&&m.t[j][i]!=='L')bad.push(n+':'+e.kind+'@'+i+','+j);}}out.spawnsFree=bad.length===0;if(bad.length)out.badSpawns=bad.join(' ');
  // 5. a knight behind a tree cluster walks around it instead of pressing into the trees
  loadMap('overworld',32,29,0);G.ents=[];const k=mkEnemy({kind:'knight',x:31,y:36});k.state='chase';G.ents.push(k);clearKeys();P.hurt=0;let best=1e9;const d0=dist(k,P);for(let i=0;i<700;i++){step();P.x=32*T+3;P.y=29*T+3;P.hurt=0;P.toast=0;best=Math.min(best,dist(k,P));if(best<24)break;}
  out.knightArrives=best<24;out.knightStart=d0>100;
  // a target standing on a solid tile (a sign) still gets a path that stops beside it
  out.pathBeside=(()=>{const p=findPath(31,36,31,29);return !!p&&p.length>5&&Math.abs(p[p.length-1].x-(31*T+8))+Math.abs(p[p.length-1].y-(29*T+8))===T;})();out.noPathThroughTrees=findPath(31,36,31,33)===null;
  // 6. the dead-end path south of the east road is now a squeeze gap into a nook with a jar
  const m=MAPS.overworld;out.gapTile=m.t[31][30]==='q'&&m.t[32][30]==='.'&&m.t[34][30]==='.'&&m.t[30][30]==='p';out.nookJar=m.objs.some(o=>o.type==='jar'&&o.x===30&&o.y===34);out.gapSign=m.objs.some(o=>o.type==='sign'&&o.x===31&&o.y===29&&/squeeze/.test(o.text));
  loadMap('overworld',30,30,0);G.ents=[];clearKeys();P.dir=0;out.squeezes=trySqueeze()===true;run(50);out.inNook=Math.floor((P.x+5)/T)===30&&Math.floor((P.y+5)/T)===32;
  P.dir=1;out.squeezesBack=trySqueeze()===true;run(50);out.backOut=Math.floor((P.y+5)/T)===30;
  // 7. the keys page still fits on the title screen with the new row
  G.scene='title';G.menuPage='keys';{const n=menuItems().length;const rh=n>9?10:11;const by=n>11?62:n>9?70:80;out.keysFit=by+18+12+n*rh<=H-8;}G.menuPage='main';
  return out;});
await pg.evaluate(()=>{G.scene='play';loadMap('overworld',30,29,0);G.ents=[];G.msg=null;for(let i=0;i<5;i++)step();render();});await pg.waitForTimeout(60);await pg.screenshot({path:'/tmp/mq_v31_nook.png'});
log.errs=errs;console.log(JSON.stringify(log,null,1));await b.close();fs.unlinkSync(TMP);const ok=Object.entries(log).every(([k,v])=>k==='errs'?v.length===0:k==='badSpawns'?true:v===true);if(!ok){console.log('FAILED');process.exit(1);}})().catch(e=>{console.log('FAILED',e.message);process.exit(1);});
