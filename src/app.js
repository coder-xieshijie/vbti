// ==================== VBTI 纯前端交互状态机与 27 种全图鉴系统 ====================
const STORAGE_PROGRESS_KEY = 'vbti_zh_progress_dual_v1';
const STORAGE_UNLOCKED_KEY = 'vbti_zh_unlocked_v3';

const LOADING_JOKES = [
  '正在检查 AI 有没有偷偷删掉报错测试来糊弄你...',
  '正在核算你这个月到底给大模型烧了多少 Token 账单...',
  '正在看 AI 画的鹈鹕脚底下有没有踩准自行车踏板...',
  '正在拷问 AI：离家 50 米的洗车店到底该走着去还是开车去...'
];

const $ = id => document.getElementById(id);
const waitForTap = () => window.__FAST_TEST ? 0 : 135;
const desktop = matchMedia('(min-width: 900px)');
const state = {
  view:'home', qIndex:0, order:questionOrder, group:'', answers:{}, flags:{}, confirm:'', result:null,
  unlocked:new Set(), onlyCollected:false, personalResult:null,
  posterRatio:'', posterDataUrl:'', transitionLock:false
};

function loadStorage(){
  try {
    const saved=JSON.parse(localStorage.getItem(STORAGE_UNLOCKED_KEY)||'[]');
    for(const k of saved)if(arcadeImages[k])state.unlocked.add(k);
  }catch{}
}
function saveProgress(){
  const {qIndex,answers,flags,confirm,group,order}=state;
  try{localStorage.setItem(STORAGE_PROGRESS_KEY,JSON.stringify({qIndex,answers,flags,confirm,group,order}))}catch{}
}
function clearProgress(){try{localStorage.removeItem(STORAGE_PROGRESS_KEY)}catch{}}
function getSavedProgress(){
  try{
    const p=JSON.parse(localStorage.getItem(STORAGE_PROGRESS_KEY));
    if(!p||!Number.isInteger(p.qIndex)||p.qIndex<0||!p.answers||!p.flags)return null;
    const answers={},flags={};
    questions.forEach(([,opts],i)=>{
      const k=p.answers[i];
      if(k===''||Object.hasOwn(opts,k))answers[i]=k;
    });
    for(const [k] of events)if(p.flags[k]===3)flags[k]=3;
    if(!Object.keys(answers).length&&!p.qIndex)return null;
    // 已开始的答卷保持当时的顺序，避免中途换序重复或漏答。
    const order=Array.isArray(p.order)&&p.order.length===questions.length&&questionOrder.every(i=>p.order.includes(i))
      ?p.order:questions.map((_,i)=>i);
    return {answers,flags,order,group:p.group,qIndex:p.qIndex,confirm:Object.hasOwn(follow,p.confirm)?p.confirm:''};
  }catch{return null}
}
function showView(name){
  state.view=name;
  document.body.dataset.screen=name;
  document.querySelectorAll('.view').forEach(el=>el.classList.toggle('active',el.id==='view-'+name));
  window.scrollTo(0,0);
}
function renderHome(){
  const p=getSavedProgress();
  $('btn-resume').style.display=p?'inline-flex':'none';
  if(p)$('btn-resume').textContent='继续上次进度 · '+(p.qIndex<10?'第 '+(p.qIndex+1)+' 题':'最后几步');
  showView('home');
}
function startNewQuiz(){
  clearProgress();
  Object.assign(state,{answers:{},flags:{},confirm:'',qIndex:0,order:questionOrder,group:'',result:null,personalResult:null});
  renderQuizQuestion();
}
function resumeQuiz(){
  const p=getSavedProgress();
  if(!p)return startNewQuiz();
  Object.assign(state,p,{personalResult:null});
  renderQuizQuestion();
}
const QUESTION_ART=['SMRT','FISH','CLAW','PELI','KING','BOSS','CTRL','WALL','DOC','FREE'];
// 展开分类不计分。补充题仍然只点一个答案，经历可跨分类多选。
function steps(){
  const pages=state.order.map(id=>{
    const [text,opts]=questions[id];
    return {kind:'base',id,stage:axes[id>>1][0],text,choices:Object.entries(opts),art:QUESTION_ART[id]};
  });
  const base=matchBase(state.answers);
  if(!base.auto&&base.pool.length){
    const choices=base.pool.map(k=>[k,base.complete.length?follow[k]:quick[k]]);
    const groups=choices.length>4?habitGroups.map(([label,codes])=>
      [label,choices.filter(([k])=>codes.includes(k))]).filter(([,items])=>items.length):null;
    pages.push({kind:'confirm',stage:'补充一题',text:'调出上个月的工位监控，哪幕会反复播放？',
      choices,groups,art:'HHHH'});
  }
  pages.push({kind:'pick',stage:'特别经历',text:'群里在讲 AI 段子。哪条讲的是你？',
    groups:eventGroups.map(([label,items])=>[label,Object.entries(items)]),art:'MALO'});
  return pages;
}
function updateNext(){
  const n=events.filter(([k])=>state.flags[k]===3).length;
  $('btn-next').textContent=n?'已选 '+n+' 条，出结果 →':'直接看结果 →';
  for(const btn of $('quiz-groups').children){
    const count=Object.keys(eventGroups[btn.dataset.group][1]).filter(k=>state.flags[k]===3).length;
    btn.querySelector('small').textContent=count?'✓ '+count:'';
  }
}
function renderChoices(q){
  const multi=q.kind==='pick';
  const groups=$('quiz-groups'),opts=$('quiz-options');
  const current=q.groups?.find(([label])=>label===state.group);
  const choices=q.groups?(current?.[1]||[]):q.choices;
  for(const btn of groups.children)btn.setAttribute('aria-expanded',String(q.groups[btn.dataset.group]===current));
  opts.innerHTML=choices.map(([k,label],idx)=>{
    const checked=multi?state.flags[k]===3:(q.kind==='base'?state.answers[q.id]:state.confirm)===k;
    return `<button class="opt-btn${checked?' selected':''}" type="button" data-val="${k}" aria-pressed="${checked}"><span class="opt-key" aria-hidden="true">${multi?(checked?'✓':''):String.fromCharCode(65+idx)}</span><span class="opt-label">${label}</span></button>`;
  }).join('');
  opts.querySelectorAll('.opt-btn').forEach(b=>b.onclick=()=>respond(q,b.dataset.val,b));
  if(multi)updateNext();
}
function renderQuizQuestion(){
  const pages=steps();
  state.qIndex=Math.min(pages.length-1,Math.max(0,state.qIndex));
  const i=state.qIndex, q=pages[i], multi=q.kind==='pick';
  showView('quiz');
  $('view-quiz').dataset.phase=q.kind;
  $('quiz-stage').textContent=q.stage;
  $('quiz-step-num').textContent=q.kind==='base'?String(i+1).padStart(2,'0')+' / 10':(q.kind==='confirm'?'单选':'可多选');
  $('quiz-progress-fill').style.width=Math.min(10,i+1)*10+'%';
  $('quiz-progress-fill').parentElement.style.setProperty('--steps',10);
  $('quiz-question-text').textContent=q.text;
  $('quiz-friend').innerHTML=renderAvatarBoxHtml(q.art);
  $('quiz-hint').textContent=multi?'点开看看，整条都中再勾。没中就直接看结果。':q.groups?'挑个话题，选最像你的一句。只选一次。':'';
  const groups=$('quiz-groups');
  groups.replaceChildren();
  q.groups?.forEach(([label],idx)=>{
    const btn=document.createElement('button');
    btn.type='button';
    btn.dataset.group=idx;
    btn.setAttribute('aria-controls','quiz-options');
    btn.innerHTML=`<span>${label}</span><small></small>`;
    btn.onclick=()=>{
      state.group=state.group===label?'':label;
      renderChoices(q);
      saveProgress();
    };
    groups.append(btn);
  });
  renderChoices(q);
  $('btn-prev-q').disabled=i===0;
  $('btn-skip').hidden=multi;
  $('btn-skip').onclick=()=>respond(q,'');
  $('btn-next').hidden=!multi;
  $('btn-next').onclick=advance;
}
function respond(q,k,button){
  if(state.transitionLock)return;
  if(q.kind==='pick'){
    // 一条完整陈述同时确认原先的两个事实。只展开、切换话题不会解锁经历。
    const on=state.flags[k]!==3;
    state.flags[k]=on?3:0;
    button.classList.toggle('selected',on);
    button.setAttribute('aria-pressed',String(on));
    button.querySelector('.opt-key').textContent=on?'✓':'';
    updateNext();saveProgress();return;
  }
  if(q.kind==='base'){
    if(state.answers[q.id]!==k)state.confirm='';
    state.answers[q.id]=k;
  }else state.confirm=k;
  $('quiz-options').querySelectorAll('.opt-btn').forEach(b=>b.classList.toggle('selected',button===b));
  state.transitionLock=true;
  setTimeout(()=>{state.transitionLock=false;advance()},waitForTap());
}
function advance(){
  if(state.transitionLock||state.view!=='quiz')return;
  if(state.qIndex+1>=steps().length)return finishQuiz();
  state.group='';
  state.qIndex++;saveProgress();renderQuizQuestion();
}
function finishQuiz(){
  clearProgress();
  const r=computeVbtiResult(state.answers,state.flags,state.confirm);
  state.result=state.personalResult=r;
  for(const k of [r.base.winner,...r.found])if(k)state.unlocked.add(k);
  try{localStorage.setItem(STORAGE_UNLOCKED_KEY,JSON.stringify([...state.unlocked]))}catch{}
  $('loading-joke').textContent=LOADING_JOKES[Math.floor(Math.random()*LOADING_JOKES.length)];
  showView('loading');
  setTimeout(()=>{renderResultView();showView('result')},window.__FAST_TEST?0:420);
}
function jumpToArchetypeReport(code){
  if(!Object.hasOwn(arcadeImages,code))return;
  state.result={code,preview:true,found:[],featured:''};
  closeModal('modal-pokedex');renderResultView();showView('result');
}

