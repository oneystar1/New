// ---- Overworld 48x56: Donut Village south, Toasty Woods middle, Cinder Cave east, Ember Keep north ----
{const m=newMap(48,56,'.');m.name='Sugarfield';m.music='field';m.heat=0.85;const rnd=seeded(42);
  rect(m,0,0,48,56,'t');rect(m,2,2,44,52,'.');
  rect(m,4,50,40,2,'p');rect(m,23,8,2,46,'p');
  scatter(m,2,40,44,13,'f',40,rnd);
  house(m,4,45,0,'house0');house(m,15,45,1,'house1');house(m,26,45,2,'house2');house(m,37,45,3,'home');house(m,9,45,4,'market');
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
  rect(m,30,29,1,2,'p');setTile(m,30,31,'q');rect(m,30,32,1,3,'.');m.objs.push({type:'sign',x:31,y:29,text:"The path stops at the trees. They look thin here, though. Something soft could squeeze through."});rect(m,26,20,1,1,'p');rect(m,34,22,2,6,'p');
  rect(m,44,37,4,1,'p');m.objs.push({type:'warp',x:47,y:37,to:'forest',tx:1,ty:16,dir:3,w:1,h:1});m.objs.push({type:'sign',x:43,y:38,text:"SOUTHEAST: the CANDY CANE FOREST. Striped poles, rolling beetles, and vines that grab."});
  m.objs.push({type:'jar',x:11,y:26});m.objs.push({type:'jar',x:30,y:34});m.objs.push({type:'jar',x:20,y:12});
  // cuttable bushes: clearings with hidden jars, and the lost sprinkle by the pond
  rect(m,16,36,4,3,'.');rect(m,4,16,4,3,'.');rect(m,27,24,3,3,'.');rect(m,36,32,3,3,'.');
  bushes(m,[[16,36],[17,36],[18,36],[19,36],[16,37],[17,37],[18,37],[19,37],[16,38],[18,38]],{'18,37':'sprinkle','16,38':'jar'});
  bushes(m,[[4,16],[5,16],[6,16],[7,16],[4,17],[6,17],[7,18]],{'6,17':'jar','4,16':'specs'});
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
  m.hard=[{kind:'ember',x:14,y:30},{kind:'bat',x:26,y:30},{kind:'slime',x:41,y:17},{kind:'ember',x:18,y:8}];
  m.ngplus=[{kind:'ember',x:10,y:49},{kind:'ember',x:36,y:49},{kind:'bat',x:24,y:44},{kind:'slime',x:20,y:53}];m.ngPatches=[[8,52],[21,42],[40,52],[30,49]];
  for(let k=0;k<80;k++){const i=2+(rnd()*44|0),j=2+(rnd()*52|0);if(m.t[j][i]==='.'&&!(j>=43&&j<=49))m.objs.push({type:rnd()<0.7?'tuft':'shroom',x:i,y:j});}
  m.objs.push({type:'wstone',x:27,y:49}); // the village weather stone
  m.spawn={x:24,y:52};MAPS.overworld=m;}
