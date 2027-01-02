// ---------- update: player ----------
function attackBox(){const r=P.atkType==='spear'?26:16;const cx=P.x+P.w/2,cy=P.y+P.h/2;
  if(P.dir===0)return{x:cx-7,y:cy+2,w:14,h:r};if(P.dir===1)return{x:cx-7,y:cy-2-r,w:14,h:r};
  if(P.dir===2)return{x:cx-2-r,y:cy-7,w:r,h:14};return{x:cx+2,y:cy-7,w:r,h:14};}
function dirVec(d){return[[0,1],[0,-1],[-1,0],[1,0]][d];}
function facingTile(n=1){let i=Math.floor((P.x+P.w/2)/T),j=Math.floor((P.y+P.h/2)/T);const d=dirVec(P.dir);return{i:i+d[0]*n,j:j+d[1]*n};}
function objAt(i,j,type){return G.map.objs.find(o=>(type?o.type===type:o.type!=='trigger')&&i>=o.x&&i<o.x+(o.w||1)&&j>=o.y&&j<o.y+(o.h||1)&&(o.type!=='npc'||npcVisible(o)));}
function onDrips(){const ch=G.map.t[Math.floor((P.y+P.h-2)/T)]?.[Math.floor((P.x+P.w/2)/T)];return ch==='h';} // climbing a shaft of toffee drips: slow, hands full
function inTaffy(){if(P.hop||P.ride)return false;const ch=G.map.t[Math.floor((P.y+P.h-2)/T)]?.[Math.floor((P.x+P.w/2)/T)];return ch==='T'||G.taffy.some(g=>overlap({x:g.x,y:g.y,w:14,h:8},P));} // sticky toffee underfoot: slow, and no knockback
function inMud(){if(hasTop('fudge')||P.hop||P.ride)return false;const ch=G.map.t[Math.floor((P.y+P.h-2)/T)]?.[Math.floor((P.x+P.w/2)/T)];return ch==='m';} // fudge mud under Puff's feet
function surfaceAt(){const ch=G.map.t[Math.floor((P.y+P.h)/T)]?.[Math.floor((P.x+P.w/2)/T)];if(ch==='w'||ch==='@'||ch==='S'||ch==='E')return'wood';if(ch==='_'||ch==='x'||ch==='c'||ch==='g'||ch==='o')return'stone';if(ch==='p')return'path';if(ch==='s')return'water';return'grass';}
function tileFree(i,j){const m=G.map;const ch=m.t[j]?.[i];if(ch==null)return false;if(SOLID.has(ch)&&!(ch==='L'&&G.frozen[i+','+j]>0))return false;return !m.solidObj[i+','+j];}
function giveCap(n){const from=P.cap;P.cap+=n;P.toast=Math.max(0,P.toast-0.3);G.capAnim={from,to:P.cap,t:0};audio.sfx('grow');for(let k=0;k<12;k++)G.fx.push({x:P.x+5,y:P.y+5,vx:Math.cos(k/12*6.28)*1.4,vy:Math.sin(k/12*6.28)*1.4-0.5,life:26,col:k%2?'#fffaf0':'#ffd23f'});}
function toastRatio(){return P.toast/P.cap;}
function inDanger(){return !!G.flags.bossFight||G.ents.some(e=>e.type==='enemy'&&!e.dead&&!e.gone&&dist(e,P)<72);}
function chestHidden(o){return !!o.night&&!(G.flags.beaconLit&&nightAmount()>0.5);} // night chests surface only once the lighthouse is lit
function interact(){const f=facingTile();let o=objAt(f.i,f.j);const danger=inDanger();if(o&&o.type==='chest'&&chestHidden(o))o=null;
  if(!o&&!danger){const ci=Math.floor((P.x+5)/T),cj=Math.floor((P.y+5)/T);for(const[a,b]of[[0,1],[0,-1],[1,0],[-1,0]]){const sgn=objAt(ci+a,cj+b,'sign');if(sgn){o=sgn;break;}}}
  if(!o)return false;
  if(o.type==='sign'){if(danger)return false;say(o.text,null,'SIGN');return true;}
  if(o.type==='wstone'){if(danger)return false;say(weatherStoneText(),null,'WEATHER STONE');tip('wstone','The WEATHER STONE tells the weather now and what is chalked for the next change, at noon or midnight.');return true;}
  if(o.type==='npc'){talk(o);return true;}
  if(o.type==='cart')return boardCart(o);
  if(o.type==='lever'){if(G.flags['jam_'+o.id]){say([o.jamText||'The switch is jammed solid.'],null,'LEVER');return true;}const k='lever_'+o.id;G.flags[k]=!G.flags[k];audio.sfx('switch');G.shake=2;say([G.flags[k]?o.onText:o.offText],null,'LEVER');saveGame();return true;}
  if(o.type==='chest'&&!G.opened[o.id]){if(o.needs&&!G.flags[o.needs]){say([G.mapName==='manor'?"The chest is locked tight. Someone in this house still has the key.":"The chest is sealed by heat. Something nearby is keeping it hot."],null,'CHEST');return true;}
    G.opened[o.id]=true;audio.sfx('item');
    if(o.item==='spear'){G.flags.spear=true;say(["Puff got the FIRE SPEAR! Press B to thrust it. One poke puts any flame out, and a doused cage turns a toasted buddy white again."],null,'ITEM');}
    else if(o.item==='bigjar'){giveCap(0.3);say(["Puff found the ROYAL GLAZE! Your TOAST meter is longer. You can take more heat before melting."],null,'ITEM');}
    else if(o.item==='frost5'){G.items.frost+=5;say(["Five FROST JARS, cold as a cellar. Press V (ITEM) to throw one three steps ahead."],null,'ITEM');}
    else if(o.item==='bigjar2'){giveCap(0.3);say(["Puff found a tub of GROTTO GLAZE! The TOAST meter is longer."],null,'ITEM');}
    else if(o.item==='topgold'){giveTopping('gold','CHEST');return true;}
    else if(o.item==='topcoal'){giveTopping('coal','CHEST');return true;}
    else if(o.item==='topcane'){giveTopping('cane','CHEST');return true;}
    else if(o.item==='topfudge'){giveTopping('fudge','CHEST');return true;}
    else if(o.item==='capregent'){G.flags.hat_regent=true;say(["Puff found the REGENT'S CROWN! A ring of baked crust with three gull feathers. It has opinions about wind.","Wear it from the badge wall at home (B cycles hats)."],null,'ITEM');}
    else if(o.item==='capconductor'){G.flags.hat_conductor=true;say(["Puff found the CONDUCTOR'S CAP! Navy wool, gold band, faint smell of licorice.","Wear it from the badge wall at home (B cycles hats)."],null,'ITEM');}
    else if(o.item==='plume'){G.flags.hat_plume=true;say(["Puff found SIR CHEWY'S PLUME! Red, proud, and only slightly chewed.","Wear it from the badge wall at home (B cycles hats)."],null,'ITEM');}
    else if(o.item==='bowtie'){G.flags.hat_bowtie=true;say(["Puff found the BUTLER'S BOW TIE! Crisp, red, and very proper.","Wear it from the badge wall at home (B cycles hats)."],null,'ITEM');}
    else if(o.item==='topcloud'){giveTopping('cloud','CHEST');return true;}
    else if(o.item==='mitt'){G.items.mitt=true;giveCap(0.3);say(["Puff found the OVEN MITT! Lava, coils and burning trails toast him only half as fast, and the TOAST meter is longer."],null,'ITEM');}
    else if(o.item==='compass'){G.items.compass=true;say(["Puff found the CAPTAIN'S COMPASS! Out in the open, an arrow on the screen edge points toward your current goal."],null,'ITEM');}
    else if(o.item==='mitten'){G.items.mitten=true;say(["Puff found the MITTEN CHARM! The cold can't stiffen him any more, and icy monsters barely sting."],null,'ITEM');}
    else if(o.item==='boots'){G.items.boots=true;say(["Puff found the SUGAR BOOTS! Rolls recover twice as fast and go a little farther."],null,'ITEM');}
    else if(o.item==='helmet'){G.flags.hat_helmet=true;giveCap(0.3);say(["Puff found the MINER'S HELMET! Its little lamp lights dark places, and the padding makes the TOAST meter longer.","Wear it from the badge wall at home (B cycles hats)."],null,'ITEM');}
    else if(o.item==='pearl'){G.coins+=25;say(["A pearl the size of a gumdrop, left by the tide under the lamp's light. Worth 25 sprinkles to anyone in the village."],null,'ITEM');}
    else if(o.item==='frost3'){G.items.frost+=3;say(["Puff found three FROST JARS! Press V (ITEM) to throw one. It freezes lava into a crust you can walk on, and puts out any flame it touches."],null,'ITEM');}
    saveGame();return true;}
  if(o.type==='shelf'&&!G.flags[o.id]){if(!G.F||G.F.parked){say(["A high shelf. Something glints on top, far out of reach. If only someone could give Puff a boost..."],null,'SHELF');return true;}
    G.flags[o.id]=true;giveSeal();say([`Puff climbs onto ${BUDDY_NAMES[G.F.id]}'s head and grabs the MARSHMALLOW SEAL!`],null,'SHELF');return true;}
  if(o.type==='bed'){const dr=dreamReady();ask(dr?'Sleep until morning? Or dream: the oven door at the back of sleep is open.':'Sleep until morning?',dr?['Sleep','Dream','Not now']:['Sleep','Not now'],i=>{if(dr&&i===1){startDream();return;}if(i===0){G.dayT=2600;bump('sleeps');G.dayN=dayN()+1;rollWeather();P.toast=0;P.soggy=0;audio.sfx('glaze');startFade(()=>{say(["Puff sleeps like a log. A soft, white, well-rested log. It is morning."]);saveGame();});}});return true;}
  if(o.type==='beacon'){if(G.flags.beaconLit){say(["The lamp burns steady and bright, sweeping the bay."],null,'LAMP');return true;}
    lightBeacon();return true;}
  if(o.type==='pedestal'){if(!G.cleared){say(["A stone pedestal with two empty plinths. An inscription: 'When the Keep is cool, the brave may fight the flames again.'"],null,'PEDESTAL');return true;}
    const best=G.best!=null?'Best time: '+fmtTime(G.best)+'.':'No time set yet.';
    const rb=G.bestRush!=null?'Rush best: '+fmtTime(G.bestRush)+'.':rushReady()?'BOSS RUSH open: all eight, one clock.':'Boss Rush opens at '+BOSS_FLAGS.length+' bosses beaten ('+rushCount()+' so far).';
    ask('GAUNTLET: Magma Toad, then the Pyre Lord. '+best+' '+rb,rushReady()?['Gauntlet','Boss Rush','Not now']:['Begin','Not now'],i=>{if(i===0)startGauntlet();else if(i===1&&rushReady())startRush();});return true;}
  if(o.type==='plaque'){if(G.gauntlet)return false;const[kind,title]=RUSH_ORDER[o.i];if(!G.flags[BOSS_FLAG_OF[kind]]){say(["A blank plaque. Whoever earns it has not been beaten yet."],null,'PLAQUE');return true;}const b=G.bestBoss&&G.bestBoss[kind];ask(title+' rematch, one on one, on the clock. '+(b!=null?'Best: '+fmtTime(b)+'.':'No time yet.'),['Fight','Not now'],i=>{if(i===0)startRematch(o.i);});return true;}
  if(o.type==='trophy'){say([o.what==='toadDead'?"A deflated Magma Toad, mounted on a plaque. It still smells faintly of sulfur.":"The Pyre Lord's crown of flame, snuffed and bronzed. The buddies polish it on weekends."],null,'TROPHY');return true;}
  if(o.type==='ovendoor'){if(G.flags.ovenDead){ask('The oven door hangs open. The coils inside are dark. Go in?',['Go in','Not now'],i=>{if(i===0){audio.sfx('door');startFade(()=>{loadMap('oven',9,12,1);saveGame();},1);}});return true;}
    ask("An iron OVEN DOOR, hot to the touch. Scratched into it: 'PREHEATING. DO NOT OPEN.' Open it?",['Open','Not yet'],i=>{if(i===0){audio.sfx('door');startFade(()=>{loadMap('oven',9,12,1);saveGame();},1);}});return true;}
  if(o.type==='badges'){G.showBadges=true;G.badgePage=0;audio.sfx('menu');clearActions();return true;}
  if(o.type==='statue'){if(badgeCount()<18)return false;say(["A golden statue of Puff, crowned with sprinkles. The plaque reads: 'EIGHTEEN BADGES. He never stopped being soft.'"],null,'STATUE');return true;}
  if(o.type==='portrait'){say([`A portrait of ${BUDDY_NAMES[o.who]}, painted the day they came home.`],null,'PORTRAIT');return true;}
  if(o.type==='campfire'){say(["A crackling campfire. Standing close toasts you slowly, and nothing here bites. Useful if you WANT to be brown."],null,'CAMPFIRE');return true;}
  return false;}
