// node old/android/build.js : crea old/android/cartas.apk con las herramientas del SDK de Android, sin Gradle
// La firma no está en el repo: sin la misma clave, un APK nuevo no se puede instalar encima del anterior
const VERSION=[2,'1.1'],{execFileSync}=require('child_process'),fs=require('fs'),path=require('path'),os=require('os'),D=__dirname,H=os.homedir();
const SDK=process.env.ANDROID_HOME||path.join(process.env.LOCALAPPDATA||'','Android','Sdk'),nueva=d=>fs.readdirSync(path.join(SDK,d)).sort((a,b)=>a.localeCompare(b,'en',{numeric:true})).pop(),BT=path.join(SDK,'build-tools',nueva('build-tools')),JAR=path.join(SDK,'platforms',nueva('platforms'),'android.jar');
const CLAVE=process.env.CARTAS_CLAVE||path.join(H,'.android-claves','cartas'),T=fs.mkdtempSync(path.join(os.tmpdir(),'cartas-')),t=(...p)=>path.join(T,...p),va=(x,...a)=>execFileSync(x,a,{stdio:['ignore','inherit','inherit']}),java=(jar,...a)=>va('java','-cp',path.join(BT,'lib',jar),...a);
if(!fs.existsSync(CLAVE+'.jks')){fs.mkdirSync(path.dirname(CLAVE),{recursive:true});fs.writeFileSync(CLAVE+'.txt',require('crypto').randomBytes(18).toString('hex'));va('keytool','-genkeypair','-keystore',CLAVE+'.jks','-storepass:file',CLAVE+'.txt','-alias','cartas','-keyalg','RSA','-keysize','3072','-validity','18000','-dname','CN=Cartas');console.log('clave nueva en',CLAVE+'.jks')}
fs.mkdirSync(t('assets'));fs.mkdirSync(t('clases'));fs.mkdirSync(t('dex'));fs.copyFileSync(path.join(D,'..','index.html'),t('assets','index.html'));
va(path.join(BT,'aapt2'),'compile','--dir',path.join(D,'res'),'-o',t('res.zip'));
va(path.join(BT,'aapt2'),'link','-o',t('a.apk'),'-I',JAR,'--manifest',path.join(D,'AndroidManifest.xml'),'-A',t('assets'),'--java',t('gen'),'--min-sdk-version','26','--target-sdk-version','34','--version-code',String(VERSION[0]),'--version-name',VERSION[1],t('res.zip'));
const P='io/github/lsmcraft/cartas';va('javac','-nowarn','-Xlint:-options','-encoding','UTF-8','-source','11','-target','11','-classpath',JAR,'-d',t('clases'),...fs.readdirSync(path.join(D,'java',P)).map(f=>path.join(D,'java',P,f)),t('gen',P,'R.java'));
java('d8.jar','com.android.tools.r8.D8','--release','--min-api','26','--lib',JAR,'--output',t('dex'),...fs.readdirSync(t('clases',P)).map(f=>t('clases',P,f)));
va('jar','uf',t('a.apk'),'-C',t('dex'),'classes.dex');
va(path.join(BT,'zipalign'),'-f','4',t('a.apk'),t('b.apk'));
const S=path.join(D,'cartas.apk');java('apksigner.jar','com.android.apksigner.ApkSignerTool','sign','--ks',CLAVE+'.jks','--ks-pass','file:'+CLAVE+'.txt','--out',S,t('b.apk'));java('apksigner.jar','com.android.apksigner.ApkSignerTool','verify','--print-certs',S);
fs.rmSync(T,{recursive:true});fs.rmSync(S+'.idsig',{force:true});console.log(S,(fs.statSync(S).size/1e6).toFixed(2)+' MB');
