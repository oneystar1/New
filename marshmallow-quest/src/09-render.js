// ---------- render ----------
let lights=[];
function drawFlame(x,y,w,f,alpha){const h=w+6;x=Math.round(x);y=Math.round(y);if(alpha!=null)ctx.globalAlpha=alpha;
  ctx.fillStyle='#5a0a14';ctx.fillRect(x,y+4,w,h-4);ctx.fillRect(x+1,y+2,w-2,2);ctx.fillRect(x+w/2-2+(f?2:-2),y,3,2);
  ctx.fillStyle='#ff3b1f';ctx.fillRect(x+1,y+5,w-2,h-6);ctx.fillRect(x+2,y+3,w-4,2);ctx.fillRect(x+w/2-1+(f?2:-2),y+1,2,3);
  ctx.fillStyle='#ff8c1a';ctx.fillRect(x+2,y+7,w-4,h-9);ctx.fillRect(x+w/2-2+(f?-1:1),y+4,2,3);ctx.fillStyle='#ffd23f';ctx.fillRect(x+3,y+9,w-6,h-11);ctx.fillStyle='#fff5a8';ctx.fillRect(x+w/2-1,y+h-5,2,2);
  ctx.globalAlpha=1;lights.push({x:x+w/2,y:y+h/2,r:w*2.4});}
function drawTuft(x,y){ctx.fillStyle='#3f9a44';ctx.fillRect(x+3,y+9,1,4);ctx.fillRect(x+6,y+8,1,5);ctx.fillRect(x+9,y+10,1,3);ctx.fillRect(x+12,y+9,1,4);ctx.fillStyle='#6cc45e';ctx.fillRect(x+6,y+8,1,1);ctx.fillRect(x+12,y+9,1,1);}
// rails: ties and two bars per tile, oriented by the neighbours; a fork shows the way its lever points
function drawRails(cx,cy,i0,j0,i1,j1){const m=G.map;for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){if(!m.rail.has(i+','+j))continue;const x=i*T-cx,y=j*T-cy;const h=m.rail.has((i-1)+','+j)||m.rail.has((i+1)+','+j),v=m.rail.has(i+','+(j-1))||m.rail.has(i+','+(j+1));
  if(h||!v){ctx.fillStyle='#5a3a1a';for(let k=1;k<16;k+=5)ctx.fillRect(x+k,y+4,3,8);ctx.fillStyle='#9a9ab2';ctx.fillRect(x,y+5,16,2);ctx.fillRect(x,y+10,16,2);}
  if(v){ctx.fillStyle='#5a3a1a';for(let k=1;k<16;k+=5)ctx.fillRect(x+4,y+k,8,3);ctx.fillStyle='#9a9ab2';ctx.fillRect(x+5,y,2,16);ctx.fillRect(x+10,y,2,16);}
  const lv=leverAt(i,j);if(lv){const d=G.flags['lever_'+lv.id]?lv.on:lv.off;ctx.fillStyle='#1a0d12';ctx.fillRect(x+6+d[0]*5,y+6+d[1]*5,5,5);ctx.fillStyle=(G.t>>3&1)?'#ffd23f':'#ffb347';ctx.fillRect(x+7+d[0]*5,y+7+d[1]*5,3,3);}}}
