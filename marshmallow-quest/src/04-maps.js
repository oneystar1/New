// ---------- map building ----------
function newMap(w,h,fill){return{w,h,t:Array.from({length:h},()=>Array(w).fill(fill)),objs:[],enemies:[],style:0,heat:1};}
function rect(m,x,y,w,h,ch){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(i>=0&&j>=0&&i<m.w&&j<m.h)m.t[j][i]=ch;}
function scatter(m,x,y,w,h,ch,n,rnd){for(let k=0;k<n;k++){const i=x+(rnd()*w|0),j=y+(rnd()*h|0);if(m.t[j][i]==='.')m.t[j][i]=ch;}}
function house(m,x,y,style,to){rect(m,x,y,3,3,'H');m.t[y+2][x+1]='p';m.objs.push({type:'house',x:x*T-8,y:y*T-8,style});m.objs.push({type:'warp',x:x+1,y:y+2,to,tx:5,ty:7,dir:1});}
function setTile(m,x,y,ch){m.t[y][x]=ch;}
function bushes(m,list,hidden){for(const[x,y]of list){const o={type:'bush',x,y};if(hidden&&hidden[x+','+y])o.hides=hidden[x+','+y];m.objs.push(o);}}

const MAPS={};
// ---- Overworld 48x56: Donut Village south, Toasty Woods middle, Cinder Cave east, Ember Keep north ----
{const m=newMap(48,56,'.');m.name='Sugarfield';m.music='field';m.heat=0.85;const rnd=seeded(42);
  rect(m,0,0,48,56,'t');rect(m,2,2,44,52,'.');
  rect(m,4,50,40,2,'p');rect(m,23,8,2,46,'p');
  scatter(m,2,40,44,13,'f',40,rnd);
  house(m,4,45,0,'house0');house(m,15,45,1,'house1');house(m,26,45,2,'house2');house(m,37,45,3,'home');
  m.objs.push({type:'sign',x:10,y:51,text:"DONUT VILLAGE. Pink: the Elder. Blue: Baker Crumb. Yellow: Granny Sprinkle. Purple: Puff's home."});
  m.objs.push({type:'campfire',x:30,y:41});m.objs.push({type:'campfire',x:12,y:27});
  m.objs.push({type:'sign',x:25,y:40,text:"NORTH: Toasty Woods, then Ember Keep. EAST of the woods: Cinder Cave. WEST, past the pond: the Frosted Peaks. Fire monsters ahead. Stay cool, stay white."});
  m.objs.push({type:'warp',x:0,y:24,to:'peaks',tx:42,ty:18,dir:2,w:1,h:1});
  rect(m,44,30,4,1,'p');m.objs.push({type:'warp',x:47,y:30,to:'coast',tx:2,ty:14,dir:3,w:1,h:1});m.objs.push({type:'sign',x:43,y:29,text:"EAST: the CARAMEL COAST. The tide comes and goes with the sun. Hot sand, hotter crabs."});m.objs.push({type:'sign',x:4,y:25,text:"WEST: the FROSTED PEAKS. Cold enough to stiffen a marshmallow. Keep a fire close."});
  const clusters=[[3,22,9,6],[14,16,7,5],[30,14,8,6],[36,24,8,5],[5,30,10,5],[28,30,8,6],[14,34,6,4],[33,36,8,4],[8,10,8,5],[38,2,8,6],[2,2,10,6]];
  for(const c of clusters)rect(m,c[0],c[1],c[2],c[3],'t');
  rect(m,10,25,4,3,'.');
  scatter(m,2,8,44,30,'t',60,rnd);scatter(m,2,8,44,30,'f',25,rnd);rect(m,5,8,3,2,'.');rect(m,4,3,4,4,'.');setTile(m,6,7,'q');rect(m,0,24,4,1,'p');
  rect(m,22,8,4,46,'p');rect(m,23,8,2,46,'p');
  rect(m,8,36,7,4,'~');rect(m,7,37,9,2,'~');rect(m,8,40,7,1,'s');rect(m,6,37,1,2,'s');
  rect(m,17,39,3,3,'r');m.t[41][18]='x';m.t[40][18]='x';m.objs.push({type:'firegate',id:'grotto',x:18,y:41,w:1});m.objs.push({type:'warp',x:18,y:40,w:1,h:1,to:'grotto',tx:2,ty:20,dir:1,needs:'grotto'});
  m.objs.push({type:'sign',x:16,y:42,text:"GLAZE GROTTO. A flame seals the stairs down. Sweet things wait below for those who can put it out."});
  rect(m,4,3,4,4,'.');setTile(m,6,7,'q');m.objs.push({type:'seal',id:'seal1',x:5,y:4});m.objs.push({type:'sign',x:7,y:9,text:"A tight gap in the trees. Something soft could squeeze through."});
  rect(m,25,20,19,2,'p');rect(m,38,12,8,8,'r');rect(m,40,14,4,4,'x');rect(m,41,18,2,2,'p');rect(m,42,20,1,1,'p');
  m.t[14][41]='x';m.t[15][41]='x';m.t[16][41]='x';m.t[17][41]='x';m.t[18][41]='x';m.t[18][42]='x';m.t[19][41]='r';m.t[19][42]='x';
  m.objs.push({type:'warp',x:42,y:19,to:'cave',tx:2,ty:14,dir:3,w:1,h:1});
  m.objs.push({type:'sign',x:36,y:21,text:"CINDER CAVE. Legend says the FIRE SPEAR sleeps inside, guarded by something big and hot."});
  rect(m,32,27,5,3,'.');m.objs.push({type:'buddy',id:'fluff',x:34,y:28,cage:'wood',name:'Fluff'});
  rect(m,30,29,1,2,'p');rect(m,26,20,1,1,'p');rect(m,34,22,2,6,'p');
  m.objs.push({type:'jar',x:11,y:26});m.objs.push({type:'jar',x:30,y:34});m.objs.push({type:'jar',x:20,y:12});
  // cuttable bushes: clearings with hidden jars, and the lost sprinkle by the pond
  rect(m,16,36,4,3,'.');rect(m,4,16,4,3,'.');rect(m,27,24,3,3,'.');rect(m,36,32,3,3,'.');
  bushes(m,[[16,36],[17,36],[18,36],[19,36],[16,37],[17,37],[18,37],[19,37],[16,38],[18,38]],{'18,37':'sprinkle','16,38':'jar'});
  bushes(m,[[4,16],[5,16],[6,16],[7,16],[4,17],[6,17],[7,18]],{'6,17':'jar'});
  bushes(m,[[27,24],[28,24],[29,24],[27,25],[29,25],[28,26]],{'28,24':'jar'});
  bushes(m,[[36,32],[37,32],[38,32],[36,33],[38,33],[37,34]],{'37,33':'jar'});
  bushes(m,[[8,42],[9,42],[40,42],[41,42],[14,53],[22,53],[23,53],[35,53],[36,53]]);
  // castle front
  rect(m,12,2,24,8,'#');rect(m,14,4,20,5,'_');rect(m,23,9,2,1,'_');rect(m,23,8,2,1,'_');
  rect(m,10,10,28,1,'r');rect(m,22,10,4,1,'p');
  m.objs.push({type:'firegate',id:'gate',x:23,y:9,w:2});
  m.objs.push({type:'warp',x:23,y:7,w:2,h:1,to:'castle',tx:19,ty:29,dir:1,needs:'gate'});
  m.objs.push({type:'sign',x:20,y:11,text:"EMBER KEEP, home of the Pyre Lord. The gate burns. Only the Fire Spear can douse it."});
  m.objs.push({type:'torch',x:21,y:10});m.objs.push({type:'torch',x:26,y:10});
  // village folk
  m.objs.push({type:'npc',id:'nibs',name:'Nibs',x:31,y:53,style:0.05,small:true,
    lines:["Sniff... I lost my lucky GOLDEN SPRINKLE in the woods. I dropped it in the bushes by the pond, west of the path.","If you find it, Mom says she'll give you her extra-thick glaze!"],after:["Did you find my sprinkle? It's in the bushes by the pond. Cut them with your sword!"],quest:'sprinkle'});
  m.objs.push({type:'npc',id:'fluffv',name:'Fluff',x:9,y:48,style:0,cond:'fluff',lines:["Home at last! I'm never going near a campfire again. ...Okay, maybe for s'mores."]});
  m.objs.push({type:'npc',id:'mallov',name:'Mallo',x:12,y:53,style:0,cond:'mallo',lines:["That cave was SO hot, Puff. I'm going to sit in this breeze until next spring."]});
  m.objs.push({type:'npc',id:'squishv',name:'Squish',x:20,y:48,style:0,cond:'squish',lines:["Thanks for the rescue! The knights in the keep kept calling me 'dessert'. Rude."]});
  m.objs.push({type:'npc',id:'dotv',name:'Dot',x:33,y:53,style:0,cond:'dot',lines:["I pushed on that cage for days. Blocks are heavy. You made it look easy!"]});
  m.objs.push({type:'npc',id:'bibiv',name:'Bibi',x:44,y:48,style:0,cond:'bibi',lines:["The Pyre Lord talks in his sleep, you know. Mostly about marshmallow recipes. Go get him, Puff!"]});
  // enemies: embers across the woods, bats in the thick trees, a slime by the pond and a snail by the cave path
  [[12,18],[30,18],[20,28],[38,30],[8,34],[28,36],[16,22],[40,8],[6,12],[34,10],[26,14]].forEach(p=>m.enemies.push({kind:'ember',x:p[0],y:p[1]}));
  [[18,14],[36,16],[10,28]].forEach(p=>m.enemies.push({kind:'bat',x:p[0],y:p[1]}));
  [[16,40],[31,24]].forEach(p=>m.enemies.push({kind:'slime',x:p[0],y:p[1]}));
  m.enemies.push({kind:'snail',x:30,y:21});
  m.hard=[{kind:'ember',x:14,y:30},{kind:'bat',x:26,y:30},{kind:'slime',x:38,y:18},{kind:'ember',x:18,y:8}];
  m.ngplus=[{kind:'ember',x:10,y:49},{kind:'ember',x:36,y:49},{kind:'bat',x:24,y:44},{kind:'slime',x:20,y:53}];m.ngPatches=[[8,52],[21,42],[40,52],[30,49]];
  for(let k=0;k<80;k++){const i=2+(rnd()*44|0),j=2+(rnd()*52|0);if(m.t[j][i]==='.'&&!(j>=43&&j<=49))m.objs.push({type:rnd()<0.7?'tuft':'shroom',x:i,y:j});}
  m.spawn={x:24,y:52};MAPS.overworld=m;}
