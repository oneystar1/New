// ---------- update: enemies, hazards, heat ----------
const CAUSE_NAMES={regent:'Gull Regent',hail:'hailstone',train:'Licorice Express',drip:'toffee drip',chewy:'Sir Chewy',gull:'Sugar Gull',crumb:'Burnt Crumb',ovenlord:'Oven Lord',ember:'Ember lunge',blue:'blue flame',knight:'Torch Knight',candle:'Candle Knight',slime:'fire slime',bat:'fire bat',snail:'lava snail',toad:'Magma Toad',golem:'Coal Golem',beetle:'peppermint beetle',vine:'licorice vine',butler:'Gumdrop Butler',willo:'bog light',bogtoad:'Bog Toad',boss:'Pyre Lord'};
function hurtPlayer(amt,from,kb=3.5,cause){if(P.hurt||P.roll||P.carried||P.hop||P.vault)return;
  P.lastHurt={cause:cause||(from&&from.kind?CAUSE_NAMES[from.kind]:'fireball'),t:G.t};
  if(P.soggy)amt*=0.3;if(toastRatio()>0.5)amt*=0.6;if(assist('nodmg'))amt=0;
  if(hasTop('graham'))amt*=0.8;if(snackOn('caramel'))amt*=0.5;
  P.hurt=40;P.toast=Math.min(P.cap,P.toast+amt);audio.sfx('hurt');G.shake=5;if(navigator.vibrate)try{navigator.vibrate(40);}catch(e){}
  if(from){const a=Math.atan2(P.y+P.h/2-(from.y+from.h/2),P.x+P.w/2-(from.x+from.w/2));P.kb.x=Math.cos(a)*kb;P.kb.y=Math.sin(a)*kb;if(inTaffy()){P.kb.x=0;P.kb.y=0;}}}
function chill(amt,from){if(P.hurt||P.roll||P.carried||P.hop)return;if(G.items.mitten)amt*=0.3;if(assist('nodmg'))amt=0;P.hurt=40;P.cold=Math.min(1,P.cold+amt);P.lastHurt={cause:from&&from.kind?(from.kind==='marshal'?'Frost Marshal':from.kind==='icebat'?'icicle bat':from.kind==='hail'?'hailstone':'snow slime'):'icicle',t:G.t};audio.sfx('hurt');G.shake=4;
  if(from){const a=Math.atan2(P.y+P.h/2-(from.y+from.h/2),P.x+P.w/2-(from.x+from.w/2));P.kb.x=Math.cos(a)*3;P.kb.y=Math.sin(a)*3;}}
function target(e){if(G.F&&G.F.id==='bibi'&&!G.F.parked&&dist(e,G.F)<70)return G.F;return P;}
function leash(e,base){return e.path&&e.path.length?base*1.8:base;} // a chaser on a detour keeps chasing a bit farther
function wander(e){e.path=null;e.think--;if(e.think<0){e.think=40+Math.random()*60;const a=Math.random()*6.28;const go=Math.random()<0.7;e.vx=go?Math.cos(a)*e.speed*0.6:0;e.vy=go?Math.sin(a)*e.speed*0.6:0;}
  if((e.vx||e.vy)&&!moveEnt(e,e.vx,e.vy)){const a=Math.random()*6.28;e.vx=Math.cos(a)*e.speed*0.6;e.vy=Math.sin(a)*e.speed*0.6;e.think=30;}}
// A* over free tiles (Manhattan heuristic, binary heap); returns tile centres from the enemy to the target, or null
function findPath(si,sj,ti,tj,limit=1500){const m=G.map;if(ti<0||tj<0||ti>=m.w||tj>=m.h)return null;const idx=(i,j)=>j*m.w+i;const prev=new Map(),gs=new Map();const h=(i,j)=>Math.abs(i-ti)+Math.abs(j-tj);
  const heap=[];const push=(f,i,j)=>{heap.push([f,i,j]);let c=heap.length-1;while(c>0){const q=(c-1)>>1;if(heap[q][0]<=heap[c][0])break;[heap[q],heap[c]]=[heap[c],heap[q]];c=q;}};
  const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let c=0;for(;;){let l=c*2+1,r=l+1,s=c;if(l<heap.length&&heap[l][0]<heap[s][0])s=l;if(r<heap.length&&heap[r][0]<heap[s][0])s=r;if(s===c)break;[heap[s],heap[c]]=[heap[c],heap[s]];c=s;}}return top;};
  const s0=idx(si,sj);prev.set(s0,-1);gs.set(s0,0);push(h(si,sj),si,sj);let n=0;const near=tileFree(ti,tj)?0:1; // a target standing on a sign or in a doorway: stop beside it
  while(heap.length&&n++<limit){const [,i,j]=pop();const g=gs.get(idx(i,j));if(h(i,j)<=near){const out=[];let k=idx(i,j);while(k!==-1){out.push({x:(k%m.w)*T+T/2,y:Math.floor(k/m.w)*T+T/2});k=prev.get(k);}out.reverse();out.shift();return out;}
    for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const ni=i+a,nj=j+b;if(!tileFree(ni,nj))continue;const k=idx(ni,nj);if(gs.has(k)&&gs.get(k)<=g+1)continue;gs.set(k,g+1);prev.set(k,idx(i,j));push(g+1+h(ni,nj),ni,nj);}}
  return null;}
// next point to walk to when the straight line is blocked: a cached path, refreshed every half second
function pathWaypoint(e,tg){const si=Math.floor((e.x+e.w/2)/T),sj=Math.floor((e.y+e.h/2)/T),ti=Math.floor((tg.x+tg.w/2)/T),tj=Math.floor((tg.y+tg.h/2)/T);const to=ti+','+tj;
  if(!e.path||e.pathTo!==to||G.t-e.pathT>30){e.pathT=G.t;e.pathTo=to;e.path=findPath(si,sj,ti,tj);}
  if(!e.path)return null;while(e.path.length&&Math.abs(e.path[0].x-(e.x+e.w/2))<3&&Math.abs(e.path[0].y-(e.y+e.h/2))<3)e.path.shift();return e.path[0]||null;}
function chase(e,sp,tg){tg=tg||target(e);const a=Math.atan2(tg.y+tg.h/2-(e.y+e.h/2),tg.x+tg.w/2-(e.x+e.w/2));
  if(e.blocked>0){e.blocked--;moveEnt(e,Math.cos(e.bA)*sp,Math.sin(e.bA)*sp);return;}
  if(e.path&&e.path.length&&G.t-e.pathT<=30){const wp=pathWaypoint(e,tg);if(wp){const b=Math.atan2(wp.y-(e.y+e.h/2),wp.x-(e.x+e.w/2));if(moveEnt(e,Math.cos(b)*sp,Math.sin(b)*sp))return;}}
  const ox=e.x,oy=e.y;moveEnt(e,Math.cos(a)*sp,Math.sin(a)*sp);if(Math.hypot(e.x-ox,e.y-oy)>=sp*0.6)return;
  // straight line blocked by trees, rock or water (or only creeping along them): walk the tile grid around it
  const wp=pathWaypoint(e,tg);if(wp){const b=Math.atan2(wp.y-(e.y+e.h/2),wp.x-(e.x+e.w/2));if(moveEnt(e,Math.cos(b)*sp,Math.sin(b)*sp))return;}
  e.blocked=20;e.bA=a+(Math.random()<0.5?1:-1)*Math.PI/2;}