function drawMap(){const m=G.map,cx=Math.round(G.cam.x),cy=Math.round(G.cam.y);const f=(G.t>>4)&1;lights=[];
  const i0=Math.max(0,Math.floor(cx/T)),j0=Math.max(0,Math.floor(cy/T)),i1=Math.min(m.w-1,Math.floor((cx+W)/T)),j1=Math.min(m.h-1,Math.floor((cy+H)/T));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const ch=m.t[j][i];const mk=maskFor(i,j);ctx.drawImage(tile(ch,mk,f,(i*7+j*13)%3),i*T-cx,j*T-cy);if(ROUND.has(ch)&&(mk&15)!==15)roundCorners(i,j,ch,mk,i*T-cx,j*T-cy,f);
    if(ch==='L'){const fz=G.frozen[i+','+j];if(fz>0){const x=i*T-cx,y=j*T-cy;ctx.fillStyle=fz<60&&(G.t>>2&1)?'#5a3a40':'#3a2a30';ctx.fillRect(x,y,16,16);ctx.fillStyle='#6a5a66';ctx.fillRect(x+2,y+3,5,1);ctx.fillRect(x+9,y+8,4,1);ctx.fillRect(x+4,y+12,6,1);ctx.fillStyle='#bfefff88';ctx.fillRect(x+1,y+1,3,1);ctx.fillRect(x+11,y+5,2,1);}else lights.push({x:i*T+8-cx,y:j*T+8-cy,r:22});}}
  if(m.rail)drawRails(cx,cy,i0,j0,i1,j1);
  if(puddlesHere()){const dry=G.puddles.drying>0&&!rainHere()?G.puddles.drying/900:1;for(const p of G.puddles.list){const px=p.x*T-cx,py=p.y*T-cy;if(px<-16||py<-16||px>W||py>H)continue;ctx.fillStyle='rgba(70,120,210,'+(0.5*dry)+')';ctx.fillRect(px+2,py+5,12,8);ctx.fillRect(px+4,py+3,8,12);ctx.fillStyle='rgba(210,235,255,'+(0.7*dry)+')';ctx.fillRect(px+4+((G.t>>3)&3),py+6,3,1);if(((G.t+p.x*7)>>4)&1)ctx.fillRect(px+9,py+11,2,1);}}
  for(const g of G.taffy){ctx.fillStyle=(g.mud?'rgba(90,58,26,':'rgba(200,137,58,')+Math.min(0.9,g.ttl/90)+')';ctx.fillRect(Math.round(g.x-cx),Math.round(g.y-cy),14,8);ctx.fillStyle='rgba(255,240,200,0.5)';ctx.fillRect(Math.round(g.x-cx)+2,Math.round(g.y-cy)+2,3,1);}
  for(const g of G.goo){ctx.fillStyle='rgba(120,70,30,'+Math.min(0.8,g.ttl/120)+')';ctx.fillRect(Math.round(g.x-cx),Math.round(g.y-cy)+2,12,6);ctx.fillRect(Math.round(g.x-cx)+2,Math.round(g.y-cy)+1,8,8);}
  for(const a of G.ash){ctx.drawImage(ASH,Math.round(a.x-cx)-3,Math.round(a.y-cy)-4);if(a.t>180&&(G.t>>2&1)){ctx.fillStyle='#ff8c1a';ctx.fillRect(Math.round(a.x-cx)+4,Math.round(a.y-cy)+4,2,2);}}
  for(const p of G.patches){const px=p.x*T-cx,py=p.y*T-cy;const a=Math.min(1,p.ttl/80);ctx.globalAlpha=a*0.9;ctx.fillStyle='#5a0a14';ctx.fillRect(px+2,py+3,12,11);ctx.fillStyle='#ff3b1f';ctx.fillRect(px+3,py+4,10,9);ctx.fillStyle='#ff8c1a';ctx.fillRect(px+5,py+6+(f?1:0),6,5);ctx.fillStyle='#ffd23f';ctx.fillRect(px+7,py+8,2,2);ctx.globalAlpha=1;lights.push({x:px+8,y:py+8,r:16*a});}
  for(const o of m.objs){const ox=o.x*T-cx,oy=o.y*T-cy;if(o.type!=='house'&&(ox<-96||oy<-96||ox>W+32||oy>H+32))continue;
    switch(o.type){
      case 'house':drawDonutHouse(o.x-cx,o.y-cy,o.style,G.t);break;
      case 'tower':drawTower(o.x*T-cx,o.y*T-cy);break;
      case 'wstone':{ctx.fillStyle='#1a0d12';ctx.fillRect(ox+2,oy-6,3,22);ctx.fillRect(ox+2,oy-6,11,3);ctx.fillStyle='#6a4a2a';ctx.fillRect(ox+3,oy-5,1,20);ctx.fillRect(ox+3,oy-5,9,1);ctx.fillStyle='#c9b58a';ctx.fillRect(ox+11,oy-3,1,5);const w=G.weather;ctx.fillStyle='#1a0d12';ctx.fillRect(ox+8,oy+2,7,8);ctx.fillStyle=w==='storm'?'#6a7aa0':w==='hail'?'#dfe9f5':w==='fog'?'#b9b9c6':'#8a8a96';ctx.fillRect(ox+9,oy+3,5,6);ctx.fillStyle=w==='storm'?'#8fa4d0':w==='hail'?'#ffffff':w==='fog'?'#d0d0dc':'#a8a8b4';ctx.fillRect(ox+10,oy+4,2,2);if(w==='storm'&&(G.t>>3)%5===0){ctx.fillStyle='#8fc0ff';ctx.fillRect(ox+11,oy+10,1,2);}break;}
      case 'buffer':{const jam=G.flags['jam_'+o.lever];ctx.fillStyle='#1a0d12';ctx.fillRect(ox+1,oy+(jam?8:4),14,jam?6:10);for(let i=0;i<4;i++){ctx.fillStyle=i%2?'#fffaf0':'#c41e1e';ctx.fillRect(ox+2+i*3,oy+(jam?9:5),3,jam?4:8);}ctx.fillStyle='#3c3c52';ctx.fillRect(ox+3,oy+13,10,2);if(jam){ctx.fillStyle='#1a0d12';ctx.fillRect(ox+5,oy+2,6,5);ctx.fillStyle='#6a6a88';ctx.fillRect(ox+6,oy+3,4,3);}break;}
      case 'campfire':ctx.drawImage(CAMPFIRE,ox,oy);drawFlame(ox+3,oy-6,10,f);break;
      case 'tide':if(tideHigh()){ctx.drawImage(tile('~',15,f,0),ox,oy);ctx.fillStyle='rgba(255,255,255,0.25)';ctx.fillRect(ox+2+(f?3:0),oy+5,5,1);}break;
      case 'shell':ctx.fillStyle='#fff0c8';ctx.fillRect(ox+6,oy+9,4,3);ctx.fillStyle='#ffb6d9';ctx.fillRect(ox+7,oy+10,2,1);break;
      case 'curtain':for(let i=0;i<o.w;i++){drawFlame(ox+i*T+1,oy-6,14,(f+i)&1,toastRatio()>=0.5?0.55:1);}break;
      case 'seal':if(!G.flags[o.id]){drawShadow(ox+8,oy+14,8);ctx.drawImage(SEAL,ox,oy-2+Math.sin(G.t/9)*1.5);lights.push({x:ox+8,y:oy+6,r:14});}break;
      case 'coin':if(!o.got&&(o.drop||!G.taken[takenKey(o)])){ctx.drawImage(COIN[(G.t>>3)&1],ox+4,oy+4-(G.t>>3&1));}break;
      case 'shelf':ctx.drawImage(SHELF,ox,oy-6);if(!G.flags[o.id]){ctx.drawImage(SEAL,ox,oy-20,16,16);lights.push({x:ox+8,y:oy-12,r:12});}break;
      case 'lighthouse':{const lit=G.flags.beaconLit;ctx.fillStyle='#1a0d12';ctx.fillRect(ox-1,oy-49,34,66);ctx.fillStyle='#f3e6d0';ctx.fillRect(ox,oy-48,32,64);for(let k=0;k<4;k++){ctx.fillStyle='#d8484a';ctx.fillRect(ox,oy-40+k*16,32,6);}
        ctx.fillStyle='#1a0d12';ctx.fillRect(ox+3,oy-56,26,9);ctx.fillStyle=lit?'#ffe08a':'#3a3244';ctx.fillRect(ox+5,oy-55,22,7);ctx.fillStyle='#1a0d12';ctx.fillRect(ox+1,oy-60,30,4);ctx.fillRect(ox+13,oy-64,6,4);
        ctx.fillStyle='#4a2a14';ctx.fillRect(ox+11,oy+18,10,14);ctx.fillStyle='#2a1808';ctx.fillRect(ox+12,oy+19,8,12);ctx.fillStyle='#8a5a2a';ctx.fillRect(ox+6,oy+8,4,5);ctx.fillRect(ox+22,oy+8,4,5);
        if(lit){ctx.fillStyle='rgba(255,230,150,'+(0.5+Math.sin(G.t/6)*0.2)+')';ctx.fillRect(ox+7,oy-54,18,5);lights.push({x:ox+16,y:oy-52,r:30});}break;}
      case 'beacon':{const lit=G.flags.beaconLit;ctx.fillStyle='#1a0d12';ctx.fillRect(ox+2,oy+10,12,6);ctx.fillStyle='#d6a63a';ctx.fillRect(ox+3,oy+11,10,4);ctx.fillStyle='#1a0d12';ctx.fillRect(ox+5,oy-4,6,15);ctx.fillStyle=lit?'#fff2b0':'#5e5e78';ctx.fillRect(ox+6,oy-3,4,13);
        ctx.fillStyle='#1a0d12';ctx.fillRect(ox+3,oy-8,10,5);ctx.fillStyle='#d6a63a';ctx.fillRect(ox+4,oy-7,8,3);if(lit){drawFlame(ox+3,oy-14,10,f);ctx.fillStyle='rgba(255,230,150,'+(0.25+Math.sin(G.t/7)*0.1)+')';ctx.fillRect(ox-6,oy-10,28,26);lights.push({x:ox+8,y:oy+2,r:40});}break;}
      case 'pedestal':ctx.drawImage(PEDESTAL,ox,oy);if(G.cleared){ctx.fillStyle='rgba(143,192,255,'+(0.4+Math.sin(G.t/8)*0.2)+')';ctx.fillRect(ox+5,oy+3,6,2);lights.push({x:ox+8,y:oy+4,r:16});}break;
      case 'bed':ctx.drawImage(BED,ox,oy);break;
      case 'ovendoor':{ctx.fillStyle='#2a2230';ctx.fillRect(ox-6,oy-10,28,26);ctx.fillStyle='#4a4058';ctx.fillRect(ox-5,oy-9,26,24);ctx.fillStyle='#1a0d12';ctx.fillRect(ox-3,oy-7,22,20);ctx.fillStyle=(G.t>>3&1)?'#ff8c1a':'#ffb347';ctx.fillRect(ox-2,oy-6,20,1);ctx.fillRect(ox-2,oy+12,20,1);ctx.fillRect(ox-2,oy-6,1,19);ctx.fillRect(ox+17,oy-6,1,19);ctx.fillStyle='#d6a63a';ctx.fillRect(ox+12,oy+2,3,3);lights.push({x:ox+8,y:oy+3,r:24});break;}
      case 'badges':{ctx.fillStyle='#3a2214';ctx.fillRect(ox+1,oy+2,30,13);ctx.fillStyle='#6b4322';ctx.fillRect(ox+2,oy+3,28,11);let k=0;for(const b of BADGES){const got=G.badges&&G.badges[b.id];drawBadgeIcon(ox+3+(k%8)*3.5,oy+4+Math.floor(k/8)*5,got?b.col:'#4a3324',3);k++;}
        if(badgeCount()>0)lights.push({x:ox+16,y:oy+8,r:14});break;}
      case 'portrait':{ctx.fillStyle='#3a2214';ctx.fillRect(ox+2,oy+3,12,12);ctx.fillStyle='#d6a63a';ctx.fillRect(ox+3,oy+4,10,10);if(G.freed[o.who]){ctx.fillStyle='#6b4322';ctx.fillRect(ox+4,oy+5,8,8);ctx.save();ctx.translate(ox+8,oy+9);ctx.scale(0.5,0.5);drawMallow(-8,-8,0,0,0,'happy');ctx.restore();}else{ctx.fillStyle='#8a6a3a';ctx.fillRect(ox+4,oy+5,8,8);}break;}
      case 'statue':if(badgeCount()>=18){ctx.fillStyle='#3a2214';ctx.fillRect(ox+1,oy+9,14,6);ctx.fillStyle='#d6a63a';ctx.fillRect(ox+2,oy+10,12,4);ctx.fillStyle='#f4d26a';ctx.fillRect(ox+3,oy+10,10,1);ctx.save();ctx.filter='sepia(1) saturate(3) brightness(1.1)';drawMallow(ox,oy-6,0,0,0.35,'happy');ctx.restore();drawCrown(ox+1,oy-12);lights.push({x:ox+8,y:oy+2,r:14});}break;
      case 'plaque':{const[kind,title]=RUSH_ORDER[o.i];const won=G.flags[BOSS_FLAG_OF[kind]];const b=G.bestBoss&&G.bestBoss[kind]!=null;ctx.fillStyle='#1a0d12';ctx.fillRect(ox+4,oy+1,11,13);ctx.fillStyle=won?'#8a5a2a':'#3a3040';ctx.fillRect(ox+5,oy+2,9,11);ctx.fillStyle=won?(PLAQUE_COL[kind]||'#c9933a'):'#4a4050';ctx.fillRect(ox+6,oy+3,7,9);if(won){text(title.charAt(0),ox+10,oy+5,'#1a0d12','center');}if(b){ctx.fillStyle='#ffd23f';ctx.fillRect(ox+6,oy+13,7,1);ctx.fillStyle='#fffaf0';ctx.fillRect(ox+9,oy+13,1,1);}break;}
      case 'trophy':if(G.flags[o.what]){ctx.fillStyle='#3a2214';ctx.fillRect(ox+2,oy+10,12,5);ctx.fillStyle='#8a5a2a';ctx.fillRect(ox+3,oy+11,10,3);if(o.what==='toadDead'){ctx.drawImage(TOAD[0],ox-4,oy-6,24,16);}else{drawCrown(ox+2,oy+2);}}break;
      case 'bush':if(!o.cut)ctx.drawImage(BUSH,ox,oy+4);else{ctx.fillStyle='#3f8a3a';ctx.fillRect(ox+5,oy+11,2,2);ctx.fillRect(ox+9,oy+12,2,2);}break;
      case 'tuft':if(o.snow){ctx.fillStyle='#c9d6ee';ctx.fillRect(ox+4,oy+10,3,2);ctx.fillRect(ox+9,oy+11,4,2);ctx.fillStyle='#ffffff';ctx.fillRect(ox+5,oy+9,2,1);}else drawTuft(ox,oy);break;
      case 'shroom':ctx.drawImage(MUSHROOM,ox+4,oy+7);break;
      case 'sign':ctx.drawImage(SIGN,ox,oy);break;
      case 'cart':{const px=o.px!=null?Math.round(o.px-cx):ox,py=o.py!=null?Math.round(o.py-cy):oy;drawShadow(px+8,py+15,12);ctx.fillStyle='#1a0d12';ctx.fillRect(px+1,py+3,14,11);ctx.fillStyle='#8a5a2a';ctx.fillRect(px+2,py+4,12,8);ctx.fillStyle='#b8803e';ctx.fillRect(px+3,py+5,10,2);ctx.fillStyle='#4a2a14';ctx.fillRect(px+3,py+9,10,2);ctx.fillStyle='#1a0d12';ctx.fillRect(px+2,py+12,4,3);ctx.fillRect(px+10,py+12,4,3);ctx.fillStyle='#6a6a80';ctx.fillRect(px+3,py+13,2,1);ctx.fillRect(px+11,py+13,2,1);break;}
      case 'lever':{const on=G.flags['lever_'+o.id];ctx.fillStyle='#1a0d12';ctx.fillRect(ox+3,oy+9,10,6);ctx.fillStyle='#6a5a66';ctx.fillRect(ox+4,oy+10,8,4);const hx=on?ox+11:ox+2;ctx.fillStyle='#1a0d12';ctx.fillRect(Math.min(hx+1,ox+7),oy+5,Math.abs(hx-ox-7)+2,2);ctx.fillRect(ox+7,oy+5,2,5);ctx.fillStyle='#ff3b1f';ctx.fillRect(hx,oy+3,3,3);break;}
      case 'chest':if(chestHidden(o)){if(G.flags.beaconLit&&nightAmount()>0&&(G.t>>4&1)){ctx.fillStyle='#bfe8ff';ctx.fillRect(ox+7,oy+9,2,2);}break;}if(o.needs&&!G.flags[o.needs]){ctx.drawImage(CHEST,ox,oy);ctx.fillStyle='rgba(255,90,20,0.35)';ctx.fillRect(ox+1,oy+1,14,10);lights.push({x:ox+8,y:oy+6,r:14});}else ctx.drawImage(G.opened[o.id]?CHEST_OPEN:CHEST,ox,oy);break;
      case 'jar':if(!o.got&&(o.drop||!G.taken[takenKey(o)])){drawShadow(ox+8,oy+13,8);ctx.drawImage(JAR,ox,oy-(G.t>>3&1));}break;
      case 'qitem':if(!G.taken[takenKey(o)]&&(G.q[o.q]||0)<2){drawShadow(ox+8,oy+13,6);const bob=(G.t>>3&1);if(o.q==='specs'){ctx.fillStyle='#d6a63a';ctx.fillRect(ox+2,oy+6-bob,5,5);ctx.fillRect(ox+9,oy+6-bob,5,5);ctx.fillRect(ox+7,oy+8-bob,2,1);ctx.fillStyle='#bfefff';ctx.fillRect(ox+3,oy+7-bob,3,3);ctx.fillRect(ox+10,oy+7-bob,3,3);}else{ctx.fillStyle='#1a0d12';ctx.fillRect(ox+3,oy+4-bob,10,10);ctx.fillStyle='#ff5aa5';ctx.fillRect(ox+4,oy+5-bob,8,8);ctx.fillStyle='#ffb6d9';ctx.fillRect(ox+5,oy+6-bob,2,1);ctx.fillRect(ox+8,oy+9-bob,3,1);ctx.fillRect(ox+5,oy+11-bob,4,1);}lights.push({x:ox+8,y:oy+8,r:10});}break;
      case 'sprinkle':if(!G.taken[takenKey(o)]&&G.q.sprinkle<2){drawShadow(ox+8,oy+13,6);ctx.drawImage(SPRINKLE,ox+4,oy+4-(G.t>>3&1));lights.push({x:ox+8,y:oy+8,r:10});}break;
      case 'torch':if(o.big){ctx.drawImage(BRAZIER,ox,oy);if(!o.out)drawFlame(ox+2,oy-10,12,f);else{ctx.fillStyle='#555';ctx.fillRect(ox+5,oy+3,6,3);}}
        else{ctx.fillStyle='#1e1a26';ctx.fillRect(ox+3,oy+5,10,11);ctx.fillStyle='#6a6a88';ctx.fillRect(ox+4,oy+6,8,9);ctx.fillStyle='#a8a8c4';ctx.fillRect(ox+5,oy+6,2,8);ctx.fillStyle='#3c3c52';ctx.fillRect(ox+4,oy+14,8,1);
          if(!o.out)drawFlame(ox+4,oy-7,8,f);else{ctx.fillStyle='#555';ctx.fillRect(ox+6,oy+2,4,3);ctx.fillStyle='#ffffff44';ctx.fillRect(ox+7,oy-1+(G.t>>3&1),2,2);}}break;
      case 'vent':ctx.drawImage(VENT,ox,oy);if(o.on){drawFlame(ox+2,oy-6,12,f,0.95);}else if(o.warn&&(G.t>>2&1)){ctx.fillStyle='#ff8c1a';ctx.fillRect(ox+6,oy+7,4,2);lights.push({x:ox+8,y:oy+8,r:10});}break;
      case 'block':{if(o.ax)o.ax*=0.7;if(o.ay)o.ay*=0.7;if(Math.abs(o.ax)<0.5)o.ax=0;if(Math.abs(o.ay)<0.5)o.ay=0;const bx=Math.round(ox+o.ax),by=Math.round(oy+o.ay);if(o.look==='book'){ctx.fillStyle='#1a0d12';ctx.fillRect(bx,by,16,16);ctx.fillStyle='#8a5a2a';ctx.fillRect(bx+1,by+1,14,14);ctx.fillStyle='#4a2a14';ctx.fillRect(bx+1,by+7,14,1);ctx.fillRect(bx+1,by+14,14,1);const cols=['#e0303c','#3e6fd8','#ffd23f','#3fa34d','#ff8c3a','#c98ad8'];for(let k=0;k<5;k++){ctx.fillStyle=cols[(k+((o.x+o.y)|0))%6];ctx.fillRect(bx+2+k*2.5|0,by+2,2,5);ctx.fillStyle=cols[(k+2+((o.x*3+o.y)|0))%6];ctx.fillRect(bx+2+k*2.5|0,by+9,2,5);}ctx.fillStyle='#1a0d12';ctx.fillRect(bx+2,by+15,3,1);ctx.fillRect(bx+11,by+15,3,1);}else ctx.drawImage(BLOCK,bx,by);break;}
      case 'pdoor':if(!G.flags[o.id+'Door']){for(let i=0;i<o.w;i++){ctx.fillStyle='#1e1a26';ctx.fillRect(ox+i*T,oy,16,16);ctx.fillStyle='#5e5e78';ctx.fillRect(ox+i*T+1,oy+1,14,14);ctx.fillStyle='#3c3c52';ctx.fillRect(ox+i*T+3,oy+3,10,10);ctx.fillStyle='#a8a8c4';ctx.fillRect(ox+i*T+2,oy+2,12,1);ctx.fillStyle='#d6a63a';ctx.fillRect(ox+i*T+6,oy+7,4,3);}}break;
      case 'firegate':if(!G.flags[o.id]){for(let i=0;i<o.w;i++)drawFlame(ox+i*T+2,oy-5,12,(f+i)&1);}break;
      case 'bossdoor':if(freedCount()<5||G.flags.bossFight){for(let i=0;i<o.w;i++){ctx.fillStyle='#1e1a26';ctx.fillRect(ox+i*T,oy,16,16);ctx.fillStyle='#d6a63a';ctx.fillRect(ox+i*T+1,oy+1,14,14);ctx.fillStyle='#a8701a';ctx.fillRect(ox+i*T+3,oy+3,10,10);ctx.fillStyle='#f4d26a';ctx.fillRect(ox+i*T+2,oy+2,12,1);ctx.fillStyle='#5a0a14';ctx.fillRect(ox+i*T+6,oy+6,4,4);}}break;
      case 'npc':if(npcVisible(o)){drawShadow(ox+8,oy+16,12);const sq=Math.sin(G.t/14+o.x)*1.2;if(o.small){ctx.save();ctx.translate(ox+8,oy+16);ctx.scale(0.8,0.8);ctx.translate(-ox-8,-oy-16);}drawMallow(ox,oy+2,0,(G.t>>5)&1?0:2,o.style,'happy',sq);if(o.small)ctx.restore();}break;
      case 'buddy':{const w=o.w||1;
        if(G.freed[o.id]){const dy=Math.sin(G.t/8)*2;drawShadow(ox+8*w,oy+16,12);if(w===2){drawCrown(ox+10,oy-6+dy);drawMallow(ox+8,oy+2+dy,0,(G.t>>4)&1?0:2,0,'happy');}else drawMallow(ox,oy+2+dy,0,(G.t>>4)&1?0:2,0,'happy');}
        else{const toast=o.cage==='wood'?0.15:0.75;
          if(w===2){ctx.fillStyle='#1e1a26';ctx.fillRect(ox-1,oy-7,34,24);ctx.fillStyle='#d6a63a';ctx.fillRect(ox,oy-6,32,22);ctx.fillStyle='#a0202c';ctx.fillRect(ox+2,oy-4,28,18);drawCrown(ox+10,oy-6);drawMallow(ox+8,oy+2,0,0,G.flags.bossDead?0.3:0.9,'sad');
            if(!G.flags.bossDead)for(let i=0;i<2;i++)drawFlame(ox+i*T+2,oy-5,12,(f+i)&1);}
          else{drawMallow(ox,oy+2,0,0,toast,'sad');if(o.cage==='wood')ctx.drawImage(CAGE_WOOD,ox,oy);else{drawFlame(ox-2,oy-8,10,f,0.85);drawFlame(ox+8,oy-6,10,f^1,0.85);drawFlame(ox+3,oy+2,10,f,0.7);}}}break;}
    }}}
