// 每个身份的两行台词由结果页与两种分享图共用，第二行是包袱。
const QUIPS = {
  ATMR: ['花了两百刀买 AI', '养出一条贪吃蛇。'],
  KNOW: ['我十分钟就做完了', '你们为啥要两周？'],
  CLAW: ['龙虾还没养明白', '你们又开始养马了？'],
  BOSS: ['五个 AI 同时开工', '我一个人通宵返工。'],
  FEI: ['别人一键出大片', '我连抽二十次报错。'],
  STAR: ['收藏了五百个项目', '打开过的只有收藏夹。'],
  YES: ['两千行代码我审完了', '我看了下行数。'],
  FAKE: ['相亲第一句话', '我将从三点展开。'],
  MALO: ['AI 省了两个人的活', '现在全归我了。'],
  SKILL: ['我离职三个月了', '我的分身还在加班。'],
  PELI: ['跑分第一？来。', '让鹈鹕蹬两圈。'],
  KING: ['爱卿所言极是', '再夸朕两句。'],
  LEEK: ['刚买完防割指南', '进阶版又上架了。'],
  FREE: ['六个邮箱八个号', '主打一个零元购。'],
  ART: ['纯手工敲的代码', '连 Bug 都是原创。'],
  DOC: ['这模型有点虚', '给它补两行上下文。'],
  SEW: ['左边开源，右边开源', '中间这针是我的。'],
  SMRT: ['网站上线了！快看', 'localhost:3000'],
  JOKE: ['用 AI 省了十分钟', '修了五小时的 Bug。'],
  FALL: ['断网前我是天才', '断网后我是前天才。'],
  WALL: ['上午喊它人类之光', '下午问它是不是傻。'],
  GOOD: ['它把我的代码删了', '我先反思说清楚没。'],
  FISH: ['AI 在深度思考', '我在深度刷视频。'],
  DEAD: ['代码一行没写', '看它写，给我看累了。'],
  CTRL: ['AI 你来开', '刹车我自己踩。'],
  HHHH: ['别人用 AI 搞钱', '我用 AI 看 AI 吵架。'],
  RMRF: ['我点了「全部允许」', '它理解成「全部删除」。']
};

// 两行保留主角的习惯与经历的反差。可以只分享人格。
const setups={
 CTRL:'代码我逐行看',ART:'能亲手干的我都亲手干',BOSS:'五个 AI 听我指挥',
 SEW:'东拼西凑也能交活',PELI:'每个新模型都得先过我这关',HHHH:'本来只想看 AI 的笑话',
 CLAW:'新工具我永远第一个装',STAR:'收藏夹里全是生产力',FREE:'我精打细算每一笔',
 FISH:'我的计划是带薪摸鱼',YES:'AI 说啥我都点头',GOOD:'我对 AI 有求必应',
 KING:'爱卿说朕是千古明君',DOC:'提示词我开了八百副',KNOW:'我说这活十分钟就够',
 WALL:'上午封神，下午降智'
};
const punchlines={
 ATMR:'这单倒贴的钱也是真的。',LEEK:'下一期课我又报了。',FEI:'连抽二十次全是报错。',
 JOKE:'光返工就花了五小时。',MALO:'老板又塞来两份活。',SKILL:'现在分身替我上班。',
 DEAD:'今天光看就看累了。',FALL:'一断网，我也不会了。',FAKE:'我说话也开始分三点了。',
 SMRT:'结果只有我能打开。',RMRF:'回头一看，目录空了。'
};
const pairs={
 CTRL_ATMR:['管住了 AI','没管住账单。'], BOSS_MALO:['我给 AI 派活','老板给我加活。'],
 YES_RMRF:['我说行','它真删。'],BOSS_SKILL:['我带出来的队伍','学会了替我上班。'],
 DOC_FEI:['方子开了八百张','病人还在报错。'], PELI_FALL:['测遍天下大模型','忘了自己怎么写代码。'],
 HHHH_ATMR:['本来只想看个乐子','结账发现乐子是我。'],FREE_ATMR:['薅遍了所有免费额度','这单还是亏了。'],
 KING_RMRF:['朕准了','爱卿把国库清空了。'],CTRL_RMRF:['改动我逐行看','权限我一键放。']
};
function extraCode(r){return r.base?.winner && r.featured || ''}
function posterLines(r){
  const k=r.code, e=extraCode(r);
  if(!k)return ['这次先不贴标签','再来一局？'];
  return e?(pairs[k+'_'+e]||[setups[k],punchlines[e]]):QUIPS[k];
}

