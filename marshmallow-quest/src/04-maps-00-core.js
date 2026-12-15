// ---------- map building ----------
function newMap(w,h,fill){return{w,h,t:Array.from({length:h},()=>Array(w).fill(fill)),objs:[],enemies:[],style:0,heat:1};}
function rect(m,x,y,w,h,ch){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(i>=0&&j>=0&&i<m.w&&j<m.h)m.t[j][i]=ch;}
function scatter(m,x,y,w,h,ch,n,rnd){for(let k=0;k<n;k++){const i=x+(rnd()*w|0),j=y+(rnd()*h|0);if(m.t[j][i]==='.')m.t[j][i]=ch;}}
function house(m,x,y,style,to){rect(m,x,y,3,3,'H');m.t[y+2][x+1]='p';m.objs.push({type:'house',x:x*T-8,y:y*T-8,style});m.objs.push({type:'warp',x:x+1,y:y+2,to,tx:5,ty:7,dir:1});}
function setTile(m,x,y,ch){m.t[y][x]=ch;}
// rails: every tile along a polyline joins the map's rail set; carts ride any connected rail tiles
function rail(m,pts){if(!m.rail)m.rail=new Set();for(let k=0;k<pts.length-1;k++){const [x0,y0]=pts[k],[x1,y1]=pts[k+1];const dx=Math.sign(x1-x0),dy=Math.sign(y1-y0);let x=x0,y=y0;m.rail.add(x+','+y);while(x!==x1||y!==y1){x+=dx;y+=dy;m.rail.add(x+','+y);}}}
function bushes(m,list,hidden){for(const[x,y]of list){const o={type:'bush',x,y};if(hidden&&hidden[x+','+y])o.hides=hidden[x+','+y];m.objs.push(o);}}

const MAPS={};