function drawCrown(x,y){ctx.fillStyle='#1e1a26';ctx.fillRect(x-1,y-1,14,7);ctx.fillStyle='#ffd23f';ctx.fillRect(x,y+3,12,3);ctx.fillRect(x,y,2,3);ctx.fillRect(x+5,y,2,3);ctx.fillRect(x+10,y,2,3);ctx.fillStyle='#ff3b1f';ctx.fillRect(x+5,y+4,2,1);ctx.fillStyle='#3e6fd8';ctx.fillRect(x+2,y+4,1,1);ctx.fillRect(x+9,y+4,1,1);}
// keep the light pass cheap on phones: merge near-duplicates, drop tiny ones, cap the count
function budgetLights(){if(lights.length<=16)return lights;const sorted=lights.slice().sort((a,b)=>b.r-a.r);const kept=[];
  for(const l of sorted){if(kept.length>=16)break;if(l.r<10)continue;if(kept.some(k=>Math.abs(k.x-l.x)<10&&Math.abs(k.y-l.y)<10))continue;kept.push(l);}return kept;}
function drawLights(){if(!lights.length)return;lights=budgetLights();ctx.save();ctx.globalCompositeOperation='lighter';const fl=0.85+Math.sin(G.t/3)*0.08+Math.sin(G.t/7)*0.07;
  for(const l of lights){const r=l.r*fl;const g=ctx.createRadialGradient(l.x,l.y,2,l.x,l.y,r);g.addColorStop(0,'rgba(255,150,50,0.32)');g.addColorStop(0.5,'rgba(255,90,20,0.12)');g.addColorStop(1,'rgba(255,60,0,0)');ctx.fillStyle=g;ctx.fillRect(l.x-r,l.y-r,r*2,r*2);}
  ctx.restore();}