// ---- Donut house interiors 12x10 ----
function interior(name,style,npc,extra){const m=newMap(12,10,'w');m.name=name;m.music='village';m.heat=0;rect(m,0,0,12,10,'H');rect(m,1,1,10,8,'w');rect(m,0,9,12,1,'D');
  m.t[9][5]='w';m.objs.push({type:'warp',x:5,y:9,to:'overworld',tx:extra.ox,ty:extra.oy,dir:0,w:1,h:1,silent:true});
  m.t[2][2]='@';m.t[2][9]='S';m.t[7][9]='S';if(npc)m.objs.push(Object.assign({type:'npc',x:6,y:3},npc));if(extra.objs)m.objs.push(...extra.objs);m.style=style;m.interior=true;return m;}
MAPS.house0=interior('Elder Puffington\'s Donut',0,{id:'elder',name:'Elder',style:0.2,
  lines:["Puff! Thank goodness you are still white.","The fire monsters took Fluff, Mallo, Squish, Dot and Bibi to EMBER KEEP in the north.","Take my old sword. Fire monsters burn, so hit them and back away fast. Press C to ROLL out of trouble.","Stay near a flame too long and you TOAST. Toast all the way... and you melt."],
  gives:'sword',after:["Watch the TOAST meter at the bottom, Puff. Glaze jars and a rest at home cool you down. Every buddy you free makes you a little tougher."],shop:[{id:'swordlv',name:'Sharpen sword',price:12,once:true},{id:'cracker',top:'cracker',name:'Cracker Crust',price:8,craft:true,needs:'marshalDead'}]},{ox:5,oy:48});