function renderProof(r){
  const k=r.code, base=r.base;
  const line=(title,text)=>`<div class="proof"><b>${title}</b><p>${text}</p></div>`;
  $('btn-edit').hidden=r.preview;
  $('all-events').hidden=r.found.length<2;
  $('all-events').textContent='全部经历 ('+r.found.length+')';
  $('why-heading').textContent=r.preview?'角色特征':base.winner?'为什么像你':'基础人格暂未确定';
  let proof='';
  if(r.preview){
    proof=eventByCode[k]?line('经历',eventByCode[k][2])+line('后来',eventByCode[k][3]):
      signals(k).map(i=>line(axes[i>>1][0],questions[i][1][k])).join('');
  }else{
    if(base.winner){
      for(const i of base.hits[k]) proof+=line(axes[i>>1][0],questions[i][1][k]);
      if(r.confirmed)proof+=line('补充选择',base.complete.length?follow[k]:quick[k]);
      const clue=base.rows.find(row=>row.k===k)?.links[0];
      if(base.auto&&clue)proof+=line('还有一条',questions[clue.i][1][r.answers[clue.i]]);
    }else{
      proof+=line('待确认',base.complete.length?'几种做法你都用过。'+base.pool.map(c=>TYPE_LIBRARY[c].cn).join('、')+'都说得通。':'还缺能互相印证的选择，可以回去补答。');
    }
    for(const key of r.found){
      const selected=key===(r.featured||r.found[0]);
      proof+=`<div class="event-proof${selected?' selected':''}">${line(TYPE_LIBRARY[key].cn,eventByCode[key][2]+eventByCode[key][3])}</div>`;
    }
    $('answers-body').innerHTML=axes.map(([title],j)=>{
      const choices=[2*j,2*j+1].map(i=>questions[i][1][r.answers[i]]).filter(Boolean);
      return line(title,choices.join('<br>')||'这组已跳过');
    }).join('');
  }
  $('answers').hidden=r.preview;
  $('why-list').innerHTML=proof;
}
function renderResultView(){
  const r=state.result, k=r.code, t=TYPE_LIBRARY[k], other=extraCode(r);
  const eventOnly=!!eventByCode[k];
  $('report-kind').textContent=r.preview?'图鉴示例':eventOnly?roleKind(k):k?'你的基础人格':'你的测试结果';
  $('btn-restore').textContent=r.preview&&state.personalResult?'返回我的结果':'返回首页';
  document.querySelectorAll('#view-result details').forEach(el=>el.open=false);
  const lines=posterLines(r);
  document.querySelectorAll('.quip > *').forEach((el,i)=>el.textContent=lines[i]);
  $('res-avatar').innerHTML=k?renderAvatarBoxHtml(k):'<svg viewBox="0 0 20 20"><use href="#code-buddy"/></svg>';
  $('res-code').textContent=k;
  $('res-cn').textContent=t?t.cn:'暂未定型';
  $('res-extra').hidden=!other;
  $('res-extra').innerHTML=other?`${renderAvatarBoxHtml(other)}<b>＋ ${TYPE_LIBRARY[other].cn}</b>`:'';
  $('result-hero-card').classList.toggle('duet',!!other);
  const sw=$('experience-switch');
  sw.innerHTML='';
  if(!r.preview&&r.found.length&&(r.base.winner||r.found.length>1)){
    const codes=r.base.winner?['',...r.found]:r.found;
    const current=eventOnly?k:r.featured;
    sw.innerHTML='<small>海报展示</small>'+codes.map(c=>`<button type="button" aria-pressed="${c===current}" data-extra="${c}">${c?TYPE_LIBRARY[c].cn:'只晒人格'}</button>`).join('');
    const choose=code=>{
      r.featured=code;
      if(!r.base.winner)r.code=r.featured;
      renderResultView();
      const active=desktop.matches&&sw.querySelector('select')||sw.querySelector('[aria-pressed=true]');
      active?.focus({preventScroll:true});
    };
    if(codes.length>4){
      const select=document.createElement('select');
      select.setAttribute('aria-label','海报展示');
      for(const c of codes)select.add(new Option(c?TYPE_LIBRARY[c].cn:'只晒人格',c,false,c===current));
      select.onchange=()=>choose(select.value);
      sw.prepend(select);
    }
    sw.querySelectorAll('button').forEach(b=>b.onclick=()=>choose(b.dataset.extra));
  }
  $('btn-make-poster').hidden=!k;
  $('story').hidden=$('easter').hidden=$('duos').hidden=!t;
  $('res-psa').hidden=!(t?.psa||other==='RMRF');
  $('res-psa').querySelector('span').textContent=t?.psa||(other==='RMRF'?TYPE_LIBRARY.RMRF.psa:'');
  renderProof(r);
  if(!t)return;
  $('res-intro').textContent=t.intro;
  $('res-desc').textContent=t.desc;
  $('res-belike').innerHTML=t.belike.map(s=>'<li>'+s+'</li>').join('');
  $('bonus-title').textContent=t.cn+'的加时赛';
  $('bonus-prompt').textContent=challenges[k];
  $('copy-status').textContent='';
  const pMeta = TYPE_LIBRARY[t.partner.code];
  const nMeta = TYPE_LIBRARY[t.nemesis.code];
  const relWrap = document.getElementById('res-relations');
  relWrap.innerHTML = `
    <div role="button" tabindex="0" class="rel-card rel-partner" data-peek="${t.partner.code}">
      <div class="rel-tag">最佳搭子</div>
      <div class="rel-head">
        <div class="rel-mini-av">${renderAvatarBoxHtml(t.partner.code)}</div>
        <div>
          <div class="rel-code"><small>${t.partner.code}</small>${pMeta ? pMeta.cn : ''}</div>
          <div class="rel-note">${t.partner.note}</div>
        </div>
      </div>
    </div>
    <div role="button" tabindex="0" class="rel-card rel-nemesis" data-peek="${t.nemesis.code}">
      <div class="rel-tag">群聊冤家</div>
      <div class="rel-head">
        <div class="rel-mini-av">${renderAvatarBoxHtml(t.nemesis.code)}</div>
        <div>
          <div class="rel-code"><small>${t.nemesis.code}</small>${nMeta ? nMeta.cn : ''}</div>
          <div class="rel-note">${t.nemesis.note}</div>
        </div>
      </div>
    </div>
  `;
  relWrap.querySelectorAll('[data-peek]').forEach((card) => {
    card.addEventListener('click', () => openTypePeekModal(card.dataset.peek));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); card.click(); }
    });
  });

}