const BUDDY_NAMES={fluff:'Fluff',mallo:'Mallo',squish:'Squish',dot:'Dot',bibi:'Bibi',king:'King Mallow'};
const SKILL_TEXT={fluff:"Fluff floats along. Lava and burning trails toast you half as much.",mallo:"Mallo is heavy. Press V (ITEM) on a golden plate to have Mallo stand on it.",squish:"Squish shows you the moves. Rolls go farther, recover faster, and squeezing is quick.",dot:"Dot carries a spare jar. If you would melt, she catches you once per area.",bibi:"Bibi is loud. Nearby monsters chase Bibi instead of you. Watch her toast!"};
const PROGRESS_LINES={elder:[['rushDone',"Every boss in a row, in one sitting? Sit down, Puff. No. Lie down. I will fetch the cocoa."],['ovenDead',"An oven that walks! In my day the ovens stayed put. You have outdone the old sword, Puff."],['skySeen',"The Sky Bakery is real? Granny always said the clouds smelled of bread."],['bossDead',"The Pyre Lord, doused by my old sword. I knew that blade had one more adventure in it."],['gate',"You opened the gate? Then the keep is yours to take back, Puff."],['spear',"The Fire Spear! Granny will be insufferable about this, and she has earned it."]],
  baker:[['ovenDead',"You put out the OVEN LORD? Every baker in the land owes you a dozen. Here, have the respect of a professional."],['marshalDead',"Ice knights, fire lords... and you still find time for donuts. I like that in a marshmallow."],['spear',"A spear! Don't go poking my ovens with it."]],
  granny:[['ovenDead',"You turned the Oven Lord off? Dearie, I have been trying to turn MY oven off for years."],['skySeen',"Up in the clouds, were you? Mind the gulls. They have no manners."],['krakenDead',"A kraken? In MY cove? Well. Caramel never did know when to quit."],['mitten',"My old mittens! I lost those on the Peaks forty winters ago. Keep them, dearie."]],
  nibs:[['bossDead',"You beat the Pyre Lord?! Can I have your autograph? Can I have TWO?"]]};
function progressLine(o){const list=PROGRESS_LINES[o.id];if(!list)return null;for(const[flag,txt]of list){if(G.flags[flag]||G.items[flag]){const key='pl_'+o.id+'_'+flag;if(!G.flags[key]){G.flags[key]=true;return txt;}}}return null;}
// ---------- side errands: one per villager, each pays out a hat ----------
const SIDE={
  specs:{npc:'elder',hat:'nightcap',needs:()=>!!G.flags.sword&&!!G.freed.fluff,start:"One more thing, Puff. I dropped my SPECTACLES in a bush patch in the north-west of Toasty Woods. These old eyes...",hint:"My spectacles are in the bush patch in the north-west of TOASTY WOODS. Cut the bushes and look.",found:"Puff found the Elder's SPECTACLES, a little bent. Back to the pink house!",done:"My spectacles! I can read my own recipes again. Take my old NIGHTCAP; it kept me warm on many a cold watch.",thanks:"Reading again, thanks to you. That nightcap suits you."},
  pantry:{npc:'baker',hat:'chefhat',needs:()=>!!G.flags.spear,onStart:()=>{G.q.pantryStart=stat('kills');},ready:()=>stat('kills')-(G.q.pantryStart||0)>=12,start:"Fire monsters keep raiding my pantry at night! Douse a DOZEN of them for me and I'll make you an honorary baker.",hint:()=>"Doused "+Math.min(12,stat('kills')-(G.q.pantryStart||0))+" of 12 so far. Any fire monster counts.",done:"A dozen monsters doused! Puff, you are hereby an honorary baker. Here, my spare CHEF HAT.",thanks:"The pantry has been quiet since. Honorary baker, remember!"},
  knit:{npc:'granny',hat:'bonnet',needs:()=>!!G.visited.peaks||!!G.items.mitten,start:"I was knitting on the FROSTED PEAKS when a gull made off with my YARN. It's up there by the campfire south of the glacier door. Fetch it, dearie?",hint:"My yarn is on the FROSTED PEAKS, by the campfire south of the glacier door.",found:"Puff found Granny's YARN, slightly gull-chewed. Back to the yellow house!",done:"My yarn! You dear thing. I finished this BONNET with the last of it. Wear it in good health.",thanks:"Knitting again. That bonnet is a proper fit on you."}};
function talk(o){const first=!o.talked;o.talked=true;let lines=first?o.lines:o.after||o.lines;const pl=!first&&progressLine(o);if(pl)lines=[pl].concat(nightAmount()>0.5?["...It's late, Puff. Even marshmallows need sleep."]:[]);
  if(o.byHour&&!first&&!pl&&o.byHour[marketPhase()])lines=[o.byHour[marketPhase()]].concat(lines); // a shopkeeper who notices the clock
  let postOffer=false;const pc=POSTCARDS[o.id];if(pc&&!postSent(o.id)){if(printsOf(pc.place).length){lines=lines.concat([pc.ask]);postOffer=true;}else if(!G.flags['postwish_'+o.id]&&G.stats&&G.stats.photos){G.flags['postwish_'+o.id]=true;lines=lines.concat([pc.wish]);}} // a villager who wants a print of somewhere asks once Puff has a camera habit, and asks for it outright when the book holds one
  // rescued buddies in the village can come along
  if(o.cond&&G.freed[o.cond]){const id=o.cond;
    if(G.follower===id){ask(BUDDY_NAMES[id]+' is following you.',['Keep following','Stay here'],i=>{if(i===1){G.follower=null;G.F=null;say([`${BUDDY_NAMES[id]} waves and heads home.`],null,BUDDY_NAMES[id]);saveGame();}});return;}
    say(lines,()=>{ask('Ask '+BUDDY_NAMES[id]+' to come along?',['Come with me','Stay here'],i=>{if(i===0){G.follower=id;G.F={id,x:P.x,y:P.y+12,w:10,h:10,toast:0,trail:[],parked:false,frame:0};say([SKILL_TEXT[id]],null,BUDDY_NAMES[id]);saveGame();}});},o.name);return;}
  if(o.quest==='donut'){if(!G.q.donut){lines=(first?o.lines:[]).concat(["Say, Puff... could you deliver this HONEY DONUT to Granny Sprinkle? The yellow house. She'll know what to do with it."]);G.q.donut=1;}
    else if(G.q.donut===1)lines=["Granny is in the YELLOW donut house, east end of the village. Mind the sprinkles."];}
  if(o.quest==='granny'){if(G.q.donut===1){lines=(first?o.lines:[]).concat(["A honey donut from Crumb! That old softie. Here, dearie, take my GLAZE CHARM. You'll cool down twice as fast."]);G.q.donut=2;G.flags.charm=true;}}
  if(o.quest==='sprinkle'){if(!G.q.sprinkle){G.q.sprinkle=1;}else if(G.q.sprinkle===2){lines=["My SPRINKLE! You found it! Here's Mom's extra-thick glaze, just like she promised. Thanks, Puff!"];G.q.sprinkle=3;}else if(G.q.sprinkle===3)lines=["Lucky sprinkle, lucky me. Thanks again, Puff!"];}
  for(const id in SIDE){const q=SIDE[id];if(q.npc!==o.id)continue;const st=G.q[id]||0;
    if(!st){if(q.needs()){lines=(first?o.lines:[]).concat([q.start]);G.q[id]=1;if(q.onStart)q.onStart();saveGame();}}
    else if(st===1||st===2){if(st===2||(q.ready&&q.ready())){lines=[q.done];G.q[id]=3;G.flags['hat_'+q.hat]=true;G.q[id+'Reward']=1;}else lines=[typeof q.hint==='function'?q.hint():q.hint];}
    else if(st===3&&!first&&!pl)lines=[q.thanks];}
  say(lines,()=>{if(postOffer){ask('Give '+o.name+' the postcard of '+pc.place+'?',['Give it','Keep it'],i=>{if(i===0&&sendPostcard(o.id)){say([pc.thanks,'Puff got '+pc.coins+' sprinkles. '+postCount()+' of '+Object.keys(POSTCARDS).length+' postcards sent.'],null,o.name);}});return;}
    if(o.gives&&!G.flags[o.gives]){G.flags[o.gives]=true;audio.sfx('item');say(["Puff got the SWORD! Press A to swing it. Hit fire monsters, then back off before you toast."],null,'ITEM');saveGame();return;}
    for(const id in SIDE){const q=SIDE[id];if(q.npc===o.id&&G.q[id+'Reward']===1){G.q[id+'Reward']=2;audio.sfx('item');say(["Puff got the "+HATS[q.hat].name.toUpperCase()+"! Put it on from the GEAR tab or the badge wall."],null,'ITEM');saveGame();return;}}
    if(o.heal&&P.toast>0.05){P.toast=0;audio.sfx('glaze');puff(P.x+5,P.y+5,'#fff',10);}
    if(o.quest==='sprinkle'&&G.q.sprinkle===3&&!G.flags.sprinkleReward){G.flags.sprinkleReward=true;G.flags.hat_beanie=true;giveCap(0.25);audio.sfx('item');say(["Puff's TOAST meter grew! Extra-thick glaze means extra room before melting.","Nibs also pressed his spare BEANIE into Puff's hands. Put it on from the GEAR tab."],null,'ITEM');saveGame();return;}
    if(o.quest==='granny'&&G.q.donut===2&&!G.flags.charmMsg){G.flags.charmMsg=true;audio.sfx('item');say(["Puff got the GLAZE CHARM! Toast fades twice as fast when you're away from fire."],null,'ITEM');saveGame();return;}
    if(o.quest==='donut'&&G.q.donut===1)saveGame();
    if(o.shop&&!first)shopMenu(o);},o.name);}
function tryPush(dx,dy){const f=facingTile();const b=objAt(f.i,f.j,'block');if(!b)return false;P.pushT++;if(P.pushT<12)return true;
  const nx=b.x+dx,ny=b.y+dy;const m=G.map;if(!tileFree(nx,ny)||objAt(nx,ny,'buddy'))return true;
  b.ax=-dx*16;b.ay=-dy*16;b.x=nx;b.y=ny;P.pushT=0;audio.sfx('push');refreshSolids();
  if(m.t[ny][nx]==='o'){const po=objAt(nx,ny,'plate');const id=po?po.id+'Door':G.mapName==='grotto'?'grottoEastDoor':G.mapName==='wreck'?'wreckDoor':G.mapName==='lighthouse'?'lighthouseDoor':'eastDoor';if(!G.flags[id]){G.flags[id]=true;audio.sfx('switch');refreshSolids();G.shake=4;say(["The plate sinks with a clunk. Somewhere, a door grinds open."]);saveGame();}}
  return true;}
// ---------- mine carts: ride the rail set tile to tile; levers choose the branch at a fork ----------
const RAIL_SPEED=2.4;
function railHas(i,j){const r=G.map.rail;return !!(r&&r.has(i+','+j));}
function leverAt(i,j){return G.map.objs.find(o=>o.type==='lever'&&o.at[0]===i&&o.at[1]===j)||null;}
function railNext(i,j,di,dj){const cands=[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>!(a===-di&&b===-dj)&&railHas(i+a,j+b));if(!cands.length)return null;
  const lv=leverAt(i,j);const pick=d=>d&&cands.find(([a,b])=>a===d[0]&&b===d[1])||null;
  if(lv&&G.flags['lever_'+lv.id]&&pick(lv.on))return pick(lv.on);if(pick([di,dj]))return pick([di,dj]);if(lv&&pick(lv.off))return pick(lv.off);return cands[0];}
function boardCart(o){const pi=Math.floor((P.x+5)/T),pj=Math.floor((P.y+5)/T);let d=[o.x-pi,o.y-pj];if(Math.abs(d[0])+Math.abs(d[1])!==1)d=[0,0];const nx=railNext(o.x,o.y,d[0],d[1]);
  if(!nx){say(["The cart sits at the end of its line. Nothing to ride from here."],null,'CART');return true;}
  P.ride={cart:o,i:o.x,j:o.y,di:nx[0],dj:nx[1],t:0};P.roll=0;P.atk=0;P.charge=0;P.slide=null;clearActions();refreshSolids();audio.sfx('push');bump('rides');tip('cart','Mine carts roll away from you along the rails. A lever throws the fork where the rails split.');return true;}
function updateRide(){const r=P.ride,o=r.cart;r.t+=RAIL_SPEED/T;
  if(r.t>=1){r.t=0;r.i+=r.di;r.j+=r.dj;o.x=r.i;o.y=r.j;const nx=railNext(r.i,r.j,r.di,r.dj);if(!nx){endRide();return;}if(nx[0]!==r.di||nx[1]!==r.dj)audio.step('stone');r.di=nx[0];r.dj=nx[1];}
  const px=(r.i+r.di*r.t)*T,py=(r.j+r.dj*r.t)*T;o.px=px;o.py=py;P.x=px+3;P.y=py+3;P.dir=r.di<0?2:r.di>0?3:r.dj<0?1:0;P.anim++;if(G.t%9===0)audio.step('stone');}
