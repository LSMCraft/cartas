# Photos -> straightened, evenly lit card PNGs with their real crooked edges as alpha.
import cv2, numpy as np, sys, os, concurrent.futures as cf
SRC=sys.argv[2]; P="WhatsApp Image 2026-12-22 at 12.58.%s.jpeg"
OUT=sys.argv[1]; os.makedirs(OUT,exist_ok=True)
F=dict(guti="25 PM (3)",lucciano="26 PM (1)",camela="26 PM (2)",sebas="26 PM",tio="27 PM (1)",claudio="27 PM (2)",luis="27 PM",
 rodrigo="29 PM",josep="29 PM (1)",marquina="29 PM (2)",diego="29 PM (3)",pato="29 PM (4)",santiago="29 PM (5)",palma="29 PM (6)")
W,H,M=640,760,14
def run(it):
    n,f=it
    im=cv2.imdecode(np.fromfile(os.path.join(SRC,P%f),np.uint8),1)
    im=cv2.rotate(im,cv2.ROTATE_90_COUNTERCLOCKWISE)
    h,w=im.shape[:2]
    hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV)
    m=((hsv[...,2]>95)|((hsv[...,1]>110)&(hsv[...,2]>70))).astype(np.uint8)*255
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(27,27)))
    k,lab,st,ce=cv2.connectedComponentsWithStats(m)
    # biggest blob that is fully inside the frame-ish: closest centroid to centre among large ones
    big=[i for i in range(1,k) if st[i,4]>200000]
    if not big: big=[1+int(np.argmax(st[1:,4]))]
    i=min(big,key=lambda i:np.hypot(ce[i][0]-w/2,ce[i][1]-h/2))
    cs,_=cv2.findContours((lab==i).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    c=max(cs,key=cv2.contourArea)
    solid=np.zeros((h,w),np.uint8); cv2.drawContours(solid,[c],-1,255,-1)
    solid=cv2.morphologyEx(solid,cv2.MORPH_OPEN,np.ones((25,25),np.uint8))
    if n=='marquina':                          # black border on a black desk: corners placed by hand
        solid[:]=0; k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(121,121))
        cv2.fillPoly(solid,[np.int32([[371,121],[1213,85],[1255,1085],[384,1127]])],255)
        solid=cv2.morphologyEx(solid,cv2.MORPH_OPEN,k)
    c=max(cv2.findContours(solid,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0],key=cv2.contourArea)[:,0]
    s=c.sum(1); d=c[:,0]-c[:,1]
    q=np.float32([c[s.argmin()],c[d.argmax()],c[s.argmax()],c[d.argmin()]])
    if n=='marquina': q=np.float32([[371,121],[1213,85],[1255,1085],[384,1127]])
    T=cv2.getPerspectiveTransform(q,np.float32([[M,M],[W-M,M],[W-M,H-M],[M,H-M]]))
    o=cv2.warpPerspective(im,T,(W,H),flags=cv2.INTER_CUBIC)
    a=cv2.warpPerspective(solid,T,(W,H),flags=cv2.INTER_LINEAR)
    if n!='marquina':                          # bits of table caught along the edge
        lo=((o.max(2)<92)&(a>128)).astype(np.uint8); out=(a<128).astype(np.uint8)
        band=np.ones((H,W),np.uint8); band[40:-40,40:-40]=0
        cand=cv2.morphologyEx(((lo&band)|out),cv2.MORPH_OPEN,np.ones((5,5),np.uint8)); cand=cv2.copyMakeBorder(cand,1,1,1,1,cv2.BORDER_CONSTANT,value=1)
        _,l=cv2.connectedComponents(cand,connectivity=4); bad=(l==l[0,0])[1:-1,1:-1]; a[bad]=0
        a=cv2.morphologyEx(a,cv2.MORPH_OPEN,np.ones((9,9),np.uint8))
    a=cv2.GaussianBlur(cv2.erode(a,np.ones((3,3),np.uint8)),(0,0),1.2)
    # even out the light: paper brightness = local bright, unsaturated pixels
    f=o.astype(np.float32); lum=f.min(2); inside=(a>200)
    v=np.where(inside,lum,0).astype(np.uint8)
    bg=cv2.morphologyEx(v,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(45,45)))
    bg=np.maximum(bg,np.percentile(v[inside],60)*.75)
    bg=cv2.GaussianBlur(bg.astype(np.float32),(0,0),28)
    pap=inside&(lum>bg*.93); wb=np.median(f[pap]/lum[pap][:,None],0)
    f=f/bg[...,None]/wb
    f=np.clip(f,0,1.06)/1.0
    g=np.clip((f-.10)/.86,0,1)**1.25           # darker pencil, clean white
    hs=cv2.cvtColor((g*255).astype(np.uint8),cv2.COLOR_BGR2HSV).astype(np.float32)
    hs[...,1]=np.clip(hs[...,1]*1.02,0,255); g=cv2.cvtColor(hs.astype(np.uint8),cv2.COLOR_HSV2BGR).astype(np.float32)
    g*=np.array([.93,.975,.985])               # a touch of warm paper
    cv2.imencode('.png',np.dstack([g.astype(np.uint8),a]))[1].tofile(f"{OUT}/{n}.png")
    return n,q.astype(int).tolist()
if __name__=='__main__':
    with cf.ThreadPoolExecutor(4) as ex:
        for r in ex.map(run,F.items()): print(*r)
    ns=list(F); 
    for s in range(2):
        t=np.full((760*2+10,640*4,3),(150,175,190),np.uint8)
        for k,n in enumerate(ns[s*8:s*8+8]):
            c=cv2.imdecode(np.fromfile(f"{OUT}/{n}.png",np.uint8),-1); al=c[...,3:]/255.
            y,x=(k//4)*770,(k%4)*640; t[y:y+760,x:x+640]=t[y:y+760,x:x+640]*(1-al)+c[...,:3]*al
        cv2.imwrite(f"{OUT}/_s{s}.png",cv2.resize(t,None,fx=.75,fy=.75,interpolation=cv2.INTER_AREA))
