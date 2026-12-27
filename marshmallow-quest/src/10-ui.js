// ---------- text, dialog, HUD ----------
function text(s,x,y,col='#fffaf0',align='left'){ctx.font='8px "Press Start 2P", monospace';ctx.textAlign=align;ctx.textBaseline='top';ctx.fillStyle='#1a0d12';ctx.fillText(s,x+1,y+1);ctx.fillStyle=col;ctx.fillText(s,x,y);}
function wrap(s,max=27){const out=[];for(const para of String(s).split('\n')){let line='';for(const w of para.split(' ')){if(w.length>max){if(line)out.push(line);out.push(w.slice(0,max));line=w.slice(max);continue;}
  if((line+' '+w).trim().length>max){out.push(line);line=w;}else line=line?line+' '+w:w;}out.push(line);}return out;}
function nextMsg(){if(G.msgQ.length){const m=G.msgQ.shift();const lines=wrap(m.t,facedWho(m.who)?24:27);if(lines.length>3){G.msgQ.unshift({t:lines.slice(3).join(' '),who:m.who});}G.msg={lines:lines.slice(0,3),who:m.who};G.msgChar=0;}
  else{G.msg=null;const cb=G.msgCb;G.msgCb=null;if(cb)cb();}}
function msgTotal(){return G.msg.lines.join('').length;}
function drawBox(x,y,w,h){ctx.fillStyle='rgba(23,17,28,0.94)';ctx.fillRect(x,y,w,h);ctx.fillStyle='#ffb347';ctx.fillRect(x,y,w,1);ctx.fillRect(x,y+h-1,w,1);ctx.fillRect(x,y,1,h);ctx.fillRect(x+w-1,y,1,h);ctx.fillStyle='#7a5a30';ctx.fillRect(x+1,y+1,w-2,1);ctx.fillRect(x+1,y+1,1,h-2);}
// ---------- portraits ----------
const PORTRAIT_FACE={Elder:{toast:0.2,hat:'cane'},Baker:{toast:0.05,hat:'chef'},Granny:{toast:0.4,hat:'bun'},Nibs:{toast:0.05,small:true},Fluff:{},Mallo:{},Squish:{},Dot:{},Bibi:{},'King Mallow':{crown:true},Puff:{}};
function moodFor(text){if(/!|\bthank|love|yay|hooray/i.test(text))return 'happy';if(/\.\.\.|sorry|melt|lost|cold|help/i.test(text))return 'sad';return 'ok';}
function drawPortrait(who,x,y,mood){const f=PORTRAIT_FACE[who];const sp=who==='Pyre Lord'?BOSS[0]:who==='Frost Marshal'?MARSHAL[0]:who==='Kraken'?KRAKEN[0]:who==='SIGN'?SIGN:who==='CHEST'?CHEST:null;
  ctx.fillStyle='#1a0d12';ctx.fillRect(x-1,y-1,22,22);ctx.fillStyle='#2a1a2c';ctx.fillRect(x,y,20,20);ctx.save();ctx.beginPath();ctx.rect(x,y,20,20);ctx.clip();
  if(f){ctx.translate(x+10,y+11);if(f.small)ctx.scale(1.1,1.1);else ctx.scale(1.25,1.25);drawMallow(-8,-8,0,0,f.toast||0,mood);if(who==='Puff')drawHat(-8,-8,0);
    if(f.hat==='chef'){ctx.fillStyle='#fffaf0';ctx.fillRect(-5,-11,10,4);ctx.fillRect(-6,-9,12,2);}else if(f.hat==='bun'){ctx.fillStyle='#d9d9d9';ctx.fillRect(-3,-11,6,3);ctx.fillStyle='#ff5aa5';ctx.fillRect(-1,-12,2,1);}
    else if(f.hat==='cane'){ctx.fillStyle='#8a5a2a';ctx.fillRect(7,-4,1,10);ctx.fillStyle='#d6a63a';ctx.fillRect(6,-5,3,1);}if(f.crown)drawCrown(-6,-14);}
  else if(sp===BOSS[0]){ctx.drawImage(sp,0,0,32,18,x-4,y+1,28,16);}else if(sp===MARSHAL[0]){ctx.drawImage(sp,0,0,16,9,x+2,y+2,16,9);ctx.drawImage(sp,0,9,16,7,x+2,y+11,16,7);}else if(sp===KRAKEN[0]){ctx.drawImage(sp,2,0,20,14,x,y+3,20,14);}
  else if(sp){ctx.drawImage(sp,x+2,y+2);}else{ctx.drawImage(SEAL,x+2,y+2,16,16);}
  ctx.restore();}