const ink = '#203633';
const pixelBlue = '#147eff';
const displayFont = '"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
const monoFont = 'Menlo,Consolas,monospace';

// 以 360 × 640 或 640 × 360 排版，按三倍尺寸导出。像素字标与网页共用轮廓。
function paintPoster(ctx, img, result, wide, partner) {
  const {code,preview}=result;
  const type=TYPE_LIBRARY[code], extra=extraCode(result);
  const W = wide ? 640 : 360, H = wide ? 360 : 640;
  const rect = (x,y,w,h,fill) => { ctx.fillStyle=fill; ctx.fillRect(x,y,w,h); };
  function label(value,x,y,size,limit,color=ink,weight=800,family=displayFont,align='center') {
    ctx.fillStyle=color;
    ctx.textAlign=align;
    ctx.textBaseline='middle';
    ctx.font=weight+' '+size+'px '+family;
    const width=ctx.measureText(value).width;
    if (width > limit) ctx.font=weight+' '+(size*limit/width)+'px '+family;
    if (size>=26) {
      ctx.strokeStyle=color;ctx.lineWidth=size*.021;ctx.lineJoin='round';
      ctx.strokeText(value,x,y);
    }
    ctx.fillText(value,x,y);
  }
  function stamp(selector,x,y,scale,color) {
    ctx.save();
    ctx.translate(x,y);ctx.scale(scale,scale);
    ctx.fillStyle=color;
    ctx.fill(new Path2D(document.querySelector(selector).getAttribute('d')), 'evenodd');
    ctx.restore();
  }
  function cloud(x,y,z) {
    stamp('#cloud-shape',x,y+3,z,'#cce5e9');
    stamp('#cloud-shape',x,y,z,'#ffffff');
  }
  function box(x,y,w,h,c) {
    rect(x+8,y,w-16,h,c);rect(x+4,y+4,w-8,h-8,c);rect(x,y+8,w,h-16,c);
  }
  const sky=ctx.createLinearGradient(0,0,0,H);
  sky.addColorStop(0,'#d9f3ff');sky.addColorStop(.48,'#fffdf0');sky.addColorStop(.88,'#fff6da');
  rect(0,0,W,H,sky);
  for(let x=5;x<W;x+=14)for(let y=5;y<H;y+=14)rect(x,y,1,1,'#21527214');
  cloud(-12,wide?86:166,2.15);cloud(W-63,wide?79:274,2.35);
  const grass = H-18;
  // 两侧的草坡留出中央落款。
  for(const flip of [false,true]){
    ctx.save();
    if(flip){ctx.translate(W,0);ctx.scale(-1,1);}
    const step=wide?23:14;
    [65,59,54,42,35,24,24,15,8].forEach((h,i)=>rect(i*step,grass-h,step,h,'#c7e1b4'));
    [35,41,32,18,16,7].forEach((h,i)=>rect(i*step,grass-h,step,h,'#89bd85'));
    const fx=flip?30:42;
    rect(fx,grass-16,3,16,'#417a58');rect(fx+3,grass-9,5,3,'#417a58');
    stamp('#flower path:nth-child(2)',fx,grass-12,3,flip?'#ff7d68':'#ffffff');
    rect(fx-1,grass-17,5,5,'#ffd244');
    ctx.restore();
  }
  rect(0,grass,W,18,'#80ac6c');rect(0,grass+3,W,15,'#b5d989');
  for(let i=5;i<W;i+=28)rect(i,grass+9+(i%3)*2,7,3,'#98c37c');
  ctx.save();
  ctx.translate(16,15);ctx.scale(.86,.86);
  const logo=new Path2D(document.querySelector('#letters').getAttribute('d'));
  ctx.lineWidth=3.5;ctx.strokeStyle=ink;
  ctx.translate(0,2);ctx.stroke(logo);ctx.translate(0,-2);ctx.stroke(logo);
  ctx.fillStyle='#ffcd50';ctx.fill(logo,'evenodd');ctx.restore();
  label('AI 玩家测试',104,29,13,105,ink,700,displayFont,'left');
  const stat=preview?'图鉴示例':extra?'人格 ＋ 经历':roleKind(code);
  label(stat,W-20,29,14,105,ink,750,displayFont,'right');
  ctx.font='750 14px '+displayFont;
  stamp('#life',W-44-ctx.measureText(stat).width,21,1.55,'#f45867');

  const heroX=wide?151:180, top=wide?53:139, side=wide?234:230;
  const center=wide?450:180, base=wide?99:110;
  for (const [x,y,s,c] of [[-131,28,3,'#ffb827'],[124,18,2,pixelBlue],[140,51,3,'#ffb827'],[-130,158,1.7,'#37c4d9']]) {
    stamp('#spark',heroX+x,top+y,s,c);
  }
  const idWidth=code.length*12;
  for(const dir of [-1,1]) {
    rect(center+dir*(idWidth/2+19)-9,base-46,18,3,'#3986b2');
  }
  label(code,center,base-45,19,144,'#11648f',900,monoFont);
  const maxTitle=wide?294:319;
  label(type.cn,center,base+5,wide?45:53,maxTitle,'#ffcb4d',950);
  label(type.cn,center,base+1,wide?45:53,maxTitle,ink,950);
  function actor(image,x,bottom,size){
    const radius=Math.round(size*.31);
    rect(x-radius,bottom-7,radius*2,7,'#e5e1c9');
    rect(x-radius+10,bottom-10,radius*2-20,11,'#e5e1c9');
    ctx.save();ctx.globalCompositeOperation='multiply';
    ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
    ctx.drawImage(image,Math.round(x-size/2),bottom-size,size,size);
    ctx.restore();
  }
  if(extra){
    const x=wide?222:265, bottom=wide?259:360;
    actor(img,wide?94:109,bottom,wide?161:182);
    actor(partner,x,bottom-34,wide?99:113);
    box(x-56,bottom-26,112,32,ink);
    rect(x-53,bottom-23,106,26,'#ffda69');
    label('＋ '+TYPE_LIBRARY[extra].cn,x,bottom-9,16,98);
  }else actor(img,heroX,top+side,side);
  const y=wide?134:392, bw=316, x=center-bw/2;
  box(x,y+5,bw,103,ink);box(x,y,bw,103,ink);box(x+3,y+3,bw-6,97,'#fffef9');
  // 方形对话框尾巴朝向角色。
  ctx.save();
  if(wide){ctx.translate(x,y+41);ctx.rotate(-Math.PI/2);}
  else ctx.translate(center,y);
  for(let i=0;i<4;i++)rect(-15+i*4,-4*(i+1),30-i*8,5,ink);
  for(let i=0;i<3;i++)rect(-11+i*4,-4*(i+1)+3,22-i*8,6,'#fffef9');
  ctx.restore();
  const [line,punch]=posterLines(result);
  label(line,center,y+31,21,bw-32,'#3c544f',700);
  ctx.font='900 26px '+displayFont;
  const underline=Math.min(ctx.measureText(punch).width,bw-30);
  rect(center-underline/2,y+71,underline,10,'#ffda69');
  label(punch,center,y+68,26,bw-30,ink,900);
  // 只在配置测试地址时绘制。横竖海报的格子都对齐到整数输出像素。
  const hasQR=posterQR.length>0;
  if(hasQR){
    const side=wide?287:246;
    const unit=Math.floor(side/posterQR.length);
    const pad=Math.floor((side-unit*posterQR.length)/2);
    const x=wide?1531:711, y=wide?763:1560;
    ctx.save();
    ctx.resetTransform();
    rect(x,y,side,side,'#fff');
    posterQR.forEach((row,j)=>[...row].forEach((bit,i)=>{
      if(bit==='1')rect(x+pad+unit*i,y+pad+unit*j,unit,unit,ink);
    }));
    ctx.restore();
  }
  const footX=hasQR?(wide?351:64):(wide?416:108), footY=wide?290:549;
  if(showMiniMax){
    for(const p of document.querySelectorAll('#code-buddy path')){
      ctx.save();ctx.translate(footX,footY-14);ctx.scale(1.35,1.35);
      ctx.fillStyle=p.getAttribute('fill');ctx.fill(new Path2D(p.getAttribute('d')));ctx.restore();
    }
    label('MiniMax Code',footX+34,footY+1,15,111,'#214a62',800,displayFont,'left');
  }else label('V B T I',footX+72,footY,19,140,ink,900);
  label(hasQR?'扫码，测测你是哪种玩家':'你是哪种 AI 玩家？',footX+72,footY+26,12,147,'#305368',650);

}

async function generatePosterDataUrl(result, ratio='9:16') {
  const wide=ratio==='16:9';
  const [img,partner]=await Promise.all([result.code,extraCode(result)].map(async k=>{
    if(!k)return;
    const asset=new Image();
    asset.src=arcadeImages[k];
    await asset.decode();
    return asset;
  }));
  const canvas=document.createElement('canvas');
  canvas.width=wide?1920:1080;canvas.height=wide?1080:1920;
  const ctx=canvas.getContext('2d');
  ctx.scale(3,3);
  paintPoster(ctx,img,result,wide,partner);
  return canvas.toDataURL('image/png');
}
