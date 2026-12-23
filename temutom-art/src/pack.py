"""PNG -> WebP, plus native icon and splash files at their existing sizes."""
import json,sys,glob,os
from multiprocessing.pool import ThreadPool
from PIL import Image,ImageDraw
J=json.load(open(sys.argv[1]));tot=0
def web(j):
    a,b,q=j;Image.open(a).save(b,quality=q,method=4);return os.path.getsize(b)
pool=ThreadPool(min(4,os.cpu_count() or 1));tot=sum(pool.map(web,J['jobs']))
print(len(J['jobs']),'images',tot//1024,'KB')
if J['only']: sys.exit()
app=J['app'];icon=Image.open(f"{J['mk']}/{J['nm']}-icon.png").convert('RGB');fg=Image.open(J['tmp']+'/fg.png').convert('RGBA');sp=Image.open(J['tmp']+'/splash.png').convert('RGB')
def cover(im,w,h):
    s=max(w/im.width,h/im.height);r=im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS);x=(r.width-w)//2;y=(r.height-h)//2;return r.crop((x,y,x+w,y+h))
for p in glob.glob(app+'/android/app/src/main/res/mipmap-*/ic_launcher*.png'):
    n=Image.open(p).size
    if 'foreground' in p: fg.resize(n,Image.LANCZOS).save(p);continue
    im=icon.resize(n,Image.LANCZOS).convert('RGBA');m=Image.new('L',(n[0]*4,n[1]*4),0);d=ImageDraw.Draw(m)
    if 'round' in p:d.ellipse((0,0,n[0]*4-1,n[1]*4-1),fill=255)
    else:d.rounded_rectangle((0,0,n[0]*4-1,n[1]*4-1),n[0]*.8,fill=255)
    im.putalpha(m.resize(n,Image.LANCZOS));im.save(p)
pool.map(lambda p:cover(sp,*Image.open(p).size).save(p,compress_level=4),glob.glob(app+'/android/app/src/main/res/drawable*/splash.png'))
for p in glob.glob(app+'/ios/App/App/Assets.xcassets/Splash.imageset/*.png'): sp.save(p,compress_level=4)
for p in glob.glob(app+'/ios/App/App/Assets.xcassets/AppIcon.appiconset/*.png'): icon.resize(Image.open(p).size,Image.LANCZOS).save(p)
