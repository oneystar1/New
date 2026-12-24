// ---------- auto-tiled terrain ----------
const SOLID=new Set(['t','~','r','R','#','L','H','D','@','B','q','P','Y','O','N','G']);
const FALL=new Set(['A']);
const GROUP={t:'t','~':'~',r:'r',R:'R','#':'#',c:'c',p:'p',L:'L',H:'H',s:'~',q:'t',P:'P',i:'i',Y:'Y',d:'d',C:'C',O:'O'};
const tileCache={};
function tileAt(i,j){const m=G.map;i=Math.max(0,Math.min(m.w-1,i));j=Math.max(0,Math.min(m.h-1,j));return m.t[j][i];}
function maskFor(i,j){const ch=tileAt(i,j),g=GROUP[ch];if(!g)return 0;let k=0;if(GROUP[tileAt(i,j-1)]===g)k|=1;if(GROUP[tileAt(i+1,j)]===g)k|=2;if(GROUP[tileAt(i,j+1)]===g)k|=4;if(GROUP[tileAt(i-1,j)]===g)k|=8;return k;}
// ---------- rounded outer corners: bite the corner out of cliffs, water, woods and clouds and show the terrain behind ----------
const ROUND=new Set(['r','R','~','s','t','C']);const NOTCH=[[0,0],[1,0],[2,0],[0,1],[0,2]];const NOTCH_EDGE=[[1,1],[2,1],[1,2]];
function roundCorners(i,j,ch,mk,x,y,frame){const N=mk&1,E=mk&2,S=mk&4,Wt=mk&8;const g=GROUP[ch];const out=ch==='t'?'#0f2d14':(ch==='~'||ch==='s')?'#cfefff':ch==='C'?'#aab6d8':'#1e1a26';
  const corners=[[!N&&!Wt,0,0,-1,-1,0,-1],[!N&&!E,15,0,1,-1,0,-1],[!S&&!Wt,0,15,-1,1,0,1],[!S&&!E,15,15,1,1,0,1]];
  for(const[open,cx,cy,dx,dy,fx,fy]of corners){if(!open)continue;let ni=i+dx,nj=j+dy;let nch=tileAt(ni,nj);if(GROUP[nch]===g||(SOLID.has(nch)&&!ROUND.has(nch))){ni=i+fx;nj=j+fy;nch=tileAt(ni,nj);}if(GROUP[nch]===g)continue;
    const nt=tile(nch,maskFor(ni,nj),frame,(ni*7+nj*13)%3);ctx.save();ctx.beginPath();for(const[px,py]of NOTCH)ctx.rect(x+(cx?cx-px:px),y+(cy?cy-py:py),1,1);ctx.clip();ctx.drawImage(nt,x,y);ctx.restore();
    ctx.fillStyle=out;for(const[px,py]of NOTCH_EDGE)ctx.fillRect(x+(cx?cx-px:px),y+(cy?cy-py:py),1,1);}}
