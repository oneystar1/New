// ---- Licorice Rail Yard 40x30: a loop of rail west of the Sugar Mines, three spurs that end in buffers, three switches, and the Licorice Express that stops for nothing ----
{const m=newMap(40,30,'r');m.name='Licorice Rail Yard';m.music='cave';m.heat=0.9;m.wall='r';
  rect(m,2,2,36,26,'x');m.t[20][38]='x';
  m.objs.push({type:'warp',x:38,y:20,to:'mines',tx:3,ty:24,dir:3,w:1,h:1});
  rect(m,10,10,3,2,'r');rect(m,26,18,3,2,'r');rect(m,16,9,5,2,'L');rect(m,23,13,2,4,'L');rect(m,9,16,2,3,'L');                        // pillars and lava seams on the island
  rail(m,[[6,6],[32,6],[32,22],[6,22],[6,6]]);                                                                                           // the loop, clockwise
  rail(m,[[14,6],[14,3]]);rail(m,[[32,14],[36,14]]);rail(m,[[20,22],[20,26]]);                                                           // three spurs
  m.objs.push({type:'buffer',x:14,y:2,lever:'ya'});m.objs.push({type:'buffer',x:37,y:14,lever:'yb'});m.objs.push({type:'buffer',x:20,y:27,lever:'yc'});
  m.objs.push({type:'lever',id:'ya',x:12,y:4,at:[14,6],off:[1,0],on:[0,-1],onText:"The switch slams over. The north fork now points up the spur, straight at the buffer.",offText:"The switch eases back. The north fork follows the loop again.",jamText:"The switch is jammed solid. The buffer behind it is kindling now."});
  m.objs.push({type:'lever',id:'yb',x:34,y:16,at:[32,14],off:[0,1],on:[1,0],onText:"The switch slams over. The east fork now points out the spur, straight at the buffer.",offText:"The switch eases back. The east fork follows the loop again.",jamText:"The switch is jammed solid. The buffer behind it is kindling now."});
  m.objs.push({type:'lever',id:'yc',x:18,y:24,at:[20,22],off:[-1,0],on:[0,1],onText:"The switch slams over. The south fork now points down the spur, straight at the buffer.",offText:"The switch eases back. The south fork follows the loop again.",jamText:"The switch is jammed solid. The buffer behind it is kindling now."});
  m.objs.push({type:'trigger',id:'train',x:30,y:17,w:4,h:7});
  m.objs.push({type:'sign',x:36,y:21,text:"LICORICE RAIL YARD. One loop, three spurs, three switches. The express runs the loop clockwise and stops for nothing but a buffer."});
  m.objs.push({type:'sign',x:11,y:4,text:"NORTH SPUR. Throw the switch and the fork sends the next train up the spur. The buffer at the end has opinions."});
  m.objs.push({type:'sign',x:35,y:17,text:"EAST SPUR. Same idea. Stand clear of the rails when you hear it coming."});
  m.objs.push({type:'sign',x:17,y:24,text:"SOUTH SPUR. Last one. After a crash a switch jams for good, so spend them wisely."});
  m.objs.push({type:'npc',id:'stoker',name:'Stoker Stan',style:0.6,x:35,y:24,lines:["The LICORICE EXPRESS has run this loop since the mines closed. Nobody is driving it. Nobody has been driving it for years.","Steel does nothing to it. But the yard still has three spurs, and every spur ends in a buffer. Throw a switch while it is coming and let the buffer do the talking.","Mind the crossings. It does not slow down for marshmallows."],after:["Three buffers, one express. I did the sums; you did the running."]});
  m.objs.push({type:'chest',id:'yardchest',x:19,y:14,item:'capconductor',needs:'trainDead'});
  m.objs.push({type:'campfire',x:4,y:25});m.objs.push({type:'jar',x:4,y:4});m.objs.push({type:'jar',x:35,y:4});m.objs.push({type:'coin',x:19,y:12});m.objs.push({type:'coin',x:8,y:14});m.objs.push({type:'coin',x:30,y:11});m.objs.push({type:'coin',x:25,y:25});m.objs.push({type:'jar',x:28,y:16});
  m.enemies.push({kind:'train',x:6,y:6});
  [[10,20],[26,9]].forEach(p=>m.enemies.push({kind:'ember',x:p[0],y:p[1]}));[[18,18],[28,21]].forEach(p=>m.enemies.push({kind:'bat',x:p[0],y:p[1]}));m.enemies.push({kind:'slime',x:8,y:12});
  m.hard=[{kind:'ember',x:22,y:19}];m.ngplus=[{kind:'bat',x:12,y:14},{kind:'ember',x:30,y:25}];
  m.spawn={x:37,y:20};MAPS.yard=m;}
