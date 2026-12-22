# Rectified cards -> game art: numbers erased, figures cut out, marker digits harvested, blank backs.
import cv2, numpy as np, sys, os, json
IN,OUT=sys.argv[1:3]; os.makedirs(OUT,exist_ok=True)
NS="guti lucciano camela sebas tio claudio luis rodrigo josep marquina diego pato santiago palma".split()
rd=lambda n:cv2.imdecode(np.fromfile(f"{IN}/{n}.png",np.uint8),-1)
def wr(n,im,q=82): cv2.imencode('.webp',im,[cv2.IMWRITE_WEBP_QUALITY,q])[1].tofile(f"{OUT}/{n}.webp")
C={n:rd(n) for n in NS}
STAT=dict(guti=(508,600),lucciano=(516,612),camela=(525,612),sebas=(520,612),tio=(528,612),claudio=(500,598),luis=(515,610),rodrigo=(510,612),
 josep=(514,602),marquina=(528,606),diego=(512,592),pato=(540,615),santiago=(540,612),palma=(536,612))
REF=dict(guti=(40,276,150,328),camela=(20,268,142,328),sebas=(20,280,146,328),claudio=(24,286,134,342),rodrigo=(34,292,142,338),
 josep=(18,284,138,334),pato=(20,284,136,336),santiago=(54,256,176,320),palma=(18,288,80,336),luis=(20,272,150,343),marquina=(52,464,232,500),diego=(30,276,112,324))
FIG=dict(guti=(230,198,352,496),lucciano=(240,195,395,505),camela=(220,236,378,520),sebas=(238,206,385,520),tio=(230,210,368,502),claudio=(238,188,372,515),
 luis=(206,176,366,515),rodrigo=(238,266,378,512),josep=(244,204,390,514),marquina=(234,222,362,518),diego=(258,246,385,509),pato=(226,142,412,501),santiago=(254,183,409,492),palma=(250,170,412,505))
def ink(bgr,dark=False):
    h=cv2.cvtColor(bgr,cv2.COLOR_BGR2HSV); H,Sa,V=cv2.split(h)
    if dark: return (V<150).astype(np.uint8)
    blue=(H>84)&(H<118)
    return (np.where(blue,(Sa>150)&(V>120),Sa>58)).astype(np.uint8)
def erase(im,r,dark=False):
    x0,y0,x1,y1=r; b=im[...,:3]; m=np.zeros(b.shape[:2],np.uint8)
    k=ink(b[y0:y1,x0:x1],dark); k=cv2.morphologyEx(k,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
    m[y0:y1,x0:x1]=k; m=cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(12,12)))
    im[...,:3]=cv2.inpaint(b.copy(),m,5,cv2.INPAINT_TELEA)
# --- digits, straight from the marker
GL={'0':('rodrigo',555,283,585,320),'1':('guti',512,326,541,378),'2':('diego',75,274,110,325),'3':('guti',519,280,551,315),'4':('luis',102,272,149,338),
 '5':('camela',570,387,602,437),'6':('camela',534,391,564,433),'7':('rodrigo',529,283,554,321),'8':('josep',525,339,553,382),'9':('lucciano',574,380,602,428),
 '+':('tio',26,288,66,336),'x':('diego',31,276,72,322)}
GL['v']=('lucciano',22,326,140,384); GL['t']=('palma',20,338,146,380); GL['e']=('palma',18,390,156,436)
dg={}
for ch,(n,x0,y0,x1,y1) in GL.items():
    b=C[n][y0:y1,x0:x1,:3].astype(np.float32); d=(ch=='4')
    k=ink(b.astype(np.uint8),d)
    if not d: k&=(cv2.cvtColor(b.astype(np.uint8),cv2.COLOR_BGR2HSV)[...,1]>100).astype(np.uint8)
    if ch=='v':                                    # rotulador más claro: solo los rojos
        q=cv2.cvtColor(b.astype(np.uint8),cv2.COLOR_BGR2HSV); k=(((q[...,0]<10)|(q[...,0]>160))&(q[...,1]>42)).astype(np.uint8)
    nn,l,st,_=cv2.connectedComponentsWithStats(k); keep=np.zeros_like(k)
    top=st[1:,4].max()
    for i in range(1,nn):
        if st[i,4]>(8 if ch in 'vte' else top*.2): keep|=(l==i).astype(np.uint8)
    big=cv2.resize(keep.astype(np.float32),None,fx=3,fy=3,interpolation=cv2.INTER_CUBIC)
    big=np.clip((cv2.GaussianBlur(big,(0,0),2.2)-.5)*5+.5,0,1)
    ys,xs=np.where(big>.3); big=big[ys.min():ys.max()+1,xs.min():xs.max()+1]
    H=60 if ch in'+x' else 96; w=max(1,round(big.shape[1]*H/big.shape[0])); big=cv2.resize(big,(w,H),interpolation=cv2.INTER_AREA)
    dg[ch]=big
mn=np.zeros((22,50),np.float32); cv2.line(mn,(8,13),(42,9),1.,11,cv2.LINE_AA); dg['-']=mn
sizes={}
nm={'v':'vida','t':'turnos','e':'extra','+':'mas','-':'menos','x':'por'}
for ch,g in dg.items():
    a=(np.clip(g,0,1)*255).astype(np.uint8); rgba=np.dstack([np.zeros_like(a)]*3+[a]); wr('d_'+nm.get(ch,ch),rgba,90); sizes[ch]=[a.shape[1],a.shape[0]]