function tile(ch,mask,frame,v){const key=ch+mask+frame+v;if(tileCache[key])return tileCache[key];
  const c=document.createElement('canvas');c.width=T;c.height=T;const x=c.getContext('2d');const rnd=seeded(ch.charCodeAt(0)*31+v*97+7);
  const px=(col,i,j,w=1,h=1)=>{x.fillStyle=col;x.fillRect(i,j,w,h);};
  const N=mask&1,E=mask&2,S=mask&4,Wt=mask&8;
  const grass=()=>{px('#58a84f',0,0,16,16);for(let i=0;i<10;i++)px('#4b9a45',rnd()*16|0,rnd()*16|0,2,1);for(let i=0;i<4;i++){const gx=rnd()*14|0,gy=rnd()*13|0;px('#6cc45e',gx,gy,1,2);px('#6cc45e',gx+2,gy+1,1,1);}};
  switch(ch){
    case '.':{ctx2(x,GRASS[v],{a:'#58a84f',b:'#4b9a45',c:'#6cc45e',d:'#3f8a3a'});break;}
    case 'f':{ctx2(x,GRASS[v],{a:'#58a84f',b:'#4b9a45',c:'#6cc45e',d:'#3f8a3a'});
      if(v===0){px('#2f7a35',3,8,10,6);px('#3f9a44',4,7,8,6);px('#5cb85a',5,6,3,2);px('#ff5aa5',4,9,2,2);px('#ffd23f',9,8,2,2);px('#fffaf0',7,11,2,2);}
      else if(v===1){px('#ff5aa5',3,4,2,2);px('#246b2e',4,6,1,3);px('#ffd23f',10,9,2,2);px('#246b2e',11,11,1,3);px('#fffaf0',12,3,2,2);px('#246b2e',13,5,1,2);}
      else{px('#3f9a44',2,3,1,4);px('#3f9a44',5,2,1,5);px('#3f9a44',8,4,1,4);px('#3f9a44',11,2,1,5);px('#3f9a44',14,3,1,4);px('#6cc45e',5,2,1,1);px('#6cc45e',11,2,1,1);}break;}
    case 't':{px('#1d5a26',0,0,16,16);px('#2e8a3c',2,2,12,12);for(let i=0;i<6;i++)px('#3fa34d',rnd()*14|0,rnd()*14|0,2,2);for(let i=0;i<3;i++)px('#6fd070',rnd()*14|0,rnd()*12|0,1,1);
      if(!N){px('#0f2d14',0,0,16,1);px('#5fcf6a',1,1,14,2);px('#8ae88a',3,1,4,1);}if(!Wt){px('#0f2d14',0,0,1,16);px('#4fb858',1,1,2,14);}
      if(!E){px('#0f2d14',15,0,1,16);px('#1d5a26',13,1,2,14);}if(!S){px('#0f2d14',0,15,16,1);px('#164a1e',1,12,14,3);px('#3a2214',6,11,4,5);px('#5a3a22',7,11,1,5);}
      if(!N&&!Wt)px('#0f2d14',0,0,2,2);if(!N&&!E)px('#0f2d14',14,0,2,2);if(!S&&!Wt)px('#0f2d14',0,14,2,2);if(!S&&!E)px('#0f2d14',14,14,2,2);break;}
    case '~':{px(frame?'#2b6fd6':'#3178e0',0,0,16,16);px('#8fc0ff',2+(frame?5:0),4,4,1);px('#8fc0ff',9-(frame?4:0),11,3,1);px('#4f93ff',5,8,2,1);
      if(!N){px('#cfefff',0,0,16,1);px('#5a9fff',0,1,16,1);}if(!S){px('#1b4fa8',0,15,16,1);px('#cfefff',0,14,16,1);}if(!Wt){px('#cfefff',0,0,1,16);px('#5a9fff',1,0,1,16);}if(!E){px('#cfefff',15,0,1,16);px('#5a9fff',14,0,1,16);}break;}
    case 'p':{ctx2(x,PATH[v],{a:'#d9b878',b:'#c9a868',c:'#e8cc90',d:'#b89858'});
      if(!N){px('#b9a060',0,0,16,1);px('#4b9a45',0,0,2,1);px('#4b9a45',7,0,2,1);px('#4b9a45',13,0,2,1);}if(!S){px('#b9a060',0,15,16,1);px('#4b9a45',3,15,2,1);px('#4b9a45',10,15,2,1);}
      if(!Wt){px('#b9a060',0,0,1,16);px('#4b9a45',0,4,1,2);px('#4b9a45',0,11,1,2);}if(!E){px('#b9a060',15,0,1,16);px('#4b9a45',15,2,1,2);px('#4b9a45',15,9,1,2);}break;}
    case 'r':case 'R':{const top=ch==='r'?'#9a9ab2':'#6a5668',topL=ch==='r'?'#b4b4ca':'#7f6a7e',topD=ch==='r'?'#7d7d96':'#55445a',face=ch==='r'?'#5e5e78':'#3e2f44',faceD=ch==='r'?'#46465c':'#2a1f2e',out='#1e1a26';
      px(top,0,0,16,16);for(let i=0;i<5;i++)px(topL,rnd()*14|0,rnd()*12|0,3,2);for(let i=0;i<4;i++)px(topD,rnd()*14|0,rnd()*14|0,2,1);px(topD,3+v*2,6,1,4);px(topD,4+v*2,9,3,1);
      if(!N){px(out,0,0,16,1);px(topL,0,1,16,1);}if(!Wt){px(out,0,0,1,16);px(topL,1,0,1,16);}if(!E){px(out,15,0,1,16);px(topD,14,0,1,16);}
      if(!S){px(face,0,8,16,8);for(let i=0;i<4;i++)px(faceD,1+i*4+(v%2),9,1,6);px(faceD,0,14,16,1);px(out,0,15,16,1);px(topD,0,8,16,1);}break;}
    case '#':{if(!S){px('#5a4860',0,0,16,16);for(let j=0;j<4;j++)for(let i=0;i<3;i++){const off=(j%2)*6;px('#8c7890',((i*8+off)%16),j*4+1,6,2);px('#a89aac',((i*8+off)%16),j*4+1,6,1);}px('#2d2436',0,15,16,1);px('#2d2436',0,0,16,1);}
      else{px('#3a3344',0,0,16,16);px('#443c50',1,1,14,14);px('#2d2436',8,1,1,14);px('#2d2436',1,8,14,1);px('#4d4560',2,2,5,5);px('#4d4560',9,9,5,5);}
      if(!N){px('#6a5a74',0,0,16,1);}if(!Wt)px('#2d2436',0,0,1,16);if(!E)px('#2d2436',15,0,1,16);break;}
    case '_':{ctx2(x,FLOOR[v],{a:'#8f88a2',b:'#9a93ad',c:'#a9a2bb',d:'#6f6882'});break;}
    case 'o':{ctx2(x,FLOOR[0],{a:'#8f88a2',b:'#9a93ad',c:'#a9a2bb',d:'#6f6882'});px('#3a3344',3,3,10,10);px('#d6a63a',4,4,8,8);px('#f4d26a',5,5,3,2);px('#a8701a',6,9,5,2);break;}
    case 'm':{px('#5a3a1a',0,0,16,16);const B=[[1,2,7,3],[9,5,6,4],[2,9,8,4],[11,12,4,3]];B.forEach((r,k)=>px(k%2===v%2?'#6b4522':'#634020',r[0],r[1],r[2],r[3]));for(let k=0;k<5;k++)px('#4a2e14',rnd()*15|0,rnd()*15|0,2,1);for(let k=0;k<3;k++)px('#7a4a24',rnd()*15|0,rnd()*15|0,1,1);
      const bub=frame?[[4,5],[11,11]]:[[12,12],[5,3]];bub.forEach(([bx,by])=>{px('#8a5a2a',bx,by,2,2);px('#a8703a',bx,by,1,1);});if(!N)px('#7a4a24',0,0,16,1);break;} // warm fudge mud: soft blotches, a few bubbles, a lighter rim at a bank
    case 'G':{px('#8a5a2a',0,0,16,16);for(let j=0;j<4;j++)for(let i=0;i<2;i++){const off=(j%2)*8;px('#a8703a',(i*16+off+1)%16,j*4+1,6,2);}px('#fffaf0',0,0,16,1);px('#fffaf0',3,1,2,1);px('#fffaf0',9,1,2,1);px('#fffaf0',14,1,2,1);px('#ffb6d9',6,7,2,2);px('#8fe38f',12,11,2,2);px('#5a3a1a',0,15,16,1);break;} // gingerbread wall with icing and a gumdrop or two
    case 'N':{grass();px('#1a0d12',5,2,6,14);px('#fffaf0',6,3,4,13);for(let j=3;j<16;j+=4)px('#e0303c',6,j,4,2);px('#1a0d12',1,0,9,4);px('#fffaf0',2,1,7,2);px('#e0303c',2,1,2,2);px('#e0303c',6,1,2,2);px('#2b6b2b',3,13,2,3);px('#2b6b2b',10,14,2,2);px('#ffb6d9',12,4,1,1);break;} // candy cane pole: a striped post with a hook, solid like a tree
    case 'c':{px('#a0202c',0,0,16,16);px('#c0303c',2,2,12,12);px('#d9a63a',7,7,2,2);px('#8a1a24',4,4,1,1);px('#8a1a24',11,11,1,1);px('#8a1a24',11,4,1,1);px('#8a1a24',4,11,1,1);
      if(!N)px('#e0b040',0,0,16,2);if(!S)px('#e0b040',0,14,16,2);if(!Wt)px('#e0b040',0,0,2,16);if(!E)px('#e0b040',14,0,2,16);break;}
    case 'L':{px(frame?'#ff6a1a':'#ff7a24',0,0,16,16);px('#b03010',2,2,5,3);px('#b03010',9,8,5,4);px('#b03010',1,11,4,3);px(frame?'#ffe060':'#ffd23f',3+(frame?2:0),6,6,1);px(frame?'#ffd23f':'#ffe060',8,3,1,4);px('#fff5a8',11-(frame?3:0),12,3,1);
      if(!N)px('#7a1a08',0,0,16,1);if(!S)px('#7a1a08',0,15,16,1);if(!Wt)px('#7a1a08',0,0,1,16);if(!E)px('#7a1a08',15,0,1,16);break;}
    case 'd':{px('#f0d9a0',0,0,16,16);for(let i=0;i<6;i++)px('#e2c88a',rnd()*16|0,rnd()*16|0,2,1);for(let i=0;i<3;i++)px('#fff0c8',rnd()*16|0,rnd()*16|0,1,1);if(v===1){px('#d9b878',3,10,5,1);px('#d9b878',9,4,4,1);}if(!N)px('#e2c88a',0,0,16,1);break;}
    case 'Y':{px('#f0d9a0',0,0,16,16);px('#2a6a3a',1,1,14,8);px('#3fa34d',2,2,12,6);px('#6fd070',3,3,4,2);px('#6fd070',9,4,3,2);px('#1d4a2a',0,4,2,2);px('#1d4a2a',14,4,2,2);px('#8a5a2a',7,8,2,8);px('#6b3a22',8,9,1,7);px('#d9b878',6,14,4,2);break;}
    case 'k':{px('#b8803e',0,0,16,16);px('#8a5a2a',0,5,16,1);px('#8a5a2a',0,11,16,1);px('#c99050',2,1,10,1);px('#c99050',4,7,8,1);px('#3a2214',3,3,1,1);px('#3a2214',12,9,1,1);px('#6b3a22',6+v*3,0,1,5);px('#6b3a22',10-v*4,6,1,5);break;}
    case 'n':{px('#eef4ff',0,0,16,16);for(let i=0;i<5;i++)px('#dde6f8',rnd()*16|0,rnd()*16|0,3,1);for(let i=0;i<3;i++)px('#ffffff',rnd()*16|0,rnd()*16|0,2,1);if(v===1)px('#c9d6ee',4,9,4,1);if(v===2)px('#c9d6ee',9,4,3,1);break;}
    case 'i':{px(frame?'#a8d8ff':'#b4defc',0,0,16,16);px('#d8f0ff',2,2,6,1);px('#d8f0ff',9+(frame?1:0),10,4,1);px('#8fc0ff',4,12,5,1);px('#ffffff',12,3,2,1);px('#8fc0ff',1,7,1,3);
      if(!N)px('#e6fbff',0,0,16,1);if(!S)px('#6fa8e0',0,15,16,1);if(!Wt)px('#e6fbff',0,0,1,16);if(!E)px('#6fa8e0',15,0,1,16);break;}
    case 'P':{px('#eef4ff',0,0,16,16);px('#1d4a3a',2,3,12,11);px('#2a6a4a',3,2,10,12);px('#3f8a5a',4,4,8,6);px('#ffffff',3,2,10,2);px('#ffffff',5,6,6,1);px('#e6fbff',4,9,8,1);px('#3a2214',7,13,2,3);
      if(!N){px('#ffffff',2,1,12,2);px('#0f2d14',2,0,12,1);}if(!S){px('#0f2d14',2,15,12,1);}if(!Wt)px('#0f2d14',1,2,1,12);if(!E)px('#0f2d14',14,2,1,12);break;}
    case 'x':{px('#4a3c52',0,0,16,16);for(let i=0;i<7;i++)px('#403346',rnd()*16|0,rnd()*16|0,2,1);for(let i=0;i<3;i++)px('#5a4c62',rnd()*15|0,rnd()*15|0,2,2);if(v===2)px('#6a5a70',3,4,3,2);break;}
    case 'h':{px('#2a2030',0,0,16,16);for(let j=0;j<16;j+=4)px('#352838',0,j,16,1);const dy=frame?1:0;[[2,0],[7,3],[12,1]].forEach(([dx,o])=>{px('#8a5a2a',dx,0,3,16);px('#c8893a',dx+1,0,1,16);for(let j=(o+dy)%5;j<16;j+=5){px('#e0a850',dx,j,3,2);px('#fff0c8',dx+1,j,1,1);}});break;} // a shaft of toffee drips: the only way up
    case 'T':{px('#c8893a',0,0,16,16);for(let k=0;k<6;k++)px('#a86e2a',rnd()*14|0,rnd()*14|0,3,1);for(let k=0;k<4;k++)px('#e0a850',rnd()*15|0,rnd()*15|0,2,1);px('#fff0c8',frame?3:10,frame?9:4,2,1);if(!N)px('#e0a850',0,0,16,1);break;} // sticky toffee floor
    case 'D':px('#0d0a10',0,0,16,16);break;
    case 's':{px(frame?'#6fb0f0':'#7ab8f4',0,0,16,16);px('#a8d8ff',1,2,5,1);px('#a8d8ff',9+(frame?2:0),9,4,1);px('#5a9ad8',4,12,3,1);px('#cfefff',3+(frame?1:0),6,2,1);if(!N){px('#cfefff',0,0,16,1);}if(!S)px('#cfefff',0,15,16,1);if(!Wt)px('#cfefff',0,0,1,16);if(!E)px('#cfefff',15,0,1,16);break;}
    case 'q':{if(G.map&&G.map.wall==='#'){px('#5a4860',0,0,16,16);for(let j=0;j<4;j++)for(let i=0;i<3;i++){const off=(j%2)*6;px('#8c7890',((i*8+off)%16),j*4+1,6,2);}px('#1a0d12',7,0,2,16);px('#1a0d12',6,5,1,3);px('#1a0d12',9,9,1,4);px('#2d2436',0,15,16,1);}
      else if(G.map&&G.map.wall==='R'){px('#6a5668',0,0,16,16);px('#7f6a7e',2,2,4,3);px('#55445a',10,9,3,2);px('#1a0d12',7,0,2,16);px('#1a0d12',6,4,1,4);px('#1a0d12',9,10,1,3);}
      else{px('#58a84f',0,0,16,16);px('#0f2d14',0,0,4,16);px('#0f2d14',12,0,4,16);px('#2e8a3c',1,1,2,14);px('#2e8a3c',13,1,2,14);px('#3a2214',2,10,1,6);px('#3a2214',13,10,1,6);px('#3f8a3a',5,13,6,3);}break;}
    case 'H':{if(!S){px('#f3d6a8',0,0,16,16);px('#ffa0c0',0,0,16,7);px('#ff86b0',0,6,16,1);px('#ffa0c0',2,7,2,2);px('#ffa0c0',9,7,3,3);px('#e6c08c',0,12,16,1);px('#c9a070',0,15,16,1);px('#ffd0e0',3,2,5,1);}
      else{px('#6b4322',0,0,16,16);px('#7c5230',1,1,14,6);px('#7c5230',1,9,14,6);px('#5a3a1c',0,8,16,1);}break;}
    case 'w':{px('#b8803e',0,0,16,16);px('#96632c',0,7,16,1);px('#96632c',0,15,16,1);px('#c99050',2,1,10,1);px('#c99050',5,9,8,1);px('#96632c',6+v*3,0,1,7);px('#96632c',11-v*4,8,1,7);px('#5a3a1c',2,3,1,1);px('#5a3a1c',13,11,1,1);break;}
    case '@':px('#b8803e',0,0,16,16);px('#96632c',0,7,16,1);px('#3a2214',1,2,14,12);px('#8a5a2a',2,3,12,10);px('#d6b08a',3,4,10,8);px('#ffb6d9',6,7,4,2);px('#ffd23f',7,6,2,1);break;
    case 'S':px('#b8803e',0,0,16,16);px('#96632c',0,7,16,1);px('#3a2214',3,9,10,5);px('#8a5a2a',4,10,8,3);px('#3a2214',4,4,8,6);px('#c0303c',5,5,6,4);break;
    case 'g':px('#8f88a2',0,0,16,16);px('#3a2214',1,1,14,14);px('#d6a63a',2,2,12,12);px('#f4d26a',3,3,4,4);px('#a8701a',6,6,4,4);break;
    case 'A':{px(frame?'#7fb6ea':'#7cb3e8',0,0,16,16);px('#8fc4f2',0,v*5,16,1);px('#9ccdf5',3+v*4,6+v*3,6,1);px('#9ccdf5',9-v*3,12,4,1);if(v===2)px('#a8d6f8',2,2,3,1);break;}
    case 'C':{px('#eef2ff',0,0,16,16);for(let i=0;i<5;i++)px('#e0e6f8',rnd()*16|0,rnd()*16|0,3,1);for(let i=0;i<3;i++)px('#ffffff',rnd()*14|0,rnd()*14|0,2,1);if(v===2){px('#ffffff',4,5,5,2);px('#ffffff',10,8,4,2);px('#d8dff4',3,7,2,1);px('#d8dff4',9,10,2,1);}if(v===1){px('#ffffff',2,10,3,2);px('#d8dff4',6,12,4,1);}
      if(!N){px('#ffffff',0,0,16,2);px('#ffffff',2,2,3,1);px('#ffffff',9,2,4,1);}if(!S){px('#c7d0ea',0,13,16,3);px('#aab6d8',0,15,16,1);px('#aab6d8',1,14,3,1);px('#aab6d8',9,14,4,1);}
      if(!Wt){px('#ffffff',0,0,1,16);px('#d8dff4',1,3,1,10);}if(!E){px('#c7d0ea',15,0,1,16);px('#d8dff4',14,2,1,10);}break;}
    case 'E':{px('#c98a4a',0,0,16,16);px('#a86c32',0,0,16,1);px('#a86c32',0,15,16,1);px('#a86c32',0,7,16,1);px('#e8b060',2+v*3,3,3,1);px('#e8b060',8-v*2,10,4,1);px('#8a5a2a',12,4,1,1);px('#8a5a2a',4,12,1,1);px('#e8b060',1,1,1,1);break;}
    case 'O':{px('#8a3a2a',0,0,16,16);px('#5a2418',0,3,16,1);px('#5a2418',0,7,16,1);px('#5a2418',0,11,16,1);px('#5a2418',0,15,16,1);px('#5a2418',5,0,1,3);px('#5a2418',11,4,1,3);px('#5a2418',3,8,1,3);px('#5a2418',9,12,1,3);px('#a84a36',1,1,3,1);px('#a84a36',7,5,3,1);px('#a84a36',12,9,3,1);
      if(!S){px('#3a1a10',0,14,16,2);}break;}
    default:px('#ff00ff',0,0,16,16);
  }
  tileCache[key]=c;return c;}