function facedWho(w){return !!w&&!/^(GATE|NG\+|PEDESTAL|SHELF|TROPHY|PORTRAIT|CAMPFIRE|LAMP|SEAL|GAUNTLET|TIDE|BLOCK|OVEN|Dot)$/.test(w);}
function drawMsg(){if(!G.msg)return;const bx=8,bh=48,by=H-HUD-bh-4;drawBox(bx,by,W-16,bh);const hasFace=facedWho(G.msg.who);const tx0=hasFace?bx+32:bx+8;
  if(hasFace)drawPortrait(G.msg.who,bx+6,by+6,moodFor(G.msg.lines.join(' ')));
  if(G.msg.who){const nw=G.msg.who.length*8+8;ctx.fillStyle='#ffb347';ctx.fillRect(bx+6,by-6,nw,11);ctx.fillStyle='#1a0d12';ctx.fillRect(bx+7,by-5,nw-2,9);text(G.msg.who,bx+10,by-4,'#ffb347');}
  const total=msgTotal();if(G.msgChar<total){G.msgChar+=1.5;if(G.t%3===0)audio.sfx('text');}let left=G.msgChar;
  G.msg.lines.forEach((l,i)=>{const n=Math.max(0,Math.min(l.length,Math.round(left)));left-=l.length;text(l.slice(0,n),tx0,by+9+i*12);});
  if(G.msgChar>=total&&(G.t>>4&1))text('▼',W-22,by+bh-12,'#ffb347');if(G.msgQ.length){text('hold B: skip',W-12,by-13,'#7a5a30','right');if(G.skipHold>0){ctx.fillStyle='#3a2a3c';ctx.fillRect(W-60,by-4,48,2);ctx.fillStyle='#ffb347';ctx.fillRect(W-60,by-4,Math.round(48*Math.min(1,G.skipHold/24)),2);}}}
function goalText(){if(!G.flags.sword)return'Talk to the ELDER in the pink donut house (west).';
  if(!G.freed.fluff&&!G.flags.spear)return'Free FLUFF in Toasty Woods (north, then east).';
  if(!G.flags.toadDead&&!G.flags.spear)return'Beat the MAGMA TOAD in Cinder Cave (east of the woods).';
  if(!G.flags.spear)return'Open the cooled chest in Cinder Cave to claim the FIRE SPEAR.';
  if(!G.flags.gate)return'Douse the burning gate of EMBER KEEP (far north) with B.';
  if(freedCount()<5)return'Free the caged buddies in Ember Keep. '+(5-freedCount())+' to go.';
  if(!G.flags.bossDead)return'Defeat the PYRE LORD in the throne room. Only the spear hurts him.';
  if(!G.freed.king)return'Douse King Mallow\'s cage with the spear.';
  return G.ngplus?'NEW GAME+ cleared! Ember Keep is cool twice over. The GAUNTLET pedestal awaits a faster time.':'Ember Keep is cool. Try the GAUNTLET at the trophy room pedestal, or NEW GAME+ from the title.';}