function openPokedexModal() {
  state.onlyCollected = false;
  renderPokedexGrid();
  openModal('modal-pokedex');
}

function renderPokedexGrid() {
  const allCodes = Object.keys(TYPE_LIBRARY);
  document.getElementById('pokedex-count').textContent = `已测 ${state.unlocked.size} / ${allCodes.length}`;
  const toggleBtn = document.getElementById('btn-filter-collected');
  toggleBtn.textContent = state.onlyCollected ? '看全部身份' : '只看已测';
  toggleBtn.setAttribute('aria-pressed', String(state.onlyCollected));
  const grid = document.getElementById('pokedex-grid');
  grid.innerHTML = allCodes.map((code, idx) => {
    const t = TYPE_LIBRARY[code];
    const earned = state.unlocked.has(code);
    if (state.onlyCollected && !earned) return '';
    return `
      <button type="button" class="dex-card ${earned ? 'unlocked' : ''}" data-code="${code}">
        <span class="dex-idx">#${String(idx + 1).padStart(2, '0')} ${earned ? '<b>已测</b>' : ''}</span>
        <span class="dex-av">${renderAvatarBoxHtml(code)}</span>
        <span class="dex-cn">${t.cn}</span>
        <span class="dex-code">${roleKind(code)}</span>
      </button>
    `;
  }).join('') || '<p class="dex-empty">还没有测过的身份，答完题再来看看吧。</p>';
  grid.parentElement.scrollTop = 0;
  grid.querySelectorAll('.dex-card').forEach((card) => {
    card.addEventListener('click', () => openTypePeekModal(card.dataset.code));
  });
}

