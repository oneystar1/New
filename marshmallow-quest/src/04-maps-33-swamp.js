// ---- Fudge Swamp 40x30: warm mud that slows and toasts, pools that keep you soggy, bog lights that lead you astray, and the Bog Toad's pit ----
{const m=newMap(40,30,'.');m.name='Fudge Swamp';m.music='coast';m.heat=0.8;m.wall='t';const rnd=seeded(77);
  rect(m,0,0,40,2,'t');rect(m,0,28,40,2,'t');rect(m,0,0,2,30,'t');rect(m,38,0,2,30,'t');rect(m,7,0,3,2,'.');rect(m,7,0,3,1,'t');m.t[0][8]='p';m.t[1][8]='p';m.t[0][7]='t';m.t[0][9]='t'; // the gap north to the coast
  m.objs.push({type:'warp',x:8,y:0,to:'coast',tx:5,ty:27,dir:1,w:1,h:1});
  rect(m,2,2,36,26,'m');                                                                   // mud everywhere; the trails are cut out of it
  rect(m,6,2,5,6,'.');rect(m,6,7,18,3,'.');rect(m,22,9,3,8,'.');rect(m,14,16,11,3,'.');rect(m,12,18,3,6,'.');rect(m,8,23,20,3,'.');rect(m,26,20,3,6,'.');rect(m,26,19,10,2,'.');rect(m,33,12,3,8,'.');rect(m,28,12,8,2,'.');
  rect(m,4,12,6,4,'.');rect(m,9,13,6,1,'.');rect(m,3,19,6,3,'.');rect(m,8,21,5,1,'.');                                                      // side nooks
  [[12,3,5,3],[17,11,4,4],[28,4,6,4],[4,25,3,2],[30,24,5,3],[16,20,5,2],[2,8,3,3]].forEach(r=>rect(m,r[0],r[1],r[2],r[3],'s'));           // pools
  scatter(m,3,3,34,24,'t',26,rnd);                                                           // dead trees in the mud
  rect(m,16,20,5,2,'s');for(let k=0;k<9;k++){const i=3+(rnd()*34|0),j=3+(rnd()*24|0);if(m.t[j][i]==='m')m.t[j][i]='.';}                  // stepping tufts
  rect(m,29,3,8,7,'m');rect(m,31,4,4,5,'.');rect(m,30,9,6,1,'m');                                                                           // the toad's pit: an island of ground in a ring of mud
  m.objs.push({type:'trigger',id:'bogtoad',x:30,y:3,w:6,h:7});m.objs.push({type:'chest',id:'fudgechest',x:33,y:4,item:'topfudge',needs:'bogtoadDead'});
  m.objs.push({type:'sign',x:9,y:3,text:"FUDGE SWAMP. The mud is warm and it pulls. Keep to the firm ground, and do not follow the lights."});
  m.objs.push({type:'sign',x:23,y:16,text:"'The pools are cold. A soggy marshmallow does not toast. A soggy marshmallow also swings like one.' - scratched on a plank"});
  m.objs.push({type:'npc',id:'bogwit',name:'Old Fudge',style:0.85,x:5,y:13,lines:["Hmf. Another one. The lights are not fireflies, they are BOG LIGHTS, and they want you in the mud.","When one starts drifting away from you, it is leading. Stand still in the mud and it comes back to toast you.","The big toad sleeps in the north-east pit. Hits like a sack of fudge. Hop when he hops."],after:["Keep off the mud. Or don't; I'm not your Granny."]});
  m.objs.push({type:'campfire',x:5,y:20});m.objs.push({type:'jar',x:8,y:12});m.objs.push({type:'jar',x:27,y:25});m.objs.push({type:'coin',x:34,y:19});m.objs.push({type:'coin',x:3,y:26});m.objs.push({type:'coin',x:19,y:17});
  m.objs.push({type:'chest',id:'swampjars',x:4,y:21,item:'frost3'});
  [[9,5],[18,8],[23,13],[15,17],[20,24],[27,22],[34,15],[13,20]].forEach(p=>m.objs.push({type:'tuft',x:p[0],y:p[1]}));
  m.enemies.push({kind:'willo',x:12,y:9},{kind:'willo',x:20,y:14},{kind:'willo',x:10,y:24},{kind:'willo',x:30,y:17},{kind:'slime',x:16,y:8},{kind:'slime',x:24,y:24},{kind:'snail',x:27,y:13},{kind:'snail',x:13,y:22},{kind:'bogtoad',x:33,y:6});
  m.hard=[{kind:'willo',x:34,y:22},{kind:'slime',x:9,y:14}];m.ngplus=[{kind:'willo',x:6,y:5},{kind:'snail',x:27,y:21},{kind:'slime',x:33,y:13}];
  m.spawn={x:8,y:2};MAPS.swamp=m;}
