import {studio} from '../studio.js';
export function createDetail(canvas){
const {sprite,setQuality,cached,adapt,hitch,cableBeat,ceremony,terrain,c,ink,sun,red,mint,white,sin,cos,abs,min,max,PI,clamp,paint,rect,oval,path,line,at,label,bolt,stripes,look,plug,wire,ground,slope,shoe,dude,sky,track,trees,layout,band,hit,update:syncView}=studio(canvas);
let race=0;
let mode='home',time=0,clock=0,team,p,paused=false,muted=false,audio;
const clips={
 "190": "audio/fx-190.mp3",
 "290": "audio/fx-290.mp3",
 "339": "audio/fx-339.mp3",
 "344": "audio/fx-344.mp3",
 "380": "audio/fx-380.mp3",
 "425": "audio/fx-425.mp3",
 "690": "audio/fx-690.mp3",
 "392,523,784": "audio/fx-392-523-784.mp3",
 "88,190,420,900": "audio/fx-88-190-420-900.mp3",
 "260,640": "audio/fx-260-640.mp3",
 "342,194,119": "audio/fx-342-194-119.mp3",
 "185,370": "audio/fx-185-370.mp3",
 "280,430,810": "audio/fx-280-430-810.mp3",
 "440,680,940": "audio/fx-440-680-940.mp3",
 "225,510,850": "audio/fx-225-510-850.mp3",
 "140,75": "audio/fx-140-75.mp3",
 "460,820": "audio/fx-460-820.mp3",
 "1590,1060": "audio/fx-1590-1060.mp3",
 "1490,670": "audio/fx-1490-670.mp3",
 "1590,970": "audio/fx-1590-970.mp3",
 "260,170,76": "audio/fx-260-170-76.mp3",
 "1120,1130": "audio/fx-1120-1130.mp3",
 "78,55,125": "audio/fx-78-55-125.mp3",
 "109,54": "audio/fx-109-54.mp3",
 "610,1100": "audio/fx-610-1100.mp3",
 "500,780": "audio/fx-500-780.mp3",
 "175,64,320,560": "audio/fx-175-64-320-560.mp3",
 "88,64,320,560": "audio/fx-88-64-320-560.mp3",
 "684,1120": "audio/fx-684-1120.mp3",
 "350,680": "audio/fx-350-680.mp3",
 "670,1200": "audio/fx-670-1200.mp3",
 "197,80": "audio/fx-197-80.mp3",
 "237,80": "audio/fx-237-80.mp3",
 "277,80": "audio/fx-277-80.mp3",
 "317,80": "audio/fx-317-80.mp3",
 "357,80": "audio/fx-357-80.mp3"
};
const active=[],pool=[];
function stopSounds(){
 for(const a of active.splice(0))try{a.pause()}catch{}
}
function sound(...notes){
 const path=clips[notes.join(',')];
 if(!audio||muted||paused||!path)return;
 try{
  if(active.length>=8)active.shift().pause();
  const src=window.offlineClips?.[path]||path;
  let slot=pool.find(v=>v.path===path&&!active.includes(v.a));
  if(!slot)slot=pool.find(v=>!active.includes(v.a));
  if(!slot){slot={a:new Audio(src),path};pool.push(slot)}
  else if(slot.path!==path){slot.a.src=src;slot.path=path}
  else slot.a.currentTime=0;
  const a=slot.a;
  const done=()=>{if(slot.done!==done)return;const i=active.indexOf(a);if(i>=0)active.splice(i,1)};
  slot.done=done;
  a.onended=a.onerror=done;
  active.push(a);
  a.play()?.catch?.(done)
 }catch{}
}

let freeze=0,slow=0,remaining=0;
// Times are in real seconds so the close-up never extends its own duration.
let shot=null;
function focusCable(owner,pin,snap){
 const start=shot?.weight||0;
 shot={owner,pin,snap,start,weight:start,age:0,
  other:owner===p?pin.foot:owner,
  title:snap?(owner===p?'线断了，起飞！':'你被弹飞了！'):
   !pin.foot?'红钩挂住了你的线！':owner===p?look[pin.foot.i][0]+'踩住了你的线！':'你踩住了'+look[owner.i][0]+'的线！'};
}
function advanceShot(dt){
 if(!shot)return 1;
 const s=shot,t=s.age+=dt;

 if(!s.snap&&s.owner.pin!==s.pin&&s.out==null)s.out=t;
 const beat=cableBeat(t,s.snap,s.start,s.out);
 s.weight=beat.weight;
 if(beat.done)shot=null;
 return beat.rate
}
let W,H,tall,floorY,cam,camY,fx,shake,settle,lag,keys=[],preview=0;
const DT=1/120;let L,km,finalTen,lastWire,slopes,stalls,hooks,vents,airShow,airCount;

let safe;
function resize(w,h,snapshot){
 ({W,H,safe,floorY}=layout(w,h,snapshot,'detail'));tall=W/H<1.25;cam=p.x-W*.3;
}
const maps=['百公里越野赛','冰雪失控赛','地狱续航赛'];
const distance=[100,66,168];
let course=-1,bag=[],items,balls,quip='',selecting=false;
const routes=[
 [[570,'冲',38],[935,'木',0],[1360,'线',35],[1790,'木',0],[2190,'鞋',45],[2560,'冲',45],[3160,'线',35],[3430,'飞',90],[3890,'木',0],[4460,'线',35],[4850,'冲',35],[6200,'木',0],[6620,'飞',116],[7000,'木',0],[7495,'线',35],[7960,'木',0],[8350,'冲',45],[8670,'木',0],[8940,'线',35],[9490,'冲',35]],
 [[460,'鞋',42],[960,'冲',38],[1390,'线',35],[1940,'冲',40],[3340,'线',35],[3710,'木',0],[4230,'鞋',39],[4650,'冲',36],[6090,'线',35],[6450,'木',0],[6760,'冲',35],[7080,'木',0],[7450,'线',35],[7790,'冲',35]],
 [[415,'冲',38],[855,'喷',0],[1550,'线',35],[1825,'鞋',39],[2200,'喷',0],[2530,'木',0],[2830,'木',0],[3210,'飞',95],[3790,'木',0],[4460,'线',35],[4850,'冲',35],[6270,'冲',38],[6700,'喷',0],[7010,'木',0],[7495,'线',35],[7860,'冲',36],[8160,'熔',0],[8500,'线',35],[9550,'鞋',45],[9930,'喷',0],[10480,'线',35],[10900,'冲',35],[12350,'熔',0],[12770,'线',35],[13080,'冲',39],[14160,'木',0],[14460,'线',35],[14780,'喷',0],[15200,'木',0]]
];
function nextMap(){
 if(!bag.length){
  bag=[0,1,2];
  for(let i=2;i>0;i--){let j=Math.floor(Math.random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]]}
  if(bag[0]===course)bag.push(bag.shift())
 }
 return bag.shift()
}

