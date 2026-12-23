"""PNG -> WebP, plus native icon and splash files at their existing sizes."""
import json,sys,glob,os
from multiprocessing.pool import ThreadPool
from PIL import Image,ImageDraw
J=json.load(open(sys.argv[1]));pool=ThreadPool(min(4,os.cpu_count() or 1))
def web(j):
    a,b,q=j;Image.open(a).save(b,quality=q,method=4);return os.path.getsize(b)
print(len(J['jobs']),'images',sum(pool.map(web,J['jobs']))//1024,'KB')
if J['only']: sys.exit()
A=J['app'];L=Image.LANCZOS;icon=Image.open(J['mk']+'/cubyrinth-icon.png').convert('RGB');fg=Image.open(J['tmp']+'/fg.png').convert('RGBA');bg=Image.new('RGB',(1024,1024),'#b0327f');sp=Image.open(J['tmp']+'/splash.png').convert('RGB')
def cover(p):
    w,h=Image.open(p).size;s=max(w,h)/sp.width;r=sp.resize((round(sp.width*s),)*2,L);x=(r.width-w)//2;y=(r.height-h)//2;r.crop((x,y,x+w,y+h)).save(p,compress_level=4)
def mip(p):
    n=Image.open(p).size
    if 'foreground' in p: fg.resize(n,L).save(p);return
    if 'background' in p: bg.resize(n).save(p);return
    im=icon.resize(n,L).convert('RGBA');m=Image.new('L',(n[0]*4,)*2,0);d=ImageDraw.Draw(m);e=n[0]*4-1
    d.ellipse((0,0,e,e),fill=255) if 'round' in p else d.rounded_rectangle((0,0,e,e),n[0]*.8,fill=255)
    im.putalpha(m.resize(n,L));im.save(p)
pool.map(mip,glob.glob(A+'/android/app/src/main/res/mipmap-*/*.png'))
pool.map(cover,glob.glob(A+'/android/app/src/main/res/drawable*/splash.png')+glob.glob(A+'/ios/App/App/Assets.xcassets/Splash.imageset/*.png')+glob.glob(A+'/assets/splash*.png'))
for p in glob.glob(A+'/ios/App/App/Assets.xcassets/AppIcon.appiconset/*.png')+[A+'/assets/icon-only.png']: icon.resize(Image.open(p).size,L).save(p)
fg.save(A+'/assets/icon-foreground.png');bg.save(A+'/assets/icon-background.png');icon.resize((512,512),L).save(A+'/public/icon.png')
