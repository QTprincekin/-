import {resolveSafeRegions,centeredBand,isPointInteractive} from './safe-layout.js';
export function studio(canvas){
let c=canvas.getContext('2d');
// Fixed-size sprite cache per scene. Keep direct vector drawing on unsupported hosts.
const sprites=new Map();
let cacheOK=typeof document!=='undefined'&&typeof c.drawImage==='function';
function sprite(key,x,y,w,h,draw,scale=2){
 if(!cacheOK){draw();return}
 const main=c;
 try{
  let img=sprites.get(key);
  if(!img){
   img=document.createElement('canvas');
   if(!img||img===canvas)throw Error('No secondary canvas');
   img.width=w*scale;img.height=h*scale;
   const ctx=img.getContext('2d');
   if(!ctx||ctx===main)throw Error('No secondary context');
   c=ctx;c.setTransform(scale,0,0,scale,-x*scale,-y*scale);
   c.lineJoin=c.lineCap='round';
   draw();c=main;sprites.set(key,img)
  }
  main.drawImage(img,x,y,w,h)
 }catch{
  c=main;cacheOK=false;sprites.clear();draw()
 }
}
const ink='#18203a',sun='#ffdb34',red='#ff5143',mint='#44efd2',white='#fffef2';
const {sin,cos,abs,min,max,PI}=Math,clamp=(v,l,h)=>min(h,max(l,v));
function paint(f,s,w=3){if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}}
function rect(x,y,w,h,r,f,s,b){c.beginPath();c.roundRect(x,y,w,h,r);paint(f,s,b)}
function oval(x,y,w,h,f,s,b){c.beginPath();c.ellipse(x,y,w,h,0,0,2*PI);paint(f,s,b)}
function path(a,f,s,w){c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);if(f)c.closePath();paint(f,s,w)}
function line(a,s=ink,w=3){path(a,null,s,w)}
function at(x,y,z,fn,r=0){c.save();c.translate(x,y);c.rotate(r);c.scale(z,z);fn();c.restore()}
function label(t,x,y,n,f=white,b=0,s=ink){
 c.font='1000 '+n+'px "Microsoft YaHei",sans-serif';c.textAlign='center';c.textBaseline='middle';
 if(b){c.strokeStyle=s;c.lineWidth=b;c.strokeText(t,x,y)}
 c.fillStyle=f;c.fillText(t,x,y);if(quality&&racing)return;c.lineWidth=n*.032;c.strokeStyle=f;c.strokeText(t,x,y)
}
function bolt(x,y,z,f=sun){at(x,y,z,()=>path([-2,-18,12,-18,3,-4,13,-4,-8,20,-4,5,-14,5],f,ink,3))}
function stripes(x,y,n,size){for(let i=0;i<n;i++)for(let j=0;j<2;j++)rect(x+i*size,y+j*size,size+.4,size+.4,0,(i+j)%2?ink:white)}
const look=[['大黄',sun,42,56],['红豆',red,40,36],['薄荷',mint,57,57],['芋泥','#be94ff',30,73],['蓝胖','#5faaff',74,39],['桃桃','#ff91b6',48,48]];
let time=0;
function plug(x,y,z,r=0){at(x,y,z,()=>sprite("plug",-11,-16,22,32,()=>{rect(-4,-12,8,9,2,white,ink,2);rect(-7,-6,14,15,3,sun,ink,2);line([0,8,0,12],ink,4)},3),r)}
function wire(x,y,z){at(x,y,z,()=>{
 for(const col of [ink,sun]){c.beginPath();c.moveTo(-15,-12);c.bezierCurveTo(-32,26,18,24,9,3);c.bezierCurveTo(2,-11,-20,12,5,15);c.quadraticCurveTo(21,16,17,-11);paint(null,col,col===ink?8:3)}
 plug(-15,-14,.93,.15);plug(17,-12,.92,-.2)
})}

let W,H,floorY,region;

let biome=0;
const paths=[
[[-1200,0],[450,0],[1190,242],[1480,252],[2110,63],[2850,335],[3510,95],[3940,36],[4560,273],[4860,275],[5400,57],[5900,207],[6550,16],[7250,340],[8100,134],[8630,282],[9300,285],[11000,285]],
[[-1200,0],[500,0],[880,96],[1340,32],[1830,210],[2290,30],[2700,195],[3300,175],[3810,5],[4420,196],[4780,198],[5170,48],[5710,254],[6300,74],[6890,298],[7530,73],[8150,170],[8440,24],[8950,115],[11000,115]]];
let descentRoute;
function terrain(id){
 biome=id;
 if(id===1){
  descentRoute=[[-1200,0],[430,0],[1110,158],[1620,42],[1830,42],[2740,427],[3060,430],[3980,123],[4550,25],[5460,438],[5790,442],[6590,177],[7280,255],[10500,255]];return
 }
 const map=biome?paths[biome-1]:classic;
 descentRoute=[...map.filter(([x])=>x<3920),[4570,23],[4760,19],[5670,440],[5960,443],[6740,biome===1?176:159],...map.filter(([x])=>x>6870&&x<7800)];
 if(id===2)descentRoute.push([8050,210],[8580,182],[9240,182],[9740,242],[10300,65],[10800,56],[11710,465],[12040,467],[12700,254],[13200,166],[13860,166],[14410,226],[15000,96],[15550,223],[18000,223]);
 else descentRoute.push([7920,69],[8450,273],[9050,159],[9690,257],[12500,257])
}
const classic=[[-1100,0],[430,0],[1040,180],[1500,60],[2030,220],[2590,-10],[3200,270],[3680,215],[4100,60],[4700,165],[5100,80],[5600,260],[6280,5],[6930,300],[7550,130],[7800,110],[8440,280],[8900,245],[11000,245]];
function ground(x){
 let hills=descentRoute||(biome?paths[biome-1]:classic);
 for(let i=1;i<hills.length;i++){
 let [b,v]=hills[i];if(x>b)continue;
 let [a,u]=hills[i-1];return u+(v-u)*(.5-.5*cos(PI*clamp((x-a)/(b-a),0,1)))
 }return 245
}
const slope=x=>(ground(x+3)-ground(x-3))/6;

