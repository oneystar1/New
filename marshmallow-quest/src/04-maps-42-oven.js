// ---- The Great Oven 20x14: a brick arena with glowing coils down both walls ----
{const m=newMap(20,14,'_');m.name='The Great Oven';m.music='sky';m.heat=1.0;m.wall='O';
  rect(m,0,0,20,14,'O');rect(m,1,1,18,12,'_');rect(m,1,1,1,12,'L');rect(m,18,1,1,12,'L');m.t[13][9]='_';m.t[13][10]='_';
  m.objs.push({type:'warp',x:9,y:13,w:2,h:1,to:'sky',tx:22,ty:4,dir:0});
  m.objs.push({type:'trigger',id:'ovenlord',x:2,y:9,w:16,h:1});
  m.objs.push({type:'chest',id:'mitt',x:9,y:1,item:'mitt',needs:'ovenDead'});
  m.enemies.push({kind:'ovenlord',x:9,y:4});
  m.spawn={x:9,y:12};MAPS.oven=m;}