// hand-drawn 16x16 patterns for the most-seen surfaces (a base, b dark, c light, d darkest)
function ctx2(x,rows,pal){for(let j=0;j<16;j++)for(let i=0;i<16;i++){x.fillStyle=pal[rows[j][i]]||pal.a;x.fillRect(i,j,1,1);}}
const GRASS=[
['aaaaaaaaaaaaaaaa','aabaaaaaacaaaaaa','abbaaaaaaaaaaaaa','aaaaaaaaaaaabaaa','aaaaacaaaaabbaaa','aaaaaaaaaaaaaaaa','aaaaaaaaaaaaaaaa','abaaaaaaacaaaaaa','abbaaaaaaaaaaaaa','aaaaaaaaaaaaaaaa','aaaaaaabaaaaaaaa','aaaacaabbaaaaaba','aaaaaaaaaaaaaabb','aaaaaaaaaaaaaaaa','aaaaaaaaaaaaaaaa','aaaaaaaaaaaaaaaa'],
['aaaaaaaaaaaaaaaa','aaaaaaaaaaaaaaaa','aaaaaaaaabaaaaaa','aaacaaaaabbaaaaa','aaaaaaaaaaaaaaaa','aabaaaaaaaaaaaaa','aabbaaaaaaacaaaa','aaaaaaaaaaaaaaaa','aaaaaaaaaaaaaaaa','aaaaaaaaaaaaaaaa','aaaaaaaabaaaaaaa','aaaaacaabbaaaaaa','aaaaaaaaaaaaaaaa','aaaaaaaaaaaaabaa','aacaaaaaaaaaabba','aaaaaaaaaaaaaaaa'],
['aaaaaaaaaaaaaaaa','aaaaaaaaaaaaaaaa','aaaaaaaaaaaaaaaa','aaaaaaaaaaaaaaaa','aaaaaaaaaaaaaaaa','aaaaaaaaaaaaaaaa','aaaaaaaaaaaaaaaa','aaaaaaaaaaaaaaaa','aaaaaaaaaaaaaaaa','aaaaaaaaaaaaaaaa','aaaaaaaaaaaaaaaa','aaaaaaaaaaaaaaaa','aaaaaaaaaaaaaaaa','aaaaaaaaaaaaaaaa','aaaaaaaaaaaaaaaa','aaaaaaaaaaaaaaaa']];
GRASS[2]=GRASS[0].map(r=>r.split('').reverse().join(''));
const PATH=[
['aaaaaaaaaaaaaaaa','aaaaaaaaaacaaaaa','aabaaaaaaaaaaaaa','aaaaaaaaaaaaaaaa','aaaaaaaaaaaaadaa','aaaaaacaaaaaaaaa','aaaaaaaaaaaaaaaa','aaaaaaaaaaaaaaaa','aaadaaaaaaaaaaaa','aaaaaaaaaabaaaaa','aaaaaaaaaaaaaaaa','aaaaaaaaaaaaaaaa','aaaaaaaaacaaaaaa','aabaaaaaaaaaaaaa','aaaaaaaaaaaaadaa','aaaaaaaaaaaaaaaa'],
['aaaaaaaaaaaaaaaa','aaaaaaaaaaaaaaaa','aaaaaaaaaaaaaaaa','aaaaabaaaaaaaaaa','aaaaaaaaaaaaaaaa','aaaaaaaaaaaaaaaa','aaaaaaaaaaaaaaaa','aaaaaaaaaaaaaaaa','aaaaaaaaaaaaaaaa','aaaaaaaaaaaaaaaa','aaaaaaaaaaaaaaaa','aaaaaaaaaaaaaaaa','aaaaaaaaaaaaaaaa','aaaaaaaaaaaaaaaa','aaaaaaaaaaaaaaaa','aaaaaaaaaaaaaaaa']];
PATH[1]=PATH[0].map(r=>r.split('').reverse().join(''));PATH[2]=PATH[0].slice().reverse();
const FLOOR=[
['dbbbbbbbdbbbbbbb','dbaaaaaadbaaaaaa','dbaaaaaadbaaaaaa','dbaaaacadbaaaaaa','dbaaaaaadbaaaaaa','dbaaaaaadbaaacaa','dbaaaaaadbaaaaaa','dddddddddddddddd','dbbbbbbbdbbbbbbb','dbaaaaaadbaaaaaa','dbaacaaadbaaaaaa','dbaaaaaadbaaaaaa','dbaaaaaadbaaaaaa','dbaaaaaadbaaaaaa','dbaaaaaadbaaaaaa','dddddddddddddddd'],
['dbbbbbbbdbbbbbbb','dbaaaaaadbaaaaaa','dbaaaaaadbaaaaaa','dbaaaaaadbaaaaaa','dbaadaaadbaaaaaa','dbaaadaadbaaaaaa','dbaaaaaadbaaaaaa','dddddddddddddddd','dbbbbbbbdbbbbbbb','dbaaaaaadbaaaaaa','dbaaaaaadbaaaaca','dbaaaaaadbaaaaaa','dbaaaaaadbaaaaaa','dbaaaaaadbaaaaaa','dbaaaaaadbaaaaaa','dddddddddddddddd'],
['dbbbbbbbdbbbbbbb','dbaaaaaadbaaaaaa','dbaaaaaadbaaaaaa','dbaaaaaadbaaaaaa','dbaaaaaadbaaaaaa','dbaaaaaadbaaaaaa','dbaaaaaadbaaaaaa','dddddddddddddddd','dbbbbbbbdbbbbbbb','dbaaaaaadbaaaaaa','dbaaaaaadbaaaaaa','dbaaaaaadbaaaaaa','dbaaaaaadbaaaaaa','dbaaaaaadbaaaaaa','dbaaaaaadbaaaaaa','dddddddddddddddd']];