// Local coordinates at the feet; legs pedal separately from the tumbling shell.
function shoe(f){sprite("shoe"+f,-13,-10,33,20,()=>shoeArt(f),3)}
function shoeArt(f){rect(-9,-7,25,13,6,f,ink,2.7);line([-6,2,13,2],ink,1.9);line([1,-6,3,-3],ink,1.6)}
// Plugs live in shell coordinates, so the socket follows a flip or squash.
function cord(draw){
 for(const col of [ink,'#ffe235']){
  c.beginPath();draw();paint(null,col,col===ink?7:3.4)
 }
}
function lead(id,w,h,a,q,pose,front){
 const swing=sin(q*.53),lag=clamp((a.tail||0)*.48,-10,11);
 const u=-h/2,l=-w/2,t=pose?0:swing*7+lag;
 if(id===0&&!front){
  // Side port, long trailing whip.
  const x=l-63,y=pose?8+t*1.3:32+t*.6;
  cord(()=>{c.moveTo(l+5,0);c.bezierCurveTo(l-33,1,l-23,56+t,x,y)});
  plug(x-5,y-5,.87,-.7+swing*.35)
 }else if(id===1&&!front){
  // Short stiff cable on the cap.
  const x=-10+13*swing,y=u-27+abs(t)*.3;
  cord(()=>{c.moveTo(0,u+4);c.quadraticCurveTo(7,u-21,x,y)});
  plug(x,y-5,.79,swing*.45-.3)
 }else if(id===2&&!front){
  // Charging puck: a loop hung over the back.
  let x=l-16+t*.28;
  cord(()=>{c.moveTo(-16,15);c.bezierCurveTo(-64,20+t,-60,-36+t,-27,-26);c.quadraticCurveTo(-8,-21,x,-9)});
  plug(x-3,-5,.78,-2.65)
 }else if(id===3&&!front){
  // High side socket with a coiled telephone lead.
  cord(()=>{c.moveTo(l+2,u+14);c.quadraticCurveTo(l-19,u+2,l-20,u+17);
   for(let j=0;j<4;j++){
    let y=u+17+j*9;
    c.bezierCurveTo(l-41,y+5,l-8,y+12,l-20,y+9)
   }
   c.lineTo(l-18+swing*6,23+t*.46)
  });
  plug(l-18+swing*6,27+t*.46,.8,PI-swing*.45)
 }else if(id===4&&front){
  // Waist strap, connector locked into a buckle.
  cord(()=>{c.moveTo(l,8);c.quadraticCurveTo(0,18,-l,9)});
  rect(11,6,17,13,3,ink);
  cord(()=>{c.moveTo(18,12);c.quadraticCurveTo(39,31,47,10+t*.43)});
  plug(48,5+t*.43,.94,.28+t*.03)
 }else if(id===5&&front){
  // Bow loops, both made out of cable.
  at(-6,u+2,1,()=>{
   cord(()=>{c.moveTo(0,0);c.bezierCurveTo(-34,-30,-34,14,0,0);c.bezierCurveTo(30,-29,32,12,0,0);c.lineTo(-23,-14)});
   plug(-25,-16,.69,-.92);oval(0,0,5,5,red,ink,2)
  },t*.018)
 }
}
function shellArt(id,w,h,color,a,q,pose){
 let l=-w/2,u=-h/2;
 if(a.cable&&(pose||(!a.rope&&!a.pin)))lead(id,w,h,a,q,pose,false);
 sprite(id,-48,-48,96,96,()=>shellBody(id,w,h,color,l,u),3)
}
function shellBody(id,w,h,color,l,u){
 const slot=(x,y)=>{rect(x-8,y-2,16,5,2,ink);line([x-5,y,x+5,y],'#96a2bd',1.5)};
 const lights=(x,y)=>{for(let i=0;i<4;i++)oval(x+i*5,y,1.55,1.55,i===3?white:ink)};
 switch(id){
 case 0:
  rect(l-5,u+2,w+6,h,9,'#eb8c0d',ink,3);
  rect(l,u,w+2,h-2,8,color,ink,2.5);
  rect(l+3,u+3,w-5,h-11,5,'#ffffff33');
  line([l+5,u+11,l+5,u+6,l+9,u+4,0,u+4],white,2.5);
  slot(0,u);lights(-5,u+9);rect(l-6,-6,5,12,2,ink);
  bolt(l-2,12,.41,white);break;
 case 1:
  rect(l,u,w,h,18,color,ink,3);
  rect(l+1,-1,w-2,h/2,10,'#a31e35',ink,2);
  line([l+7,-7,l+10,-12,l+14,-14],white,3);
  slot(0,u+1);line([l+4,1,-l-3,1],white,3);
  rect(-9,10,18,5,2,ink);break;
 case 2:
  oval(-4,1,w/2+1,h/2,'#048c96',ink,3);
  oval(2,0,w/2,h/2,color,ink,3);
  oval(2,-1,22,22,'#082e46',ink,2);
  oval(3,-2,18,18,'#5bf6d7');
  rect(-2,20,8,7,2,white,ink,1.8);slot(0,u);break;
 case 3:
  rect(l-2,u,w+4,h,14,color,ink,3);
  rect(l-2,u,w+4,18,7,'#733eb1',ink,2.5);
  rect(-8,u-6,16,7,3,'#becfe6',ink,2);
  line([l+3,u+22,l+3,21],'#e9dfff',3);
  lights(-8,u+10);slot(0,h/2-9);break;
 case 4:
  rect(-20,u-11,40,18,5,'#567398',ink,3);rect(-13,u-5,26,8,1,ink);
  rect(l-1,u,w+2,h,5,color,ink,3);
  rect(l+3,u+4,w-6,h-8,4,'#4787d1',ink,1.6);
  for(let j of [-1,1]){
   rect(j*(w/2-4)-4,u+1,8,h-2,2,ink);
   for(let y of [u+6,-u-6])oval(j*(w/2-4),y,1.9,1.9,'#bfdfff')
  }
  slot(0,u);break;
 case 5:
  // Pocket charger with cat-ear corners and a little battery dial.
  path([-23,2,-24,-29,-9,-18,9,-18,24,-29,23,2],color,ink,3);
  for(let j of [-1,1])path([j*20,-22,j*13,-16,j*20,-12],'#9c3261');
  rect(-24,-16,48,40,17,color,ink,3);slot(0,-17);
  for(let j of [-1,1]){oval(j*17,8,5,3,'#fd5473');line([j*19,6,j*29,4],ink,1.8);line([j*19,10,j*29,13],ink,1.8)}
  break
 }
}
function face(id,step,run,rolling,mad,win,q){
 const [cx,cy,scale]=[[5,-2,1],[3,-1,.8],[3,-1,1],[2,-3,.77],[2,-6,1.04],[2,0,.9]][id];
 at(cx,cy,scale,()=>{
 if(id===2){
  oval(0,0,15,15,white,ink,2.3);
  if(mad){line([-7,-7,7,7],ink,4);line([7,-7,-7,7],ink,4)}
  else if(win)line([-9,3,0,-4,9,3],ink,3);
  else {oval(5+step*3,0,8,10,ink);oval(3+step*3,-4,3,3,white)}
  return
 }
 if(id===4&&!win&&!mad){
  path([-25,-8,24,-8,20,5,7,5,0,-1,-4,5,-19,5],ink);
  for(let x of [-16,7])line([x,-5,x+5,1],'#a2ecff',2.5);
  for(let j of [-1,1])oval(j*6,8,8,3,ink)
  return
 }
 for(let j of [-1,1]){
  let ex=j*(mad?13:id===4?13:9),ey=j*(mad?7:1+step*2);
  oval(ex,ey,mad?12:9.7,mad?12:10.4,white,ink,2);
  if(mad){line([ex-4,ey-4,ex+4,ey+4],ink);line([ex-4,ey+4,ex+4,ey-4],ink)}
  else if(win)line([ex-5,ey+2,ex,ey-3,ex+5,ey+2],ink);
  else if(id===3){
   oval(ex+2,ey+3,3,4,ink);rect(ex-8,ey-7,16,7,3,'#9068b9');
   line([ex-9,ey,ex+9,ey-2],ink,2.7)
  }else if(id===5){
   oval(ex+2,ey,6.7,8,ink);oval(ex,ey-3,3,3,white);oval(ex+5,ey+3,1.6,1.6,white)
  }else oval(ex+4+1.4*step,ey+j*2,3.5,4.6,ink);
  if((id===1||rolling)&&!win)line([ex-j*6,ey-4,ex+j*7,ey-11],ink,3)
 }
 if(id===5){line([-6,12,-3,15,0,12,3,15,6,12],ink,2.5);return}
 if(id===4)return;
 if(id===1&&!mad){rect(-10,9,22,7,3,white,ink,2);line([0,10,0,15],ink,2);return}
 oval(4,15,id===3?5:7,id===3?8:5,ink);
 if(id===0&&run&&!rolling){
 c.beginPath();c.moveTo(5,15);c.bezierCurveTo(19,41,-16,14+10*step,-24+step*10,27+10*cos(q));
 paint(null,ink,9);paint(null,'#ff6683',5)
 }
 },0)
}

