// ---- Candy Cane Forest 44x34: striped poles instead of trees, peppermint beetles that roll, licorice vines that grab ----
{const m=newMap(44,34,'.');m.name='Candy Cane Forest';m.music='field';m.heat=0.8;const rnd=seeded(77);
  rect(m,0,0,44,34,'N');rect(m,2,2,40,30,'.');
  rect(m,0,16,7,1,'p');m.objs.push({type:'warp',x:0,y:16,to:'overworld',tx:46,ty:37,dir:2,w:1,h:1});                        // west: back to Sugarfield
  m.objs.push({type:'sign',x:6,y:15,text:"CANDY CANE FOREST. The poles are sweet but they do not bend. Beetles roll, vines grab. Mind your step."});
  rect(m,7,16,32,1,'p');rect(m,20,8,1,9,'p');rect(m,20,16,1,12,'p');rect(m,32,16,1,10,'p');                                 // the trails
  for(const c of [[8,4,8,5],[22,3,10,5],[34,5,7,6],[6,23,9,6],[22,26,8,5],[30,10,5,4],[12,10,5,4],[26,19,5,4],[10,19,6,3]])rect(m,c[0],c[1],c[2],c[3],'N');
  scatter(m,2,2,40,30,'N',36,rnd);scatter(m,2,2,40,30,'f',40,rnd);rect(m,19,15,3,3,'.');rect(m,0,16,7,1,'p');rect(m,7,16,32,1,'p');
  rect(m,12,19,5,3,'~');rect(m,13,22,3,1,'s');                                                                                   // the peppermint pool
  rect(m,34,9,5,4,'.');m.objs.push({type:'npc',id:'minty',name:'Minty',x:36,y:10,style:0,lines:["Welcome to the canes, soft one. The beetles here roll like barrels. Hit one while it rolls and your sword just rings.","Wait for the wobble after a roll. That is when they are soft. And the licorice vines sleep under the leaves until you walk close. Roll past them."],after:["Found the sweet spot at the end of the east trail yet? The vines guard it well."]});
  m.objs.push({type:'campfire',x:21,y:17});m.objs.push({type:'jar',x:3,y:30});m.objs.push({type:'jar',x:40,y:3});
  rect(m,35,25,8,7,'N');rect(m,37,27,5,4,'.');setTile(m,35,28,'.');setTile(m,36,28,'.');                                        // the sweet spot, walled in canes, one gap
  m.objs.push({type:'chest',id:'canechest',x:40,y:28,item:'topcane'});m.objs.push({type:'sign',x:33,y:27,text:"The east trail ends at a wall of canes. One gap. Something dark sleeps in it."});
  m.objs.push({type:'coin',x:9,y:9});m.objs.push({type:'coin',x:30,y:30});m.objs.push({type:'coin',x:3,y:3});m.objs.push({type:'coin',x:38,y:30});
  bushes(m,[[4,20],[5,20],[4,21],[5,21]],{'5,21':'jar'});
  for(let k=0;k<50;k++){const i=2+(rnd()*40|0),j=2+(rnd()*30|0);if(m.t[j][i]==='.')m.objs.push({type:rnd()<0.7?'tuft':'shroom',x:i,y:j});}
  [[10,15],[26,14],[18,24],[24,21],[4,27],[37,18]].forEach(p=>m.enemies.push({kind:'beetle',x:p[0],y:p[1]}));
  [[14,16],[24,17],[20,12],[32,22],[36,28],[38,27]].forEach(p=>m.enemies.push({kind:'vine',x:p[0],y:p[1]}));
  m.hard=[{kind:'beetle',x:21,y:6},{kind:'beetle',x:33,y:30}];m.ngplus=[{kind:'vine',x:20,y:20},{kind:'vine',x:6,y:16},{kind:'beetle',x:40,y:14}];
  rect(m,36,0,7,2,'G');m.t[1][39]='D';m.t[1][38]='D';rect(m,38,2,2,2,'p');m.objs.push({type:'warp',x:38,y:2,w:2,h:1,to:'manor',tx:14,ty:23,dir:1});  // Gingerbread Manor on the north edge
  m.objs.push({type:'sign',x:40,y:3,text:"GINGERBREAD MANOR. 'Visitors by appointment.' The door is open anyway."});
  m.spawn={x:2,y:16};MAPS.forest=m;}
