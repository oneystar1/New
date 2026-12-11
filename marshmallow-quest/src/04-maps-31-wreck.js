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
  m.ngplus=[{kind:'jelly',x:8,y:10},{kind:'crab',x:20,y:14}];
  m.spawn={x:15,y:18};MAPS.wreck=m;}