// Reuse ordinary running poses only. Keep special moves and reactions live.
function dude(a,x,y,z,pose=''){
 if(quality===2&&racing&&!cacheOK&&!pose){
  // Native hosts without a second canvas still get a low-cost animated runner.
  const [,color,w,h]=look[a.i],step=sin(a.phase);
  at(x,y-42*z,z,()=>{
   line([-19*step,38,0,8,19*step,38],ink,6);
   rect(-w/2,-h/2,w,h,9,color,ink,4);
   for(const j of [-1,1])oval(j*8,-4,3,6,ink);
   line([-7,9,0,a.stun?6:13,7,9],ink,3);
   if(a.cable&&!a.rope)line([-w/2,0,-42,10,-51,0],sun,5)
  },a.angle+.16*step);return
 }
 if(!quality||!racing||pose||!cacheOK||a.pin||a.footLock||a.vent||a.pancake||a.crush||a.rocket||a.cable&&!a.rope||
   (quality===1&&(a.rag||a.stun||a.flail||a.roll||a.snow||a.boost||a.fly||a.shoe||abs(slope(a.x))>.48||abs(sin(a.angle/2))>.06)))
  return liveDude(a,x,y,z,pose);
 const spin=a.roll||a.snow||(!a.air&&slope(a.x)>.54);
 const frame=a.rag||a.stun||a.flail?10:spin?8:a.air?9:(Math.round(a.phase*4/PI)%8+8)%8;
 const key='run'+a.i+':'+frame;
 c.save();c.translate(x,y);c.scale(z,z);
 if(frame>=8){c.translate(0,-42);c.rotate(a.angle);c.translate(0,42)}
 if(a.boost||a.fly)line([-65,-28,-19,-35],sun,8);
 sprite(key,-88,-151,176,189,()=>liveDude({...a,renderFlat:true,phase:frame*PI/4,angle:0,tail:0,cable:false,boost:0,fly:0,shoe:0,roll:frame===8,air:frame===9,rag:frame===10,stun:0,flail:0,thump:0},0,0,1,''),1);
 c.restore()
}
function liveDude(a,x,y,z,pose=''){
 let [name,color,w,h]=look[a.i],q=a.phase,k=sin(q),mad=(!pose&&(a.stun||a.rag))||pose==='lose',win=pose==='win';
 let m=pose||a.renderFlat?0:slope(a.x),rolling=!pose&&(a.roll||(!a.air&&m>.54)),air=a.air&&!pose;
 let climb=runClimb();
 function runClimb(){return !pose&&!air&&m<-.36&&!mad}
 let run=pose==='demo'||!pose,step=run?k:0,style=a.i;
 let sprawled=!pose&&(a.rag||a.flail),flat=!pose&&a.pancake>0;
 let squash=flat?.7*min(1,a.pancake*10):pose?0:sin(PI*min(1,a.crush/.2))*.52;
 let stride=run&&!rolling&&!mad&&!flat&&!air,beat=abs(step),speed=run&&!pose&&(a.boost||a.fly);
 let bob=win?abs(k)*14:stride?beat**2*[15,7,20,11,5,21][style]:0;
 let skew=rolling?0:win?cos(q)*.18:mad?-.36:!run?0:air?-.25+.28*step:climb?.91+.18*step:speed?.65+step*.16:([.24,.49,-.14,.33,-.2,.35][style]+[.36,.38,.42,.26,.45,.31][style]*step-m*.4);
 if(flat)skew=0;
 if(!pose&&a.rocket){squash=-.25*a.rocket;skew=.7;sprawled=true}
 if(!pose&&a.pin){skew=.73+.21*sin(q);squash=-.32-.14*cos(q)}
 if(!pose&&a.footLock){skew=-.57;squash=.33}
 at(x,y,z,()=>{
 if(!pose&&(a.fly||a.boost))for(let i of [0,1]){let y=-28-i*23;path([-14,y-9,-65-12*k,y-4,-48,y+2,-75+k*13,y+9,-20,y+9],sun,red,3);line([-45,y,-18,y],white,6)}
 let lift=(rolling?max(34,w*.52):[23,17,19,27,18,20][style]+h/2)+bob-(climb?11:0);
 if(stride){
 // A planted foot sweeps backwards. The airborne foot kicks up past the plugs.
 for(let s of [-1,1]){
 let phase=q+(s<0?PI:0),v=sin(phase),hike=max(0,-cos(phase));
 let reach=[38,28,24,43,22,34][style];
 let dx=-v*reach-3,dy=-7-hike*(style===2?66:49)-beat*beat*5;
 let kneeX=dx*.48+17+hike*13,kneeY=dy*.46-17-hike*19;
 line([0,-lift+10,kneeX,kneeY,dx,dy],ink,5.6);
 at(dx,dy,1,()=>shoe(a.shoe?red:white),-.62*v+hike*1.6)
 }
 }
 c.translate(0,-lift*(1-squash));
 c.rotate((pose||flat?0:a.angle)+skew);
 let stretch=stride?(beat-.5)*.26:0;
 c.scale(1+squash*1.13-stretch,1-squash+stretch);
 if(!stride)for(let s of [-1,1]){
 let knee=s*(rolling?10:17+12*step);
 let fx=rolling?8*s:run?s*(29+18*step):s*12;
 let fy=h/2+(rolling?2:run?13+s*step*23:[17,11,13,21,12,14][style]);
 line([s*6,h/2-7,knee,h/2+8,fx,fy],ink,5);
 if(a.thump&&s===-1&&!pose)oval(fx,fy,5,4,white,ink,2);
 else at(fx,fy,1,()=>shoe(a.shoe?red:white),step*s*1.3)
 }
 function arm(s){
 let ax=s*(w/2+8),ay=win?-h*.75:mad?12:0;
 if(run){
 ax=s*(32+9*cos(q))-10;ay=s*step*34-5;
 if(style===1||speed){ax=-45+s*10;ay=-10+step*20+s*12}
 if(style===4){ax=s*46;ay=-22-abs(step)*15}
 if(style===2&&!speed){ax=s*37;ay=-15+13*step*s}
 if(style===3&&!speed){ax=s*23-9;ay=21+step*11*s}
 if(style===5&&!speed){ax=s*29;ay=-19-23*beat}
 if(air){ax=s*38;ay=-29+step*s*19}
 if(climb){ax=35+step*s*17;ay=-5+s*step*23}
 if(rolling){ax=s*24;ay=11}
 if(sprawled){ax=s*43*cos(1.7*q);ay=s*41*sin(1.7*q)-7}
 if(flat){ax=s*32;ay=-8}
 }
 let elbowX=(s*18+ax)*.5-7,elbowY=ay*.46+14;
 line([s*w*.34,4,elbowX,elbowY,ax,ay],ink,5);
 at(ax,ay,1,()=>{oval(0,0,7,7,white,ink,2.4);oval(4,-4,3.4,3,white,ink,1.6)},s*step)
 }
 arm(1);
 shellArt(style,w,h,color,a,q,pose);
 face(style,step,run,rolling,mad,win,q);
 if(a.cable&&(pose||(!a.rope&&!a.pin)))lead(style,w,h,a,q,pose,true);
 arm(-1);
 if(climb)for(let j=0;j<3;j++)oval(-31-j*7,-12+7*sin(q+j),2,4,'#66e9ff',ink,1.4);
 if(mad)for(let j=0;j<3;j++)bolt(-20+j*18,-h/2-13+sin(q+j)*4,.46)
 })
}
function skyline(d){
 const ice=biome===1,base=floorY+65;
 let g=c.createLinearGradient(0,0,0,floorY);
 const shades=ice?['#252176','#628cfa','#b4fbff']:['#481446','#ef4560','#ffbb4f'];
 shades.forEach((v,i)=>g.addColorStop(i/2,v));rect(0,0,W,H,0,g);
 let x=W*.73;
 oval(x,155,85,85,'#fffdb823');oval(x,155,62,62,ice?'#e7ffff':'#ffe68e');
 if(ice){
 for(let i=0;i<3;i++){
 let a=[];for(let k=-20;k<=W+20;k+=28)a.push(k,132+sin(k*.009+time*.54+i*.47)*36+25*i);
 path([-20,0,...a,W+22,0],'#41fff921');line(a,'#85fff63c',5)
 }
 }else{
 for(let i=0;i<4;i++){
 let v=(d*.08+i*349)%1550;oval(W-v+135,100+i*25,145,10,'#681f5559')
 }
 }
 for(let layer=0;layer<2;layer++){
 let sep=layer?335:485,off=d*(layer?.19:.08);
 for(let i=Math.floor(off/sep)-1;i<=Math.ceil((W+off)/sep)+1;i++){
 let x=i*sep-off,top=base-(layer?196:309)-sin(12*i+layer)*43;
 if(x < -sep||x>W+sep)continue;
 let hi=ice?(layer?'#3980bf':'#79bcff'):(layer?'#4a2044':'#ae3455');
 let lo=ice?(layer?'#234b96':'#456cc4'):(layer?'#271938':'#74234c');
 path([x-sep,base,x-39,top,x+38,top,x+sep,base],hi);
 path([x+8,top,x+38,top,x+sep,base,x+83,base,x+18,top+105,x+55,top+119],lo);
 if(ice)path([x-137,top+69,x-39,top,x+38,top,x+140,top+72,x+41,top+48,x+15,top+76,x-24,top+38,x-52,top+57,x-65,top+37],white);
 else{
 oval(x,top,45,7,'#ff9232');oval(x,top,36,3,'#fff598');
 for(let j of [-1,1])line([x+j*28,top,x+j*48,top+42,x+j*38,top+56,x+j*86,top+114,x+j*82,top+120,x+j*115,top+166],'#ff622f',6);
 for(let k=0;k<9;k++){let r=(time*.79+k*.37)%1;oval(x+(k-4)*24*r,top-r*(1-r)*270,3,5,'#ffda48')}
 }
 }
 }
 rect(0,base,W,H,0,ice?'#234b96':'#271938');
 c.beginPath();
 for(let i=0;i<72;i++){
 let x=((i*121.3-time*(46+i%6*18))%W+W)%W,y=(i*73+time*(40+i%5*18))%base;
 const cy=ice?y:base-y,rx=1+i%3;
 c.moveTo(x+rx,cy);c.ellipse(x,cy,rx,ice?rx:3,0,0,2*PI)
 }
 paint(ice?'#fffefaaf':'#ffb731cc')
}
// One moving silhouette. Keep the course palette even without a secondary canvas.
function lightSky(d){
 const ice=biome===1,hot=biome===2;
 if(quality===2){c.fillStyle=['#80d9ff','#83aaff','#fc8062'][biome];c.fillRect(0,0,W,H);return}
 const gradient=c.createLinearGradient(0,0,0,floorY);
 const stops=ice?['#252176','#628cfa','#b4fbff']:hot?['#481446','#ef4560','#ffbb4f']:['#2098fa','#80e7ff','#fffac7'];
 stops.forEach((v,i)=>gradient.addColorStop(i/2,v));
 c.fillStyle=gradient;c.fillRect(0,0,W,H);
 oval(W*.74,148,55,55,ice?'#e7ffff':'#ffe68e');
 for(let x of [W*.16,W*.57]){
  oval(x,126,63,18,'#ffffff68');oval(x-8,110,33,25,'#ffffff68')
 }
 const base=floorY+44;
 for(let x=-(d*.14%320+320)%320-160;x<W+160;x+=320){
  path([x-60,base,x+100,base-212,x+320,base],ice?'#669cdd':hot?'#932c4a':'#42b598');
  path([x+44,base-138,x+100,base-212,x+178,base-137,x+116,base-153,x+89,base-136],hot?'#ff723c':ice?white:'#93df9a')
 }
 if(biome)for(let i=0;i<12;i++){
  const y=(time*62+i*83)%400;
  c.fillStyle=ice?white:sun;c.fillRect((i*197+sin(time+i)*22)%W,ice?y:400-y,4,4)
 }
}
function sky(d){
 if(racing&&quality)return lightSky(d);
 if(biome){skyline(d);return}
 let g=c.createLinearGradient(0,0,0,floorY);
 g.addColorStop(0,'#2098fa');g.addColorStop(.66,'#80e7ff');g.addColorStop(1,'#fffac7');
 rect(0,0,W,H,0,g);
 let y=floorY*.37;
 oval(W*.78,y,74,74,'#fff9b757');oval(W*.78,y,54,54,'#fff8ae');
 for(let i=0;i<8;i++){
 let x=(i*283+2400-d*.07)%2400-100,cy=60+(i*73)%max(100,floorY-185);
 if(x < -112||x>W+112)continue;
 at(x,cy,1,()=>sprite('cloud',-112,-40,224,80,()=>{
  for(let j=-2;j<=2;j++)oval(32*j,abs(j)*9,40-abs(j)*4,36-abs(j)*10,'#fffef3');
  rect(-109,20,218,12,6,'#fffef3')
 }))
 }
 for(let j=0;j<3;j++){
 let tile=[330,256,140][j],offset=d*[.09,.2,.39][j],base=floorY+90;
 for(let i=Math.floor(offset/tile)-2;i<offset/tile+W/tile+2;i++){
 let x=tile*i-offset,h=[300,213,153][j]+sin(i*74+j)*43;
 if(x < -tile||x>W+tile)continue;
 let top=base-h;
 path([x-tile,base,x-39,top+38,x-9,top,x+14,top+3,x+tile,base],[ '#569fc5','#248fa1','#198870'][j]);
 path([x-9,top,x+14,top+3,x+tile,base,x+38,base,x+13,top+104,x+30,top+113],['#378cb9','#157892','#0a7267'][j]);
 if(!j)path([x-79,top+74,x-9,top,x+14,top+3,x+83,top+70,x+25,top+47,x+11,top+62,x-7,top+39],white)
 }
 }
 rect(0,floorY+77,W,H,0,'#166d61')
}
const road=[],roadColors=[['#613746','#ffc574','#18203a','#86d941','#d6ff66'],['#162f72','#80dbff','#205699','#ccffff','#ffffff'],['#e8351d','#ff9c21','#240e2b','#652953','#ffb03f']];
function track(d,offset,width=W,height=H){
 // Sample each cosine segment at its actual boundaries. Hermite controls
 // preserve the exact endpoint slopes and avoid six arrays per frame.
 const hills=descentRoute||(biome?paths[biome-1]:classic);
 const segments=road;segments.length=0;
 const start=d-5,end=d+width+12;
 for(let i=1;i<hills.length;i++){
  const [a,u]=hills[i-1],[b,v]=hills[i];
  if(b<=start)continue;
  if(a>=end)break;
  const count=Math.ceil((b-a)/(racing&&quality?115:82)),step=(b-a)/count;
  for(let n=max(0,Math.floor((start-a)/step));n<count;n++){
   const x=a+n*step;if(x>=end)break;
   const t=n*PI/count,t2=(n+1)*PI/count;
   const yy=offset+u+(v-u)*(.5-.5*cos(t)),ny=offset+u+(v-u)*(.5-.5*cos(t2));
   const k=(v-u)*PI/(6*count);
   if(!segments.length)segments.push(x-d,yy);
   segments.push(x-d+step/3,yy+k*sin(t),x-d+2*step/3,ny-k*sin(t2),x-d+step,ny)
  }
 }
 if(!segments.length)segments.push(-5,offset+ground(start));
 function edge(dy){
  c.beginPath();c.moveTo(min(-5,segments[0]),segments[1]+dy);c.lineTo(segments[0],segments[1]+dy);
  for(let i=2;i<segments.length;i+=6)c.bezierCurveTo(segments[i],segments[i+1]+dy,segments[i+2],segments[i+3]+dy,segments[i+4],segments[i+5]+dy);
  if(segments[segments.length-2]<width)c.lineTo(width+12,segments[segments.length-1]+dy)
 }
 edge(0);c.lineTo(width+20,height+10);c.lineTo(-10,height+10);paint(['#965044','#2955a3','#341831'][biome]);
 if(racing&&quality){
  if(quality===1){edge(16);paint(null,roadColors[biome][1],32)}
  edge(0);paint(null,roadColors[biome][3],12);return
 }
 for(let i=0;i<5;i++){
  edge([44,23,9,0,-5][i]);
  paint(null,roadColors[biome][i],[35,48,28,15,5][i])
 }
 const tones=biome===1?['#4383ce']:biome===2?['#682a41']:['#b76047','#753c37'];
 for(let m=0;m<tones.length;m++){
  c.beginPath();
  for(let i=Math.floor(d/63);i*63<d+width+40;i++){
   const x=i*63-d,y=offset+ground(i*63)+69+cos(i)*7;
   for(let j=m;j<5;j+=tones.length){
    const yy=y+41*j;if(yy>height+8)break;
    const xx=x+sin(i*7+j)*21;c.moveTo(xx+11,yy);c.ellipse(xx,yy,11,6,0,0,2*PI)
   }
  }
  paint(tones[m])
 }
 for(let i=Math.floor(d/63);i*63<d+width+40;i++){
 let x=i*63-d,y=offset+ground(i*63);
 if(biome){path([x-18,y+38,x+15,y+36,x-6,y+77+18*cos(i)],biome===1?'#80dbff':'#ff602c');continue}
 at(x,y,1,()=>{line([-18,14,0,14],'#4b9727',4);line([3,14,11,14],'#4b9727',4)},Math.atan(slope(i*63)))
 }
}
function trees(d,offset,width=W){
 if(racing&&quality===2)return;
 for(let i=Math.floor(d/166)-1;i*166<d+width+120;i++){
 if(racing&&quality&&i%3!==0)continue;
 let x=i*166-d,y=ground(i*166)+offset+34;
 if(x < -64 || x > width+64)continue;
 at(x,y,.8+.34*cos(i*13),()=>sprite("tree"+biome,-50,-170,100,180,()=>{
 if(biome===2){path([-45,0,-18,-119,6,-91,13,-45,28,-74,46,0],'#311433',ink);line([-18,-106,-5,-78,-8,-60],'#ed5041',4);return}
 rect(-6,-93,12,98,3,'#a25032',ink);
 for(let k=0;k<3;k++){
 let b=-35-28*k;
 path([-43+k*6,b,0,b-75,43-k*6,b],biome?'#1869a1':'#118565','#105758',3);
 path([0,b-72,0,b,40-k*6,b],biome?'#12437b':'#096654');if(biome)path([-25,b-29,0,b-75,24,b-29,6,b-37,0,b-30,-12,b-38],white)
 }
 }));
 if(i%3===1)at(x,y-34,1,()=>{line([0,0,0,-92],ink,4);path([0,-92,41,-80,0,-64],red,ink,2);bolt(11,-79,.44)})
 }
}