function endRide(){const r=P.ride,o=r.cart;P.ride=null;o.px=o.py=null;refreshSolids();audio.sfx('hop');
  const dirs=[[r.di,r.dj],[r.dj,r.di],[-r.dj,-r.di],[-r.di,-r.dj]];let t=null;for(const[a,b]of dirs){if(tileFree(r.i+a,r.j+b)&&!railHas(r.i+a,r.j+b)){t={i:r.i+a,j:r.j+b};break;}}
  if(!t)for(const[a,b]of dirs){if(tileFree(r.i+a,r.j+b)){t={i:r.i+a,j:r.j+b};break;}}if(!t)t=nearestFree(r.i,r.j);
  hopTo(t.i,t.j,14);P.safe={x:t.i*T+3,y:t.j*T+3};}
function trySqueeze(){const f=facingTile();if(G.map.t[f.j]?.[f.i]!=='q')return false;const f2=facingTile(2);if(!tileFree(f2.i,f2.j))return false;
  P.squeeze={t:0,dur:hasFollower('squish')?16:40,fx:P.x,fy:P.y,tx:f2.i*T+3,ty:f2.j*T+3};clearActions();audio.sfx('squeeze');tip('squeeze','Narrow gaps: Puff squeezes through on his own. Squish makes it quick.');return true;}
// ---------- weather: some days a storm rolls in. Rain in the lowlands, a blizzard on the Peaks ----------
function stormy(){return G.weather==='storm';}
function foggy(){return G.weather==='fog';}
function fogHere(){return foggy()&&!!G.map&&!G.map.interior&&(G.mapName==='coast'||G.mapName==='overworld'||G.mapName==='forest'||G.mapName==='swamp');}
function hailHere(){return G.weather==='hail'&&(G.mapName==='peaks'||G.mapName==='sky');}
const WEATHER_NAMES={clear:'clear',storm:'storm',fog:'fog',hail:'hail'};
function pickWeather(){const r=Math.random();return r<0.28?'storm':r<0.42?'fog':r<0.54?'hail':'clear';}
function weatherStoneText(){const w=G.weather;const now=w==='storm'?(G.mapName==='peaks'?"The stone is crusted with snow: BLIZZARD on the Peaks, rain below.":"The stone is wet: RAIN in the lowlands, a blizzard on the Peaks."):w==='fog'?"The stone is hard to make out: FOG on the coast and in the woods. Monsters cannot see far either.":w==='hail'?"The stone is bouncing: HAIL on the Peaks and in the sky. Mind your head up there.":"The stone is dry: CLEAR skies.";
  const nx=G.nextWeather||'clear';return [now,"Chalked underneath: '"+(nx==='clear'?'Clearing':nx==='storm'?'Storm':nx==='fog'?'Fog':'Hail')+" by "+(G.dayT%14400<7200?'noon':'midnight')+".'"];}
function lightningAlpha(){if(!G.lightning)return 0;const k=G.lightning/10;return reduced()?0.08*k:(G.lightning>7?0.55:0.3)*k;}
function rainHere(){return stormy()&&!!G.map&&!G.map.interior&&(G.mapName==='overworld'||G.mapName==='coast'||G.mapName==='sky'||G.mapName==='forest'||G.mapName==='swamp');}
function blizzardHere(){return stormy()&&G.mapName==='peaks';}
function dreamReady(){return badgeCount()>=20&&!!G.flags.bossDead;}
function startDream(){G.dayT=2600;bump('sleeps');G.dayN=dayN()+1;rollWeather();P.toast=0;P.soggy=0;P.cold=0;bump('dreams');audio.sfx('glaze');startFade(()=>{loadMap('dream',10,57,1);G.trans=null;say(["Puff sleeps. Puff dreams. The dream has lava on the ceiling and a door behind him that leads home."]);});}
function rollWeather(force){const was=G.weather;G.weather=force||G.nextWeather||pickWeather();G.nextWeather=pickWeather();if(G.weather!=='hail')G.hail=[];if(G.weather!==was){if(G.puddles&&was==='storm'&&G.weather==='clear')G.puddles.drying=900;else G.puddles=null;}}
function seedPuddles(){const m=G.map;const rnd=seeded(1000+m.w*31+m.h);const list=[];for(let k=0;k<60;k++){const i=1+(rnd()*(m.w-2)|0),j=1+(rnd()*(m.h-2)|0);const ch=m.t[j][i];if((ch==='.'||ch==='p'||ch==='d')&&!m.objs.some(o=>o.x===i&&o.y===j)&&!list.some(q=>q.x===i&&q.y===j))list.push({x:i,y:j});}G.puddles={map:G.mapName,list};}
function puddlesHere(){return !!(G.puddles&&G.puddles.map===G.mapName&&(rainHere()||G.puddles.drying>0));}
function puddleAt(i,j){return puddlesHere()&&G.puddles.list.some(p=>p.x===i&&p.y===j);}
function updateWeather(){const t=G.dayT%14400;if(t===0||t===7200)rollWeather();
  if(G.puddles&&G.puddles.drying>0&&!rainHere()){G.puddles.drying--;if(G.puddles.drying<=0)G.puddles=null;}
  if(rainHere()){if(!G.puddles||G.puddles.map!==G.mapName)seedPuddles();else delete G.puddles.drying;for(let k=0;k<2;k++)G.amb.push({kind:'rain',x:G.cam.x+Math.random()*(W+40),y:G.cam.y-10,vx:-0.5,vy:3.6,life:70,ph:0});
    if(G.t%30===0)tip('rain','RAIN: puddles leave Puff soggy for a while, and fire monsters sulk in the wet.');}
  if(G.lightning>0)G.lightning--;if(rainHere()&&!G.msg&&Math.random()<1/700){G.lightning=10;audio.thunder&&audio.thunder();}
  if(rainHere()||blizzardHere())G.flags.seen_storm=true;if(fogHere())G.flags.seen_fog=true;if(hailHere())G.flags.seen_hail=true;
  if(fogHere()){if(G.t%10===0)G.amb.push({kind:'fog',x:G.cam.x-40+Math.random()*(W+80),y:G.cam.y+Math.random()*(H-HUD),vx:0.2+Math.random()*0.2,vy:0,life:260,ph:Math.random()*6});if(G.t%30===0)tip('fog','FOG: monsters only notice Puff up close. Slip past them, or let them come to you.');}
  if(rainHere()&&G.mapName==='swamp'&&G.t%30===0)tip('bograin','RAIN IN THE SWAMP: the mud is deeper. Keep to the planks.');
  if(hailHere()){if(G.t%(hard()?14:20)===0){const near=Math.random()<0.5;G.hail.push({x:near?P.x+5+(Math.random()-0.5)*90:G.cam.x+Math.random()*W,y:near?P.y+5+(Math.random()-0.5)*70:G.cam.y+Math.random()*(H-HUD),t:0,dur:40});}
    for(const h of G.hail){h.t++;if(h.t===h.dur)hailLand(h);}G.hail=G.hail.filter(h=>h.t<h.dur+8);if(G.t%30===0)tip('hail','HAIL: watch the shadows and step aside. Stones sting monsters too.');}else if(G.hail.length)G.hail=[];
  if(blizzardHere()&&G.t%2===0){G.amb.push({kind:'snow',x:G.cam.x+Math.random()*(W+60),y:G.cam.y-6,vx:-0.9,vy:0.9+Math.random()*0.6,life:300,ph:Math.random()*6});}}
function hailLand(h){puff(h.x,h.y,'#eef6ff',3);if(Math.random()<0.4)audio.step('stone');const px=P.x+5,py=P.y+5;
  if(Math.hypot(px-h.x,py-h.y)<9&&!P.ride){chill(0.2,{kind:'hail'});P.kb.x=(px-h.x)*0.25;P.kb.y=(py-h.y)*0.25;}
  for(const e of G.ents){if(e.type!=='enemy'||e.dead||e.boss||e.mini||FLYERS.has(e.kind))continue;if(Math.hypot(e.x+e.w/2-h.x,e.y+e.h/2-h.y)<9)damageEnemy(e,0.5);}} // a hailstone lands: a sting for whoever stands under it