function openTypePeekModal(code) {
  const t = TYPE_LIBRARY[code];
  if (!t) return;
  const body = document.getElementById('peek-body');
  const pMeta = TYPE_LIBRARY[t.partner.code];
  const nMeta = TYPE_LIBRARY[t.nemesis.code];
  body.innerHTML = `
    <div class="peek-top">
      <div class="peek-av">${renderAvatarBoxHtml(code)}</div>
      <div class="peek-headlines">
        <div class="badge-soft">${roleKind(code)} · ${t.camp}</div>
        <h3>${t.code} · ${t.cn}</h3>
        <p class="peek-intro">${t.intro}</p>
      </div>
    </div>
    <p class="peek-desc">${t.desc}</p>
    ${t.psa ? `<div class="psa-banner">${t.psa}</div>` : ''}
    <ul class="belike-list">${(t.belike || []).map((b) => `<li>${b}</li>`).join('')}</ul>
    <div class="peek-rels">
      <span>最佳搭子：<strong>${t.partner.code} ${pMeta ? pMeta.cn : ''}</strong></span>
      <span>群聊冤家：<strong>${t.nemesis.code} ${nMeta ? nMeta.cn : ''}</strong></span>
    </div>
    <div class="peek-actions">
      <button type="button" class="btn btn-primary" id="btn-load-this-report">查看示例报告与海报</button>
    </div>
  `;
  body.querySelector('#btn-load-this-report').addEventListener('click', () => {
    closeModal('modal-peek');
    jumpToArchetypeReport(code);
  });
  openModal('modal-peek');
}