// ---------- quest log ----------
function questList(){const fc=freedCount();const main={id:'main',name:'Free the buddies',area:goalArea(),status:G.freed.king?'done':'active',line:G.goal||goalText()};
  const q=[main,
    {id:'donut',name:'Honey Donut delivery',area:'village',status:G.q.donut===2?'done':G.q.donut===1?'active':'new',line:G.q.donut===2?'Granny got her donut. Glaze Charm earned.':G.q.donut===1?'Bring the Baker\'s honey donut to Granny (yellow house).':'Talk to the Baker in the blue donut house.'},
    {id:'sprinkle',name:'Nibs\' golden sprinkle',area:'woods',status:G.q.sprinkle>=3?'done':G.q.sprinkle?'active':'new',line:G.q.sprinkle>=3?'Returned. Nibs is thrilled.':G.q.sprinkle===2?'Bring the sprinkle back to Nibs by the village path.':G.q.sprinkle===1?'Cut the bushes by the pond, west of the path.':'A kid named Nibs by the village path lost something.'},
    {id:'seals',name:'Marshmallow Seals',area:G.seals<1?'woods':G.seals<2?'cave':G.seals<4?'keep':G.seals<5?'peaks':'coast',status:G.seals>=6?'done':G.seals?'active':'new',line:G.seals>=6?'All six found. Puff is positively fluffy.':`${G.seals} of 6 found. Behind squeezes, flames, shelves, lava, ice and tides.`},
    {id:'coast',name:'Caramel Coast',area:'coast',status:G.items.compass?'done':G.visited.coast?'active':'new',line:G.items.compass?'The Kraken sleeps. Captain\'s Compass claimed.':G.visited.coast?'Cross the pools at low tide and board the Sugarplum.':'East of the woods. Hot sand, hotter crabs, and a wreck in the shallows.'},
    {id:'lighthouse',name:'Sugar Lighthouse',area:'coast',status:G.flags.beaconLit?'done':G.visited.lighthouse?'active':G.visited.coast?'new':'locked',line:G.flags.beaconLit?'The lamp is lit. Keeper\'s Glaze earned.':G.visited.lighthouse?'Crate on the plate, cross the gallery in the lulls, light the lamp at the top.':'An island south of the pools, reached at low tide. Its lamp went dark.'},
    {id:'forest',name:'Candy Cane Forest',area:'forest',status:G.opened.canechest?'done':G.visited.forest?'active':G.flags.spear?'new':'locked',line:G.opened.canechest?'The sweet spot is yours. Cane Sprinkles earned.':G.visited.forest?'Beetles are soft only while dizzy; vines rest after they grab. The east trail ends at a wall of canes.':'A path leaves Sugarfield to the southeast, past the cave road.'},
    {id:'yard',name:'Licorice Rail Yard',area:'peaks',status:G.flags.trainDead?'done':G.visited.yard?'active':G.visited.mines?'new':'locked',line:G.flags.trainDead?"The express is scrap. Conductor's Cap earned.":G.visited.yard?'Throw a switch as the express comes and let a buffer stop it. Three times.':'A door in the west wall of the Sugar Mines leads to the old rail yard.'},
    {id:'tower',name:'Toffee Tower',area:'peaks',status:G.flags.chewyDead?'done':G.visited.tower?'active':G.visited.peaks?'new':'locked',line:G.flags.chewyDead?'Sir Chewy is stuck for good. Plume earned.':G.visited.tower?'Climb the drips. Sir Chewy waits on the fifth floor.':'A tower stands on the south ridge of the Frosted Peaks.'},
    {id:'swamp',name:'Fudge Swamp',area:'swamp',status:G.flags.bogtoadDead?'done':G.visited.swamp?'active':G.visited.coast?'new':'locked',line:G.flags.bogtoadDead?'The Bog Toad sank. Fudge Crust earned.':G.visited.swamp?'Keep to firm ground; the Bog Toad sleeps in the north-east pit.':'A path leads south off the Caramel Coast into the mud.'},
    {id:'manor',name:'Gingerbread Manor',area:'forest',status:G.flags.butlerDead?'done':G.visited.manor?'active':G.visited.forest?'new':'locked',line:G.flags.butlerDead?'The butler is dismissed. Bow tie earned.':G.visited.manor?'Bookcases on wheels open the doors. The butler waits in the great hall.':'A manor on the north edge of the Candy Cane Forest. The door is open.'},
    {id:'mines',name:'Sugar Mines',area:'peaks',status:G.opened.helmet?'done':G.visited.mines?'active':G.visited.peaks?'new':'locked',line:G.opened.helmet?"The foreman's locker is open. Miner's Helmet earned.":G.visited.mines?'Ride the carts over the lava. A lever on the north landing throws the fork.':'A mine mouth in the south pines of the Peaks. The carts still run.'},
    {id:'golem',name:'Coal Hollow',area:'peaks',status:G.flags.golemDead?'done':G.flags.golemMet?'active':G.opened.helmet?'new':'locked',line:G.flags.golemDead?'The Coal Golem is cinders. Coal Crust earned.':G.flags.golemMet?'Dodge the charge so it slams a wall, then strike while it is dazed.':'A second fork by the locker leads down a shaft. Something eats the carts.'},
    {id:'grotto',name:'Glaze Grotto',area:'grotto',status:G.items.boots?'done':G.visited.grotto?'active':G.flags.spear?'new':'locked',line:G.items.boots?'Sugar Boots claimed.':G.visited.grotto?'Freeze a path to the island for the Sugar Boots.':'A flame seals stairs east of the pond. The spear can douse it.'},
    {id:'peaks',name:'Frosted Peaks',area:'peaks',status:G.items.mitten?'done':G.visited.peaks?'active':'new',line:G.items.mitten?'The Frost Marshal is sugar dust. Mitten Charm claimed.':G.visited.peaks?'Slide to the plate in Sugar Glacier and face the Frost Marshal.':'West past the pond. Cold enough to stiffen a marshmallow.'},
    {id:'sky',name:'Sky Bakery',area:'sky',status:G.flags.ovenDead?'done':G.visited.sky?'active':G.items.mitten?'new':'locked',line:G.flags.ovenDead?'The Oven Lord is cold. Oven Mitt claimed.':tops().owned.cloud?'Cloud Glaze claimed. The Great Oven door is hot. Open it.':G.visited.sky?'Cross the planks between gusts. Something glints on the west cloud.':'An updraft on the Peaks, north of the glacier, lifts a warm marshmallow skyward.'},
    {id:'specs',name:"The Elder's spectacles",area:'woods',status:G.q.specs>=3?'done':G.q.specs?'active':(G.flags.sword&&G.freed.fluff)?'new':'locked',line:G.q.specs>=3?'Found and returned. Nightcap earned.':G.q.specs===2?'Bring the spectacles back to the Elder.':G.q.specs===1?'Cut the bush patch in the north-west of the woods.':'The Elder has lost something. Ask him.'},
    {id:'pantry',name:"Baker's pantry raid",area:'village',status:G.q.pantry>=3?'done':G.q.pantry?'active':G.flags.spear?'new':'locked',line:G.q.pantry>=3?'A dozen doused. Chef Hat earned.':G.q.pantry?'Douse fire monsters: '+Math.min(12,stat('kills')-(G.q.pantryStart||0))+' of 12. Then see the Baker.':'The Baker needs a hand with pests.'},
    {id:'knit',name:"Granny's yarn",area:'peaks',status:G.q.knit>=3?'done':G.q.knit?'active':(G.visited.peaks||G.items.mitten)?'new':'locked',line:G.q.knit>=3?'Yarn returned. Knit Bonnet earned.':G.q.knit===2?'Bring the yarn back to Granny.':G.q.knit===1?'Find the yarn by the campfire south of the glacier door.':'Granny lost something on the Peaks.'},
    {id:'home',name:'Everyone home',area:'village',status:fc>=5?'done':fc?'active':'new',line:`${Math.min(fc,5)} of 5 buddies back in Donut Village. Visit them, or ask one along.`},
    {id:'gauntlet',name:'Boss gauntlet',area:'keep',status:G.best!=null?'done':G.cleared?'active':'locked',line:G.best!=null?'Best time '+fmtTime(G.best)+'. Beat it?':G.cleared?'The trophy room pedestal awaits.':'Finish the main quest first.'},
    {id:'rush',name:'Boss Rush',area:'keep',status:G.bestRush!=null?'done':rushReady()?'active':G.cleared?'new':'locked',line:G.bestRush!=null?'Best time '+fmtTime(G.bestRush)+'. Eight in a row.':rushReady()?'Every boss is beaten. The pedestal offers the full menu.':'Beat every boss and mini-boss: '+rushCount()+' of '+BOSS_FLAGS.length+'.'}];
  return q.filter(x=>x.status!=='locked');}
