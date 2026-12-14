// ---- Sugar Lighthouse 24x46: three floors stacked. A crate puzzle in the hall, a windy gallery over open air, the lamp room ----
{const m=newMap(24,46,'#');m.name='Sugar Lighthouse';m.music='keep';m.heat=0.9;m.wall='#';
  // ground floor: the keeper's hall, a crate and a plate that opens the stair door
  rect(m,5,32,14,12,'_');rect(m,11,26,1,6,'_');m.t[34][15]='o';
  m.objs.push({type:'warp',x:11,y:43,to:'coast',tx:37,ty:27,dir:0,w:1,h:1});
  m.objs.push({type:'block',x:9,y:38});m.objs.push({type:'pdoor',id:'lighthouse',x:11,y:31,w:1});
  m.objs.push({type:'npc',id:'keeper',name:'Keeper Shelby',x:7,y:34,style:0,unless:'beaconLit',lines:["Oh! A visitor. I'm Shelby, keeper of this lighthouse. Or I was, until the night the Kraken woke and the lamp went out.","I'm old and round, Puff. Three floors of stairs take me a season. Could YOU light the lamp? Shove that crate onto the floor plate and the stair door opens.","Mind the gallery on the way up. The sea wind gusts through the arches, and it is a long way down."],after:["Crate on the plate, stairs up, mind the gusts. The lamp is at the very top."]});
  m.objs.push({type:'npc',id:'keeper2',name:'Keeper Shelby',x:7,y:34,style:0,req:'beaconLit',lines:["The lamp! I can see it from down here. Oh, Puff. Ships will find the bay again, and the jellies hate the light.","Keep the glaze. It was my grandmother's. She'd want it worn by someone brave."],after:["Thank you, Puff. The bay is bright again."]});
  m.objs.push({type:'sign',x:14,y:42,text:"SUGAR LIGHTHOUSE. Keeper on duty: S. Shelby. Lamp: OUT. Visitors: mind the wind."});
  m.objs.push({type:'torch',x:6,y:32});m.objs.push({type:'torch',x:17,y:32});m.objs.push({type:'jar',x:17,y:42});m.objs.push({type:'coin',x:6,y:42});
  [[14,40],[7,41]].forEach(p=>m.enemies.push({kind:'crab',x:p[0],y:p[1]}));
  // gallery: strips of floor north and south, open air between, three planks with gusts across them
  rect(m,4,14,16,12,'_');rect(m,8,17,8,6,'A');rect(m,4,17,4,6,'#');rect(m,16,17,4,6,'#');
  rect(m,9,20,1,3,'E');rect(m,9,20,6,1,'E');rect(m,14,17,1,4,'E');
  m.wind=[{x:9,y:20,w:1,h:3,dx:-1,dy:0,gusty:true,ph:0},{x:10,y:20,w:5,h:1,dx:0,dy:1,gusty:true,ph:2.2},{x:14,y:17,w:1,h:3,dx:1,dy:0,gusty:true,ph:4.4}];
  m.objs.push({type:'sign',x:5,y:24,text:"THE GALLERY. The planks were the keeper's shortcut. The wind comes in gusts: wait for the lull, then cross."});
  m.objs.push({type:'torch',x:5,y:14});m.objs.push({type:'torch',x:18,y:14});m.objs.push({type:'coin',x:18,y:24});m.objs.push({type:'coin',x:5,y:15});
  [[6,16],[17,24]].forEach(p=>m.enemies.push({kind:'jelly',x:p[0],y:p[1]}));m.enemies.push({kind:'ember',x:12,y:15});
  // lamp room
  rect(m,7,2,10,6,'_');rect(m,11,8,1,6,'_');m.objs.push({type:'beacon',x:11,y:3});
  m.objs.push({type:'torch',x:8,y:2});m.objs.push({type:'torch',x:15,y:2});m.objs.push({type:'chest',id:'lhfrost',x:16,y:7,item:'frost3'});
  m.objs.push({type:'sign',x:8,y:7,text:"THE LAMP ROOM. Brass plate: 'Turn the key and the bay is yours.'"});
  m.hard=[{kind:'crab',x:16,y:36}];m.ngplus=[{kind:'crab',x:8,y:40},{kind:'jelly',x:12,y:24},{kind:'ember',x:9,y:4}];
  m.rooms=[[5,26,18,43],[4,14,19,25],[7,2,16,13]];
  m.spawn={x:11,y:42};MAPS.lighthouse=m;}