async function openPosterModal(ratio) {
  if (!state.result) return;
  state.posterRatio = ratio || (desktop.matches ? '16:9' : '9:16');
  document.querySelectorAll('[data-poster-ratio]').forEach((b) => {
    b.classList.toggle('active', b.dataset.posterRatio === state.posterRatio);
    b.setAttribute('aria-pressed', String(b.dataset.posterRatio === state.posterRatio));
  });
  if (!document.getElementById('modal-poster').classList.contains('open')) openModal('modal-poster');
  const statusEl = document.getElementById('poster-status');
  const imgEl = document.getElementById('poster-preview-img');
  const requestedRatio = state.posterRatio;
  const requestedResult = state.result;
  const save = document.getElementById('btn-download-poster');
  save.disabled = true;
  state.posterDataUrl = '';
  imgEl.removeAttribute('src');
  statusEl.textContent = '正在生成分享海报...';
  try {
    const dataUrl = await generatePosterDataUrl(state.result, state.posterRatio);
    if (requestedRatio !== state.posterRatio || requestedResult !== state.result) return;
    state.posterDataUrl = dataUrl;
    imgEl.src = dataUrl;
    imgEl.alt = TYPE_LIBRARY[requestedResult.code].cn+' · '+posterLines(requestedResult).join('，');
    save.disabled = false;
    statusEl.textContent = matchMedia('(pointer:coarse)').matches?'长按图片保存，或下载高清原图':(posterQR.length?'下载高清原图 · 扫码开始测试':'下载高清原图');
  } catch (err) {
    statusEl.textContent = '海报生成失败：' + err.message;
  }
}

