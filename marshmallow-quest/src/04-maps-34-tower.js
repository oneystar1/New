// ---- Toffee Tower 16x63: five floors stacked on the Frosted Peaks, joined by shafts of toffee drips you climb; sticky toffee floor, drips that spit, and Sir Chewy at the top ----
{const m=newMap(16,63,'#');m.name='Toffee Tower';m.music='grotto';m.heat=0.9;m.wall='#';
  for(let k=0;k<5;k++){const r0=51-12*k;rect(m,2,r0,12,9,'_');}                                   // floor k fills rows r0..r0+8, bottom floor first
  for(let k=0;k<4;k++){const g=48-12*k;const sx=k%2===0?3:11;rect(m,sx,g,2,3,'h');}              // the shafts: three rows of drips between floors, left then right
  m.t[60][7]='p';m.t[61][7]='p';
  m.objs.push({type:'warp',x:7,y:61,to:'peaks',tx:38,ty:23,dir:0,w:1,h:1});
  m.rooms=[];for(let k=0;k<5;k++)m.rooms.push([1,48-12*k,14,59-12*k]);                           // one camera room per floor, its shaft included
  [[6,53,4,2],[10,57,3,2],[3,40,3,3],[8,44,5,1],[11,30,2,4],[4,34,4,1],[7,20,3,3],[3,22,2,1],[11,21,2,2],[5,6,6,1],[3,9,2,2],[11,9,2,2]].forEach(r=>rect(m,r[0],r[1],r[2],r[3],'T')); // sticky toffee pools
  // floor 0: the lobby
  m.objs.push({type:'sign',x:9,y:58,text:"TOFFEE TOWER. The drips climb the walls; so can you. Walk onto the drips in the shaft and keep pushing up. Toffee floor is sticky: slow, and it holds you still when something hits you."});
  m.objs.push({type:'coin',x:3,y:52});m.objs.push({type:'coin',x:12,y:52});
  // floor 1
  m.objs.push({type:'jar',x:12,y:46});m.objs.push({type:'coin',x:7,y:42});
  // floor 2: a rest stop and a chest ringed in toffee
  m.objs.push({type:'campfire',x:4,y:28});m.objs.push({type:'chest',id:'towerjars',x:12,y:28,item:'frost3'});rect(m,11,29,2,1,'T');rect(m,11,28,1,1,'T');
  m.objs.push({type:'sign',x:7,y:34,text:"Halfway. The drips above let go when you pass under them. Keep moving."});
  // floor 3: the drip gallery
  m.objs.push({type:'jar',x:3,y:16});m.objs.push({type:'jar',x:12,y:16});m.objs.push({type:'coin',x:7,y:21});
  // floor 4: Sir Chewy's hall
  m.objs.push({type:'trigger',id:'chewy',x:2,y:3,w:12,h:9});m.objs.push({type:'chest',id:'plumechest',x:7,y:4,item:'plume',needs:'chewyDead'});
  m.objs.push({type:'sign',x:3,y:4,text:"The view from the top: everything, and a little toffee."});
  [[4,56],[11,54]].forEach(p=>m.enemies.push({kind:'slime',x:p[0],y:p[1]}));m.enemies.push({kind:'drip',x:7,y:52});
  [[5,44],[10,41]].forEach(p=>m.enemies.push({kind:'knight',x:p[0],y:p[1]}));[[3,40],[12,40]].forEach(p=>m.enemies.push({kind:'drip',x:p[0],y:p[1]}));
  [[6,32],[10,30]].forEach(p=>m.enemies.push({kind:'bat',x:p[0],y:p[1]}));m.enemies.push({kind:'candle',x:8,y:31});
  m.enemies.push({kind:'knight',x:7,y:18});[[4,16],[7,16],[11,16]].forEach(p=>m.enemies.push({kind:'drip',x:p[0],y:p[1]}));
  m.enemies.push({kind:'chewy',x:7,y:7});
  m.hard=[{kind:'knight',x:11,y:57},{kind:'knight',x:4,y:20},{kind:'bat',x:4,y:30}];
  m.ngplus=[{kind:'candle',x:12,y:44},{kind:'knight',x:3,y:32},{kind:'drip',x:7,y:40},{kind:'bat',x:11,y:18}];
  m.spawn={x:7,y:59};MAPS.tower=m;}
