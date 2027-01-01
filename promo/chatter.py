"""18 秒街机配乐。lines.json 的每个元音对应一次开合嘴。"""
from pathlib import Path
import math, array, wave, random, json

def soundtrack(dest,preview=None):
    sr=48000
    speech=[0.]*(18*sr)
    band=[0.]*(18*sr)
    fx=[0.]*(18*sr)
    rand=random.Random(34)
    sin,pi=math.sin,math.pi
    vowel={'i':(310,2470,3200),'a':(855,1340,2830),'o':(480,900,2430),
           'u':(372,730,2350),'e':(525,1990,2570)}
    # 共振峰决定音色，音高滑动、颤音和气声决定表情。
    for start,who,syll,pitches,d in json.loads(Path(__file__).with_name('lines.json').read_text()):
        assert len(syll)==len(pitches)
        for j,(f,letter) in enumerate(zip(pitches,syll)):
            a=round(sr*(start+j*d))
            n=int(d*sr*(.76 if who in ('laugh','bot') else .93))
            scale={'king':.88,'girl':1.23,'shark':.73,'bird':1.36,'laugh':1.24,'cry':1.3}.get(who,1.)
            formants=[h*scale for h in vowel[letter]]
            weights=[]
            for h in range(1,min(18,int(6100/f)+1)):
                amp=sum(v*math.exp(-((h*f-hz)/width)**2) for hz,v,width in zip(formants,[1,.62,.24],[204,260,340]))
                weights.append((h,amp+.57/h**1.5))
            level=.23/math.sqrt(sum(v*v for h,v in weights))
            phase=0
            for i in range(n):
                t=i/sr
                u=i/n
                env=min(1,t/.008)*min(1,(1-u)*5)
                pitch=1+.09*sin(pi*u)+(.24 if j%2 else -.27)*(u-.42)
                air=rand.random()*2-1
                if who=='laugh':
                    pitch=1.23-.43*u
                    env*=1-u*.57
                elif who=='cry':pitch=1.09-.56*u+.094*sin(t*59)
                elif who=='bot':pitch=[1,1,1.06,.96][int(u*4)]
                elif who=='snore':
                    env*=sin(pi*u)*(.66+.33*sin(t*141))
                    pitch=.75+.43*u+.12*sin(t*151)
                elif who=='gulp':pitch=1.7-1.28*u+.22*sin(t*31)
                elif who=='squeak':pitch=1.62-u
                elif who=='king':pitch+=.07*sin(53*t)
                elif who=='bird':pitch+=.07*sin(82*t)
                phase+=2*pi*f*pitch/sr
                s=sum(val*sin(phase*h) for h,val in weights)*level
                if who in ('bird','king','shark'):s+=.057*sin(phase*.5)
                if who=='bot':s=round(10*s)/10
                if who=='snore':s+=air*.067
                if who=='laugh':s+=air*.12*(1-u)**4
                speech[a+i]+=s*env
    def tone(at,f,d,v,kind='tri',end=1,track=fx):
        a=round(at*sr)
        n=round(d*sr)
        for i in range(min(n,len(track)-a)):
            u=i/n
            p=f*i/sr*(1+.5*(end-1)*u)
            if kind=='tri':s=4*abs(p%1-.5)-1
            elif kind=='bass':s=sin(p*2*pi)+.32*sin(p*4*pi)
            elif kind=='noise':s=rand.random()*2-1
            elif kind=='square':s=1 if p%1<.31 else -.45
            else:s=sin(p*2*pi)
            track[a+i]+=s*v*min(1,i/98)*(1-u)**(2.1 if kind=='noise' else 1.37)
    def hz(m):return 440*2**((m-69)/12)
    def ding(at,notes,step=.066):
        for j,m in enumerate(notes):
            tone(at+j*step,hz(m),.255,.14,'sine')
            tone(at+j*step,hz(m)*2,.16,.046)
    # 160 BPM。手机落下与吞钱后空拍，给惊叫留出空间。
    for k in range(96):
        t=k*.1875
        if 4.49<=t<5.99 or 13.08<=t<14.96 or t>17.23:continue
        b=k%8
        root=[36,33,29,31,36,33,29,31,33,31,29,31][k//8]
        if b%2==0:
            tone(t,164,.13,.28,'sine',.16,band)
            tone(t,0,.041,.078,'noise',track=band)
        if b in [2,6]:
            tone(t,230,.106,.099,'sine',.73,band)
            tone(t,0,.125,.135,'noise',track=band)
        if b%2:tone(t,0,.054,.072,'noise',track=band)
        if b in [0,3,4,6,7]:tone(t,hz(root+[0,0,0,7,12,0,7,12][b]),.235,.155,'bass',track=band)
        if b in [1,5]:
            for semi in [12,15 if root==33 else 16,19]:
                tone(t,hz(root+semi+12),.104,.039,'square',track=band)
        midi=[72,76,79,0,81,79,76,74,72,0,67,69,72,0,76,79][k%16]
        if midi:
            f=hz(midi+(12 if 6<=t<9 or t>=15 else 0))
            tone(t,f,.165,.064,'square',track=band)
            tone(t+.008,f*1.005,.145,.047,'tri',track=band)
    tone(1.02,221,.14,.3,'sine',.31)
    tone(1.07,840,.51,.13,'tri',.28)
    ding(1.79,[76,83])
    for i in range(9):tone(3.8+i*.14,1250-i*79,.058,.074,'tri',.83)
    tone(5.49,220,.17,.34,'sine',.22)
    tone(5.49,10,.09,.155,'noise')
    ding(5.57,[91,88,82])
    for i in range(29):tone(6+i*.11-.0009*i*i,0,.04,.073,'noise')
    for t in (6.06,6.25):
        tone(t,1370,.42,.132,'sine')
        tone(t,1850,.33,.052,'sine')
    tone(7.62,420,.39,.087,'tri',2.7)
    ding(9.03,[72,79]);ding(10.3,[79,74]);ding(12.08,[79,86,91])
    tone(12.71,700,.49,.105,'tri',.28)
    tone(13.1,175,.22,.27,'sine',.21)
    for i in range(3):tone(13.78+.24*i,185-i*19,.32,.115,'bass',.68)
    ding(15,[72,76,79,84]);ding(16.55,[79,84],.11)
    for m in [48,60,64,67,72]:tone(17.25,hz(m),.725,.108)
    for t in (3,6,9,15):
        for i in range(6):tone(t-.12+i*.022,0,.093,.027+.013*i,'noise')
    def save(path,values):
        with wave.open(str(path),'wb') as wav:
            wav.setparams((1,2,sr,0,'NONE','not compressed'))
            wav.writeframes(array.array('h',(int(29400*math.tanh(s*1.48)) for s in values)).tobytes())
    if preview:save(preview,speech)
    save(dest,(s+f+b*(.72 if i<sr*15 else 1)+(.078*speech[i-4320] if i>=4320 else 0)
               for i,(s,f,b) in enumerate(zip(speech,fx,band))))
