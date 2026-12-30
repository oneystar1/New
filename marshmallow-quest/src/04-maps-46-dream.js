// ---- The Dream Oven 20x60: three rooms Puff dreams after a long day; the cave, the glacier and the keep, remembered wrong, and the Pyre Lord as the dream has him ----
{const m=newMap(20,60,'r');m.name='The Dream Oven';m.music='grotto';m.heat=0.4;m.wall='r';m.dream=true;
  rect(m,1,41,18,18,'x');m.t[59][10]='x';m.objs.push({type:'warp',x:10,y:59,to:'home',tx:8,ty:2,dir:0,w:1,h:1});                   // room 1: the cave, upside down
  rect(m,3,44,4,3,'L');rect(m,13,50,4,3,'L');rect(m,8,47,4,1,'L');
  m.objs.push({type:'sign',x:9,y:56,text:"The cave, but the lava is on the ceiling and the signs are legible. You are dreaming. The door home is behind you."});
  m.objs.push({type:'jar',x:2,y:42});m.objs.push({type:'jar',x:17,y:57});m.objs.push({type:'coin',x:10,y:44});
  m.t[40][10]='x';m.t[39][10]='x';                                                                                                   // gap to room 2
  rect(m,1,21,18,18,'i');rect(m,1,21,18,1,'x');rect(m,1,38,18,1,'x');rect(m,8,27,4,6,'x');rect(m,4,24,2,2,'L');rect(m,14,34,2,2,'L');   // room 2: the glacier, slippery everywhere but the spine
  m.objs.push({type:'sign',x:9,y:38,text:"The glacier, warm to the touch. The ice still slides. Keep to the spine."});
  m.objs.push({type:'coin',x:3,y:36});m.objs.push({type:'coin',x:16,y:23});m.objs.push({type:'jar',x:10,y:30});
  m.t[20][10]='x';                                                                                                                   // gap to room 3 (its wall side is opened below)
  rect(m,0,0,20,20,'O');rect(m,1,1,18,18,'_');rect(m,2,2,3,3,'L');rect(m,15,2,3,3,'L');rect(m,2,15,3,3,'L');rect(m,15,15,3,3,'L');    // room 3: the keep as an oven
  m.objs.push({type:'trigger',id:'dream',x:3,y:12,w:14,h:1});
  m.objs.push({type:'sign',x:10,y:18,text:"The throne room, bricked over. Something is humming the Pyre Lord's tune, badly."});
  m.objs.push({type:'campfire',x:2,y:18});m.t[19][10]='_';
  m.enemies.push({kind:'boss',x:10,y:5});
  [[5,49],[14,46]].forEach(p=>m.enemies.push({kind:'ember',x:p[0],y:p[1]}));m.enemies.push({kind:'bat',x:10,y:53});m.enemies.push({kind:'slime',x:16,y:43});
  [[4,33],[15,25]].forEach(p=>m.enemies.push({kind:'snowslime',x:p[0],y:p[1]}));m.enemies.push({kind:'icebat',x:12,y:29});
  m.hard=[{kind:'ember',x:10,y:55},{kind:'icebat',x:6,y:26}];m.ngplus=[{kind:'bat',x:3,y:55},{kind:'snowslime',x:10,y:36}];
  m.rooms=[[0,0,19,19],[0,20,19,39],[0,40,19,59]];
  m.spawn={x:10,y:57};MAPS.dream=m;}