MAPS.house1=interior('Baker Crumb\'s Donut',1,{id:'baker',name:'Baker',style:0.05,
  lines:["Welcome, Puff! Have a glazed donut. It cools the soul. There, white as fresh snow.","Fluff was dragged into TOASTY WOODS, north of here and east of the path. Break the wooden cage with your sword."],heal:true,after:["Come back any time you feel toasty. Donuts cure everything."],quest:'donut',shop:[{id:'lamp',name:'Lamp',price:8,once:true},{id:'graham',top:'graham',name:'Graham Crust',price:6},{id:'honey',top:'honey',name:'Honey Glaze',price:6},{id:'fire',top:'fire',name:'Fire Sprinkles',price:10,craft:true,needs:'toadDead'},{id:'star',top:'star',name:'Star Sprinkles',price:12,craft:true,needs:'bossDead'}]},{ox:16,oy:48});
MAPS.house2=interior('Granny Sprinkle\'s Donut',2,{id:'granny',name:'Granny',style:0.4,
  lines:["In my day we had the FIRE SPEAR. One poke and whoosh, a flame goes out like a birthday candle.","It was lost in CINDER CAVE, east of the woods. Only the spear can douse the gate of Ember Keep.","And here is the secret, dearie: a doused flame cage turns a toasted marshmallow WHITE again."],heal:true,after:["Press B to thrust the spear once you find it. It reaches farther than a sword, too."],quest:'granny',shop:[{id:'frost',name:'Frost Jar',price:5},{id:'mint',top:'mint',name:'Mint Glaze',price:7}]},{ox:27,oy:48});
MAPS.home=interior('Puff\'s Home',3,null,{ox:38,oy:48,objs:[{type:'bed',x:8,y:1,h:2},{type:'portrait',x:2,y:0,who:'fluff'},{type:'portrait',x:3,y:0,who:'mallo'},{type:'portrait',x:4,y:0,who:'squish'},{type:'portrait',x:5,y:0,who:'dot'},{type:'portrait',x:6,y:0,who:'bibi'},{type:'trophy',x:3,y:7,what:'toadDead'},{type:'trophy',x:7,y:7,what:'bossDead'},{type:'badges',x:8,y:0,w:2},{type:'sign',x:9,y:4,text:"PUFF'S HOME. Sleep in the bed to rest until morning. Portraits of rescued buddies hang on the wall, and the BADGE WALL shows what Puff has done."}]});
// ---- Cinder Cave 30x18 ----
{const m=newMap(30,18,'R');m.name='Cinder Cave';m.music='cave';m.heat=1;
  rect(m,1,12,8,5,'x');rect(m,8,8,4,9,'x');rect(m,11,8,8,3,'x');rect(m,17,3,4,8,'x');rect(m,20,3,8,5,'x');rect(m,19,8,3,4,'x');rect(m,19,11,9,6,'x');
  rect(m,4,9,4,3,'x');rect(m,3,3,6,5,'x');rect(m,8,4,2,4,'x');rect(m,12,3,5,3,'x');rect(m,9,3,3,2,'x');
  rect(m,5,13,2,2,'L');rect(m,13,9,2,1,'L');rect(m,22,4,2,2,'L');rect(m,25,6,2,2,'L');rect(m,21,15,2,1,'L');rect(m,26,15,2,1,'L');
  rect(m,24,1,4,2,'x');m.t[3][24]='R';m.t[3][27]='R';m.objs.push({type:'curtain',x:25,y:3,w:2});m.objs.push({type:'seal',id:'seal2',x:26,y:1});m.objs.push({type:'campfire',x:21,y:4});
  m.objs.push({type:'sign',x:23,y:4,text:"A wall of flame. Too hot for a white marshmallow... but a well-toasted one might push through."});rect(m,2,15,2,1,'s');
  m.t[14][0]='x';m.objs.push({type:'warp',x:0,y:14,to:'overworld',tx:42,ty:20,dir:0,w:1,h:1});
  m.objs.push({type:'chest',id:'spear',x:26,y:12,item:'spear',needs:'toadDead'});
  m.objs.push({type:'buddy',id:'mallo',x:4,y:4,cage:'wood',name:'Mallo'});
  m.objs.push({type:'jar',x:18,y:9});m.objs.push({type:'jar',x:26,y:3});m.objs.push({type:'jar',x:2,y:16});
  m.objs.push({type:'sign',x:10,y:10,text:"Lava toasts anyone who stands near it. Hug the far wall."});
  m.objs.push({type:'sign',x:20,y:9,text:"Beware the MAGMA TOAD. Roll past its spit, strike, and back off."});
  m.objs.push({type:'trigger',id:'toad',x:19,y:11,w:3,h:6});
  [[6,15],[10,12],[15,9],[18,5],[24,4]].forEach(p=>m.enemies.push({kind:'ember',x:p[0],y:p[1]}));m.enemies.push({kind:'blue',x:13,y:4});
  [[21,6],[9,14]].forEach(p=>m.enemies.push({kind:'bat',x:p[0],y:p[1]}));
  m.enemies.push({kind:'snail',x:12,y:9});m.enemies.push({kind:'toad',x:23,y:13});
  m.hard=[{kind:'ember',x:5,y:5},{kind:'slime',x:26,y:14}];
  m.spawn={x:2,y:14};MAPS.cave=m;}