function drawAmbience(){const cx=Math.round(G.cam.x),cy=Math.round(G.cam.y);
  for(const a of G.amb){const x=Math.round(a.x-cx),y=Math.round(a.y-cy);
    if(a.kind==='leaf')ctx.drawImage(LEAF[a.s],x,y);
    else if(a.kind==='snow'){ctx.fillStyle='rgba(255,255,255,0.85)';ctx.fillRect(x,y,2,2);}
    else if(a.kind==='rain'){ctx.fillStyle='rgba(190,215,255,0.75)';ctx.fillRect(x,y,1,4);}
    else if(a.kind==='fog'){ctx.fillStyle='rgba(236,240,248,'+(0.12+0.08*Math.sin(a.ph+G.t/30)).toFixed(3)+')';ctx.fillRect(x-16,y-3,32,6);ctx.fillRect(x-10,y-5,20,10);}
    else if(a.kind==='gust'){ctx.strokeStyle='rgba(255,255,255,'+Math.min(0.7,a.life/20)+')';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-a.vx*3,y-a.vy*3);ctx.stroke();}
    else if(a.kind==='dust'){ctx.fillStyle='rgba(255,230,200,'+(0.25+Math.sin(a.ph)*0.15)+')';ctx.fillRect(x,y,1,1);}
    else{ctx.fillStyle='rgba(255,255,255,'+(a.life/40*0.35)+')';ctx.fillRect(x,y,1,2);}}}
// ---------- death animations, one per family ----------
function drawTower(x,y){ // Toffee Tower from above: a round stone roof with battlements, toffee leaking down the walls, the door on the north face
  ctx.fillStyle='rgba(0,0,0,0.25)';ctx.fillRect(x+2,y+6,48,60);ctx.fillStyle='#4a3a56';ctx.fillRect(x,y+4,48,60);ctx.fillStyle='#6a5a78';ctx.fillRect(x+2,y+6,44,56);
  for(let j=0;j<7;j++)for(let i=0;i<6;i++){const off=(j%2)*4;ctx.fillStyle=(i+j)%2?'#7c6a8c':'#5e4e6e';ctx.fillRect(x+3+i*7+off,y+9+j*7,6,5);}
  ctx.fillStyle='#8c7898';for(let i=0;i<6;i++)ctx.fillRect(x+2+i*8,y+2,5,6);
  ctx.fillStyle='#c8893a';ctx.fillRect(x+6,y+14,36,34);ctx.fillStyle='#e0a850';ctx.fillRect(x+10,y+18,28,26);ctx.fillStyle='#fff0c8';ctx.fillRect(x+14,y+22,6,3);ctx.fillStyle='#a86e2a';ctx.fillRect(x+22,y+30,10,8);
  for(const[dx,dy]of[[8,48],[20,50],[34,47]]){ctx.fillStyle='#c8893a';ctx.fillRect(x+dx,y+dy,3,8);ctx.fillStyle='#fff0c8';ctx.fillRect(x+dx+1,y+dy+1,1,3);}
  ctx.fillStyle='#0d0a10';ctx.fillRect(x+18,y,12,16);ctx.fillStyle='#1a0d12';ctx.fillRect(x+16,y,2,16);ctx.fillRect(x+30,y,2,16);}
function deathStyle(e){if(e.boss||e.mini||e.tent)return 'boss';const k=e.kind;if(k==='drip')return 'deflate';if(k==='snowslime'||k==='icebat')return 'shatter';if(k==='gull'||k==='willo')return 'feathers';if(k==='jelly'||k==='vine')return 'deflate';if(k==='crab'||k==='snail'||k==='beetle')return 'flip';return 'douse';}
function drawDeath(e,x,y,f){const max=e.boss?70:e.mini?50:e.tent?10:20;const k=Math.max(0,Math.min(1,e.dead/max));const st=deathStyle(e);const cx=x+e.w/2,cy=y+e.h/2;const seed=(e.home?e.home.x+e.home.y:0)|0;
  if(st==='boss'){ctx.globalAlpha=Math.min(1,e.dead/20);const s=e.boss?22:e.mini?20:10;ctx.fillStyle='#8fc0ff';ctx.fillRect(x-2,y+s-4,s+4,4);ctx.fillStyle='#bfefff';ctx.fillRect(x,y+s-3,s,2);ctx.globalAlpha=1;
    for(let i=0;i<4;i++){ctx.fillStyle='rgba(255,255,255,0.7)';ctx.fillRect(x+i*4+(G.t%5),y-e.dead/2-i*3,3,3);}
    if(!e.tent){const ring=(1-k)*40;ctx.strokeStyle='rgba(255,255,255,'+(k*0.6)+')';ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx,cy,ring,0,7);ctx.stroke();}return;}
  if(st==='douse'){ // the flame shrinks into a puff of steam that drifts up
    if(k>0.35){ctx.save();ctx.globalAlpha=k;ctx.translate(cx,cy+4);ctx.scale(k,k);ctx.translate(-cx,-cy-4);drawEnemy(e,x,y,f);ctx.restore();}
    for(let i=0;i<5;i++){const a=(seed*7+i*53)%360/57.3;const r=(1-k)*14+i*2;ctx.fillStyle='rgba(220,230,240,'+(k*0.8)+')';const sz=3+((1-k)*4|0);ctx.fillRect(Math.round(cx+Math.cos(a)*r-sz/2),Math.round(cy-(1-k)*18-i*2+Math.sin(a)*3),sz,sz);}return;}
  if(st==='shatter'){ // ice breaks into shards that fly outward and melt
    if(k>0.8){drawEnemy(e,x,y,f);}
    for(let i=0;i<6;i++){const a=i*1.047+seed%7*0.3;const d=(1-k)*22;ctx.fillStyle=i%2?'#bfefff':'#8fc0ff';ctx.globalAlpha=k;ctx.fillRect(Math.round(cx+Math.cos(a)*d),Math.round(cy+Math.sin(a)*d+(1-k)*(1-k)*16),3,2+(i%2));}ctx.globalAlpha=1;return;}
  if(st==='feathers'){ // the gull tumbles down and feathers drift up
    ctx.save();ctx.globalAlpha=k;ctx.translate(cx,cy);ctx.rotate((1-k)*3);ctx.translate(-cx,-cy);drawEnemy(e,x,y+(1-k)*10,f);ctx.restore();
    for(let i=0;i<5;i++){ctx.fillStyle='rgba(255,255,255,'+(0.4+k*0.5)+')';ctx.fillRect(Math.round(cx-8+i*4+Math.sin((G.t+i*9)/6)*2),Math.round(cy-(1-k)*20-i*3),3,1);}return;}
  if(st==='deflate'){ // the jelly goes flat and wide
    ctx.save();ctx.globalAlpha=0.3+k*0.7;ctx.translate(cx,y+e.h);ctx.scale(1+(1-k)*0.7,Math.max(0.1,k));ctx.translate(-cx,-y-e.h);drawEnemy(e,x,y,f);ctx.restore();
    if(k<0.6){ctx.fillStyle='rgba(240,160,64,'+(k)+')';ctx.fillRect(x-2,y+e.h-2,e.w+4,3);}return;}
  if(st==='flip'){ // crabs and snails flip over and sink
    ctx.save();ctx.globalAlpha=Math.min(1,k*1.5);ctx.translate(cx,cy);ctx.scale(1,-1);ctx.translate(-cx,-cy);drawEnemy(e,x,y-(1-k)*6,f);ctx.restore();
    for(let i=0;i<3;i++){if(((G.t>>2)+i)%3===0){ctx.fillStyle='rgba(255,255,255,0.6)';ctx.fillRect(Math.round(cx-6+i*6),Math.round(cy-(1-k)*12-i*2),2,2);}}return;}}