function drawQuests(){const qs=questList();const per=4;const pages=Math.max(1,Math.ceil(qs.length/per));G.questPage=Math.min(G.questPage||0,pages-1);let y=27;
  for(const q of qs.slice(G.questPage*per,G.questPage*per+per)){const col=q.status==='done'?'#7cc47a':q.status==='active'?'#ffd23f':'#b9a5c6';const mark=q.status==='done'?'v':q.status==='active'?'>':'?';text(mark+' '+q.name,8,y,col);y+=10;
    const ls=wrap(q.line,29).slice(0,q.id==='main'?3:2);for(const l of ls){text(l,16,y,'#e9d6c4');y+=10;}y+=3;}
  pauseFooter([(pages>1?'page '+(G.questPage+1)+'/'+pages+'  up/down   ':'')+'B: resume']);}
function goalArea(){if(!G.flags.sword)return'village';if(!G.freed.fluff&&!G.flags.spear)return'woods';if(!G.flags.spear)return'cave';return'keep';}
function drawBanner(){if(!G.banner)return;G.banner.t--;if(G.banner.t<=0){G.banner=null;return;}const lines=wrap(G.banner.text,27);const h=14+lines.length*11;const y=4-(G.banner.t>190?(G.banner.t-190)*2:0);
  drawBox(8,y,W-16,h);text(G.banner.title||'NEW GOAL',16,y+4,'#ffb347');lines.forEach((l,i)=>text(l,16,y+14+i*11));}
