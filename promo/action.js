// 角色拆成关节和表情，在低分辨率画布中逐帧绘制。字幕与字标独立排印。
window.makeActionFilm=({c,cv,logo,finale,group,tag,burst,pop})=>{
 const layer=document.createElement('canvas');layer.width=180;layer.height=320;
 const g=layer.getContext('2d',{alpha:false}),{cos,sin,PI:P,abs,min,max}=Math;
 g.scale(.5,.5);g.lineJoin='round';g.lineCap='round';
 const K='#191629',W='#fffef3',S='#ffcd9b',Y='#ffdd24',R='#ff3344',B='#1464eb',A='#50dfb9',O='#ff9421';
 const sat=x=>max(0,min(1,x)),ease=x=>1-(1-sat(x))**3,arc=x=>sin(sat(x)*P);
 function move(x,y,r,z,f){g.save();g.translate(x,y);g.rotate(r);g.scale(z,z);f();g.restore()}
 function paint(col,w=0,ink=K){if(col){g.fillStyle=col;g.fill()}if(w){g.lineWidth=w;g.strokeStyle=ink;g.stroke()}}
 function box(x,y,w,h,col,b=0,r=0){g.beginPath();g.roundRect(x,y,w,h,r);paint(col,b)}
 function oval(x,y,w,h,col,b=0){g.beginPath();g.ellipse(x,y,w,h,0,0,2*P);paint(col,b)}
 function path(a){g.beginPath();for(let i=0;i<a.length;i+=2)g.lineTo(a[i],a[i+1])}
 function poly(a,col,b=6){path(a);g.closePath();paint(col,b)}
 function line(a,col=K,w=6){path(a);paint(null,w,col)}
 function arm(a,col=S,w=20){line(a,K,w+12);line(a,col,w)}
 function star(x,y,r,col=Y){
   poly([x-r,y,x-r*.23,y-r*.22,x,y-r,x+r*.23,y-r*.22,x+r,y,x+r*.23,y+r*.22,x,y+r,x-r*.23,y+r*.22],col,0)
 }
 function cloud(x,y,z){move(x,y,0,z,()=>{box(-55,-8,115,20,W,0,8);box(-38,-21,65,16,W);box(-20,-32,37,16,W)})}
 function speed(t,col){
   for(let i=0;i<24;i++){let x=415-(i*171+t*(470+i*22))%610;box(x,142+i*14,18+i%4*25,3,col)}
 }
 function rays(t,x,y,col,n=18){
   move(x,y,t*.36,1,()=>{for(let i=0;i<n;i++){g.rotate(2*P/n);poly([28,0,650,-54,650,54],col,0)}})
 }
 function mouth(x,y,q,w=25){
   if(q<.08){line([x-w,y,x+w-6,y,x+w,y-5],K,5);return}
   let h=6+q*29;box(x-w,y-6,2*w,h,'#711735',5,8);
   if(h>13)box(x-w+5,y-4,w*2-10,6,W);
   if(h>20)oval(x,y+h-14,w*.58,5,'#ff5166')
 }
 function bot(x,y,t,q,r,z=1,col=B,panic=false){
   move(x,y,r,z,()=>{
    box(-14,23,28,13,W,5);box(-42,-9,84,21,Y,5,5);
    box(-36,-31,72,61,W,6,9);box(-29,-24,58,46,col,0,4);
    for(let d of [-1,1]){
      if(panic)for(let a of [-1,1])line([d*13-5,-14+a*5,d*13+5,-14-a*5],W,4)
      else box(d*13-3,-16,7,9+2*sin(t*10),W)
    }
    box(-7,5,14,4+q*10,W,0,2)
   })
 }
 function king(t,voice){
   let flick=ease((t-.85)/.29),hit=arc((t-.92)/.46),fly=sat((t-1.03)/.7),lean=ease((t-1.5)/.5);
   box(0,0,360,640,'#ffcb64');rays(t,187,307,'#ffe998');
   for(let x of [0,348]){box(x-35,0,48,491,'#e44140');box(x-31,0,8,491,'#fc8051');for(let y of [145,433])box(x-41,y,62,18,Y,4)}
   box(0,470,360,170,'#ef753f');for(let i=-4;i<6;i++)line([180+i*56,470,180+i*175,640],'#ffae5c',4);
   move(185+hit*10-lean*22,327+6*hit,0,.93+lean*.245,()=>{
    oval(14,153,135,10,'#973730');
    line([19,60,19,133],K,23);line([19,60,19,133],'#b0b7ce',10);
    for(let d of [-1,0,1]){line([19,126,19+d*61,138],K,11);oval(19+d*61,145,10,10,K)}
    arm([-77,71,74,71,128,-39],B,25);
    for(let i=0;i<2;i++)move(-23,33+i*19,.13-i*.21+.14*sin(t*7+i),1,()=>{
     arm([0,0,-49,-5,-92,0],S,21);arm([-91,-1,-97,-13],S,15);line([-103,-20,-100,8,-84,10],R,7);line([-99,1,-87,-9],R,5)
    })
    move(28,32,-.05-.12*hit+.08*lean,1,()=>{
     arm([41,-8,93,-38,71,-81],S,25);
     box(-59,-68,117,116,R,7,27);line([-7,-43,6,-22,24,-40],Y,5);
     poly([-54,2,14,22,12,51,-75,48,-88,26],B,7);
     move(5,-84-10*hit+4*sin(8*t),.07-.3*hit+.04*sin(t*7),1,()=>{
      oval(5,-2,88,72,K);poly([-78,-27,-95,-38,-68,-39,-81,-59,-41,-54,-47,-74,11,-63],K);
      box(-83,-45,147,104,S,7,41);oval(65,17,17,18,S,6);
      poly([-83,-26,-44,-48,-50,-30,0,-45,46,-31,56,7,76,-7,34,-59,-40,-57],K,5);
      mouth(-25,26,voice.king,24);
      move(-23,-6,-.02+hit*.16,1,()=>{
       for(let d of [-1,1]){box(d*34-30,-11,61,32,K,0,8);box(d*34+6,-6,7,7,W)}
       line([-65,-6,76,-6]);line([-49,-25,-18,-21]);line([7,-22,32,-29])
      });
      move(38,-55-arc((t-.94)/.74)*56,.28+hit*.3,1,()=>{
       poly([-50,0,-57,-50,-25,-25,-6,-66,16,-29,48,-59,40,0],Y,7);
       for(let x of [-34,-6,22])box(x,-20,11,11,R)
      })
     });
     let a=.22+flick*1.04-.86*lean;
     move(-49,-15,-a,1,()=>{
       arm([0,0,-31,-7,-24,-63],S,22);
       move(-24,-63,-.6+flick*.38,1,()=>{
        box(-17,-24,36,37,S,6,11);arm([-8,-15,-10,-35],S,8);line([-9,-13,1,-15],S,10)
       })
     })
    })
   });
   if(fly<1)bot(56+21*(1-ease(t/.76))+sin(t*5)*6-170*fly,233+sin(t*11)*6-87*sin(fly*P),t,voice.bot,-.16-fly*8,1+.4*fly,B,fly>0);
   if(hit)star(88,278,hit*48,W);
   if(t>1.8){let u=ease((t-1.8)/.55);bot(-50+110*u,216+sin(13*t)*7,t,0,.13,1,'#069b84');star(92,173,12+sin(12*t)*6)}
   if(t>2.55){let k=ease((t-2.55)/.55);bot(58+121*k,212+73*k,t,voice.squeak,k*.33,1+12*k**5,'#069b84',true)}
 }
 function fish(t,v){
   let night=ease((t-.94)/1.14),sleep=ease((t-.94)/.5),drop=sat((t-2.1)/.36),ouch=arc((t-2.54)/.42);
   box(0,0,360,640,'#7ce7fb');oval(75,190+night*210,49,49,Y);
   g.globalAlpha=night;box(0,0,360,640,'#424587');oval(78,345-night*160,38,38,'#fff4ac');oval(97,330-night*160,34,34,'#424587');
   for(let i=0;i<18;i++)star((i*109)%360,129+i%7*26,6+sin(i+t*5)*3,W);g.globalAlpha=1;
   for(let i=0;i<3;i++)cloud(438-(i*199+60*t+night*190)%565,226+i*41,.8);
   box(0,303,360,240,night<.6?'#19acdd':'#2864a0');
   for(let i=0;i<28;i++)box(390-(i*97+t*69)%450,309+i*6,22+i%5*6,4,'#a5faff');
   box(0,438,360,204,night<.6?'#ffda81':'#d69d79');
   move(181,348+ouch*9,.06*ouch,1+.06*t,()=>{
    oval(0,93,132,10,'#a96643');
    for(let a of [[-89,86,-55,22],[87,86,56,16],[-99,40,70,40,131,-78]])arm(a,'#e79c50',10);
    let bob=sin(t*7)*4;
    move(0,bob*.36,-.04+.08*sleep,1,()=>{
     poly([-47,14,-125,39,-132,11,-112,0,-126,-27,-70,-11],A);
     poly([13,-57,28,-103,55,-106,81,-74],A);
     oval(7,-12,96,48,A,7);oval(-8,3,64,27,W);
     move(48,-44+10*sleep-ouch*18,.12*sleep+.03*sin(t*8),1,()=>{
      oval(0,-2,58,55,A,7);oval(-18,15,43,32,A);
      for(let x of [-32,6]){
       if(sleep>.72&&drop<.86)line([x-9,-14,x,-10,x+12,-13]);
       else if(ouch>.1)line([x-9,-23,x+8,-12,x-9,-2]);
       else{box(x-11,-21,24,19+drop*5,W,4,4);box(x-9,-16,9,11,K);line([x-15,-19-drop*7,x+14,-17-drop*7])}
      }
      let q=v.fish+v.squeak;
      box(-47,3,36,9+q*18,Y,4,5);if(q>.1)box(-43,9,28,q*13,K);
      if(t>1.08&&t<2.46){
       let r=6+18*arc((t-1.11)/1.38);oval(-40-r,10+r,r,r,'#b1f8ff',3);oval(-40-r*1.3,8+r*.7,r*.24,r*.24,W)
      }
     })
     arm([70,9,51,17,34,11],A,14)
    });
    let x=-65+drop*101-ouch*37,y=-105+sin(t*13)*4+drop*drop*49-ouch*70;
    arm([-52,-11,-86,-39,-69+drop*7,-82+drop*64],A,16);
    move(x,y,.16+sin(t*16)*.08+drop*1.36+ouch*4,1,()=>{
     box(-19,-36,38,72,B,6,7);box(-13,-30,13,18,K,0,3);oval(-7,-25,3,3,W);box(-5,-2,10,10,W);
     if(!drop)oval(-18,21,11,12,A,5)
    });
    if(ouch>.1)for(let i=-1;i<=1;i++)star(32+i*44,-92-ouch*48+abs(i)*26,14,Y)
   })
 }
 function bird(t,v){
   let x=-151+321*ease((t+.06)/.45)+10*sin(t*5)+390*sat((t-2.55)/.46)**2;
   let phase=8*t+2.6*t*t,dist=phase*47;
   box(0,0,360,640,'#68d4ff');oval(259,220,57,57,'#fffce4');
   for(let j=0;j<4;j++)cloud(485-(dist*.15+j*151)%612,166+j*39,.81);
   for(let j=0;j<12;j++){
    let xx=446-(dist*.4+j*48)%576,h=50+(j*83)%110;
    box(xx,413-h,45,h,'#449dd2');for(let i=1;i<4;i++)box(xx+6,413-h+i*17,29,5,'#8de7ff')
   }
   box(0,391,360,249,'#324669');box(0,381,360,18,'#63de94');box(0,399,360,8,K);
   for(let j=0;j<6;j++)box(402-(dist+j*92)%552,473,58,8,Y);
   speed(t,'#ffffff8a');
   let hop=arc((t-1.65)/.67),bob=sin(phase*2);
   oval(x,453,138-38*hop,10,K);
   move(x,397-44*hop,-hop*.23+.012*bob,1,()=>{
    for(let i=0;i<7;i++)box(-118-(dist*.3+i*11)%90,9+i*5,18-i*2,6,W);
    for(let a of [-82,82])move(a,0,phase,1,()=>{
      oval(0,0,48,48,null,12);oval(0,0,41,41,null,4);
      for(let i=0;i<6;i++){g.rotate(P/3);line([0,0,39,0],'#cbeff4',3)}oval(0,0,7,7,Y,3)
    })
    function leg(side){
     let px=side*24*cos(phase),py=side*24*sin(phase),hx=-34,hy=-74+bob*4;
     let dx=px-hx,dy=py-hy,l=Math.hypot(dx,dy),m=Math.sqrt(max(0,58**2-l*l))/l;
     let kx=hx+dx/2+dy*m,ky=hy+dy/2-dx*m;
     arm([hx,hy,kx,ky,px,py],side>0?O:'#d06611',9);
     line([px-11,py+7,px+13,py+7],K,7);arm([px,py-2,px+13,py-4],Y,6)
    }
    leg(-1);
    arm([-82,0,-31,-57,0,0,-82,0],A,6);arm([-30,-53,57,-57,0,0],A,6);arm([82,0,50,-87,65,-95],A,7);
    line([-56,-67,-19,-67],K,11);
    oval(0,0,14,14,K);line([-24*cos(phase),-24*sin(phase),24*cos(phase),24*sin(phase)],'#e7fff9',6);
    leg(1);
    move(-18,-95+bob*4,.08*bob,1,()=>{
     poly([-39,4,-82,-20,-47,-23,-69,-38,10,-26],W);
     oval(-15,-7,48,36,W,7);
     arm([9,-9,28,-46,11,-84],W,26);
     move(27,-97,hop*-.23+.08*sin(phase),1,()=>{
       oval(0,-6,41,39,W,7);poly([-21,-28,-45,-43,-22,-44,-27,-57,3,-43],W,5);
       box(6,-24,17,19,K,0,6);box(13,-22,6,6,W);
       line([1,-32,28,-23]);line([-24,-12,-17,-12],'#ff9180',5);
       let q=v.bird;
       poly([9,0,127,0,94,12+q*40,33,12+q*22],'#841538',5);
       move(9,2,.34*q,1,()=>poly([0,0,119,0,100,34,78,44,36,44,17,30],O));
       poly([6,0,17,-12,119,-10,135,3,9,4],Y,5)
     })
     arm([-35,-17,-4,4,61,-9-bob*6,82,0-bob*4],W,14);
     for(let i=0;i<3;i++)line([-37+i*9,-12,-43+i*9,-6],K,3)
    })
   })
 }
 function comedy(t,v){
   const attack=ease((t-3.17)/.69),bite=arc((t-3.55)/.82),shock=ease((t-4.04)/.32),laugh=v.laugh,jump=arc((t-4)/.73);
   let girlX=180-79*attack, girlY=354-laugh*19-jump*57+5*sin(t*10);
   box(0,0,360,640,shock?'#ff866a':'#bca4ff');
   if(t<3.55){
    box(19,152,322,229,'#6356a4',8,9);
    for(let i=0;i<3;i++)oval(37+i*15,167,4,4,[R,Y,A][i]);
    for(let i=0;i<7;i++)box(31,184+i*27,299,2,'#7c6cbb');
    for(let i=0;i<4;i++)box(0,388+i*68,360,68,['#8b78db','#6558b4','#4c4297','#362b71'][i]);
    for(let d of [-1,1])bot(180+d*115,204+sin(t*9+d)*11,t,d===1?v.bot:0,d*.23+sin(t*12)*.11,1,d===1?B:'#049884',t>2.4)
   }else rays(t,130,325,shock?'#ffb76d':'#e3cbff');
   move(girlX,girlY,.085*sin(t*10)+jump*-.21,1-.17*attack,()=>{
    for(let d of [-1,1])move(d*18,75,-.24*d+.39*sin(t*14+d),1,()=>{
      arm([0,0,2,39],S,15);box(-10,33,30,19,B,5,6)
    });
    box(-44,54,88,36,B,6,12);box(-53,2,106,67,A,6,19);box(-51,0,102,54,R,5,18);
    for(let x of [-26,0,26])oval(x,31,4,6,K);
    for(let d of [-1,1]){
     let l= t>2?sin(16*t+d):sin(7*t)*d;
     move(d*41,24,d*(.57+l*.45+shock*.5),1,()=>{
      arm([0,0,d*38,4,d*52,-48],S,19);
      if(t<3.3){box(d*50-14,-87,32,57,d<0?A:B,6,6);oval(d*50-6,-77,4,4,K)}
      oval(d*49,-44,14,13,S,5)
     })
    }
    move(0,-44+3*sin(t*13),.14*sin(t*8)+.17*laugh,1,()=>{
     for(let d of [-1,1])move(d*55,-51,d*(.13+.36*sin(11*t)+laugh*.52),1,()=>{
       line([0,0,d*23,-24,d*45,-10,d*46,16,d*56,29],K,23);box(-10,-18,23,29,B,6,5)
     })
     oval(0,-6,88,79,K);box(-71,-52,142,111,S,7,43);oval(71,16,14,15,S,5);
     poly([-80,-31,-57,-59,40,-60,74,-33,65,12,49,-32,18,-35,10,-51,7,-31,-42,-36,-38,-49,-60,-29],K,3);
     for(let d of [-1,1]){
      let x=d*34;
      if(shock){oval(x,-9,16,21,W,5);oval(x-3,-6,5,7,K);if(t>4.65)for(let j=0;j<7;j++){
       let k=(t*2.4+j/7)%1;oval(x+d*k*94,4-50*k+148*k*k,6+2*k,7,'#5cddff',2)
      }}
      else if(t>1.82)line([x+d*13,-17,x-d*9,-9,x+d*12,-6],K,7);
      else{box(x-5+5*sin(t*6),-18,11,17,K,0,3);line([x-10,-24,x+12,-23])}
      line([x-6,7,x+6,7],'#ff8476',7)
     }
     mouth(0,16,min(1,(t>2&&t<4?.41:0)+v.girl+laugh+v.cry+shock*.33),shock?19:30)
    })
   })
   if(t>3.17){
    for(let i=0;i<4;i++){
     let k=sat((t-3.28-i*.115)/.55);
     if(k<1)move(123+120*k,292-102*sin(k*P),k*5,1,()=>{box(-27,-15,54,30,A,4);oval(0,0,9,9,Y,3)})
    }
    move(493-221*attack+18*sin(t*7),318+sin(t*10)*6,.13*sin(t*6),1,()=>{
     let open=bite*1.1+v.shark*.34+v.gulp*.6;
     poly([-9,-55,46,-129,65,-117,76,-43],'#679fcc');
     poly([51,6,115,-36,107,12,124,44,60,35],'#679fcc');
     oval(13,6,87,119,'#3775bf',7);oval(-2,55,56,63,W,5);
     oval(-41,-62,10,7,K);line([-22,-73,-47,-81]);
     move(-5,-17,0,1,()=>{
      let gap=9+open*42;
      oval(-31,0,59,gap+7,'#ff8891',5);oval(-32,0,55,gap,'#8a1d37');
      for(let d of [-1,1])for(let j=-2;j<=2;j++){let y=d*gap*(1-j*j*.064),x=-31+j*17;poly([x-8,y,x+8,y,x,y-d*min(gap,15)],W,1)}
     });
     arm([36,19,22,40,4,44],'#3775bf',13);
     if(t>4.4)star(-62,-53,10+6*sin(t*11),Y)
    })
   }
 }
 function text(s,x,y,sz,col=W,w=316,border=6){
  c.font='950 '+sz+'px "PingFang SC",sans-serif';c.textAlign='center';c.textBaseline='middle';
  c.lineJoin='round';c.lineWidth=border;c.strokeStyle=K;c.strokeText(s,x,y,w);c.fillStyle=col;c.fillText(s,x,y,w)
 }
 function captions(t,i,u){
  c.drawImage(logo,17,31,76,23.7);
  let names=['赛博昏君','咸鱼','测鹈鹕的','乐子人','乐子人 ＋ 大冤种'];
  group(284,45,.9,()=>tag(names[i],i===4?-23:0,0,i===4?171:119,Y,17),-.035);
  let head=['AI 劝你别辞职？','额度恢复还要 40 分钟','新模型上线，先测啥？','聊天记录投上了大屏…',u<.67?'接单赚了 50 块':'加购额度花了 200'][i];
  text(head,180,105,30);
  let reply=[u<.85?'「建议您再考虑…」':u<1.38?'退下！':'换个懂朕的来！',u<1.48?'我就刷两条。':u<2.47?'呼噜……':'天怎么黑了？！',u<.72?'鹈鹕！':u<1.62?'上自行车！':'蹬！往死里蹬！',u<1.32?'隔壁 AI 说你不行。':u<1.94?'它真这么说的？':u<2.48?'原话啊！':'哈哈哈哈哈！',u<1.15?'本来只想看个乐子…':'倒贴 150，乐子是我！'][i];
  text(reply,180,524,reply.length<6?43:31,(i===0&&u<.85)||(i===3&&u>=1.32&&u<1.94)?W:'#ffed62',319,8);
  if(i===1){
    let k=Math.ceil(2400*(1-sat((u-.7)/1.7))**1.7);
    text([Math.floor(k/60),k%60].map(a=>('0'+a).slice(-2)).join(':'),182,170,36,k?W:Y);
    if(u>1.24&&u<2.47)for(let a=0;a<3;a++)text('z',281+16*a,246-18*a+7*sin(u*8+a),23+6*a,W)
  }
  if(i===3&&u>2.42)for(let a of [-1,1])group(180+a*92,147+sin(t*17+a)*12,1,()=>text('哈',0,0,39,Y),a*.3);
 }
 return t=>{
  if(t>=15)finale(t-15);
  else{
   let i=Math.floor(t/3),u=t-i*3;
   let v=Object.create(null);
   for(let [start,key,syll,freq,len] of voices){
    let f=(t-start)/len;
    v[key]=(v[key]||0)+(f>=0&&f<syll.length?sin(P*(f%1))**.58:0)
   }
   // 用摄影机推近反应，构图始终锚定在面部或碰撞点。
   let z=[.22*(1-ease(u/.76)),.16*arc((u-2.19)/.86),.17*(1-ease(u/.91)),.22*arc((u-1.85)/1.16),.14*ease((u-1.45)/.86)][i];
   g.save();g.translate(180,305);g.scale(1+z,1+z);g.translate(-180,-305);
   if(i===0)king(u,v);else if(i===1)fish(u,v);else if(i===2)bird(u,v);else comedy(t-9,v);
   g.restore();
   c.imageSmoothingEnabled=false;c.drawImage(layer,0,0,360,640);c.imageSmoothingEnabled=true;
   captions(t,i,u);
   if(i===0)burst(u-1.03,93,269,Y);
   if(i===1)burst(u-2.5,219,245,Y);
   if(i===4)burst(u-1.1,159,313,W);
   if(i!==3&&u>2.90){c.fillStyle='rgba(255,255,245,'+(.77*sat((u-2.9)*10))+')';c.fillRect(0,0,360,640)}
  }
  return cv.toDataURL('image/jpeg',.96).split(',')[1]
 }
}
