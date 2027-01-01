// ---- Meringue Loft 32x20: the cloud above the Sky Bakery, planks between three clouds, and the Gull Regent's nest ----
{const m=newMap(32,20,'A');m.name='Meringue Loft';m.music='sky';m.heat=0.4;m.wall='O';
  rect(m,1,9,6,6,'C');rect(m,7,11,5,1,'E');rect(m,12,8,7,8,'C');rect(m,19,11,3,1,'E');rect(m,22,2,9,15,'C');
  m.wind=[{x:7,y:10,w:5,h:3,dx:0,dy:1,gusty:true,ph:1},{x:19,y:10,w:3,h:3,dx:0,dy:-1,gusty:true,ph:3}];
  m.objs.push({type:'warp',x:1,y:12,to:'sky',tx:36,ty:12,dir:2,w:1,h:1});
  m.objs.push({type:'sign',x:3,y:10,text:"MERINGUE LOFT. Nobody bakes up here. Something nests here, and it has eaten the crumbs that came looking."});
  m.objs.push({type:'sign',x:13,y:14,text:"Feathers on every plank. Big ones. The nest is on the far cloud."});
  m.objs.push({type:'trigger',id:'regent',x:23,y:3,w:1,h:13});
  m.objs.push({type:'chest',id:'nest',x:29,y:3,item:'capregent',needs:'regentDead'});
  for(const[x,y]of[[13,9],[18,15],[22,16],[30,16],[26,2]])m.objs.push({type:'coin',x,y});m.objs.push({type:'jar',x:17,y:14});m.objs.push({type:'jar',x:5,y:14});
  [[14,13],[17,9]].forEach(p=>m.enemies.push({kind:'crumb',x:p[0],y:p[1]}));m.enemies.push({kind:'gull',x:15,y:5});m.enemies.push({kind:'gull',x:9,y:14});
  m.enemies.push({kind:'regent',x:27,y:6});
  m.hard=[{kind:'gull',x:4,y:6}];m.ngplus=[{kind:'crumb',x:28,y:14}];
  m.spawn={x:2,y:12};MAPS.loft=m;}
