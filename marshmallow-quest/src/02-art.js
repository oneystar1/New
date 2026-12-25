// ---------- pixel art helpers ----------
const PAL={'.':null,'K':'#1a0d12','W':'#fffaf0','w':'#efe0cc','g':'#d6b08a','b':'#8a5a2a','d':'#4a2a14',
  'X':'#5a0a14','R':'#c41e1e','r':'#ff3b1f','O':'#ff8c1a','Y':'#ffd23f','y':'#fff5a8',
  'S':'#a8a8c4','s':'#6a6a88','z':'#3c3c52','k':'#1e1e2c','M':'#d6a63a','m':'#f4d26a',
  'B':'#3e6fd8','L':'#8fc0ff','I':'#bfefff','i':'#ffffff','P':'#ff5aa5','p':'#ffb6d9','G':'#3fa34d','E':'#246b2e','C':'#7a2a2a','c':'#b03030','T':'#2a1a14'};
function spr(rows,pal=PAL){const h=rows.length,w=Math.max(...rows.map(r=>r.length));const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
  for(let j=0;j<h;j++)for(let i=0;i<rows[j].length;i++){const col=pal[rows[j][i]];if(col){x.fillStyle=col;x.fillRect(i,j,1,1);}}return c;}
function flipX(c){const o=document.createElement('canvas');o.width=c.width;o.height=c.height;const x=o.getContext('2d');x.translate(c.width,0);x.scale(-1,1);x.drawImage(c,0,0);return o;}

