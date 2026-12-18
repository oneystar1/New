// ---------- mechanics: choices, shops, followers, items, world clock, gauntlet ----------
function assistAsk(){ask('ASSIST MODE',ASSISTS.map(a=>a.label+': '+(assist(a.id)?'ON':'OFF')).concat(['Done']),i=>{if(i<ASSISTS.length){setAssist(ASSISTS[i].id,!assist(ASSISTS[i].id));saveOpts();audio.sfx('menu');assistAsk();}});} // the pause menu's way into the assist toggles
function ask(title,opts,cb){if(G.demoOn)return;G.choice={title,opts,idx:0,cb};pressed.up=0;pressed.down=0;pressed.a=0;pressed.b=0;}
function hasFollower(id){return !!(G.F&&G.F.id===id&&!G.F.parked);}
function tideHigh(){const t=(G.dayT%14400)/14400;return (t>0.1&&t<0.4)||(t>0.6&&t<0.9);}
function nightAmount(){const t=(G.dayT%14400)/14400;return t<0.5?0:t<0.6?(t-0.5)/0.1:t<0.9?1:1-(t-0.9)/0.1;}
function fmtTime(f){const s=Math.floor(f/60);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');}
function inSteam(e){const cx=e.x+e.w/2,cy=e.y+e.h/2;return G.steam.some(s=>Math.hypot(s.x-cx,s.y-cy)<s.r);}
function inGoo(e){return G.goo.some(g=>overlap({x:g.x,y:g.y,w:12,h:8},e));}
function nearestFree(i,j){if(tileFree(i,j))return{i,j};for(let r=1;r<6;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){if(Math.max(Math.abs(a),Math.abs(b))!==r)continue;if(tileFree(i+a,j+b))return{i:i+a,j:j+b};}return{i,j};}
function hopTo(ti,tj,dur,noHeat){P.hop={t:0,dur,fx:P.x,fy:P.y,tx:ti*T+3,ty:tj*T+3};P.roll=0;clearActions();}
// ---------- Toppings: three equipment slots (crust, glaze, sprinkle) ----------
const TOPPINGS={
  graham:{slot:'crust',name:'Graham Crust',desc:'Hits toast you 20% less.'},
  cracker:{slot:'crust',name:'Cracker Crust',desc:'Rolls recover 20% faster.'},
  honey:{slot:'glaze',name:'Honey Glaze',desc:'Cool down 50% faster.'},
  mint:{slot:'glaze',name:'Mint Glaze',desc:'Cold creeps in half as fast.'},
  gold:{slot:'sprinkle',name:'Gold Sprinkles',desc:'Monsters drop 25% more sprinkles.'},
  fire:{slot:'sprinkle',name:'Fire Sprinkles',desc:'Sword hits flames +1.'},
  star:{slot:'sprinkle',name:'Star Sprinkles',desc:'Rolls go 20% farther.'},
  cloud:{slot:'glaze',name:'Cloud Glaze',desc:'Wind cannot push Puff.'},
  coal:{slot:'crust',name:'Coal Crust',desc:'Lava and hot trails burn half as hot.'},
  cane:{slot:'sprinkle',name:'Cane Sprinkles',desc:'Sword swings 15% faster.'}};
function tops(){if(!G.toppings)G.toppings={owned:{},eq:{crust:null,glaze:null,sprinkle:null}};return G.toppings;}
function hasTop(id){const t=tops();return t.eq[TOPPINGS[id].slot]===id;}
function giveTopping(id,who){const t=tops();t.owned[id]=true;audio.sfx('item');const d=TOPPINGS[id];
  say([`Puff got the ${d.name.toUpperCase()}! (${d.slot}) ${d.desc} Equip toppings from the pause screen with C (ROLL).`],null,who||'ITEM');saveGame();}
function toppingsMenu(){const t=tops();const ids=Object.keys(TOPPINGS).filter(id=>t.owned[id]);
  if(!ids.length){say(["Puff has no toppings yet. The Baker and Granny sell them, and the Baker can craft rarer ones."],null,'TOPPINGS');return;}
  const eq=['crust','glaze','sprinkle'].map(sl=>t.eq[sl]?TOPPINGS[t.eq[sl]].name:'-').join(' / ');
  ask('TOPPINGS: '+eq,ids.map(id=>(hasTop(id)?'[on] ':'[  ] ')+TOPPINGS[id].name).concat(['Done']),i=>{if(i<0||i>=ids.length)return;const id=ids[i];const sl=TOPPINGS[id].slot;t.eq[sl]=hasTop(id)?null:id;audio.sfx('menu');saveGame();toppingsMenu();});}
function shopMenu(o){if(nightAmount()>0.5){say(["We're closed for the night, dearie. Come back in the morning, or sleep it off at home."],null,o.name);return;}
  const items=o.shop.filter(it=>!(it.once&&G.items[it.id])&&!(it.id==='glaze'&&(G.items.glazeBought||0)>=3)&&!(it.top&&tops().owned[it.top])&&!(it.needs&&!G.flags[it.needs]));if(!items.length){say(["Nothing left to sell you today!"],null,o.name);return;}
  ask(`Buy something? You have ${G.coins} sprinkles.`,items.map(it=>`${it.craft?'Craft: ':''}${it.name} (${it.price})`).concat(['Nothing']),i=>{if(i<0||i>=items.length)return;const it=items[i];
    if(G.coins<it.price){say(["Not enough sprinkles, I'm afraid. Monsters and bushes drop them."],null,o.name);return;}
    G.coins-=it.price;audio.sfx('item');
    if(it.top){giveTopping(it.top,o.name);}
    else if(it.id==='frost'){G.items.frost++;say(["One FROST JAR. Press V (ITEM) to throw it. Freezes lava into a crust and snuffs any flame, even the blue ones."],null,o.name);}
    else if(it.id==='lamp'){G.items.lamp=true;say(["A sturdy LAMP. Dark caves and dark nights will be a lot friendlier now."],null,o.name);}
    else if(it.id==='glaze'){G.items.glazeBought=(G.items.glazeBought||0)+1;giveCap(0.1);say(["Honey glaze, fresh from the oven. Your TOAST meter grows a little."],null,o.name);}
    else if(it.id==='swordlv'){G.items.swordLv=2;say(["There. Sharp enough to split a sprinkle. Your sword now hits twice as hard."],null,o.name);}
    saveGame();});}
function updateFollower(){const F=G.F;if(!F)return;F.frame++;
  if(F.parked){F.toast=Math.max(0,F.toast-0.002);return;}
  F.trail.push({x:P.x,y:P.y});if(F.trail.length>14)F.trail.shift();
  const d=Math.hypot(P.x-F.x,P.y-F.y);if(d>120){F.x=P.x;F.y=P.y+12;F.trail=[];}
  else if(d>16){const t=F.trail[0];F.x+=(t.x-F.x)*0.25;F.y+=(t.y-F.y)*0.25;}
  if(FALL.has(G.map.t[Math.floor((F.y+5)/T)]?.[Math.floor((F.x+5)/T)])){F.x=P.x;F.y=P.y+12;F.trail=[];} // buddies never step off a cloud
  let heat=0;for(const e of G.ents){if(e.type!=='enemy'||e.dead)continue;const dd=dist(e,F);if(dd<e.radius)heat+=e.heat*(1-dd/e.radius);}
  const ci=Math.floor((F.x+5)/T),cj=Math.floor((F.y+5)/T);for(let j=cj-1;j<=cj+1;j++)for(let i=ci-1;i<=ci+1;i++){if(G.map.t[j]?.[i]==='L'&&!(G.frozen[i+','+j]>0))heat+=F.id==='fluff'?0:0.5;}
  F.heating=heat>0;if(heat>0)F.toast=Math.min(1,F.toast+heat*0.002*G.map.heat);else F.toast=Math.max(0,F.toast-0.001);
  if(F.toast>=1){const n=BUDDY_NAMES[F.id];G.follower=null;G.F=null;say([`${n} is too toasty to go on! "S-sorry Puff, I'm heading home to cool off!"`],null,n);saveGame();}}
function frostThrow(){const d=dirVec(P.dir);P.frostProj={x:P.x+3,y:P.y+2,vx:d[0]*3,vy:d[1]*3,t:0};audio.sfx('throw');}
function frostLand(x,y){const i=Math.floor(x/T),j=Math.floor(y/T);for(const[a,b]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]]){if(G.map.t[j+b]?.[i+a]==='L')G.frozen[(i+a)+','+(j+b)]=360;}
  for(const e of G.ents){if(e.type==='enemy'||e.dead)if(!e.boss&&!e.mini&&(e.flame||e.blue)&&Math.hypot(e.x+5-x,e.y+5-y)<26){e.hp=0;e.dead=20;puff(e.x+5,e.y+5,'#8fc0ff',8);}}
  G.shots=G.shots.filter(s=>Math.hypot(s.x-x,s.y-y)>30);
  for(const o of G.map.objs)if(o.type==='torch'&&!o.out&&Math.hypot(o.x*T+8-x,o.y*T+4-y)<26)douseTorch(o);
  for(let k=0;k<14;k++)G.fx.push({x,y,vx:Math.cos(k/14*6.28)*1.5,vy:Math.sin(k/14*6.28)*1.5,life:18,col:'#bfefff'});audio.sfx('freeze');refreshSolids();}