function updateEnemy(e){const tg=target(e);const d=dist(e,tg);e.st++;const calm=inSteam(e)||(fogHere()&&!e.boss&&!e.mini&&d>56); // in fog a monster only notices Puff up close
  const ignore=(e.kind==='ember'||e.kind==='blue')&&tg===P&&toastRatio()>0.6; // embers leave well-toasted marshmallows alone
  switch(e.kind){
    case 'ember':case 'blue':
      if(calm||ignore){wander(e);e.state='wander';break;}
      if(e.state==='wander'){wander(e);if(d<48){e.state='windup';e.st=0;}}
      else if(e.state==='windup'){if(e.st===1&&d<70&&e.kind==='ember')tip('ember','Embers shake before they lunge. Hit, then back off.');if(e.st>28){e.state='lunge';e.st=0;const a=Math.atan2(tg.y-e.y,tg.x-e.x);const k=2.2*(G.mapName==='overworld'&&nightAmount()>0.5?1.3:1);e.vx=Math.cos(a)*k;e.vy=Math.sin(a)*k;}}
      else if(e.state==='lunge'){if(!moveEnt(e,e.vx,e.vy)||e.st>16){e.state='cool';e.st=0;}}
      else if(e.state==='cool'){if(e.st>40){e.state=d<80?'windup':'wander';e.st=0;}if(d>24)chase(e,e.speed*0.5,tg);}break;
    case 'knight':
      if(calm){wander(e);e.state='wander';break;}
      if(e.state==='wander'){wander(e);if(d<90){e.state='chase';e.st=0;}}
      else if(e.state==='chase'){chase(e,e.speed,tg);if(d<26){e.state='windup';e.st=0;e.sw=tg.x+tg.w/2>e.x+e.w/2?1:-1;}else if(d>leash(e,120)){e.state='wander';}}
      else if(e.state==='windup'){if(e.st===1&&e.kind==='knight')tip('knight','Knights raise their sword before swinging. Roll past it, then strike.');if(e.st>22){e.state='swing';e.st=0;audio.sfx('sword',e);}}
      else if(e.state==='swing'){const sb=swingBox(e);if(e.st<10){if(overlap(sb,P))hurtPlayer(0.14,e,4,e.kind==='candle'?'Candle Knight sword':'knight sword');if(G.F&&overlap(sb,G.F))G.F.toast+=0.15;}if(e.st>18){e.state='chase';e.st=0;}}break;
    case 'candle':{ // patrols the gallery, relighting doused torches
      const outT=G.map.objs.filter(o=>o.type==='torch'&&o.out&&!o.big);let best=null,bd=1e9;for(const o of outT){const dd=Math.hypot(o.x*T-e.x,o.y*T-e.y);if(dd<bd){bd=dd;best=o;}}
      if(best&&!calm){const a=Math.atan2(best.y*T+4-e.y,best.x*T+3-e.x);if(bd>14)chase(e,e.speed,{x:best.x*T+3,y:best.y*T+3,w:10,h:10});else{best.out=false;puff(best.x*T+8,best.y*T,'#ffd23f',8);audio.sfx('sword');}}
      else if(d<60&&!calm)chase(e,e.speed*0.8,tg);else wander(e);break;}
    case 'slime':case 'snowslime':
      if(e.state==='wander'){if(e.st>50){e.state='hop';e.st=0;const a=d<100&&!calm?Math.atan2(tg.y-e.y,tg.x-e.x):Math.random()*6.28;e.vx=Math.cos(a)*1.4;e.vy=Math.sin(a)*1.4;}}
      else if(e.state==='hop'){e.z=Math.sin(e.st/22*Math.PI)*8;if(!moveEnt(e,e.vx,e.vy)){e.vx*=-0.5;e.vy*=-0.5;}if(e.st>22){e.state='wander';e.st=0;e.z=0;}}break;
    case 'wisp':{e.ang+=0.03;e.life++;
      if(e.state==='flare'){e.heat=1.4;e.radius=40;if(e.st>40){e.dead=20;e.gone=false;const tx=Math.floor((e.x+4)/T),ty=Math.floor((e.y+4)/T);G.map.objs.push({type:'coin',x:tx,y:ty,drop:G.t});G.map.objs.push({type:'coin',x:tx+1,y:ty,drop:G.t});}break;}
      e.x+=Math.cos(e.ang)*0.5+Math.sin(e.life/40)*0.3;e.y+=Math.sin(e.ang*1.3)*0.4;e.x=Math.max(16,Math.min(G.map.w*T-32,e.x));e.y=Math.max(16,Math.min(G.map.h*T-32,e.y));
      if(overlap(e,P)&&!P.roll){e.state='flare';e.st=0;hurtPlayer(0.12,e,2,'Will-o-Wisp');audio.sfx('douse',e);}
      if(nightAmount()<0.5||G.mapName!=='overworld'){e.dead=20;}break;}
    case 'bat':case 'icebat':case 'gull':{e.ang+=0.08;const carrying=P.carried===e;
      if(carrying){e.x+=Math.cos(e.ang)*1.6;e.y+=Math.sin(e.ang*1.7)*1.2;}
      else if(e.state==='wander'){const a=Math.atan2(tg.y-e.y,tg.x-e.x);e.x+=Math.cos(e.ang)*0.9+(d<110&&!calm?Math.cos(a)*0.25:0);e.y+=Math.sin(e.ang*1.7)*0.7+(d<110&&!calm?Math.sin(a)*0.25:0);
        if(d<70&&!calm&&(Math.abs(tg.x-e.x)<6||Math.abs(tg.y-e.y)<6)&&e.st>60){e.state='dive';e.st=0;const b=Math.atan2(tg.y-e.y,tg.x-e.x);e.vx=Math.cos(b)*2.6;e.vy=Math.sin(b)*2.6;}}
      else{e.x+=e.vx;e.y+=e.vy;if(e.st>22){e.state='wander';e.st=0;}}
      e.x=Math.max(16,Math.min(G.map.w*T-32,e.x));e.y=Math.max(16,Math.min(G.map.h*T-32,e.y));break;}
    case 'snail':
      if(d<leash(e,120)&&!calm)chase(e,e.speed,tg);else wander(e);
      if(e.st%34===0){G.patches.push({x:Math.floor((e.x+e.w/2)/T),y:Math.floor((e.y+e.h/2)/T),ttl:320});}break;
    case 'crab':{ // sidesteps, then pinches with a short horizontal dash
      if(calm){wander(e);e.state='wander';break;}
      if(e.state==='wander'){wander(e);if(d<80){e.state='side';e.st=0;}}
      else if(e.state==='side'){const dy=tg.y-e.y;const dx=tg.x-e.x;if(Math.abs(dy)>6)moveEnt(e,0,Math.sign(dy)*e.speed*0.8);else if(Math.abs(dx)>40)moveEnt(e,Math.sign(dx)*e.speed,0);else if(e.st>30){e.state='windup';e.st=0;e.sw=dx<0?-1:1;}if(d>140){e.state='wander';}}
      else if(e.state==='windup'){if(e.st>18){e.state='lunge';e.st=0;e.vx=e.sw*2.4;e.vy=0;}}
      else if(e.state==='lunge'){if(!moveEnt(e,e.vx,0)||e.st>14){e.state='side';e.st=0;}}break;}
    case 'beetle':{ // walks about, then curls up and rolls at Puff, bouncing off the canes; dizzy and soft after a roll
      if(e.state==='wander'){wander(e);e.face=e.vx<0?-1:e.vx>0?1:e.face;if(d<110&&!calm&&e.st>40){e.state='windup';e.st=0;e.vx=e.vy=0;}}
      else if(e.state==='windup'){if(e.st>20){e.state='roll';e.st=0;const a=Math.atan2(tg.y-e.y,tg.x-e.x);e.vx=Math.cos(a)*2.0;e.vy=Math.sin(a)*2.0;e.face=e.vx<0?-1:1;audio.sfx('roll');}}
      else if(e.state==='roll'){const ox=e.x,oy=e.y;moveEnt(e,e.vx,e.vy);if(Math.abs(e.x-ox)<Math.abs(e.vx)*0.5)e.vx=-e.vx;if(Math.abs(e.y-oy)<Math.abs(e.vy)*0.5)e.vy=-e.vy;if(e.st>55){e.state='dizzy';e.st=0;e.vx=e.vy=0;}}
      else if(e.state==='dizzy'){if(e.st>60){e.state='wander';e.st=0;}}
      break;}
    case 'vine':{ // hidden and harmless until Puff is close; rises, grabs for a moment, then rests in the open where it can be cut
      if(e.state==='hide'){e.harmless=true;if(d<42&&!calm&&!P.roll){e.state='rise';e.st=0;}}
      else if(e.state==='rise'){if(e.st>16){e.state='grab';e.st=0;e.harmless=false;audio.sfx('hit',e);}}
      else if(e.state==='grab'){if(overlap(e,P)&&!P.roll&&!P.hop&&!P.snared){P.snared=50;hurtPlayer(0.12,e,1,'licorice vine');tip('vine','Licorice vines hold you a moment. Roll past the leaves, or cut the vine while it rests.');}if(e.st>28){e.state='rest';e.st=0;e.harmless=true;}}
      else if(e.state==='rest'){if(e.st>70){e.state='hide';e.st=0;}}
      break;}
    case 'crumb':{ // rolls in straight lines across the cloud and turns back at every edge
      if(e.vx===0&&e.vy===0)e.vx=1.3;const nx=e.x+e.vx,ny=e.y+e.vy;const ci=Math.floor((nx+e.w/2)/T),cj=Math.floor((ny+e.h/2)/T);
      if(FALL.has(G.map.t[cj]?.[ci])||!moveEnt(e,e.vx,e.vy)){if(e.st>6){e.vx=-e.vx;e.vy=-e.vy;e.st=0;if(Math.random()<0.3){const t=e.vx;e.vx=e.vy;e.vy=t;}}}
      break;}
    case 'jelly':{e.ang+=0.05;
      if(G.flags.beaconLit&&G.mapName==='coast'&&nightAmount()>0.5){const lh=G.map.objs.find(o=>o.type==='lighthouse');if(lh){const lx=lh.x*T+16,ly=lh.y*T-40;const dd=Math.hypot(e.x-lx,e.y-ly);if(dd<150){const a=Math.atan2(e.y-ly,e.x-lx);e.x+=Math.cos(a)*e.speed*1.3;e.y+=Math.sin(a)*e.speed*1.3;e.x=Math.max(16,Math.min(G.map.w*T-32,e.x));e.y=Math.max(16,Math.min(G.map.h*T-32,e.y));break;}}} // jellies hate the lamp
      if(!calm&&d<90){const a=Math.atan2(tg.y-e.y,tg.x-e.x);e.x+=Math.cos(a)*e.speed;e.y+=Math.sin(a)*e.speed;}else{e.x+=Math.cos(e.ang)*0.4;e.y+=Math.sin(e.ang*1.3)*0.3;}
      e.x=Math.max(16,Math.min(G.map.w*T-32,e.x));e.y=Math.max(16,Math.min(G.map.h*T-32,e.y));break;}
    case 'tent':{if(e.st>30&&e.st<40&&overlap(e,P))hurtPlayer(0.15,e,3,'Kraken tentacle');if(e.st>80){e.dead=10;}break;}
    case 'kraken':{e.phase++;const p2=e.hp<=Math.ceil(e.maxhp/2);
      if(!e.sub){if(e.phase%260===200){e.sub=true;e.hurt=0;audio.sfx('splash');puff(e.x+11,e.y+10,'#8fc0ff',12);}
        if(e.phase%90===30&&!calm){for(let k=-1;k<=1;k++){const a=Math.atan2(tg.y-e.y,tg.x-e.x)+k*0.4;G.shots.push({x:e.x+11,y:e.y+10,vx:Math.cos(a)*1.4,vy:Math.sin(a)*1.4,life:120,ink:true});}audio.sfx('boss',e);}}
      else{if(e.phase%260===0){e.sub=false;audio.sfx('boss',e);}
        if(G.ngplus&&d<140&&!P.hop&&!P.carried&&!P.roll){const a=Math.atan2(e.y+10-(P.y+5),e.x+11-(P.x+5));moveEnt(P,Math.cos(a)*0.35,Math.sin(a)*0.35);if(G.t%30===0)tip('undertow','UNDERTOW: the submerged Kraken drags Puff toward the pool. Keep walking away.');} // NG+: an undertow pulls Puff in
        if(e.phase%(p2?40:60)===10){const n=p2?3:2;for(let k=0;k<n;k++){for(let tries=0;tries<8;tries++){const tx=Math.floor((tg.x+5)/T)+(Math.random()*5|0)-2,ty=Math.floor((tg.y+5)/T)+(Math.random()*5|0)-2;if(tileFree(tx,ty)){G.ents.push(mkEnemy({kind:'tent',x:tx,y:ty}));break;}}}}}
      break;}
    case 'ovenlord':{e.phase++;const p2=e.hp<=Math.ceil(e.maxhp/2);G.bossPhase=p2?2:1;const sp=e.speed*(p2?1.4:1);e.face=tg.x<e.x?-1:1;
      if(e.state==='wander'){if(e.st<70)chase(e,sp,tg);else{e.cycle++;e.state=e.cycle%3===0?'stomp':'bake';e.st=0;}}
      else if(e.state==='bake'){ // the door swings open and cinders spray in a loose fan
        if(e.st===20)audio.sfx('boss',e);if(e.st>20&&e.st<=(p2?80:60)&&e.st%(p2?8:12)===0&&!calm){const a=Math.atan2(tg.y-e.y,tg.x-e.x)+(Math.random()-0.5)*0.9;G.shots.push({x:e.x+10,y:e.y+10,vx:Math.cos(a)*1.7,vy:Math.sin(a)*1.7,life:100});}
        if(e.st>(p2?95:75)){e.state='wander';e.st=0;if(G.ngplus&&!calm){for(let k=0;k<8;k++){const b=k*Math.PI/4+0.4;G.shots.push({x:e.x+10,y:e.y+10,vx:Math.cos(b)*1.5,vy:Math.sin(b)*1.5,life:90});}audio.sfx('boss',e);G.shake=5;}}} // NG+: the door slams shut with a ring of cinders
      else if(e.state==='stomp'){ // winds up, charges, slams: a burning line crawls along the floor and a crumb shakes loose
        if(e.st===1)audio.sfx('charge',e);if(e.st===24){const a=Math.atan2(tg.y-e.y,tg.x-e.x);e.vx=Math.cos(a)*2.8;e.vy=Math.sin(a)*2.8;}
        else if(e.st>24&&e.st<60){if(!moveEnt(e,e.vx,e.vy))e.st=60;}
        else if(e.st===60){G.shake=8;audio.sfx('kill',e);const row=Math.min(G.map.h-2,Math.floor((e.y+e.h)/T));const cx0=Math.floor((e.x+e.w/2)/T);for(let i=1;i<G.map.w-1;i++){if(Math.abs(i-cx0)<=1)continue;if(G.map.t[row]?.[i]==='_')G.patches.push({x:i,y:row,ttl:150+Math.abs(i-cx0)*6});}
          if(G.ents.filter(x=>x.kind==='crumb'&&!x.dead).length<(p2?3:2))G.ents.push(mkEnemy({kind:'crumb',x:Math.max(2,Math.min(G.map.w-3,cx0+(e.face<0?2:-2))),y:Math.max(2,row-1)}));}
        else if(e.st>90){e.state='wander';e.st=0;}}
      if(p2&&e.phase%150===0&&!calm){const row=2+Math.floor(Math.random()*10);const gap=Math.floor((tg.x+5)/T);for(let i=2;i<G.map.w-2;i++){if(Math.abs(i-gap)<=1)continue;if(G.map.t[row]?.[i]==='_')G.patches.push({x:i,y:row,ttl:90+i*4});}}
      break;}
    case 'marshal':{e.phase++;const p2=e.hp<=Math.ceil(e.maxhp/2);const sp=e.speed*(p2?1.3:1);
      if(e.state==='wander'){if(d<150){if(e.phase%200<110)chase(e,sp,tg);else if(e.st>30){e.state=(e.phase%400<200)?'windup':'rain';e.st=0;}}else wander(e);}
      else if(e.state==='windup'){if(e.st>25){e.state='charge';e.st=0;const a=Math.atan2(tg.y-e.y,tg.x-e.x);e.vx=Math.cos(a)*2.6;e.vy=Math.sin(a)*2.6;audio.sfx('boss',e);}}
      else if(e.state==='charge'){if(!moveEnt(e,e.vx,e.vy)||e.st>34){e.state='wander';e.st=0;G.shake=4;if(G.ngplus&&!calm){for(let k=0;k<8;k++){const b=k*Math.PI/4;G.shots.push({x:e.x+8,y:e.y+8,vx:Math.cos(b)*1.5,vy:Math.sin(b)*1.5,life:90,ice:true});}audio.sfx('freeze');}}} // NG+: the charge ends in a frost nova
      else if(e.state==='rain'){if(e.st%10===0&&e.st<60){G.shots.push({x:tg.x-30+Math.random()*60,y:tg.y-90,vx:0,vy:1.6,life:80,ice:true});}if(e.st>70){e.state='wander';e.st=0;}}
      if(p2&&!e.spawned){e.spawned=true;for(const[x,y]of(G.gauntlet?[[29,5],[36,11]]:[[11,2],[19,2]]))G.ents.push(mkEnemy({kind:'snowslime',x,y}));}
      if(d<e.aura&&!P.frozen&&!G.items.mitten&&!assist('nodmg'))P.cold=Math.min(1,P.cold+0.002);break;}
    case 'toad':
      if(e.state==='wander'){if(e.st>45){e.state='hop';e.st=0;const a=Math.atan2(tg.y-e.y,tg.x-e.x);e.vx=Math.cos(a)*e.speed;e.vy=Math.sin(a)*e.speed;}
        if(e.st===20&&d<150&&!calm){for(let k=-1;k<=1;k++){const a=Math.atan2(tg.y-e.y,tg.x-e.x)+k*0.3;G.shots.push({x:e.x+8,y:e.y+4,vx:Math.cos(a)*1.5,vy:Math.sin(a)*1.5,life:110});}audio.sfx('boss',e);}}
      else if(e.state==='hop'){e.z=Math.sin(e.st/24*Math.PI)*10;if(!moveEnt(e,e.vx,e.vy)){e.vx=0;e.vy=0;}if(e.st>24){e.z=0;G.shake=3;
          if(G.ngplus&&!e.rehop){e.rehop=true;e.st=0;const a=Math.atan2(tg.y-e.y,tg.x-e.x);e.vx=Math.cos(a)*e.speed*1.2;e.vy=Math.sin(a)*e.speed*1.2;const tx=Math.floor((e.x+e.w/2)/T),ty=Math.floor((e.y+e.h)/T);if(G.map.t[ty]?.[tx]==='x')G.patches.push({x:tx,y:ty,ttl:120});audio.sfx('boss',e);} // NG+: a second, faster hop that leaves a hot patch
          else{e.rehop=false;e.state='wander';e.st=0;}}}break;
    case 'willo':{e.ang+=0.04;
      if(e.state==='flare'){e.heat=1.6;e.radius=44;e.harmless=false;if(e.st===1&&d<40&&!P.roll)hurtPlayer(0.1,e,1,'bog light');if(e.st>36){e.state='wander';e.st=0;e.heat=0;e.radius=0;e.harmless=true;}break;}
      const a=Math.atan2(P.y-e.y,P.x-e.x);const bob=Math.sin(e.ang*1.3)*0.3;
      if(!calm&&d<44){moveEnt(e,-Math.cos(a)*e.speed,-Math.sin(a)*e.speed+bob);} // it drifts just out of reach, deeper into the swamp
      else if(!calm&&d<130){moveEnt(e,Math.cos(a)*0.25,Math.sin(a)*0.25+bob);}
      else{moveEnt(e,Math.cos(e.ang)*0.4,Math.sin(e.ang*0.7)*0.3);}
      if(!calm&&inMud()&&d<60&&e.st>30&&!P.roll){e.state='flare';e.st=0;audio.sfx('douse',e);}                 // caught standing in the mud: the light turns on you
      break;}
    case 'train':{if(G.flags.trainDead)break;e.rt+=e.tspeed/T;if(e.rt>=1){e.rt=0;e.ri+=e.di;e.rj+=e.dj;const nx=railNext(e.ri,e.rj,e.di,e.dj);if(!nx)trainCrash(e);else{if(nx[0]!==e.di||nx[1]!==e.dj)audio.step('stone');e.di=nx[0];e.dj=nx[1];}}
      e.x=(e.ri+e.di*e.rt)*T-1;e.y=(e.rj+e.dj*e.rt)*T+1;e.face=e.di<0?-1:1;if(e.st%36===0)audio.step('stone');if(e.st%8===0)puff(e.x+(e.di<0?12:4),e.y-3,'#3c3c52',1);break;} // the express keeps to its loop; only a buffer stops it
    case 'drip':{if(!calm&&d<150&&e.st%100===60){G.shots.push({x:e.x+2,y:e.y+8,vx:0,vy:1.1,life:90,sticky:true});audio.sfx('push',e);}break;} // lets go of the ceiling when Puff is near
    case 'regent':{e.phase++;const p2=e.hp<=Math.ceil(e.maxhp/2);e.face=tg.x+5<e.x+e.w/2?-1:1;
      if(e.state==='circle'){e.ang+=0.035*(p2?1.4:1);const cx=tg.x+5+Math.cos(e.ang)*64,cy=tg.y+5+Math.sin(e.ang)*40-16;e.x+=(cx-e.x-e.w/2)*0.08;e.y+=(cy-e.y-e.h/2)*0.08;e.z=14;
        if(e.st>(p2?90:130)&&!calm){e.state='dive';e.st=0;e.dives=p2?3:2;const b=Math.atan2(tg.y+5-(e.y+e.h/2),tg.x+5-(e.x+e.w/2));e.vx=Math.cos(b)*3;e.vy=Math.sin(b)*3;audio.sfx('charge',e);}}
      else if(e.state==='dive'){e.x+=e.vx;e.y+=e.vy;e.z=Math.max(0,14-e.st*1.2);if(overlap(e,P)&&!P.hurt&&!P.roll)hurtPlayer(0.1,e,3,'Gull Regent');
        if(e.st>26){e.dives--;if(e.dives>0){e.st=0;const b=Math.atan2(tg.y+5-(e.y+e.h/2),tg.x+5-(e.x+e.w/2));e.vx=Math.cos(b)*3;e.vy=Math.sin(b)*3;}else{e.state='perch';e.st=0;e.vx=e.vy=0;e.z=0;audio.sfx('push',e);if(p2&&!calm){for(let k=0;k<6;k++){const a=k*Math.PI/3+e.phase/40;G.shots.push({x:e.x+e.w/2,y:e.y+e.h/2,vx:Math.cos(a)*1.3,vy:Math.sin(a)*1.3,life:90,who:'Gull Regent',crumb:true});}audio.sfx('boss',e);}}}} // it lands after its dives, and that is the only time it can be hit
      else if(e.state==='perch'){if(e.st>(p2?70:100)){e.state='circle';e.st=0;}}
      e.x=Math.max(8,Math.min(G.map.w*T-e.w-8,e.x));e.y=Math.max(8,Math.min(G.map.h*T-e.h-8,e.y));break;}
    case 'chewy':{e.phase++;const p2=e.hp<=Math.ceil(e.maxhp/2);e.face=tg.x<e.x?-1:1;const sp=e.speed*(p2?1.2:1);
      if(e.state==='wander'){if(calm)wander(e);else{chase(e,sp,tg);if(d<26){e.state='windup';e.st=0;e.sw=tg.x+tg.w/2>e.x+e.w/2?1:-1;}else if(e.st>(p2?70:110)&&d<150){e.state='pull';e.st=0;}}}
      else if(e.state==='windup'){if(e.st>20){e.state='swing';e.st=0;audio.sfx('sword',e);}}
      else if(e.state==='swing'){const sb=swingBox(e);if(e.st<10&&overlap(sb,P)&&!P.hurt&&!P.roll){P.snared=40;hurtPlayer(0.12,e,2,'Sir Chewy');}if(e.st>18){e.state='wander';e.st=0;if(p2)G.taffy.push({x:e.x-2,y:e.y+6,ttl:360});}} // late in the fight every swing leaves toffee on the floor
      else if(e.state==='pull'){if(e.st===16){const n=p2?5:3;for(let k=0;k<n;k++){const a=Math.atan2(tg.y-e.y,tg.x-e.x)+(k-(n-1)/2)*0.3;G.shots.push({x:e.x+5,y:e.y+6,vx:Math.cos(a)*1.5,vy:Math.sin(a)*1.5,life:100,sticky:true,who:'Sir Chewy'});}audio.sfx('boss',e);}if(e.st>36){e.state='wander';e.st=0;}}
      break;}
    case 'bogtoad':{const p2=e.hp<=Math.ceil(e.maxhp/2);e.face=tg.x<e.x?-1:1;
      if(e.state==='wander'){if(e.st>(p2?34:46)){e.state='hop';e.st=0;const a=Math.atan2(tg.y-e.y,tg.x-e.x);e.vx=Math.cos(a)*e.speed;e.vy=Math.sin(a)*e.speed;}
        if(e.st===18&&d<160&&!calm){for(let k=-1;k<=1;k++){const a=Math.atan2(tg.y-e.y,tg.x-e.x)+k*0.3;G.shots.push({x:e.x+8,y:e.y+4,vx:Math.cos(a)*1.4,vy:Math.sin(a)*1.4,life:110,mud:true});}audio.sfx('boss',e);}}
      else if(e.state==='hop'){e.z=Math.sin(e.st/24*Math.PI)*12;if(!moveEnt(e,e.vx,e.vy)){e.vx=0;e.vy=0;}
        if(e.st>24){e.z=0;G.shake=4;audio.sfx('push',e);if(G.ngplus)G.taffy.push({x:e.x+2,y:e.y+10,ttl:300,mud:true});if(p2){for(let k=0;k<6;k++){const a=k/6*Math.PI*2;G.shots.push({x:e.x+8,y:e.y+6,vx:Math.cos(a)*1.1,vy:Math.sin(a)*1.1,life:60,mud:true});}} // late in the fight every landing splashes a ring of mud
          e.state='wander';e.st=0;}}
      break;}
    case 'butler':{e.phase++;e.face=tg.x<e.x?-1:1;const p2=e.hp<=Math.ceil(e.maxhp/2);
      if(e.state==='wander'){if(!calm){const a=Math.atan2(tg.y-e.y,tg.x-e.x);if(d<56)moveEnt(e,-Math.cos(a)*e.speed,-Math.sin(a)*e.speed);else if(d>120)chase(e,e.speed,tg);else moveEnt(e,Math.cos(a+Math.PI/2)*e.speed*0.6,Math.sin(a+Math.PI/2)*e.speed*0.6);} // keeps a polite distance and circles
        if(!calm&&e.st>(p2?60:90)){e.state='windup';e.st=0;}}
      else if(e.state==='windup'){if(e.st>22){e.state='wander';e.st=0;const a=Math.atan2(tg.y+5-(e.y+8),tg.x+5-(e.x+7));for(let k=-1;k<=1;k++){const b=a+k*0.28;G.shots.push({x:e.x+7,y:e.y+6,vx:Math.cos(b)*1.6,vy:Math.sin(b)*1.6,life:100,gum:true});}audio.sfx('boss',e);
          if(p2){e.state='dash';e.st=0;e.vx=Math.cos(a)*2.6;e.vy=Math.sin(a)*2.6;}}} // a tray of gumdrops; late in the fight he follows it with the dessert cart
      else if(e.state==='dash'){const ox=e.x,oy=e.y;moveEnt(e,e.vx,e.vy);if(Math.hypot(e.x-ox,e.y-oy)<0.6*Math.hypot(e.vx,e.vy)||e.st>26){e.state='wander';e.st=30;}}
      break;}
    case 'golem':{e.phase++;e.face=tg.x<e.x?-1:1;const p2=e.hp<=Math.ceil(e.maxhp/2);
      if(e.state==='wander'){if(d<140&&!calm){if(e.st>(p2?35:55)){e.state='windup';e.st=0;}else chase(e,e.speed,tg);}else wander(e);}
      else if(e.state==='windup'){if(e.st>30){e.state='charge';e.st=0;const a=Math.atan2(tg.y+5-(e.y+9),tg.x+5-(e.x+9));e.vx=Math.cos(a)*2.4;e.vy=Math.sin(a)*2.4;audio.sfx('boss',e);}}
      else if(e.state==='charge'){const ox=e.x,oy=e.y;moveEnt(e,e.vx,e.vy);const moved=Math.hypot(e.x-ox,e.y-oy)>0.6*Math.hypot(e.vx,e.vy); // a slide along a wall counts as stoppedif(G.ngplus&&e.st%5===0){const tx=Math.floor((e.x+e.w/2)/T),ty=Math.floor((e.y+e.h)/T);if(G.map.t[ty]?.[tx]==='x')G.patches.push({x:tx,y:ty,ttl:90});} // NG+: the charge leaves a burning trail
        if(!moved){e.state='stun';e.st=0;G.shake=6;audio.sfx('hit',e);puff(e.x+9,e.y+9,'#a8a8c4',10);if(p2&&!calm){for(let k=0;k<4;k++){const b=k*Math.PI/2+Math.PI/4;G.shots.push({x:e.x+9,y:e.y+9,vx:Math.cos(b)*1.3,vy:Math.sin(b)*1.3,life:70});}}} // a wall stops it cold; late in the fight the impact throws coals
        else if(e.st>50){e.state='wander';e.st=0;}}
      else if(e.state==='stun'){if(e.st>(G.ngplus?70:110)){e.state='wander';e.st=0;}}
      break;}
    case 'boss':{e.phase++;const a=Math.atan2(tg.y-e.y,tg.x-e.x);const p2=e.hp<=Math.ceil(e.maxhp/2);G.bossPhase=p2?2:1;const sp=e.speed*(p2?1.35:1);
      if(e.phase%180<100){chase(e,sp,tg);}
      else{moveEnt(e,Math.cos(a+Math.PI/2)*sp,Math.sin(a+Math.PI/2)*sp);
        if(e.phase%30===0&&!calm){for(let k=-1;k<=1;k++){const b=a+k*0.35;G.shots.push({x:e.x+8,y:e.y+8,vx:Math.cos(b)*1.6,vy:Math.sin(b)*1.6,life:120});}audio.sfx('boss',e);}}
      if(p2&&!e.p2Started){e.p2Started=true;if(!G.gauntlet&&G.mapName==='castle'){throneRing(true);G.banner={title:'PYRE LORD',text:'"ENOUGH. Let the floor itself burn!"',t:180};G.shake=12;audio.sfx('boss');for(const[x,y]of[[15,3],[24,3]])G.ents.push(mkEnemy({kind:'ember',x,y}));}}
      if(G.ngplus&&e.phase%300<36&&e.phase%3===0&&!calm){const b=(e.phase%300)/36*Math.PI*2+e.phase/50;G.shots.push({x:e.x+8,y:e.y+8,vx:Math.cos(b)*1.5,vy:Math.sin(b)*1.5,life:130});} // NG+: a spiral of fire every few seconds
      if(p2&&e.phase%150===0&&!calm){G.meteors.push({x:P.x+5,y:P.y+5,t:55});audio.sfx('charge',e);}
      if(p2&&e.phase%420===210&&!G.gauntlet&&G.mapName==='castle'&&!G.banner){const KL=['"Puff! Mind the floor!"','"The spear, Puff! Douse him!"','"We believe in you, little one!"'];G.banner={title:'KING MALLOW',text:KL[(e.kingSaid=(e.kingSaid||0)+1)%KL.length],t:180};}
      if(p2){if(e.phase%120===0){for(let k=0;k<8;k++){const b=k*Math.PI/4+e.phase/50;G.shots.push({x:e.x+8,y:e.y+8,vx:Math.cos(b)*1.3,vy:Math.sin(b)*1.3,life:140});}audio.sfx('boss');G.shake=6;}
        if(e.phase%240===0&&G.ents.filter(x=>x.kind==='ember'&&!x.dead).length<3){G.ents.push(mkEnemy({kind:'ember',x:Math.floor(e.x/T),y:Math.floor(e.y/T)+1}));}}
      break;}
  }}
