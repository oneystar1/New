// ---------- game state ----------
const G={scene:'title',map:null,mapName:'',cam:{x:0,y:0},t:0,fade:0,fadeTo:null,
  flags:{},freed:{},opened:{},q:{},taken:{},lastHome:{map:'house0',x:5,y:7},
  msg:null,msgQ:[],msgChar:0,msgCb:null,ents:[],fx:[],shots:[],amb:[],patches:[],shake:0,hitstop:0,win:false,paused:false,deaths:0,
  goal:'',banner:null,diff:'normal',trans:null,menu:0,hasSave:false,introPhase:0,introT:0,endT:0,bossPhase:0,visited:{},
  coins:0,items:{frost:0,lamp:false,swordLv:1},seals:0,follower:null,F:null,steam:[],goo:[],taffy:[],hail:[],meteors:[],frozen:{},ash:[],dayT:2600,opts:{timer:false,cooling:'normal'},playT:0,cleared:false,ngplus:false,gauntlet:null,best:null,bestRush:null,choice:null};
const BUDDIES=['fluff','mallo','squish','dot','bibi','king'];
function freedCount(){return BUDDIES.filter(b=>G.freed[b]).length;}
function reduced(){return G.opts.flash==='reduced'||(G.opts.flash!=='normal'&&matchMedia('(prefers-reduced-motion: reduce)').matches);}
function hard(){return G.diff==='hard';}function easy(){return G.diff==='easy';}
// assist mode: four independent toggles saved with the options; none of them touches badges, timers or the save
const ASSISTS=[{id:'nodmg',label:'NO DAMAGE',text:'Monsters, fire and falls cannot toast or chill Puff'},{id:'rolls',label:'ENDLESS ROLLS',text:'No wait between rolls'},{id:'slow',label:'SLOW MONSTERS',text:'Every monster moves at 70% speed'},{id:'cool',label:'FAST COOLING',text:'Toast cools three times as fast, cold creeps slower'}];
function assist(k){return !!(G.opts&&G.opts.assist&&G.opts.assist[k]);}function assistOn(){return ASSISTS.some(a=>assist(a.id));}function setAssist(k,on){if(!G.opts.assist)G.opts.assist={};G.opts.assist[k]=!!on;}

// ---------- entities ----------
function mkPlayer(x,y){return{type:'player',x,y,w:10,h:10,dir:0,frame:0,anim:0,toast:0,cap:1,hurt:0,atk:0,atkType:null,speed:1.1,kb:{x:0,y:0},roll:0,rollCd:0,rollDir:{x:0,y:1},idle:0,heating:false,melting:0,pushT:0,equip:'sword',
  soggy:0,cold:0,frozen:false,slide:null,charge:0,bTap:-99,spearOut:null,vault:0,hop:null,squeeze:null,carried:null,dotUsed:false,wasToasted:false,gooT:0};}