function windAt(px,py){const w=G.map.wind;if(!w)return null;const i=Math.floor(px/T),j=Math.floor(py/T);for(const r of w){if(i>=r.x&&i<r.x+r.w&&j>=r.y&&j<r.y+r.h)return r;}return null;}
function windStrength(w){const st=stormy()&&G.mapName==='sky';return w.gusty?Math.max(st?0.25:0,Math.sin(G.t/(st?50:70)+(w.ph||0))):0.6;}
function updatePlayer(){
  if(P.falling){P.falling--;if(P.falling<=0){const s=P.safe||{x:G.map.spawn.x*T+3,y:G.map.spawn.y*T+3};P.x=s.x;P.y=s.y;P.hurt=45;if(!assist('nodmg'))P.toast=Math.min(P.cap,P.toast+0.12);P.lastHurt={cause:'a long fall',t:G.t};P.kb.x=P.kb.y=0;audio.sfx('hit');G.shake=3;tip('fall','Open sky does not hold a marshmallow. Cross planks during a lull in the wind.');}return;}
  if(P.hurt>0)P.hurt--;if(P.snared>0)P.snared--;if(P.rollCd>0)P.rollCd--;if(P.soggy>0)P.soggy--;if(P.bossCool>0)P.bossCool--;
  const tt=toastRatio()>=0.5;if(tt!==P.wasToasted){P.wasToasted=tt;refreshSolids();}
  if(P.carried){const b=P.carried;if(b.dead||b.gone||P.carryT++>120||(P.carryT>8&&(justPressed('a')||justPressed('b')||justPressed('c')))){const t=nearestFree(Math.floor((P.x+5)/T),Math.floor((P.y+5)/T));P.x=t.i*T+3;P.y=t.j*T+3;P.carried=null;P.hurt=30;audio.sfx('hop');}
    else{P.x=b.x+1;P.y=b.y+6;}return;}
  if(P.squeeze){const s=P.squeeze;s.t++;const k=s.t/s.dur;P.x=s.fx+(s.tx-s.fx)*k;P.y=s.fy+(s.ty-s.fy)*k;if(s.t>=s.dur){P.x=s.tx;P.y=s.ty;P.squeeze=null;}return;}
  if(P.ride){updateRide();return;}
  if(P.hop){const h=P.hop;h.t++;const k=h.t/h.dur;P.x=h.fx+(h.tx-h.fx)*k;P.y=h.fy+(h.ty-h.fy)*k;P.z=Math.sin(k*Math.PI)*12;if(h.t>=h.dur){P.x=h.tx;P.y=h.ty;P.hop=null;P.z=0;P.roll=0;}return;}
  if(P.kb.x||P.kb.y){moveEnt(P,P.kb.x,P.kb.y);P.kb.x*=0.8;P.kb.y*=0.8;if(Math.abs(P.kb.x)<0.1)P.kb.x=0;if(Math.abs(P.kb.y)<0.1)P.kb.y=0;}
  if(P.roll>0){P.roll--;const k=(P.roll>10?2.4:1.6)*(hasFollower('squish')?1.3:1)*(G.items.boots?1.15:1)*(hasTop('star')?1.2:1);if(G.flags.spear&&P.roll===15)tip('vault','Press B while rolling to VAULT over a gap or lava.');const ox=P.x,oy=P.y;slideMove(P,P.rollDir.x*k,P.rollDir.y*k);P.anim++;
    if(P.roll%3===0)G.fx.push({x:P.x+5,y:P.y+12,vx:-P.rollDir.x*0.4,vy:-0.2,life:12,col:'#ffffff88'});
    // spear vault over the next tile, or roll-vault a single cliff tile
    if(justPressed('b')&&G.flags.spear&&!P.spearOut){const d=P.rollDir;const ti=Math.floor((P.x+5)/T)+Math.round(d.x)*2,tj=Math.floor((P.y+5)/T)+Math.round(d.y)*2;if(tileFree(ti,tj)||G.map.t[tj]?.[ti]==='L'){hopTo(ti,tj,14,true);audio.sfx('hop');return;}}
    if(P.x===ox&&P.y===oy){const di=Math.round(P.rollDir.x),dj=Math.round(P.rollDir.y);if(di||dj){const ci=Math.floor((P.x+5)/T),cj=Math.floor((P.y+5)/T);const ch=G.map.t[cj+dj]?.[ci+di];
      if((ch==='r'||ch==='R')&&tileFree(ci+di*2,cj+dj*2)){hopTo(ci+di*2,cj+dj*2,16,false);audio.sfx('hop');return;}}}
    for(const e of G.ents){if(e.kind==='bat'&&!e.dead&&overlap(e,P)){P.carried=e;P.carryT=0;P.roll=0;clearActions();audio.sfx('hop');G.banner={title:'HANG ON',text:'Puff grabbed the bat! Any button lets go.',t:150};return;}}
    return;}
  if(G.flags.spear&&!P.spearOut&&G.t-P.bTap<14&&pressed.b){pressed.b=0;P.atk=0;P.atkType=null;P.charge=0;P.bTap=-99;spearThrow();return;}
  if(P.atk>0){P.atk--;const d=dirVec(P.dir);if(P.atkType==='spear'&&P.atk>10)moveEnt(P,d[0]*1.2,d[1]*1.2);if(P.atkType==='sword'&&P.atk>10)moveEnt(P,d[0]*0.9,d[1]*0.9);
    if(P.atk<8&&P.atkType==='sword'&&justPressed('c')&&P.rollCd===0){P.atk=0;P.atkType=null;startRoll(keys.left?-1:keys.right?1:joy.on?joy.x:0,keys.up?-1:keys.down?1:joy.on?joy.y:0);return;}
    if(P.atk===0)P.atkType=null;if(keys.b&&G.flags.spear)P.charge++;return;}
  // spear: tap B to thrust, tap twice to throw, hold B then release for a frost sweep
  if(G.flags.spear&&!P.spearOut&&keys.b){P.charge++;if(P.charge===20)tip('sweep','Keep holding B, then let go: a FROST SWEEP douses everything around you.');if(P.charge===40){audio.sfx('charge');}if(P.charge>40&&G.t%6===0)G.fx.push({x:P.x+Math.random()*10,y:P.y+10,vx:0,vy:-0.6,life:14,col:'#8fc0ff'});}
  if(justReleased('b')&&G.flags.spear){const c=P.charge;P.charge=0;if(c>=40&&!P.spearOut){frostSweep();return;}}
  if(justPressed('b')&&!onDrips()){if(G.flags.spear&&!P.spearOut){if(G.t-P.bTap<60)tip('throw','Tap B twice quickly to THROW the spear. It pins a monster and comes back.');P.bTap=G.t;P.atk=16;P.atkType='spear';audio.sfx('spear');hitThings();return;}else if(!G.flags.spear&&!interact()&&G.flags.sword){P.atk=Math.round((P.soggy?22:14)*(hasTop('cane')?0.85:1));P.atkType='sword';audio.sfx('sword');hitThings();return;}}
  if(!keys.b)P.charge=0;
  let dx=0,dy=0;if(keys.left)dx=-1;else if(keys.right)dx=1;if(keys.up)dy=-1;else if(keys.down)dy=1;
  if(dx&&dy){dx*=0.7071;dy*=0.7071;}
  if(joy.on&&(joy.x||joy.y)){const m=Math.hypot(joy.x,joy.y);const k=0.45+0.55*Math.min(1,m);dx=joy.x/m*k;dy=joy.y/m*k;}
  // sprint: hold Shift (or hold the roll button, or click a stick) to run at one and a half speed
  P.cHold=keys.c?(P.cHold||0)+1:0;P.sprint=!!((keys.run||P.cHold>14)&&(dx||dy)&&!P.charge&&!P.frozen&&!P.slide);
  const spd=P.speed*(toastRatio()>0.5?0.85:1)*(P.charge>0?0.5:1)*(P.frozen?0.5:1)*(P.sprint?1.5:1)*(snackOn('pepper')?1.25:1)*(P.snared?0.45:1)*(inMud()?(rainHere()?0.4:0.55):1)*(onDrips()?0.6:1)*(inTaffy()?0.5:1);
  // ice: one step on and you slide until something stops you
  {const ici=Math.floor((P.x+5)/T),icj=Math.floor((P.y+5)/T);const onIce=G.map.t[icj]?.[ici]==='i';
    if(P.slide){const moved=moveEnt(P,P.slide.x*1.9,P.slide.y*1.9);P.anim++;const ni=Math.floor((P.x+5)/T),nj=Math.floor((P.y+5)/T);if(!moved||G.map.t[nj]?.[ni]!=='i'){P.slide=null;if(G.map.t[nj]?.[ni]==='o'&&G.mapName==='glacier'&&!G.flags.glacierDoor){G.flags.glacierDoor=true;audio.sfx('switch');refreshSolids();G.shake=4;say(["The plate clicks under the ice. Far off, a frozen door cracks open."]);saveGame();}}dx=dy=0;}
    else if(onIce&&(dx||dy)){const ax=Math.abs(dx),ay=Math.abs(dy);P.slide=ax>ay?{x:Math.sign(dx),y:0}:{x:0,y:Math.sign(dy)};P.dir=ax>ay?(dx<0?2:3):(dy<0?1:0);audio.step('stone');dx=dy=0;}}
  if(dx||dy){const ax=Math.abs(dx),ay=Math.abs(dy);
    if(ax>ay*1.15)P.dir=dx<0?2:3;else if(ay>ax*1.15)P.dir=dy<0?1:0;else if(P.dir!==(dx<0?2:3)&&P.dir!==(dy<0?1:0))P.dir=dy<0?1:0;
    P.dir8=(ax>0.3&&ay>0.3)?(dy>0?(dx<0?4:5):(dx<0?6:7)):P.dir;P.dir8For=P.dir;
    const ox=P.x,oy=P.y;slideMove(P,dx*spd,dy*spd);P.anim+=P.sprint?2:1;P.idle=0;if(P.anim%6===0){P.frame=(P.frame+1)%6;if(P.frame%3===1)audio.step(surfaceAt());}
    if(P.sprint&&(P.x!==ox||P.y!==oy)){tip('sprint','Sprinting! Hold SHIFT, click a stick, or keep ROLL held to run.');if(G.t%7===0)G.fx.push({x:P.x+3+Math.random()*4,y:P.y+9,vx:-dx*0.4,vy:-0.2,life:14,col:'#d9c7a0'});}
    if(P.x===ox&&P.y===oy){const d=dirVec(P.dir);if(!tryPush(d[0],d[1])){P.pushT=0;if(trySqueeze())return;}}else P.pushT=0;
    if(toastRatio()>0.8&&++P.gooT%10===0)G.goo.push({x:P.x+2,y:P.y+8,ttl:240});}
  // wind pushes Puff across the clouds unless he wears the Cloud Glaze; open air drops him
  if(G.map.wind&&!P.hop&&!P.vault&&!P.carried&&!P.squeeze){const w=windAt(P.x+5,P.y+5);if(w&&!hasTop('cloud')){const st=windStrength(w);if(st>0.05){moveEnt(P,w.dx*st*0.9,0);moveEnt(P,0,w.dy*st*0.9);}}}
  if(!P.hop&&!P.vault&&!P.carried&&!P.squeeze){const fi=Math.floor((P.x+5)/T),fj=Math.floor((P.y+5)/T);const fch=G.map.t[fj]?.[fi];
    if(FALL.has(fch)){P.falling=36;P.slide=null;P.roll=0;P.atk=0;P.charge=0;audio.sfx('hop');}else if(!windAt(P.x+5,P.y+5))P.safe={x:P.x,y:P.y};}
  else{P.anim=0;P.idle++;P.pushT=0;}
  if(justPressed('c')&&P.rollCd===0){startRoll(dx,dy);return;}
  if(justPressed('a')){if(!interact()&&G.flags.sword&&!onDrips()){P.atk=Math.round((P.soggy?22:14)*(hasTop('cane')?0.85:1));P.atkType='sword';audio.sfx('sword');hitThings();}}
  if(justPressed('item'))useItem();
  const ci=Math.floor((P.x+P.w/2)/T),cj=Math.floor((P.y+P.h/2)/T);
  P.prompt=null;{const f=facingTile();let o=objAt(f.i,f.j);if(!o){for(const[a,b2]of[[0,1],[0,-1],[1,0],[-1,0]]){const sg=objAt(ci+a,cj+b2,'sign');if(sg){o=sg;break;}}}
    const usable=o&&((o.type==='sign')||(o.type==='wstone')||(o.type==='statue'&&badgeCount()>=18)||(o.type==='npc')||(o.type==='chest'&&!G.opened[o.id])||o.type==='bed'||(o.type==='shelf'&&!G.flags[o.id])||o.type==='pedestal'||(o.type==='trophy'&&G.flags[o.what])||o.type==='plaque'||(o.type==='portrait'&&G.freed[o.who])||o.type==='badges'||o.type==='ovendoor'||o.type==='campfire'||o.type==='block'||(o.type==='beacon'&&!G.flags.beaconLit)||o.type==='cart'||o.type==='lever')&&!(o.type==='chest'&&chestHidden(o));
    if(usable)P.prompt={x:o.x*T+((o.w||1)*T)/2,y:o.y*T-(o.type==='bed'?6:0),push:o.type==='block'};}
  // shallow water: instant cool-down, soggy for a while
  if(puddleAt(ci,cj)&&!P.soggy&&!P.hop&&!P.roll&&!P.falling){P.toast=Math.max(0,P.toast-0.3);P.soggy=300;audio.sfx('splash');puff(P.x+5,P.y+8,'#8fc0ff',6);}
  if(G.map.t[cj]?.[ci]==='s'&&!P.soggy){P.toast=0;P.soggy=600;audio.sfx('splash');puff(P.x+5,P.y+8,'#8fc0ff',10);tip('water','SOGGY: fire cannot toast you for a while, but the sword swings slowly.');}
  if(toastRatio()>=0.5)tip('toasty','Half toasted: slower but tougher. Embers lose interest, and flame curtains let you pass.');
  for(const o of G.map.objs){if(o.type!=='warp')continue;if(o.needs&&!G.flags[o.needs])continue;
    if(o.needsItem&&!G.items[o.needsItem]){if(ci>=o.x&&ci<o.x+(o.w||1)&&cj>=o.y&&cj<o.y+(o.h||1)&&!G.msg&&(!o.warned||G.t-o.warned>180)){o.warned=G.t;say(["The updraft swirls around Puff, lifts him an inch, and drops him. Too cold up there without the MITTEN CHARM."]);}continue;}
    if(ci>=o.x&&ci<o.x+(o.w||1)&&cj>=o.y&&cj<o.y+(o.h||1)){if(!o.silent)audio.sfx('door');const warp=o;startFade(()=>{const first=!G.visited[warp.to];loadMap(warp.to,warp.tx,warp.ty,warp.dir);saveGame();if(first)arrive(warp.to);},warp.dir);return;}}
  for(const o of G.map.objs){if(o.type==='trigger'&&!G.flags['trig_'+o.id]&&ci>=o.x&&ci<o.x+o.w&&cj>=o.y&&cj<o.y+o.h){G.flags['trig_'+o.id]=true;fireTrigger(o.id);}}
  for(const o of G.map.objs){if((o.type==='jar'||o.type==='sprinkle'||o.type==='seal'||o.type==='coin'||o.type==='qitem')&&!o.got&&(o.drop||!G.taken[takenKey(o)])&&ci===o.x&&cj===o.y){
      if(o.type==='qitem'&&G.q[o.q]!==1)continue;
      const take=()=>{if(o.drop){o.got=true;G.pruneDrops=true;}else G.taken[takenKey(o)]=true;};
      if(o.type==='coin'){take();G.coins+=hasTop('marzipan')?2:1;bump('coins');audio.sfx('coin');puff(P.x+5,P.y+5,'#ffd23f',4);continue;}
      if(o.type==='seal'&&G.flags[o.id])continue;
      take();
      if(o.type==='jar'){P.toast=Math.max(0,P.toast-0.6);audio.sfx('glaze');puff(P.x+5,P.y+5,'#ffb6d9',8);}
      else if(o.type==='seal'){G.flags[o.id]=true;giveSeal();}
      else if(o.type==='qitem'){G.q[o.q]=2;audio.sfx('item');puff(P.x+5,P.y+5,'#ffd23f',10);say([SIDE[o.q].found],null,'ITEM');saveGame();}
      else{G.q.sprinkle=2;audio.sfx('item');puff(P.x+5,P.y+5,'#ffd23f',10);say(["Puff found the GOLDEN SPRINKLE! Nibs will be thrilled. He's by the village path."],null,'ITEM');saveGame();}}}
  for(const a of G.ash){if(!a.gone&&Math.floor((a.x+5)/T)===ci&&Math.floor((a.y+5)/T)===cj){a.gone=true;puff(a.x+5,a.y+5,'#888',6);}}
}
// ---------- badges: achievements shown on the wall in Puff's home ----------
const BADGES=[
  {id:'reunion',name:'Reunion',desc:'Free your first buddy.',col:'#ff5aa5',cond:()=>freedCount()>=1},
  {id:'home',name:'Everyone Home',desc:'Bring all six buddies back.',col:'#ff5aa5',cond:()=>freedCount()>=6},
  {id:'toad',name:'Toad Tamer',desc:'Deflate the Magma Toad.',col:'#ff8c3a',cond:()=>!!G.flags.toadDead},
  {id:'lamplighter',name:'Lamplighter',desc:'Light the Sugar Lighthouse.',col:'#ffd23f',cond:()=>!!G.flags.beaconLit},
  {id:'railrider',name:'Rail Rider',desc:"Ride the carts to the foreman's locker.",col:'#c9a0ff',cond:()=>!!G.opened.helmet},
  {id:'pyre',name:'Ember Snuffed',desc:'Put out the Pyre Lord.',col:'#ff8c3a',cond:()=>!!G.flags.bossDead},
  {id:'marshal',name:'Thawed Out',desc:'Melt the Frost Marshal.',col:'#8fc0ff',cond:()=>!!G.flags.marshalDead},
  {id:'kraken',name:'Deep Fried',desc:'Sink the Kraken.',col:'#8fc0ff',cond:()=>!!G.flags.krakenDead},
  {id:'seals',name:'Sealed Deal',desc:'Find all six Seals.',col:'#ffd23f',cond:()=>G.seals>=6},
  {id:'explorer',name:'Cartographer',desc:'Set foot in every region.',col:'#8fe38f',cond:()=>['cave','castle','grotto','peaks','glacier','coast','wreck','sky'].every(k=>G.visited[k])},
  {id:'fighter',name:'Fire Fighter',desc:'Douse 100 monsters.',col:'#ff8c3a',cond:()=>stat('kills')>=100},
  {id:'hoarder',name:'Sprinkle Hoarder',desc:'Pick up 250 sprinkles.',col:'#ffd23f',cond:()=>stat('coins')>=250},
  {id:'dressed',name:'Fully Dressed',desc:'Fill every topping slot.',col:'#d6a63a',cond:()=>{const t=tops();return !!(t.eq.crust&&t.eq.glaze&&t.eq.sprinkle);}},
  {id:'rested',name:'Well Rested',desc:'Sleep in your own bed.',col:'#b9a5c6',cond:()=>stat('sleeps')>=1},
  {id:'white',name:'Still White',desc:'Win without melting once.',col:'#fffaf0',cond:()=>G.cleared&&G.deaths===0},
  {id:'toasty',name:'Toasty',desc:'Melt ten times. It happens.',col:'#8a5a2a',cond:()=>G.deaths>=10},
  {id:'runner',name:'Gauntlet Runner',desc:'Finish the boss gauntlet.',col:'#ffd23f',cond:()=>G.best!=null},
  {id:'rush',name:'Eight Course Meal',desc:'Clear the Boss Rush.',col:'#ff8c1a',cond:()=>G.bestRush!=null},
  {id:'second',name:'Second Helping',desc:'Start New Game+.',col:'#b9a5c6',cond:()=>!!G.ngplus},
  {id:'twice',name:'Twice Baked',desc:'Clear New Game+.',col:'#ffb347',cond:()=>!!G.flags.ngClear},
  {id:'sky',name:'Head in the Clouds',desc:'Ride the updraft to the sky.',col:'#8fc0ff',cond:()=>!!G.visited.sky},
  {id:'oven',name:"Baker's Dozen",desc:'Shut the Oven Lord down.',col:'#ff8c3a',cond:()=>!!G.flags.ovenDead},
  {id:'coal',name:'Coal Breaker',desc:'Crack the Coal Golem.',col:'#a8a8c4',cond:()=>!!G.flags.golemDead},
  {id:'cane',name:'Cane Walker',desc:'Reach the sweet spot in the Candy Cane Forest.',col:'#e0303c',cond:()=>!!G.opened.canechest},
  {id:'butler',name:'Served Cold',desc:'Dismiss the Gumdrop Butler.',col:'#8fe38f',cond:()=>!!G.flags.butlerDead},
  {id:'photo',name:'Say Cheese',desc:'Save a picture in photo mode.',col:'#ffd23f',cond:()=>!!(G.stats&&G.stats.photos>=1)},
  {id:'bog',name:'Bog Standard',desc:'Deflate the Bog Toad.',col:'#5fa84a',cond:()=>!!G.flags.bogtoadDead},
  {id:'penpal',name:'Wish You Were Here',desc:'Send every villager the postcard they asked for.',col:'#ffd23f',cond:()=>postCount()>=Object.keys(POSTCARDS).length},
  {id:'loft',name:'Crown of Crust',desc:'Ground the Gull Regent in the Meringue Loft.',col:'#fffaf0',cond:()=>!!G.flags.regentDead},
  {id:'tower',name:'Sticky Fingers',desc:'Unseat Sir Chewy at the top of Toffee Tower.',col:'#e0a850',cond:()=>!!G.flags.chewyDead},
  {id:'yard',name:'Right of Way',desc:'Stop the Licorice Express.',col:'#3c3c52',cond:()=>!!G.flags.trainDead},
  {id:'dream',name:'Sweet Dreams',desc:'Put out the Dream Lord at the back of sleep.',col:'#b48cff',cond:()=>!!G.flags.dreamDead},
  {id:'rematch',name:'Second Helpings',desc:'Win a rematch against every boss on the record board.',col:'#d8a040',cond:()=>rematchCount()>=RUSH_ORDER.length},
  {id:'seasons',name:'Four Seasons',desc:'Stand out in rain, fog and hail.',col:'#9cc8ff',cond:()=>!!(G.flags.seen_storm&&G.flags.seen_fog&&G.flags.seen_hail)}];
