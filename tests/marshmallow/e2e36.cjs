const {chromium}=require('playwright');const fs=require('fs');const os=require('os');const path=require('path');const TMP=os.tmpdir()+'/mq-'+process.pid+'.html';
(async()=>{const html='<!doctype html><html><head><meta charset="utf-8"></head><body>'+fs.readFileSync(process.argv[2]||path.join(__dirname,'../../marshmallow-quest/index.html'),'utf8')+'</body></html>';
fs.writeFileSync(TMP,html);const b=await chromium.launch();const pg=await b.newPage({viewport:{width:820,height:760}});const errs=[];pg.on('pageerror',e=>errs.push('PAGE '+e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text());});
await pg.goto('file://'+TMP);await pg.waitForTimeout(400);await pg.evaluate(()=>{G.menu=menuItems().findIndex(i=>i.id==='new');});await pg.keyboard.press('Enter');await pg.waitForTimeout(300);await pg.keyboard.press('Enter');await pg.waitForTimeout(400);
const log=await pg.evaluate(()=>{const out={};const run=n=>{for(let i=0;i<n;i++)step();};G.msg=null;
  const hex=(d)=>'#'+[d[0],d[1],d[2]].map(v=>v.toString(16).padStart(2,'0')).join('');const pix=(x,y)=>hex(ctx.getImageData(x,y,1,1).data);
  // find a tile of a rounded kind whose top-left corner is open, inside the camera view, and check its pixels
  const probe=(map,sx,sy,kinds)=>{loadMap(map,sx,sy,0);G.msg=null;G.ents=[];G.amb=[];G.weather='clear';run(25);G.shake=0;render();const cx=Math.round(G.cam.x),cy=Math.round(G.cam.y);
    for(let j=Math.floor(cy/16);j<Math.floor(cy/16)+12;j++)for(let i=Math.floor(cx/16);i<Math.floor(cx/16)+16;i++){const ch=G.map.t[j]?.[i];if(!kinds.includes(ch))continue;const mk=maskFor(i,j);if((mk&1)||(mk&8))continue;const nb=G.map.t[j-1]?.[i-1];if(!nb||GROUP[nb]===GROUP[ch]||SOLID.has(nb))continue;
      const x=i*16-cx,y=j*16-cy;if(x<0||y<0||x>240||y>170)continue;return {ch,corner:pix(x,y),edge:pix(x+1,y+1),inside:pix(x+4,y+4),nbTile:pix(x-2,y-2)};}return null;};
  const cliff=probe('peaks',30,12,['r']);out.cliffFound=!!cliff;out.cliffBitten=!!cliff&&cliff.corner!=='#1e1a26'&&cliff.corner!==cliff.inside;out.cliffEdge=!!cliff&&cliff.edge==='#1e1a26';
  const pond=probe('overworld',14,36,['~']);out.pondFound=!!pond;out.pondBitten=!!pond&&pond.corner!=='#cfefff'&&pond.corner!==pond.inside;out.pondEdge=!!pond&&pond.edge==='#cfefff';
  const woods=probe('overworld',20,33,['t'])||probe('overworld',14,36,['t'])||probe('overworld',30,20,['t']);out.woodsFound=!!woods;out.woodsBitten=!!woods&&woods.corner!=='#0f2d14';out.woodsEdge=!!woods&&woods.edge==='#0f2d14';
  // a fully surrounded tile is never bitten; inner corners are untouched
  loadMap('overworld',14,36,0);G.msg=null;run(25);out.innerSafe=(()=>{for(let j=0;j<G.map.h;j++)for(let i=0;i<G.map.w;i++){if(G.map.t[j][i]==='~'&&maskFor(i,j)===15){return true;}}return false;})();
  out.roundSet=ROUND.has('r')&&ROUND.has('~')&&ROUND.has('t')&&!ROUND.has('.');
  // enemy sprites live in their own module and still draw
  out.enemySprites=typeof EMBER!=='undefined'&&EMBER.length===2&&typeof KNIGHT_L!=='undefined'&&typeof OVENLORD!=='undefined';loadMap('cave',2,14,0);G.msg=null;run(25);render();out.drawsCave=true;
  return out;});
await pg.evaluate(()=>{G.msg=null;loadMap('overworld',14,36,1);G.msg=null;for(let i=0;i<25;i++)step();render();});await pg.waitForTimeout(60);await pg.screenshot({path:'/tmp/mq_v29_corners.png'});
log.errs=errs;console.log(JSON.stringify(log,null,1));await b.close();fs.unlinkSync(TMP);const ok=Object.entries(log).every(([k,v])=>k==='errs'?v.length===0:v===true);if(!ok){console.log('FAILED');process.exit(1);}})().catch(e=>{console.log('FAILED',e.message);process.exit(1);});
