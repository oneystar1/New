const fs=require('fs');const os=require('os');const path=require('path');const {spawnSync}=require('child_process');
(async()=>{const root=path.join(__dirname,'../..');const log={};const tool=path.join(root,'tools/sprites_mq.mjs');const art=path.join(root,'marshmallow-quest/src/02-art.js');const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'mq-sprites-'));
  // 1. list finds every spr([ literal, grouped by constant
  const list=spawnSync('node',[tool,'list'],{encoding:'utf8'});log.lists=list.status===0&&/EMBER\s+2 frames\s+16x16/.test(list.stdout)&&/BOSS\s+2 frames\s+32x32/.test(list.stdout);
  const literals=['02-art.js','07-enemies-00-sprites.js'].reduce((n,f)=>n+(fs.readFileSync(path.join(root,'marshmallow-quest/src',f),'utf8').match(/spr\(\s*\[/g)||[]).length,0);const frames=+(list.stdout.match(/(\d+) frames$/m)||[])[1];log.countsMatch=frames===literals&&frames>60;
  // 2. export writes one sheet per sprite; a no-change import leaves the source untouched
  const ex=spawnSync('node',[tool,'export','--out',tmp],{encoding:'utf8'});log.exports=ex.status===0&&fs.readdirSync(tmp).filter(f=>f.endsWith('.txt')).length===+(list.stdout.match(/(\d+) sprites/)||[])[1];
  const before=fs.readFileSync(art,'utf8');const im=spawnSync('node',[tool,'import','--in',tmp],{encoding:'utf8'});log.roundTrip=im.status===0&&/^0 frame/.test(im.stdout)&&fs.readFileSync(art,'utf8')===before;
  // 3. editing a pixel in a sheet and importing rewrites exactly that frame (checked on a copy through the module API)
  const mod=await import('file://'+tool);const sheet=fs.readFileSync(path.join(tmp,'COIN.txt'),'utf8').split('\n');const idx=sheet.findIndex(l=>/^[^#\s]/.test(l));sheet[idx]=sheet[idx].replace(/^(.)/,c=>c==='.'?'K':'.');fs.writeFileSync(path.join(tmp,'COIN.txt'),sheet.join('\n'));
  const r=mod.importSheets(before,tmp,true);const sitesB=mod.parseSprites(before),sitesA=mod.parseSprites(r.src);log.oneFrameChanged=r.changed===1&&sitesA.length===sitesB.length&&sitesA.filter((s,i)=>s.rows.join()!==sitesB[i].rows.join()).length===1&&sitesA.find(s=>s.name==='COIN').rows[0]!==sitesB.find(s=>s.name==='COIN').rows[0];
  log.othersIntact=sitesA.filter(s=>s.name!=='COIN').every((s,i)=>s.rows.join()===sitesB.filter(x=>x.name!=='COIN')[i].rows.join());
  const chk=spawnSync('node',['--check','-'],{input:r.src,encoding:'utf8'});log.stillParses=chk.status===0;
  // 4. the committed sheets match the source, and the contact sheet exists
  const dir=path.join(root,'marshmallow-quest/art/sprites');log.committedSheets=fs.existsSync(dir)&&fs.readdirSync(dir).length===fs.readdirSync(tmp).length;log.committedCurrent=mod.ART_FILES.every(f=>mod.importSheets(fs.readFileSync(f,'utf8'),dir,true).changed===0);log.enemySheet=mod.parseSprites(fs.readFileSync(mod.ART_FILES[1],'utf8')).some(s=>s.name==='EMBER')&&!mod.parseSprites(before).some(s=>s.name==='EMBER');
  const png=path.join(root,'marshmallow-quest/art/sheet.png');log.sheetPng=fs.existsSync(png)&&fs.statSync(png).size>20000;
  fs.rmSync(tmp,{recursive:true,force:true});log.errs=[];console.log(JSON.stringify(log,null,1));const ok=Object.entries(log).every(([k,v])=>k==='errs'?v.length===0:v===true);if(!ok){console.log('FAILED');process.exit(1);}})().catch(e=>{console.log('FAILED',e.message);process.exit(1);});