const CHEST=spr(['................','..KKKKKKKKKKKK..','.KbggggggggggbK.','.KbgggggggggbbK.','.KbbbbbbbbbbbbK.','.KKKKKKKKKKKKKK.','.KbbbbbKMMKbbbK.','.KbbbbbKmMKbbbK.',
'.KbbbbbbKKbbbbK.','.KddbbbbbbbbddK.','.KKKKKKKKKKKKKK.','..KKKKKKKKKKKK..','................','................','................','................']);
const CHEST_OPEN=spr(['................','................','..KKKKKKKKKKKK..','.KddddddddddddK.','.KKKKKKKKKKKKKK.','.KTTTTTTTTTTTTK.','.KTTTTTKMMKTTTK.','.KbbbbbKmMKbbbK.',
'.KbbbbbbKKbbbbK.','.KddbbbbbbbbddK.','.KKKKKKKKKKKKKK.','..KKKKKKKKKKKK..','................','................','................','................']);
const SWORD=spr(['.......K........','......KiK.......','......KiIK......','......KiIK......','......KiIK......','......KiIK......','......KiIK......','......KiIK......','......KiIK......','....KKKKKKKK....','....KMmmmmMK....','.....KKbbKK.....','......KbbK......','......KbbK......','.....KMMMMK.....','......KKKK......']);
const SPEAR=spr(['.......K........','......KLK.......','.....KLIBK......','.....KLIBK......','......KLK.......','.....KMmMK......','......KbK.......','......KbK.......','......KbK.......','......KbK.......','......KbK.......','......KbK.......','......KbK.......','......KbK.......','......KbK.......','.......K........']);
const JAR=spr(['................','.....KKKKKK.....','....KpPPPPpK....','....KPppppPK....','....KKKKKKKK....','...KWwWWWWwWK...','...KwpWWWWpwK...','...KWWWpWWWWK...','...KWWWWWWpWK...','...KwWpWWWWwK...','....KwWWWWwK....','.....KKKKKK.....','................','................','................','................']);
const CAGE_WOOD=spr(['.KKKKKKKKKKKKKK.','.KbggbggbggbggK.','.Kd..d..d..d..K.','.Kd..d..d..d..K.','.KKKKKKKKKKKKKK.','.Kd..d..d..d..K.','.Kd..d..d..d..K.','.Kd..d..d..d..K.',
'.KKKKKKKKKKKKKK.','.Kd..d..d..d..K.','.Kd..d..d..d..K.','.Kd..d..d..d..K.','.KKKKKKKKKKKKKK.','.Kd..d..d..d..K.','.KbbbbbbbbbbbbK.','.KKKKKKKKKKKKKK.']);
const FIREBALL=[spr(['..XX..','.XOrX.','XOYyOX','XOYYOX','.XrOX.','..XX..']),spr(['..XX..','.XrOX.','XOYYOX','XOyYOX','.XOrX.','..XX..'])];
const SIGN=spr(['................','..KKKKKKKKKKKK..','.KggggggggggggK.','.KgbbgbbbgbbggK.','.KggggggggggggK.','.KgbbbgbbgbbggK.','.KggggggggggggK.','..KKKKKKKKKKKK..','......KddK......','......KddK......','......KddK......','......KddK......','................','................','................','................']);
const BUSH=spr(['....KKKKKK......','..KKEGGGGEKK....','.KEGGGGGGGGEK...','.KGGGGGGGGGGK...','KEGGGEGGGGGGEK..','KGGGGGGGEGGGGK..','KEGGGGGGGGGGEK..','.KEGGGGEGGGEK...','..KKEEEEEEKK....','....KKKKKK......']);
const MUSHROOM=spr(['..KKKK..','.KrWrrK.','KrrrWrrK','KKKKKKKK','..KwwK..','..KwwK..','..KKKK..']);
const BLOCK=spr(['KKKKKKKKKKKKKKKK','KSSSSSSSSSSSSSsK','KSssssssssssssskK','KSsSSSSSSSSSSsk','KSsSssssssssSsk','KSsSsKKKKKKsSsk','KSsSsKssssKsSsk','KSsSsKsMMsKsSsk','KSsSsKsMMsKsSsk','KSsSsKssssKsSsk','KSsSsKKKKKKsSsk','KSsSssssssssSsk','KSsSSSSSSSSSSsk','KSsssssssssssskK','KkkkkkkkkkkkkkkK','KKKKKKKKKKKKKKKK'].map(r=>r.padEnd(16,'K')));
const DONUT=spr(['................','................','....KKKKKKKK....','...KMmmmmmmMK...','..KMmPmmmmPmMK..','..KmmmKKKKmmmK..','..KMmPK..KmPMK..','..KmmmK..KmmmK..','..KMmmKKKKmPMK..','..KmPmmmmmmmmK..','...KMmmPmmmMK...','....KKKKKKKK....','................','................','................','................']);
const SPRINKLE=spr(['......KK........','.....KmMK.......','....KmMMK.......','...KmMMK........','..KmMMK.........','..KMMK..........','...KK...........']);
const BRAZIER=spr(['................','................','................','................','................','................','..KKKKKKKKKKKK..','.KzSSSSSSSSSSzK.','.KzzzzzzzzzzzzK.','..KKzzzzzzzzKK..','....KzSSSSzK....','....KzzzzzzK....','...KzzzzzzzzK...','..KzSSSSSSSSzK..','..KKKKKKKKKKKK..','................']);
const VENT=spr(['KKKKKKKKKKKKKKKK','KzzzzzzzzzzzzzzK','KzkkkkkkkkkkkkzK','KzkzzzzzzzzzzkzK','KzkzKKKKKKKKzkzK','KzkzKkkkkkkKzkzK','KzkzKkKKKKkKzkzK','KzkzKkKzzKkKzkzK','KzkzKkKzzKkKzkzK','KzkzKkKKKKkKzkzK','KzkzKkkkkkkKzkzK','KzkzKKKKKKKKzkzK','KzkzzzzzzzzzzkzK','KzkkkkkkkkkkkkzK','KzzzzzzzzzzzzzzK','KKKKKKKKKKKKKKKK']);
const LEAF=[spr(['.GG','GEG','GG.']),spr(['MmM','mM.','...']),spr(['.Yy','Yy.','...'])];

