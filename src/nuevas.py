# Fotos del segundo grupo de cartas (Jack, Montes, Franco, Jorge) -> c_, f_ y meta. No están recortadas: el borde es el marco verde.
# python src/nuevas.py <carpeta con jack.png...> src/arte [carpeta de muestras]
import cv2, numpy as np, sys, os, json
IN,OUT=sys.argv[1:3]; VER=sys.argv[3] if len(sys.argv)>3 else None
W,H,M=640,760,10; RARA=('muni','spc','rib','pol') # marco celeste
# esquinas exteriores del marco en la foto: arriba izq, arriba der, abajo der, abajo izq
Q=dict(jack=[(46,136),(676,102),(662,906),(40,940)],montes=[(44,64),(632,58),(722,838),(30,882)],
 franco=[(38,158),(676,154),(676,898),(18,908)],jorge=[(56,96),(684,92),(640,880),(4,862)],
 muni=[(48,90),(694,90),(668,894),(74,936)],spc=[(68,34),(710,56),(694,866),(68,872)],
 rib=[(26,92),(630,96),(628,778),(56,822)],pol=[(46,178),(582,204),(578,790),(66,834)])
def abre(n):
    im=cv2.imdecode(np.fromfile(f"{IN}/{n}.png",np.uint8),1)
    im=cv2.copyMakeBorder(im,40,40,40,40,cv2.BORDER_REPLICATE)
    T=cv2.getPerspectiveTransform(np.float32(Q[n])+40,np.float32([[M,M],[W-M,M],[W-M,H-M],[M,H-M]]))
    o=cv2.warpPerspective(im,T,(W,H),flags=cv2.INTER_CUBIC)
    f=o.astype(np.float32); lum=f.min(2); hs=cv2.cvtColor(o,cv2.COLOR_BGR2HSV)
    verde=((hs[...,0]>36)&(hs[...,0]<80)&(hs[...,1]>70)).astype(np.uint8)
    if n in RARA: verde=cv2.morphologyEx(((hs[...,0]>88)&(hs[...,0]<108)&(hs[...,1]>130)).astype(np.uint8),cv2.MORPH_OPEN,np.ones((7,7),np.uint8)) # marco celeste de las especiales
    # luz pareja: el papel es lo más claro de cada zona
    v=lum.copy(); v[verde>0]=0; bg=cv2.morphologyEx(v.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((41,41),np.uint8)); bg=np.maximum(bg,np.percentile(v[v>0],55)*.8)
    bg=cv2.GaussianBlur(bg.astype(np.float32),(0,0),26); pap=(lum>bg*.93)&(verde==0); wb=np.median(f[pap]/lum[pap][:,None],0)
    f=np.clip(f/bg[...,None]/wb,0,1.04); g=np.clip((f-.10)/.80,0,1)**1.3
    h=cv2.cvtColor((g*255).astype(np.uint8),cv2.COLOR_BGR2HSV).astype(np.float32); h[...,1]=np.clip(h[...,1]*(1.02 if n in RARA else 1.25),0,255)
    g=cv2.cvtColor(h.astype(np.uint8),cv2.COLOR_HSV2BGR).astype(np.float32)*np.array([.93,.975,.985])
    # tinta del reverso que se transparenta: morado claro -> papel
    h=cv2.cvtColor(g.astype(np.uint8),cv2.COLOR_BGR2HSV); lejos=cv2.dilate((g.min(2)<125).astype(np.uint8),np.ones((9,9),np.uint8))==0
    t=(((h[...,0]>112)&(h[...,0]<165))|(h[...,1]<45))&(h[...,1]<95)&(h[...,2]>150)&(verde==0)&lejos&(n=='franco')
    t=cv2.GaussianBlur(cv2.dilate(t.astype(np.uint8),np.ones((3,3),np.uint8)).astype(np.float32)*lejos,(0,0),1)[...,None]; g=g*(1-t)+np.array([232,246,249])*t
    # borde: casi recto, con el temblor de unas tijeras
    r=np.random.default_rng(len(n)*7+ord(n[1])); on=lambda L:np.interp(np.arange(L),np.linspace(0,L,14),r.uniform(3,9,14))
    yy,xx=np.mgrid[:H,:W]; d=np.minimum.reduce([xx-on(H)[:,None],W-1-xx-on(H)[:,None],yy-on(W)[None],H-1-yy-on(W)[None]]); a=np.clip(d/1.6,0,1)*255
    return np.dstack([g.astype(np.uint8),a.astype(np.uint8)])
# números que el juego escribe él mismo
NUM=dict(jack=[(532,284,598,336),(530,366,592,416),(514,430,602,476),(38,284,134,330)],montes=[(492,276,562,336),(490,360,560,410),(490,414,564,472),(46,296,118,346)],
 franco=[(530,274,594,328),(530,338,592,392),(520,390,592,440),(38,296,134,346)],jorge=[(526,234,596,284),(524,308,594,358),(530,392,600,444),(44,294,152,344)],
 muni=[(533,200,602,252),(526,254,604,316),(522,322,602,382)],spc=[(533,198,598,250),(506,262,596,320),(520,336,582,390),(410,684,592,736),(540,664,592,690)],
 rib=[(520,208,612,262),(524,300,584,362),(518,374,604,432)],pol=[(522,232,580,282),(504,312,584,368),(502,382,580,444)])