function frostSweep(){const cx=P.x+5,cy=P.y+5;P.atk=12;P.atkType='sweep';P.toast=Math.min(P.cap,P.toast+0.15);
  for(const e of G.ents){if(e.type!=='enemy'||e.dead||e.boss||e.mini)continue;if((e.flame||e.blue)&&dist(e,P)<44){e.hp=0;e.dead=20;puff(e.x+5,e.y+5,'#8fc0ff',8);douseAt(e.x+5,e.y+5);}}
  for(const o of G.map.objs)if(o.type==='torch'&&!o.out&&Math.hypot(o.x*T+8-cx,o.y*T+4-cy)<44)douseTorch(o);
  G.shots=G.shots.filter(s=>Math.hypot(s.x-cx,s.y-cy)>50);
  for(let k=0;k<20;k++)G.fx.push({x:cx,y:cy,vx:Math.cos(k/20*6.28)*2.2,vy:Math.sin(k/20*6.28)*2.2,life:20,col:'#bfefff'});audio.sfx('freeze');G.shake=4;}
function spearThrow(){const d=dirVec(P.dir);P.spearOut={x:P.x+3,y:P.y+2,vx:d[0]*3.5,vy:d[1]*3.5,t:0,ret:false,dir:P.dir};audio.sfx('throw');}
function updateMechanics(){
  if(G.scene==='play'&&!G.paused){G.dayT=(G.dayT+1)%14400;G.playT++;updateWeather();if(G.playT%60===0){G.stats=G.stats||{melts:{},causes:{},time:{}};const a=areaName();G.stats.time[a]=(G.stats.time[a]||0)+1;}if(G.playT%45===7&&!G.cut)checkBadges();}
  for(const s of G.steam)s.ttl--;G.steam=G.steam.filter(s=>s.ttl>0);
  for(const g of G.goo)g.ttl--;G.goo=G.goo.filter(g=>g.ttl>0);
  let thaw=false;for(const k in G.frozen){G.frozen[k]--;if(G.frozen[k]<=0){delete G.frozen[k];thaw=true;}}
  if(thaw){refreshSolids();if(hitsWall(P.x,P.y,P.w,P.h)&&!P.hop){const t=nearestFree(Math.floor((P.x+5)/T),Math.floor((P.y+5)/T));hopTo(t.i,t.j,12,true);audio.sfx('hop');}}
  if(P.spearOut){const s=P.spearOut;s.t++;
    if(!s.ret){s.x+=s.vx;s.y+=s.vy;if(s.t>40||solidAt(s.x+5,s.y+5)&&!G.map.solidObj[Math.floor((s.x+5)/T)+','+Math.floor((s.y+5)/T)])s.ret=true;
      const sb={x:s.x,y:s.y,w:10,h:10};
      for(const e of G.ents){if(e.type==='enemy'||!e.dead)if(!e.dead&&!e.pinned&&(e.flame||e.blue)&&!e.boss&&overlap(sb,e)){e.pinned=120;e.vx=e.vy=0;puff(e.x+5,e.y+5,'#8fc0ff',6);audio.sfx('douse');s.ret=true;}}
      for(const o of G.map.objs)if(o.type==='torch'&&!o.out&&overlap(sb,{x:o.x*T,y:o.y*T-6,w:16,h:20}))douseTorch(o);
      for(const sh of G.shots)if(overlap(sb,{x:sh.x,y:sh.y,w:6,h:6})){sh.life=0;puff(sh.x+3,sh.y+3,'#9cc8ff',3);}}
    else{const dx=P.x+3-s.x,dy=P.y+2-s.y;const d=Math.hypot(dx,dy);if(d<6){P.spearOut=null;}else{s.x+=dx/d*4;s.y+=dy/d*4;}}}
  if(P.frostProj){const f=P.frostProj;f.t++;f.x+=f.vx;f.y+=f.vy;if(f.t>=16||solidAt(f.x+5,f.y+5)&&G.map.t[Math.floor((f.y+5)/T)]?.[Math.floor((f.x+5)/T)]!=='L'){frostLand(f.x+5,f.y+5);P.frostProj=null;}}
  // a block pushed into a dead corner slides back to its start after a few seconds
  for(const o of G.map.objs){if(o.type!=='block')continue;const onPlate=G.map.t[o.y]?.[o.x]==='o';const free=[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>tileFree(o.x+a,o.y+b)).length;
    const dead=!onPlate&&free<4; // against any wall it can never be pushed back toward the plate
    o.stuckT=dead?(o.stuckT||0)+1:0;if(o.stuckT>180&&(o.x!==o.ox||o.y!==o.oy)){o.ax=(o.x-o.ox)*16;o.ay=(o.y-o.oy)*16;o.x=o.ox;o.y=o.oy;o.stuckT=0;refreshSolids();audio.sfx('push');G.banner={title:'BLOCK',text:'The block grinds back to where it started.',t:150};}}
  if(G.flags.bossFight!==G.lastFight){G.lastFight=G.flags.bossFight;refreshSolids();}
  const th=tideHigh();if(th!==G.lastTide){G.lastTide=th;if(G.map.objs.some(o=>o.type==='tide')){refreshSolids();if(th&&hitsWall(P.x,P.y,P.w,P.h)){const t=nearestFree(Math.floor((P.x+5)/T),Math.floor((P.y+5)/T));hopTo(t.i,t.j,12,true);P.soggy=600;audio.sfx('splash');}G.banner={title:'TIDE',text:th?'The tide is coming in. The pools are deep water now.':'The tide is going out. The pools are shallow again.',t:150};}}
  if(G.gauntlet)updateGauntlet();}