const COMPASS=spr(['................','.....KKKKKK.....','...KKMmmmmMKK...','..KMmWWWWWWmMK..','..KmWWWrWWWWmK..','.KMWWWWrWWWWWMK.','.KmWWWWrWWWWWmK.','.KmWWrrKrrWWWmK.','.KmWWWWBWWWWWmK.','.KMWWWWBWWWWWMK.','..KmWWWBWWWWmK..','..KMmWWWWWWmMK..','...KKMmmmmMKK...','.....KKKKKK.....','................','................']);
const MITTEN=spr(['................','....KKKKK.......','...KPppppK......','..KPppppppK.....','..KPppppppK.....','.KKPppppppK.....','KPpKppppppK.....','KPppppppppK.....','.KKKKKKKKKK.....','..KWWWWWWK......','..KWwwwwWK......','..KKKKKKKK......','................','................','................','................']);
const COIN=[spr(['..KKKK..','.KmMMmK.','KmMPPMmK','KMPmmPMK','KMPmmPMK','KmMPPMmK','.KmMMmK.','..KKKK..']),spr(['...KK...','..KmMK..','..KMPK..','..KMmK..','..KMmK..','..KMPK..','..KmMK..','...KK...'])];
const FROST=spr(['................','.....KKKKKK.....','....KLIIIILK....','....KIiiiiIK....','....KKKKKKKK....','...KBLLLLLLBK...','...KLBLLLLBLK...','...KLLLiLLLLK...','...KLLLLLLiLK...','...KLBLiLLLBK...','....KLLLLLLK....','.....KKKKKK.....','................','................','................','................']);
const SEAL=spr(['....KKKKKKKK....','...KMmmmmmmMK...','..KMmWWWWWWmMK..','.KMmWwWWWWwWmMK.','.KmWWWKWWKWWWmK.','.KmWWWWWWWWWWmK.','.KmWWWWKKWWWWmK.','.KMmWWWWWWWWmMK.','..KMmWWWWWWmMK..','...KMmmmmmmMK...','....KKKKKKKK....','......KMMK......','.....KMmmMK.....','.....KMmmMK.....','......KKKK......','................']);
const ASH=spr(['................','................','................','................','................','................','.....zz.zz......','...zzkkzkkzz....','..zkkkzkkkkkz...','..zkkkkkkkkkz...','...zzkkkkkzz....','.....zzzzz......','................','................','................','................']);
const CAMPFIRE=spr(['................','................','................','................','................','................','................','................','................','.....dbbdbbd....','..dbbbbbbbbbbd..','.dbbdbbbbbbbbbd.','..d.dbbdbbd.d...','....d..d..d.....','................','................']);
const SHELF=spr(['KKKKKKKKKKKKKKKK','KbggggggggggggbK','KbbbbbbbbbbbbbbK','KKKKKKKKKKKKKKKK','....Kd....dK....','....Kd....dK....','....Kd....dK....','................','................','................','................','................','................','................','................','................']);
const PEDESTAL=spr(['................','................','....KKKKKKKK....','...KSSSSSSSSK...','...KSsssssssK...','...KKKKKKKKKK...','....KssSSssK....','....KssSSssK....','....KssSSssK....','....KssSSssK....','...KsSSSSSSsK...','..KzzzzzzzzzzK..','..KKKKKKKKKKKK..','................','................','................']);
const LAMP=spr(['......KK........','.....KMMK.......','....KKKKKK......','....KyYYyK......','....KYyyYK......','....KyYYyK......','....KKKKKK......','.....KzzK.......','................','................','................','................','................','................','................','................']);
const BED=spr(['KKKKKKKKKKKKKKKK','KbWWWWWWWWWWWWbK','KbWWWWWWWWWWWWbK','KbKKKKKKKKKKKKbK','KbccccccccccccbK','KbCCccccccccCCbK','KbccccccccccccbK','KbccccccccccccbK','KbccccccccccccbK','KbccccccccccccbK','KbCCccccccccCCbK','KbccccccccccccbK','KbccccccccccccbK','KbbbbbbbbbbbbbbK','KKKKKKKKKKKKKKKK','Kd............dK']);
const CRYSTAL=spr(['.......KK.......','......KIiK......','.....KLIiIK.....','.....KLIILK.....','....KBLILIBK....','....KBLLLLBK....','....KBBLLBBK....','.....KBBBBK.....','......KKKK......','................','................','................','................','................','................','................']);

// Marshmallow body drawn procedurally so it can toast from white to brown to char.
function toastColor(t){const stops=[[255,250,240],[255,226,186],[222,166,84],[132,74,26],[38,20,16]];
  const s=Math.min(3.999,Math.max(0,t)*4),i=Math.floor(s),f=s-i;const a=stops[i],b=stops[i+1];
  return `rgb(${a[0]+(b[0]-a[0])*f|0},${a[1]+(b[1]-a[1])*f|0},${a[2]+(b[2]-a[2])*f|0})`;}
