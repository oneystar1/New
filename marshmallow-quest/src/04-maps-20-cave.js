// ---- Cinder Cave 30x18 ----
{const m=newMap(30,18,'R');m.name='Cinder Cave';m.music='cave';m.heat=1;
  rect(m,1,12,8,5,'x');rect(m,8,8,4,9,'x');rect(m,11,8,8,3,'x');rect(m,17,3,4,8,'x');rect(m,20,3,8,5,'x');rect(m,19,8,3,4,'x');rect(m,19,11,9,6,'x');
  rect(m,4,9,4,3,'x');rect(m,3,3,6,5,'x');rect(m,8,4,2,4,'x');rect(m,12,3,5,3,'x');rect(m,9,3,3,2,'x');
  rect(m,5,13,2,2,'L');rect(m,13,9,2,1,'L');rect(m,22,4,2,2,'L');rect(m,25,6,2,2,'L');rect(m,21,15,2,1,'L');rect(m,26,15,2,1,'L');
  rect(m,24,1,4,2,'x');m.t[3][24]='R';m.t[3][27]='R';m.objs.push({type:'curtain',x:25,y:3,w:2});m.objs.push({type:'seal',id:'seal2',x:26,y:1});m.objs.push({type:'campfire',x:21,y:4});
  m.objs.push({type:'sign',x:23,y:4,text:"A wall of flame. Too hot for a white marshmallow... but a well-toasted one might push through."});rect(m,2,15,2,1,'s');
  m.t[14][0]='x';m.objs.push({type:'warp',x:0,y:14,to:'overworld',tx:42,ty:20,dir:0,w:1,h:1});
  m.objs.push({type:'chest',id:'spear',x:26,y:12,item:'spear',needs:'toadDead'});
  m.objs.push({type:'buddy',id:'mallo',x:4,y:4,cage:'wood',name:'Mallo'});
  m.objs.push({type:'jar',x:18,y:9});m.objs.push({type:'jar',x:26,y:3});m.objs.push({type:'jar',x:2,y:16});
  m.objs.push({type:'sign',x:10,y:10,text:"Lava toasts anyone who stands near it. Hug the far wall."});
  m.objs.push({type:'sign',x:20,y:9,text:"Beware the MAGMA TOAD. Roll past its spit, strike, and back off."});
  m.objs.push({type:'trigger',id:'toad',x:19,y:11,w:3,h:6});
  [[6,15],[10,12],[15,9],[18,5],[24,4]].forEach(p=>m.enemies.push({kind:'ember',x:p[0],y:p[1]}));m.enemies.push({kind:'blue',x:13,y:4});
  [[21,6],[9,14]].forEach(p=>m.enemies.push({kind:'bat',x:p[0],y:p[1]}));
  m.enemies.push({kind:'snail',x:12,y:9});m.enemies.push({kind:'toad',x:23,y:13});
  m.hard=[{kind:'ember',x:5,y:5},{kind:'slime',x:26,y:14}];
  m.ngplus=[{kind:'ember',x:6,y:13},{kind:'bat',x:14,y:9},{kind:'slime',x:22,y:6}];
  m.spawn={x:2,y:14};MAPS.cave=m;}
