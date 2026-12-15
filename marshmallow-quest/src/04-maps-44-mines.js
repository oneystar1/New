// ---- Sugar Mines 40x30: rock candy tunnels under the Peaks, lava seams, and mine carts that ride the rails ----
{const m=newMap(40,30,'r');m.name='Sugar Mines';m.music='cave';m.heat=0.9;m.wall='r';
  rect(m,3,22,8,6,'x');m.objs.push({type:'warp',x:6,y:27,to:'peaks',tx:8,ty:33,dir:0,w:1,h:1});                 // entry hall
  m.objs.push({type:'sign',x:4,y:23,text:"SUGAR MINES. Rock candy was dug here until the lava seams opened. The carts still run. Face a cart and press A to ride; it rolls away from you."});
  rect(m,11,16,4,12,'L');rect(m,15,18,10,10,'x');                                                                  // lava river, east platform
  rail(m,[[9,24],[16,24]]);m.objs.push({type:'cart',x:9,y:24});
  m.objs.push({type:'campfire',x:22,y:26});m.objs.push({type:'coin',x:16,y:19});m.objs.push({type:'jar',x:23,y:19});
  rect(m,19,10,3,8,'x');rect(m,16,6,12,4,'x');                                                                      // corridor up, junction room
  rect(m,28,4,6,8,'L');rect(m,34,4,4,6,'x');rect(m,28,13,8,6,'x');                                                  // lava field, north platform, treasure platform
  rail(m,[[18,8],[36,8]]);rail(m,[[30,8],[30,16]]);m.objs.push({type:'cart',x:18,y:8});
  m.objs.push({type:'lever',id:'fork',x:36,y:6,at:[30,8],off:[1,0],on:[0,1],onText:"The lever clanks over. Out on the lava, the fork swings SOUTH.",offText:"The lever clanks back. The fork points EAST again."});
  m.objs.push({type:'sign',x:17,y:7,text:"FORK AHEAD. The rails split over the lava. A lever somewhere sets which way a cart goes."});
  m.objs.push({type:'sign',x:35,y:9,text:"NORTH LANDING. The lever here throws the fork. The old foreman kept his lunch on the far side."});
  m.objs.push({type:'campfire',x:35,y:5});m.objs.push({type:'coin',x:37,y:9});
  m.objs.push({type:'chest',id:'helmet',x:33,y:15,item:'helmet'});m.objs.push({type:'jar',x:29,y:17});m.objs.push({type:'coin',x:34,y:17});m.objs.push({type:'coin',x:29,y:14});
  m.objs.push({type:'sign',x:31,y:17,text:"END OF THE LINE. 'Foreman's locker. Helmet inside. Hands off.'"});
  [[6,24],[16,22]].forEach(p=>m.enemies.push({kind:'slime',x:p[0],y:p[1]}));[[20,12],[24,7]].forEach(p=>m.enemies.push({kind:'bat',x:p[0],y:p[1]}));
  [[21,20],[18,26]].forEach(p=>m.enemies.push({kind:'ember',x:p[0],y:p[1]}));m.enemies.push({kind:'snail',x:36,y:4});
  m.hard=[{kind:'ember',x:22,y:8}];m.ngplus=[{kind:'bat',x:8,y:26},{kind:'ember',x:26,y:7},{kind:'slime',x:32,y:14}];
  m.spawn={x:6,y:26};MAPS.mines=m;}