const P=mkPlayer(0,0);
function mkEnemy(e){const base={type:'enemy',kind:e.kind,x:e.x*T+3,y:e.y*T+3,w:10,h:10,vx:0,vy:0,hurt:0,flash:0,think:0,dead:0,state:'wander',st:0,home:{x:e.x*T+3,y:e.y*T+3},blocked:0};
  switch(e.kind){
    case 'ember':Object.assign(base,{hp:2,speed:0.55,heat:1.0,radius:30,flame:true});break;
    case 'blue':Object.assign(base,{hp:3,speed:0.6,heat:1.1,radius:30,flame:false,blue:true});break;
    case 'candle':Object.assign(base,{hp:4,speed:0.7,heat:0.5,radius:22,flame:true,candle:true});break;
    case 'knight':Object.assign(base,{hp:4,speed:0.8,heat:0.7,radius:24,flame:true});break;
    case 'slime':Object.assign(base,{hp:3,speed:0,heat:0.9,radius:26,flame:true,w:12,h:9,x:e.x*T+2,y:e.y*T+5});break;
    case 'snowslime':Object.assign(base,{hp:3,speed:0,heat:0,radius:0,cold:0.3,w:12,h:9,x:e.x*T+2,y:e.y*T+5});break;
    case 'icebat':Object.assign(base,{hp:1,speed:0.9,heat:0,radius:0,cold:0.25,fly:true,w:12,h:8,x:e.x*T+2,y:e.y*T+4,ang:Math.random()*6.28});break;
    case 'crab':Object.assign(base,{hp:4,speed:0.9,heat:0.5,radius:18,flame:false,crab:true,w:14,h:10,x:e.x*T+1,y:e.y*T+4});break;
    case 'gull':Object.assign(base,{hp:2,speed:1.0,heat:0.3,radius:12,flame:false,fly:true,w:12,h:8,x:e.x*T+2,y:e.y*T+4,ang:Math.random()*6});break;
    case 'crumb':Object.assign(base,{hp:2,speed:1.3,heat:0.5,radius:14,flame:true,w:12,h:9,x:e.x*T+2,y:e.y*T+5,vx:Math.random()<0.5?1.3:-1.3,vy:0});break;
    case 'jelly':Object.assign(base,{hp:2,speed:0.35,heat:0.6,radius:20,flame:false,fly:true,w:12,h:8,x:e.x*T+2,y:e.y*T+4,ang:Math.random()*6.28});break;
    case 'tent':Object.assign(base,{hp:1,speed:0,heat:0,radius:0,flame:false,tent:true,w:12,h:10,x:e.x*T+2,y:e.y*T+4,st:0});break;
    case 'beetle':Object.assign(base,{hp:3,speed:0.5,heat:0,radius:0,flame:false,w:12,h:9,x:e.x*T+2,y:e.y*T+5,face:1});break; // rolls like a barrel; armored while rolling, soft while dizzy
    case 'vine':Object.assign(base,{hp:2,speed:0,heat:0,radius:0,flame:false,w:12,h:12,x:e.x*T+2,y:e.y*T+2,state:'hide',harmless:true});break; // sleeps under the leaves until Puff is close
    case 'kraken':Object.assign(base,{hp:10+(hard()?3:0),maxhp:10+(hard()?3:0),speed:0,heat:0,radius:0,flame:false,mini:true,boss3:true,w:22,h:20,x:e.x*T-3,y:e.y*T+6,phase:0,sub:false});break;
    case 'ovenlord':Object.assign(base,{hp:12+(hard()?4:0),maxhp:12+(hard()?4:0),speed:0.8,heat:1.0,radius:34,flame:true,boss4:true,mini:true,w:24,h:20,x:e.x*T-4,y:e.y*T+2,phase:0,face:1,cycle:0});break;
    case 'marshal':Object.assign(base,{hp:10+(hard()?3:0),maxhp:10+(hard()?3:0),speed:1.0,heat:0,radius:0,cold:0.35,aura:50,boss2:true,mini:true,w:20,h:18,x:e.x*T-2,y:e.y*T+2,phase:0});break;
    case 'bat':Object.assign(base,{hp:1,speed:0.9,heat:0.8,radius:22,flame:true,fly:true,w:12,h:8,x:e.x*T+2,y:e.y*T+4,ang:Math.random()*6.28});break;
    case 'wisp':Object.assign(base,{hp:1,speed:0.5,heat:0,radius:0,flame:true,blue:true,fly:true,wisp:true,w:8,h:8,x:e.x*T+4,y:e.y*T+4,ang:Math.random()*6.28,life:0});break;
    case 'snail':Object.assign(base,{hp:5,speed:0.25,heat:1.1,radius:26,flame:true,w:14,h:9,x:e.x*T+1,y:e.y*T+5});break;
    case 'golem':Object.assign(base,{hp:6+(hard()?2:0),maxhp:6+(hard()?2:0),speed:0.6,heat:0.6,radius:28,flame:false,mini:true,golem:true,w:18,h:18,x:e.x*T-1,y:e.y*T+2,phase:0,face:1});break; // armored: only hurt while dazed
    case 'willo':Object.assign(base,{hp:1,speed:0.6,heat:0,radius:0,flame:true,blue:false,fly:true,willo:true,harmless:true,w:8,h:8,x:e.x*T+4,y:e.y*T+4,ang:Math.random()*6.28,home:{x:e.x*T+4,y:e.y*T+4}});break; // a bog light: leads you into the mud, then toasts
    case 'train':Object.assign(base,{hp:3,maxhp:3,speed:0,heat:0.5,radius:22,flame:false,mini:true,train:true,w:18,h:14,ri:e.x,rj:e.y,di:1,dj:0,rt:0,tspeed:hard()?2.0:1.6,x:e.x*T-1,y:e.y*T+1});break; // the Licorice Express: rides the rails, only a buffer hurts it
    case 'drip':Object.assign(base,{hp:2,speed:0,heat:0,radius:0,flame:false,harmless:true,drip:true,w:8,h:10,x:e.x*T+4,y:e.y*T+3});break; // a toffee drip on the ceiling; it lets go when Puff passes under
    case 'regent':Object.assign(base,{hp:8+(hard()?3:0),maxhp:8+(hard()?3:0),speed:1.1,heat:0,radius:0,flame:false,fly:true,mini:true,regent:true,phase:0,face:1,dives:0,z:14,w:22,h:14,x:e.x*T-3,y:e.y*T+1,ang:0,state:'circle'});break; // the Gull Regent, out of reach on the wing, open while perched
    case 'chewy':Object.assign(base,{hp:9+(hard()?3:0),maxhp:9+(hard()?3:0),speed:0.95,heat:0,radius:0,flame:false,mini:true,chewy:true,phase:0,face:1,sw:1});break; // Sir Chewy, the Toffee Knight
    case 'bogtoad':Object.assign(base,{hp:7+(hard()?2:0),maxhp:7+(hard()?2:0),speed:1.2,heat:0,radius:0,flame:false,mini:true,bogtoad:true,w:20,h:16,x:e.x*T-2,y:e.y*T+4,face:-1});break;
    case 'butler':Object.assign(base,{hp:8+(hard()?2:0),maxhp:8+(hard()?2:0),speed:0.9,heat:0,radius:0,flame:false,mini:true,butler:true,w:14,h:16,x:e.x*T+1,y:e.y*T,phase:0,face:1});break; // keeps his distance and serves gumdrops
    case 'toad':Object.assign(base,{hp:8+(hard()?3:0),speed:1.3,heat:1.2,radius:36,flame:false,mini:true,w:20,h:16,x:e.x*T-2,y:e.y*T+4});break;
    case 'boss':Object.assign(base,{hp:9+(hard()?3:0),maxhp:9+(hard()?3:0),speed:0.9,heat:1.6,radius:46,w:22,h:22,x:e.x*T-3,y:e.y*T+2,boss:true,flame:true,phase:0,spit:0});break;}
  if(G.ngplus&&(base.boss||base.mini)&&!base.tent){base.hp+=2;if(base.maxhp)base.maxhp+=2;} // New Game+ bosses take two more hits
  if(e.elite&&!base.boss&&!base.mini&&!base.tent){base.elite=true;base.hp+=1;base.speed*=1.12;} // New Game+ elites: a little tougher and quicker, drawn in violet
  base.baseSpeed=base.speed;base.maxhp=base.maxhp||base.hp;return base;}