function stat(k){return (G.stats&&G.stats[k])||0;}
function bump(k,n=1){G.stats=G.stats||{melts:{},causes:{},time:{}};G.stats[k]=(G.stats[k]||0)+n;}
function badgeCount(){return BADGES.filter(b=>G.badges&&G.badges[b.id]).length;}
// rewards: wear a ribbon at 9 badges and a sprinkle crown at 18; a golden statue appears at home at 18
const HATS={ribbon:{name:'Badge Ribbon',need:9},crown:{name:'Sprinkle Crown',need:18},nightcap:{name:'Nightcap',flag:'hat_nightcap'},chefhat:{name:'Chef Hat',flag:'hat_chefhat'},bonnet:{name:'Knit Bonnet',flag:'hat_bonnet'},beanie:{name:"Nibs' Beanie",flag:'hat_beanie'},helmet:{name:"Miner's Helmet",flag:'hat_helmet'},bowtie:{name:"Butler's Bow Tie",flag:'hat_bowtie'},daisy:{name:'Sugar Daisy',flag:'hat_daisy'},tophat:{name:'Marzipan Top Hat',flag:'hat_tophat'},plume:{name:"Sir Chewy's Plume",flag:'hat_plume'},conductor:{name:"Conductor's Cap",flag:'hat_conductor'},regent:{name:"Regent's Crown",flag:'hat_regent'}};
function hatUnlocked(id){const h=HATS[id];if(!h)return false;return h.need?badgeCount()>=h.need:!!G.flags[h.flag];}
function cycleHat(){const list=[null].concat(Object.keys(HATS).filter(hatUnlocked));const i=list.indexOf(G.hat||null);G.hat=list[(i+1)%list.length];audio.sfx(G.hat?'item':'menu');saveGame();}
function drawHat(x,y,dir){if(!G.hat||!hatUnlocked(G.hat))return;if(G.hat==='ribbon'){const ox=dir===2?2:dir===3?-2:0;ctx.fillStyle='#1a0d12';ctx.fillRect(x+4+ox,y-3,8,4);ctx.fillStyle='#ff5aa5';ctx.fillRect(x+5+ox,y-2,2,2);ctx.fillRect(x+9+ox,y-2,2,2);ctx.fillStyle='#ffb6d9';ctx.fillRect(x+7+ox,y-2,2,2);ctx.fillRect(x+5+ox,y-2,1,1);}
  else if(G.hat==='crown'){drawCrown(x+1,y-6);ctx.fillStyle='#ff5aa5';ctx.fillRect(x+4,y-4,1,1);ctx.fillStyle='#8fc0ff';ctx.fillRect(x+8,y-5,1,1);ctx.fillStyle='#8fe38f';ctx.fillRect(x+11,y-4,1,1);}
  else if(G.hat==='nightcap'){ctx.fillStyle='#1a0d12';ctx.fillRect(x+3,y-4,10,5);ctx.fillRect(x+8,y-6,5,3);ctx.fillRect(x+12,y-8,4,3);ctx.fillStyle='#3e6fd8';ctx.fillRect(x+4,y-3,8,2);ctx.fillRect(x+9,y-5,3,2);ctx.fillStyle='#fffaf0';ctx.fillRect(x+4,y-1,8,1);ctx.fillRect(x+13,y-7,2,2);ctx.fillStyle='#8fc0ff';ctx.fillRect(x+6,y-3,1,2);ctx.fillRect(x+10,y-3,1,1);}
  else if(G.hat==='chefhat'){ctx.fillStyle='#1a0d12';ctx.fillRect(x+3,y-8,10,9);ctx.fillRect(x+2,y-6,12,3);ctx.fillStyle='#fffaf0';ctx.fillRect(x+4,y-7,8,6);ctx.fillRect(x+3,y-5,10,2);ctx.fillStyle='#e9d6c4';ctx.fillRect(x+4,y-1,8,1);ctx.fillRect(x+7,y-7,1,5);}
  else if(G.hat==='helmet'){ctx.fillStyle='#1a0d12';ctx.fillRect(x+3,y-5,10,5);ctx.fillStyle='#ffd23f';ctx.fillRect(x+4,y-4,8,3);ctx.fillRect(x+5,y-5,6,1);ctx.fillStyle='#e0a020';ctx.fillRect(x+4,y-1,8,1);ctx.fillStyle='#fffaf0';ctx.fillRect(x+7,y-4,2,2);}
  else if(G.hat==='bowtie'){const ox=dir===2?-1:dir===3?1:0;ctx.fillStyle='#1a0d12';ctx.fillRect(x+4+ox,y+9,8,4);ctx.fillStyle='#e0303c';ctx.fillRect(x+5+ox,y+10,2,2);ctx.fillRect(x+9+ox,y+10,2,2);ctx.fillStyle='#ff6a6a';ctx.fillRect(x+5+ox,y+10,1,1);ctx.fillRect(x+9+ox,y+10,1,1);ctx.fillStyle='#ffd23f';ctx.fillRect(x+7+ox,y+10,2,2);} // a bow at the collar rather than on the head
  else if(G.hat==='daisy'){const ox=dir===2?-3:dir===3?3:0;ctx.fillStyle='#1a0d12';ctx.fillRect(x+9+ox,y-4,5,5);ctx.fillStyle='#fffaf0';ctx.fillRect(x+10+ox,y-4,3,1);ctx.fillRect(x+10+ox,y-1,3,1);ctx.fillRect(x+9+ox,y-3,1,2);ctx.fillRect(x+13+ox,y-3,1,2);ctx.fillStyle='#ffd23f';ctx.fillRect(x+10+ox,y-3,3,2);ctx.fillStyle='#3fa34d';ctx.fillRect(x+11+ox,y,1,2);}
  else if(G.hat==='tophat'){ctx.fillStyle='#1a0d12';ctx.fillRect(x+2,y-3,12,3);ctx.fillRect(x+4,y-11,8,9);ctx.fillStyle='#2e2440';ctx.fillRect(x+5,y-10,6,7);ctx.fillStyle='#ffd23f';ctx.fillRect(x+5,y-4,6,2);ctx.fillStyle='#4a3a5c';ctx.fillRect(x+5,y-10,1,6);}
  else if(G.hat==='plume'){const ox=dir===2?-2:dir===3?2:0;const w=(G.t>>3)&1;ctx.fillStyle='#1a0d12';ctx.fillRect(x+6+ox,y-9,4,9);ctx.fillStyle='#c41e1e';ctx.fillRect(x+7+ox,y-8,2,7);ctx.fillStyle='#ff3b1f';ctx.fillRect(x+7+ox,y-8+w,1,2);ctx.fillRect(x+8+ox,y-4,1,2);ctx.fillStyle='#ffd23f';ctx.fillRect(x+6+ox,y-1,4,1);}
  else if(G.hat==='regent'){const ox=dir===2?-1:dir===3?1:0;ctx.fillStyle='#e0a850';ctx.fillRect(x+3+ox,y-2,10,3);ctx.fillStyle='#fff0c8';ctx.fillRect(x+4+ox,y-1,8,1);ctx.fillStyle='#fffaf0';ctx.fillRect(x+4+ox,y-6,2,4);ctx.fillRect(x+7+ox,y-7,2,5);ctx.fillRect(x+10+ox,y-6,2,4);ctx.fillStyle='#8a7a8c';ctx.fillRect(x+7+ox,y-7,1,5);}
  else if(G.hat==='conductor'){const ox=dir===2?-1:dir===3?1:0;ctx.fillStyle='#1a0d12';ctx.fillRect(x+3+ox,y-4,10,5);ctx.fillStyle='#2b3a7a';ctx.fillRect(x+4+ox,y-3,8,3);ctx.fillStyle='#ffd23f';ctx.fillRect(x+4+ox,y,8,1);ctx.fillRect(x+7+ox,y-2,2,1);ctx.fillStyle='#1a0d12';ctx.fillRect(x+2+ox,y+1,12,1);}
  else if(G.hat==='beanie'){ctx.fillStyle='#1a0d12';ctx.fillRect(x+3,y-5,10,6);ctx.fillStyle='#3fa34d';ctx.fillRect(x+4,y-4,8,3);ctx.fillStyle='#6fd070';ctx.fillRect(x+5,y-4,6,1);ctx.fillStyle='#246b2e';ctx.fillRect(x+4,y-1,8,1);ctx.fillStyle='#ffd23f';ctx.fillRect(x+7,y-6,2,1);}
  else if(G.hat==='bonnet'){ctx.fillStyle='#1a0d12';ctx.fillRect(x+3,y-5,10,6);ctx.fillStyle='#b78ad8';ctx.fillRect(x+4,y-4,8,3);ctx.fillStyle='#d8b4f0';ctx.fillRect(x+5,y-4,6,1);ctx.fillStyle='#8a5fb0';ctx.fillRect(x+4,y-1,8,1);ctx.fillStyle='#ffd23f';ctx.fillRect(x+10,y-6,2,2);ctx.fillStyle='#ff5aa5';ctx.fillRect(x+9,y-6,1,1);ctx.fillRect(x+12,y-6,1,1);ctx.fillRect(x+10,y-7,1,1);ctx.fillRect(x+11,y-4,1,1);}}
