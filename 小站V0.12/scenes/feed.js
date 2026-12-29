import {studio} from '../studio.js';
export function createFeed(canvas,enter){
 const {hitch,cableBeat,ceremony,c,ink,sun,red,mint,white,sin,cos,abs,min,max,PI,clamp,paint,rect,oval,path,line,at,label,bolt,stripes,look,plug,wire,ground,slope,shoe,dude,sky,track,trees,layout,band,hit,update}=studio(canvas);
 let W,H,safe,base,top,span,t=0,age=0,hitAge=3,keep=false,who=1,buttons=[];
 const tug=1.68;
 let elapsed=0;
 const actors=look.map((_,i)=>({i,phase:0,x:0,angle:0,tail:0,crush:0}));
 function resize(w,h,snapshot){
  ({W,H,safe}=layout(w,h,snapshot,'feed'));
  top=max(safe.top+6,H*.08);span=min(safe.bottom-12,H*.82)-top;
  base=top+span*.63;
 }
 function clearPose(a){a.angle=a.rag=a.air=a.pancake=a.thump=0}
 function launch(wire){
  keep=wire;age=tug;elapsed=hitAge=0;clearPose(actors[who])
 }
 function draw(dt){
  const caughtBefore=age<tug;
  elapsed+=dt;
  const speed=keep?1:caughtBefore?cableBeat(age,false).rate:elapsed<.035?0:cableBeat(elapsed,true).rate;
  t+=dt*speed;age+=dt;hitAge+=dt*speed;
  if(age>=13.94){
   clearPose(actors[who]);age=0;hitAge=3;who=who%5+1;keep=false
  }
  if(age>=tug&&age-dt<tug&&hitAge>2)launch(false);
  const s=min(1.05,span/810),cx=W/2,r=hitAge;
  const d=(t*265)%800-990;
  update(t,base);sky(t*185%21000);trees(d,base);track(d,base);
  for(let a of actors)a.phase=t*(11+a.i)+a.i;
  const movie=age>=4.70;
  if(movie){
   let stampTime=min(keep?7.55:9.39,(age-4.70)*1.15);
   const hero={...actors[0],cable:keep},other={...actors[who],cable:true};
   let scale=min((span*.61)/452,band(top+span*.32,span*.6).width/551,1.13);
   at(cx,top+span*.325+scale*120,scale,()=>ceremony(stampTime,hero,keep?hero:other,1,keep?'跑第一还带了线，这才叫冠军！':'恭喜夺冠！有效期截至验线前。',keep?[]:[actors[1+who%5],actors[1+(who+1)%5]]))
  }else{
  const caught=age<tug, pulse=keep?0:cableBeat(caught?age:elapsed,!caught).weight;
  const zoom=1+pulse*(caught?.075:.13);
  c.save();c.translate(cx,base-120);c.scale(zoom,zoom);c.translate(-cx,120-base);
  const run=min(1,age/.68),seat=cx-177+run*56;
  const hx=cx+66+run*36+sin(18*t)*5,hy=base-8;
  const hero=actors[0],fare=actors[2];
  if(caught){
   const y=base-8-abs(sin(t*13))*17;
   for(let col of [ink,sun])line([hx,hy-89,cx,y-53,seat+53,y-71],col,col===ink?18:9);
   hitch(fare,seat,y,1.7*s,t*13);
   for(let j=0;j<4;j++)oval(seat-69-j*15,y-9-j*6,9,7,white,ink,2);
   label('师傅，捎一段！',seat,base-207*s,32,sun,7);
   dude({...hero,cable:false},hx,hy,2.14*s,'demo')
  }else{
   const u=min(1,r/.86),arc=4*u*(1-u),down=clamp((r-.65)/.89,0,1);
   if(r<.97){
    at(seat-158*u,base-91-213*arc,1,()=>dude({...fare,thump:1,air:true,rag:1,angle:-u*10},0,75,1.52*s));
    at(seat+56,base-99-252*arc,1.8,()=>shoe(red),r*18);
    if(!keep)wire(cx-72-u*142,base-65-163*arc,1.45)
   }
   const groundY=x=>base-128*down+(x-cx)*.32*down;
   if(down){
    const a=groundY(0),b=groundY(W);
    path([-45,a-14,W+45,b+14,W+45,base+145,-45,base+145],'#994f35',ink,6);
    line([-45,a-14,W+45,b+14],sun,12)
   }
   for(let i=0;i<3;i++){
    const v=clamp((r-1.26-i*.17)/.85,0,1),x=cx+210+i*110-316*down+v*132;
    if(r<.65)continue;
    const y=groundY(x)-8;
    at(x,y-65-v*(1-v)*655,1,()=>dude({...actors[[4,1,5][i]],air:v>0,roll:v===0,rag:v>0,angle:t*12+v*8},0,62,1.44*s));
    if(v>0&&v<1)at(x-22,y-98-v*(1-v)*869,1.28,()=>shoe(white),r*14+i)
   }
   const x=hx+70*arc-316*down+clamp((r-1.28)/1.1,0,1)*394;
   dude({...hero,cable:keep,boost:1,air:true,roll:r<1.75,angle:r<1.75?r*14:0},x,groundY(x)-8-194*arc,1.94*s);
   if(r<.44)label(keep?'下车！':'啪！',cx-39,base-154,60,sun,11);
   if(r>1.22&&r<2.4)label('追尾 × '+min(4,2+Math.floor((r-1.22)/.19)),cx-146,base-329*s,40,sun,9)
  }
  c.restore();
  const titleScale=min(s,band(top+span*.09,span*.25).width/494);
  at(cx,top+span*.09,titleScale,()=>{
   for(let [col,b,dy] of [[ink,16,6],[white,12,0],[ink,7,0]])for(let i=0;i<6;i++)label('充电宝大作战'[i],(i-2.5)*72,dy,72,i<3?sun:white,b,col);
   if(!caught)return;
   rect(-188,53,376,49,9,ink);stripes(-175,65,4,12);stripes(127,65,4,12);label(keep?'这次带线跑！':'我的线成了顺风车',0,78,27,sun)
  },-.065);
  }
  buttons=[];
  function control(y,w,h,txt,f,key){
   w=min(w,band(y,h+14).width-18);
   rect(cx-w/2,y-h/2+7,w,h,22,ink);rect(cx-w/2,y-h/2,w,h,22,f,ink,5);
   line([cx-w/2+21,y-h/2+9,cx+w/2-21,y-h/2+9],'#ffffff99',5);
   label(txt,cx,y+1,min(h*.46,w/(txt.length+.65)),ink);
   buttons.push({x:cx,y,w,h,key})
  }
  let height=max(88,min(104,span*.133));
  control(top+span*.737,432,height,movie?(keep?'丢线再冲一次':'带线再跑一次'):(keep?'丢线冲刺！':'扯断甩飞！'),sun,'bump');
  control(top+span*.919,392,height,'换你跑  ▶',mint,'detail')
 }
 function tap(u,v){
  let x=W*u,y=H*v;
  if(!hit(x,y))return;
  let b=buttons.find(o=>abs(x-o.x)<o.w/2&&abs(y-o.y)<o.h/2);
  if(b?.key==='detail'){enter();return}
  if(b||y>top+.22*span&&y<base+9)launch(age>=4.70?!keep:false)
 }
 return {resize,draw,tap}
}