function drawHUD(){ctx.fillStyle='#17111c';ctx.fillRect(0,H-HUD,W,HUD);ctx.fillStyle='#4a3756';ctx.fillRect(0,H-HUD,W,1);uiShift(drawHUDBody);}
function drawHUDBody(){
  drawMallow(3,H-21,0,0,P.toast/P.cap,P.toast/P.cap>0.7?'sad':'ok',0,P.soggy?'soggy':undefined);text(P.soggy?'SOGGY':'TOAST',22,H-21,P.soggy?'#8fc0ff':'#b9a5c6');if(assistOn()&&!G.map.cold)text('ASSIST',70,H-21,'#8fc0ff');
  let capV=P.cap,flash=false;if(G.capAnim){const a=G.capAnim;a.t++;const k=Math.min(1,a.t/30);const e=1-Math.pow(1-k,3);capV=a.from+(a.to-a.from)*(e*1.15-(k>0.6?(k-0.6)*0.375:0));flash=a.t<48&&(a.t>>2&1);if(a.t>70)G.capAnim=null;}
  const bw=Math.round(60+(capV-1)*18);ctx.fillStyle='#2a1a14';ctx.fillRect(22,H-12,bw+2,8);const g=ctx.createLinearGradient(23,0,23+bw,0);g.addColorStop(0,'#fffaf0');g.addColorStop(0.5,'#deaa5a');g.addColorStop(1,'#40160f');
  ctx.fillStyle=g;ctx.fillRect(23,H-11,Math.round(bw*P.toast/P.cap),6);const warn=P.toast/P.cap>0.75&&(G.t>>3&1);ctx.fillStyle=flash?'#ffffff':warn?'#ff3b1f':'#8a5a2a';ctx.fillRect(22,H-12,bw+2,1);ctx.fillRect(22,H-5,bw+2,1);ctx.fillRect(22,H-12,1,8);ctx.fillRect(23+bw,H-12,1,8);
  if(P.heating&&(G.t>>3&1))text('HOT!',70,H-21,'#ff5a2b');
  if(G.map.cold){ctx.fillStyle='#17111c';ctx.fillRect(0,H-23,128,22);drawMallow(3,H-21,0,0,0,P.frozen?'hurt':P.cold>0.6?'sad':'ok',0,P.cold>0.5?'frozen':undefined);text(P.frozen?'FROZEN':'COLD',22,H-21,P.frozen&&(G.t>>3&1)?'#ffffff':'#8fc0ff');if(assistOn())text('ASSIST',78,H-21,'#8fc0ff');
    ctx.fillStyle='#14203a';ctx.fillRect(22,H-12,72,8);const cg=ctx.createLinearGradient(23,0,93,0);cg.addColorStop(0,'#e6fbff');cg.addColorStop(1,'#3e6fd8');ctx.fillStyle=cg;ctx.fillRect(23,H-11,Math.round(70*P.cold),6);ctx.fillStyle=P.cold>0.75&&(G.t>>3&1)?'#ffffff':'#3e6fd8';ctx.fillRect(22,H-12,72,1);ctx.fillRect(22,H-5,72,1);ctx.fillRect(22,H-12,1,8);ctx.fillRect(93,H-12,1,8);if(G.items.mitten)ctx.drawImage(MITTEN,98,H-22,12,12);}
  if(G.flags.charm){ctx.fillStyle='#ff5aa5';ctx.fillRect(112,H-21,5,5);ctx.fillStyle='#ffb6d9';ctx.fillRect(113,H-20,2,2);}
  for(const[ix,lab,col,has,ic]of[[138,'A','#ff5a2b',G.flags.sword,SWORD],[160,'B','#5a7fc6',G.flags.spear&&!P.spearOut,SPEAR],[182,'V','#c9a0ff',G.items.frost>0,FROST]]){ctx.fillStyle='#241a2c';ctx.fillRect(ix,H-22,20,20);ctx.fillStyle='#4a3756';ctx.fillRect(ix,H-22,20,1);ctx.fillRect(ix,H-3,20,1);ctx.fillRect(ix,H-22,1,20);ctx.fillRect(ix+19,H-22,1,20);
    text(lab,ix+2,H-21,col);if(has)ctx.drawImage(ic,ix+3,H-19);if(ix===182&&G.items.frost>0)text(String(G.items.frost),ix+12,H-10,'#fffaf0');}
  text('BUDS',208,H-22,'#b9a5c6');for(let i=0;i<6;i++){const id=BUDDIES[i];const bx=206+i*8;ctx.fillStyle='#3a2420';ctx.fillRect(bx,H-12,7,8);ctx.fillStyle=G.freed[id]?'#fffaf0':'#4a3756';ctx.fillRect(bx+1,H-11,5,6);ctx.fillStyle=G.freed[id]?'#1a0d12':'#2a2030';ctx.fillRect(bx+2,H-9,1,1);ctx.fillRect(bx+4,H-9,1,1);if(G.freed[id])ctx.fillRect(bx+2,H-7,3,1);}
  // top overlay: sprinkles, seals, optional timer
  ctx.drawImage(COIN[0],W-44,3);text(String(G.coins),W-33,3,'#ffd23f');if(G.seals){ctx.drawImage(SEAL,W-96,0,12,12);text(G.seals+'/6',W-83,3,'#fffaf0');}
  if(G.opts.timer)text(fmtTime(G.playT),4,3,'#b9a5c6');
  if(G.gauntlet){const g=G.gauntlet;text((g.rush?'RUSH '+Math.min(g.i+1,RUSH_ORDER.length)+'/'+RUSH_ORDER.length:'GAUNTLET')+'  '+fmtTime(g.t),4,G.opts.timer?13:3,'#ffb347');}
  if(G.items.compass&&G.mapName==='overworld'){const AREA_POS={village:[24,52],woods:[34,28],cave:[42,19],keep:[23,10],grotto:[18,41],peaks:[0,24],coast:[47,30]};const tgt=AREA_POS[goalArea()]||AREA_POS.village;const dx=tgt[0]*T-(P.x+5),dy=tgt[1]*T-(P.y+5);const d=Math.hypot(dx,dy);
    if(d>96){const a=Math.atan2(dy,dx);const cx=W/2,cy=(H-HUD)/2;const r=Math.min(cx-14,cy-14);const ax=cx+Math.cos(a)*r,ay=cy+Math.sin(a)*r;ctx.save();ctx.translate(ax,ay);ctx.rotate(a);ctx.fillStyle='#1a0d12';ctx.beginPath();ctx.moveTo(8,0);ctx.lineTo(-5,-6);ctx.lineTo(-5,6);ctx.closePath();ctx.fill();ctx.fillStyle='#ffd23f';ctx.beginPath();ctx.moveTo(6,0);ctx.lineTo(-3,-4);ctx.lineTo(-3,4);ctx.closePath();ctx.fill();ctx.restore();}}}