// ---- Glaze Grotto 30x22: optional sugar cave under the pond ----
{const m=newMap(30,22,'R');m.name='Glaze Grotto';m.music='grotto';m.heat=1.1;m.wall='R';
  rect(m,1,16,8,5,'x');m.t[21][2]='x';m.objs.push({type:'warp',x:2,y:21,to:'overworld',tx:18,ty:42,dir:0,w:1,h:1});   // entry room
  m.t[17][5]='s';m.t[17][6]='s';
  rect(m,9,18,8,1,'x');for(const[x,ph]of[[10,0],[12,40],[14,80],[16,20]])m.objs.push({type:'vent',x,y:18,phase:ph});        // vent corridor
  rect(m,17,14,8,7,'x');m.objs.push({type:'block',x:19,y:17});m.t[15][22]='o';                                               // block room
  m.objs.push({type:'pdoor',id:'grottoEast',x:25,y:17,w:1});m.t[17][25]='x';rect(m,26,15,3,5,'x');
  m.objs.push({type:'chest',id:'frost5',x:27,y:16,item:'frost5'});m.objs.push({type:'coin',x:26,y:19});m.objs.push({type:'coin',x:28,y:19});m.objs.push({type:'coin',x:27,y:18});
  m.objs.push({type:'sign',x:18,y:20,text:"Push the block onto the plate. The glaze here is slippery, so mind your footing."});
  rect(m,20,9,2,5,'x');rect(m,14,4,14,5,'x');                                                                               // slime pit
  m.t[6][13]='q';rect(m,9,5,4,3,'x');m.objs.push({type:'chest',id:'bigjar2',x:10,y:6,item:'bigjar2'});m.objs.push({type:'coin',x:11,y:5});m.objs.push({type:'coin',x:11,y:7});
  m.t[7][24]='o';m.t[3][26]='x';m.objs.push({type:'pdoor',id:'grottoNorth',x:26,y:3,w:1});rect(m,25,1,3,2,'x');
  for(const[x,y]of[[25,1],[26,1],[27,1],[25,2],[27,2]])m.objs.push({type:'coin',x,y});m.objs.push({type:'jar',x:26,y:2});
  m.objs.push({type:'sign',x:15,y:8,text:"A golden plate with nothing to push onto it. Heavy friends are welcome here."});
  rect(m,3,14,2,2,'x');rect(m,1,9,8,5,'x');rect(m,2,10,6,3,'L');m.t[11][4]='x';m.objs.push({type:'chest',id:'boots',x:4,y:11,item:'boots'});       // lava island room
  m.objs.push({type:'sign',x:2,y:13,text:"Frost freezes where it lands: three steps ahead of you. Stand back in the corridor before you throw."});
  m.t[13][7]='s';m.objs.push({type:'jar',x:1,y:13});
  [[15,5],[18,7],[24,5],[21,7]].forEach(p=>m.enemies.push({kind:'slime',x:p[0],y:p[1]}));m.enemies.push({kind:'blue',x:26,y:6});m.enemies.push({kind:'bat',x:17,y:5});
  m.enemies.push({kind:'ember',x:22,y:19});m.enemies.push({kind:'snail',x:6,y:13});m.enemies.push({kind:'blue',x:2,y:9});m.enemies.push({kind:'slime',x:20,y:12});
  m.hard=[{kind:'slime',x:16,y:7},{kind:'blue',x:19,y:15}];
  m.rooms=[[1,16,8,21],[9,18,16,18],[17,14,24,20],[25,15,28,19],[20,9,21,13],[13,4,27,8],[9,5,12,7],[25,1,27,3],[1,9,8,13],[3,14,4,15]];
  m.spawn={x:2,y:20};MAPS.grotto=m;}