const hillAt=x=>slopes.find(u=>x>=u&&x<u+1250);
const slopeRun=a=>hillAt(a.x)!=null;
let wide=0,trainTime=0,combo=0,comboTime=0;
function dismount(a,fling=false){
 const b=a.rider;
 if(!b)return;
 a.rider=b.driver=null;b.guard=1.6;a.guard=max(a.guard,1.2);
 b.air=true;b.jumps=1;b.vy=fling?-585:-215;b.flip=fling?-4*PI:2*PI;
 b.vx=fling?84:max(180,a.vx*.83);b.bump=.62;b.flail=.68;
 if(fling){
  b.rag=.66;b.thump=.69;
  fx.push({x:b.x,y:b.y-25,t:.77,vx:-72,vy:-407,shoe:true,color:red});
  burst(b,'',sun,12)
 }
}
function board(a,b){
 a.rider=b;b.driver=a;a.fare=0;a.tugs=0;b.roll=b.fly=b.boost=0;b.vy=0;
 b.air=false;b.angle=0;b.flip=0;
 if(a===p||b===p){sound(392,523,784);trainTime=1.8;burst(b,'',mint)}
}
function ride(a,dt){
 const b=a.driver;
 const gap=b.x-a.x;
 a.vx=clamp(a.vx+((gap-146)*62+(b.vx-a.vx)*10)*dt,80,760);
 a.x+=a.vx*dt;a.phase+=dt*15;a.y=ground(a.x)-abs(sin(a.phase))*9;
 b.fare+=dt;
 if(gap>270||gap<53||b.finish||b.fare>1.85||a.x>=finalTen-100||slopeRun(b)){
  dismount(b,slopeRun(b));return
 }
 while(items[a.seen]&&items[a.seen][0]<=a.x){const o=items[a.seen++];if(o[1]==='线')collect(a,o)}
}
function eligible(a){
 return !a.vent&&!a.snow&&!a.finish&&!a.driver&&!a.rider&&!a.pin&&!a.footLock&&!a.fly&&!a.rag&&!a.air&&!a.guard
}
function tryHitch(a,b){
 if(!a.cable||!eligible(a)||!eligible(b)||a.x<100||a.x>finalTen-200||slopeRun(a)||a.x-b.x<88||a.x-b.x>177)return false;
 if(abs(ground(b.x)-a.y)>94)return false;
 board(a,b);return true
}
// A rolling runner transfers momentum to the next body. Each runner joins a wave once.
function rearEnd(a,b){
 let wave=a.wave||new Set([a]);
 if(wave.has(b))return;
 wave.add(b);b.wave=a.wave=wave;
 const speed=a.vx;
 a.vx=max(184,speed*.51);a.pancake=.15;a.flip=-2*PI;a.chainLock=.33;
 if(wave.size>=3){
  a.air=true;a.jumps=1;a.vy=-370-wave.size*29;a.flail=.67;a.roll=0;a.rag=.64;
  a.flip=-4*PI;a.chainLock=.73;a.vx=145;
 }
 b.vx=min(805,speed+96);b.roll=.62;b.air=true;b.vy=-189-24*wave.size;
 b.jumps=1;b.flip=2*PI;b.flail=.55;b.chainLock=.09;
 a.thump=.48;
 if(abs(b.x-p.x)<W*.60){
  combo=max(comboTime?combo:0,wave.size);comboTime=1.18;
  fx.push({x:b.x,y:b.y-36,vx:95,vy:-38,t:.28,impact:wave.size>2?'咣！':'嘭！',color:sun});
  fx.push({x:a.x,y:a.y-19,vx:-87,vy:-398,t:.72,shoe:true,color:white});
  if(wave.has(p)){shake=.15;sound(117+40*wave.size,80)}
  burst(b,'',sun,11)
 }
}
function pack(dt){
 comboTime=max(0,comboTime-dt);trainTime=max(0,trainTime-dt);
 wide+=((airShow||p.vent||slopeRun(p)||p.driver||p.rider||comboTime||trainTime?1:0)-wide)*dt*6;
 // Same slipstream rule for every runner. No changes to position or to finish order.
 const front=max(...team.map(a=>a.x));
 for(const a of team){
  const pull=clamp((front-a.x-115)/580,0,1)*clamp((finalTen-a.x)/600,0,1);
  a.draft+=(pull-a.draft)*dt*2.6;
  if(a.x>=finalTen)a.draft=0
 }
}