function drawChoice(){if(!G.choice)return;const c=G.choice;const tl=wrap(c.title,27);const h=12+tl.length*10+c.opts.length*11;const by=H-HUD-h-4;drawBox(8,by,W-16,h);
  tl.forEach((l,i)=>text(l,16,by+6+i*10,'#ffb347'));c.opts.forEach((o,i)=>text((i===c.idx?'> ':'  ')+o,20,by+8+tl.length*10+i*11,i===c.idx?'#fffaf0':'#b9a5c6'));
  tapZones=c.opts.map((o,i)=>({x:8,y:by+6+tl.length*10+i*11,w:W-16,h:11,cb:()=>{if(c.idx===i)pressed.a=1;else{c.idx=i;audio.sfx('menu');}}}));}
function drawStats(){ctx.fillStyle='rgba(23,17,28,0.96)';ctx.fillRect(0,0,W,H);text('MELT REPORT',W/2,6,'#ffb347','center');const st=G.stats||{melts:{},causes:{},time:{}};
  const top=(o,n)=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,n);let y=22;
  text('BY AREA',14,y,'#b9a5c6');text('TIME',150,y,'#b9a5c6');text('MELTS',206,y,'#b9a5c6');y+=12;
  const areas=Object.keys(Object.assign({},st.time,st.melts));if(!areas.length)text('No melts yet. Stay white!',14,y,'#e9d6c4');
  for(const a of areas.slice(0,6)){text(a.slice(0,15),14,y,'#fffaf0');text(fmtTime((st.time[a]||0)*60),150,y,'#e9d6c4');text(String(st.melts[a]||0),206,y,'#e9d6c4');y+=11;}
  y+=6;text('TOP CAUSES',14,y,'#b9a5c6');y+=12;const tc=top(st.causes,5);if(!tc.length)text('-',14,y,'#e9d6c4');for(const[c,n]of tc){text(c.slice(0,22),14,y,'#fffaf0');text(String(n),206,y,'#e9d6c4');y+=11;}
  text('Total melts '+G.deaths+'  Play time '+fmtTime(G.playT),W/2,H-HUD-14,'#b9a5c6','center');
  if(assistOn())text(('ASSISTS: '+ASSISTS.filter(x=>assist(x.id)).map(x=>x.label.split(' ')[0]).join(', ')).slice(0,31),W/2,H-HUD-24,'#8fc0ff','center');
  if(G.t>>4&1)text(document.body.classList.contains('touch')?'ITEM OR A TO CLOSE':'V OR A TO CLOSE',W/2,H-16,'#ffb347','center');tapZones=[{x:0,y:0,w:W,h:H,cb:()=>{pressed.a=1;pressedT.a=performance.now();}}];}
const PAUSE_TABS=['map','quests','gear','stats','system'];
function pauseHeader(tab){ctx.fillStyle='#17111c';ctx.fillRect(0,0,W,21);ctx.fillStyle='#4a3756';ctx.fillRect(0,21,W,1);
  PAUSE_TABS.forEach((t,i)=>{const x=8+i*48;const sel=t===tab;if(sel){ctx.fillStyle='#ffb347';ctx.fillRect(x,3,46,16);}
    ctx.save();ctx.translate(x+23,8);ctx.scale(0.75,0.75);ctx.font='8px "Press Start 2P", monospace';ctx.textAlign='center';ctx.textBaseline='top';ctx.fillStyle=sel?'#17111c':'#b9a5c6';ctx.fillText(t.toUpperCase(),0,0);ctx.restore();
    tapZones.push({x,y:0,w:48,h:22,cb:()=>{if(G.pauseTab!==t){G.pauseTab=t;audio.sfx('menu');}}});});}
function pauseFooter(lines){const h=6+lines.length*10;ctx.fillStyle='#17111c';ctx.fillRect(0,H-HUD-h,W,h);ctx.fillStyle='#4a3756';ctx.fillRect(0,H-HUD-h,W,1);lines.forEach((l,i)=>text(l,W/2,H-HUD-h+4+i*10,i===0&&lines.length>1?'#fffaf0':'#7a5a30','center'));}
function pauseKey(k){const touch=document.body.classList.contains('touch');return k==='item'?(touch?'ITEM':'V'):k;}
function drawPauseScreen(){ctx.fillStyle='rgba(23,17,28,0.92)';ctx.fillRect(0,0,W,H-HUD);uiShift(drawPauseBody);}
function drawPauseBody(){const tab=PAUSE_TABS.includes(G.pauseTab)?G.pauseTab:'map';pauseHeader(tab);
  if(tab==='map')drawPause();else if(tab==='quests')drawQuests();else if(tab==='gear')drawGear();else if(tab==='stats')drawPauseStats();else drawSystem();}
function listRows(rows,idx,y0,x0){rows.forEach((r,i)=>{const sel=i===idx;if(sel){ctx.fillStyle='#2e2440';ctx.fillRect(x0-6,y0+i*12-2,W-x0*2+12,12);}text((sel?'> ':'  ')+r.label,x0,y0+i*12,r.act?(sel?'#fffaf0':'#e9d6c4'):'#8a7a8c');
    tapZones.push({x:0,y:y0+i*12-2,w:W,h:12,cb:()=>{if(r.act){if(G.pauseTab==='gear')G.gearIdx=i;else G.sysIdx=i;pressed.a=1;pressedT.a=performance.now();}}});});}
