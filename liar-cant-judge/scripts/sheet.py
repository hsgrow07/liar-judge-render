import sys
from PIL import Image, ImageDraw
T=sys.argv[2:]; n=len(T); cols=4; rows=(n+cols-1)//cols; w,h=270,480
S=Image.new('RGB',(cols*w,rows*h),'black'); d=ImageDraw.Draw(S)
for i,t in enumerate(T):
    S.paste(Image.open(f'stills/{t}.jpg').resize((w,h)),((i%cols)*w,(i//cols)*h))
    d.rectangle([(i%cols)*w,(i//cols)*h,(i%cols)*w+44,(i//cols)*h+14],fill='black'); d.text(((i%cols)*w+3,(i//cols)*h+2),t,fill='white')
S.save(sys.argv[1],quality=85)