// Adjust only the backing store. Logical coordinates, touch targets and physics stay unchanged.
let viewW=0,viewH=0,racing=false,limit=1.25,frames=0,elapsed=0,bad=0;
let quality=1;
function setQuality(n){
 quality=n;limit=[2,1.25,1][n];frames=elapsed=bad=0;
 if(viewW)surface()
}
function surface(){
 const scale=min(racing?(quality===2?.85:limit):2,window.devicePixelRatio||1);
 const w=Math.round(viewW*scale),h=Math.round(viewH*scale);
 if(canvas.width!==w)canvas.width=w;
 if(canvas.height!==h)canvas.height=h;
 c.setTransform(w/W,0,0,h/H,0,0);
 c.lineJoin=c.lineCap='round'
}
function adapt(dt){
 if(!racing||dt<=0||limit<=1||(window.devicePixelRatio||1)<=1)return;
 elapsed+=dt;frames++;
 if(elapsed<.5)return;
 bad=frames/elapsed<48?bad+1:0;
 frames=elapsed=0;
 if(bad>=2){
  bad=0;
  limit=min(limit,window.devicePixelRatio||1)>1.5?1.5:1;
  surface()
 }
}
function layout(width,height,snapshot,scene){
 const feed=scene==='feed';
 const u=feed?660/width:Math.max(560/height,850/width);
 W=width*u;H=height*u;
 viewW=width;viewH=height;racing=!feed;frames=elapsed=bad=0;
 surface();
 const transformRect=r=>({left:r.left*u,top:r.top*u,right:r.right*u,bottom:r.bottom*u});
 region=resolveSafeRegions({left:0,top:0,right:W,bottom:H},snapshot,scene,{transformRect});
 floorY=H*.68;
 return {W,H,floorY,safe:region.safe}
}
function band(y,h){return centeredBand(y-h/2,y+h/2,region,null,'feed',{gap:8})}
function hit(x,y){return isPointInteractive({x,y},region)}
function update(t,base){time=t;floorY=base}