// any lit fire in view keeps Puff from cooling down
function fireOnScreen(){const cx=G.cam.x-16,cy=G.cam.y-16,cw=W+32,ch=H+32;const inView=(x,y)=>x>=cx&&x<cx+cw&&y>=cy&&y<cy+ch;
  for(const e of G.ents){if(e.type==='enemy'&&!e.dead&&(e.flame||e.blue||e.boss||e.mini)&&inView(e.x,e.y))return true;}
  for(const o of G.map.objs){if(((o.type==='torch'&&!o.out)||(o.type==='firegate'&&!G.flags[o.id])||(o.type==='buddy'&&o.cage==='fire'&&!G.freed[o.id])||(o.type==='vent'&&o.on)||o.type==='campfire'||o.type==='curtain')&&inView(o.x*T,o.y*T))return true;}
  for(const p of G.patches)if(inView(p.x*T,p.y*T))return true;
  const i0=Math.max(0,Math.floor(cx/T)),j0=Math.max(0,Math.floor(cy/T));for(let j=j0;j<j0+16&&j<G.map.h;j++)for(let i=i0;i<i0+19&&i<G.map.w;i++){if(G.map.t[j][i]==='L'&&!(G.frozen[i+','+j]>0))return true;}
  return false;}
function swingBox(e){const r=14;return e.sw>0?{x:e.x+e.w-2,y:e.y-4,w:r,h:e.h+8}:{x:e.x-r+2,y:e.y-4,w:r,h:e.h+8};}
function nearLava(x,y){const i=Math.floor(x/T),j=Math.floor(y/T);for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)if(G.map.t[j+b]?.[i+a]==='L')return true;return false;}
function trainCrash(e){G.shake=10;audio.sfx('kill',e);puff(e.x+9,e.y+7,'#ffd23f',16);G.hitstop=6;e.hp--;e.hurt=30;e.flash=8;
  const bf=G.map.objs.find(o=>o.type==='buffer'&&Math.abs(o.x-e.ri)+Math.abs(o.y-e.rj)===1);if(bf){G.flags['lever_'+bf.lever]=false;G.flags['jam_'+bf.lever]=true;} // the impact throws the switch back and jams it
  if(e.hp<=0){e.dead=60;G.flags.trainDead=true;G.flags.bossFight=false;audio.play('cave');say(["The Licorice Express hits the last buffer with a sound like a dropped piano, folds in half, and sighs steam from every seam.","On the island in the middle of the loop, a chest rattles open."]);saveGame();return;}
  e.di=-e.di;e.dj=-e.dj;e.rt=0;e.tspeed*=1.3;G.banner={title:'CRASH!',text:e.hp+' buffer'+(e.hp===1?'':'s')+' to go. It comes back faster.',t:120};
  let n=0;for(const[a,b]of[[-1,0],[1,0],[0,1],[0,-1],[-1,1],[1,1],[-2,0],[2,0]]){if(n>=2)break;const tx=e.ri+a,ty=e.rj+b;if(tileFree(tx,ty)&&!railHas(tx,ty)){G.ents.push(mkEnemy({kind:'ember',x:tx,y:ty}));n++;}}} // sparks shaken loose