// ---------- throne room finale: in his second half the Pyre Lord sets the outer floor alight ----------
function throneRing(on){const m=MAPS.castle;if(!m.ring){m.ring=[];for(let x=14;x<=25;x++){m.ring.push([x,2,m.t[2][x]],[x,12,m.t[12][x]]);}for(let y=3;y<=11;y++){m.ring.push([14,y,m.t[y][14]],[25,y,m.t[y][25]]);}}
  for(const[x,y,orig]of m.ring){m.t[y][x]=on?'L':orig;}m.ringOn=on;
  if(G.map===m){refreshSolids();if(on&&hitsWall(P.x,P.y,P.w,P.h)){const t=nearestFree(Math.floor((P.x+5)/T),Math.floor((P.y+5)/T));P.x=t.i*T+3;P.y=t.j*T+3;P.hurt=40;P.slide=null;audio.sfx('hop');}}}
function updateMeteors(){for(const mt of G.meteors){mt.t--;if(mt.t===0){G.shake=Math.max(G.shake,6);audio.sfx('kill');puff(mt.x,mt.y,'#ff8c1a',12);const ti=Math.floor(mt.x/T),tj=Math.floor(mt.y/T);
    for(const[a,b]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const ch=G.map.t[tj+b]?.[ti+a];if(ch==='_'||ch==='c')G.patches.push({x:ti+a,y:tj+b,ttl:140});}
    if(Math.hypot(P.x+5-mt.x,P.y+5-mt.y)<14)hurtPlayer(0.25,null,4,'falling cinder');}}G.meteors=G.meteors.filter(m=>m.t>0);}