function checkBadges(){if(G.demoOn)return;if(!G.badges)G.badges={};for(const b of BADGES){if(G.badges[b.id])continue;let ok=false;try{ok=b.cond();}catch(e){}
  if(ok){G.badges[b.id]=G.playT||1;if(!G.msg&&!G.choice&&!G.cut)G.banner={title:'BADGE: '+b.name.toUpperCase(),text:b.desc+' See it on the wall at home.',t:240};audio.sfx('seal');saveGame();return;}}}
function drawBadgeIcon(x,y,col,size){ctx.fillStyle='#1a0d12';ctx.fillRect(x,y,size,size);ctx.fillStyle=col;ctx.fillRect(x+1,y+1,size-2,size-2);ctx.fillStyle='rgba(255,255,255,0.5)';ctx.fillRect(x+1,y+1,size-2,1);ctx.fillRect(x+1,y+1,1,size-2);}
function drawBadges(){ctx.fillStyle='rgba(23,17,28,0.96)';ctx.fillRect(0,0,W,H);text('BADGES '+badgeCount()+'/'+BADGES.length,W/2,6,'#ffb347','center');
  const per=6,pages=Math.ceil(BADGES.length/per);G.badgePage=Math.max(0,Math.min(pages-1,G.badgePage||0));let y=22;
  for(const b of BADGES.slice(G.badgePage*per,G.badgePage*per+per)){const got=G.badges&&G.badges[b.id];drawBadgeIcon(10,y,got?b.col:'#3a2a3c',10);
    text(got?b.name:'???',26,y+1,got?'#fffaf0':'#7a6a7c');text(got?b.desc:b.desc,26,y+11,got?'#e9d6c4':'#8a7a8c');y+=22;}
  if(pages>1)text('PAGE '+(G.badgePage+1)+'/'+pages+'  < >',W/2,H-HUD-14,'#b9a5c6','center');
  const worn=G.hat?HATS[G.hat].name:'none';text('Rewards: ribbon at 9, crown at 18, statue at 18',W/2,H-HUD-26,'#8a7a8c','center');text((document.body.classList.contains('touch')?'B':'X')+': wear  ['+worn.toUpperCase()+']',W/2,H-HUD-4,Object.keys(HATS).some(hatUnlocked)?'#ffd23f':'#7a6a7c','center');
  if(G.t>>4&1)text(document.body.classList.contains('touch')?'ITEM OR A TO CLOSE':'V OR A TO CLOSE',W/2,H-16,'#ffb347','center');
  tapZones=[{x:0,y:0,w:W/3,h:H,cb:()=>{pressed.left=1;pressedT.left=performance.now();}},{x:W*2/3,y:0,w:W/3,h:H,cb:()=>{pressed.right=1;pressedT.right=performance.now();}},{x:W/3,y:0,w:W/3,h:H,cb:()=>{pressed.a=1;pressedT.a=performance.now();}}];}
function tip(id,text){if(G.demoOn)return;if(G.flags['tip_'+id])return;G.flags['tip_'+id]=true;G.banner={title:'TIP',text,t:300};}
function startRoll(rx,ry){if(P.frozen){tip('frozen2','Too stiff to roll. Warm up by a fire first.');return;}if(!rx&&!ry){const d=dirVec(P.dir);rx=d[0];ry=d[1];}const l=Math.hypot(rx,ry);P.rollDir={x:rx/l,y:ry/l};P.roll=16;P.rollCd=assist('rolls')?0:Math.round((hasFollower('squish')?15:30)*(G.items.boots?0.5:1)*(hasTop('cracker')?0.8:1));audio.sfx('roll');}
function giveSeal(){G.seals++;giveCap(0.25);audio.sfx('seal');
  const lines=[`Puff found a MARSHMALLOW SEAL! (${G.seals} of 6) The TOAST meter grows.`];if(G.seals===6){giveCap(0.5);lines.push("All six Seals! Puff feels positively fluffy. A big bonus to the TOAST meter.");}
  say(lines,null,'SEAL');saveGame();}
function useItem(){
  if(G.F&&G.F.id==='mallo'){const ci=Math.floor((G.F.x+5)/T),cj=Math.floor((G.F.y+5)/T);const pi=Math.floor((P.x+5)/T),pj=Math.floor((P.y+5)/T);
    const f=facingTile();const spot=G.map.t[f.j]?.[f.i]==='o'?f:G.map.t[pj]?.[pi]==='o'?{i:pi,j:pj}:null;
    if(G.F.parked){G.F.parked=false;say(["Mallo hops off the plate and follows again."],null,'Mallo');refreshSolids();checkPlates();return;}
    if(spot){G.F.parked=true;G.F.tx=spot.i;G.F.ty=spot.j;G.F.x=spot.i*T+3;G.F.y=spot.j*T+3;audio.sfx('push');refreshSolids();checkPlates();return;}}
  if(G.items.frost>0){G.items.frost--;frostThrow();return;}
  if(G.items.lamp)say(["Puff's lamp glows steadily. It lights the way in dark places and on dark nights."],null,'LAMP');
  else say(["Puff has nothing to use. Granny sells Frost Jars, and the Baker sells a lamp."],null,'ITEM');}
function checkPlates(){const m=G.map;if(!(G.F&&G.F.parked&&m.t[G.F.ty]?.[G.F.tx]==='o'))return;
  const id=G.mapName==='castle'&&G.F.tx===31&&G.F.ty===17?'closetDoor':G.mapName==='grotto'&&G.F.tx===24&&G.F.ty===7?'grottoNorthDoor':null;
  if(id&&!G.flags[id]){G.flags[id]=true;audio.sfx('switch');G.shake=4;say(["Mallo plants himself on the plate. A hidden door slides open!"]);refreshSolids();saveGame();}}
// ---------- cutscenes: pan the camera, show a name card, then continue ----------
function bossIntro(name,sub,tx,ty,after){const cam0={x:G.cam.x,y:G.cam.y};const tgt={x:tx*T+8-W/2,y:ty*T+8-(H-HUD)/2};const m=G.map;
  tgt.x=Math.max(0,Math.min(m.w*T-W,tgt.x));tgt.y=Math.max(0,Math.min(m.h*T-(H-HUD),tgt.y));
  G.cut={t:0,from:cam0,to:tgt,panIn:40,hold:120,panOut:30,card:{name,sub},after};clearActions();audio.sfx('boss');}
// ---------- scripted cutscenes: a list of steps (say, actor, walk, pan, wait, card, sfx, shake, fn) run in order ----------
// ---------- arrivals: the first time Puff walks into a region, the camera shows it off under a name card ----------
const ARRIVALS={cave:{name:'CINDER CAVE',sub:'where the ground glows',tx:12,ty:10},castle:{name:'EMBER KEEP',sub:'the Pyre Lord\'s seat',tx:19,ty:22,pans:[{tx:19,ty:22,dur:40},{tx:19,ty:14,dur:50}]},grotto:{name:'GLAZE GROTTO',sub:'sweet, dark and dripping',tx:15,ty:14},
  tower:{name:'TOFFEE TOWER',sub:'sticky all the way up',tx:7,ty:59},loft:{name:'MERINGUE LOFT',sub:'where the gulls nest',tx:3,ty:12},dream:{name:'THE DREAM OVEN',sub:'lava on the ceiling',tx:10,ty:57},yard:{name:'LICORICE RAIL YARD',sub:'nobody at the throttle',tx:37,ty:20},peaks:{name:'FROSTED PEAKS',sub:'where marshmallows stiffen',tx:28,ty:12},glacier:{name:'SUGAR GLACIER',sub:'the ice sings',tx:15,ty:10},coast:{name:'CARAMEL COAST',sub:'the tide keeps time',tx:22,ty:12},wreck:{name:'THE SUGARPLUM',sub:'she went down sweet',tx:15,ty:8},lighthouse:{name:'SUGAR LIGHTHOUSE',sub:'dark since the Kraken woke',tx:11,ty:36},forest:{name:'CANDY CANE FOREST',sub:'sweet, striped and watching',tx:20,ty:16},manor:{name:'GINGERBREAD MANOR',sub:'nobody has dusted in years',tx:14,ty:20},swamp:{name:'FUDGE SWAMP',sub:'soft, warm and sinking',tx:8,ty:8},mines:{name:'SUGAR MINES',sub:'rock candy and rails',tx:8,ty:24},sky:{name:'SKY BAKERY',sub:'mind the gap',tx:22,ty:8}};
function arrive(name){const a=ARRIVALS[name];if(!a||G.gauntlet||G.cut)return;const px=Math.floor((P.x+5)/T),py=Math.floor((P.y+5)/T);
  const pans=(a.pans||[{tx:a.tx,ty:a.ty,dur:50}]).map(q=>({type:'pan',tx:q.tx,ty:q.ty,dur:q.dur||50}));
  playScript([{type:'wait',dur:10},{type:'sfx',n:'grow'},{type:'zoom',to:1.25,dur:60,bg:true},...pans,{type:'card',name:a.name,sub:a.sub,dur:110},{type:'zoom',to:1,dur:35,bg:true},{type:'pan',tx:px,ty:py,dur:35}],()=>updateCam(true));}
// lighting the lamp: a short scene, then the keeper's glaze and a badge
function lightBeacon(){audio.sfx('switch');playScript([{type:'wait',dur:12},{type:'sfx',n:'grow'},{type:'shake',n:5},{type:'wait',dur:24},{type:'card',name:'THE SUGAR LIGHTHOUSE',sub:'shines again',dur:110},
    {type:'fn',fn:()=>{G.flags.beaconLit=true;bump('beacons');refreshSolids();}},{type:'say',lines:["The lamp catches with a whump. Brass turns, glass hums, and a bar of light rolls out over the bay.","Tucked under the lamp: the KEEPER'S GLAZE. Puff's TOAST meter is longer."],who:'LAMP'}],()=>{giveCap(0.3);checkBadges();saveGame();});}
function playScript(steps,after){G.cut={t:0,script:steps.map(x=>Object.assign({},x)),i:0,st:0,actors:[],from:{x:G.cam.x,y:G.cam.y},after};clearActions();}
function scriptActor(id){return G.cut&&G.cut.actors?G.cut.actors.find(a=>a.id===id):null;}
function endScript(){const c=G.cut;G.cut=null;G.zoom=1;G.msg=null;G.msgQ=[];G.msgCb=null;clearActions();if(c.after)c.after();}
function updateScript(){const c=G.cut;c.t++;if(justPressed('start')){endScript();return;}
  if(c.zoomTw){const z=c.zoomTw;z.t++;const k=Math.min(1,z.t/z.dur);const e=1-Math.pow(1-k,2);G.zoom=z.from+(z.to-z.from)*e;if(k>=1)c.zoomTw=null;}
  for(const a of c.actors){if(a.moving){a.wt++;const k=Math.min(1,a.wt/a.wdur);const e=1-Math.pow(1-k,2);a.x=a.fx+(a.tx-a.fx)*e;a.y=a.fy+(a.ty-a.fy)*e;if(k>=1)a.moving=false;}}
  const s=c.script[c.i];if(!s){endScript();return;}
  if(!s.started){s.started=true;
    if(s.type==='say')say(s.lines,()=>{s.done=true;},s.who);
    else if(s.type==='actor')c.actors.push({id:s.id,x:s.x*T+3,y:s.y*T+3,dir:s.dir||0,moving:false});
    else if(s.type==='walk'){const a=scriptActor(s.id);if(a){a.fx=a.x;a.fy=a.y;a.tx=s.tx*T+3;a.ty=s.ty*T+3;a.wt=0;a.wdur=s.dur||60;a.moving=true;a.dir=Math.abs(a.tx-a.fx)>Math.abs(a.ty-a.fy)?(a.tx<a.fx?2:3):(a.ty<a.fy?1:0);}}
    else if(s.type==='pan'){c.panFrom={x:G.cam.x,y:G.cam.y};const m=G.map;c.panTo={x:Math.max(0,Math.min(m.w*T-W,s.tx*T+8-W/2)),y:Math.max(0,Math.min(m.h*T-(H-HUD),s.ty*T+8-(H-HUD)/2))};}
    else if(s.type==='zoom')c.zoomTw={from:G.zoom||1,to:s.to,t:0,dur:s.dur||30};else if(s.type==='sfx')audio.sfx(s.n);else if(s.type==='shake')G.shake=reduced()?Math.min(1,s.n):s.n;else if(s.type==='fn')s.fn();else if(s.type==='card'){c.card={name:s.name,sub:s.sub};c.cardT=0;}}
  c.st++;const dur=s.dur||0;
  if(s.type==='pan'){const k=Math.min(1,c.st/dur);const e=1-Math.pow(1-k,3);G.cam.x=c.panFrom.x+(c.panTo.x-c.panFrom.x)*e;G.cam.y=c.panFrom.y+(c.panTo.y-c.panFrom.y)*e;}
  if(s.type==='card')c.cardT=c.st;
  const finished=s.type==='say'?!!s.done:c.st>=dur;
  if(finished||s.bg){if(s.type==='card')c.card=null;c.i++;c.st=0;}}
