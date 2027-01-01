// 360 × 640 逻辑画布，按 3 倍输出。片中题目与对白为预告片短句。
async function prepareTrailer(){
  const load=async src=>{const i=new Image();i.src=src;await i.decode();return i};
  const svg=(s,box,w,h)=>load('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${box}" shape-rendering="crispEdges">${s}</svg>`));
  // 游戏素材带白底。只把从边缘连通的白色设为透明，保留眼睛和衣服上的白色。
  function sprite(image){
    const layer=document.createElement('canvas'),w=layer.width=image.width,h=layer.height=image.height;
    const ctx=layer.getContext('2d');ctx.drawImage(image,0,0);
    const pix=ctx.getImageData(0,0,w,h),v=pix.data,q=new Int32Array(w*h);
    let head=0,tail=0;
    function add(i){
      const j=i*4;
      if(v[j+3]&&Math.min(v[j],v[j+1],v[j+2])>=230){v[j+3]=0;q[tail++]=i}
    }
    for(let x=0;x<w;x++){add(x);add(x+w*(h-1))}
    for(let y=0;y<h;y++){add(y*w);add(y*w+w-1)}
    while(head<tail){const i=q[head++];add(i-1);add(i+1);add(i-w);add(i+w)}
    ctx.putImageData(pix,0,0);return layer
  }
  const art={},keys=Object.keys(arcadeImages);
  await Promise.all(keys.map(async k=>art[k]=sprite(await load(arcadeImages[k]))));
  const [logo,mark,floor]=await Promise.all([
    svg(document.querySelector('.wordmark svg').innerHTML,'0 0 93 29',972,303),
    svg($('code-buddy').innerHTML,'0 0 20 20',144,144),
    svg(document.querySelector('.land').innerHTML,'0 0 360 56',1080,168)
  ]);
  const cv=document.createElement('canvas');cv.width=1080;cv.height=1920;
  const c=cv.getContext('2d',{alpha:false});c.scale(3,3);c.imageSmoothingQuality='high';
  const ink='#172e31',paper='#fffdf2',yellow='#ffcf49',red='#fa644e',aqua='#52e0e1',navy='#192641',mint='#aff18a';
  const min=Math.min,max=Math.max,sin=Math.sin,cos=Math.cos,pi=Math.PI,round=Math.round;
  const clamp=t=>min(1,max(0,t)),out=t=>1-(1-clamp(t))**4;
  function pop(t,d=.34){let u=clamp(t/d)-1;return 1+2.6*u*u*u+1.6*u*u}
  const bounce=(t,amp=6)=>-amp*Math.abs(sin(t*pi/.4));
  const rect=(x,y,w,h,col=ink)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  function txt(s,x,y,size,col=ink,weight=850,limit=318,mono=false){
    c.font=weight+' '+size+'px '+(mono?'Menlo,monospace':'"PingFang SC","Microsoft YaHei",sans-serif');
    c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(s,x,y,limit)
  }
  function group(x,y,scale,fn,angle=0){
    if(scale<=0)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);fn();c.restore()
  }
  function box(x,y,w,h,col,sz=6){
    rect(x+sz,y,w-2*sz,h,col);rect(x,y+sz,w,h-2*sz,col)
  }
  function panel(x,y,w,h,color=paper,edge=ink){
    box(x,y,w,h+4,edge);box(x+3,y+3,w-6,h-6,color,4)
  }
  function tag(s,x,y,w,color=yellow,sz=18){
    panel(x-w/2,y-17,w,34,color);txt(s,x,y,sz,ink,850,w-13)
  }
  function sparkle(x,y,s,col){
    rect(x-s,y-s/5,2*s,s*.4,col);rect(x-s/5,y-s,s*.4,s*2,col)
  }
  function bg(a,b){
    const g=c.createLinearGradient(0,0,0,640);g.addColorStop(0,a);g.addColorStop(1,b);
    rect(0,0,360,640,g);
    for(let i=6;i<360;i+=15)for(let j=4;j<640;j+=15)rect(i,j,1.15,1.15,'#23494323')
  }
  function sky(t){
    bg('#bdeaff','#fffce4');
    for(let i=0;i<6;i++){
      let x=((i*103+585-Math.floor(44*t))%520+520)%520-100,y=110+i*58;
      rect(x,y,87,11,'#ffffffae');rect(x+15,y-11,56,11,'#ffffffae');rect(x+26,y-19,28,8,'#ffffffae');
    }
  }
  function burst(t,x,y,col){
    if(t<0||t>.62)return;
    for(let i=0;i<22;i++){
      let v=2*pi*i/22,r=(45+out(t/.64)*(95+19*(i%4)));
      const s=7*(1-t/.62);rect(x+r*cos(v),y+r*sin(v)+125*t*t,s,s*1.5,i%2?col:paper)
    }
  }
  function person(k,x,y,w){
    c.drawImage(art[k],Math.round(x-w/2),Math.round(y-w/2),round(w),round(w))
  }
  function pad(x,y,t){
    group(x,y,1,()=>{
      const rows=['100000000','110000000','111000000','111100000','111110000','111111000','111111100','111111110','111110000','110110000','100011000','000011000'];
      rows.forEach((r,j)=>[...r].forEach((v,i)=>{if(v==='1')rect(i*3,j*3,3,3,ink)}));
      rect(3,7,3,18,paper);rect(6,10,3,12,paper);rect(9,13,3,9,paper);rect(12,16,3,6,paper);
      rect(9,21,3,5,paper);rect(12,26,3,4,paper);
      if(t>=0&&t<.32)burst(t,0,0,yellow)
    })
  }
  const blue='#195588';
  function finale(t){
    sky(t);c.drawImage(floor,0,584,360,56);
    const grid=[...keys];
    for(let i=0;i<27;i++){
      const row=Math.floor(i/9),col=i%9;
      let x=-55+col*59+(row===1?-1:1)*(t*84-128);
      x=((x+60)%531+531)%531-60;
      let y=[278,344,410][row]+bounce(t+i*.04,4);
      box(x-28,y-29,56,58,'#718880',4);box(x-26,y-27,52,53,i%4===1?'#fff0b9':paper,3);
      person(grid[i],x,y,48)
    }
    group(180,110,.63+.37*pop(t),()=>c.drawImage(logo,-145,-45,290,90));
    txt('你是哪种 AI 玩家？',180,183,30);
    txt('10 道情境题   ·   27 种身份',180,222,17,blue);
    group(180,502,pop(t-.25),()=>{
      panel(-112,-28,224,56,'#205f47');txt('开始测试',12,0,26,paper,850);
      for(let i=0;i<4;i++)rect(-75+i*5,-12+i*3,5,24-6*i,yellow)
    });
    if(showMiniMax){c.drawImage(mark,98,550,20,20);txt('由 MiniMax Code 创建',194,561,13,blue,650)}
    if(t>.65)pad(299-36*out((t-.65)/.6),512+5*sin(t*10),t-1.6)
  }
  window.drawFilm=makeActionFilm({c,cv,logo,finale,group,tag,burst,pop});
}