function drawMeteors(cx,cy,f){for(const mt of G.meteors){const k=1-mt.t/55;const x=Math.round(mt.x-cx),y=Math.round(mt.y-cy);ctx.fillStyle='rgba(40,0,0,'+(0.25+0.45*k)+')';ctx.beginPath();ctx.ellipse(x,y+2,4+10*k,2+5*k,0,0,7);ctx.fill();
    if(k>0.15){ctx.strokeStyle='rgba(255,140,26,'+(0.4+0.5*k)+')';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(x,y+2,4+10*k,2+5*k,0,0,7);ctx.stroke();}
    const fy=y-mt.t*3-3;ctx.drawImage(FIREBALL[f],x-3,fy);ctx.drawImage(FIREBALL[f^1],x-2,fy-6);lights.push({x,y:fy+3,r:16+8*k});}}
const FLYERS=new Set(['bat','icebat','gull','wisp','willo','jelly','crumb']);
function spawnTile(m,i,j){const ok=(a,b)=>{const ch=m.t[b]?.[a];return ch!=null&&!SOLID.has(ch);};if(ok(i,j))return{i,j};for(let r=1;r<5;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){if(Math.max(Math.abs(a),Math.abs(b))!==r)continue;if(ok(i+a,j+b))return{i:i+a,j:j+b};}return{i,j};}
function loadMap(name,tx,ty,dir){const m=MAPS[name];G.map=m;if(name==='castle'&&m.ringOn)throneRing(false);G.mapName=name;G.visited[name]=true;
  m.objs=m.objs.filter(o=>!o.drop);G.ents=[];G.shots=[];G.fx=[];G.amb=[];G.patches=[];G.hazards=mapHazards(name);G.steam=[];G.goo=[];G.taffy=[];G.meteors=[];G.frozen={};G.ash=[];P.spearOut=null;P.carried=null;P.vault=0;P.hop=null;P.squeeze=null;P.dotUsed=false;P.slide=null;P.falling=0;
  if(G.gauntlet&&name!=='castle')G.gauntlet=null;
  if(G.ngplus&&m.ngplus){for(const e of m.ngplus)m.enemies.includes(e)||0;}
  if(G.ngplus&&m.ngPatches)for(const[x,y]of m.ngPatches)G.patches.push({x,y,ttl:1e9});
  P.ride=null;for(const o of m.objs){if(o.type==='cart'){o.x=o.ox!=null?o.ox:(o.ox=o.x);o.y=o.oy!=null?o.oy:(o.oy=o.y);o.px=o.py=null;}if(o.type==='block'){o.x=o.ox!=null?o.ox:(o.ox=o.x);o.y=o.oy!=null?o.oy:(o.oy=o.y);o.ax=o.ay=0;}}
  const cooled=name==='castle'&&G.flags.bossDead&&!G.gauntlet;
  const extras=G.ngplus&&m.ngplus?m.ngplus.map(e=>{const t=spawnTile(m,e.x,e.y);return Object.assign({},e,{x:t.i,y:t.j});}):[]; // tile-only: the solid-object table is not built yet on a first visit
  const list=(cooled?[]:m.enemies).concat(!cooled&&hard()&&m.hard?m.hard:[]).concat(extras).map((e,i)=>G.ngplus&&i%3===2?Object.assign({},e,{elite:true}):e);
  for(const e0 of list){if(e0.kind==='boss'||e0.kind==='marshal'||e0.kind==='kraken'||e0.kind==='ovenlord'||e0.kind==='golem'||e0.kind==='butler'||e0.kind==='bogtoad'||e0.kind==='chewy'||e0.kind==='train'||e0.kind==='regent')continue;if(e0.kind==='toad'&&G.flags.toadDead)continue;let e=e0;
    if(!FLYERS.has(e0.kind)){const t=spawnTile(m,e0.x,e0.y);if(t.i!==e0.x||t.j!==e0.y)e=Object.assign({},e0,{x:t.i,y:t.j});} // walkers placed on a solid tile step to the nearest open one
    G.ents.push(mkEnemy(e));}
  if(name==='sky')G.flags.skySeen=true;
  if(name==='oven'){m.heat=G.flags.ovenDead?0.3:1.0;if(!G.flags.ovenDead)G.flags.trig_ovenlord=false;}
  if(name==='mines'&&!G.flags.golemDead)G.flags.trig_golem=false;if(name==='manor'&&!G.flags.butlerDead)G.flags.trig_butler=false;if(name==='swamp'&&!G.flags.bogtoadDead)G.flags.trig_bogtoad=false;if(name==='tower'&&!G.flags.chewyDead)G.flags.trig_chewy=false;if(name==='loft'&&!G.flags.regentDead)G.flags.trig_regent=false;if(name==='dream'&&!G.flags.dreamDead)G.flags.trig_dream=false;if(name==='yard'&&!G.flags.trainDead){G.flags.trig_train=false;for(const k of ['ya','yb','yc']){G.flags['jam_'+k]=false;G.flags['lever_'+k]=false;}}if(name==='glacier'&&!G.flags.marshalDead)G.flags.trig_marshal=false;if(name==='wreck'&&!G.flags.krakenDead)G.flags.trig_kraken=false;G.lastTide=tideHigh();
  if(name==='castle'&&!G.flags.bossDead)G.flags.trig_taunt=false; // the Pyre Lord waits in the throne room until you walk in
  if(cooled){for(const o of m.objs){if(o.type==='torch')o.out=true;}for(let j=0;j<m.h;j++)for(let i=0;i<m.w;i++)if(m.t[j][i]==='L')G.frozen[i+','+j]=1e9;m.cooledNow=true;}else if(name==='castle'){for(const o of m.objs){if(o.type==='torch')delete o.out;}m.cooledNow=false;}
  if((name==='cave'||name==='castle'||name==='grotto'||name==='sky'||name==='oven'||name==='tower'||name==='yard'||name==='loft')&&tx===m.spawn.x&&ty===m.spawn.y)G.checkpoint={map:name,x:tx,y:ty};
  if(name==='castle'&&G.flags.eastDoor){const b=m.objs.find(o=>o.type==='block');b.x=34;b.y=26;}if(name==='wreck'&&G.flags.wreckDoor){const b=m.objs.find(o=>o.type==='block');b.x=24;b.y=12;}if(name==='grotto'&&G.flags.grottoEastDoor){const b=m.objs.find(o=>o.type==='block');b.x=22;b.y=15;}
  G.flags.bossFight=G.ents.some(e=>e.boss);
  P.x=tx*T+3;P.y=ty*T+3;P.safe={x:P.x,y:P.y};P.dir=dir==null?P.dir:dir;P.kb.x=P.kb.y=0;P.atk=0;P.roll=0;P.wasToasted=P.toast/P.cap>=0.5;refreshSolids();
  G.F=G.follower?{id:G.follower,x:P.x,y:P.y+12,w:10,h:10,toast:0,trail:[],parked:false,frame:0}:null;
  if(m.interior){G.lastHome={map:name,x:tx,y:ty};}
  audio.play(G.flags.bossFight&&name==='castle'?'boss':(cooled?'village':m.music));
  updateCam(true);}