function drawActors(){const c=G.cut;if(!c||!c.actors)return;const cx=Math.round(G.cam.x),cy=Math.round(G.cam.y);
  for(const a of c.actors){const x=Math.round(a.x-cx),y=Math.round(a.y-cy);drawShadow(x+5,y+13,10);if(a.id==='king')drawCrown(x-1,y-8);drawMallow(x-3,y-3,a.dir,a.moving?(G.t>>3)&3:0,0,'happy',a.moving?0:Math.sin(G.t/18+a.x)*1.3);}}
function drawCard(card,k){ctx.fillStyle='rgba(23,17,28,'+(0.75*k)+')';ctx.fillRect(0,60,W,44);ctx.fillStyle='#ffb347';ctx.fillRect(0,60,W,1);ctx.fillRect(0,103,W,1);
  ctx.font='16px "Press Start 2P", monospace';ctx.textAlign='center';ctx.textBaseline='top';ctx.fillStyle='#1a0d12';ctx.fillText(card.name,W/2+2,68);ctx.fillStyle='#ffd23f';ctx.fillText(card.name,W/2,66);text(card.sub,W/2,90,'#e9d6c4','center');}
function updateCut(){const c=G.cut;if(c.script){updateScript();return;}c.t++;const ease=k=>1-Math.pow(1-k,3);
  if(c.t<=c.panIn){const k=ease(c.t/c.panIn);G.cam.x=c.from.x+(c.to.x-c.from.x)*k;G.cam.y=c.from.y+(c.to.y-c.from.y)*k;}
  else if(c.t<=c.panIn+c.hold){G.cam.x=c.to.x;G.cam.y=c.to.y;if(c.t===c.panIn+10){G.shake=reduced()?0:6;audio.sfx('kill');}}
  else if(c.t<=c.panIn+c.hold+c.panOut){const k=ease((c.t-c.panIn-c.hold)/c.panOut);G.cam.x=c.to.x+(c.from.x-c.to.x)*k;G.cam.y=c.to.y+(c.from.y-c.to.y)*k;}
  else{G.cut=null;if(c.after)c.after();return;}
  if(justPressed('a')||justPressed('start')){G.cut=null;G.cam.x=c.from.x;G.cam.y=c.from.y;if(c.after)c.after();}}
function drawCut(){const c=G.cut;if(!c)return;const hint=document.body.classList.contains('touch')?'START: skip':'ENTER: skip';
  if(c.script){if(c.card)drawCard(c.card,Math.min(1,c.cardT/12));if(!G.msg&&(G.t>>5&1))text(hint,W-6,H-HUD-10,'#7a5a30','right');return;}
  if(G.t>>5&1)text(hint,W-6,H-HUD-10,'#7a5a30','right');if(c.t<c.panIn+8||c.t>c.panIn+c.hold)return;drawCard(c.card,Math.min(1,(c.t-c.panIn-8)/12));}
function fireTrigger(id){
  if(id==='dream'){if(G.flags.dreamDead||G.ents.some(x=>x.boss))return;const e=G.map.enemies.find(x=>x.kind==='boss');const go=()=>{G.flags.bossFight=true;const b=mkEnemy(e);b.dream=true;G.ents.push(b);audio.play('boss');audio.sfx('boss');G.shake=10;};
    if(G.flags.dreamMet){go();G.banner={title:'DREAM LORD',text:'"Still asleep? Still toast."',t:150};return;}G.flags.dreamMet=true;
    bossIntro('DREAM LORD','the Pyre Lord, as Puff remembers him',e.x+1,e.y+1,()=>say(["The bricks at the back of the room breathe out, and the Pyre Lord steps through them, taller than he was, humming his own tune.","\"You put me out. Fine. In here I am as hot as you are afraid of.\""],go,'Dream Lord'));}
  if(id==='taunt'){const e=G.map.enemies.find(x=>x.kind==='boss');if(G.flags.bossDead||G.ents.some(x=>x.boss))return;
    if(G.flags.taunt){G.flags.bossFight=true;G.ents.push(mkEnemy(e));refreshSolids();audio.play('boss');audio.sfx('boss');G.shake=10;G.banner={title:'PYRE LORD',text:'"Back for seconds, soft one?"',t:150};return;}
    G.flags.taunt=true;bossIntro('PYRE LORD','Keeper of the Ember',e.x+1,e.y+1,()=>say(["So. The little white one who douses my fires.","Your friends made FINE kindling, Puff. Come closer. Let me see how you toast!"],()=>{G.flags.bossFight=true;G.ents.push(mkEnemy(e));refreshSolids();audio.play('boss');audio.sfx('boss');G.shake=10;saveGame();},'Pyre Lord'));}
  if(id==='toad'){const t=G.ents.find(x=>x.kind==='toad');if(t)bossIntro('MAGMA TOAD','Warden of the Spear',Math.floor(t.x/T)+1,Math.floor(t.y/T),()=>say(["A great wet croak echoes off the stone. The MAGMA TOAD guards the spear!"]));else say(["A great wet croak echoes off the stone. The MAGMA TOAD guards the spear!"]);}
  if(id==='train'){if(G.flags.trainDead||G.ents.some(x=>x.train))return;const e=G.map.enemies.find(x=>x.kind==='train');const go=()=>{G.flags.bossFight=true;G.ents.push(mkEnemy(e));audio.play('boss');audio.sfx('boss');G.shake=5;};
    if(G.flags.trainMet){go();G.banner={title:'LICORICE EXPRESS',text:'All aboard. Nobody.',t:150};return;}G.flags.trainMet=true;
    bossIntro('LICORICE EXPRESS','nobody at the throttle',e.x,e.y,()=>say(["Far up the loop something black and glossy rounds the bend, smoke pouring from a gold funnel, and the rails begin to sing.","There is nobody in the cab. There has not been for years. It is not slowing down."],go));}
  if(id==='regent'){if(G.flags.regentDead||G.ents.some(x=>x.regent))return;const e=G.map.enemies.find(x=>x.kind==='regent');const go=()=>{G.flags.bossFight=true;G.ents.push(mkEnemy(e));audio.play('boss');audio.sfx('boss');G.shake=5;};
    if(G.flags.regentMet){go();G.banner={title:'GULL REGENT',text:'"MINE. The cloud, the crumbs, and YOU."',t:150};return;}G.flags.regentMet=true;
    bossIntro('GULL REGENT','Sovereign of the Meringue Loft',e.x,e.y,()=>say(["A gull the size of a bakery cart drops out of the cloud, a crown of crust askew on its head, and screams at Puff.","It has eaten everything else up here. Puff looks like dessert."],go,'Gull Regent'));}
  if(id==='chewy'){if(G.flags.chewyDead||G.ents.some(x=>x.chewy))return;const e=G.map.enemies.find(x=>x.kind==='chewy');const go=()=>{G.flags.bossFight=true;G.ents.push(mkEnemy(e));audio.play('boss');audio.sfx('boss');G.shake=5;};
    if(G.flags.chewyMet){go();G.banner={title:'SIR CHEWY',text:'"Thou again. Have at thee, pudding."',t:150};return;}G.flags.chewyMet=true;
    bossIntro('SIR CHEWY','the Toffee Knight',e.x,e.y,()=>say(["A knight in armour the colour of boiled sugar peels himself off the far wall with a long, reluctant sound.","\"A marshmallow. Soft. Pale. Unsalted. Thou shalt not pass this floor, and if thou triest, thou shalt STICK.\""],go));}
  if(id==='bogtoad'){if(G.flags.bogtoadDead||G.ents.some(x=>x.bogtoad))return;const e=G.map.enemies.find(x=>x.kind==='bogtoad');const go=()=>{G.flags.bossFight=true;G.ents.push(mkEnemy(e));audio.play('boss');audio.sfx('boss');G.shake=5;};
    if(G.flags.bogtoadMet){go();G.banner={title:'BOG TOAD',text:'The mud bubbles. He remembers you.',t:150};return;}G.flags.bogtoadMet=true;
    bossIntro('BOG TOAD','Lord of the Pit',e.x,e.y,()=>say(["The mud in the pit heaves, and a toad the colour of old fudge surfaces with a sound like a boot coming out of a bog.","It blinks, slowly, and opens a mouth full of mud."],go));}
  if(id==='butler'){if(G.flags.butlerDead||G.ents.some(x=>x.butler))return;const e=G.map.enemies.find(x=>x.kind==='butler');const go=()=>{G.flags.bossFight=true;G.ents.push(mkEnemy(e));audio.play('boss');audio.sfx('boss');G.shake=5;};
    if(G.flags.butlerMet){go();G.banner={title:'GUMDROP BUTLER',text:'"Back so soon? The kitchen never closes."',t:150};return;}G.flags.butlerMet=true;
    bossIntro('GUMDROP BUTLER','Keeper of the Manor',e.x,e.y,()=>say(["A tall green gumdrop in a bow tie glides out from behind the table, tray held high.","\"A marshmallow. Unannounced. How... fresh. Do sit. Dessert is served, and it is sticky.\""],go));}
  if(id==='golem'){if(G.flags.golemDead||G.ents.some(x=>x.golem))return;const e=G.map.enemies.find(x=>x.kind==='golem');const go=()=>{G.flags.bossFight=true;G.ents.push(mkEnemy(e));audio.play('boss');audio.sfx('boss');G.shake=8;};
    if(G.flags.golemMet){go();G.banner={title:'COAL GOLEM',text:'The cinders stir. It remembers the taste of marshmallow.',t:150};return;}G.flags.golemMet=true;
    bossIntro('COAL GOLEM','Keeper of the Coal Hollow',e.x+1,e.y+1,()=>say(["The cart stops dead. In the dark of the hollow a heap of cinders stands up, shoulders first, and glows from the inside.","It does not roar. It just starts walking."],go));}
  if(id==='kraken'){if(G.flags.krakenDead||G.ents.some(x=>x.boss3))return;const e=G.map.enemies.find(x=>x.kind==='kraken');const go=()=>{G.flags.bossFight=true;G.ents.push(mkEnemy(e));audio.play('boss');audio.sfx('boss');G.shake=8;};
    if(G.flags.krakenMet){go();G.banner={title:'KRAKEN',text:'The water churns. It remembers you.',t:150};return;}G.flags.krakenMet=true;
    bossIntro('KRAKEN','Terror of the Caramel Deep',e.x,e.y+1,()=>say(["The bilge heaves. Eight caramel arms slap the deck, and two great eyes rise from the black water.","It is hungry, and you are the only soft thing aboard."],go,'Kraken'));}
  if(id==='ovenlord'){if(G.flags.ovenDead||G.ents.some(x=>x.boss4))return;const e=G.map.enemies.find(x=>x.kind==='ovenlord');const go=()=>{G.flags.bossFight=true;G.ents.push(mkEnemy(e));audio.play('boss');audio.sfx('boss');G.shake=8;};
    if(G.flags.ovenMet){go();G.banner={title:'OVEN LORD',text:'"Back for seconds? Good. I was not finished."',t:150};return;}G.flags.ovenMet=true;
    bossIntro('OVEN LORD','Master of the Great Oven',e.x+1,e.y+1,()=>say(["The coils glow. The iron groans. A stove the size of a house heaves itself upright and swings its door open.","\"A raw one! Pale, fluffy, UNDERDONE. Step in, little Puff. I will finish what the Pyre Lord started.\""],go,'Oven Lord'));}
  if(id==='marshal'){if(G.flags.marshalDead||G.ents.some(x=>x.boss2))return;const e=G.map.enemies.find(x=>x.kind==='marshal');const go=()=>{G.flags.bossFight=true;G.ents.push(mkEnemy(e));audio.play('boss');audio.sfx('boss');G.shake=8;};
    if(G.flags.marshalMet){go();G.banner={title:'FROST MARSHAL',text:'"Still soft. Still warm. Not for long."',t:150};return;}G.flags.marshalMet=true;
    bossIntro('FROST MARSHAL','Warden of the Sugar Glacier',e.x,e.y,()=>say(["A knight of blue ice rises from the floor, frost pouring off his armor.","\"A marshmallow, this deep in the cold? You will make a fine ornament. Hold still.\""],go,'Frost Marshal'));}}