TAPA=dict(muni=[(524,254,608,322),(522,318,608,392)],spc=[(518,254,604,326)],pol=[(504,306,596,374)])
FIG=dict(jack=(243,203,382,500),montes=(212,278,362,532),franco=(234,156,400,492),jorge=(256,203,398,496),muni=(236,218,430,510),spc=(210,206,368,510),rib=(238,292,376,494),pol=(200,156,336,444))
def borra(c,r):
    x0,y0,x1,y1=r; b=c[...,:3]; s=b[y0:y1,x0:x1]; h=cv2.cvtColor(s,cv2.COLOR_BGR2HSV); rej=(h[...,0]>92)&(h[...,0]<112)&(h[...,2]>105)
    k=((s.min(2)<175)&~rej).astype(np.uint8); k=cv2.morphologyEx(k,cv2.MORPH_OPEN,np.ones((2,2),np.uint8)); m=np.zeros(b.shape[:2],np.uint8); m[y0:y1,x0:x1]=k
    m=cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9))); c[...,:3]=cv2.inpaint(b.copy(),m,5,cv2.INPAINT_TELEA)
def tapa(c,r): # borrones de marcador celeste bajo el número: se cubren con color papel
    x0,y0,x1,y1=r; b=c[y0:y1,x0:x1,:3].astype(np.float32); s=cv2.cvtColor(b.astype(np.uint8),cv2.COLOR_BGR2HSV)[...,1]
    k=cv2.morphologyEx((s>45).astype(np.uint8),cv2.MORPH_OPEN,np.ones((7,7),np.uint8)); k=cv2.GaussianBlur(cv2.dilate(k,np.ones((11,11),np.uint8)).astype(np.float32),(0,0),1.5)[...,None]
    p=np.median(b[s<25],0)+np.random.default_rng(1).normal(0,2,b.shape[:2])[...,None]; c[y0:y1,x0:x1,:3]=np.clip(b*(1-k)+p*k,0,255)
def figura(c,r,n=''):
    x0,y0,x1,y1=r; b=c[y0:y1,x0:x1,:3]; H,Sa,V=cv2.split(cv2.cvtColor(b,cv2.COLOR_BGR2HSV)); el=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n))
    k=(((V<205)|(Sa>90))&~((H>84)&(H<118)&(V>95)&(Sa>35))).astype(np.uint8); k=cv2.morphologyEx(cv2.morphologyEx(k,cv2.MORPH_CLOSE,el(13)),cv2.MORPH_OPEN,el(7))
    p=cv2.copyMakeBorder(k,2,2,2,2,cv2.BORDER_CONSTANT); cv2.floodFill(p,None,(0,0),2); k=(p!=2).astype(np.uint8)[2:-2,2:-2]
    nn,l,st,_=cv2.connectedComponentsWithStats(k); z=np.isin(l,[i for i in range(1,nn) if st[i,4]>max(150,st[1:,4].max()*.02)]).astype(np.uint8)
    z=cv2.morphologyEx(cv2.dilate(z,el(11)),cv2.MORPH_CLOSE,el(15))
    if n=='pol': z=cv2.fillConvexPoly(z,cv2.convexHull(cv2.findNonZero(z)),1) # la escena entera: mesa, sillas y Palma
    nn,l,st,_=cv2.connectedComponentsWithStats(1-z)
    for i in range(1,nn):
        if st[i,4]<700: z[l==i]=1 # huecos sueltos
    a=(np.clip((cv2.GaussianBlur(z.astype(np.float32),(0,0),2)-.5)*3+.5,0,1)*255).astype(np.uint8)
    ys,xs=np.where(a>8); X0,X1,Y0,Y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1; return np.dstack([b,a])[Y0:Y1,X0:X1],[int(x0+X0),int(y0+Y0),int(X1-X0),int(Y1-Y0)]
def wr(n,im,q): cv2.imencode('.webp',im,[cv2.IMWRITE_WEBP_QUALITY,q])[1].tofile(f"{OUT}/{n}.webp")
def dorsos(): # el reverso verde, en el color de cada rareza
    for n,tono in dict(azul=97,morado=135,dorado=22).items():
        v=cv2.imdecode(np.fromfile(f"{OUT}/b_verde.webp",np.uint8),-1); h=cv2.cvtColor(v[...,:3],cv2.COLOR_BGR2HSV); k=(h[...,0]>30)&(h[...,0]<88)&(h[...,1]>40)
        h[...,0][k]=tono; v[...,:3]=cv2.cvtColor(h,cv2.COLOR_HSV2BGR); wr('b_'+n,v,82)
if __name__=='__main__':
    mp=f"{OUT}/meta.json"; meta=json.load(open(mp)); t=np.full((770,650*len(Q),3),(150,175,190),np.uint8); u=np.full((350,200*len(Q),3),(150,175,190),np.uint8)
    def pon(t,c,y,x): al=c[...,3:]/255.; h,w=c.shape[:2]; t[y:y+h,x:x+w]=t[y:y+h,x:x+w]*(1-al)+c[...,:3]*al
    L=sys.argv[4].split(',') if len(sys.argv)>4 else list(Q)
    for i,n in enumerate(L):
        c=abre(n); f,meta['figs'][n]=figura(c,FIG[n],n); wr('f_'+n,f,86)
        for r in NUM[n]: borra(c,r)
        for r in TAPA.get(n,[]): tapa(c,r)
        wr('c_'+n,c,82); pon(t,c,5,5+i*650); pon(u,f,5,5+i*200)
    dorsos()
    json.dump(meta,open(mp,'w'))
    if VER: os.makedirs(VER,exist_ok=True); cv2.imwrite(VER+'/n1.png',cv2.resize(t,None,fx=.72,fy=.72,interpolation=cv2.INTER_AREA)); cv2.imwrite(VER+'/n2.png',u)