function npcVisible(o){return (!o.cond||G.freed[o.cond])&&(!o.req||G.flags[o.req])&&(!o.unless||!G.flags[o.unless]);}
function refreshSolids(){const m=G.map;const s={};const add=(x,y,w=1)=>{for(let i=0;i<w;i++)s[(x+i)+','+y]=1;};
  for(const o of m.objs){if(o.type==='chest'&&chestHidden(o))continue;switch(o.type){
    case 'cart':if(!(P.ride&&P.ride.cart===o))add(o.x,o.y);break;
    case 'lever':case 'buffer':case 'wstone':add(o.x,o.y);break;
    case 'buddy':if(!G.freed[o.id])add(o.x,o.y,o.w||1);break;
    case 'chest':case 'sign':case 'torch':case 'block':case 'shelf':case 'pedestal':case 'trophy':case 'campfire':case 'beacon':add(o.x,o.y);break;
    case 'lighthouse':add(o.x,o.y,2);add(o.x,o.y+1,2);break;
    case 'statue':if(badgeCount()>=18)add(o.x,o.y);break;
    case 'bed':add(o.x,o.y);add(o.x,o.y+1);break;
    case 'curtain':if(P.toast/P.cap<0.5)add(o.x,o.y,o.w);break;
    case 'npc':if(npcVisible(o))add(o.x,o.y);break;
    case 'bush':if(!o.cut)add(o.x,o.y);break;
    case 'firegate':if(!G.flags[o.id])add(o.x,o.y,o.w);break;
    case 'tide':if(tideHigh())add(o.x,o.y);break;
    case 'bossdoor':if(freedCount()<5||G.flags.bossFight)add(o.x,o.y,o.w);break;
    case 'pdoor':if(!G.flags[o.id+'Door'])add(o.x,o.y,o.w);break;}}
  m.solidObj=s;}
