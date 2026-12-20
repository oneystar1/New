// Sprite sheet tool for Marshmallow Quest. The inline row-string sprites in src/02-art.js and src/07-enemies-00-sprites.js are the
// source of truth for the build; this tool turns them into editable text sheets and back, and renders a contact sheet.
//   node tools/sprites_mq.mjs export [--out DIR]   write one NAME.txt per sprite (frames separated by a blank line)
//   node tools/sprites_mq.mjs import [--in DIR]    read the sheets and rewrite changed row arrays in 02-art.js
//   node tools/sprites_mq.mjs list                 print every sprite with frame count and size
//   node tools/sprites_mq.mjs sheet [--png FILE]   render every sprite at 3x into a PNG (needs the built index.html)
//   node tools/sprites_mq.mjs tiles [--png FILE]   render every tile the painter knows (plain, animated frame, fully masked) at 3x into a PNG
import fs from 'fs';import path from 'path';import {createRequire} from 'module';const requireCjs=createRequire(import.meta.url);
const root=path.join(new URL('.',import.meta.url).pathname,'..');export const ART_FILES=['marshmallow-quest/src/02-art.js','marshmallow-quest/src/07-enemies-00-sprites.js'].map(f=>path.join(root,f));const DEF_DIR=path.join(root,'marshmallow-quest/art/sprites');
const args=process.argv.slice(2);const cmd=args[0]||'list';const opt=(k,d)=>{const i=args.indexOf(k);return i>=0?args[i+1]:d;};
// ---- parse: every spr([ ... ]) literal, owned by the nearest preceding const NAME= ----
export function parseSprites(src){const sites=[];const re=/spr\(\s*\[/g;let m;const owners=[...src.matchAll(/const ([A-Za-z_][A-Za-z0-9_]*)=/g)];
  while((m=re.exec(src))){const open=src.indexOf('[',m.index);let i=open+1;const rows=[];
    while(i<src.length){const ch=src[i];if(ch===']'){break;}if(ch==="'"){const j=src.indexOf("'",i+1);if(j<0)throw new Error('unterminated row at '+i);rows.push(src.slice(i+1,j));i=j+1;continue;}if(/[\s,]/.test(ch)){i++;continue;}throw new Error('unexpected '+JSON.stringify(ch)+' at '+i);}
    const close=i;let owner=null;for(const o of owners){if(o.index<m.index)owner=o;else break;}if(!owner)throw new Error('sprite without owner at '+m.index);
    const name=owner[1];const frame=sites.filter(s=>s.name===name).length;sites.push({name,frame,rows,start:open,end:close+1});}
  return sites;}
function sheets(sites){const out={};for(const s of sites){(out[s.name]=out[s.name]||[]).push(s);}return out;}
function toText(name,frames){const w=Math.max(...frames.flatMap(f=>f.rows.map(r=>r.length)));const h=frames[0].rows.length;return '# '+name+'  frames:'+frames.length+'  size:'+w+'x'+h+'\n# one character per pixel; . is transparent; frames are separated by a blank line\n\n'+frames.map(f=>f.rows.join('\n')).join('\n\n')+'\n';}
function fromText(txt){const lines=txt.split(/\r?\n/).filter(l=>!l.startsWith('#'));const frames=[];let cur=[];for(const l of lines){if(l.trim()===''){if(cur.length){frames.push(cur);cur=[];}}else cur.push(l);}if(cur.length)frames.push(cur);return frames;}
function literal(rows){const per=rows[0].length>16?5:8;const chunks=[];for(let i=0;i<rows.length;i+=per)chunks.push(rows.slice(i,i+per).map(r=>"'"+r+"'").join(','));return '['+chunks.join(',\n')+']';}
export function importSheets(src,dir,quiet){const sites=parseSprites(src);const byName=sheets(sites);let changed=0;const edits=[];
  for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.txt')).sort()){const name=f.slice(0,-4);const frames=fromText(fs.readFileSync(path.join(dir,f),'utf8'));const js=byName[name];if(!js){if(!quiet)console.warn('no sprite named '+name+' in this file, skipped');continue;}
    if(frames.length!==js.length){console.warn(name+': sheet has '+frames.length+' frames, code has '+js.length+', skipped');continue;}
    frames.forEach((rows,i)=>{const site=js[i];if(rows.join('\n')!==site.rows.join('\n')){edits.push({start:site.start,end:site.end,text:literal(rows)});changed++;}});}
  edits.sort((a,b)=>b.start-a.start);let out=src;for(const e of edits)out=out.slice(0,e.start)+e.text+out.slice(e.end);return {src:out,changed};}
export function importAll(dir){let changed=0;for(const f of ART_FILES){const r=importSheets(fs.readFileSync(f,'utf8'),dir,true);if(r.changed){fs.writeFileSync(f,r.src);changed+=r.changed;}}return changed;}
if(process.argv[1]&&process.argv[1].endsWith('sprites_mq.mjs')){const sites=[];for(const f of ART_FILES){for(const s of parseSprites(fs.readFileSync(f,'utf8')))sites.push(Object.assign(s,{file:f}));}const byName=sheets(sites);
  if(cmd==='list'){for(const n in byName){const f=byName[n];console.log(n.padEnd(12)+f.length+' frame'+(f.length>1?'s':'')+'  '+Math.max(...f[0].rows.map(r=>r.length))+'x'+f[0].rows.length);}console.log(Object.keys(byName).length+' sprites, '+sites.length+' frames');}
  else if(cmd==='export'){const dir=opt('--out',DEF_DIR);fs.mkdirSync(dir,{recursive:true});for(const n in byName)fs.writeFileSync(path.join(dir,n+'.txt'),toText(n,byName[n]));console.log('wrote '+Object.keys(byName).length+' sheets to '+path.relative(process.cwd(),dir));}
  else if(cmd==='import'){const dir=opt('--in',DEF_DIR);const n=importAll(dir);console.log(n+' frame(s) updated'+(n?'; run npm run build:mq':''));}
  else if(cmd==='tiles'){const png=opt('--png',path.join(root,'marshmallow-quest/art/tiles.png'));const src=fs.readFileSync(path.join(root,'marshmallow-quest/src/03-tiles.js'),'utf8');
    const chars=[...new Set([...src.matchAll(/case '(.)':/g)].map(m=>m[1]))];const {chromium}=requireCjs('playwright');const os=await import('os');const tmp=path.join(os.tmpdir(),'mq-tiles-'+process.pid+'.html');
    fs.writeFileSync(tmp,'<!doctype html><html><head><meta charset="utf-8"></head><body>'+fs.readFileSync(path.join(root,'marshmallow-quest/index.html'),'utf8')+'</body></html>');const b=await chromium.launch();const pg=await b.newPage();await pg.goto('file://'+tmp);await pg.waitForTimeout(300);
    const data=await pg.evaluate((chars)=>{const S=3,cell=16*S+6,cols=8,rowH=cell*3+18;const rows=Math.ceil(chars.length/cols);const c=document.createElement('canvas');c.width=cols*(cell+10)+10;c.height=rows*rowH+10;const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.fillStyle='#2a1a2c';x.fillRect(0,0,c.width,c.height);x.font='10px monospace';x.textBaseline='top';
      chars.forEach((ch,k)=>{const cx=10+(k%cols)*(cell+10),cy=10+Math.floor(k/cols)*rowH;x.fillStyle='#ffb347';x.fillText(JSON.stringify(ch),cx,cy);[[0,0],[0,1],[15,0]].forEach(([mask,fr],i)=>{let img=null;try{img=tile(ch,mask,fr,0);}catch(e){}if(img)x.drawImage(img,cx,cy+14+i*cell,16*S,16*S);});});return c.toDataURL();},chars);
    await b.close();fs.unlinkSync(tmp);fs.writeFileSync(png,Buffer.from(data.split(',')[1],'base64'));console.log('wrote '+png+' ('+chars.length+' tiles)');}
  else if(cmd==='sheet'){const png=opt('--png',path.join(root,'marshmallow-quest/art/sheet.png'));const {chromium}=requireCjs('playwright');const os=await import('os');const tmp=path.join(os.tmpdir(),'mq-sheet-'+process.pid+'.html');
    fs.writeFileSync(tmp,'<!doctype html><html><head><meta charset="utf-8"></head><body>'+fs.readFileSync(path.join(root,'marshmallow-quest/index.html'),'utf8')+'</body></html>');const b=await chromium.launch();const pg=await b.newPage();await pg.goto('file://'+tmp);await pg.waitForTimeout(300);
    const data=await pg.evaluate((names)=>{const S=3,pad=6;const items=names.map(n=>{let v=null;try{v=eval(n);}catch(e){}const fr=Array.isArray(v)?v:v?[v]:[];return {n,fr:fr.filter(c=>c&&c.width)};}).filter(i=>i.fr.length);
      const cols=6;const cellW=Math.max(...items.map(i=>i.fr.reduce((a,c)=>a+c.width*S+4,0)))+pad*2;const cellH=Math.max(...items.map(i=>Math.max(...i.fr.map(c=>c.height*S))))+22;const rows=Math.ceil(items.length/cols);
      const c=document.createElement('canvas');c.width=cols*cellW;c.height=rows*cellH;const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.fillStyle='#2a1a2c';x.fillRect(0,0,c.width,c.height);x.font='10px monospace';x.textBaseline='top';
      items.forEach((it,k)=>{const cx=(k%cols)*cellW,cy=Math.floor(k/cols)*cellH;x.fillStyle='#ffb347';x.fillText(it.n,cx+pad,cy+4);let ox=cx+pad;for(const f of it.fr){x.drawImage(f,ox,cy+16,f.width*S,f.height*S);ox+=f.width*S+4;}});return c.toDataURL();},Object.keys(byName));
    fs.mkdirSync(path.dirname(png),{recursive:true});fs.writeFileSync(png,Buffer.from(data.split(',')[1],'base64'));await b.close();fs.unlinkSync(tmp);console.log('wrote '+path.relative(process.cwd(),png));}
  else{console.error('unknown command '+cmd);process.exit(2);}}
