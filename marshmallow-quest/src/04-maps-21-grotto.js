// ---- Glaze Grotto 30x22: optional sugar cave under the pond ----
{const m=newMap(30,22,'R');m.name='Glaze Grotto';m.music='grotto';m.heat=1.1;m.wall='R';
  rect(m,1,16,8,5,'x');m.t[21][2]='x';m.objs.push({type:'warp',x:2,y:21,to:'overworld',tx:18,ty:42,dir:0,w:1,h:1});   // entry room
  m.t[17][5]='s';m.t[17][6]='s';
  rect(m,9,18,8,1,'x');for(const[x,ph]of[[10,0],[12,40],[14,80],[16,20]])m.objs.push({type:'vent',x,y:18,phase:ph});        // vent corridor
  rect(m,17,14,8,7,'x');m.objs.push({type:'block',x:19,y:17});m.t[15][22]='o';                                               // block room
  m.objs.push({type:'pdoor',id:'grottoEast',x:25,y:17,w:1});m.t[17][25]='x';rect(m,26,15,3,5,'x');
  m.objs.push({type:'chest',id:'frost5',x:27,y:16,item:'frost5'});m.objs.push({type:'coin',x:26,y:19});m.objs.push({type:'coin',x:28,y:19});m.objs.push({type:'coin',x:27,y:18});
  m.objs.push({type:'sign',x:18,y:20,text:"Push the block onto the plate. The glaze here is slippery, so mind your footing."});
  rect(m,20,9,2,5,'x');rect(m,14,4,14,5,'x');                                                                               // slime pit
  m.t[6][13]='q';rect(m,9,5,4,3,'x');m.objs.push({type:'chest',id:'bigjar2',x:10,y:6,item:'bigjar2'});m.objs.push({type:'coin',x:11,y:5});m.objs.push({type:'coin',x:11,y:7});
  m.t[7][24]='o';m.t[3][26]='x';m.objs.push({type:'pdoor',id:'grottoNorth',x:26,y:3,w:1});rect(m,25,1,3,2,'x');
  for(const[x,y]of[[25,1],[26,1],[27,1],[25,2],[27,2]])m.objs.push({type:'coin',x,y});m.objs.push({type:'jar',x:26,y:2});
  m.objs.push({type:'sign',x:15,y:8,text:"A golden plate with nothing to push onto it. Heavy friends are welcome here."});
  rect(m,3,14,2,2,'x');rect(m,1,9,8,5,'x');rect(m,2,10,6,3,'L');m.t[11][4]='x';m.objs.push({type:'chest',id:'boots',x:4,y:11,item:'boots'});       // lava island room
  m.objs.push({type:'sign',x:2,y:13,text:"Frost freezes where it lands: three steps ahead of you. Stand back in the corridor before you throw."});
  m.t[13][7]='s';m.objs.push({type:'jar',x:1,y:13});
  [[15,5],[18,7],[24,5],[21,7]].forEach(p=>m.enemies.push({kind:'slime',x:p[0],y:p[1]}));m.enemies.push({kind:'blue',x:26,y:6});m.enemies.push({kind:'bat',x:17,y:5});
  m.enemies.push({kind:'ember',x:22,y:19});m.enemies.push({kind:'snail',x:6,y:13});m.enemies.push({kind:'blue',x:2,y:9});m.enemies.push({kind:'slime',x:20,y:12});
  m.hard=[{kind:'slime',x:16,y:7},{kind:'blue',x:19,y:15}];
  m.rooms=[[1,16,8,21],[9,18,16,18],[17,14,24,20],[25,15,28,19],[20,9,21,13],[13,4,27,8],[9,5,12,7],[25,1,27,3],[1,9,8,13],[3,14,4,15]];
  m.ngplus=[{kind:'blue',x:8,y:9},{kind:'slime',x:20,y:12}];
  m.spawn={x:2,y:20};MAPS.grotto=m;}