function gearRows(){const rows=[];const t=tops();if(Object.keys(HATS).some(hatUnlocked))rows.push({label:'Hat: '+(G.hat?HATS[G.hat].name:'none'),act:cycleHat});
  const ids=Object.keys(TOPPINGS).filter(id=>t.owned[id]);for(const id of ids){rows.push({label:(hasTop(id)?'[on] ':'[  ] ')+TOPPINGS[id].name+' ('+TOPPINGS[id].slot+')',act:()=>{const sl=TOPPINGS[id].slot;t.eq[sl]=hasTop(id)?null:id;audio.sfx('menu');saveGame();}});}
  if(!ids.length)rows.push({label:'No toppings yet',act:null});return rows;}
function drawGear(){const rows=gearRows();G.gearIdx=Math.max(0,Math.min(rows.length-1,G.gearIdx||0));text('TOPPINGS',14,28,'#ffb347');listRows(rows,G.gearIdx,42,14);
  const it=G.items;const have=[];if(it.frost)have.push('Frost jars x'+it.frost);if(it.lamp)have.push('Lamp');if(it.boots)have.push('Sugar Boots');if(it.mitten)have.push('Mitten Charm');if(it.compass)have.push('Compass');if(it.mitt)have.push('Oven Mitt');have.push('Sword +'+(it.swordLv||1));if(G.flags.spear)have.push('Fire Spear');
  const y=Math.max(42+rows.length*12+10,110);text('ITEMS',14,y,'#ffb347');wrap(have.join(', '),29).slice(0,4).forEach((l,i)=>text(l,14,y+14+i*10,'#e9d6c4'));
  if(!Object.keys(tops().owned).length)text('Baker and Granny sell toppings.',14,y+14+10*Math.min(4,wrap(have.join(', '),29).length)+4,'#8a7a8c');
  pauseFooter(['A: toggle   up/down: pick   B: resume']);}
function drawPauseStats(){const L=[['Buddies',freedCount()+'/6'],['Seals',G.seals+'/6'],['Badges',badgeCount()+'/'+BADGES.length],['Sprinkles',String(G.coins)],['Melts',String(G.deaths)],['Play time',fmtTime(G.playT)],['Mode',(hard()?'Hard':easy()?'Easy':'Normal')+(G.ngplus?' NG+':'')],['Clock',(nightAmount()>0.5?'Night':'Day')+(G.weather!=='clear'?', '+WEATHER_NAMES[G.weather]:'')],['Forecast',(G.nextWeather||'clear')+' by '+(G.dayT%14400<7200?'noon':'midnight')],['Slot',curSlot()+(slotName(curSlot())?' '+slotName(curSlot()):'')],['Buddy',G.follower?BUDDY_NAMES[G.follower]:'none'],['Pictures',String((G.stats&&G.stats.photos)||0)],['Rush best',G.bestRush!=null?fmtTime(G.bestRush):'--']];
  const sp=L.length>12?11:L.length>11?12:13;L.forEach(([k,v],i)=>{const y=28+i*sp;text(k,20,y,'#b9a5c6');text(v,W-20,y,'#fffaf0','right');if(i<L.length-1){ctx.fillStyle='#2e2440';ctx.fillRect(20,y+10,W-40,1);}});
  pauseFooter([pauseKey('item')+': melt report   B: resume']);}
function systemRows(){const touch=document.body.classList.contains('touch');return [{label:'Resume',act:()=>{G.paused=false;audio.sfx('menu');}},{label:'How to play',act:()=>{G.help=true;audio.sfx('menu');}},{label:'Melt report',act:()=>{G.showStats=true;audio.sfx('menu');}},{label:'Full screen: '+(fullOn()?'on':'off'),act:()=>{toggleFullscreen();audio.sfx('menu');}},{label:'Assist mode'+(assistOn()?' (on)':''),act:()=>{G.paused=false;assistAsk();}},{label:'Photo mode',act:startPhoto},{label:'Scrapbook'+(scrapList().list.length?' ('+scrapList().list.length+')':''),act:openScrap},
    {label:'Quit to title',act:()=>{G.paused=false;ask('Quit to the title? Progress is saved at every door.',['Keep playing','Quit'],i=>{if(i===1){saveGame();G.scene='title';G.menu=0;G.menuPage='main';G.paused=false;checkSave();loadOpts();audio.play('village');}});}}];}
