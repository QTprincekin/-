const fs = require('node:fs');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const read = path => fs.readFileSync(path, 'utf8').replaceAll('\r', '');
const html = read('充电宝大作战-V0.12-三赛道.html');
new vm.Script(html.split('<script>')[1].split('</script>')[0]);
const functions = ['studio', 'scenes/feed', 'scenes/detail'].map(name => {
  const source = read('小站V0.12/' + name + '.js');
  const body = source.slice(source.indexOf('export function ') + 7).trim();
  assert.ok(html.includes(body), '预览版未同步 ' + name);
  return body;
});

// Inject a fixture only in the VM. The shipped game has no test commands.
function simulate(id, strategy) {
  W = 1000;
  H = 560;
  floorY = 380;
  reset(id);
  mode = 'play';
  race = strategy;
  let nearby = 0, samples = 0, group = false, clashSeen = false;
  for (let k = 0; k < 9000 && mode === 'play'; k++) {
    if (p.pin && strategy % 2) { spin(p); spin(p); }
    if (strategy > 1 && k % (207 + strategy * 9) === 15) spin(p);
    if (strategy > 3 && k % (105 + strategy * 8) === 70) jump(p);
    if (p.x >= L / 2) {
      samples++;
      nearby += team.filter(b => b !== p && !b.finish && b.x - p.x < 550 && b.x - p.x > -310).length >= 2;
      group ||= airCount > 1;
      clashSeen ||= p.clash > 0;
    }
    tick(DT);
  }
  let frames=0;while(remaining&&frames<2500){resolveFinish();frames++}
  if (mode !== 'result' || team.some(a => !a.finish || a.x !== L)) throw Error('赛程未结束');
  const eligible = [...team].sort((a,b) => a.finish - b.finish).find(a => a.cable);
  if (cast().winner !== eligible) throw Error('递补顺序错误');
  return {frames, km, seconds:p.finish, nearby:nearby/samples, group, clashSeen};
}
const code = functions.join('\n').replace('return {resize,draw,key,tap,suspend}', 'return ' + simulate.toString());
const run = vm.runInNewContext(code + '\ncreateDetail({getContext:()=>({})})', {window:{}});
for (const [id, km] of [100,66,168].entries()) {
  const runs = Array.from({length:12}, (_,j) => run(id,j));
  assert.ok(runs.every(r => r.km === km && Number.isFinite(r.seconds)));
  if (km === 168) assert.ok(runs.some(r => r.group && r.clashSeen));
  const mean = key => runs.reduce((sum,r) => sum + r[key],0) / runs.length;
  console.log("finish frames max", Math.max(...runs.map(r=>r.frames)),km, 'km', runs.length, 'runs', mean('seconds').toFixed(1), 's',
    Math.round(mean('nearby') * 100) + '% nearby', mean('group') * runs.length, 'group launches',
    mean('clashSeen') * runs.length, 'runs with midair hits');
}