// ---- Caramel Coast 44x30: sand, palms, tide pools that open at low tide ----
{const m=newMap(44,30,'d');m.name='Caramel Coast';m.music='coast';m.heat=1.0;m.wall='r';const rnd=seeded(31);
  rect(m,0,0,44,30,'Y');rect(m,1,2,42,27,'d');rect(m,0,13,2,3,'d');m.objs.push({type:'warp',x:0,y:14,to:'overworld',tx:46,ty:30,dir:2,w:1,h:1});
  rect(m,26,2,18,27,'~');rect(m,24,6,2,20,'~');rect(m,22,10,2,12,'~');                 // the sea on the east
  for(const c of [[3,3,6,3],[10,24,8,3],[4,16,3,5]])rect(m,c[0],c[1],c[2],c[3],'Y');scatter(m,1,2,22,27,'Y',14,rnd);
  rect(m,14,4,6,4,'r');rect(m,6,9,4,3,'r');
  // tide pools: shallow at low tide, deep at high tide; the only way to the wreck
  const pools=[[22,14],[23,14],[24,14],[25,14],[26,14],[27,15],[28,15],[29,15],[30,16],[31,16],[32,16],[33,17],[34,17]];for(const[x,y]of pools){m.t[y][x]='s';m.objs.push({type:'tide',x,y});}
  rect(m,35,15,6,5,'d');rect(m,36,16,4,3,'k');m.t[18][38]='k';m.objs.push({type:'warp',x:38,y:16,to:'wreck',tx:15,ty:18,dir:1,w:1,h:1});
  m.objs.push({type:'sign',x:36,y:19,text:"THE SUGARPLUM, run aground. Her captain never came back up. Something in the hold still hums."});
  m.t[23][24]='s';m.objs.push({type:'tide',x:24,y:23});m.t[23][25]='d';m.objs.push({type:'seal',id:'seal6',x:25,y:23});   // a seal on an islet, reachable only at low tide
  m.objs.push({type:'sign',x:2,y:13,text:"CARAMEL COAST. The pools drain at LOW TIDE (morning and dusk) and flood at HIGH TIDE (midday and night)."});
  m.objs.push({type:'sign',x:21,y:13,text:"Low tide: wade across. High tide: wait, or swim home soggy."});
  for(const[x,y]of[[8,6],[12,20],[18,26],[4,22],[20,6]])m.objs.push({type:'campfire',x,y});m.objs.push({type:'jar',x:9,y:13});m.objs.push({type:'jar',x:40,y:19});
  for(const[x,y]of[[6,7],[16,22],[10,27],[19,3],[2,26],[37,15]])m.objs.push({type:'coin',x,y});
  [[8,12],[16,16],[12,8],[18,24],[6,26]].forEach(p=>m.enemies.push({kind:'crab',x:p[0],y:p[1]}));
  [[23,12],[28,20],[25,26]].forEach(p=>m.enemies.push({kind:'jelly',x:p[0],y:p[1]}));
  m.enemies.push({kind:'ember',x:14,y:12});m.hard=[{kind:'crab',x:20,y:18},{kind:'jelly',x:30,y:8}];
  for(let k=0;k<24;k++){const i=1+(rnd()*22|0),j=2+(rnd()*27|0);if(m.t[j][i]==='d')m.objs.push({type:'shell',x:i,y:j});}
  m.spawn={x:2,y:14};MAPS.coast=m;}
// ---- The Sugarplum (shipwreck) 30x20: flooded hold, crate puzzle, the Kraken ----
{const m=newMap(30,20,'#');m.name='The Sugarplum';m.music='cave';m.heat=1.0;m.wall='#';
  rect(m,11,14,9,5,'k');m.t[19][15]='k';m.objs.push({type:'warp',x:15,y:19,to:'coast',tx:38,ty:17,dir:0,w:1,h:1});
  rect(m,3,9,24,4,'k');rect(m,13,13,5,1,'k');                                                 // the hold
  for(const[x,y]of[[5,10],[6,10],[7,10],[8,11],[9,11],[18,10],[19,10],[20,11],[21,11],[22,11]]){m.t[y][x]='s';m.objs.push({type:'tide',x,y});}
  m.objs.push({type:'block',x:12,y:11});m.t[12][24]='o';m.objs.push({type:'pdoor',id:'wreck',x:14,y:8,w:2});rect(m,14,8,2,1,'k');
  m.objs.push({type:'sign',x:4,y:12,text:"Bilge water rises with the tide. Crates float... no they don't. Push one onto the plate by the stern."});
  rect(m,9,2,12,6,'k');rect(m,12,3,6,4,'~');m.objs.push({type:'trigger',id:'kraken',x:9,y:7,w:12,h:1});
  m.objs.push({type:'chest',id:'compass',x:10,y:2,item:'compass',needs:'krakenDead'});m.objs.push({type:'campfire',x:20,y:2});
  m.objs.push({type:'jar',x:26,y:12});m.objs.push({type:'coin',x:3,y:12});m.objs.push({type:'coin',x:25,y:9});
  [[16,11],[24,10]].forEach(p=>m.enemies.push({kind:'crab',x:p[0],y:p[1]}));[[6,10],[20,11]].forEach(p=>m.enemies.push({kind:'jelly',x:p[0],y:p[1]}));
  m.enemies.push({kind:'kraken',x:15,y:4});
  m.rooms=[[11,13,19,19],[3,8,26,13],[9,1,20,7]];
  m.spawn={x:15,y:18};MAPS.wreck=m;}
