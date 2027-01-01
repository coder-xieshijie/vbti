// 同一个标签代表同一种可观察做法，只用于区分已经有两条直接证据的候选人。
const traits=[
 {ART:['亲手做','看重细节'], BOSS:['组合资源','多路并用','提前安排'], SEW:['组合资源','复用旧材料','先求快']},
 {FISH:['找乐子','暂缓处理','让它自己跑'], CTRL:['主动核验','过程把关','看重细节'], YES:['省去检查','让它自己跑','快速下结论'], STAR:['收集备用','暂缓处理','关注新工具']},
 {CLAW:['亲手做','关注新工具','切换工具'], STAR:['收集备用','关注新工具','暂缓处理'], FREE:['提前安排','多路并用','切换工具']},
 {KNOW:['快速下结论','先求快'], HHHH:['找乐子'], PELI:['主动核验','同题反复试','复用旧材料']},
 {KING:['跟着感觉走','换窗口','在意对话语气'], GOOD:['把模型当人','在意对话语气','调整说法'], YES:['快速下结论','省去检查','让它自己跑']},
 {DOC:['调整说法','同题反复试','收集备用'], BOSS:['过程把关','多路并用','组合资源'], HHHH:['把模型当人','找乐子','多路并用']},
 {CTRL:['主动核验','看重细节','过程把关'], KNOW:['省去检查','先求快','快速下结论'], SEW:['组合资源','复用旧材料']},
 {WALL:['快速下结论','跟着感觉走'], PELI:['同题反复试','主动核验','多路并用'], KING:['在意对话语气','跟着感觉走']},
 {GOOD:['把模型当人','调整说法','在意对话语气'], ART:['亲手做','看重细节'], DOC:['调整说法','换窗口','同题反复试'], WALL:['跟着感觉走','快速下结论']},
 {FREE:['切换工具','多路并用','换窗口'], CLAW:['关注新工具','切换工具'], FISH:['找乐子','暂缓处理']}
];

// 候选自身的两题以及所有候选共有的行为都不参与比较。
// 对每道旁证题，命中同一角色的多个标签最多记一次。
function compareHabits(answers,hits,complete) {
 const allTags=complete.map(k=>new Set(hits[k].flatMap(i=>traits[i][k])));
 const profiles=allTags.map(set=>new Set([...set].filter(t=>!allTags.every(s=>s.has(t)))));
 const rows=complete.map(k=>({k,links:[],chance:0}));
 questions.forEach(([,opts],i)=>{
  const chosen=answers[i];
  if(!Object.hasOwn(opts,chosen)||complete.includes(chosen))return;
  const choices=Object.keys(opts);
  for(const code of choices){
   const similar=profiles.map(p=>traits[i][code].filter(t=>p.has(t)));
   if(similar.every(a=>a.length))continue;
   similar.forEach((common,j)=>{
    if(!common.length)return;
    // 12 是选项数 3 和 4 的公倍数。全程用整数比较，避免浮点误差。
    rows[j].chance+=12/choices.length;
    if(code===chosen)rows[j].links.push({i,common});
   });
  }
 });
 // 每个角色的支持度 = 实际命中题数 / 各题等概率选择时的期望命中题数。
 // 只用来比较，绝不作为用户契合概率。零机会同时意味着零命中。
 const den=r=>r.chance||1;
 const best=rows.reduce((a,b)=>a.links.length*den(b)>=b.links.length*den(a)?a:b);
 const pool=rows.filter(r=>10*r.links.length*den(best)>=9*best.links.length*den(r)).map(r=>r.k);
 return {pool,rows};
}
function matchBase(answers,confirm=''){
 const hits={};
 questions.forEach(([,opts],i)=>{
  const k=answers[i];
  if(Object.hasOwn(opts,k)) (hits[k]??=[]).push(i);
 });
 const complete=Object.keys(hits).filter(k=>hits[k].length===2);
 const {pool,rows}=complete.length>1?compareHabits(answers,hits,complete):
   {pool:complete.length?complete:Object.keys(hits),rows:[]};
 const auto=complete.length>0&&pool.length===1;
 const winner=auto?pool[0]:pool.includes(confirm)?confirm:'';
 return {hits,complete,pool,rows,auto,winner};
}
function matchEvents(flags,selected=''){
 const found=events.map(e=>e[0]).filter(k=>flags[k]===3);
 return {found,featured:found.includes(selected)?selected:found.includes('RMRF')?'RMRF':found.length===1?found[0]:''};
}
function signals(k){return questions.flatMap(([,opts],i)=>Object.hasOwn(opts,k)?[i]:[])}

const eventByCode = Object.fromEntries(events.map(e=>[e[0],e]));
const roleKind = k => k==='RMRF'?'隐藏经历':eventByCode[k]?'特殊经历':'基础人格';
function computeVbtiResult(answers, flags={}, confirm='', featured=''){
  const base=matchBase(answers, confirm);
  const extra=matchEvents(flags,featured);
  const code=base.winner || extra.featured || extra.found[0] || '';
  return {code, base, answers:{...answers}, found:extra.found, featured:extra.featured,
    confirmed:base.winner && !base.auto ? base.winner : '', preview:false};
}