function release(a,tear){
 const pin=a.pin;
 if(!pin)return;
 a.pin=null;a.guard=2.4;
 if(pin.foot){
  let b=pin.foot;b.footLock=0;b.guard=max(b.guard,1);
  if(tear&&!b.finish){b.air=true;b.vy=-385;b.flip=-2*PI;b.jumps=1;b.flail=.64;b.thump=.63;
   fx.push({x:b.x,y:b.y-11,vx:-83,vy:-363,t:.69,shoe:true,color:white})}
 }
 if(!tear){a.vx=308;a.crush=.17;if(!a.i)burst(a,'好险！线还在',mint)}
}
function shed(a){
 if(!a.cable||a.finish)return;
 const rider=a.rider;
 const stuck=a.pin||(rider?{foot:rider,x:rider.x,y:rider.y-40}:null);
 if(rider)dismount(a,true);
 release(a,true);
 if(a.rope)for(let [i,n] of a.rope.entries()){
  fx.push({x:n.x,y:n.y,t:.65,vx:-105+i*8,vy:-105-i*20,bit:i===10?'plug':'cord',color:sun})
 }
 a.rope=null;
 if(a.spares){a.spares--;a.guard=1.6;burst(a,'有备份！',mint);return}
 a.cable=false;a.spark=0;a.boost=stuck?1.65:1.1;a.vx=stuck?812:615;
 if(stuck){
  a.air=true;a.vy=-424;a.jumps=1;a.flip=4*PI;a.rocket=.88;a.roll=a.stun=a.rag=0;
  if(!a.i||stuck.foot===p){focusCable(a,stuck,true);shake=.19;slow=0;freeze=.035;sound(88,190,420,900)}
 }
 if(stuck&&!a.i)fx.push({x:stuck.x,y:stuck.y,t:.35,impact:'啪！',vx:5,vy:-16,color:sun});
 if(!a.i){burst(a,stuck?'自由了！':'线飞了！',sun,18);sound(260,640)}
}
function latch(a,n,foot){
 a.pin={x:n.x,y:n.y,foot,t:0,taps:0};
 a.roll=a.boost=0;a.cd=0;
 if(foot){foot.vy=0;foot.y=ground(foot.x);foot.footLock=1.03;foot.pancake=.16}
 if(!a.i||foot===p){
  focusCable(a,a.pin,false);shake=.1;sound(342,194,119);
  burst(p,'',sun)
 }
}
// The free end drags across the terrain. A planted plug becomes a spring anchor.
function tow(a,dt){
 if(!a.cable||a.finish||a.driver||a.rider||a.vent||a.snow)return;
 const x=a.x-9,y=a.y-40;
 if(!a.rope)a.rope=Array.from({length:11},(_,i)=>{
  let u=x-i*14,v=min(ground(u)-5,y+i*5);
  return {x:u,y:v,ox:u,oy:v}
 });
 let r=a.rope;
 r[0].x=x;r[0].y=y;
 for(let i=1;i<=10;i++){
  let n=r[i],dx=n.x-n.ox,dy=n.y-n.oy;
  n.ox=n.x;n.oy=n.y;n.x+=dx*.944;n.y+=dy*.983+1850*dt*dt
 }
 for(let k=0;k<5;k++)for(let i=1;i<=10;i++){
  let u=r[i-1],v=r[i],dx=v.x-u.x,dy=v.y-u.y;
  let f=1-15/max(.1,Math.hypot(dx,dy)),w=i===1?1:.5;
  u.x+=dx*f*(1-w);u.y+=dy*f*(1-w);v.x-=dx*f*w;v.y-=dy*f*w;
  v.y=min(ground(v.x)-5,v.y)
 }
 if(a.pin){
  const h=a.pin;h.t+=dt;
  if(h.foot&&(h.foot.air||h.foot.finish||h.foot.roll)){release(a,false);return}
  const len=Math.hypot(x-h.x,y-h.y);
  a.vx-=(max(0,len-149)*84+a.vx*4)*dt;
  a.phase+=dt*32;a.flail=.16;
  if(a.i&&[1,3,5].includes(a.i)&&h.t>.36)shed(a);
  else if(h.t>1.02)release(a,false);
  return
 }
 if(a.x<104||slopeRun(a)||a.guard||a.air||a.rag||a.roll||a.footLock||a.x>L-250)return;
 for(let b of team)if(b!==a&&b.i&&(b.i===2||a===p&&b.i!==5||b.draft>.62)&&tryHitch(a,b))return;
 let end=r[10];
 for(let u of hooks)if(abs(u-end.x)<13&&end.y>=ground(u)-39){
  latch(a,{x:u,y:ground(u)-22});return
 }
 for(let b of team){
  if(b===a||b.vent||b.snow||b.driver||b.rider||b.finish||b.air||b.pin||b.footLock||b.roll||b.rag||b.guard||b.fly)continue;
  if(abs(b.x-end.x)<22&&abs(b.y-end.y)<19){
   latch(a,{x:b.x,y:b.y-5},b);return
  }
 }
}
function drawTow(a,off){
 if(a.driver)return;
 if(a.rider){
  const b=a.rider,u=a.x-cam,v=off+a.y-45,x=b.x-cam+30,y=off+b.y-42;
  const cord=[u,v,(u+x)/2,(y+v)/2+10*sin(time*18),x,y];
  line(cord,ink,12);line(cord,sun,6);plug(x-14,y,1.1,-PI/2);return
 }
 if(!a.cable||!a.rope||a.x-cam<0||a.x-cam>W+275)return;
 let h=a.pin,r=a.rope,n=h||r[10],points=[];
 if(h){
  // Match the waist of the stretched runner even on steep downhill sections.
  const size=a.i?.98:1.18;
  points.push(a.x-cam,off+a.y-6-size*([23,17,19,27,18,20][a.i]+look[a.i][3]/2)*(1.32+.14*cos(a.phase)));
  for(let i=0;i<=20;i++){
   let t=i/20;
   points.push(a.x-cam-9+(n.x-a.x+9)*t,off+a.y-40+(n.y-a.y+40)*t+sin(i*2+time*47)*sin(PI*t)*5)
  }
 }else if(course===1){
  const tip=r[10];
  points.push(a.x-cam-9,off+a.y-40,tip.x-cam,tip.y+off);
 }else for(let i=0;i<=10;i+=quality===2?5:quality?2:1)points.push(r[i].x-cam,off+r[i].y);
 const col=h?red:course===1?'#98f5ff':a.i?look[a.i][1]:sun;
 if(quality!==2||h||!a.i)line(points,ink,a.i?8:11);
 line(points,col,a.i?4:6);
 plug(n.x-cam,off+n.y,1.13,-PI/2);
 if(h){
  let x=n.x-cam,y=off+n.y;
  for(let j=0;j<6;j+=quality?2:1)at(x,y,1,()=>line([17,0,30+sin(time*31)*6,0],sun,5),j*PI/3);
  if(!a.i||h.foot===p){
   if(h.foot)at(x,y-8,1.6,()=>shoe(red),-.13);
   else for(let col of [ink,red])line([x,y+22,x,y-11,x-15,y-11,x-15,y],col,col===ink?15:8);
   oval(x,y-6,26+sin(time*23)*4,13,null,sun,3);
  }
  if(!shot&&a.i&&h.foot===p)label(h.foot?'踩！':'钩！',x,y-54,29,sun,6)
 }
}
function reset(id){
 remaining=0;
 course=id??nextMap();terrain(course);selecting=false;
 km=distance[course];L=[10000,8250,15700][course];finalTen=L*(1-10/km);lastWire=L-(course===2?245:190);
 slopes=[[4750],[1810,4540],[4750,10790]][course];
 hooks=[[1890,3870,8210,9240],[980,3800,6570],[1890,3870,7220,9800,12520,14690]][course];
 stalls=[[3160,4460,7495,8940],[1390,3340,6090,7450],[4460,7495,8500,10480,12770,14460]][course];
 vents=course===2?[8900,13500].map(x=>({x,wait:0,blast:0,group:[]})):[];
 airShow=airCount=0;
 items=[...routes[course],[lastWire,'线',course===2?157:137]];
 wide=trainTime=combo=comboTime=0;
 balls=course===1?[500,1270,2170,3040,3630,4200,4950,5680,6300,6990,7360].map((x,i)=>({start:x,x:x+740,v:165+26*(i%3),moving:false,hit:0})):[];
 shot=null;freeze=slow=0;fx=[];clock=shake=settle=lag=0;paused=false;camY=0;
 team=look.map((_,i)=>{
 let x=[0,85,-142,172,264,-235][i];
 return {i,x,snow:0,jet:0,clash:0,vent:null,draft:0,chainLock:0,guard:0,footLock:0,rocket:0,spark:0,rag:0,ricochet:0,pancake:0,flail:0,thump:0,y:ground(x),vx:300,vy:0,phase:i*2,air:false,jumps:0,roll:0,fly:0,boost:0,stun:0,bump:0,cd:0,crush:0,angle:0,flip:0,shoe:0,cable:i!==1&&i!==3,finish:0,seen:0,plan:-1,tail:0,tailV:0}
 });
 p=team[0];cam=-W*.3
}
function order(valid=false){return team.filter(a=>!valid||a.cable).sort((a,b)=>b.x-a.x||a.finish-b.finish||a.i-b.i)}
function burst(a,msg='',color=sun,count=7){
 if(abs(a.x-p.x)>W)return;
 if(msg)fx=fx.filter(f=>!f.msg);
 if(msg)fx.push({x:a.x+15,y:a.y-102,vx:75,vy:-66,t:.84,msg,color});
 for(let i=0;i<count;i++)fx.push({x:a.x,y:a.y-15,vx:Math.random()*340-165,vy:-Math.random()*245,t:.22+Math.random()*.3,color})
}
function jump(a){
 if(a.driver){dismount(a.driver);a.jumps=0}
 if(a.vent||a.pin||a.finish||a.fly||a.stun||a.jumps>=2)return;
 a.jumps++;a.air=true;a.vy=a.jumps===1?-522:-425;a.roll=0;
 if(a.jumps===2)a.flip=2*PI;
 burst(a,'',white,5);if(!a.i)sound(a.jumps===1?425:690)
}
function spin(a){
 if(a.vent)return;
 if(a.driver){dismount(a.driver);return}
 if(a.rider){
  if(++a.tugs>=2)shed(a);
  else {a.crush=.18;sound(344)}
  return
 }

 if(a.pin){
  if(++a.pin.taps>=2)shed(a);
  else {a.vx=426;a.crush=.15;sound(339)}
  return
 }
 if(a.finish||a.cd||a.stun||a.fly)return;
 a.roll=.77;a.cd=2.6;a.vx=max(520,a.vx+138);
 if(a.air)a.vy=645;
 burst(a,'',sun);if(!a.i)sound(185,370)
}
function smash(a,from,type){
 const hero=a===p||from===p;
 if(abs(a.x-p.x)>W)return;
 const x=a.x-(from&&type!=='踩'?21:0),y=a.y-(type==='踩'?59:28);
 fx.push({x,y,vx:a.vx*.47,vy:-25,t:.35,impact:type,color:hero?sun:white});
 if(hero&&!p.finish){
 fx=fx.filter(f=>!f.msg||abs(f.x-a.x)>140);
 freeze=.058;slow=.24;shake=.22;
 sound(type==='踩'?175:88,64,320,560);
 }
 if(type!=='踩'){
 fx.push({x,y,vx:-82,vy:-370,t:.73,shoe:true,color:a.shoe?red:white});
 a.thump=.73
 }
}
function knock(a,from){
 if(a.rag>0)return;
 if(a.rider)dismount(a,true);if(a.driver)dismount(a.driver);
 if(a.pin)release(a,false);
 if(a.cable&&!a.guard&&from&&from.vx-a.vx>195)shed(a);
 let power=from?clamp((from.vx-a.vx)*.65,0,165):40;
 a.air=true;a.vy=-470-power;a.vx=from?max(155,from.vx*.53):112;
 a.stun=.45;a.rag=.79;a.ricochet=1;a.bump=1.03;a.flip=-4*PI;a.jumps=1;
 a.roll=a.boost=0;
 smash(a,from,from?'嘭！':'咚！');
 burst(a,'',red,16)
}
function collect(a,[x,type,h]){
 let z=ground(x)-a.y;
 if(type==='熔'){
  if(z<50&&!a.fly&&a.cable&&!a.roll){
   shed(a);burst(a,a.i?'':'线烤糊了！',red,20)
  }
  return
 }
 if(type==='喷'){
  if(z<43&&!a.fly){a.air=true;a.vy=-746;a.vx=max(a.vx,506);a.jumps=1;a.flip=4*PI;a.roll=0;
   burst(a,a.i?'':'烫烫烫！','#ffb832',16);if(!a.i)sound(280,430,810)}
  return
 }
 if(type==='木'){
 if(z>38||a.fly)return;
 if(a.roll||a.boost){burst(a,a.i?'':'撞个稀碎！','#f28e40',15);return}
 knock(a,null);return
 }
 if(type==='线'&&!a.fly&&(h<65?z>=65&&z<194:z<54))type='冲';
 else if(abs(z+35-h)>48||a.fly)return;
 if(type==='线'){if(a.cable){
  if(a.i===4){a.spares=min(2,(a.spares||0)+1);a.spark=.62}
  return
 }a.cable=true;a.spark=.62;a.guard=1.22;a.vx*=.67}
 if(type==='冲'){a.boost=1.32;a.vx=565}
 if(type==='鞋')a.shoe++;
 if(type==='飞'){a.fly=1.45;a.air=true;a.vy=-275;a.roll=0}
 if(!a.i)sound(...(type==='线'?[684,1120]:[350,680]));
 burst(a,a.i?'':{线:'带线 −8%',飞:'双口喷射！',冲:'快充暴走！',鞋:'腿长 +1'}[type],type==='线'?mint:sun)
}
function bot(a){
 let n=a.seen,obj=items[n];if(!obj||a.plan===n)return;
 let [x,t,h]=obj,choice=(race*7+a.i*11+n*3)%13;
 if(x-a.x>a.vx*(.24+.013*choice))return;
 a.plan=n;
 if(t==='线'){
  const fast=a.i===1||a.i===3&&choice<9||a.i===5&&choice<6||a.cable&&a.i!==4;
  if(h>65?!fast:fast)jump(a);
  return
 }

 if(t==='熔'&&choice<8)jump(a);
 else if(t==='木'){if(choice<6)jump(a);else if(choice<10)spin(a)}
 else if(h>80&&choice<9)jump(a);
 else if(t==='线'&&h<80&&a.i%2===1)jump(a);
 else if(t==='冲'&&choice<5)spin(a)
}
function update(a,dt){
 if(a.finish)return;
 for(let k of ['jet','clash','snow','chainLock','guard','rocket','footLock','boost','roll','fly','stun','bump','cd','crush','rag','pancake','flail','thump','spark'])a[k]=max(0,a[k]-dt);
 if(a.vent){
  a.vx*=1-dt*6;a.x+=dt*a.vx;a.y=ground(a.x);a.phase+=dt*19;return
 }
 if(a.driver){ride(a,dt);return}
 if(a.rider&&a.i&&a.i!==4&&a.fare>1.28)shed(a);
 if(a.i&&!a.rider&&!a.rag&&!a.pin&&!a.footLock&&!slopeRun(a)){
  if(a.i===1&&a.x>1100&&!a.air&&team.some(b=>b!==a&&b.x-a.x>52&&b.x-a.x<137))spin(a);
  if(a.i===3&&!a.air&&team.some(b=>b!==a&&b.x-a.x>171&&b.x-a.x<183))jump(a);
  if(a.i===5&&!a.air&&a.x>700&&team.some(b=>b!==a&&b.x-a.x>48&&b.x-a.x<125))spin(a);
  if(a.i===3&&!a.air&&items[a.seen]?.[1]==='飞'&&items[a.seen][0]-a.x<100)jump(a);
  bot(a)
 }
 let m=slope(a.x);
 const stall=stalls.some(x=>a.x>x-115&&a.x<x+110);
 const top=hillAt(a.x),hill=top!=null;
 const mud=hill&&a.x-top>860&&a.x-top<1220&&!a.air;
 const slip=a.draft*(stall?205:course===2&&a.x>L/2?194:153);
 if(hill&&a.x<top+800&&!a.air&&!a.stun)a.roll=.24;
 if(!hill)a.wave=null;
 const target=a.snow?560:mud?159:hill&&!a.air? (a.i===4?700:525)+slip:
 (a.rider?.82:1)*(a.cable?.92:1)*(a.stun?106:a.fly?512:a.boost?570:a.roll?528:[374,318,295,308,297,307][a.i]+a.shoe*18)+(a.x>finalTen-200?90:0)+(a.stun?0:slip)-(stall&&!a.roll&&!a.air?74:0);
 const ice=!mud&&course===1&&!a.air&&!a.stun&&a.vx>target;
 a.vx+=((target-a.vx)*(mud?9:ice?1.4:3.3)+(a.air?0:m*(ice?740:625)))*dt;
 a.vx=a.footLock?0:a.pin?clamp(a.vx,-177,470):clamp(a.vx,70,a.rocket||hill?815:698);a.x+=a.vx*dt;a.phase+=a.vx*dt/(m<-.36?12:[22,18,24,20,26,19][a.i]);
 let g=ground(a.x);
 if(a.fly){a.vy+=((g-142-a.y)*39-a.vy*9)*dt}
 else a.vy+=1320*dt;
 a.y+=a.vy*dt;
 if(a.y>=g){
 if(a.air&&a.vy-a.vx*slope(a.x)>170){a.crush=.2;burst(a,'',white,5)}
 a.y=g;
 if(a.ricochet&&a.air&&a.vy>160){
 a.ricochet=0;a.vy=-230;a.pancake=.17;a.rag=.26;a.flip=-2*PI;burst(a,'',sun,10)
 }else{
 a.ricochet=0;a.rag=0;a.vy=a.vx*slope(a.x);a.air=false;a.jumps=0
 }
 }else if(!a.air&&g-a.y>.4){a.air=true;a.jumps=1}
 a.tailV+=((a.vy*.055-8-a.tail)*62-a.tailV*7)*dt;a.tail+=a.tailV*dt;
 if(a.snow||a.roll||(!a.air&&m>.54&&!a.stun)){if(!a.i&&!a.roll&&a.x>L*.57&&!a.scream){burst(a,'刹不住啦！',sun);a.scream=true}a.angle+=a.vx*dt/30}
 else if(abs(a.flip)>.001){let r=clamp(a.flip,-(a.rag?21:14)*dt,14*dt);a.angle+=r;a.flip-=r}
 else a.angle-=Math.atan2(sin(a.angle),cos(a.angle))*dt*15;
 let obj=items[a.seen];
 if(obj&&a.x>=obj[0]){collect(a,obj);a.seen++}
 if(a.rider&&(a.x>finalTen-60||slopeRun(a)))dismount(a,slopeRun(a));
 if(a.pin&&a.x>=L)release(a,false);
 if(a.x>=L){a.finish=clock-(a.x-L)/a.vx;a.x=L;if(!a.i)sound(440,680,940)}
}
// Vents build pressure once the first runner steps on the grate.
// A jump clears the intake, and stragglers can trigger the next eruption.
function erupt(dt){
 airShow=max(0,airShow-dt);
 for(const v of vents){
  v.blast=max(0,v.blast-dt);
  for(const a of team){
   if(a.finish||a.vent||a.fly||a.jet||a.pin||a.x<v.x-140||a.x>v.x+140||ground(a.x)-a.y>56)continue;
   if(a.driver)dismount(a.driver);
   if(a.rider)dismount(a);
   if(!v.group.length)v.wait=.84;
   a.vent=v;v.group.push(a);a.air=false;a.roll=a.stun=a.rag=0;a.vx=180;
  }
  if(!v.group.length)continue;
  v.wait-=dt;
  if(v.wait>0)continue;
  const list=v.group.sort((a,b)=>a.x-b.x);
  v.blast=.54;
  list.forEach((a,i)=>{
   a.vent=null;a.jet=1.09;a.air=true;a.jumps=1;a.vy=-675-36*(i%3);
   a.vx=clamp(610-i*72,230,610);a.flip=(i%2?-1:1)*4*PI;a.flail=.93;
   burst(a,'',sun,10)
  });
  if(list.includes(p)){
   airCount=list.length;airShow=1.18;shake=.22;sound(225,510,850)
  }
  v.group=[]
 }
 for(const a of team)if(a.jet&&a.air&&!a.clash&&ground(a.x)-a.y>62){
  const b=team.find(b=>b!==a&&b.air&&!b.clash&&!b.driver&&!b.finish&&abs(a.x-b.x)<64&&abs(a.y-b.y)<74);
  if(!b)continue;
  a.clash=b.clash=.74;
  const left=a.x<b.x?a:b,right=left===a?b:a;
  left.vx=112;right.vx=683;left.flip=-4*PI;right.flip=4*PI;
  left.vy=max(left.vy,-80);right.vy=max(-295,right.vy-120);
  left.thump=.56;right.flail=.53;
  fx.push({x:a.x,y:a.y-34,vx:240,vy:24,t:.35,impact:'咣！',color:sun},
          {x:a.x,y:a.y-37,vx:-116,vy:-221,t:.8,shoe:true,color:red});
  if(a===p||b===p){sound(140,75);shake=.17}
 }
}
function tick(dt,resolving=false){
 clock+=dt;shake=max(0,shake-dt);
 pack(dt);
 for(let a of team)update(a,dt);
 if(course===2)erupt(dt);
 for(let a of team)tow(a,dt);
 for(let b of balls){
  if(!b.moving&&team.some(a=>a.x>=b.start))b.moving=true;
  if(!b.moving)continue;
  b.x-=dt*b.v;
  for(let a of team){
   let bit=1<<a.i;
   if(a.finish||b.hit&bit)continue;
   let ahead=b.x-a.x;
   if(a.i&&ahead>57&&ahead<149&&(a.i+race+b.start)%3&&!a.air)jump(a);
   if(abs(ahead)>42)continue;
   b.hit|=bit;
   if(ground(a.x)-a.y>51||a.fly)continue;
   // An anchored runner stays in the tug animation until the player releases or tears.
   if(a.pin||a.driver){burst(a,'',white,14);continue}
   if(a.roll||a.boost){burst(a,a.i?'':'刨冰一份！',white,17);continue}
   knock(a,null);a.flail=.65;a.snow=1.35;a.vx=405;a.vy=-280;
   if(!a.i)burst(a,'滚成雪球了！',white)
  }
 }
 for(let a of team){
 if(a.vent||a.driver||a.pin||a.footLock||a.finish||a.bump||a.fly||a.rag)continue;
 if(slopeRun(a)&&!a.chainLock){
  const next=team.filter(b=>!b.driver&&!b.finish&&!b.pin&&b.x>a.x&&b.x-a.x<77&&abs(b.y-a.y)<92&&(!b.chainLock||a.wave)&&!a.wave?.has(b)).sort((b,c)=>b.x-c.x)[0];
  if(next&&(a.vx>next.vx+30||a.wave&&a.vx>365)){rearEnd(a,next);continue}
 }
 if(slopeRun(a))continue;
 for(let b of team){
 if(a===b||b.vent||b.driver||b.pin||b.footLock||b.finish||b.bump||b.fly||abs(a.x-b.x)>46||abs(a.y-b.y)>60)continue;
 if((a.snow||a.roll||a.boost)&&!b.roll&&!b.boost&&a.x<=b.x){knock(b,a);a.bump=.15;break}
 if(a.air&&a.vy>130&&b.y-a.y>39&&!b.air){
 a.vy=-515;a.jumps=1;b.pancake=.34;b.vx*=.68;b.bump=.68;smash(b,a,'踩');burst(b,'',sun);break
 }
 if(!a.air&&!b.air&&a.x<b.x&&a.vx>b.vx+48&&!b.roll&&!b.boost){
 a.flail=b.flail=.4;a.bump=b.bump=.56;
 b.air=true;b.vy=-267;b.jumps=1;a.vx*=.94;b.vx+=22;burst(b,'',white,4);break
 }
 }
 }
 for(const a of team)if(a.pin){
  for(const b of team)if(b!==a&&b!==a.pin.foot&&eligible(b)&&!b.bump&&b.x>a.pin.x+15&&b.x<a.x-20){
   b.vy=-339;b.air=true;b.jumps=1;b.flip=-2*PI;b.bump=.95;b.vx*=.62;burst(b,b===p?'绊倒了！':'',sun)
  }
 }
 cam=p.x-W*(.32+wide*.085);
 // Lift the view before descending so the next obstacle clears the controls.
 let descent=ground(p.x);
 for(let step=55;step<min(550,W*.6);step+=55)descent=max(descent,ground(p.x+step));
 const follow=max(ground(p.x+68),min(ground(p.x)+159,descent-18));
 camY+=(follow-camY)*dt*7;
 camY=min(camY,p.y+floorY-148);
 if(p.pin)camY=max(camY,p.pin.y-48);
 for(let f of fx){f.x+=f.vx*dt;f.y+=f.vy*dt;f.t-=dt;if(!f.msg&&!f.impact)f.vy+=(f.shoe?1020:510)*dt}
 fx=fx.filter(f=>f.t>0);
 if(!resolving&&p.finish){
 mode='result';shot=null;settle=0;shake=freeze=slow=0;
 remaining=Math.ceil(L/70/DT)+1;
 resolveFinish()
 }
}
function resolveFinish(){
 // Run the exact same fixed ticks, spread across visible frames.
 for(let i=0;i<12&&remaining>0&&!team.every(a=>a.finish);i++){
  remaining--;tick(DT,true)
 }
 if(!remaining||team.every(a=>a.finish)){remaining=0;quip=verdict()}
}
function drawObj([pos,t,h],offset){
 let x=pos-cam,y=offset+ground(pos);
 if(x<-70||x>W+75)return;
 if(t==='熔'){
  for(let i=-3;i<=3;i++){
   const py=offset+ground(pos+i*12);
   oval(x+i*12,py,13,8,red,ink,2);
   path([x+i*12-8,py,x+i*12,py-26-12*sin(time*16+i),x+i*12+8,py],sun,red,2)
  }
  label('跳！小心烧线',x,y-64,21,sun,5);return
 }
 if(t==='喷'){
 at(x,y,1,()=>{
 for(let i=-1;i<=1;i++){
 let h=32+19*sin(time*8+i);
 path([i*22-14,0,i*22,-h-22,i*22+14,0],sun,red,5)
 }
 rect(-39,-9,78,16,6,red,ink);
 for(let i of [-22,0,22])path([i-8,3,i,-6,i+8,3],white)
 label('弹射',0,-87,19,sun,5)
 });return
 }
 if(t==='木'){
 at(x,y,1,()=>sprite('log',-39,-60,80,64,()=>{
 rect(-33,-36,66,34,9,'#924522',ink,3);line([-22,-26,19,-26],'#fc9e46',5);
 oval(21,-19,16,18,'#ffd083',ink);oval(21,-19,9,10,null,'#ab6130',3);
 path([-21,-34,-8,-54,4,-34],sun,ink,2);label('!',-8,-40,12,ink)
 }));return
 }
 if(t==='线')drawObj([pos,'冲',h>65?35:145],offset);
 let f={线:sun,鞋:mint,冲:red,飞:'#b59bff'}[t];
 oval(x,y-4,22,5,'#25193966');
 at(x,y-h+sin(time*6+pos)*4,1,()=>sprite("obj"+t+(pos===lastWire),-64,-66,128,106,()=>{
 oval(0,0,33,33,'#ffffff88');oval(0,0,28,28,f,ink,3);oval(0,0,22,22,white);
 if(t==='线')wire(0,2,.85);
 if(t==='冲')bolt(0,0,1.09);
 if(t==='飞'){path([-24,-9,0,0,24,-9,9,13,-9,13],mint,ink);bolt(0,-1,.85)}
 if(t==='鞋')label('»',0,-3,37,ink);
 label(t==='线'?(pos===lastWire?'跳起捡线！':'充电线'):t==='飞'?'飞行':t==='鞋'?'提速':'快充',0,-46,19,f,5)
 }))
}
function button(x,y,w,h,txt,col=sun,size=24,action=''){
 let dy=action==='pause'&&!paused?htOffset():0;
 y=clamp(y,safe.top+h/2+7-dy,safe.bottom-h/2-9-dy);
 let room=band(y+dy,h+12);
 x=clamp(x,room.left+w/2+9,room.right-w/2-9);
 function htOffset(){return max(0,safe.top-9)}
 if(mode==='play'&&quality===2&&!paused&&!selecting){
  rect(x-w/2,y-h/2,w,h,13,col,ink,3)
 }else if(mode==='play'&&quality&&!paused&&!selecting){
  c.save();c.translate(x,y);
  sprite('btn'+w+':'+h+col,-w/2-3,-h/2-3,w+6,h+11,()=>{
   rect(-w/2,-h/2+5,w,h,15,ink);
   rect(-w/2,-h/2,w,h,15,col,ink,4);
   line([-w/2+16,-h/2+6,w/2-16,-h/2+6],'#ffffff73',3)
  });c.restore()
 }else{
 rect(x-w/2,y-h/2+5,w,h,15,ink);
 rect(x-w/2,y-h/2,w,h,15,col,ink,4);
 line([x-w/2+16,y-h/2+6,x+w/2-16,y-h/2+6],'#ffffff73',3);
 }
 label(txt,x,y+1,size,ink);
 if(action)keys.push([x,y+dy,w,h,action])
}
function badge(t,x,y,n=20,color=white,w=120){
 rect(x-w/2,y-18,w,36,13,ink);label(t,x,y+1,n,color)
}
function home(){
 let d=(time*178)%22100,mid=tall?W/2:W*.29,ty=tall?floorY*.31:150;
 sky(d);trees(d%750-970,floorY);track(d%750-970,floorY);
 at(mid,ty,tall?min(1.04,H/772):min(1.15,W/900),()=>{
 for(let [t,y,color] of [['充电宝',-32,sun],['大作战',53,white]]){
 for(let [stroke,width,dy] of [[ink,19,7],[white,13,0],[ink,8,0]])label(t,0,y+dy,87,color,width,stroke)
 }
 bolt(-152,-21,1.7);bolt(153,28,1.7);
 rect(-145,106,290,38,9,ink);stripes(-133,115,4,10);stripes(93,115,4,10);
 label('百公里翻车赛',0,126,23,sun)
 },-.092);
 let z=tall?min(2.22,H/372):min(2.8,W/322),hero=tall?W*.48:W*.718;
 for(let [i,dx,s] of [[3,-88,.46],[1,-54,.63],[2,65,.61],[4,87,.4],[0,0,1]]){
 let a=team[i],x=hero+dx*z;
 a.phase=time*(i?10+i:11)+i;
 oval(x,floorY-4,27*z*s,7*z*s,'#3b2e4477');
 dude(a,x,floorY-9,z*s,'demo')
 }
 let y=floorY+(H-floorY)*.38;
 button(W/2,y,280,68,'开 跑  ▶',sun,33,'start');
 label('跳过木头 · 滚飞对手 · 没线白跑',W/2,y+66,21,white,5);
 button(W-61,35,90,40,muted?'静音':'音效',white,19,'mute')
}
let quality=1, sampleTime=0, samples=0, stats='-- FPS   -- ms';
function monitor(dt){
 if(dt<=0||!Number.isFinite(dt))return;
 sampleTime+=dt;samples++;
 if(sampleTime>=.6){
  stats=Math.round(samples/sampleTime)+' FPS   '+(1000*sampleTime/samples).toFixed(1)+' ms';
  samples=sampleTime=0
 }
}
function gameplay(){
 const normalCam=cam,normalW=W,k=shot?.weight||0,partner=shot?.other;
 const emphasis=shot?.snap?min(1,shot.age/.115):0;
 const z=1+k*(.27+.20*emphasis);
 let off=floorY-camY;
 sky(cam);
 c.save();
 const scale=1-.135*wide*(1-k);
 if(scale<1){
  W/=scale;cam=p.x-(p.x-normalCam)/scale;
  c.scale(scale,scale);off+=floorY*(1/scale-1)
 }
 if(k){
  // Pan in world coordinates so even the terrain behind the trailing foot is drawn.
  const mate=partner||shot.pin;
  const gap=clamp(mate.x-p.x,-215,215);
  const px=W*.3+(W*.39-W*.3-gap*z*.42)*k;
  const py=H*.592-clamp(mate.y-p.y,-97,97)*z*.40;
  cam=p.x-px/z;
  off=((off+p.y)*(1-k)+py*k)/z-p.y;
  c.scale(z,z)
 }
 c.save();c.translate(shake*20*sin(time*165),shake*18*cos(time*133));
 trees(cam,off,W);
 if(cam+W>L){
 let x=L-cam,y=ground(L)+off;
 rect(x-7,y-222,14,225,3,white,ink);rect(x-94,y-238,188,52,9,red,ink,4);
 label('终点验线',x,y-212,29,white,5);stripes(x-27,y-181,6,9)
 }
 track(cam,off,W,H/scale);
 for(let v of vents)if(abs(v.x-cam-W/2)<W/2+180){
  const x=v.x-cam,y=off+ground(v.x);
  rect(x-144,y-10,288,30,8,ink);
  for(let j=-6;j<=6;j++){
   rect(x+j*21-7,y-6,14,18,3,v.group.length?red:sun);
   if(v.blast>0){
    const high=(160+50*sin(time*35+j))*v.blast/.54;
    path([x+j*21-12,y,x+j*21,y-high,x+j*21+15,y],j%2?sun:red)
   }
  }
  rect(x-127,y+23,254,35,8,ink);
  label(v.group.length?'蓄压中 · '+v.group.length+' 位乘客':'火山直梯 · 只上不下',x,y+40,20,sun);
 }
 for(let u of stalls)if(u>cam-180&&u<cam+W+180){
  const x=u-cam,y=off+ground(u);
  rect(x-114,y+38,228,36,8,ink);label('补给站 · 禁止拥挤',x,y+56,21,sun);
  for(let j of [-1,1])line([x+100*j,y+38,x+100*j,y+12],ink,4)
 }
 for(const top of slopes)if(cam<top+1310&&cam+W>top){
  for(let x=top;x<top+850;x+=quality===2?324:quality?216:108)if(x>=cam-45&&x<cam+W+45)at(x-cam,off+ground(x)+59,1,()=>label('»',0,0,42,sun,4),.47);
  if(quality===2){
   const mud=[];
   for(let x=top+870;x<=top+1220;x+=50)mud.push(x-cam,off+ground(x)-4);

   line(mud,course===1?'#ddfbff':'#985134',17)
  }else for(let x=top+870;x<top+1220;x+=quality?54:30)if(x>=cam-32&&x<cam+W+32)oval(x-cam,off+ground(x)-4,27,10,course===1?'#ddfbff':'#985134',ink,2)
 }
 if(k)rect(0,0,W,H,0,'rgba(15,24,54,'+k*.21+')');
 for(let u of hooks)if(abs(u-cam-W/2)<W/2+50)at(u-cam,off+ground(u),1,()=>{
  sprite('hook',-25,-44,50,54,()=>{rect(-16,-10,32,13,4,ink);for(let col of [ink,red])line([0,-6,0,-33,-15,-33,-15,-22],col,col===ink?13:7)});
  if(!p.pin||abs(p.pin.x-u)>50)label('挂线钩',0,-60,18,white,5)
 });
 for(let a of team.slice(1)){
  if(!a.rider&&(!a.rope||!a.cable||a.driver))continue;
  c.save();c.globalAlpha=(a.pin?.95:.65)*(a===partner?1:1-k*.85);drawTow(a,off);c.restore()
 }
 for(let b of balls){
  if(!b.moving||b.hit&1||b.x-cam>W+50||b.x-cam< -50)continue;
  at(b.x-cam,off+ground(b.x)-32,1,()=>sprite("ball",-39,-39,78,78,()=>{
   oval(0,0,34,34,'#ace6ff',ink,4);oval(0,-5,29,27,white);
   for(let j of [-1,1]){oval(j*12,-7,5,8,ink);line([j*6,-12,j*20,-19],ink,4)}
   line([-13,11,0,6,12,11],ink,4)
  }),b.x/35)
 }
 const passenger=p.rider||p.driver;
 const runners=team.slice(1).filter(a=>a!==partner&&a!==passenger);
 if(passenger&&passenger!==partner)runners.push(passenger);
 if(partner)runners.push(partner);
 runners.push(p);
 for(let a of runners){
 let x=a.x-cam,y=off+a.y-6;if(x<-130||x>W+140)continue;
 if(!a.i)drawTow(a,off);
 c.save();if(a.i&&a!==partner)c.globalAlpha*=(1-k*.79)*(passenger&&a!==passenger?.48:1);
 if(a.rocket>.35&&quality!==2){
  for(let j=1;j<=5;j++){
   let u=j*26,dy=j*(a.vy/-30)+sin(j*3+time*43)*9;
   line([x-u,y-40+dy,x-u-24,y-40+dy+4],j%2?sun:white,8-j)
  }
 }let dist=abs(a.x-p.x);
 if(a.i&&a!==partner&&dist<83&&abs(a.y-p.y)<61)c.globalAlpha*=.46;
 if(quality!==2)oval(x,off+ground(a.x)-4,30,7,'#33193955');
 if(quality!==2&&a.draft>.31&&!a.driver&&!a.rag&&!a.pin){
  for(let j=0;j<3;j++)line([x-34,y-24-j*13,x-40-(32+j*21)*a.draft,y-24-j*13],mint,4);
  if(a.draft>.75)label('追风',x,y-112,17,mint,4)
 }
 if(a.vent){
  dude({...a,crush:.12},x,y,1.06);
 }else if(a.snow){
  const radius=43+12*(1-a.snow/1.35);
  oval(x,y-39,radius,radius,'#ebfcff',ink,4);
  at(x,y-39,1,()=>{dude(a,0,32,.74);if(quality!==2)for(let i=0;i<4;i++)oval(38*cos(i*1.57),38*sin(i*1.57),6,5,'#95dafa')},a.phase);
  oval(x,y-39,radius-5,radius-6,null,'#9dedff',5)
 }else if(a.driver){
  hitch(a,x,y,1,a.phase);
  if(!quality)for(let j=0;j<4;j++)oval(x-44-j*11,y-5-abs(sin(a.phase+j))*12,5,4,sun);
 }else dude(a,x,y,a.i?.98:1.18);
 if(a.spark>0&&quality!==2){
  const r=1-a.spark/.62;
  c.save();c.globalAlpha*=1-r*r;
  for(let j=0;j<6;j+=quality===2?6:quality?3:1){
   let b=j*PI/3+r*.57;
   at(x+cos(b)*(46+r*34),y-42+sin(b)*(44+r*19),1-r*.65,()=>{
    path([0,-11,3,-3,9,0,3,3,0,11,-3,3,-9,0,-3,-3],sun,ink,1.8)
   },b)
  }
  c.restore()
 }
 if(!shot&&a.i===4&&a.spares)label('备用 × '+a.spares,x,y-118,18,mint,5);
 if(!shot&&!a.i&&!p.pin&&!p.rocket&&!p.footLock){let yy=y-(a.roll?98:135);label('▼',x,yy,18,sun,4)}
 c.restore()
 }
 for(let o of items)if(o[0]>p.x&&o[0]>=cam-70&&o[0]<=cam+W+75){
  c.save();if(o[0]-p.x<235)c.globalAlpha=1-max(k*.76,clamp((88-o[0]+p.x)/88,0,1)*.85);drawObj(o,off);c.restore()
 }
 if(k&&!shot.snap&&shot.owner.pin===shot.pin){
  let x=shot.pin.x-cam,y=off+shot.pin.y;
  oval(x,y-6,26+3*sin(time*26),14,null,ink,6);
  oval(x,y-6,26+3*sin(time*26),14,null,sun,3);
 }
 let particle=0;
 for(let f of fx)if(quality&&!f.impact&&!f.msg&&!f.shoe&&!f.bit&&++particle%(quality===2?6:3))continue;else if(f.impact){
 let t=1-f.t/.35,x=f.x-cam,y=f.y+off;
 c.save();c.globalAlpha=min(1,f.t*6);
 for(let i=0;i<11;i+=quality===2?5:quality?2:1){
 let r=i*2*PI/11+.13,l=31+t*63;
 at(x+cos(r)*l,y+sin(r)*l,1-t*.4,()=>path([0,-4,16+(i%3)*7,0,0,4],f.color,ink,2),r)
 }
 at(clamp(x+83,55,W-62),max(117,y-77-t*36),.95+.28*sin(PI*t),()=>{
 label(f.impact==='踩'?'啪叽！':f.impact,0,3,32,red,10);label(f.impact==='踩'?'啪叽！':f.impact,0,0,32,sun,5)
 },-.22);c.restore()
 }else if(f.bit==='plug')plug(f.x-cam,off+f.y,1.4,f.t*24);
 else if(f.bit)at(f.x-cam,off+f.y,1,()=>rect(-9,-3,18,6,3,sun,ink,2),f.t*16);
 else if(f.shoe)at(f.x-cam,off+f.y,1.35,()=>shoe(f.color),f.t*19);
 else if(f.msg){
 if(shot||comboTime||p.rider||p.driver||p.snow||p.vent||airShow)continue;
 label(f.msg,clamp(p.x-cam+93,96,W-100),max(90,min(off+f.y,off+p.y-150)),27,f.color,6)
 }else at(f.x-cam,off+f.y,1,()=>rect(-4,-4,9,9,2,f.color,ink,1),f.t*12)
 c.restore();
 c.restore();cam=normalCam;W=normalW;
 c.save();let ht=max(0,safe.top-9);c.translate(0,ht);
 const hud=band(36+ht,60);badge('第 '+(order().indexOf(p)+1)+' / 6',hud.left+65,37,22,sun);
 badge(p.cable?'带线 −8%':'！缺线',hud.left+191,37,21,p.cable?mint:'#ff967b');
 button(W-57,36,91,48,'暂停',white,19,'pause');
 let start=tall?33:hud.left+276,end=tall?W-109:band(36+ht,60).right-343,y=tall?96:36;
 rect(start,y-6,end-start,13,6,white,ink,3);
 rect(start+1,y-5,max(5,(end-start-2)*p.x/L),11,5,sun);bolt(start+(end-start)*p.x/L,y,.72);
 label(Math.floor(km*p.x/L)+' / '+km+' km',end+74,y,19,white,4);
 const pauseKey=keys.find(b=>b[4]==='pause'),chooseX=pauseKey[0]-105,chooseY=pauseKey[1]-ht;
 rect(chooseX-46,chooseY-23,92,46,13,sun,ink,3);label('选图',chooseX,chooseY,21,ink);
 keys.push([chooseX,chooseY+ht,92,46,'choose']);
 if(shot&&k>0){
  c.save();c.globalAlpha=p.pin?1:min(1,k*2.7);
  badge(shot.title,W/2,tall?143:96,23,sun,shot.title.length*24+36);
  c.restore()
 }
 if(!shot&&p.pin){
  const foot=p.pin.foot;
  badge(foot?look[foot.i][0]+'踩住了你的线！':'红钩挂住了你的线！',W/2,tall?143:96,23,sun,260)
 }
 if(!shot&&!p.pin&&!paused&&(clock>=1.85||p.rider||p.driver)){
  const msg=p.vent?'全员蹲好，准备升空！':airShow?(airCount>1?airCount+' 个充电宝，一锅端！':'起飞！没有降落伞！'):p.snow?'滚成雪球了！':p.rider?look[p.rider.i][0]+'：师傅，捎一段！':p.driver?'搭上了'+look[p.driver.i][0]+'的顺风车！':comboTime?'连环追尾 × '+combo:slopeRun(p)?'大下坡！刹不住啦！':p.draft>.51?'跟跑加速！':'';
  if(msg)badge(msg,W/2,96,22,sun,msg.length*24+38)
 }
 if(!shot&&!paused&&!p.pin&&!p.rider&&!p.driver&&clock<1.85)badge(maps[course]+' · '+km+' km',W/2,94,18,course===1?mint:sun,248);
 c.restore();
 let by=min(H-(tall?88:62),safe.bottom-48);
 if(p.pin){
  const r=1-p.pin.t/1.02;
  rect(W/2-99,by-28,198,8,4,ink);
  rect(W/2-98,by-27,max(2,196*r),6,3,sun)
 }
 let tip=p.vent?'正在蓄压…':p.rider?'拖着跑，或连按甩飞':p.driver?'跳跃下车':slopeRun(p)?(course===1?'跳过积雪！':'跳起躲泥潭！'):p.pin?(p.pin.taps?'再滚一次就断！':'等松开，或连滚扯断'):p.footLock?'踩到线了！':p.x>lastWire?(p.cable?'带线冲刺！':'完了，线呢？'):p.x>lastWire-800?'最后一根线，跳！':p.cable?'跳过挂线钩 · 翻滚撞人':'地上捡线 · 跳起加速';
 const lift=eligible(p)&&team.some(b=>b!==p&&b.cable&&eligible(b)&&b.x>=100&&b.x<=finalTen-200&&!slopeRun(b)&&b.x-p.x>=88&&b.x-p.x<=177&&abs(ground(p.x)-b.y)<=94);
 if(lift)button(W/2,by,208,65,'抓线搭车',sun,23,'ride');
 else badge(tip,W/2,by,19,p.pin?sun:white,223);
 button(tall?141:138,by,tall?236:224,76,p.vent?'蹲好！':p.driver?'下车':p.rider?(p.tugs?'再按！甩飞':'连按扯线'):p.pin?(p.pin.taps?'再按！弹射':'连按扯线'):p.cd?'翻滚  '+p.cd.toFixed(1)+'s':'翻滚冲撞',p.cd&&!p.pin&&!p.rider&&!p.driver?'#bbc2cc':mint,24,'spin');
 button(W-(tall?141:138),by,tall?236:224,76,p.vent?'准备升空':p.pin?'等松开…':p.jumps===1?'二段跳！':'跳跃',sun,24,'jump');

 if(selecting){picker();return}
 if(!paused){
  const y=(tall?196:99)+ht, x=band(y,58).left+10;
  rect(x,y-28,252,56,12,ink);
  label(['高清','流畅','极速'][quality]+' ↻',x+39,y,19,sun);
  label(stats,x+163,y-11,16,white);
  label(canvas.width+'×'+canvas.height+'  '+(cached()?'缓存开':'直绘'),x+163,y+11,16,mint);
  keys.push([x+126,y,252,56,'quality'])
 }
 if(paused){
 rect(0,0,W,H,0,'#121a39bb');keys=[];
 label(maps[course],W/2,H*.23,44,sun,7);
 button(W-116,H*.22,140,52,muted?'开启音效':'关闭音效',white,21,'mute');
 button(W/2-121,H*.43,220,60,'继续跑',sun,25,'pause');
 button(W/2+121,H*.43,220,60,'重跑本图',white,23,'same');
 button(W/2,H*.69,275,62,'选择赛道',mint,24,'choose')
 }
}
function picker(){
 keys=[];
 rect(0,0,W,H,0,'#101c38');
 const cx=W/2,y=(safe.top+safe.bottom)/2,colors=[sun,'#a9efff','#ff9a60'];
 const w=min(274,(band(y,312).width-60)/3);
 label('选择你的受罪方式',cx,y-184,39,white,6);
 for(let i=0;i<3;i++){
  const x=cx+(i-1)*(w+16),col=colors[i],selected=course===i;
  rect(x-w/2,y-130,w,264,22,col,selected?white:ink,selected?6:4);
  rect(x-w/2+8,y-122,w-16,98,16,['#37b990','#4885c6','#953745'][i]);
  c.save();c.beginPath();c.rect(x-w/2+8,y-122,w-16,98);c.clip();
  for(let j=-1;j<=1;j++){
   const u=x+j*76;
   path([u-75,y-24,u,y-101+j*8,u+71,y-24],['#126556','#c7f3ff','#411e4a'][i]);
   if(i)path([u-24,y-73+j*8,u,y-101+j*8,u+27,y-72+j*8,u+7,y-78,u-3,y-66],i===1?white:red)
  }
  c.restore();
  const a={i:[0,4,1][i],phase:time*12,angle:0,x:0,crush:0,tail:0};
  dude(a,x,y-32,.89,'demo');
  label(maps[i],x,y+1,min(26,w/7),ink);
  label(distance[i]+' km',x,y+44,36,ink);
  label(['抓线搭车 · 终点验线','双坡打滑 · 滚成雪球','岩浆烧线 · 集体升空'][i],x,y+94,min(20,(w-16)/11),ink);
  keys.push([x,y,w,264,'map'+i])
 }
 button(cx-125,y+193,217,54,'返回',white,23,'back');
 button(cx+125,y+193,217,54,'随机参赛',mint,23,'start')
}
function verdict(){
 const place=order().indexOf(p)+1,valid=order(true).filter(a=>a.finish),rank=valid.indexOf(p)+1;
 const missed=['100 公里都跑完了，差了最后 20 厘米。','人没冻坏，线没带来。','168 公里的续航，0 厘米的充电线。'];
 const wins=['冠军感言：我只是这根线的运输工具。','滑了 66 公里，幸好线没滑走。','飞越火山，保住了唯一的常温配件。'];
 const passed=['百公里越野，最后比的是接口。','刹车失灵，充电正常。','全程发烫，验线时终于派上用场。'];
 const promoted=['前面拼腿，轮到我拼配件。','别人滑出赛道，我滑上领奖台。','火山没淘汰他们，验线台做到了。'];
 return !rank?missed[course]:rank===1?(place>1?promoted:wins)[course]:passed[course]
}
function cast(){
 const raw=order().indexOf(p)+1,valid=order(true).filter(a=>a.finish);
 const winner=valid[0],rank=valid.indexOf(p)+1;
 const lead=order()[0];
 const queue=order().slice(1,winner?order().indexOf(winner):team.length);
 return {raw,rank,lead,winner,place:1,queue}
}
function duration(){return 7.65+cast().queue.length*.92}
function result(){
 let {raw,rank,lead,winner:champ,place}=cast(),x=W/2,base=H*.55;
 sky(clock*180);track(-500,base+40);
 if(settle<duration()&&!selecting){
  const scale=min(1.14,(safe.bottom-safe.top-12)/456,band(H/2,H*.78).width/596);
  at(x,(safe.top+safe.bottom)/2+scale*122,scale,()=>ceremony(settle,lead,champ,place,'',cast().queue,km));
  if(settle>1)button(W-78,46,115,49,'跳过 ›',white,20,'skip');
  return
 }
 const won=rank===1;
 if(champ&&champ!==p)dude(champ,x+125,base,champ.i===3?1.38:1.61,'win');
 let px=x-(champ!==p?125:0);
 if(!rank){
  at(px,base-60,1,()=>dude(p,0,65,1.76,'lose'),PI*.51);
  for(let i=0;i<3;i++)bolt(px-50+51*i,base-123+sin(time*8+i)*9,.7)
 }else dude(p,px,base,1.5,won?'win':'check');
 let title=!champ?'冠军空缺':won?raw===1?'冠军！':'递补冠军！':rank?'完赛第 '+rank+' 名':raw===1?'第一名，成绩无效！':'成绩无效！';
 label(title,x,base-243,44,sun,10);
 badge(km+' km  ·  冲线第 '+raw+' 名  ·  '+(p.cable?'验线通过':'没带充电线'),x,base-190,20,white,384);
 const boxWidth=min(666,band(base+32,72).width-18);
 rect(x-boxWidth/2,base,boxWidth,64,15,ink);
 label(quip,x,base+32,min(25,(boxWidth-26)/quip.length),sun);
 button(x-121,base+112,225,58,'选择赛道',mint,23,'choose');
 button(x+121,base+112,225,58,'重跑本图',white,23,'same');
 button(x,base+183,230,48,'随机参赛',sun,21,'start');
 if(selecting)picker()
}
function act(key){
 if(remaining)return;
 if(!key)return;
 if(key==='quality'&&mode==='play'&&!paused&&!selecting){
  quality=(quality+1)%3;setQuality(quality);samples=sampleTime=0;stats='-- FPS   -- ms';return
 }
 if(key==='choose'){selecting=true;return}
 if(selecting&&(key==='pause'||key==='back')){selecting=false;return}
 if(mode==='result'&&settle<duration()&&!selecting){if(key==='skip'&&settle>1)settle=duration();return}
 if(key==='mute'){muted=!muted;if(muted)stopSounds();return}
 if(key==='same'||key.startsWith('map')){let id=key==='same'?course:Number(key.slice(-1));bag=[];reset(id);mode='play';race++;sound(460,820);return}
 if(key==='start'||key==='home'){reset();mode=key==='home'?'home':'play';if(mode==='play'){race++;sound(460,820)}return}
 if(selecting||mode!=='play')return;
 if(key==='pause'){paused=!paused;if(paused)stopSounds();return}
 if(paused)return;
 if(key==='ride')team.some(b=>b!==p&&tryHitch(b,p));if(key==='jump')jump(p);if(key==='spin')spin(p)
}
function enable(){audio=typeof Audio!=="undefined"}