function drawEnemy(e,x,y,f){const fl=e.flash>0;if(fl){ctx.save();ctx.filter='brightness('+(reduced()?1.5:2+2*(1-e.hp/e.maxhp)).toFixed(1)+')';}
  const shakeX=e.state==='windup'?((G.t&1)?1:-1):0;
  switch(e.kind){
    case 'boss':drawShadow(x+11,y+22,28);if(e.dream){ctx.fillStyle='rgba(196,140,255,'+(0.55+0.25*Math.sin(G.t/9)).toFixed(2)+')';for(let k=0;k<8;k++){const a=k*Math.PI/4+G.t/40;ctx.fillRect(Math.round(x+11+Math.cos(a)*18)-1,Math.round(y+11+Math.sin(a)*14)-1,3,3);}ctx.fillStyle='rgba(232,208,255,0.6)';for(let k=0;k<12;k++){const a=k*Math.PI/6-G.t/60;ctx.fillRect(Math.round(x+11+Math.cos(a)*26),Math.round(y+11+Math.sin(a)*20),2,2);}lights.push({x:x+11,y:y+11,r:30});}ctx.drawImage(BOSS[f],x-5+shakeX,y-10);lights.push({x:x+11,y:y+2,r:G.bossPhase===2?52:40});break;
    case 'blue':drawShadow(x+5,y+12,10);ctx.drawImage(BLUE[f],x-3+shakeX,y-4+(f?1:0));lights.push({x:x+5,y:y+3,r:22});break;
    case 'candle':drawShadow(x+5,y+12,12);ctx.drawImage((e.face<0?CANDLE_L:CANDLE)[f],x-3+shakeX,y-6);lights.push({x:x+5,y:y-5,r:16});break;
    case 'knight':{drawShadow(x+5,y+12,12);ctx.drawImage((e.face<0?KNIGHT_L:KNIGHT)[f],x-3+shakeX,y-6);lights.push({x:x+5,y:y-5,r:14});
      if(e.state==='windup'||e.state==='swing'){const sw=e.sw||1;ctx.save();ctx.translate(x+5+sw*6,y+4);const ang=e.state==='windup'?(sw>0?-1.9:1.9):(sw>0?-1.9+Math.min(1,e.st/10)*3.0:1.9-Math.min(1,e.st/10)*3.0);ctx.rotate(ang);ctx.drawImage(SWORD,-8,-15,16,16);ctx.restore();}break;}
    case 'slime':{const z=e.z||0;drawShadow(x+6,y+9,12-z*0.4);ctx.drawImage(SLIME[e.state==='hop'?1:f],x-2,y-7-z);lights.push({x:x+6,y:y+2-z,r:20});break;}
    case 'snowslime':{const z=e.z||0;drawShadow(x+6,y+9,12-z*0.4);ctx.drawImage(SNOWSLIME[e.state==='hop'?1:f],x-2,y-7-z);break;}
    case 'icebat':{drawShadow(x+6,y+14,8);ctx.drawImage(ICEBAT[(G.t>>2)&1],x-2,y-4+Math.sin(G.t/5)*1.5);break;}
    case 'beetle':{drawShadow(x+6,y+10,13);if(e.state==='roll'){ctx.save();ctx.translate(x+6,y+4);ctx.rotate(e.st*0.35*e.face);ctx.drawImage(BEETLE[2],-8,-8);ctx.restore();}else{ctx.drawImage((e.face<0?BEETLE_L:BEETLE)[e.state==='dizzy'?0:f],x-2+(e.state==='windup'?shakeX:0),y-6);if(e.state==='dizzy'&&(G.t>>3&1)){ctx.fillStyle='#fffaf0';ctx.fillRect(x,y-8,2,2);ctx.fillRect(x+10,y-9,2,2);}}break;}
    case 'vine':{const st=e.state;ctx.drawImage(VINE[st==='hide'?0:st==='rise'?1:2],x-2+(st==='grab'?shakeX:0),y-6-(st==='rise'?Math.min(4,e.st/4):0));if(st==='rise'){ctx.fillStyle='rgba(255,182,217,0.5)';ctx.fillRect(x-2,y+10,16,2);}break;}
    case 'crab':{drawShadow(x+7,y+11,14);ctx.drawImage((e.face<0?CRAB_L:CRAB)[e.state==='lunge'?1:f],x-1+shakeX,y-5);break;}
    case 'gull':{drawShadow(x+6,y+14,10);ctx.drawImage(GULL[(G.t>>2)&1],x-2,y-6+Math.sin(G.t/6)*1.5);break;}
    case 'crumb':{drawShadow(x+6,y+9,12);ctx.drawImage(CRUMB[(G.t>>2)&1],x-2+shakeX,y-6);lights.push({x:x+6,y:y+2,r:12});break;}
    case 'jelly':{drawShadow(x+6,y+12,8);ctx.drawImage(JELLY[(G.t>>3)&1],x-2,y-4+Math.sin(G.t/6)*1.5);break;}
    case 'tent':{const up=Math.min(1,e.st/30);ctx.drawImage(TENT[e.st>30&&e.st<50?1:0],x-2,y-6-up*2);if(e.st<30){ctx.fillStyle='rgba(143,192,255,'+(0.6-up*0.4)+')';ctx.fillRect(x-2,y+6,16,3);}break;}
    case 'kraken':{if(e.sub){ctx.fillStyle='rgba(143,192,255,0.6)';for(let k=0;k<3;k++)ctx.fillRect(x+2+k*7+((G.t>>3)&1),y+6+((G.t+k*5)>>4&1)*2,4,2);}else{drawShadow(x+11,y+20,26);ctx.drawImage(KRAKEN[f],x-1,y-6+Math.sin(G.t/9)*1.5);}break;}
    case 'ovenlord':{drawShadow(x+12,y+22,34);ctx.save();ctx.translate(x+12,y+10);ctx.scale(1.5,1.5);ctx.drawImage((e.face<0?OVENLORD_L:OVENLORD)[e.state==='bake'&&e.st>20?1:f],-12+shakeX,-14+(e.state==='stomp'&&e.st<24?(G.t&1):0));ctx.restore();lights.push({x:x+12,y:y+8,r:e.state==='bake'?48:34});break;}
    case 'marshal':{drawShadow(x+10,y+18,24);ctx.save();ctx.translate(x+10,y+9);ctx.scale(1.5,1.5);ctx.drawImage((e.face<0?MARSHAL_L:MARSHAL)[f],-8+(e.state==='windup'?shakeX:0),-9);ctx.restore();
      if(e.state==='windup'||e.state==='charge'){ctx.fillStyle='rgba(191,239,255,0.5)';ctx.fillRect(x-2,y+e.h+1,24,1);}break;}
    case 'bat':{drawShadow(x+6,y+14,8);ctx.drawImage(BAT[(G.t>>2)&1],x-2,y-4+Math.sin(G.t/5)*1.5);lights.push({x:x+6,y:y+2,r:16});break;}
    case 'wisp':{const fl2=e.state==='flare';if(fl2){ctx.save();ctx.filter='brightness(1.8)';}ctx.drawImage(WISP[(G.t>>3)&1],x-1,y-2+Math.sin(G.t/7)*2,fl2?14:10,fl2?14:10);if(fl2)ctx.restore();lights.push({x:x+4,y:y+2,r:fl2?36:18});break;}
    case 'snail':drawShadow(x+7,y+10,14);ctx.drawImage((e.face<0?SNAIL_L:SNAIL)[f],x-1+shakeX,y-7);lights.push({x:x+7,y:y-1,r:18});break;
    case 'willo':{const fl2=e.state==='flare';if(fl2){ctx.save();ctx.filter='brightness(1.6)';}ctx.drawImage(WILLO[(G.t>>3)&1],x-1,y-2+Math.sin(G.t/6)*2,fl2?14:10,fl2?14:10);if(fl2)ctx.restore();lights.push({x:x+4,y:y+2,r:fl2?34:18});break;}
    case 'train':{const fl=e.di<0;drawShadow(x+9,y+14,18);ctx.fillStyle='#1a0d12';ctx.fillRect(x,y+2,18,12);ctx.fillStyle='#2a2438';ctx.fillRect(x+1,y+3,16,10);ctx.fillStyle='#3c3c52';ctx.fillRect(x+2,y+4,14,3);ctx.fillStyle='#c41e1e';ctx.fillRect(x+2,y+8,14,2);
      const fx=fl?x+2:x+12;ctx.fillStyle='#ffd23f';ctx.fillRect(fx,y-2,4,5);ctx.fillStyle='#1a0d12';ctx.fillRect(fx-1,y-3,6,1);ctx.fillStyle='#ffd23f';ctx.fillRect(fl?x:x+16,y+5,2,3);ctx.fillStyle='#fff3a0';ctx.fillRect(fl?x:x+17,y+6,1,1);
      for(const wx of[3,8,13]){ctx.fillStyle='#1a0d12';ctx.fillRect(x+wx-1,y+12,4,3);ctx.fillStyle=(G.t>>2)&1?'#ff3b1f':'#c41e1e';ctx.fillRect(x+wx,y+13,2,1);}lights.push({x:fl?x:x+18,y:y+6,r:22});break;}
    case 'drip':{const bob=(G.t>>3)&1;ctx.fillStyle='#8a5a2a';ctx.fillRect(x+3,y-8,2,8+bob);ctx.fillStyle='#c8893a';ctx.fillRect(x,y+bob,8,9);ctx.fillRect(x+1,y+9+bob,6,2);ctx.fillStyle='#e0a850';ctx.fillRect(x+1,y+1+bob,3,4);ctx.fillStyle='#fff0c8';ctx.fillRect(x+2,y+2+bob,1,2);ctx.fillStyle='#1a0d12';ctx.fillRect(x+2,y+5+bob,1,1);ctx.fillRect(x+5,y+5+bob,1,1);break;}
    case 'regent':{const z=e.z||0;drawShadow(x+11,y+e.h+2,16);const yy=y-z+Math.sin(G.t/6)*1.5;ctx.save();if(e.face<0){ctx.translate(x*2+e.w,0);ctx.scale(-1,1);}ctx.drawImage(GULL[e.state==='perch'?0:(G.t>>2)&1],x-5+shakeX,yy-16,32,32);ctx.restore();const ox=e.face<0?13:1;ctx.fillStyle='#e0a850';ctx.fillRect(x+ox,yy-14,9,3);ctx.fillStyle='#fff0c8';ctx.fillRect(x+ox+1,yy-13,7,1);ctx.fillStyle='#fffaf0';ctx.fillRect(x+ox+1,yy-18,1,4);ctx.fillRect(x+ox+4,yy-20,1,6);ctx.fillRect(x+ox+7,yy-18,1,4);break;}
    case 'chewy':{drawShadow(x+5,y+12,12);ctx.drawImage((e.face<0?CHEWY_L:CHEWY)[e.state==='windup'?1:f],x-3+shakeX,y-6);break;}
    case 'bogtoad':{const z=e.z||0;drawShadow(x+10,y+16,22-z*0.5);ctx.drawImage((e.face<0?BOGTOAD_L:BOGTOAD)[e.state==='hop'?1:f],x-2,y-6-z);break;}
    case 'butler':{drawShadow(x+7,y+17,16);const img=(e.face<0?BUTLER_L:BUTLER)[e.state==='windup'?1:e.state==='dash'?1:(f&1)];ctx.drawImage(img,x-1+(e.state==='windup'?shakeX:0),y-4+(e.state==='wander'&&(G.t>>3&1)?1:0));break;}
    case 'golem':{drawShadow(x+9,y+19,20);const img=(e.face<0?GOLEM_L:GOLEM)[e.state==='stun'?2:e.state==='charge'?1:0];ctx.drawImage(img,x-1+(e.state==='windup'?shakeX:0)+(e.state==='charge'?e.face*2:0),y-2+(e.state==='wander'&&(f&1)?1:0));if(e.state!=='stun')lights.push({x:x+9,y:y+8,r:e.state==='windup'||e.state==='charge'?26:16});
      if(e.state!=='stun')lights.push({x:x+9,y:y+8,r:e.state==='windup'?30:22});else if(G.t>>3&1){ctx.fillStyle='#fffaf0';ctx.fillRect(x+1,y-6,2,2);ctx.fillRect(x+15,y-8,2,2);ctx.fillRect(x+8,y-9,2,2);}break;}
    case 'toad':{const z=e.z||0;drawShadow(x+10,y+16,22-z*0.5);ctx.drawImage((e.face<0?TOAD_L:TOAD)[e.state==='hop'?1:f],x-2,y-6-z);lights.push({x:x+10,y:y+2-z,r:30});break;}
    default:drawShadow(x+5,y+12,10);ctx.drawImage(EMBER[f],x-3+shakeX,y-4+(f?1:0)+(e.state==='windup'?-1:0));lights.push({x:x+5,y:y+3,r:e.state==='windup'?30:22});
      if(G.t%6===0)G.fx.push({x:e.x+3+Math.random()*4,y:e.y-2,vx:(Math.random()-0.5)*0.3,vy:-0.4-Math.random()*0.3,life:18,col:'#ffd23f'});}
  if(fl)ctx.restore();
  if(!e.boss&&e.maxhp>1&&e.hp<e.maxhp&&e.hp>0){const w=e.mini?20:10;const n=e.maxhp;const pw=Math.max(2,Math.floor((w-(n-1))/n));for(let i=0;i<n;i++){ctx.fillStyle=i<e.hp?(e.hp<=n/2?'#ff5a2b':'#ffd23f'):'#2a1a2c';ctx.fillRect(x+i*(pw+1),y+e.h+3,pw,2);}}
  if(e.pinned>0){ctx.fillStyle='#bfefff';ctx.fillRect(x+1,y-6,2,6);ctx.fillRect(x+7,y-8,2,8);ctx.fillRect(x+4,y+4,2,5);ctx.fillStyle='#3e6fd8';ctx.fillRect(x+1,y-7,2,1);ctx.fillRect(x+7,y-9,2,1);}}