def sticker(n,x0,y0,x1,y1,name):               # coloured "¿?" straight off the card
    b=C[n][y0:y1,x0:x1,:3]; k=ink(b); k=cv2.dilate(cv2.morphologyEx(k,cv2.MORPH_OPEN,np.ones((2,2),np.uint8)),np.ones((3,3),np.uint8))
    a=(cv2.GaussianBlur(k.astype(np.float32),(0,0),.8)*255).clip(0,255).astype(np.uint8); wr(name,np.dstack([b,a]),90); sizes[name]=[x1-x0,y1-y0]
sticker('luis',552,284,626,352,'q_luis'); sticker('diego',513,392,572,446,'q_diego')
# --- figures
figs={}
for n in NS:
    x0,y0,x1,y1=FIG[n]; b=C[n][y0:y1,x0:x1,:3]; h=cv2.cvtColor(b,cv2.COLOR_BGR2HSV); H,Sa,V=cv2.split(h)
    grid=(H>84)&(H<125)&(V>95)&(Sa>35)
    k=((V<205)|(Sa>90))&~grid; k=k.astype(np.uint8)
    k=cv2.morphologyEx(k,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))
    k=cv2.morphologyEx(k,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)))
    p=cv2.copyMakeBorder(k,2,2,2,2,cv2.BORDER_CONSTANT); f=p.copy(); cv2.floodFill(f,None,(0,0),2); k=((f!=2).astype(np.uint8))[2:-2,2:-2]
    nn,l,st,_=cv2.connectedComponentsWithStats(k); keep=np.zeros_like(k); top=st[1:,4].max()
    for i in range(1,nn):
        if st[i,4]>max(120,top*.012): keep|=(l==i).astype(np.uint8)
    keep=cv2.dilate(keep,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(13,13)))
    keep=cv2.morphologyEx(keep,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(15,15)))
    a=(np.clip((cv2.GaussianBlur(keep.astype(np.float32),(0,0),2)-.5)*3+.5,0,1)*255).astype(np.uint8)
    ys,xs=np.where(a>8); X0,X1,Y0,Y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
    wr('f_'+n,np.dstack([b,a])[Y0:Y1,X0:X1],86); figs[n]=[int(x0+X0),int(y0+Y0),int(X1-X0),int(Y1-Y0)]
# --- blank graph paper from the empty half of Luis's card
L=C['luis'][...,:3]; src=L[612:738,30:596].copy()
g=255-cv2.cvtColor(src,cv2.COLOR_BGR2GRAY).astype(np.float32); r=g.mean(1)-g.mean()
per=max(range(50,76),key=lambda p:float((r[:-p]*r[p:]).mean()))
row=src[10:10+per]; blank=np.vstack([row]*14)[:760]; blank=cv2.resize(blank,(640,760),interpolation=cv2.INTER_CUBIC) if blank.shape[1]!=640 else blank
def back(n,m):
    c=C[n][:,::-1].copy(); mask=np.zeros((760,640),np.float32); mask[m[1]:760-m[3],m[0]:640-m[2]]=1
    mask=cv2.GaussianBlur(mask,(0,0),3)[...,None]; c[...,:3]=(c[...,:3]*(1-mask)+blank*mask).astype(np.uint8); return c
wr('b_verde',back('rodrigo',(34,36,34,36))); wr('b_negro',back('marquina',(64,62,64,40)))
# --- fronts without the numbers the game prints itself
for n in NS:
    c=C[n].copy()
    erase(c,(STAT[n][0],262,STAT[n][1],455))
    if n=='luis':                                  # scribble + 4 -> clean paper
        m=np.zeros((760,640),np.float32); m[274:338,26:160]=1; m=cv2.GaussianBlur(m,(0,0),2)[...,None]; c[...,:3]=(c[...,:3]*(1-m)+blank*m).astype(np.uint8)
    elif n in REF: erase(c,REF[n],n in('luis','marquina'))
    if n=='tio': erase(c,(20,276,150,436))
    W=dict(camela=(18,328,152,428),sebas=(27,334,168,436),rodrigo=(32,334,122,402),pato=(16,332,152,428),santiago=(54,322,186,426)).get(n)
    if W: erase(c,W)                               # "defensa" pasa a ser "vida"
    C[n]=c; wr('c_'+n,c)
json.dump(dict(figs=figs,sizes=sizes,per=per),open(f"{OUT}/meta.json","w"))
print(per,sizes)
# proof sheets
bgc=np.array([150,175,190])
def comp(t,im,y,x,tint=None):
    a=im[...,3:]/255.; h,w=a.shape[:2]; t[y:y+h,x:x+w]=t[y:y+h,x:x+w]*(1-a)+(im[...,:3] if tint is None else np.array(tint))*a
def ld(n): return cv2.imdecode(np.fromfile(f"{OUT}/{n}.webp",np.uint8),-1)
t=np.full((2*770,8*640,3),bgc,np.uint8)
for k,n in enumerate(NS+[None,None]):
    comp(t,ld('c_'+n) if n else ld('b_verde' if k==14 else 'b_negro'),(k//8)*770,(k%8)*640)
cv2.imwrite(f"{OUT}/_p1.png",cv2.resize(t[:,:2560],None,fx=.75,fy=.75,interpolation=3)); cv2.imwrite(f"{OUT}/_p2.png",cv2.resize(t[:,2560:],None,fx=.75,fy=.75,interpolation=3))
t=np.full((2*370+130,12*200,3),bgc,np.uint8)
for k,n in enumerate(NS): comp(t,ld('f_'+n),(k//7)*370+4,(k%7)*200+4)
x=5
for ch in '0123456789+-xvte': g=ld('d_'+nm.get(ch,ch)); comp(t,g,750,x,(180,120,0)); x+=g.shape[1]+10
for q in('q_luis','q_diego'): g=ld(q); comp(t,g,750,x); x+=g.shape[1]+10
cv2.imwrite(f"{OUT}/_p3.png",t)
