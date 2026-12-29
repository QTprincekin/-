import {strict as assert} from 'node:assert';
import {createDetail} from '../小站V0.12/scenes/detail.js';
import {createFeed} from '../小站V0.12/scenes/feed.js';
globalThis.window={devicePixelRatio:2};
const labels=[];let count=0,cache=0;
function canvas(){
 const ctx=new Proxy({globalAlpha:1,fillText(t,x,y){labels.push([t,x,y])}},{get(o,k){if(k in o)return o[k];return o[k]=()=>{if(k==='drawImage')count++;return {addColorStop(){},width:30}}}});
 return {getContext:()=>ctx}
}
for(const fallback of [true,false]){
 globalThis.document={createElement(){if(fallback)throw Error('no offscreen');cache++;return canvas()}};
 const c=canvas(),scene=createDetail(c);
 scene.resize(844,390);
 assert.equal(c.width,1055);
 function press(name){
  const label=labels.findLast(([text])=>text===name);
  assert.ok(label,name);
  scene.tap(label[1]/(844*560/390),(label[2]+(name==='暂停'?75:0))/560);
  labels.length=0;scene.draw(1/60)
 }
 for(let i=0;i<8;i++)scene.draw(.06,.1);
 assert(labels.some(([t])=>t==='10 FPS   100.0 ms'));
 press('流畅 ↻');assert.equal(c.width,717);
 press('极速 ↻');assert.equal(c.width,1688);
 press('高清 ↻');assert.equal(c.width,1055);
 press('跳跃');assert(labels.some(([t])=>t==='二段跳！'));
 press('暂停');press('继续跑');
 scene.key('Digit1');scene.draw(0);
 press('翻滚冲撞');assert(labels.some(([t])=>t.startsWith('翻滚  ')));
 scene.key('KeyQ');scene.key('KeyQ');
 for(let i=0;i<120;i++)scene.draw(1/60);
 assert.equal(c.width,1688);
 for(let i=0;i<35;i++)scene.draw(1/30);
 assert.equal(c.width,1266);
 for(let i=0;i<35;i++)scene.draw(1/30);
 assert.equal(c.width,844);
 scene.tap(.844,.862);
 scene.draw(.03);
 const feed=createFeed(c,()=>{});
 feed.resize(390,761);
 feed.draw(.016);
 assert.equal(c.width,780);
 assert.equal(count>0,!fallback);
}
assert(cache<130);
console.log('横屏分辨率调节、竖屏恢复、图形缓存及兼容回退测试通过');