function drawHazards(cx,cy){for(const h of G.hazards||[]){const x=h.x*T-cx,y=h.y*T-cy;if(x<-48||y<-48||x>W+48||y>H+48)continue;const w=(h.w||1)*T,hh=(h.h||1)*T;
    if(h.k==='flue'){ctx.fillStyle='#2a1c1c';ctx.fillRect(x+2,y+2,12,12);ctx.fillStyle=h.on?'#ff9a3c':'#4a3030';for(let k=0;k<3;k++)ctx.fillRect(x+3,y+4+k*4,10,2);if(h.on){const f=(G.t>>2)&1;ctx.fillStyle='#ffd23c';ctx.fillRect(x+5,y-2-f*2,2,6);ctx.fillRect(x+9,y-4+f*2,2,8);ctx.fillStyle='#ff6a1f';ctx.fillRect(x+7,y-6-f,2,10);}}
    else if(h.k==='bramble'){ctx.fillStyle='#2f4a22';ctx.fillRect(x+1,y+3,w-2,hh-4);ctx.fillStyle='#6b8f4a';for(let i=0;i<w-2;i+=5)ctx.fillRect(x+1+i,y+3+((i>>1)%3)*3,2,2);ctx.fillStyle='#1a2a14';for(let i=2;i<w-2;i+=6)ctx.fillRect(x+i,y+hh-5,1,3);ctx.fillStyle='#e8d0f0';for(let i=3;i<w-2;i+=7)ctx.fillRect(x+i,y+2,1,1);}
    else if(h.k==='gust'){ctx.fillStyle='rgba(255,255,255,0.4)';for(let k=0;k<5;k++){if(h.dx){const ph=(G.t*2+k*17)%(w-6);ctx.fillRect(x+(h.dx>0?ph:w-6-ph),y+3+(k*7)%(hh-4),6,1);}else{const ph=(G.t*2+k*17)%(hh-6);ctx.fillRect(x+3+(k*7)%(w-4),y+((h.dy||1)>0?ph:hh-6-ph),1,6);}}}
    else if(h.k==='icicle'){if(h.state==='shard'){const yy=h.fy-cy;ctx.fillStyle='#dff4ff';ctx.fillRect(x+3,yy+10,3,2);ctx.fillRect(x+9,yy+12,2,2);ctx.fillRect(x+6,yy+7,2,3);}else{const yy=h.state==='fall'?h.fy-cy:y+6;ctx.fillStyle='#9cc8ff';ctx.fillRect(x+5,yy,6,4);ctx.fillRect(x+6,yy+4,4,4);ctx.fillRect(x+7,yy+8,2,4);ctx.fillStyle='#eaf8ff';ctx.fillRect(x+6,yy+1,1,6);if(h.state!=='fall'&&(G.t%60)<6)ctx.fillRect(x+7,yy+12+(G.t%60),1,2);}}}}