// ---- Frosted Peaks 44x36: snow, ice, pines; cold stiffens Puff unless a fire is near ----
{const m=newMap(44,36,'n');m.name='Frosted Peaks';m.music='peaks';m.heat=0.8;m.cold=true;m.wall='r';const rnd=seeded(77);
  rect(m,0,0,44,36,'P');rect(m,2,2,40,32,'n');
  for(const c of [[3,3,8,4],[30,3,10,5],[36,24,6,8],[3,28,10,5],[18,28,8,3],[24,14,4,6],[8,18,5,4]])rect(m,c[0],c[1],c[2],c[3],'P');
  scatter(m,2,2,40,32,'P',40,rnd);
  rect(m,12,8,14,10,'i');rect(m,14,20,8,5,'i');rect(m,28,10,8,6,'r');rect(m,30,12,4,2,'n');
  rect(m,4,8,8,6,'r');rect(m,6,10,4,2,'x');m.t[13][7]='x';m.t[14][7]='n';m.objs.push({type:'warp',x:7,y:13,to:'glacier',tx:15,ty:18,dir:1,w:1,h:1});
  m.objs.push({type:'sign',x:9,y:15,text:"SUGAR GLACIER. The ice sings when you slide on it. Something armored sleeps at its heart."});
  rect(m,40,18,4,1,'n');m.objs.push({type:'warp',x:43,y:18,to:'overworld',tx:1,ty:24,dir:3,w:1,h:1});
  for(const[x,y]of[[40,19],[32,20],[22,26],[10,16],[6,27],[24,5],[16,6],[36,30]])m.objs.push({type:'campfire',x,y});
  m.t[13][30]='n';m.t[13][31]='n';m.t[13][32]='n';m.t[13][33]='n';m.t[14][31]='n';m.t[15][31]='n';m.objs.push({type:'chest',id:'topgold',x:32,y:12,item:'topgold'});
  m.objs.push({type:'sign',x:40,y:17,text:"FROSTED PEAKS. Every step away from a fire, Puff stiffens. Campfires thaw him. Stand close."});
  for(const[x,y]of[[20,12],[13,22],[34,28],[6,33],[38,6],[27,8]])m.objs.push({type:'coin',x,y});
  m.objs.push({type:'jar',x:16,y:30});
  [[18,10],[22,14],[16,22],[34,22],[10,30]].forEach(p=>m.enemies.push({kind:'snowslime',x:p[0],y:p[1]}));
  [[20,4],[36,18],[12,26]].forEach(p=>m.enemies.push({kind:'icebat',x:p[0],y:p[1]}));
  m.enemies.push({kind:'ember',x:30,y:30});
  m.hard=[{kind:'snowslime',x:26,y:24},{kind:'icebat',x:8,y:8}];
  for(let k=0;k<30;k++){const i=2+(rnd()*40|0),j=2+(rnd()*32|0);if(m.t[j][i]==='n')m.objs.push({type:'tuft',x:i,y:j,snow:true});}
  rect(m,21,2,3,1,'C');m.t[3][22]='n';m.t[4][22]='n';m.t[5][22]='n';m.t[6][22]='n';m.objs.push({type:'warp',x:22,y:2,to:'sky',tx:6,ty:26,dir:1,w:1,h:1,needsItem:'mitten'});
  m.objs.push({type:'sign',x:23,y:3,text:"UPDRAFT. A warm wind climbs from this cloud to the SKY BAKERY. It only lifts a Puff who cannot freeze on the way up."});
  m.spawn={x:42,y:18};MAPS.peaks=m;}
// ---- Sky Bakery 40x30: cloud platforms over open air, crust planks, gusting wind, the Oven Lord's door ----
{const m=newMap(40,30,'A');m.name='Sky Bakery';m.music='sky';m.heat=0.5;m.wall='O';
  rect(m,2,24,10,5,'C');rect(m,12,26,6,1,'E');rect(m,18,23,8,6,'C');rect(m,21,16,1,7,'E');rect(m,16,10,12,6,'C');rect(m,6,12,10,1,'E');rect(m,2,8,4,8,'C');
  rect(m,14,0,16,4,'O');rect(m,18,4,9,2,'C');rect(m,22,6,1,4,'E');rect(m,26,25,4,1,'E');rect(m,30,22,8,6,'C');rect(m,33,16,1,6,'E');rect(m,30,10,8,6,'C');
  m.wind=[{x:12,y:25,w:6,h:3,dx:0,dy:1,gusty:true,ph:0},{x:20,y:16,w:3,h:7,dx:1,dy:0,gusty:true,ph:2},{x:6,y:11,w:10,h:3,dx:0,dy:-1,gusty:true,ph:4},{x:21,y:6,w:3,h:4,dx:-1,dy:0,gusty:true,ph:1},{x:26,y:24,w:4,h:3,dx:0,dy:-1,gusty:true,ph:3},{x:32,y:16,w:3,h:6,dx:1,dy:0,gusty:true,ph:5}];
  m.objs.push({type:'warp',x:6,y:28,to:'peaks',tx:22,ty:3,dir:0,w:1,h:1});
  m.objs.push({type:'sign',x:9,y:25,text:"SKY BAKERY. The wind here has opinions: wait for the lull, then cross. Clouds hold a marshmallow. Open sky does not."});
  m.objs.push({type:'sign',x:19,y:24,text:"Burnt crumbs roll the clouds and never fall off. Hit them, or let them pass."});
  m.objs.push({type:'ovendoor',x:22,y:3});m.objs.push({type:'sign',x:25,y:5,text:"THE GREAT OVEN. Scratched into the brick: 'PREHEATING. DO NOT OPEN.'"});
  m.objs.push({type:'chest',id:'topcloud',x:3,y:9,item:'topcloud'});m.objs.push({type:'chest',id:'skyfrost',x:35,y:11,item:'frost3'});
  for(const[x,y]of[[4,27],[24,24],[26,11],[17,14],[31,26],[36,23],[31,13]])m.objs.push({type:'coin',x,y});m.objs.push({type:'jar',x:34,y:14});m.objs.push({type:'jar',x:4,y:14});
  [[20,25],[23,27],[32,24],[35,23]].forEach(p=>m.enemies.push({kind:'crumb',x:p[0],y:p[1]}));
  [[20,12],[25,13],[33,12],[8,12]].forEach(p=>m.enemies.push({kind:'gull',x:p[0],y:p[1]}));
  m.hard=[{kind:'gull',x:4,y:10},{kind:'crumb',x:24,y:12}];
  m.spawn={x:6,y:26};MAPS.sky=m;}
