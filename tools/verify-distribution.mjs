// 遍历所有答卷，验证打包后的判分、候选确认和经历选择。
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import assert from 'node:assert/strict';
const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
const bundle=read('index.html').split('<script>')[1].split('// --- [app.js] ---')[0];
const fields='axes,questionOrder,questions,traits,events,follow,signals,matchBase,matchEvents';
const app=runInNewContext(bundle+';({'+fields+',computeVbtiResult,TYPE_LIBRARY,posterLines,arcadeImages,challenges,posterQR,eventGroups,habitGroups,quick})');
assert.equal(app.axes.length,5);
for(const k of Object.keys(app.follow))assert.equal(app.signals(k).length,2,k);
for(const [i,[,choices]] of app.questions.entries()){
 assert.deepEqual(Object.keys(choices).sort(),Object.keys(app.traits[i]).sort());
}
assert.deepEqual([...app.questionOrder].sort((a,b)=>a-b),[...app.questions.keys()]);
const groups=app.eventGroups.flatMap(([,items])=>Object.keys(items));
assert.equal(groups.sort().join(),app.events.map(([k])=>k).sort().join());
assert.ok(app.eventGroups.length===4&&app.eventGroups.every(([,items])=>Object.keys(items).length<=3));
assert.equal(app.habitGroups.flatMap(([,ids])=>ids).sort().join(),Object.keys(app.follow).sort().join());
assert.ok(app.habitGroups.every(([,ids])=>ids.length<=4&&ids.every(k=>app.quick[k])));
const codes=Object.keys(app.TYPE_LIBRARY);
assert.equal(codes.length,27);
for(const k of codes){
 const t=app.TYPE_LIBRARY[k];
 assert.ok(app.TYPE_LIBRARY[t.partner.code]&&app.TYPE_LIBRARY[t.nemesis.code]);
 assert.ok(app.challenges[k]&&app.arcadeImages[k].startsWith('data:image/webp;base64,'));
}
const totals={direct:0,ties:0,thin:0};
function compare(a){
 if(a.length<app.questions.length){
   for(const k in app.questions[a.length][1])compare([...a,k]);
   return;
 }
 const res=app.computeVbtiResult(a);
 const prev=res.base;
 const complete=Object.keys(app.follow).filter(k=>a.filter(x=>x===k).length===2);
 assert.equal(prev.complete.length,complete.length);
 assert.ok(prev.pool.length&&prev.pool.every(k=>complete.length?complete.includes(k):a.includes(k)));
 assert.equal(res.code,complete.length&&prev.pool.length===1?prev.pool[0]:'');
 if(res.code)totals.direct++;
 else{
   totals[prev.complete.length?'ties':'thin']++;
   for(const k of prev.pool)assert.equal(app.computeVbtiResult(a,{},k).code,k);
 }
}
compare([]);
assert.deepEqual(totals,{direct:85454,ties:8638,thin:10884});
for(let m=0;m<2**app.events.length;m++){
 const flags=Object.fromEntries(app.events.map(([k],i)=>[k,m>>i&1?3:0]));
 const a=app.matchEvents(flags);
 const found=Object.keys(flags).filter(k=>flags[k]===3);
 assert.equal(a.found.join(),found.join());
 assert.equal(a.featured,found.includes('RMRF')?'RMRF':found.length===1?found[0]:'');
 for(const k of found)assert.equal(app.matchEvents(flags,k).featured,k);
}
for(const role of Object.keys(app.follow)){
 const answers=Object.fromEntries(app.signals(role).map(i=>[i,role]));
 for(const [e] of app.events){
  for(const flag of [0,1,2,3]){
   const r=app.computeVbtiResult(answers,{[e]:flag});
   assert.equal(r.code,role);
   assert.equal(r.featured,flag===3?e:'');
   const lines=app.posterLines(r);
   assert.ok(lines.length===2&&lines.every(Boolean));
  }
 }
}
console.log('单文件检查通过，完整答卷 104976 份，经历子集 2048 组，人格与经历组合 176 组',totals);