function onTaffyEnt(e){if(FLYERS.has(e.kind)||e.chewy||e.z>0)return false;const ch=G.map.t[Math.floor((e.y+e.h-2)/T)]?.[Math.floor((e.x+e.w/2)/T)];return ch==='T';} // toffee floor slows walkers; Sir Chewy is made of the stuff
function updateEnemies(){
  for(const e of G.ents){if(e.type!=='enemy')continue;
    if(e.flash)e.flash--;
    e.speed=e.baseSpeed*(assist('slow')?0.7:1)*(inGoo(e)?0.4:1)*(onTaffyEnt(e)?0.5:1)*(e.kind==='ember'&&G.mapName==='overworld'&&nightAmount()>0.5?1.3:1)*(rainHere()&&e.flame?0.8:1);
    if(e.dead){e.dead--;if(e.dead<=0){e.gone=true;if(!e.tent)bump('kills');if(!e.boss&&!e.mini&&!e.tent){const tx=Math.floor((e.x+e.w/2)/T),ty=Math.floor((e.y+e.h/2)/T);const r=Math.random();
        if(e.elite)G.map.objs.push({type:'coin',x:tx,y:ty,drop:G.t});
        const night=G.mapName==='overworld'&&nightAmount()>0.5;if(r<0.1&&!e.sureCoin)G.map.objs.push({type:'jar',x:tx,y:ty,drop:G.t});else if(e.sureCoin||r<(night?0.8:0.6)+(hasTop('gold')?0.2:0)+(snackOn('lucky')?0.25:0))G.map.objs.push({type:'coin',x:tx,y:ty,drop:G.t});
        if((e.kind==='ember'||e.kind==='blue')&&nearLava(e.x+5,e.y+5))G.ash.push({x:e.x,y:e.y,t:0,kind:e.kind});}}continue;}
    if(e.pinned>0){e.pinned--;if(e.pinned%8===0)puff(e.x+5,e.y,'#8fc0ff',1);continue;}
    if(e.hurt){e.hurt--;moveEnt(e,e.vx,e.vy);e.vx*=0.8;e.vy*=0.8;continue;}
    const px=e.x;updateEnemy(e);const mdx=e.x-px;if(Math.abs(mdx)>0.15)e.face=mdx<0?-1:1;if((e.state==='windup'||e.state==='swing')&&e.sw)e.face=e.sw;if(e.kind==='knight'&&e.state==='chase'){const tgx=target(e).x;e.face=tgx<e.x?-1:1;}
    if(!e.wisp&&!e.tent&&!e.harmless&&!(e.boss3&&e.sub)&&overlap(e,P)&&!((e.kind==='slime'||e.kind==='snowslime')&&e.z>3)&&P.carried!==e){if(e.cold)chill(e.cold,e);else hurtPlayer(e.boss?0.25:e.mini?0.2:0.15,e);}
    if(G.F&&!G.F.parked&&overlap(e,G.F)&&G.t%20===0)G.F.toast+=0.2;
  }
  G.ents=G.ents.filter(e=>!e.gone);
  if(G.pruneDrops){G.pruneDrops=false;G.map.objs=G.map.objs.filter(o=>!o.got);}
  // ash left near lava reignites unless stepped on
  for(const a of G.ash){a.t++;if(!a.gone&&a.t>240){a.gone=true;G.ents.push(mkEnemy({kind:a.kind,x:Math.floor((a.x+5)/T),y:Math.floor((a.y+5)/T)}));puff(a.x+5,a.y+5,'#ff8c1a',10);}}
  G.ash=G.ash.filter(a=>!a.gone);
  for(const o of G.map.objs){if(o.type==='torch'&&!o.out&&o.shoot){
      if(G.t%(o.shoot===1?90:130)===0&&dist({x:o.x*T,y:o.y*T,w:16,h:16},P)<140){const a=Math.atan2(P.y-o.y*T,P.x-o.x*T);G.shots.push({x:o.x*T+5,y:o.y*T+2,vx:Math.cos(a)*1.3,vy:Math.sin(a)*1.3,life:150});}}
    if(o.type==='vent'){o.on=((G.t+o.phase)%120)<70;o.warn=!o.on&&((G.t+o.phase)%120)>=100;if(o.on&&overlap({x:o.x*T+2,y:o.y*T+2,w:12,h:12},P))hurtPlayer(0.16,null,3.5,'fire vent');}
    if(o.type==='curtain'&&toastRatio()<0.5&&overlap({x:o.x*T,y:o.y*T-4,w:o.w*T,h:20},P))hurtPlayer(0.12,{x:o.x*T+o.w*8-5,y:o.y*T-5,w:10,h:10},3,'flame curtain');}
  for(const p of G.patches){p.ttl--;if(p.ttl>0&&overlap({x:p.x*T+3,y:p.y*T+3,w:10,h:10},P))hurtPlayer((hasFollower('fluff')?0.05:0.1)*(G.items.mitt?0.5:1),null,1.5,'burning trail');}
  G.patches=G.patches.filter(p=>p.ttl>0);updateMeteors();
  for(const s of G.shots){s.x+=s.vx;s.y+=s.vy;s.life--;const sch=G.map.t[Math.floor((s.y+3)/T)]?.[Math.floor((s.x+3)/T)];if(solidAt(s.x+3,s.y+3)&&!G.map.solidObj[Math.floor((s.x+3)/T)+','+Math.floor((s.y+3)/T)]&&!(s.ink&&sch==='~'))s.life=0; // ink flies over the Kraken's pool
    const sb={x:s.x,y:s.y,w:6,h:6};
    if(P.atk&&P.atkType==='spear'&&overlap(attackBox(),sb)){s.life=0;puff(s.x+3,s.y+3,'#9cc8ff',4);audio.sfx('douse');continue;}
    if(overlap(sb,P)&&!P.hurt&&!P.roll){s.life=0;if(s.ice)chill(0.2,s);else if(s.ink){G.ink=120;hurtPlayer(0.06,s,1,'Kraken ink');}else if(s.gum){P.snared=45;hurtPlayer(0.08,s,1,'Gumdrop Butler');}else if(s.sticky){P.snared=50;hurtPlayer(0.05,s,1,s.who||'toffee drip');}else if(s.mud){P.snared=60;hurtPlayer(0.06,s,1,'Bog Toad');}else if(s.who)hurtPlayer(0.08,s,2,s.who);else hurtPlayer(0.12,s,2);}
    if(G.F&&!G.F.parked&&overlap(sb,G.F)){s.life=0;G.F.toast+=0.1;}}
  G.shots=G.shots.filter(s=>s.life>0);
  // radiant heat
  let heat=0;const lavaMul=(hasFollower('fluff')?0.5:1)*(G.items.mitt?0.5:1)*(hasTop('coal')?0.5:1);
  let topSrc=null,topH=0;const addH=(h,name)=>{heat+=h;if(h>topH){topH=h;topSrc=name;}};
  for(const e of G.ents){if(e.type!=='enemy'||e.dead)continue;if(e.boss&&P.bossCool>0)continue;const d=dist(e,P);if(d<e.radius)addH(e.heat*(1-d/e.radius)*(rainHere()?0.6:1),CAUSE_NAMES[e.kind]+' heat');}
  for(const o of G.map.objs){if((o.type==='torch'&&!o.out)||(o.type==='firegate'&&!G.flags[o.id])||(o.type==='buddy'&&o.cage==='fire'&&!G.freed[o.id])||(o.type==='vent'&&o.on)||o.type==='campfire'||(o.type==='curtain'&&toastRatio()>=0.5)){
    const d=dist({x:o.x*T,y:o.y*T,w:(o.w||1)*T,h:T},P);if(d<28)addH(0.6*(1-d/28),o.type==='torch'?'torch heat':o.type==='vent'?'fire vent':o.type==='campfire'?'campfire':o.type==='curtain'?'flame curtain':'flame cage');}}
  for(const p of G.patches){const d=dist({x:p.x*T,y:p.y*T,w:T,h:T},P);if(d<22)addH(0.5*(1-d/22)*lavaMul,'burning trail');}
  const ci=Math.floor((P.x+P.w/2)/T),cj=Math.floor((P.y+P.h/2)/T);
  for(let j=cj-1;j<=cj+1;j++)for(let i=ci-1;i<=ci+1;i++){if(j>=0&&i>=0&&j<G.map.h&&i<G.map.w&&G.map.t[j][i]==='L'&&!(G.frozen[i+','+j]>0))addH(0.5*lavaMul,'lava');}
  if(inMud())addH(0.18*lavaMul,'warm mud');
  if(heat>0)P.heatSrc=topSrc;
  heat*=G.map.heat*(hard()?1.4:easy()?0.7:1);
  if(P.soggy||P.carried||P.hop||P.ride)heat=0;
  if(G.map.cold){if(G.items.mitten||snackOn('mintleaf'))P.cold=Math.max(0,P.cold-0.02);else if(heat>0)P.cold=Math.max(0,P.cold-0.012);else if(!assist('nodmg'))P.cold=Math.min(1,P.cold+0.0012*(hasTop('mint')?0.5:1)*(assist('cool')?0.5:1)*(blizzardHere()?1.6:1));
    P.toast=Math.max(0,P.toast-0.01);if(heat>0)heat*=0.15;
    if(P.cold>=1&&!P.frozen){P.frozen=true;audio.sfx('freeze');tip('frozen','FROZEN STIFF: half speed, no rolling. Get to a campfire to thaw.');}if(P.frozen&&P.cold<0.6)P.frozen=false;}
  else{P.cold=Math.max(0,P.cold-0.02);P.frozen=false;}
  if(heat>0){if(!assist('nodmg'))P.toast=Math.min(P.cap,P.toast+heat*0.0022);P.heating=true;}
  else{P.heating=false;if(G.opts.cooling!=='jars'||G.map.interior){ // toast always cools: slowly with fire in view, faster when the screen is clear, fastest indoors; a fresh hit pauses it
      const recent=P.lastHurt&&G.t-P.lastHurt.t<120;const rate=G.map.interior?0.004:recent?0:(G.fireNear&&!easy()?0.00015:0.0004);P.toast=Math.max(0,P.toast-rate*(G.flags.charm?2:1)*(hasTop('honey')?1.5:1)*(assist('cool')?3:1));}}
  if(G.t%10===0)G.fireNear=fireOnScreen();
  audio.sizzle(P.heating?0.4+heat*0.3:0);audio.drone(toastRatio()>0.6?(toastRatio()-0.6)/0.4:0);
  G.alert=G.ents.some(e=>e.type==='enemy'&&!e.dead&&dist(e,P)<110&&(e.boss||e.mini||e.state==='windup'||e.state==='lunge'||e.state==='dive'||e.state==='swing'));
  if(P.toast>=P.cap&&!P.melting){
    if((hasFollower('dot')||easy())&&!P.dotUsed){P.dotUsed=true;P.toast=P.cap*0.3;P.hurt=60;audio.sfx('glaze');puff(P.x+5,P.y+5,'#ffb6d9',14);say(["Dot smashes her spare jar over Puff just in time! 'That was my only one, so be careful!'"],null,'Dot');}
    else{P.melting=90;audio.sfx('melt');audio.sizzle(0);recordMelt();if(navigator.vibrate)try{navigator.vibrate([60,40,120]);}catch(e){}}}
  updateFollower();updateAmbience();
}
function updateAmbience(){const m=G.map;const cx=G.cam.x,cy=G.cam.y;
  // Will-o'-Wisps drift over the pond and woods after dark
  if(G.mapName==='overworld'&&nightAmount()>0.5&&G.t%240===0&&G.ents.filter(e=>e.wisp&&!e.dead).length<4){const spots=[[10,34],[14,41],[20,30],[30,26],[8,20],[36,18]];const s=spots[Math.random()*spots.length|0];G.ents.push(mkEnemy({kind:'wisp',x:s[0],y:s[1]}));}
  if(G.mapName==='overworld'&&cy<40*T&&G.t%14===0){const k=Math.random()*3|0;G.amb.push({kind:'leaf',s:k,x:cx+Math.random()*W,y:cy-8,vx:0.3+Math.random()*0.4,vy:0.35+Math.random()*0.3,life:400,ph:Math.random()*6});}
  if(G.map.wind&&G.t%2===0){for(const w of G.map.wind){const st=windStrength(w);if(st<0.1||Math.random()>st*0.6)continue;G.amb.push({kind:'gust',x:w.x*T+Math.random()*w.w*T,y:w.y*T+Math.random()*w.h*T,vx:w.dx*(1.5+st*2.5),vy:w.dy*(1.5+st*2.5),life:18+Math.random()*12,ph:0});}}
  if(G.mapName==='sky'&&G.t%12===0){G.amb.push({kind:'snow',x:cx-8,y:cy+Math.random()*(H-HUD),vx:0.8+Math.random()*0.5,vy:0.05,life:400,ph:Math.random()*6});}
  if((G.mapName==='peaks')&&G.t%6===0){G.amb.push({kind:'snow',x:cx+Math.random()*W,y:cy-6,vx:0.2,vy:0.5+Math.random()*0.4,life:500,ph:Math.random()*6});}
  if(G.mapName==='castle'&&G.t%10===0){G.amb.push({kind:'dust',x:cx+Math.random()*W,y:cy+Math.random()*(H-HUD),vx:(Math.random()-0.5)*0.1,vy:-0.05-Math.random()*0.08,life:300,ph:Math.random()*6});}
  if(G.t%6===0){const i0=Math.floor(cx/T),j0=Math.floor(cy/T);for(let j=j0;j<j0+13;j++)for(let i=i0;i<i0+17;i++){if(m.t[j]?.[i]==='L'&&!(G.frozen[i+','+j]>0)&&Math.random()<0.08)G.amb.push({kind:'heat',x:i*T+Math.random()*16,y:j*T+8,vx:0,vy:-0.4,life:40,ph:Math.random()*6});}}
  for(const a of G.amb){a.life--;a.ph+=0.05;a.x+=a.vx+(a.kind==='leaf'?Math.sin(a.ph)*0.4:a.kind==='snow'?Math.sin(a.ph*1.5)*0.5:a.kind==='heat'?Math.sin(a.ph*3)*0.3:0);a.y+=a.vy;}
  G.amb=G.amb.filter(a=>a.life>0&&a.y<cy+H&&a.y>cy-20);if(G.amb.length>80)G.amb.splice(0,G.amb.length-80);}