function solidAt(px,py){const m=G.map;const i=Math.floor(px/T),j=Math.floor(py/T);if(i<0||j<0||i>=m.w||j>=m.h)return true;const ch=m.t[j][i];
  if(SOLID.has(ch)&&!(ch==='L'&&G.frozen[i+','+j]>0))return true;if(m.solidObj[i+','+j])return true;if(G.F&&G.F.parked&&G.F.tx===i&&G.F.ty===j)return true;return false;}
function hitsWall(x,y,w,h){return solidAt(x,y)||solidAt(x+w-1,y)||solidAt(x,y+h-1)||solidAt(x+w-1,y+h-1);}
function moveEnt(e,dx,dy){let moved=false;if(dx){const nx=e.x+dx;if(!hitsWall(nx,e.y,e.w,e.h)){e.x=nx;moved=true;}}
  if(dy){const ny=e.y+dy;if(!hitsWall(e.x,ny,e.w,e.h)){e.y=ny;moved=true;}}return moved;}
function slideMove(e,dx,dy){if(dx){if(!moveEnt(e,dx,0)&&!dy){for(const n of[1,-1,2,-2,3,-3]){if(!hitsWall(e.x+dx,e.y+n,e.w,e.h)){e.y+=Math.sign(n);break;}}}}
  if(dy){if(!moveEnt(e,0,dy)&&!dx){for(const n of[1,-1,2,-2,3,-3]){if(!hitsWall(e.x+n,e.y+dy,e.w,e.h)){e.x+=Math.sign(n);break;}}}}}
function overlap(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;}
function dist(a,b){const dx=(a.x+a.w/2)-(b.x+b.w/2),dy=(a.y+a.h/2)-(b.y+b.h/2);return Math.hypot(dx,dy);}
function roomAt(m){if(!m.rooms)return null;const ci=Math.floor((P.x+5)/T),cj=Math.floor((P.y+5)/T);return m.rooms.find(r=>ci>=r[0]&&ci<=r[2]&&cj>=r[1]&&cj<=r[3])||null;}
function updateCam(snapNow){if(G.cut)return;const m=G.map;const ld=dirVec(P.dir);let cx=P.x+P.w/2-W/2+ld[0]*24,cy=P.y+P.h/2-(H-HUD)/2+ld[1]*20;
  // dungeons lock the camera to the current room, Zelda style, and scroll when you cross a doorway
  const room=roomAt(m);if(room){const rx=(room[0]-1)*T,ry=(room[1]-1)*T,rw=(room[2]-room[0]+3)*T,rh=(room[3]-room[1]+3)*T;
    cx=rw<=W?rx+(rw-W)/2:Math.max(rx,Math.min(rx+rw-W,cx));cy=rh<=H-HUD?ry+(rh-(H-HUD))/2:Math.max(ry,Math.min(ry+rh-(H-HUD),cy));}
  cx=Math.max(0,Math.min(m.w*T-W,cx));cy=Math.max(0,Math.min(m.h*T-(H-HUD),cy));
  if(m.w*T<W)cx=(m.w*T-W)/2;if(m.h*T<H-HUD)cy=(m.h*T-(H-HUD))/2;
  if(snapNow){G.cam.x=cx;G.cam.y=cy;}else{const k=room?0.18:0.12;G.cam.x+=(cx-G.cam.x)*k;G.cam.y+=(cy-G.cam.y)*k;}}
