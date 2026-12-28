// ---- Ember Keep 40x32 ----
{const m=newMap(40,32,'#');m.name='Ember Keep';m.music='keep';m.heat=1.25;
  rect(m,14,22,12,9,'_');rect(m,19,22,2,9,'c');rect(m,19,31,2,1,'_');     // entry hall and exit
  rect(m,2,22,12,7,'_');                                                   // west wing: flame vents
  rect(m,26,22,12,7,'_');rect(m,33,19,4,2,'_');rect(m,34,21,2,1,'_');      // east wing: block puzzle, alcove above
  m.t[26][34]='o';
  rect(m,18,18,4,4,'_');rect(m,19,18,2,4,'c');                             // corridor up
  rect(m,6,14,28,4,'_');                                                   // gallery
  rect(m,2,4,10,9,'_');rect(m,2,13,10,1,'#');rect(m,6,13,2,1,'_');         // upper west room, brazier door
  rect(m,28,4,10,9,'_');rect(m,28,13,10,1,'#');rect(m,31,13,2,1,'_');      // upper east room (trophy room)
  rect(m,14,2,12,11,'_');rect(m,19,2,2,11,'c');rect(m,14,13,12,1,'#');rect(m,18,13,4,1,'g'); // throne room and boss door
  rect(m,10,15,3,2,'L');rect(m,27,15,3,2,'L');rect(m,15,5,2,2,'L');rect(m,23,5,2,2,'L');rect(m,29,6,5,5,'L');m.t[8][31]='_';m.objs.push({type:'seal',id:'seal4',x:31,y:8});
  m.t[15][33]='#';m.t[17][33]='#';rect(m,34,15,3,3,'_');m.objs.push({type:'pdoor',id:'closet',x:33,y:16,w:1});m.t[17][31]='o';m.objs.push({type:'chest',id:'frostchest',x:36,y:16,item:'frost3'});
  m.objs.push({type:'shelf',x:36,y:4,item:'seal',id:'seal3'});m.objs.push({type:'pedestal',x:31,y:5});for(let i=0;i<9;i++)m.objs.push({type:'plaque',i,x:37,y:4+i});m.objs.push({type:'sign',x:35,y:4,text:"RECORD BOARD. One plaque per beaten boss, east wall. Face a plaque and press A for a rematch on the clock. Best times are kept under each."});m.t[29][24]='s';m.objs.push({type:'sign',x:30,y:17,text:"A golden plate with no block in sight. Something heavy must stand here. Someone, perhaps."});
  m.objs.push({type:'warp',x:19,y:31,w:2,h:1,to:'overworld',tx:23,ty:10,dir:0});
  m.objs.push({type:'bossdoor',x:18,y:13,w:4});
  m.objs.push({type:'pdoor',id:'east',x:34,y:21,w:2});m.objs.push({type:'pdoor',id:'west',x:6,y:13,w:2});
  m.objs.push({type:'block',x:30,y:25});
  m.objs.push({type:'torch',id:'brazier',x:9,y:16,big:true});
  for(const[x,y,ph]of[[4,23,0],[6,25,45],[8,27,90],[10,24,20],[5,26,70],[8,23,110],[11,27,0],[12,24,60],[3,27,35]])m.objs.push({type:'vent',x,y,phase:ph});
  m.objs.push({type:'buddy',id:'squish',x:2,y:25,cage:'fire',name:'Squish'});
  m.objs.push({type:'buddy',id:'dot',x:35,y:19,cage:'fire',name:'Dot'});
  m.objs.push({type:'buddy',id:'bibi',x:6,y:7,cage:'fire',name:'Bibi'});
  m.objs.push({type:'buddy',id:'king',x:19,y:4,cage:'boss',name:'King Mallow',w:2});
  m.objs.push({type:'chest',id:'bigjar',x:36,y:11,item:'bigjar'});
  m.objs.push({type:'torch',x:16,y:23,shoot:1});m.objs.push({type:'torch',x:23,y:23,shoot:1});
  m.objs.push({type:'torch',x:8,y:14,shoot:2});m.objs.push({type:'torch',x:31,y:14,shoot:2});
  m.objs.push({type:'torch',x:30,y:6,shoot:1});m.objs.push({type:'torch',x:35,y:10,shoot:2});
  m.objs.push({type:'jar',x:3,y:28});m.objs.push({type:'jar',x:36,y:28});m.objs.push({type:'jar',x:33,y:5});m.objs.push({type:'jar',x:19,y:19});m.objs.push({type:'jar',x:5,y:22});
  m.objs.push({type:'npc',id:'fluffk',name:'Fluff',x:16,y:25,style:0,cond:'fluff',req:'bossDead',lines:["It's actually kind of cozy in here now. Don't tell the Pyre Lord I said that."]});
  m.objs.push({type:'npc',id:'squishk',name:'Squish',x:9,y:15,style:0,cond:'squish',req:'bossDead',lines:["We're turning the gallery into a bakery. The lava crust makes a great oven floor."]});
  m.objs.push({type:'npc',id:'dotk',name:'Dot',x:32,y:9,style:0,cond:'dot',req:'bossDead',lines:["I counted the trophies. Twice. One of them is yours now."]});
  m.objs.push({type:'npc',id:'bibik',name:'Bibi',x:22,y:4,style:0,cond:'bibi',req:'bossDead',lines:["The throne is cold. I sat on it. Nobody stopped me."]});
  m.objs.push({type:'sign',x:17,y:28,text:"Welcome to EMBER KEEP, soft one. Three cages, three flames. Free them all and the throne room opens."});
  m.objs.push({type:'sign',x:13,y:28,text:"WEST WING: the floor vents breathe fire in rhythm. Watch, wait, then run."});
  m.objs.push({type:'sign',x:27,y:28,text:"EAST WING: push the iron block onto the golden plate to open the alcove."});
  m.objs.push({type:'sign',x:12,y:17,text:"A brazier burns before the west door. Put it out and the door will open."});
  m.objs.push({type:'sign',x:34,y:12,text:"TROPHY ROOM. Treasures of the Pyre Lord. Do not touch. (Please touch.)"});
  m.objs.push({type:'trigger',id:'taunt',x:14,y:11,w:12,h:2});
  [[6,24],[11,26],[30,24],[36,26],[12,15],[24,15],[4,6],[9,9],[35,5],[28,11],[20,19]].forEach(p=>m.enemies.push({kind:'knight',x:p[0],y:p[1]}));
  [[16,26],[24,26]].forEach(p=>m.enemies.push({kind:'ember',x:p[0],y:p[1]}));m.enemies.push({kind:'blue',x:20,y:16});m.enemies.push({kind:'candle',x:20,y:15});
  [[8,16],[36,24]].forEach(p=>m.enemies.push({kind:'slime',x:p[0],y:p[1]}));
  m.enemies.push({kind:'boss',x:19,y:8});
  m.hard=[{kind:'knight',x:16,y:24},{kind:'slime',x:28,y:26},{kind:'knight',x:34,y:5},{kind:'ember',x:9,y:5}];
  m.rooms=[[14,22,25,31],[2,22,13,28],[26,19,37,28],[18,18,21,21],[6,14,33,17],[2,4,11,13],[28,4,37,13],[14,2,25,13],[34,15,36,17]];
  m.ngplus=[{kind:'knight',x:20,y:16},{kind:'candle',x:10,y:10},{kind:'bat',x:30,y:8}];
  m.spawn={x:19,y:29};MAPS.castle=m;}