function tap(u,v){
 const x=u*W,y=v*H;if(!hit(x,y))return;
 const k=keys.find(([a,b,w,h])=>abs(x-a)<=w/2+3&&abs(y-b)<=h/2+5);
 enable();act(k?k[4]:mode==='play'&&!paused&&y>88?'jump':'')
}
function draw(dt,raw=dt){
 if(mode==='play'&&!paused&&!selecting){monitor(raw);adapt(dt)}
 syncView(time,floorY);
 if(selecting)time+=dt;
 if(!paused&&!selecting){
 time+=dt;
 if(mode==='play'){
 const rate=advanceShot(dt);
 if(freeze>0){freeze-=dt;lag=0}else{lag+=dt*min(rate,slow>0?.45:1);slow=max(0,slow-dt)}while(lag>=DT&&mode==='play'&&freeze<=0){tick(DT);lag-=DT}
 }else if(remaining){
 resolveFinish()
 }else if(mode==='result'){
 for(let a of team)a.phase+=dt*12;
 if(settle<duration()){
  const {lead,winner,place}=cast();
  function cue(at,...f){if(settle<at&&settle+dt>=at)sound(...f)}
  if(place===1){cue(.28,1590,1060);cue(.81,1490,670);cue(1.34,1590,970)}
  cue(1.96,260,170,76);cue(2.45,1120,1130);
  if(!lead.cable){cue(3.28,380);cue(3.77,290);cue(4.26,190);cue(5,78,55,125);cast().queue.forEach((_,j)=>cue(6.21+j*.92,109,54));if(winner)cue(6.48+cast().queue.length*.92,670,1200)}
  else {cue(3.57,610,1100);cue(5,500,780)}
 }
 settle+=dt
 }
 }
 keys=[];
 if(remaining){
  sky(time*180);track(-500,H*.68);dude(p,W*.5,H*.68,1.5,'demo');
  badge('冲线！正在验线',W*.5,H*.39,26,sun,278)
 }else if(mode==='home')home();else if(mode==='play')gameplay();else result();

}
function key(code){
 let k={KeyQ:'quality',KeyM:'choose',KeyE:'ride',KeyD:'spin',Digit1:'map0',Digit2:'map1',Digit3:'map2',Space:'jump',ArrowUp:'jump',KeyW:'jump',ArrowDown:'spin',KeyS:'spin',Escape:'pause',Enter:'start'}[code];
 if(!selecting&&mode==='result'&&settle<duration()&&code==='Space'){act('skip');return}
 if(selecting&&!['pause','start','map0','map1','map2'].includes(k))return;
 if(k){enable();act(k==='jump'&&mode!=='play'?'start':k)}
}
function suspend(){stopSounds();if(mode==='play')paused=true}
act('map0');
return {resize,draw,key,tap,suspend}
}
