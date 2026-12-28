# python old/src/sonidos.py carpeta : recorta y nivela las grabaciones en old/src/sonidos/. Pide ffmpeg y numpy.
# Todas son CC0 (dominio público), de OpenGameArt: Kenney (Casino Audio, RPG sounds, Music jingles) y rubberduck (100 CC0 SFX, 1 y 2).
import glob,os,subprocess,sys,numpy as np
R=32000;OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'sonidos')
L={ # nombre: archivo, desde, hasta (s), filtro
'reparte1':('card-slide-4',.05,.2),'reparte2':('card-slide-5',.07,.2),'reparte3':('card-slide-6',.11,.24),'reparte4':('card-slide-8',.2,.33),'reparte5':('card-place-1',.13,.24),
'pon1':('card-place-1',.125,.3),'pon2':('card-place-2',.15,.4),'pon3':('card-place-3',.36,.62),'pon4':('card-place-4',.24,.45),
'desliza1':('card-slide-7',.27,.45),'desliza2':('card-shove-4',.19,.46),'desliza3':('card-slide-8',.17,.4),
'voltea1':('bookFlip2',.025,.38),'voltea2':('bookFlip3',.02,.22),'voltea3':('cards-pack-open-1',.34,.55),
'salto1':('paper_04',.03,.25),'salto2':('paper_04',.34,.56),
'golpe1':('bookPlace1',.045,.2),'golpe2':('bookPlace2',.055,.25),'golpe3':('bookPlace3',.02,.2),'sordo1':('sfx100v2_hit_02',.015,.2),
'libro1':('bookClose',.06,.3),'nada1':('chop',.04,.25),'rompe1':('cards-pack-open-2',0,.48),'cruje1':('paper_01',0,.41),'temblor1':('slam_04',.01,.3),'achu1':('sfx100v2_air_03',.002,.25),
'raya1':('cards-pack-take-out-2',.02,.5,'highpass=f=1400,tremolo=f=8.5:d=.9'),'baraja1':('card-fan-1',.25,.64),
'tic1':('switch_01',.015,.12),'boton1':('card-slide-1',.145,.24),'boton2':('card-slide-3',.066,.16),'plop1':('plop_02',.095,.25),
'n57':('jingles_PIZZA04',.125,.6),'n63':('jingles_PIZZA00',.115,.55),'n70':('jingles_PIZZA16',.115,.55)}
os.makedirs(OUT,exist_ok=True)
for n,(f,a,b,*x) in L.items():
    src=glob.glob(os.path.join(sys.argv[1],'**',f+'.ogg'),recursive=True)[0]
    y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',src,'-af',','.join([f'atrim={a}:{b}','asetpts=PTS-STARTPTS']+x),'-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).copy()
    y-=y.mean();e=np.sqrt(np.convolve(y*y,np.ones(640)/640,'same').max());y*=min(.2/e,.9/abs(y).max())
    k=min(48,len(y));y[:k]*=np.linspace(0,1,k);k=min(len(y)//3,1600);y[-k:]*=np.linspace(1,0,k)**2
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(R),'-ac','1','-i','-','-map_metadata','-1','-b:a','56k','-id3v2_version','0',os.path.join(OUT,n+'.mp3')],input=y.astype(np.float32).tobytes(),check=True)
print(len(L),'sonidos',sum(os.path.getsize(os.path.join(OUT,n+'.mp3')) for n in L)//1024,'KB')