function downloadCurrentPoster() {
  if (!state.posterDataUrl || !state.result) return;
  const a = document.createElement('a');
  a.href = state.posterDataUrl;
  a.download = `VBTI-${state.result.code}-${TYPE_LIBRARY[state.result.code].cn}${extraCode(state.result)?'-'+TYPE_LIBRARY[extraCode(state.result)].cn:''}-${state.posterRatio.replace(':', 'x')}.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function setModalFocus() {
  const top = [...document.querySelectorAll('.modal-backdrop.open')].pop();
  document.querySelector('main').inert = Boolean(top);
  document.querySelectorAll('.modal-backdrop').forEach(el => el.inert = el !== top);
  return top;
}
function openModal(id) {
  const modal = document.getElementById(id);
  modal.openerElement = document.activeElement;
  modal.classList.add('open');
  modal.querySelector('.modal-scroll').scrollTop = 0;
  setModalFocus().querySelector('.modal-close').focus({ preventScroll: true });
}
function closeModal(id) {
  const modal = document.getElementById(id);
  if (!modal.classList.contains('open')) return;
  modal.classList.remove('open');
  setModalFocus();
  modal.openerElement?.focus({ preventScroll: true });
}

function initVbtiApp() {
  loadStorage();
  if(!showMiniMax){
    document.body.classList.add('no-brand');
    document.querySelector('.speaker').textContent='VBTI';
    $('code-buddy').innerHTML='<path fill="#153e37" d="M2 3h16v14H2z"/><path fill="#ffdb52" d="M5 7h3v4H5zm7 0h3v4h-3zm-4 5h4v2H8z"/>';
  }
  $('home-maker').href=codeLanding+'home';
  $('result-maker').href=$('code-link').href=$('code-qr').href=codeLanding+'result';
  $('code-qr').querySelector('path').setAttribute('d',codeQR.map((row,y)=>
    [...row].map((bit,x)=>bit==='1'?`M${x} ${y}h1v1h-1z`:'').join('')).join(''));
  function readMore(title,nodes){
    $('reading-title').textContent=title;
    const content=$('reading-content');
    content.replaceChildren(...Array.from(nodes,n=>n.cloneNode(true)));
    content.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));
    openModal('modal-reading');
  }
  for(const el of document.querySelectorAll('.result-stack details')){
    el.querySelector('summary').onclick=e=>{
      if(!desktop.matches)return;
      e.preventDefault();
      readMore(e.currentTarget.textContent,el.querySelectorAll(':scope > :not(summary)'));
    };
    desktop.addEventListener('change',()=>{el.open=false});
  }
  $('all-events').onclick=()=>readMore('我的特别经历',document.querySelectorAll('.event-proof .proof'));
  $('res-psa').querySelector('button').onclick=()=>readMore('莽夫的三条提醒',$('res-psa').querySelectorAll('span'));
  $('btn-edit').onclick=()=>{
    const b=state.result.base;
    state.group=habitGroups.find(([,codes])=>codes.includes(state.confirm))?.[0]||'';
    state.qIndex=b.pool.length&&!b.auto?questions.length:0;
    saveProgress();renderQuizQuestion();
  };
  $('btn-copy').onclick=async()=>{
    const p=$('bonus-prompt'), text=p.textContent;
    try {
      await navigator.clipboard.writeText(text);
      $('copy-status').textContent=showMiniMax?'挑战已复制，打开 MiniMax Code 后粘贴即可。':'挑战已复制，去试试吧。';
    }catch{
      const range=document.createRange();
      range.selectNodeContents(p);
      const selection=window.getSelection();
      selection.removeAllRanges();selection.addRange(range);
      let copied=false;
      try { copied=document.execCommand('copy') } catch{}
      $('copy-status').textContent=copied?'已复制，粘贴到新任务里试试。':'文字已选中，可长按或用复制快捷键。';
    }
  };
  const cast = document.getElementById('home-cast');
  for (const code of ['HHHH', 'MALO', 'KING', 'LEEK', 'RMRF']) {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', TYPE_LIBRARY[code].cn);
    button.innerHTML = renderAvatarBoxHtml(code);
    button.addEventListener('click', () => openTypePeekModal(code));
    cast.append(button);
  }
  document.getElementById('btn-restore').addEventListener('click', () => {
    if (!state.result.preview || !state.personalResult) return renderHome();
    state.result = state.personalResult;
    renderResultView();
    showView('result');
  });

  document.getElementById('quick-dex').addEventListener('click', openPokedexModal);
  document.getElementById('btn-start').addEventListener('click', startNewQuiz);
  document.getElementById('btn-resume').addEventListener('click', resumeQuiz);
  document.getElementById('btn-open-pokedex-home').addEventListener('click', openPokedexModal);

  document.getElementById('btn-prev-q').addEventListener('click', () => {
    if (!state.transitionLock && state.qIndex > 0) {
      state.qIndex--;
      state.group=habitGroups.find(([,codes])=>codes.includes(state.confirm))?.[0]||'';
      saveProgress();
      renderQuizQuestion();
    }
  });
  document.getElementById('btn-quit-quiz').addEventListener('click', () => { if (!state.transitionLock) renderHome(); });

  document.getElementById('btn-make-poster').addEventListener('click', () => openPosterModal());
  document.getElementById('btn-open-pokedex-res').addEventListener('click', openPokedexModal);
  document.getElementById('btn-retry').addEventListener('click', startNewQuiz);
  document.getElementById('btn-back-home').addEventListener('click', () => { if (!state.transitionLock) renderHome(); });

  document.getElementById('btn-filter-collected').addEventListener('click', () => {
    state.onlyCollected = !state.onlyCollected;
    renderPokedexGrid();
  });

  document.querySelectorAll('[data-poster-ratio]').forEach((btn) => {
    btn.addEventListener('click', () => openPosterModal(btn.dataset.posterRatio));
  });
  document.getElementById('btn-download-poster').addEventListener('click', downloadCurrentPoster);

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
  });
  document.querySelectorAll('.modal-backdrop').forEach((bd) => {
    bd.addEventListener('click', (e) => {
      if (e.target === bd) closeModal(bd.id);
    });
  });

  // 静默保留键盘快捷键（无底部杂乱说明）
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const top = [...document.querySelectorAll('.modal-backdrop.open')].pop();
      if (top) closeModal(top.id);
      return;
    }
    if (state.view !== 'quiz') return;
    if (document.querySelector('.modal-backdrop.open')) return;
    if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;
    const keys='abcdefghijk', k=e.key.toLowerCase();
    const idx=/^[1-9]$/.test(k)?Number(k)-1:keys.indexOf(k);
    if(idx>=0)document.querySelectorAll('#quiz-options .opt-btn')[idx]?.click();
  });

  const params = new URLSearchParams(window.location.search);
  if (params.get('fast') === '1') window.__FAST_TEST = true;
  const directType = params.get('type');
  if (directType && TYPE_LIBRARY[directType.toUpperCase()]) {
    jumpToArchetypeReport(directType.toUpperCase());
  } else {
    renderHome();
  }
}

window.__VBTI = {
  state,
  renderHome,
  startNewQuiz,

  jumpToArchetypeReport,
  openPokedexModal,
  openPosterModal,
  computeVbtiResult
};

document.addEventListener('DOMContentLoaded', initVbtiApp);
