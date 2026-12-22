# Leaf-cluster cards for the trees: real scanned leaves (their black background becomes alpha) laid out along twigs.
# python leaf.py <out dir>   (needs the Poly Haven island_tree_01 leaf textures in E:/kb_tts/ph/tree/)
import numpy as np, random, sys
from PIL import Image, ImageFilter, ImageDraw
S='E:/kb_tts/ph/tree/'; O=sys.argv[1]
d=np.asarray(Image.open(S+'island_tree_01_leaves_diff_2k.jpg').convert('RGB')).astype(np.float32)
nm=np.asarray(Image.open(S+'island_tree_01_leaves_nor_gl_2k.jpg').convert('RGB'))
a=np.clip((d.max(2)-18)/22,0,1)
# cut the separate leaves out by column/row blocks
lab=[]; L=Image.fromarray((a*255).astype('u1'))
from scipy import ndimage
m,n=ndimage.label(a>.5); objs=ndimage.find_objects(m)
leaves=[]
for i,s in enumerate(objs):
    h=s[0].stop-s[0].start; w=s[1].stop-s[1].start
    if h<300: continue
    rgb=d[s].copy(); al=(m[s]==i+1).astype(np.float32)*a[s]; nn=nm[s].copy()
    leaves.append((rgb,al,nn))
print(len(leaves),'leaves')
N=1024; rnd=random.Random(7)
C=Image.new('RGBA',(N*2,N),(0,0,0,0)); Nn=Image.new('RGBA',(N*2,N),(128,128,255,0))
def card(ox,dense):
    tw=ImageDraw.Draw(C)
    # a twig from the bottom middle, with leaves on both sides
    for k in range(dense):
        t=rnd.random(); bx=ox+N/2+(rnd.random()-.5)*N*.55; by=N*(.95-.85*rnd.random())
        rgb,al,nn=leaves[rnd.randrange(len(leaves))]; sc=rnd.uniform(.17,.3); ang=rnd.uniform(-80,80)
        shade=rnd.uniform(.55,1.05); tint=np.array([rnd.uniform(.85,1.05),rnd.uniform(.95,1.1),rnd.uniform(.8,1.)])
        im=np.dstack([np.clip(rgb*shade*tint,0,255),al*255]).astype('u1'); I=Image.fromarray(im,'RGBA'); I=I.resize((max(2,int(I.width*sc)),max(2,int(I.height*sc))),Image.LANCZOS).rotate(ang,expand=True,resample=Image.BICUBIC)
        J=Image.fromarray(np.dstack([nn,(al*255).astype('u1')]),'RGBA').resize(I.size if False else (max(2,int(nn.shape[1]*sc)),max(2,int(nn.shape[0]*sc))),Image.LANCZOS).rotate(ang,expand=True,resample=Image.BICUBIC)
        p=(int(bx-I.width/2),int(by-I.height/2)); C.alpha_composite(I,p); Nn.alpha_composite(J,p)
card(0,46); card(N,70)
C.save(O+'/t_leaf_c.webp',quality=82,method=5,exact=True)
n2=Image.new('RGB',C.size,(128,128,255)); n2.paste(Nn.convert('RGB'),(0,0),Nn.split()[3]); n2.resize((N,N//2)).save(O+'/t_leaf_n.jpg',quality=82)
C.resize((512,256)).save('E:/kb_tts/ph/tree/leafprev.png')