function areaName(){return G.mapName==='dream'?'the Dream Oven':(G.map.interior&&G.mapName!=='manor')?'Village':G.mapName==='overworld'?(P.y>40*T?'Village':'Woods'):G.map.name;}
function recordMelt(){const cause=(P.lastHurt&&G.t-P.lastHurt.t<90)?P.lastHurt.cause:(P.heatSrc||'heat');const area=areaName();G.stats=G.stats||{melts:{},causes:{},time:{}};
  G.stats.melts[area]=(G.stats.melts[area]||0)+1;G.stats.causes[cause]=(G.stats.causes[cause]||0)+1;G.lastMelt={cause,area};}
function updateMelt(){P.melting--;if(P.melting<=0){P.melting=0;P.toast=0;G.deaths++;G.flags.bossFight=false;G.gauntlet=null;
  const inDungeon=G.checkpoint&&G.checkpoint.map===G.mapName;const cp=inDungeon?G.checkpoint:G.lastHome;
  startFade(()=>{P.hurt=60;loadMap(cp.map,cp.x,cp.y,inDungeon?1:0);const lm=G.lastMelt||{};say([`Melted by ${lm.cause||'heat'} in ${lm.area||'the wild'}. `+(inDungeon?"Puff oozed back to the entrance, where a cool breeze firmed him up. Try again!":"A fresh coat of glaze put Puff back together. Try again!")]);saveGame();});}}