function drawEnts(){const cx=Math.round(G.cam.x),cy=Math.round(G.cam.y);drawHazards(cx,cy);const f=(G.t>>3)&1;
  const list=[...G.ents.map(e=>({z:e.y+e.h+(e.fly?40:0),e})),{z:P.y+P.h,e:P}].sort((a,b)=>a.z-b.z);
  for(const{e}of list){const x=Math.round(e.x-cx),y=Math.round(e.y-cy);
    if(e.type==='player'){if(P.hurt&&(G.t&2)&&!reduced())continue;if(G.photo&&G.photo.noPuff)continue;
      if(P.melting){const k=P.melting/90;ctx.fillStyle=toastColor(1);ctx.fillRect(x-4-(1-k)*4|0,y+10,18+(1-k)*8|0,5);ctx.save();ctx.translate(x+5,y+15);ctx.scale(1,Math.max(0.05,k));ctx.translate(-x-5,-y-15);drawMallow(x-3,y-3,0,0,1,'sad');ctx.restore();continue;}
      if(P.carried)continue;
      if(P.falling){const k=Math.max(0.05,P.falling/36);ctx.save();ctx.translate(x+5,y+8);ctx.scale(k,k);ctx.rotate((1-k)*2);ctx.translate(-x-5,-y-8);drawMallow(x-3,y-3,0,0,P.toast,'sad');ctx.restore();continue;}
      drawShadow(x+5,y+13,12-(P.z||0)*0.4);const tint=P.frozen?'frozen':P.cold>0.5?'frozen':P.soggy?'soggy':undefined;
      if(P.squeeze){const k=Math.sin(P.squeeze.t/P.squeeze.dur*Math.PI);ctx.save();ctx.translate(x+5,y+13);ctx.scale(1+k*0.6,1-k*0.6);ctx.translate(-x-5,-y-13);drawMallow(x-3,y-3,P.dir,0,P.toast,'sad',0,tint);ctx.restore();continue;}
      if(P.hop){drawMallow(x-3,y-3-(P.z||0),0,0,P.toast,'happy',0,tint);continue;}
      if(P.atkType==='sweep'){const k=1-P.atk/12;ctx.strokeStyle='rgba(191,239,255,'+(1-k)+')';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x+5,y+5,10+k*36,0,7);ctx.stroke();}
      if(P.charge>0&&P.charge<40){ctx.strokeStyle='rgba(191,239,255,0.8)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x+5,y+5,12,-Math.PI/2,-Math.PI/2+P.charge/40*Math.PI*2);ctx.stroke();}
      if(P.charge>=40&&(G.t>>2&1)){ctx.strokeStyle='#bfefff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x+5,y+5,12,0,7);ctx.stroke();}
      if(P.roll){for(let g=2;g>=1;g--){const gx=x-P.rollDir.x*g*5,gy=y-P.rollDir.y*g*5;ctx.save();ctx.globalAlpha=0.18*g;ctx.translate(gx+5,gy+5);ctx.rotate((16-P.roll+g*3)/16*Math.PI*2*(P.rollDir.x<0?-1:1));ctx.translate(-gx-5,-gy-5);drawMallow(gx-3,gy-3,0,0,P.toast,'happy',0,tint);ctx.restore();}
        ctx.save();ctx.translate(x+5,y+5);ctx.rotate((16-P.roll)/16*Math.PI*2*(P.rollDir.x<0?-1:1));ctx.translate(-x-5,-y-5);drawMallow(x-3,y-3,0,0,P.toast,'happy',0,tint);ctx.restore();continue;}
      const mood=P.hurt>20?'hurt':P.heating?'sad':'ok';const sq=P.anim?0:Math.sin(P.idle/18)*1.3;
      drawWeapon(x-3,y-3,true);drawMallow(x-3,y-3,faceDir(),P.anim?(P.frame%6):0,P.toast,mood,sq,tint);drawHat(x-3,y-3+Math.round(sq)+(P.anim&&WALK[P.frame%6][1]?1:0),faceDir());drawWeapon(x-3,y-3,false);
      if(P.ride){const rx=x-3,ry=y-3;ctx.fillStyle='#1a0d12';ctx.fillRect(rx+1,ry+8,14,6);ctx.fillStyle='#8a5a2a';ctx.fillRect(rx+2,ry+9,12,3);ctx.fillStyle='#4a2a14';ctx.fillRect(rx+3,ry+9,10,2);ctx.fillStyle='#6a6a80';ctx.fillRect(rx+3,ry+13,2,1);ctx.fillRect(rx+11,ry+13,2,1);} // the cart's front wall sits over Puff's feet while riding
      if(P.soggy&&G.t%12===0)G.fx.push({x:P.x+Math.random()*10,y:P.y+12,vx:0,vy:0.3,life:10,col:'#8fc0ff'});continue;}
    if(e.dead){drawDeath(e,x,y,f);continue;}
    if(e.hurt&&(G.t&2)&&!e.flash&&!reduced())continue;
    if(e.state==='windup'&&!e.boss){const k=(e.st%24)/24;ctx.strokeStyle='rgba(255,210,63,'+(0.8-k*0.6)+')';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(x+e.w/2,y+e.h+1,3+k*7,1.5+k*3,0,0,7);ctx.stroke();}
    if(e.elite){ctx.save();ctx.filter='hue-rotate(290deg) saturate(1.3)';}drawEnemy(e,x,y,f);if(e.elite){ctx.restore();if(G.t>>3&1){ctx.fillStyle='#d8b4f0';ctx.fillRect(x+e.w-1,y-3,2,2);}}
    if(P.carried===e){drawMallow(x-2,y+8,0,0,P.toast,'hurt',0,P.soggy?'soggy':undefined);}
    if(e.boss3){ctx.fillStyle='#1a0d12';ctx.fillRect(x-7,y-18,36,4);ctx.fillStyle=e.sub?'#5a4a8a':'#c98ad8';ctx.fillRect(x-6,y-17,Math.round(34*e.hp/e.maxhp),2);}
    if(e.boss4){ctx.fillStyle='#1a0d12';ctx.fillRect(x-7,y-26,38,4);ctx.fillStyle=G.bossPhase===2?'#ff3b1f':'#ff8c1a';ctx.fillRect(x-6,y-25,Math.round(36*e.hp/e.maxhp),2);}
    if(e.boss2){ctx.fillStyle='#1a0d12';ctx.fillRect(x-7,y-18,36,4);ctx.fillStyle='#bfefff';ctx.fillRect(x-6,y-17,Math.round(34*e.hp/e.maxhp),2);}
    if(e.boss){ctx.fillStyle='#1a0d12';ctx.fillRect(x-7,y-16,36,4);ctx.fillStyle=G.bossPhase===2?'#ff3b1f':'#ffd23f';ctx.fillRect(x-6,y-15,Math.round(34*e.hp/e.maxhp),2);}}
  if(P.prompt&&!G.msg&&!P.atk&&!P.roll&&!G.choice){const bx=Math.round(P.prompt.x-cx)-6,by=Math.round(P.prompt.y-cy)-16+Math.round(Math.sin(G.t/9)*1.5);ctx.fillStyle='#1a0d12';ctx.fillRect(bx-1,by-1,14,13);ctx.fillRect(bx+4,by+12,4,2);ctx.fillStyle=P.prompt.push?'#c9a0ff':'#ffb347';ctx.fillRect(bx,by,12,11);ctx.fillStyle='#1a0d12';ctx.font='8px "Press Start 2P", monospace';ctx.textAlign='center';ctx.textBaseline='top';ctx.fillText(P.prompt.push?'>':'A',bx+6,by+2);}
  drawMeteors(cx,cy,f);
  for(const s of G.shots){const sx=Math.round(s.x-cx),sy=Math.round(s.y-cy);if(s.sticky){ctx.fillStyle='#1a0d12';ctx.fillRect(sx-1,sy,6,6);ctx.fillStyle='#c8893a';ctx.fillRect(sx,sy+1,4,4);ctx.fillStyle='#fff0c8';ctx.fillRect(sx+1,sy+1,1,1);}else if(s.mud){ctx.fillStyle='#1a0d12';ctx.fillRect(sx-1,sy,7,5);ctx.fillRect(sx,sy-1,5,7);ctx.fillStyle='#6b4522';ctx.fillRect(sx,sy,5,5);ctx.fillStyle='#a8703a';ctx.fillRect(sx+1,sy+1,2,1);}else if(s.gum){ctx.fillStyle='#1a0d12';ctx.fillRect(sx,sy+1,6,4);ctx.fillRect(sx+1,sy,4,6);ctx.fillStyle=(s.life>>2&1)?'#8fe38f':'#ff6ab0';ctx.fillRect(sx+1,sy+1,4,4);ctx.fillStyle='#fffaf0';ctx.fillRect(sx+2,sy+1,1,1);}else if(s.ink){ctx.fillStyle='#2a1040';ctx.fillRect(sx,sy+1,6,4);ctx.fillRect(sx+1,sy,4,6);ctx.fillStyle='#5a3a7a';ctx.fillRect(sx+2,sy+2,2,2);}else if(s.ice){ctx.fillStyle='#1a2a5a';ctx.fillRect(sx+2,sy,2,8);ctx.fillRect(sx+1,sy+1,4,5);ctx.fillStyle='#bfefff';ctx.fillRect(sx+2,sy+1,2,5);ctx.fillStyle='#ffffff';ctx.fillRect(sx+2,sy+1,1,2);}else{ctx.drawImage(FIREBALL[f],sx,sy);lights.push({x:s.x+3-cx,y:s.y+3-cy,r:14});}}
  if(G.F){const F=G.F;const fx=Math.round(F.x-cx),fy=Math.round(F.y-cy);drawShadow(fx+5,fy+13,10);const moving=Math.hypot(P.x-F.x,P.y-F.y)>16&&!F.parked;drawMallow(fx-3,fy-3,P.dir,moving?(F.frame>>3)&3:0,F.toast,F.heating?'sad':'happy',moving?0:Math.sin(F.frame/16)*1.2);
    if(F.toast>0.05){ctx.fillStyle='#1a0d12';ctx.fillRect(fx-3,fy-8,16,3);ctx.fillStyle=F.toast>0.7?'#ff3b1f':'#deaa5a';ctx.fillRect(fx-2,fy-7,Math.round(14*F.toast),1);}}
  if(P.spearOut){const s=P.spearOut;ctx.save();ctx.translate(Math.round(s.x-cx)+5,Math.round(s.y-cy)+5);ctx.rotate(s.ret?G.t*0.6:[Math.PI,0,-Math.PI/2,Math.PI/2][s.dir]);ctx.drawImage(SPEAR,-8,-12,16,16);ctx.restore();}
  if(P.frostProj){ctx.drawImage(FROST,Math.round(P.frostProj.x-cx)-3,Math.round(P.frostProj.y-cy)-6-Math.sin(P.frostProj.t/16*Math.PI)*10);}
  for(const st of G.steam){const a=Math.min(1,st.ttl/60)*0.55;ctx.fillStyle='rgba(235,245,255,'+a+')';for(let k=0;k<5;k++){const ang=k/5*6.28+G.t/40;ctx.beginPath();ctx.arc(st.x-cx+Math.cos(ang)*st.r*0.45,st.y-cy+Math.sin(ang)*st.r*0.35-(180-st.ttl)*0.05,st.r*0.45,0,7);ctx.fill();}}
  for(const p of G.fx){p.x+=p.vx;p.y+=p.vy;p.vy+=p.col==='#ffd23f'?0:0.05;p.life--;ctx.fillStyle=p.col;ctx.fillRect(Math.round(p.x-cx),Math.round(p.y-cy),2,2);}
  G.fx=G.fx.filter(p=>p.life>0);}
function faceDir(){return (P.dir8!=null&&P.dir8>=4&&P.dir8For===P.dir&&!P.atk)?P.dir8:P.dir;}
function drawWeapon(x,y,behind){if(!P.atk)return;const spear=P.atkType==='spear';
  const hx=x+8,hy=y+9;const base=[Math.PI,0,-Math.PI/2,Math.PI/2][P.dir];
  if(behind!==(P.dir===1))return;
  ctx.save();ctx.translate(hx,hy);
  if(spear){const prog=1-P.atk/16;const ext=Math.round(14*Math.min(1,prog*2.2)-(prog>0.7?(prog-0.7)*20:0));
    ctx.rotate(base);ctx.drawImage(SPEAR,-8,-16-ext+(P.dir===1?-2:4),16,16);ctx.restore();return;}
  const prog=1-P.atk/14;const sweep=-1.3+prog*2.6;ctx.rotate(base+sweep);
  ctx.drawImage(SWORD,-8,P.dir===1?-19:-15,16,16);ctx.restore();
  ctx.save();ctx.translate(hx,hy);ctx.rotate(base);ctx.strokeStyle='rgba(255,255,255,'+(0.5-prog*0.4)+')';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,13,-Math.PI/2-1.3,-Math.PI/2+sweep);ctx.stroke();ctx.restore();}
