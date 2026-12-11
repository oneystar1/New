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
  m.ngplus=[{kind:'icebat',x:8,y:9},{kind:'snowslime',x:22,y:9}];
  m.spawn={x:15,y:18};MAPS.glacier=m;}