// Finish-line theatre. The same cast and timing are used by both scenes.
const ease=(t,d=.4)=>{let u=clamp(t/d,0,1);return u*u*(3-2*u)};
function cup(x,y,z,angle){
 at(x,y,z,()=>{
  for(const j of [-1,1]){oval(j*25,-9,15,16,'#ffab1b',ink,3);oval(j*25,-10,8,9,ink)}
  rect(-6,5,12,26,2,sun,ink,3);
  path([-28,-29,28,-29,23,-3,12,11,0,16,-12,11,-23,-3],sun,ink,3);
  rect(-31,-33,62,9,4,'#fff895',ink,3);
  line([-19,-17,-15,-3],white,4);label('1',2,-7,25,ink);
  rect(-21,26,42,12,3,'#b25e32',ink,3);rect(-15,29,30,5,1,sun)
 },angle)
}
function official(x,y,t,pass){
 at(x,y,1.28,()=>{
  for(let j of [-1,1]){
   line([j*14,-30,j*17,-5],ink,7);
   rect(j*15-12,-9,24,10,4,ink)
  }
  rect(-30,-67,60,45,8,white,ink,4);
  for(let j=-2;j<=2;j++)rect(j*11-4,-65,7,41,1,ink);
  line([25,-56,41,-32,20,-29],ink,8);
  rect(-31,-115,62,55,17,'#ffbf88',ink,4);
  rect(-32,-104,65,19,6,ink);
  for(let j of [-1,1])line([j*15-5,-100,j*15+3,-91],'#8fcdff',3);
  line([-17,-76,0,-76],ink,4);
  rect(-32,-129,65,22,9,ink);
  rect(-48,-114,83,8,4,red,ink,3);label('裁',0,-119,14);
  line([-18,-60,0,-40,19,-60],red,3);oval(0,-38,6,6,sun,ink,2);
  line([-27,-49,-58,-53,-73,-70],ink,8);
  oval(-73,-74,12,14,white,ink,3);
  at(-75,-81+sin(t*7)*2,1,()=>{
   rect(-22,-35,44,72,6,ink,white,2);
   rect(-17,-28,34,55,3,'#303d60');
   if(pass)bolt(0,0,1.15,mint);
   else{rect(-12,-14,24,12,2,null,white,2);rect(-10,-12,4,8,1,red);label('1%',0,10,17,'#ff8069')}
  },-.12)
 },0)
}
function junk(j,x,y,r){
 at(x,y,1.18,()=>{
  if(j===0){
   path([-13,-21,8,-21,9,4,23,4,25,15,17,21,-8,19,-13,11],white,ink,3);
   line([-10,-13,6,-13],red,5);line([-10,-5,6,-5],red,4)
  }else if(j===1){
   rect(-24,-13,48,27,3,'#e3704a',ink,3);
   for(let i=-1;i<2;i++)oval(i*13,0,4,7,'#743636')
  }else{
   c.beginPath();c.moveTo(-22,-17);c.quadraticCurveTo(-11,12,23,-6);c.quadraticCurveTo(-10,35,-22,-17);paint(sun,ink,3);line([-25,-21,-22,-16],ink,5)
  }
 },r)
}
function ceremony(t,star,winner,place,summary,queue=[],km=100){
 // Inspect each finisher before handing the cup to the first eligible runner.
 if(t>=5.8&&queue.length){
  const elapsed=t-5.8,j=Math.floor(elapsed/.92);
  if(j<queue.length){
   const b=queue[j],k=elapsed-j*.92,stamp=k>.41,fly=ease(k-.54,.38);
   rect(-255,-8,510,37,9,ink);stripes(-250,-5,50,10);
   official(187,0,t,false);
   const x=-51-296*(1-ease(k,.29))-250*fly;
   at(x,-76-80*sin(PI*fly),1,()=>dude({...b,phase:t*19,thump:0},0,65,b.i===3?1.48:1.8,stamp?'lose':'win'),-fly*PI*1.5);
   cup(x+9,-217+fly*120,1,k*2);
   label('第 '+(j+2)+' 名 · '+look[b.i][0],0,-307,44,sun,8);
   if(stamp)at(-44,-123,1+max(0,.51-k)*9,()=>{
    rect(-125,-36,250,72,8,'#fff9e6','#d91f33',7);
    label(j===0?'也没带线！':'又没带线！',0,1,42,'#d91f33')
   },-.19);
   rect(-264,43,528,56,14,ink);
   label('成绩无效 × '+(j+(stamp?2:1))+'   /   下一位！',0,72,28,white);return
  }
  t-=queue.length*.92;
  if(winner)summary='跑第 '+(queue.length+2)+' 名的'+look[winner.i][0]+'，请上来领冠军！'
 }
 // Layout in a 560-unit stage; caller supplies the safe centre and scale.
 const failed=!star.cable,first=place===1,stamped=t>=5,transfer=ease(t-5.88,.94);
 const pass=!failed?t>3.52:!!winner&&transfer>.66;
 const bounce=abs(sin(t*10)),yay=t<1.95&&first;
 const enter=ease(t-1.85,.58),fall=failed?ease(t-5,.44):0;
 const sx=-90*enter-69*transfer*(failed?1:0)-(first?187*(1-ease(t,.38)):0);
 const wx=94-440*(1-transfer);
 const txt=t<1.96?(first?'第一名！！':'冲线第 '+place+' 名'):
  t<3.26?'裁判：来，充一下。':
  !failed?(pass?'叮！充上了！':'线在这儿！'):
  t<3.85?'有袜子！':t<4.35?'还有块砖！':t<5?'香蕉行吗？':
  queue.length&&t>=5.8?(winner?'终于有线了！':'全军覆没！'):t<6.1?'有电。没线。':winner?(first?'冠军换人了！':'奖杯归他了！'):'冠军空缺！';
 if(yay||pass){
  for(let i=0;i<43;i++){
   let a=t-(yay?0:3.5);
   at((i*123+19)%550-275+sin(i+t*5)*21,((i*29+a*213)%322+322)%322-303,1,
    ()=>rect(-4,-7,8,14,1,[red,mint,sun,white][i%4],ink,1.1),i+t*6)
  }
 }
 const shake=failed&&t>=5?max(0,1-(t-5)*4)*sin(t*160)*13:0;
 c.save();c.translate(shake,abs(shake)*.6);
 rect(-255,-8,510,37,9,ink);stripes(-250,-5,50,10);
 rect(-247,16,494,9,3,sun);
 if(enter>0)official(370-183*enter,0,t,pass);
 const a={...star,phase:t*12,tail:0,thump:0,rag:0,stun:0,fly:0,roll:0,boost:0};
 if(yay){
  if(t<.55){
   const s=ease(t,.56);
   for(let j of [-1,1]){
    const r=260*(1-s);
    line([j*260,-84,j*(r+39),-60+sin(t*24)*12,j*r,-91-s*91],red,13);
    line([j*260,-84,j*(r+39),-60+sin(t*24)*12,j*r,-91-s*91],white,4)
   }
  }
  for(const j of [-1,1])for(let k=0;k<4;k++){
   let r=t*2+j+k*1.4;
   bolt(j*(114+sin(r)*33),-116-76*cos(r),.72)
  }
 }
 const rummage=failed&&t>3.2&&!stamped;
 const jitter=rummage?sin(t*61)*8:0;
 const z=star.i===3?1.47:1.74;
 oval(sx,-9,70,10,'#291f4355');
 at(sx+jitter,-80+24*fall-(yay?bounce*19:0),1,()=>{
  dude(a,0,68,z,fall?'lose':yay||(!failed&&pass&&first)?'win':'check');
  if(enter===1&&failed&&!stamped)for(let j=0;j<3;j++)oval(-54-j*9,-49+sin(11*t+j)*12,4,7,'#70f4ff',ink,2)
 },fall*PI*.51+(rummage?.16*sin(t*36):0));
 if(rummage)for(let j=0;j<3;j++){
  let k=(t-3.18-j*.49)/.78;
  if(k>0&&k<1)junk(j,sx+(j===1?-1:1)*(34+91*k),-48-157*4*k*(1-k),k*8)
 }
 if(!failed&&t>3.23){
  const travel=ease(t-3.23,.29);
  for(let col of [ink,sun]){c.beginPath();c.moveTo(sx+9,-43);c.quadraticCurveTo(12,3,91*travel,-61*travel);paint(null,col,col===ink?9:4)}
  plug(91*travel,-61*travel,.97)
 }
 if(winner&&failed&&transfer>0){
  const w={...winner,phase:t*14,tail:0,thump:0,rag:0,stun:0};
  dude(w,wx-92,-10,w.i===3?1.45:1.75,transfer>.9?'win':'demo');
  if(pass){line([8,-44,51,-31,91,-60],ink,8);line([8,-44,51,-31,91,-60],sun,4);plug(91,-61,1)}
 }
 if(first){
  let x=sx+5,y=-202-15*bounce;
  if(t>1.9){let k=ease(t-1.9,.53);x+=k*11;y+=k*12}
  if(failed){
   let drop=ease(t-5,.57);
   y+=drop*128;
   x-=drop*61;
   if(transfer){x+=(winner?215:-169)*transfer;y-=124*transfer+118*4*transfer*(1-transfer)}
  }
  cup(x,y,.98*ease(t-.1,.28),.14*sin(t*9)+(failed?transfer*PI*2:0))
 }
 if(stamped&&t<6.14&&(!queue.length||t<5.8)){
  const zoom=1+max(0,1-(t-5)*10)*1.8;
  at(failed?-96:-87,-146,zoom,()=>{
    const col=failed?'#d91f33':'#007963';
    rect(-108,-35,216,70,7,'#fff9e6',col,7);
    rect(-100,-27,200,54,4,null,col,2);
    label(failed?'成绩无效':'验线通过',0,0,42,col)
  },-.18)
 }
 c.restore();
 label(txt,0,-313,first&&t<1.96?58:42,yay?sun:white,10);
 let line1=summary&&t>6.7?summary:yay?km+' 公里  ·  全场最快':t<1.96?km+' 公里  ·  到达终点':t<3.25?'裁判的手机只剩 1%':!failed?'插头对上了，成绩保住了！':!stamped?'翻遍全身，线呢？':queue.length&&t>=5.8?(winner?summary:'六个充电宝，手机还是 1%'):t<6.1?'你是充电宝，请证明你能充电。':winner?(first?'第一名负责跑，带线的负责领奖。':'这次奖杯跟着充电线走了。'):'六只充电宝，没一只能充电。';
 rect(-264,43,528,56,14,ink);
 label(line1,0,72,min(27,490/line1.length),sun)
}