function say(text,cb,who){if(G.demoOn){if(cb)cb();return;}clearActions();const parts=Array.isArray(text)?text:[text];G.msgQ=parts.map(p=>({t:p,who}));G.msgCb=cb||null;nextMsg();}
function puff(x,y,col,n=6){for(let i=0;i<n;i++)G.fx.push({x,y,vx:(Math.random()-0.5)*1.6,vy:(Math.random()-0.9)*1.6,life:20+Math.random()*15,col});}
function startFade(cb,dir){if(dir!=null){sctx.drawImage(cv,0,0);G.trans={t:0,dir};cb();return;}G.fade=1;G.fadeTo=cb;}

// ---------- save / load (browser storage, best effort) ----------
const SAVE_KEY='marshmallow-quest-save-3';
// ---------- save slots: slot 1 keeps the original key so older saves stay where they were ----------
function curSlot(){return (G.opts&&G.opts.slot)||1;}
function slotKey(n){return n===1?SAVE_KEY:SAVE_KEY+'-s'+n;}
function saveKey(){return slotKey(curSlot());}
const BOSS_FLAGS=['toadDead','bossDead','marshalDead','krakenDead','ovenDead','golemDead','butlerDead','bogtoadDead','chewyDead']; // every boss and mini-boss the slot card counts
function slotInfo(n){try{const d=migrateSave(JSON.parse(localStorage.getItem(slotKey(n))));if(!d||!d.flags)return null;const freed=Object.keys(d.freed||{}).filter(k=>d.freed[k]).length;const badges=Object.keys(d.badges||{}).length;
  const bosses=BOSS_FLAGS.filter(k=>d.flags[k]).length;return {freed,seals:d.seals||0,badges,bosses,rush:d.bestRush==null?null:d.bestRush,melts:d.deaths||0,playT:d.playT||0,diff:d.diff||'normal',cleared:!!d.cleared,ngplus:!!d.ngplus,map:d.map||'home'};}catch(e){return null;}}