// ---- The Great Oven 20x14: a brick arena with glowing coils down both walls ----
{const m=newMap(20,14,'_');m.name='The Great Oven';m.music='sky';m.heat=1.0;m.wall='O';
  rect(m,0,0,20,14,'O');rect(m,1,1,18,12,'_');rect(m,1,1,1,12,'L');rect(m,18,1,1,12,'L');m.t[13][9]='_';m.t[13][10]='_';
  m.objs.push({type:'warp',x:9,y:13,w:2,h:1,to:'sky',tx:22,ty:4,dir:0});
  m.objs.push({type:'trigger',id:'ovenlord',x:2,y:9,w:16,h:1});
  m.objs.push({type:'chest',id:'mitt',x:9,y:1,item:'mitt',needs:'ovenDead'});
  m.enemies.push({kind:'ovenlord',x:9,y:4});
  m.spawn={x:9,y:12};MAPS.oven=m;}
// ---- Sugar Glacier 30x20: ice slide puzzle, then the Frost Marshal ----
{const m=newMap(30,20,'r');m.name='Sugar Glacier';m.music='cave';m.heat=0.8;m.cold=true;m.wall='r';
  rect(m,11,14,9,5,'n');m.t[19][15]='n';m.objs.push({type:'warp',x:15,y:19,to:'peaks',tx:7,ty:14,dir:0,w:1,h:1});m.objs.push({type:'campfire',x:17,y:16});
  rect(m,14,12,3,2,'n');
  rect(m,2,7,26,5,'i');rect(m,13,11,5,1,'n');
  for(const[x,y]of[[8,8],[20,8],[6,10],[23,10],[11,9]])m.t[y][x]='r';
  m.t[9][3]='o';m.objs.push({type:'sign',x:17,y:13,text:"Ice: once you step on, you slide until something stops you. The plate on the far left opens the way."});
  rect(m,27,9,2,2,'n');m.objs.push({type:'seal',id:'seal5',x:28,y:9});
  rect(m,14,6,3,1,'n');m.objs.push({type:'pdoor',id:'glacier',x:14,y:6,w:3});
  rect(m,9,1,13,5,'n');rect(m,12,2,7,3,'i');m.objs.push({type:'trigger',id:'marshal',x:9,y:4,w:13,h:2});
  m.objs.push({type:'chest',id:'mitten',x:15,y:1,item:'mitten',needs:'marshalDead'});m.objs.push({type:'campfire',x:10,y:1});m.objs.push({type:'campfire',x:20,y:1});
  [[5,8],[17,10],[25,8]].forEach(p=>m.enemies.push({kind:'snowslime',x:p[0],y:p[1]}));[[12,7],[22,11]].forEach(p=>m.enemies.push({kind:'icebat',x:p[0],y:p[1]}));
  m.enemies.push({kind:'marshal',x:15,y:3});
  m.rooms=[[11,12,19,19],[2,7,28,11],[9,1,21,6],[27,9,28,10]];
  m.spawn={x:15,y:18};MAPS.glacier=m;}
