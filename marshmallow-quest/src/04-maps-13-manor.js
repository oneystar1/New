// ---- Gingerbread Manor 30x26: a foyer, a library and a kitchen with bookcase puzzles, and the great hall where the Gumdrop Butler serves ----
{const m=newMap(30,26,'G');m.name='Gingerbread Manor';m.music='grotto';m.heat=0.5;m.wall='G';m.interior=true;
  rect(m,11,17,8,8,'w');rect(m,14,17,2,8,'c');m.objs.push({type:'warp',x:14,y:24,to:'forest',tx:39,ty:3,dir:0,w:2,h:1});                 // foyer, carpet to the door
  m.objs.push({type:'sign',x:17,y:23,text:"GINGERBREAD MANOR. 'Guests are served in the great hall. The butler asks that you wipe your feet, and that you do not touch the books.'"});
  m.objs.push({type:'torch',x:12,y:17});m.objs.push({type:'torch',x:17,y:17});
  rect(m,10,20,1,1,'w');rect(m,2,16,8,9,'w');rect(m,2,16,8,1,'@');m.t[16][6]='w';                                                        // library: shelves along the north wall, one gap
  m.t[22][3]='o';m.objs.push({type:'plate',id:'manorFoyer',x:3,y:22});m.objs.push({type:'block',look:'book',x:6,y:19});
  m.objs.push({type:'sign',x:8,y:23,text:"THE LIBRARY. A brass plate in the corner, a bookcase on wheels. The butler never did like this room."});
  m.objs.push({type:'torch',x:4,y:17});m.objs.push({type:'jar',x:9,y:17});m.objs.push({type:'coin',x:2,y:24});
  rect(m,19,20,1,1,'w');rect(m,20,17,7,8,'w');m.t[17][21]='S';m.t[17][25]='S';                                                           // kitchen
  m.t[18][26]='o';m.objs.push({type:'plate',id:'manorPantry',x:26,y:18});m.objs.push({type:'block',look:'book',x:22,y:22});
  m.objs.push({type:'pdoor',id:'manorPantry',x:27,y:21,w:1});rect(m,28,20,1,3,'w');m.t[21][27]='w';
  m.objs.push({type:'chest',id:'pantry',x:28,y:20,item:'frost3'});m.objs.push({type:'coin',x:28,y:22});
  m.objs.push({type:'sign',x:20,y:23,text:"THE KITCHEN. Gumdrops boiling in every pot. The pantry door has a plate too; a cookbook on wheels would do."});
  m.objs.push({type:'torch',x:20,y:17});m.objs.push({type:'torch',x:26,y:17});m.objs.push({type:'jar',x:24,y:24});
  rect(m,14,15,2,2,'c');m.objs.push({type:'pdoor',id:'manorFoyer',x:14,y:16,w:2});                                                      // the hall door opens from the library plate
  rect(m,8,4,14,11,'w');rect(m,14,4,2,11,'c');m.objs.push({type:'trigger',id:'butler',x:9,y:5,w:12,h:8});                                 // the great hall
  m.objs.push({type:'torch',x:8,y:4});m.objs.push({type:'torch',x:21,y:4});m.objs.push({type:'torch',x:8,y:14});m.objs.push({type:'torch',x:21,y:14});
  rect(m,14,2,2,2,'c');m.objs.push({type:'chest',id:'bowtie',x:14,y:2,item:'bowtie',needs:'butlerDead'});m.objs.push({type:'sign',x:20,y:13,text:"THE GREAT HALL. Long table, no chairs. A place is set for one."});
  m.enemies.push({kind:'bat',x:4,y:20});[[22,19],[25,22]].forEach(p=>m.enemies.push({kind:'candle',x:p[0],y:p[1]}));m.enemies.push({kind:'butler',x:14,y:7});
  m.hard=[{kind:'candle',x:12,y:22}];m.ngplus=[{kind:'bat',x:17,y:22},{kind:'candle',x:9,y:12},{kind:'bat',x:20,y:6}];
  m.rooms=[[11,15,18,24],[2,16,9,24],[19,17,28,24],[8,2,21,14]];
  m.spawn={x:14,y:23};MAPS.manor=m;}
