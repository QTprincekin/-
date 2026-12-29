import {pointerToCanvasUV} from './pointer-coordinates.js';
import {createFeed} from './scenes/feed.js';
const ready=dy.deferFeedReady();
const canvas=document.getElementById('game');
let scene,detail,wanted,visible=false,pending=false,sent=false,oldTime=0,frameId=null,snapshot,load;
function enter(){
 if(pending)return;
 pending=true;
 Promise.resolve().then(()=>dy.enterDetail()).catch(err=>console.warn('进入横屏失败',err)).finally(()=>pending=false)
}
const feed=createFeed(canvas,enter);
function layoutScene(){
 if(!scene||!visible||!window.innerWidth||!window.innerHeight)return;
 scene.resize(window.innerWidth,window.innerHeight,snapshot);
 scene.draw(0);
 if(!sent){sent=true;ready()}
 if(frameId===null)frameId=requestAnimationFrame(loop)
}
function loop(t){
 frameId=null;if(!visible||!scene)return;
 const raw=oldTime?Math.max(0,(t-oldTime)/1000):0;
 scene.draw(Math.min(.06,raw),raw);
 oldTime=t;frameId=requestAnimationFrame(loop)
}
async function sync(){
 if(!visible)return;
 if(wanted==='detail'){
  if(!detail){
   scene=null;
   try{
    load=load||import('./scenes/detail.js');
    let module=await load;
    if(wanted!=='detail'||!visible)return;
    detail=detail||module.createDetail(canvas);
   }catch(error){load=null;console.error(error);return}
  }
  scene=detail
 }else scene=feed;
 oldTime=0;layoutScene()
}
canvas.addEventListener('pointerdown',e=>{
 if(!scene||!visible)return;
 const uv=pointerToCanvasUV(e,canvas);
 if(uv)scene.tap(uv.x,uv.y)
});
window.addEventListener('resize',()=>{snapshot=dy.refreshSafeArea();layoutScene()});
const sub=dy.watchSafeArea(s=>{snapshot=s;layoutScene()});
dy.onLifecycleChange(state=>{
 const next=state.scene??'feed';
 if(!state.visible||next!==wanted){scene?.suspend?.();oldTime=0}
 visible=state.visible;wanted=next;
 if(visible)sync()
});
