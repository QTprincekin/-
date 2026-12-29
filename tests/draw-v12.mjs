import {strict as assert} from 'node:assert';
const version='V0.12';for(const level of [0,1,2]){
 const {createDetail}=await import('../小站'+version+'/scenes/detail.js');
 const {createFeed}=await import('../小站'+version+'/scenes/feed.js');
 for(const id of [0,1,2]){
 let calls=0,paints=0,depth=0,seed=123;
 Math.random=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 function canvas(){
 const c=new Proxy({globalAlpha:1},{get(o,k){if(k in o)return o[k];return o[k]=()=>{calls++;if(k==='save')depth++;if(k==='restore')depth--;if(['stroke','fill','fillText','strokeText','drawImage','fillRect'].includes(k))paints++;if(k==='createLinearGradient')return {addColorStop(){}}}}});
 return {getContext:()=>c}
 }
 globalThis.window={devicePixelRatio:2};
 globalThis.document={createElement:canvas};
 const game=id<0?createFeed(canvas(),()=>{}):createDetail(canvas());
 game.resize(...(id<0?[390,761]:[844,390]));
 for(let i=0;i<level;i++)game.key("KeyQ");if(id>=0)game.key('Digit'+(id+1));
 for(let i=0;i<600;i++){if(id>=0&&i%91===49)game.key('Space');game.draw(1/60);assert.equal(depth,0)}
 console.log(version,["流畅","极速","高清"][level],id,Math.round(calls/600),'canvas calls/frame',Math.round(paints/600),'paints/frame');
 }
}