function drawScene(){if(reduced())G.shake=Math.min(G.shake,1);ctx.save();if(G.shake){ctx.translate((Math.random()-0.5)*G.shake,(Math.random()-0.5)*G.shake);}if(G.zoom&&G.zoom!==1){ctx.translate(W/2,(H-HUD)/2);ctx.scale(G.zoom,G.zoom);ctx.translate(-W/2,-(H-HUD)/2);}
  ctx.beginPath();ctx.rect(0,0,W,H-HUD);ctx.clip();drawMap();drawEnts();drawActors();drawAmbience();drawLights();
  if(G.map.interior||G.mapName==='cave'||G.mapName==='mines'){ctx.fillStyle=G.mapName!=='cave'&&!G.map.interior?'rgba(40,10,30,0.2)':G.mapName==='cave'?'rgba(20,10,40,0.25)':'rgba(255,200,120,0.08)';ctx.fillRect(0,0,W,H);}
  if(G.flags.bossFight&&G.bossPhase===2){ctx.fillStyle='rgba(30,0,10,'+(reduced()?0.28:0.28+Math.sin(G.t/9)*0.06)+')';ctx.fillRect(0,0,W,H);}
  if(G.ink>0){G.ink--;ctx.fillStyle='rgba(20,8,40,'+Math.min(0.85,G.ink/60)+')';ctx.fillRect(0,0,W,H);}
  drawDarkness();if(G.mapName==='overworld'){const n=nightAmount();if(n>0){ctx.fillStyle=`rgba(20,20,90,${0.18*n})`;ctx.fillRect(0,0,W,H);}}
  if(G.mapName==='coast'&&G.flags.beaconLit)drawBeam();
  if(G.hail.length){for(const h of G.hail){const sx=Math.round(h.x-G.cam.x),sy=Math.round(h.y-G.cam.y);if(sy>H-HUD)continue;if(h.t<h.dur){const k=h.t/h.dur;ctx.fillStyle='rgba(20,20,50,'+(0.18+0.32*k).toFixed(2)+')';ctx.fillRect(sx-1-Math.round(k*2),sy-1,3+Math.round(k*4),2);const hy=Math.round(sy-(1-k)*96);if(hy>-4&&hy<H-HUD){ctx.fillStyle='#4a6a9a';ctx.fillRect(sx-2,hy-3,5,5);ctx.fillStyle='#dfe9f5';ctx.fillRect(sx-1,hy-2,3,3);ctx.fillStyle='#ffffff';ctx.fillRect(sx-1,hy-2,1,1);}}else{const k=(h.t-h.dur)/8;ctx.fillStyle='rgba(255,255,255,'+(0.8*(1-k)).toFixed(2)+')';const o=1+Math.round(k*4);ctx.fillRect(sx-o,sy,1,1);ctx.fillRect(sx+o,sy,1,1);ctx.fillRect(sx,sy-o,1,1);ctx.fillRect(sx,sy+o,1,1);}}}
  if(fogHere())drawFog();
  if(rainHere()){ctx.fillStyle='rgba(30,50,90,0.16)';ctx.fillRect(0,0,W,H);}if(G.lightning>0){ctx.fillStyle='rgba(235,240,255,'+lightningAlpha()+')';ctx.fillRect(0,0,W,H);}if(blizzardHere()){ctx.fillStyle='rgba(225,236,255,'+(0.2+(reduced()?0:Math.sin(G.t/40)*0.04))+')';ctx.fillRect(0,0,W,H);}
  ctx.restore();}
// once lit, the lighthouse sweeps a bar of light over the bay at night
function drawBeam(){const n=nightAmount();if(n<=0)return false;const o=G.map.objs.find(q=>q.type==='lighthouse');if(!o)return false;const x=o.x*T+16-G.cam.x,y=o.y*T-52-G.cam.y;const a=G.t/110;const L=230,sp=0.16;
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle='rgba(255,220,120,'+(0.22*n)+')';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(a-sp)*L,y+Math.sin(a-sp)*L*0.55);ctx.lineTo(x+Math.cos(a+sp)*L,y+Math.sin(a+sp)*L*0.55);ctx.closePath();ctx.fill();
  ctx.fillStyle='rgba(255,240,180,'+(0.5*n)+')';ctx.fillRect(x-3,y-2,6,4);ctx.restore();return true;}
// cave darkness and night: a dark layer with a hole around Puff (bigger with the lamp) and soft holes around fires
const PLAQUE_COL={toad:'#ff8c3a',golem:'#8a8a9a',bogtoad:'#7fa84a',butler:'#d06a90',chewy:'#e0a850',marshal:'#8fc0ff',kraken:'#5a7ad0',ovenlord:'#ffb347',boss:'#ff3b1f'}; // each plaque wears its boss's colour
function drawFog(){const px=Math.round(P.x-G.cam.x)+5,py=Math.round(P.y-G.cam.y)+5;const r=(G.items.lamp||G.hat==='helmet'||snackOn('glow'))?72:54;
  bctx.globalCompositeOperation='source-over';bctx.clearRect(0,0,W,H);bctx.fillStyle=G.mapName==='swamp'?'rgba(196,204,190,0.74)':'rgba(214,220,232,0.74)';bctx.fillRect(0,0,W,H-HUD);
  bctx.globalCompositeOperation='destination-out';let g=bctx.createRadialGradient(px,py,r*0.35,px,py,r);g.addColorStop(0,'rgba(0,0,0,0.9)');g.addColorStop(1,'rgba(0,0,0,0)');bctx.fillStyle=g;bctx.fillRect(px-r,py-r,r*2,r*2);
  for(const l of lights){if(l.r<14)continue;const rr=l.r*0.8;g=bctx.createRadialGradient(l.x,l.y,2,l.x,l.y,rr);g.addColorStop(0,'rgba(0,0,0,0.6)');g.addColorStop(1,'rgba(0,0,0,0)');bctx.fillStyle=g;bctx.fillRect(l.x-rr,l.y-rr,rr*2,rr*2);}
  bctx.globalCompositeOperation='source-over';ctx.drawImage(buf,0,0);} // fog: a pale blanket with a clearing around Puff and around every light
function drawDarkness(){const night=G.mapName==='overworld'?nightAmount():0;const cave=G.mapName==='cave'||G.mapName==='mines';if(!cave&&night<=0)return;
  const alpha=cave?0.62:0.5*night;const px=Math.round(P.x-G.cam.x)+5,py=Math.round(P.y-G.cam.y)+5;const r=(G.items.lamp||G.hat==='helmet'||snackOn('glow'))?78:34;
  bctx.globalCompositeOperation='source-over';bctx.clearRect(0,0,W,H);bctx.fillStyle=cave?`rgba(8,4,18,${alpha})`:`rgba(10,8,50,${alpha})`;bctx.fillRect(0,0,W,H-HUD);
  bctx.globalCompositeOperation='destination-out';let g=bctx.createRadialGradient(px,py,r*0.3,px,py,r);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(1,'rgba(0,0,0,0)');bctx.fillStyle=g;bctx.fillRect(px-r,py-r,r*2,r*2);
  for(const l of lights){if(l.r<14)continue;const rr=l.r*1.1;g=bctx.createRadialGradient(l.x,l.y,2,l.x,l.y,rr);g.addColorStop(0,'rgba(0,0,0,0.9)');g.addColorStop(1,'rgba(0,0,0,0)');bctx.fillStyle=g;bctx.fillRect(l.x-rr,l.y-rr,rr*2,rr*2);}
  bctx.globalCompositeOperation='source-over';ctx.drawImage(buf,0,0);}

