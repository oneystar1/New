// ---- Frosted Peaks 44x36: snow, ice, pines; cold stiffens Puff unless a fire is near ----
{const m=newMap(44,36,'n');m.name='Frosted Peaks';m.music='peaks';m.heat=0.8;m.cold=true;m.wall='r';const rnd=seeded(77);
  rect(m,0,0,44,36,'P');rect(m,2,2,40,32,'n');
  for(const c of [[3,3,8,4],[30,3,10,5],[36,24,6,8],[3,28,10,5],[18,28,8,3],[24,14,4,6],[8,18,5,4]])rect(m,c[0],c[1],c[2],c[3],'P');
  scatter(m,2,2,40,32,'P',40,rnd);
  rect(m,12,8,14,10,'i');rect(m,14,20,8,5,'i');rect(m,28,10,8,6,'r');rect(m,30,12,4,2,'n');
  rect(m,4,8,8,6,'r');rect(m,6,10,4,2,'x');m.t[13][7]='x';m.t[14][7]='n';m.objs.push({type:'warp',x:7,y:13,to:'glacier',tx:15,ty:18,dir:1,w:1,h:1});
  m.objs.push({type:'sign',x:9,y:15,text:"SUGAR GLACIER. The ice sings when you slide on it. Something armored sleeps at its heart."});
  rect(m,40,18,4,1,'n');m.objs.push({type:'warp',x:43,y:18,to:'overworld',tx:1,ty:24,dir:3,w:1,h:1});
  for(const[x,y]of[[40,19],[32,20],[22,26],[10,16],[6,27],[24,5],[16,6],[36,30]])m.objs.push({type:'campfire',x,y});
  m.t[13][30]='n';m.t[13][31]='n';m.t[13][32]='n';m.t[13][33]='n';m.t[14][31]='n';m.t[15][31]='n';m.objs.push({type:'chest',id:'topgold',x:32,y:12,item:'topgold'});
  m.objs.push({type:'sign',x:40,y:17,text:"FROSTED PEAKS. Every step away from a fire, Puff stiffens. Campfires thaw him. Stand close."});
  for(const[x,y]of[[20,12],[13,22],[34,28],[6,33],[38,6],[27,8]])m.objs.push({type:'coin',x,y});
  m.objs.push({type:'jar',x:16,y:30});m.objs.push({type:'qitem',q:'knit',x:17,y:31});
  [[18,10],[22,14],[16,22],[34,22],[13,31]].forEach(p=>m.enemies.push({kind:'snowslime',x:p[0],y:p[1]}));
  [[20,4],[36,18],[12,26]].forEach(p=>m.enemies.push({kind:'icebat',x:p[0],y:p[1]}));
  m.enemies.push({kind:'ember',x:30,y:30});
  m.hard=[{kind:'snowslime',x:26,y:24},{kind:'icebat',x:8,y:8}];
  for(let k=0;k<30;k++){const i=2+(rnd()*40|0),j=2+(rnd()*32|0);if(m.t[j][i]==='n')m.objs.push({type:'tuft',x:i,y:j,snow:true});}
  rect(m,21,2,3,1,'C');m.t[3][22]='n';m.t[4][22]='n';m.t[5][22]='n';m.t[6][22]='n';m.objs.push({type:'warp',x:22,y:2,to:'sky',tx:6,ty:26,dir:1,w:1,h:1,needsItem:'mitten'});
  m.objs.push({type:'sign',x:23,y:3,text:"UPDRAFT. A warm wind climbs from this cloud to the SKY BAKERY. It only lifts a Puff who cannot freeze on the way up."});
  rect(m,6,29,5,4,'r');m.t[32][8]='x';m.objs.push({type:'warp',x:8,y:32,to:'mines',tx:6,ty:26,dir:1,w:1,h:1});m.objs.push({type:'sign',x:10,y:33,text:"SUGAR MINES. Rock candy, lava seams and carts that still run. Warmer down there than up here."}); // the mine mouth in the south pines
  m.ngplus=[{kind:'icebat',x:24,y:10},{kind:'snowslime',x:30,y:26},{kind:'ember',x:14,y:20}];
  m.t[24][38]='p';m.objs.push({type:'warp',x:38,y:24,to:'tower',tx:7,ty:59,dir:1,w:1,h:1});m.objs.push({type:'tower',x:37,y:24});m.objs.push({type:'sign',x:36,y:23,text:"TOFFEE TOWER. Five floors, no stairs. Mind the drips."}); // the tower door on the south ridge
  m.spawn={x:42,y:18};MAPS.peaks=m;}