function slotName(n){const nm=G.opts.slotNames&&G.opts.slotNames[n];return nm?String(nm).toUpperCase().slice(0,8):'';}
function setSlotName(n,nm){if(!G.opts.slotNames)G.opts.slotNames={};G.opts.slotNames[n]=(nm||'').replace(/[^A-Za-z0-9 !?.'-]/g,'').trim().slice(0,8);saveOpts();}
function slotLabel(n){const i=slotInfo(n);return (slotName(n)||'SLOT '+n)+': '+(i?i.freed+'/6 '+(i.ngplus?'NG+ ':'')+Math.max(1,Math.round(i.playT/3600))+'m':'EMPTY');}
function setSlot(n){G.opts.slot=n;saveOpts();checkSave();G.menu=Math.min(G.menu,menuItems().length-1);}
function drawSlots(){ctx.fillStyle='rgba(23,17,28,0.96)';ctx.fillRect(0,0,W,H);text('SAVE SLOTS',W/2,6,'#ffb347','center');
  for(let n=1;n<=3;n++){const y=22+(n-1)*52;const cur=n===curSlot();const i=slotInfo(n);ctx.fillStyle=cur?'#2e2440':'#1e1826';ctx.fillRect(8,y,W-16,48);ctx.fillStyle=cur?'#ffb347':'#4a3756';ctx.fillRect(8,y,W-16,1);ctx.fillRect(8,y+47,W-16,1);ctx.fillRect(8,y,1,48);ctx.fillRect(W-9,y,1,48);
    text((cur?'> ':'')+'SLOT '+n+(slotName(n)?'  '+slotName(n):''),14,y+4,cur?'#fffaf0':'#b9a5c6');
    if(!i){text('Empty',14,y+18,'#7a6a7c');continue;}
    drawMallow(W-34,y+14,0,0,Math.min(1,i.melts/20),i.cleared?'happy':'ok');
    text('Buddies '+i.freed+'/6  Seals '+i.seals+'/6',14,y+16,'#e9d6c4');text('Bosses '+i.bosses+'/'+BOSS_FLAGS.length+'  Badges '+i.badges+'/'+BADGES.length,14,y+26,'#e9d6c4');
    text(fmtTime(i.playT)+' '+(i.diff==='hard'?'Hard':i.diff==='easy'?'Easy':'Normal')+(i.ngplus?' NG+':i.cleared?(i.rush!=null?' Rush '+fmtTime(i.rush):' Cleared'):'')+' Melts '+i.melts,14,y+36,'#b9a5c6');}
  if(G.t>>4&1)text('A OR B TO CLOSE',W/2,H-16,'#ffb347','center');tapZones=[{x:0,y:0,w:W,h:H,cb:()=>{pressed.a=1;pressedT.a=performance.now();}}];}
function saveGame(){if(G.demoOn)return;try{const d={flags:G.flags,freed:G.freed,opened:G.opened,q:G.q,taken:G.taken,deaths:G.deaths,lastHome:G.lastHome,cap:P.cap,diff:G.diff,visited:G.visited,
    coins:G.coins,items:G.items,seals:G.seals,toppings:G.toppings,follower:G.follower,dayT:G.dayT,opts:G.opts,playT:G.playT,cleared:G.cleared,ngplus:G.ngplus,stats:G.stats,badges:G.badges||{},bestRush:G.bestRush,bestBoss:G.bestBoss||{},dayN:G.dayN||0,snack:G.snack||null,post:G.post||{},weather:G.weather||'clear',nextWeather:G.nextWeather||null,hat:G.hat||null,v:SAVE_VER,
    map:G.map.interior?G.mapName:G.lastHome.map,tx:G.map.interior?Math.floor((P.x+5)/T):G.lastHome.x,ty:G.map.interior?Math.floor((P.y+5)/T):G.lastHome.y};
  localStorage.setItem(saveKey(),JSON.stringify(d));G.hasSave=true;if(G.scene==='play'){G.savedT=G.t;if(!G.banner)tip('save','Progress saved. It saves at every door, chest and bed, or any time from PAUSE, SYSTEM, Save game.');}}catch(e){}}
const SAVE_VER=6;
function migrateSave(d){if(!d)return d;let v=d.v||3;if(v<4){d.badges=d.badges||{};if(d.stats){d.stats.kills=d.stats.kills||0;d.stats.coins=d.stats.coins||0;}v=4;}if(v<5){d.weather=d.weather||'clear';v=5;}if(v<6){d.hat=d.hat||null;v=6;}d.v=v;return d;}
function loadSave(){try{const d=migrateSave(JSON.parse(localStorage.getItem(saveKey())));if(!d||!d.flags)return false;
    Object.assign(G,{flags:d.flags,freed:d.freed,opened:d.opened,q:d.q||{},taken:d.taken||{},deaths:d.deaths||0,lastHome:d.lastHome,diff:d.diff||'normal',visited:d.visited||{},
      coins:d.coins||0,items:d.items||{frost:0,lamp:false,swordLv:1},seals:d.seals||0,toppings:d.toppings||null,follower:d.follower||null,dayT:d.dayT||2600,opts:d.opts||{timer:false,cooling:'normal'},playT:d.playT||0,cleared:!!d.cleared,ngplus:!!d.ngplus,stats:d.stats||{melts:{},causes:{},time:{}},badges:d.badges||{},weather:d.weather||'clear',nextWeather:d.nextWeather||null,bestBoss:d.bestBoss||{},dayN:d.dayN||0,snack:d.snack||null,post:d.post||{},hat:d.hat||null});G.puddles=null;P.cap=d.cap||1;
    G.saved={map:d.map,tx:d.tx,ty:d.ty};return true;}catch(e){return false;}}
function checkSave(){try{G.hasSave=!!localStorage.getItem(saveKey());const sv=JSON.parse(localStorage.getItem(saveKey()));G.savedCleared=!!(sv&&sv.cleared);}catch(e){G.hasSave=false;G.savedCleared=false;}}
function takenKey(o){return G.mapName+':'+o.x+','+o.y;}