// Shared wall-clock timing. Contact barely slows the race; the snap gets the punch.
function cableBeat(t,snap,start=0,out){
 const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
 const hold=out??(snap?.27:.20),fade=snap?.31:.20;
 const weight=(start+(1-start)*ease(t/(snap?.115:.10)))*(1-ease((t-hold)/fade));
 const rate=snap?.26+.74*ease((t-.17)/.16):.85+.15*ease((t-.07)/.10);
 return {weight,rate,done:t>=hold+fade}
}
// Both scenes use the same sitting pose and the same two-handed grip.
function hitch(a,x,y,z,q){
 at(x,y,z,()=>{
  const jig=sin(q)*4;
  for(let i of [-1,1]){
   line([-4,-17,16+i*8,-33+jig,34+i*7,-19+i*9],ink,6);
   at(34+i*7,-19+i*9,1,()=>shoe(i===1?red:white),-.54+i*.16)
  }
  const [name,color,w,h]=look[a.i];
  at(-7,-22-h/2+jig,1,()=>{
   shellArt(a.i,w,h,color,{...a,cable:false},q,'check');
   face(a.i,sin(q),false,false,false,true,q)
  },-.52+.12*cos(q));
  for(let i of [-1,1]){
   line([-9,-32+i*9+jig,12,-25+i*8,30+i*6,-42],ink,5);
   oval(30+i*6,-42,7,7,white,ink,3)
  }
  line([-36,-7,28,-7,39,-13],ink,10);
  line([-36,-7,28,-7,39,-13],color,5)
 },sin(q)*.065)
}
return {sprite,setQuality,cached:()=>cacheOK&&sprites.size>0,adapt,hitch,cableBeat,ceremony,terrain,c,ink,sun,red,mint,white,sin,cos,abs,min,max,PI,clamp,paint,rect,oval,path,line,at,label,bolt,stripes,look,plug,wire,ground,slope,shoe,dude,sky,track,trees,layout,band,hit,update}
}