function startGauntlet(){G.gauntlet={stage:1,t:0,spawnT:G.t+60};G.ents=G.ents.filter(e=>!e.boss&&!e.mini);say(["The plinths glow. Something heavy lands behind you..."]);}
function updateGauntlet(){const g=G.gauntlet;g.t++;
  if(g.stage===1&&g.spawnT&&G.t>=g.spawnT){g.spawnT=0;G.ents.push(mkEnemy({kind:'toad',x:35,y:9}));audio.sfx('boss');G.shake=6;}
  if(g.stage===2&&g.spawnT&&G.t>=g.spawnT){g.spawnT=0;const b=mkEnemy({kind:'boss',x:35,y:7});G.ents.push(b);G.flags.bossFight=true;audio.play('boss');audio.sfx('boss');G.shake=10;}
  if(g.stage===4&&g.spawnT&&G.t>=g.spawnT){g.spawnT=0;const b=mkEnemy({kind:'ovenlord',x:35,y:8});G.ents.push(b);G.flags.bossFight=true;audio.sfx('boss');G.shake=10;G.banner={title:'OVEN LORD',text:'"Room for one more in the kitchen?"',t:150};}
  if(g.stage===3){const t=g.t;const best=G.best==null||t<G.best;if(best){G.best=t;try{localStorage.setItem('marshmallow-quest-best',String(t));}catch(e){}}
    G.gauntlet=null;G.flags.bossFight=false;audio.play('keep');say([`Gauntlet cleared in ${fmtTime(t)}!`+(best?' A new best time!':' Best: '+fmtTime(G.best)+'.')],null,'GAUNTLET');}}