function douseAt(x,y){if(P.soggy){G.steam.push({x,y,r:34,ttl:180});audio.sfx('steam');}}
function damageEnemy(e,dmg,spear){if(e.boss3&&e.sub){audio.sfx('hit');puff(e.x+11,e.y+10,'#8fc0ff',3);return;}
  if(e.boss){if(!spear){audio.sfx('hit');puff(e.x+11,e.y+11,'#ff8c1a',4);return;}e.hp-=1;e.hurt=30;e.flash=6;G.hitstop=5;audio.sfx('douse');puff(e.x+11,e.y+11,'#9cc8ff',10);G.shake=8;P.bossCool=90;G.steam.push({x:e.x+11,y:e.y+11,r:30,ttl:90});audio.sfx('steam');
    if(e.hp<=0){e.dead=70;G.meteors=[];if(G.gauntlet){if(G.gauntlet.rush)rushKill(e);else{G.gauntlet.stage=4;G.gauntlet.spawnT=G.t+90;}}else if(e.dream){G.flags.dreamDead=true;G.flags.bossFight=false;G.patches=[];for(const x of G.ents)if(x.kind==='ember'&&!x.dead)x.dead=20;audio.sfx('win');audio.play('grotto');say(["The Dream Lord goes out like a candle, and the humming stops. The bricks are just bricks.","Something sweet is left where he stood."],()=>{giveTopping('dream','DREAM');startFade(()=>{loadMap('home',8,2,1);G.trans=null;G.dayT=2600;say(["Morning. The pillow is slightly singed, and Puff feels wonderful."]);saveGame();});});}else{G.flags.bossDead=true;G.flags.bossFight=false;if(G.mapName==='castle')throneRing(false);G.patches=[];for(const x of G.ents)if(x.kind==='ember'&&!x.dead)x.dead=20;audio.sfx('win');audio.play('keep');}}return;}
  if(e.kind==='beetle'&&e.state==='roll'){audio.sfx('hit');puff(e.x+6,e.y+4,'#fffaf0',3);return;} // a rolling beetle is a striped cannonball
  if(e.train){audio.sfx('hit');puff(e.x+9,e.y+7,'#a8a8c4',4);const a=Math.atan2(P.y-e.y,P.x-e.x);P.kb.x=Math.cos(a)*2;P.kb.y=Math.sin(a)*2;if(G.t-(e.tipT||-999)>150){e.tipT=G.t;tip('train','The LICORICE EXPRESS shrugs off steel. Throw a switch as it comes and let a buffer stop it.');}return;} // steel does nothing to it
  if(e.golem&&e.state!=='stun'){audio.sfx('hit');puff(e.x+9,e.y+9,'#a8a8c4',4);const a=Math.atan2(P.y-e.y,P.x-e.x);P.kb.x=Math.cos(a)*2;P.kb.y=Math.sin(a)*2;if(G.t-(e.tipT||-999)>150){e.tipT=G.t;tip('golem','The COAL GOLEM is armored. Dodge its charge so it slams a wall, then strike while it is dazed.');}return;} // sword and spear clank off the coal
  if(e.regent&&e.state!=='perch'){audio.sfx('hit');puff(e.x+11,e.y+7,'#fffaf0',4);if(G.t-(e.tipT||-999)>150){e.tipT=G.t;tip('regent','The GULL REGENT is out of reach on the wing. Wait for it to land after its dives, then strike.');}return;}
  if(e.mini){e.hp-=dmg;e.hurt=18;e.flash=5+Math.round(4*(1-e.hp/e.maxhp));G.hitstop=4;audio.sfx(e.hp<=0?'kill':'hit',e);puff(e.x+10,e.y+8,'#ffd23f',e.hp<=0?16:6);G.shake=e.hp<=0?8:4;const a=Math.atan2(e.y-P.y,e.x-P.x);e.vx=Math.cos(a)*1.5;e.vy=Math.sin(a)*1.5;
    if(e.hp<=0){e.dead=50;if(G.gauntlet&&G.gauntlet.rush){rushKill(e);}else if(e.boss3){G.flags.krakenDead=true;G.flags.bossFight=false;audio.play('cave');say(["The Kraken lets out a long caramel sigh and sinks for good. The captain's chest creaks open at the bow."]);saveGame();}
      else if(e.boss4&&G.gauntlet){G.gauntlet.stage=3;}
      else if(e.boss4){G.flags.ovenDead=true;G.flags.bossFight=false;G.bossPhase=0;G.map.heat=0.3;audio.play('sky');for(const x of G.ents)if(x.kind==='crumb'&&!x.dead)x.dead=20;say(["The Oven Lord's door slams shut one last time. The coils dim, the heat bleeds out of the brick, and the chest at the back cools enough to open."]);saveGame();}
      else if(e.boss2){G.flags.marshalDead=true;G.flags.bossFight=false;audio.play('cave');say(["The Frost Marshal shatters into a thousand sugar crystals. The glacier sighs, and a chest thaws open by the fires."]);saveGame();}
      else if(e.regent){G.flags.regentDead=true;G.flags.bossFight=false;audio.play('sky');for(const x of G.ents)if(x.kind==='gull'&&!x.dead)x.dead=20;say(["The Gull Regent lets out one last offended shriek, moults half its feathers, and flaps off toward the sea.","Its nest on the far cloud has something shiny in it."]);saveGame();}
      else if(e.chewy){G.flags.chewyDead=true;G.flags.bossFight=false;audio.play('grotto');say(["Sir Chewy sags, sticks to the floor, and stays there. \"...A draw,\" he says, to nobody.","The chest at the top of the tower unsticks with a pop."]);saveGame();}
      else if(e.bogtoad){G.flags.bogtoadDead=true;G.flags.bossFight=false;audio.play('coast');say(["The Bog Toad lets out a long, wet sigh and sinks into the fudge until only two eyes show. Then not even those.","On the island behind him a chest shakes the mud off its lid."]);saveGame();}
      else if(e.butler){G.flags.butlerDead=true;G.flags.bossFight=false;audio.play('grotto');say(["The Gumdrop Butler sets down his tray, bows very low, and does not get up.","Up by the head of the table, a chest unlocks with a small, polite click."]);saveGame();}
      else if(e.golem){G.flags.golemDead=true;G.flags.bossFight=false;audio.play('cave');say(["The Coal Golem cracks down the middle and slumps into a heap of warm cinders.","At the back of the hollow, the old furnace chest cools enough to open."]);saveGame();}
      else if(G.gauntlet){G.gauntlet.stage=2;G.gauntlet.spawnT=G.t+90;}else{G.flags.toadDead=true;say(["The Magma Toad deflates with a long, sad hiss. The chest in the corner cools and clicks open."]);saveGame();}}return;}
  if(spear&&e.flame){e.hp=0;e.dead=20;if(e.willo&&e.state==='flare')e.sureCoin=true;audio.sfx('douse',e);puff(e.x+5,e.y+5,'#9cc8ff',10);douseAt(e.x+5,e.y+5);return;}
  if(spear&&e.blue){audio.sfx('hit');puff(e.x+5,e.y+5,'#3e8cff',3);return;}
  e.hp-=dmg;e.hurt=20;e.flash=5+Math.round(4*(1-e.hp/e.maxhp));G.hitstop=e.hp<=0?5:3;audio.sfx(e.hp<=0?'kill':'hit',e);puff(e.x+5,e.y+5,'#ffd23f',e.hp<=0?14:5);const a=Math.atan2(e.y-P.y,e.x-P.x);e.vx=Math.cos(a)*3;e.vy=Math.sin(a)*3;if(e.hp<=0){e.dead=20;G.shake=Math.max(G.shake,3);}}
function hitThings(){const box=attackBox();const spear=P.atkType==='spear';const dmg=spear?1:G.items.swordLv;
  for(const e of G.ents){if(e.type!=='enemy'||e.dead||e.hurt)continue;if(!overlap(box,e))continue;damageEnemy(e,dmg+(!spear&&hasTop('fire')&&(e.flame||e.blue)?1:0),spear);}
  for(const o of G.map.objs){
    const ob={x:o.x*T,y:o.y*T,w:(o.w||1)*T,h:T};if(!overlap(box,ob))continue;
    if(o.type==='buddy'&&!G.freed[o.id]){
      if(o.cage==='wood'&&!spear){o.hits=(o.hits||0)+dmg;audio.sfx('hit');puff(ob.x+8,ob.y+8,'#8a5a2a',5);if(o.hits>=3)freeBuddy(o);}
      else if(o.cage==='wood'&&spear){audio.sfx('hit');puff(ob.x+8,ob.y+8,'#8a5a2a',3);}
      else if(o.cage==='fire'){if(spear){freeBuddy(o);douseAt(ob.x+8,ob.y+8);}else{audio.sfx('hit');P.toast=Math.min(P.cap,P.toast+0.08);}}
      else if(o.cage==='boss'&&G.flags.bossDead&&spear)freeBuddy(o);}
    if(o.type==='firegate'&&!G.flags[o.id]){if(spear){G.flags[o.id]=true;audio.sfx('douse');puff(ob.x+16,ob.y+8,'#9cc8ff',16);refreshSolids();say([o.id==='gate'?"The flames hiss and die. The gate of Ember Keep is open!":"The flames gutter out. Cool, sweet air drifts up from the Glaze Grotto."],null,'GATE');saveGame();}else{audio.sfx('hit');P.toast=Math.min(P.cap,P.toast+0.08);}}
    if(o.type==='torch'&&!o.out&&spear){douseTorch(o);}
    if(o.type==='bush'&&!o.cut&&!spear){o.cut=true;audio.sfx('cut');puff(ob.x+8,ob.y+8,'#3fa34d',8);refreshSolids();
      if(o.hides==='jar'&&!G.taken[G.mapName+':'+o.x+','+o.y]){G.map.objs.push({type:'jar',x:o.x,y:o.y,fromBush:true});}
      else if(o.hides==='sprinkle'&&G.q.sprinkle<2&&!G.taken[G.mapName+':'+o.x+','+o.y]){G.map.objs.push({type:'sprinkle',x:o.x,y:o.y});}
      else if(o.hides==='specs'&&(G.q.specs||0)<2&&!G.taken[G.mapName+':'+o.x+','+o.y]&&!G.map.objs.some(q=>q.type==='qitem'&&q.q==='specs')){G.map.objs.push({type:'qitem',q:'specs',x:o.x,y:o.y});}
      else if(!o.hides&&Math.random()<0.5&&!G.taken[G.mapName+':'+o.x+','+o.y]){G.map.objs.push({type:'coin',x:o.x,y:o.y,fromBush:true});}}
  }}
function douseTorch(o){o.out=true;audio.sfx('douse',{x:o.x*T,y:o.y*T,w:16,h:16});puff(o.x*T+8,o.y*T+4,'#9cc8ff',8);douseAt(o.x*T+8,o.y*T+4);
  if(o.id==='brazier'&&!G.flags.westDoor){G.flags.westDoor=true;refreshSolids();G.shake=4;say(["The brazier dies with a gasp. Stone grinds: the west door is open."]);saveGame();}}
function freeBuddy(o){G.freed[o.id]=true;audio.sfx('free');refreshSolids();
  puff(o.x*T+8*(o.w||1),o.y*T+8,'#fff',14);o.freedAt=G.t;const n=freedCount();
  if(o.cage==='boss'){G.flags.bossFight=false;G.follower=null;G.F=null;const buddies=['fluff','mallo','squish','dot','bibi'];
    playScript([
      {type:'say',lines:["My subjects... and my old friend Puff. Thank you."],who:'King Mallow'},
      ...buddies.map((id,i)=>({type:'actor',id,x:18+(i%4),y:14+Math.floor(i/4),dir:1})),
      ...buddies.map((id,i)=>({type:'walk',id,tx:16+i*2,ty:7+(i%2),dur:70+i*8,bg:true})),
      {type:'pan',tx:19,ty:7,dur:40},{type:'wait',dur:70},
      {type:'say',lines:["PUFF! You did it! You actually did it!"],who:'Fluff'},
      {type:'say',lines:["Ember Keep is ours again, and nobody got toasted. Well. Nobody got toasted MUCH."],who:'Squish'},
      {type:'say',lines:["Come, all of you. The village has been dark long enough. Let us go home."],who:'King Mallow'},
      {type:'sfx',n:'win'},{type:'card',name:'EMBER KEEP',sub:'is cool once more',dur:150},{type:'wait',dur:20}],
      ()=>{G.win=true;G.cleared=true;if(G.ngplus)G.flags.ngClear=true;G.scene='ending';G.endT=0;audio.play('ending');G.follower=null;G.F=null;saveGame();});return;}
  if(o.id!=='king'){giveCap(0.15);}
  const lines=["Puff! You came! I was getting so toasty in there."];
  if(n===5){lines.push("A deep rumble... the throne room door slides open. The Pyre Lord is waiting.");}
  else lines.push(`${6-n} buddies still need rescuing. Puff feels a little tougher: the TOAST meter grew!`);
  say(lines,null,o.name);saveGame();}