// ---- Ember Keep 40x32 ----
{const m=newMap(40,32,'#');m.name='Ember Keep';m.music='keep';m.heat=1.25;
  rect(m,14,22,12,9,'_');rect(m,19,22,2,9,'c');rect(m,19,31,2,1,'_');     // entry hall and exit
  rect(m,2,22,12,7,'_');                                                   // west wing: flame vents
  rect(m,26,22,12,7,'_');rect(m,33,19,4,2,'_');rect(m,34,21,2,1,'_');      // east wing: block puzzle, alcove above
  m.t[26][34]='o';
  rect(m,18,18,4,4,'_');rect(m,19,18,2,4,'c');                             // corridor up
  rect(m,6,14,28,4,'_');                                                   // gallery
  rect(m,2,4,10,9,'_');rect(m,2,13,10,1,'#');rect(m,6,13,2,1,'_');         // upper west room, brazier door
  rect(m,28,4,10,9,'_');rect(m,28,13,10,1,'#');rect(m,31,13,2,1,'_');      // upper east room (trophy room)
  rect(m,14,2,12,11,'_');rect(m,19,2,2,11,'c');rect(m,14,13,12,1,'#');rect(m,18,13,4,1,'g'); // throne room and boss door
  rect(m,10,15,3,2,'L');rect(m,27,15,3,2,'L');rect(m,15,5,2,2,'L');rect(m,23,5,2,2,'L');rect(m,29,6,5,5,'L');m.t[8][31]='_';m.objs.push({type:'seal',id:'seal4',x:31,y:8});
  m.t[15][33]='#';m.t[17][33]='#';rect(m,34,15,3,3,'_');m.objs.push({type:'pdoor',id:'closet',x:33,y:16,w:1});m.t[17][31]='o';m.objs.push({type:'chest',id:'frostchest',x:36,y:16,item:'frost3'});
  m.objs.push({type:'shelf',x:36,y:4,item:'seal',id:'seal3'});m.objs.push({type:'pedestal',x:31,y:5});m.t[29][24]='s';m.objs.push({type:'sign',x:30,y:17,text:"A golden plate with no block in sight. Something heavy must stand here. Someone, perhaps."});
  m.objs.push({type:'warp',x:19,y:31,w:2,h:1,to:'overworld',tx:23,ty:10,dir:0});
  m.objs.push({type:'bossdoor',x:18,y:13,w:4});
  m.objs.push({type:'pdoor',id:'east',x:34,y:21,w:2});m.objs.push({type:'pdoor',id:'west',x:6,y:13,w:2});
  m.objs.push({type:'block',x:30,y:25});
  m.objs.push({type:'torch',id:'brazier',x:9,y:16,big:true});
  for(const[x,y,ph]of[[4,23,0],[6,25,45],[8,27,90],[10,24,20],[5,26,70],[8,23,110],[11,27,0],[12,24,60],[3,27,35]])m.objs.push({type:'vent',x,y,phase:ph});
  m.objs.push({type:'buddy',id:'squish',x:2,y:25,cage:'fire',name:'Squish'});
  m.objs.push({type:'buddy',id:'dot',x:35,y:19,cage:'fire',name:'Dot'});
  m.objs.push({type:'buddy',id:'bibi',x:6,y:7,cage:'fire',name:'Bibi'});
  m.objs.push({type:'buddy',id:'king',x:19,y:4,cage:'boss',name:'King Mallow',w:2});
  m.objs.push({type:'chest',id:'bigjar',x:36,y:11,item:'bigjar'});
  m.objs.push({type:'torch',x:16,y:23,shoot:1});m.objs.push({type:'torch',x:23,y:23,shoot:1});
  m.objs.push({type:'torch',x:8,y:14,shoot:2});m.objs.push({type:'torch',x:31,y:14,shoot:2});
  m.objs.push({type:'torch',x:30,y:6,shoot:1});m.objs.push({type:'torch',x:35,y:10,shoot:2});
  m.objs.push({type:'jar',x:3,y:28});m.objs.push({type:'jar',x:36,y:28});m.objs.push({type:'jar',x:33,y:5});m.objs.push({type:'jar',x:19,y:19});m.objs.push({type:'jar',x:5,y:22});
  m.objs.push({type:'npc',id:'fluffk',name:'Fluff',x:16,y:25,style:0,cond:'fluff',req:'bossDead',lines:["It's actually kind of cozy in here now. Don't tell the Pyre Lord I said that."]});
  m.objs.push({type:'npc',id:'squishk',name:'Squish',x:9,y:15,style:0,cond:'squish',req:'bossDead',lines:["We're turning the gallery into a bakery. The lava crust makes a great oven floor."]});
  m.objs.push({type:'npc',id:'dotk',name:'Dot',x:32,y:9,style:0,cond:'dot',req:'bossDead',lines:["I counted the trophies. Twice. One of them is yours now."]});
  m.objs.push({type:'npc',id:'bibik',name:'Bibi',x:22,y:4,style:0,cond:'bibi',req:'bossDead',lines:["The throne is cold. I sat on it. Nobody stopped me."]});
  m.objs.push({type:'sign',x:17,y:28,text:"Welcome to EMBER KEEP, soft one. Three cages, three flames. Free them all and the throne room opens."});
  m.objs.push({type:'sign',x:13,y:28,text:"WEST WING: the floor vents breathe fire in rhythm. Watch, wait, then run."});
  m.objs.push({type:'sign',x:27,y:28,text:"EAST WING: push the iron block onto the golden plate to open the alcove."});
  m.objs.push({type:'sign',x:12,y:17,text:"A brazier burns before the west door. Put it out and the door will open."});
  m.objs.push({type:'sign',x:34,y:12,text:"TROPHY ROOM. Treasures of the Pyre Lord. Do not touch. (Please touch.)"});
  m.objs.push({type:'trigger',id:'taunt',x:14,y:11,w:12,h:2});
  [[6,24],[11,26],[30,24],[36,26],[12,15],[24,15],[4,6],[9,9],[35,5],[28,11],[20,19]].forEach(p=>m.enemies.push({kind:'knight',x:p[0],y:p[1]}));
  [[16,26],[24,26]].forEach(p=>m.enemies.push({kind:'ember',x:p[0],y:p[1]}));m.enemies.push({kind:'blue',x:20,y:16});m.enemies.push({kind:'candle',x:20,y:15});
  [[8,16],[36,24]].forEach(p=>m.enemies.push({kind:'slime',x:p[0],y:p[1]}));
  m.enemies.push({kind:'boss',x:19,y:8});
  m.hard=[{kind:'knight',x:16,y:24},{kind:'slime',x:28,y:26},{kind:'knight',x:34,y:5},{kind:'ember',x:9,y:5}];
  m.rooms=[[14,22,25,31],[2,22,13,28],[26,19,37,28],[18,18,21,21],[6,14,33,17],[2,4,11,13],[28,4,37,13],[14,2,25,13],[34,15,36,17]];
  m.spawn={x:19,y:29};MAPS.castle=m;}

