"""Package the verified final edition with the Android SDK. No server or Gradle is required."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED, ZIP_STORED
import argparse, hashlib, os, re, subprocess

HERE = Path(__file__).resolve().parent
OUT = HERE / 'build'
DIGEST = '50b8d52d269e96e55711dd4e73f90fca3d50bf792ca5a52d828ecf88022fd131'
NAME = 'bolsheviks-history-android-aa1484b.apk'


def adapt(name, raw):
    # Use the existing local reader path instead of service worker bundles.
    loader = name == 'data/open-reader.js' or name.startswith('data/boot/loader-')
    if not (name.endswith('.html') or name in ('music.js','reader.js','app.js','experience.js') or loader):
        return raw
    text = raw.decode('utf-8')
    if name.endswith('.html'):
        bridge = '<link rel="stylesheet" href="/app/mobile.css"><script src="/app/mobile.js"></script>'
        text = re.sub(r'<meta charset="utf-8"\s*/?>', lambda m:m[0]+bridge, text, count=1, flags=re.I)
        if bridge not in text: raise ValueError('No head: '+name)
        text = text.replace("'serviceWorker' in navigator", "false").replace('"serviceWorker" in navigator', "false")
    if name in ('reader.js','music.js') or loader:
        text = text.replace("location.protocol!=='file:'","false").replace("location.protocol==='file:'","true")
    if name=='app.js':
        text = text.replace('$'+'{offlineEdition()}', '')
    if name=='music.js':
        text = text.replace('if(isOn()&&(deviceControls||deferAudio))', 'if(isOn()&&(deviceControls||!resumed))')
    if name=='experience.js':
        text = text.replace("go('home','本卷','book')+", """(page==='home'?'<a href="/shelf.html">'+icon('book',21)+'书架</a>':go('home','本卷','book'))+""")
    if name=='data/refresh.html':
        text = text.replace('volume-[2-7]', 'volume-[2-8]')
    return text.encode('utf-8')


def paragraphs(raw):
    return re.findall(rb'<p(?: |>).*?</p>',re.search(rb'<article id="start">.*?</article>',raw,re.S)[0],re.S)


def pack(source, unsigned):
    # Keep media seekable via AssetFileDescriptor.
    media=('.mp3','.mid','.jpg','.png','.jpeg','.webp','.woff2')
    with ZipFile(unsigned,'a') as apk,ZipFile(source) as book:
        apk.write(OUT/'dex/classes.dex','classes.dex',ZIP_STORED)
        for info in book.infolist():
            name=info.filename
            if info.is_dir() or name=='.nojekyll': continue
            if name.startswith('/') or '..' in name.split('/'): raise ValueError(name)
            raw=adapt(name,book.read(name))
            apk.writestr('assets/book/'+name,raw,ZIP_STORED if name.endswith(media) else ZIP_DEFLATED)
        for p in sorted((HERE/'web').iterdir()):
            if p.is_file():
                name=p.name if p.name=='shelf.html' else 'app/'+p.name
                apk.write(p,'assets/book/'+name,ZIP_DEFLATED)


def main():
    a=argparse.ArgumentParser()
    a.add_argument('book',type=Path)
    a.add_argument('--sdk',type=Path,default=os.environ.get('ANDROID_HOME'))
    a.add_argument('--keystore',type=Path,help='PKCS12 key with password supplied through BOOK_KEY_PASSWORD')
    opts=a.parse_args()
    if not opts.sdk:a.error('Set ANDROID_HOME or --sdk')
    with opts.book.open('rb') as fp:
        if hashlib.file_digest(fp,'sha256').hexdigest()!=DIGEST: raise ValueError('Expected release offline-aa1484b')
    sdk=opts.sdk.resolve()
    tools=sdk/'build-tools/36.0.0'
    api=sdk/'platforms/android-36/android.jar'
    exe='.exe' if os.name=='nt' else ''
    def run(*args):
        subprocess.run(list(map(str,args)),check=True,cwd=HERE)
    for folder in ['classes','dex']:
        (OUT/folder).mkdir(parents=True,exist_ok=True)
        for stale in (OUT/folder).rglob('*'):
            if stale.suffix in ('.class','.dex'):stale.unlink()
    aapt=tools/('aapt2'+exe)
    run(aapt,'compile','--dir','res','-o',OUT/'res.zip')
    unsigned=OUT/'raw.apk'
    run(aapt,'link','-I',api,'--manifest',HERE/'AndroidManifest.xml','-o',unsigned,OUT/'res.zip')
    run('javac','-Xlint:-options','--release','8','-encoding','UTF-8','-classpath',api,
        '-d',OUT/'classes',*sorted((HERE/'src').glob('*.java')))
    run('java','-cp',tools/'lib/d8.jar','com.android.tools.r8.D8','--release','--min-api','26',
        '--lib',api,'--output',OUT/'dex',*sorted((OUT/'classes').rglob('*.class')))
    pack(opts.book.resolve(),unsigned)
    aligned=OUT/'unsigned.apk'
    run(tools/('zipalign'+exe),'-f','4',unsigned,aligned)
    if not opts.keystore:
        print('Unsigned',aligned)
        return
    if not os.environ.get('BOOK_KEY_PASSWORD'):raise ValueError('Missing BOOK_KEY_PASSWORD')
    apk=OUT/NAME
    signer=['java','-jar',tools/'lib/apksigner.jar']
    run(*signer,'sign','--ks',opts.keystore.resolve(),'--ks-type','PKCS12','--ks-pass','env:BOOK_KEY_PASSWORD',
        '--v1-signing-enabled','true','--v1-signer-name','BOOK',
        '--v2-signing-enabled','true','--v3-signing-enabled','true',
        '--v4-signing-enabled','false','--out',apk,aligned)
    # Include the legacy JAR check alongside modern signatures. This does not change minSdk in the manifest.
    run(*signer,'verify','--verbose','--min-sdk-version','23','--print-certs',apk)
    run(tools/('zipalign'+exe),'-c','4',apk)
    with apk.open('rb') as fp:
        print(apk,apk.stat().st_size,hashlib.file_digest(fp,'sha256').hexdigest())


if __name__=='__main__': main()