function drawSystem(){const rows=systemRows();G.sysIdx=Math.max(0,Math.min(rows.length-1,G.sysIdx||0));text('SYSTEM',14,28,'#ffb347');listRows(rows,G.sysIdx,42,14);text('Progress saves at every door.',14,42+rows.length*12+6,'#8a7a8c');pauseFooter(['A: choose   B: resume']);}
function drawPause(){
  // schematic map of Sugarfield
  const areas={village:{x:76,y:150,w:104,h:22,n:'Donut Village'},woods:{x:76,y:110,w:104,h:30,n:'Toasty Woods'},cave:{x:184,y:114,w:68,h:22,n:'Cinder Cave'},keep:{x:92,y:66,w:72,h:34,n:'Ember Keep'},grotto:{x:2,y:114,w:72,h:22,n:'Glaze Grotto'},peaks:{x:2,y:66,w:84,h:30,n:'Frosted Peaks'},coast:{x:184,y:150,w:68,h:22,n:'Caramel Coast'},swamp:{x:2,y:150,w:68,h:22,n:'Swamp'},sky:{x:2,y:36,w:84,h:24,n:'Sky Bakery'},forest:{x:184,y:66,w:68,h:34,n:'Candy Cane'}};
  const vis={village:true,woods:G.visited.overworld,cave:G.visited.cave,keep:G.visited.castle,grotto:G.visited.grotto,peaks:G.visited.peaks||G.visited.glacier||G.visited.tower||G.visited.mines||G.visited.yard,coast:G.visited.coast||G.visited.wreck,sky:G.visited.sky,forest:G.visited.forest||G.visited.manor,swamp:G.visited.swamp};
  ctx.fillStyle='#4a3756';ctx.fillRect(127,100,2,52);ctx.fillRect(43,60,2,6);ctx.fillRect(180,124,6,2);ctx.fillRect(72,124,4,2);ctx.fillRect(180,160,4,2);ctx.fillRect(217,100,2,14);ctx.fillRect(70,160,6,2);
  for(const k in areas){const a=areas[k];const on=vis[k];ctx.fillStyle=on?'#2e2440':'#1e1826';ctx.fillRect(a.x,a.y,a.w,a.h);ctx.fillStyle=on?'#ffb347':'#4a3756';ctx.fillRect(a.x,a.y,a.w,1);ctx.fillRect(a.x,a.y+a.h-1,a.w,1);ctx.fillRect(a.x,a.y,1,a.h);ctx.fillRect(a.x+a.w-1,a.y,1,a.h);
    if(on){ctx.font='8px "Press Start 2P", monospace';ctx.textAlign='center';ctx.textBaseline='top';ctx.fillStyle='#e9d6c4';ctx.save();ctx.translate(a.x+a.w/2,a.y+a.h/2-3);ctx.scale(0.75,0.75);ctx.fillText(a.n,0,0);ctx.restore();}
    else text('?',a.x+a.w/2,a.y+a.h/2-4,'#4a3756','center');
    const bossLeft={keep:!G.flags.bossDead,cave:!G.flags.toadDead,peaks:!G.flags.marshalDead||(G.visited.tower&&!G.flags.chewyDead)||(G.visited.mines&&!G.flags.golemDead)||(G.visited.yard&&!G.flags.trainDead),coast:!G.flags.krakenDead,sky:!G.flags.ovenDead,forest:G.visited.manor&&!G.flags.butlerDead,swamp:!G.flags.bogtoadDead}[k];if(on&&bossLeft){ctx.fillStyle='#1a0d12';ctx.fillRect(a.x+a.w-9,a.y+a.h-8,7,6);ctx.fillStyle='#ff3b1f';ctx.fillRect(a.x+a.w-8,a.y+a.h-7,5,4);ctx.fillStyle='#ffd23f';ctx.fillRect(a.x+a.w-7,a.y+a.h-6,3,2);}
    if(k==='coast'&&on&&G.flags.beaconLit){ctx.fillStyle='#ffd23f';ctx.fillRect(a.x+2,a.y+2,3,3);ctx.fillStyle='#fff2b0';ctx.fillRect(a.x+3,a.y+3,1,1);} // the lighthouse lamp
    if(goalArea()===k&&(G.t>>4&1)){ctx.fillStyle='#ffd23f';ctx.fillRect(a.x+a.w-7,a.y-3,5,5);ctx.fillStyle='#ff3b1f';ctx.fillRect(a.x+a.w-6,a.y-2,3,3);}
    const side=questList().filter(q=>q.id!=='main'&&q.area===k&&q.status!=='done');if(side.length&&on){ctx.fillStyle='#1a0d12';ctx.fillRect(a.x+2,a.y-4,8,9);ctx.fillStyle=side.some(q=>q.status==='active')?'#ffd23f':'#8fc0ff';ctx.fillRect(a.x+3,a.y-3,6,7);ctx.fillStyle='#1a0d12';ctx.fillRect(a.x+5,a.y-2,2,3);ctx.fillRect(a.x+5,a.y+2,2,1);}}
  const here=G.map.interior||(G.mapName==='overworld'&&P.y>40*T)?'village':G.mapName==='overworld'?'woods':G.mapName==='cave'?'cave':G.mapName==='grotto'?'grotto':G.mapName==='sky'?'sky':(G.mapName==='peaks'||G.mapName==='glacier'||G.mapName==='tower'||G.mapName==='mines'||G.mapName==='yard')?'peaks':(G.mapName==='coast'||G.mapName==='wreck')?'coast':G.mapName==='swamp'?'swamp':'keep';const a=areas[here];
  drawMallow(a.x+2,a.y+a.h-14,0,0,P.toast/P.cap,'ok');
  pauseFooter(wrap(G.goal||'',30).slice(0,2));}