function shade(c,k){const m=c.match(/\d+/g).map(Number);return `rgb(${Math.min(255,m[0]*k)|0},${Math.min(255,m[1]*k)|0},${Math.min(255,m[2]*k)|0})`;}
// dir: 0 down,1 up,2 left,3 right. frame: walk phase 0..3. mood: 'ok','sad','happy','hurt'. squish: -2..2 vertical breathing offset
// walk cycle: [feet offset, bob] per frame; six frames read as step, pass, step, pass with a bob on the passes
const WALK=[[0,0],[1,1],[2,0],[0,0],[-1,1],[-2,0]];
function drawMallow(x,y,dir,frame,toast,mood='ok',squish=0,tint){
  let col=toastColor(toast);if(tint==='soggy'){const m=col.match(/\d+/g).map(Number);col=`rgb(${m[0]*0.7|0},${m[1]*0.82|0},${Math.min(255,m[2]*1.05+30)|0})`;}
  else if(tint==='frozen'){const m=col.match(/\d+/g).map(Number);col=`rgb(${Math.min(255,m[0]*0.85+20)|0},${Math.min(255,m[1]*0.95+20)|0},255)`;}
  const dark=shade(col,0.78),hi=shade(col,1.08),out=tint==='soggy'?'#2a3050':tint==='frozen'?'#2a4a7a':'#3a2420';
  x=Math.round(x);const wf=WALK[((frame%6)+6)%6];y=Math.round(y)+wf[1];const sq=Math.round(squish);
  const r=(c,i,j,w,h)=>{ctx.fillStyle=c;ctx.fillRect(x+i,y+j,w,h);};
  const fl=wf[0];r(out,4+fl,13,3,2);r(out,9-fl,13,3,2);r('#6b3a22',5+fl,13,1,1);r('#6b3a22',10-fl,13,1,1);
  // body (squish lowers the top edge and widens slightly)
  const top=sq;const ex=sq>0?1:0;
  r(out,4-ex,top,8+ex*2,1);r(out,3-ex,top+1,10+ex*2,1);r(out,2-ex,top+2,12+ex*2,11-top);r(out,3,12,10,1);
  r(col,4-ex,top+1,8+ex*2,1);r(col,3-ex,top+2,10+ex*2,10-top);r(col,4,12,8,1);
  r(dark,11+ex,top+3,2,9-top);r(dark,4,11,8,1);r(dark,10,top+2,2,1);
  r(hi,4-ex,top+2,4,1);r(hi,3-ex,top+3,1,4);r('#ffffff88',5-ex,top+3,2,1);
  if(toast>0.55){r(shade(col,0.6),6,9,2,1);r(shade(col,0.6),9,5,1,2);r(shade(col,0.6),4,7,1,1);}
  const ey=5+Math.max(0,sq);
  if(dir===0){
    if(mood==='hurt'){r(out,5,ey,1,1);r(out,6,ey+1,1,1);r(out,5,ey+2,1,1);r(out,10,ey,1,1);r(out,9,ey+1,1,1);r(out,10,ey+2,1,1);r(out,6,ey+5,4,1);r(out,5,ey+4,1,1);r(out,10,ey+4,1,1);}
    else{r(out,5,ey,2,3);r(out,9,ey,2,3);r('#fff',5,ey,1,1);r('#fff',9,ey,1,1);
      if(mood==='happy'){r(out,6,ey+4,4,1);r(out,5,ey+3,1,1);r(out,10,ey+3,1,1);}
      else if(mood==='sad'){r(out,6,ey+5,4,1);r(out,5,ey+6,1,1);r(out,10,ey+6,1,1);}
      else r(out,7,ey+4,2,1);}
    r('#ff9bb0aa',4,ey+3,1,1);r('#ff9bb0aa',11,ey+3,1,1);}
  else if(dir===2){if(mood==='hurt'){r(out,4,ey,1,1);r(out,5,ey+1,1,1);r(out,4,ey+2,1,1);}else{r(out,4,ey,2,3);r('#fff',4,ey,1,1);}r(out,4,ey+4,2,1);r('#ff9bb0aa',7,ey+3,1,1);}
  else if(dir===3){if(mood==='hurt'){r(out,11,ey,1,1);r(out,10,ey+1,1,1);r(out,11,ey+2,1,1);}else{r(out,10,ey,2,3);r('#fff',11,ey,1,1);}r(out,10,ey+4,2,1);r('#ff9bb0aa',8,ey+3,1,1);}
  else if(dir===4||dir===5){ // three-quarter view facing down-left or down-right: the face slides toward the near edge
    const o=dir===4?-1:1;if(mood==='hurt'){r(out,5+o,ey,1,1);r(out,6+o,ey+1,1,1);r(out,5+o,ey+2,1,1);r(out,10+o,ey,1,1);r(out,9+o,ey+1,1,1);r(out,10+o,ey+2,1,1);r(out,6+o,ey+5,4,1);}
    else{r(out,5+o,ey,2,3);r(out,9+o,ey,2,3);r('#fff',5+o,ey,1,1);r('#fff',9+o,ey,1,1);if(mood==='happy'){r(out,6+o,ey+4,4,1);r(out,5+o,ey+3,1,1);r(out,10+o,ey+3,1,1);}else if(mood==='sad'){r(out,6+o,ey+5,4,1);}else r(out,7+o,ey+4,2,1);}
    r('#ff9bb0aa',dir===4?3:12,ey+3,1,1);}
  else if(dir===6||dir===7){ // three-quarter view facing away: back tuft and a sliver of one eye at the near edge
    r(dark,6+(dir===6?-1:1),top+4,4,1);const ex2=dir===6?3:12;r(out,ex2,ey,1,2);if(mood!=='hurt')r('#fff',ex2,ey,1,1);r('#ff9bb0aa',dir===6?4:11,ey+3,1,1);}
  else{r(dark,6,top+4,4,1);}
}
function drawShadow(x,y,w){ctx.fillStyle='rgba(0,0,0,0.28)';ctx.beginPath();ctx.ellipse(Math.round(x),Math.round(y),w/2,2.5,0,0,7);ctx.fill();}
// Donut house: 48x56 ring house with glaze, drips, sprinkles, arched door and a smoking chimney.
function festive(){if(G.opts&&G.opts.festive!=null)return !!G.opts.festive;const d=new Date();return (d.getMonth()===11&&d.getDate()>=20)||(d.getMonth()===0&&d.getDate()<=2);} // the village hangs lights from the twentieth of December to the second of January
function drawDonutHouse(x,y,style,t){
  const glaze=['#ff7fb0','#8ad7ff','#ffd36b','#c9a0ff','#eae2a6'][style],glazeD=['#d9548a','#4fa8e6','#d9a63a','#9a6fd9','#bdb26a'][style],ring='#dca45c',ringD='#a8713a',out='#3a2214';
  const sprin=['#fffaf0','#ff3b1f','#3fa34d','#3e6fd8','#ffd23f','#ff5aa5'];x=Math.round(x);y=Math.round(y);
  const ell=(c,cx,cy,rx,ry)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x+cx,y+cy,rx,ry,0,0,7);ctx.fill();};
  ctx.fillStyle='rgba(0,0,0,0.3)';ctx.fillRect(x+3,y+50,42,4);
  ell(out,24,32,25,23);ell(ringD,24,31,24,22);ell(ring,24,27,23,20);
  ell(out,24,21,22,15);ell(glazeD,24,22,21,14);ell(glaze,24,20,21,13);
  for(let i=0;i<10;i++){const h=3+((i*7)%4);ctx.fillStyle=glazeD;ctx.fillRect(x+3+i*4.6|0,y+30,3,h+1);ctx.fillStyle=glaze;ctx.fillRect(x+3+i*4.6|0,y+29,3,h);}
  ctx.fillStyle='#ffffff55';ctx.fillRect(x+8,y+11,8,2);ctx.fillRect(x+6,y+13,3,2);
  const rnd=seeded(style*7+1);for(let i=0;i<16;i++){ctx.fillStyle=sprin[i%6];const a=rnd()*6.28,rr=rnd()*9+3;const sx=x+24+Math.cos(a)*rr*1.9|0,sy=y+19+Math.sin(a)*rr|0;if(i%2)ctx.fillRect(sx,sy,3,1);else ctx.fillRect(sx,sy,1,3);}
  // door
  ctx.fillStyle=out;ctx.fillRect(x+18,y+27,12,25);ctx.fillRect(x+19,y+26,10,1);ctx.fillStyle='#2a1a14';ctx.fillRect(x+19,y+28,10,24);
  ctx.fillStyle='#6b3a22';ctx.fillRect(x+20,y+29,8,22);ctx.fillStyle='#8a5a2a';ctx.fillRect(x+21,y+30,2,20);ctx.fillRect(x+25,y+30,2,20);ctx.fillStyle='#ffd23f';ctx.fillRect(x+26,y+41,1,1);
  // windows
  for(const wx of [8,34]){ctx.fillStyle=out;ctx.fillRect(x+wx-1,y+25,7,7);ctx.fillStyle='#fff3a0';ctx.fillRect(x+wx,y+26,5,5);ctx.fillStyle='#8a5a2a';ctx.fillRect(x+wx+2,y+26,1,5);ctx.fillRect(x+wx,y+28,5,1);}
  // chimney and smoke
  ctx.fillStyle=out;ctx.fillRect(x+32,y+5,6,10);ctx.fillStyle='#8a5a2a';ctx.fillRect(x+33,y+6,4,9);ctx.fillStyle='#6b3a22';ctx.fillRect(x+33,y+6,4,1);
  for(let i=0;i<3;i++){const k=((t||0)/40+i*0.33)%1;ctx.fillStyle='rgba(255,255,255,'+(0.5-k*0.5)+')';ctx.fillRect(x+33+Math.sin(k*6+i)*3|0,y+3-k*12|0,4,3);}
  if(festive()){const L=['#ff3b1f','#3fa34d','#ffd23f','#3e6fd8','#ff5aa5'];ctx.fillStyle=out;ctx.fillRect(x+4,y+24,40,1);for(let i=0;i<8;i++){const on=((t||0)>>4)%2===i%2;ctx.fillStyle=on?L[i%5]:'#5a4a5c';ctx.fillRect(x+6+i*5,y+24,2,3);if(on){ctx.fillStyle='rgba(255,255,255,0.5)';ctx.fillRect(x+6+i*5,y+24,1,1);}}} // a string of lights around the holidays
}
function seeded(s){return()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff;};}
// Title logo: pixel letters with a fire gradient, dark outline and flames licking off the top.
let logoCache=null;
function drawLogo(cx,cy,t){if(!logoCache){const c=document.createElement('canvas');c.width=240;c.height=56;const x=c.getContext('2d');x.font='16px "Press Start 2P", monospace';x.textAlign='center';x.textBaseline='top';
    for(const[dx,dy]of[[-2,0],[2,0],[0,-2],[0,2],[-2,-2],[2,2],[-2,2],[2,-2],[0,3],[0,4],[2,4],[-2,4]]){x.fillStyle='#1a0d12';x.fillText('MARSHMALLOW',120+dx,4+dy);x.fillText('QUEST',120+dx,30+dy);}
    const g=x.createLinearGradient(0,4,0,22);g.addColorStop(0,'#fffaf0');g.addColorStop(0.55,'#fff0d0');g.addColorStop(1,'#e9c08a');x.fillStyle=g;x.fillText('MARSHMALLOW',120,4);
    const g2=x.createLinearGradient(0,30,0,48);g2.addColorStop(0,'#fff5a8');g2.addColorStop(0.4,'#ffd23f');g2.addColorStop(1,'#ff5a1f');x.fillStyle=g2;x.fillText('QUEST',120,30);
    x.fillStyle='#8a4a1a';x.fillRect(80,47,80,1);logoCache=c;}
  const f=(t>>3)&1;for(let i=0;i<5;i++){const fx=cx-36+i*18+(f?1:0),fy=cy+26-((t>>2)+i*3)%3;drawFlame(fx,fy-6,6,(f+i)&1,0.9);}
  ctx.drawImage(logoCache,cx-120,cy);}
