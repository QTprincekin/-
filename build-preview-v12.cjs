const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{spawnSync}=require('node:child_process');
process.chdir(__dirname);
const cli=path.join(require('node:os').homedir(),'AppData','Local','Programs','douyin-interact-bridge-cli','douyin-interact-bridge-cli.exe');
function run(name,...args){
 const r=spawnSync(cli,[...args,'--json'],{encoding:'utf8',maxBuffer:64*1024*1024});
 if(r.error)throw r.error;
 if(r.stderr&&name)fs.writeFileSync(path.join(out,name+'.log'),r.stderr);
 if(name)fs.writeFileSync(path.join(out,name+'.json'),r.stdout);
 const j=JSON.parse(r.stdout);
 for(const e of j.errors||[]) console.error(e.rule,e.file,e.line,e.message,e.fix||'');
 if(r.status!==0||!j.ok||j.selftest?.error||j.report?.errors?.length)throw Error(j.error||j.selftest?.error||'请查看 '+name+' 报告');
 return j;
}
const out=path.resolve('preview-evidence',String(Date.now()));
try{

 fs.mkdirSync(out,{recursive:true});
 console.log('V0.12 性能版，报告目录',out);
 const src='小站V0.12';
 const v=run(null,'version');
 if(v.channel!=='release'||(v.latest&&v.latest!==v.version))throw Error('请更新抖音小站正式版 CLI');
 for(const t of ['tests/draw-v12.mjs','tests/surface-v12.mjs','tests/races-v12.cjs']){
  if(spawnSync(process.execPath,[t],{stdio:'inherit'}).status!==0)throw Error('测试失败：'+t);
 }
 if(!run(null,'auth','status','--require-access').access_granted)throw Error('授权不可用');
 console.log('校验并打包…');
 run('check','check',src);
 const zip=path.resolve('充电宝大作战-V0.12-抖音小站-'+path.basename(out)+'.zip');
 const pack=run('pack','pack',src,'--out',zip);
 const hash=crypto.createHash('sha256').update(fs.readFileSync(zip)).digest('hex');
 if(pack.sha256?.toLowerCase()!==hash)throw Error('ZIP 校验失败');
 console.log('已打包',zip);
 const tap=(id,scene,name,x,y,expect)=>({id,scene,name,canvas_point:{x,y},gesture:{type:'tap'},expect});
 const actions=path.join(out,'actions.json');
 // 390 × 761 Feed viewport. Button centre at y=583, excluding host bottom navigation.
 const enterY=.766;
 const steps=[
  tap('feed-enter-detail','feed','换你跑',.5,enterY,{scene:'detail'}),
  tap('detail-jump','detail','跳跃按钮反馈',.844,.862,{region_change:{x:.798,y:.84,width:.09,height:.045,min_fraction:.025}}),
  tap('feed-return-reenter','feed-return','返回后再进正赛',.5,enterY,{scene:'detail'})
 ];
 const ids=new Set();
 for(const step of steps){
  if(!step.id||ids.has(step.id)||!Object.values(step.canvas_point).every(n=>n>0&&n<1))throw Error('触控用例缺少唯一 ID 或坐标越界：'+step.name);
  ids.add(step.id);
 }
 fs.writeFileSync(actions,JSON.stringify({steps},null,2));
 fs.writeFileSync(path.join(out,'sha256.txt'),hash);
 const base=['preview',zip,'--no-open','--port','0','--selftest-browser','auto'];

 for(const scene of ['detail','feed']){
  console.log(scene==='detail'?'横屏冷启动…':'双像素比操作自检…');
  const r=run(scene,...base,'--scene',scene,'--evidence',path.join(out,scene),...(scene==='feed'?['--dpr','both','--actions',actions]:[]));
  const a=r.selftest;
  if(a.startup!=='passed'||a.stability!=='passed')throw Error('启动或稳定性未通过');
  if(scene==='feed')for(const n of [1,2]){
   const v=a.pixel_ratio_runs.find(x=>x.device_pixel_ratio===n);
   if(!v||v.round_trip!=='passed'||v.actions!=='passed'||!steps.every(t=>v.steps.some(x=>x.id===t.id&&x.status==='passed'&&x.dispatch==='sent'&&x.sent_events>=2)))throw Error('触控覆盖不足 DPR '+n);
  }
  console.log(scene,'通过');
 }
 console.log('新版打包及自检完成。未上传，未修改旧版草稿。');
 if(process.argv.includes('--device')){
  const old=JSON.parse(fs.readFileSync('preview-evidence/1798562689713/upload-result.json','utf8'));
  const task='7724720614756322058';
  if(!old.ok||old.task_id!==task||old.title!=='充电宝大作战')throw Error('原草稿不匹配');
  const screen=path.join(out,'feed','dpr-1-feed-first-screen.png');
  if(!fs.statSync(screen).size)throw Error('缺少本版首屏');
  const lock=path.resolve('preview-evidence','v12-'+task+'.lock');
  const receipt=path.join(out,'upload-result.json');
  if(fs.existsSync(lock)){
   const prev=JSON.parse(fs.readFileSync(lock,'utf8'));
   const last=JSON.parse(fs.readFileSync(prev.receipt,'utf8'));
   if(prev.hash!==hash||!last.ok||last.task_id!==task||!last.version)
    throw Error('已有上传记录，需核对草稿以免重复上传：'+prev.receipt);
   console.log('同包已上传，复用任务',task,last.version);
  }else{
   const build=path.join(out,'mobile');
   const unpack=spawnSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',
    'Add-Type -AssemblyName System.IO.Compression.FileSystem; [IO.Compression.ZipFile]::ExtractToDirectory($env:V12ZIP,$env:V12DIR)'],
    {stdio:'inherit',env:{...process.env,V12ZIP:zip,V12DIR:build}});
   if(unpack.status!==0||!fs.existsSync(path.join(build,'game.json'))||
      crypto.createHash('sha256').update(fs.readFileSync(zip)).digest('hex')!==hash)
    throw Error('无法核验本版上传目录');
   fs.writeFileSync(lock,JSON.stringify({hash,receipt}),{flag:'wx'});
   console.log('更新原草稿并提交首屏样式审核，不投稿、不发布。');
   const result=run('upload-result','upload',build,'--task',task,'--first-screen',screen);
   if(result.task_id!==task||!result.version||result.version===old.version)throw Error('未确认新草稿版本，请检查上传回执');
   console.log('草稿已更新',task,result.version);
  }
  const qr=run(null,'real-device-preview',task,'--mode','preview');
  if(!qr.qr_path||!fs.existsSync(qr.qr_path))throw Error('未找到预览码');
  console.log('使用授权账号的抖音扫一扫：',qr.qr_path);
  spawnSync('explorer.exe',[path.resolve(qr.qr_path)],{timeout:4000});
 }
}catch(e){console.error('未完成：',e.message);process.exitCode=1}
