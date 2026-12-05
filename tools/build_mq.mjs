// Builds marshmallow-quest/index.html from marshmallow-quest/src: head.html + <script> + every NN-*.js in order + </script> + tail.html.
// Usage: node tools/build_mq.mjs            writes index.html
//        node tools/build_mq.mjs --check    exits 1 if index.html is out of date
import fs from 'fs';import path from 'path';
const root=path.join(new URL('.',import.meta.url).pathname,'..','marshmallow-quest');const src=path.join(root,'src');const out=path.join(root,'index.html');
const mods=fs.readdirSync(src).filter(f=>/^\d\d-.*\.js$/.test(f)).sort();
const banner='// Built from src/ by tools/build_mq.mjs. Edit the modules in src/, not this file. Run: npm run build:mq\n';
const html=fs.readFileSync(path.join(src,'head.html'),'utf8')+'<script>\n'+banner+mods.map(m=>fs.readFileSync(path.join(src,m),'utf8')).join('')+'</script>\n'+fs.readFileSync(path.join(src,'tail.html'),'utf8');
if(process.argv.includes('--check')){const cur=fs.existsSync(out)?fs.readFileSync(out,'utf8'):'';if(cur!==html){console.error('index.html is out of date: run npm run build:mq');process.exit(1);}console.log('index.html is up to date ('+mods.length+' modules)');}
else{fs.writeFileSync(out,html);console.log('wrote '+path.relative(process.cwd(),out)+' from '+mods.length+' modules, '+html.length+' bytes');}
