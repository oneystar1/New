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
  // Lighthouse Island: a second causeway at low tide, south of the seal islet
  const way=[[24,25],[25,25],[26,25],[27,26],[28,26],[29,26],[30,25],[31,25],[32,25],[33,26],[34,26]];for(const[x,y]of way){m.t[y][x]='s';m.objs.push({type:'tide',x,y});}
  rect(m,35,23,7,5,'d');m.objs.push({type:'lighthouse',x:37,y:24});m.objs.push({type:'warp',x:37,y:26,to:'lighthouse',tx:11,ty:42,dir:1,w:1,h:1});
  m.objs.push({type:'sign',x:40,y:26,text:"SUGAR LIGHTHOUSE. Dark since the night the Kraken woke. The keeper is inside, still trying."});m.objs.push({type:'coin',x:36,y:27});m.objs.push({type:'chest',id:'nightpearl',x:40,y:24,item:'pearl',night:true}); // surfaces only on lit nights
  m.t[23][24]='s';m.objs.push({type:'tide',x:24,y:23});m.t[23][25]='d';m.objs.push({type:'seal',id:'seal6',x:25,y:23});   // a seal on an islet, reachable only at low tide
  m.objs.push({type:'sign',x:2,y:13,text:"CARAMEL COAST. The pools drain at LOW TIDE (morning and dusk) and flood at HIGH TIDE (midday and night)."});
  m.objs.push({type:'sign',x:21,y:13,text:"Low tide: wade across. High tide: wait, or swim home soggy."});
  for(const[x,y]of[[8,6],[12,20],[18,26],[4,22],[20,6]])m.objs.push({type:'campfire',x,y});m.objs.push({type:'jar',x:9,y:13});m.objs.push({type:'jar',x:40,y:19});
  for(const[x,y]of[[6,7],[16,22],[10,27],[19,3],[2,26],[37,15]])m.objs.push({type:'coin',x,y});
  [[8,12],[16,16],[12,8],[18,24],[6,26]].forEach(p=>m.enemies.push({kind:'crab',x:p[0],y:p[1]}));
  [[23,12],[28,20],[25,26]].forEach(p=>m.enemies.push({kind:'jelly',x:p[0],y:p[1]}));
  m.enemies.push({kind:'ember',x:14,y:12});m.hard=[{kind:'crab',x:20,y:18},{kind:'jelly',x:30,y:8}];
  for(let k=0;k<24;k++){const i=1+(rnd()*22|0),j=2+(rnd()*27|0);if(m.t[j][i]==='d')m.objs.push({type:'shell',x:i,y:j});}
  m.ngplus=[{kind:'crab',x:10,y:10},{kind:'jelly',x:24,y:14},{kind:'ember',x:37,y:19}];
  m.t[29][5]='d';m.t[28][5]='d';m.objs.push({type:'warp',x:5,y:29,to:'swamp',tx:8,ty:1,dir:0,w:1,h:1});m.objs.push({type:'sign',x:3,y:27,text:"SOUTH: FUDGE SWAMP. 'Mind the mud.' Someone has underlined 'mind' twice."}); // the way south into the swamp
  m.spawn={x:2,y:14};MAPS.coast=m;}
