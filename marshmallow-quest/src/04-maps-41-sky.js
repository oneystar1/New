// ---- Sky Bakery 40x30: cloud platforms over open air, crust planks, gusting wind, the Oven Lord's door ----
{const m=newMap(40,30,'A');m.name='Sky Bakery';m.music='sky';m.heat=0.5;m.wall='O';
  rect(m,2,24,10,5,'C');rect(m,12,26,6,1,'E');rect(m,18,23,8,6,'C');rect(m,21,16,1,7,'E');rect(m,16,10,12,6,'C');rect(m,6,12,10,1,'E');rect(m,2,8,4,8,'C');
  rect(m,14,0,16,4,'O');rect(m,18,4,9,2,'C');rect(m,22,6,1,4,'E');rect(m,26,25,4,1,'E');rect(m,30,22,8,6,'C');rect(m,33,16,1,6,'E');rect(m,30,10,8,6,'C');
  m.wind=[{x:12,y:25,w:6,h:3,dx:0,dy:1,gusty:true,ph:0},{x:20,y:16,w:3,h:7,dx:1,dy:0,gusty:true,ph:2},{x:6,y:11,w:10,h:3,dx:0,dy:-1,gusty:true,ph:4},{x:21,y:6,w:3,h:4,dx:-1,dy:0,gusty:true,ph:1},{x:26,y:24,w:4,h:3,dx:0,dy:-1,gusty:true,ph:3},{x:32,y:16,w:3,h:6,dx:1,dy:0,gusty:true,ph:5}];
  m.objs.push({type:'warp',x:6,y:28,to:'peaks',tx:22,ty:3,dir:0,w:1,h:1});
  m.objs.push({type:'sign',x:9,y:25,text:"SKY BAKERY. The wind here has opinions: wait for the lull, then cross. Clouds hold a marshmallow. Open sky does not."});
  m.objs.push({type:'sign',x:19,y:24,text:"Burnt crumbs roll the clouds and never fall off. Hit them, or let them pass."});
  m.objs.push({type:'ovendoor',x:22,y:3});m.objs.push({type:'sign',x:25,y:5,text:"THE GREAT OVEN. Scratched into the brick: 'PREHEATING. DO NOT OPEN.'"});
  m.objs.push({type:'chest',id:'topcloud',x:3,y:9,item:'topcloud'});m.objs.push({type:'chest',id:'skyfrost',x:35,y:11,item:'frost3'});
  for(const[x,y]of[[4,27],[24,24],[26,11],[17,14],[31,26],[36,23],[31,13]])m.objs.push({type:'coin',x,y});m.objs.push({type:'jar',x:34,y:14});m.objs.push({type:'jar',x:4,y:14});
  [[20,25],[23,27],[32,24],[35,23]].forEach(p=>m.enemies.push({kind:'crumb',x:p[0],y:p[1]}));
  [[20,12],[25,13],[33,12],[8,12]].forEach(p=>m.enemies.push({kind:'gull',x:p[0],y:p[1]}));
  m.hard=[{kind:'gull',x:4,y:10},{kind:'crumb',x:24,y:12}];
  m.ngplus=[{kind:'gull',x:20,y:26},{kind:'crumb',x:33,y:13}];
  m.objs.push({type:'warp',x:37,y:12,to:'loft',tx:2,ty:12,dir:3,w:1,h:1});m.objs.push({type:'sign',x:36,y:14,text:"A crust stair climbs off the east edge of this cloud. Gull feathers all the way up: the MERINGUE LOFT."});
  m.spawn={x:6,y:26};MAPS.sky=m;}
