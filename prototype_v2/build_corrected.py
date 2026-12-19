from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path(__file__).parent
V=[]; F=[]; M=[]

def box(a,b,c,d,e,f,mat):
    i=len(V)+1
    V.extend([(a,b,c),(d,b,c),(d,e,c),(a,e,c),(a,b,f),(d,b,f),(d,e,f),(a,e,f)])
    F.extend([(i,i+1,i+2,i+3),(i+4,i+7,i+6,i+5),(i,i+4,i+5,i+1),(i+1,i+5,i+6,i+2),(i+2,i+6,i+7,i+3),(i+4,i,i+3,i+7)])
    M.extend([mat]*6)

def wall(x0,y0,x1,y1,z0,z1,t=.16,mat='wall'):
    dx=x1-x0; dy=y1-y0; L=(dx*dx+dy*dy)**0.5; nx=-dy/L*t/2; ny=dx/L*t/2
    box(min(x0+nx,x1+nx,x0-nx,x1-nx),min(y0+ny,y1+ny,y0-ny,y1-ny),z0,max(x0+nx,x1+nx,x0-nx,x1-nx),max(y0+ny,y1+ny,y0-ny,y1-ny),z1,mat)

def polywalls(p,z0,z1,t=.16):
    for a,b in zip(p,p[1:]+p[:1]): wall(*a,*b,z0,z1,t)

GF=[(0,0),(3.9,0),(3.9,.8),(7.3,.8),(7.3,0),(10.1,0),(10.1,1.3),(12.3,1.3),(12.3,3.5),(11.55,3.5),(11.55,7.4),(7.4,7.4),(7.4,10.25),(0,10.25)]
FF=[(0.1,7.0),(0.1,10.25),(4.0,10.25),(4.0,9.7),(5.8,9.7),(5.8,10.25),(9.8,10.25),(9.8,8.0),(11.7,8.0),(11.7,5.5),(10.2,5.5),(10.2,3.3),(12.3,3.3),(12.3,1.1),(10.0,1.1),(10.0,3.3),(7.3,3.3),(7.3,.9),(4.0,.9),(4.0,3.5),(0.1,3.5)]

box(-3,-3,-.18,15,14,0,'site'); box(0,0,0,12.3,10.25,.18,'slab_gf'); polywalls(GF,.18,3.0,.20)
for a,b in [((0,5.2),(4.8,5.2)),((4.8,5.2),(4.8,10.25)),((7.3,.8),(7.3,5.2)),((7.3,5.2),(11.55,5.2)),((3.9,7.3),(3.9,10.25)),((5.8,7.3),(5.8,10.25)),((1.0,5.2),(1.0,7.2)),((4.8,1.0),(4.8,4.8)),((10.0,1.3),(10.0,5.2))]: wall(*a,*b,.18,3.0,.16)
for x,y,w,h in [(1.2,0,1.2,2.1),(5.0,0,1.1,2.1),(8.2,0,1.0,2.1),(11.55,2.0,.05,1.2),(0,6.0,.05,1.2),(4.3,10.25,1.1,.05),(8.5,7.4,1.2,.05)]: box(x-.03,y-.03,.8,x+w+.03,y+.03,2.2,'glass')
for n in range(9): box(1.2+n*.30,4.8,.18,1.2+n*.30+1.8,5.05,.18+(n+1)*.16,'stair')
for n in range(9): box(1.2,5.1+n*.28,1.62,1.45,5.1+n*.28+.9,1.62+(n+1)*.16,'stair')
box(0,0,3.0,12.3,10.25,3.18,'slab_ff'); polywalls(FF,3.18,6.0,.20)
for a,b in [((0.1,6.0),(7.3,6.0)),((4.0,7.0),(4.0,10.25)),((5.8,7.0),(5.8,10.25)),((9.8,8.0),(9.8,10.25)),((7.3,3.3),(7.3,6.0)),((9.8,3.3),(9.8,5.5)),((7.3,3.3),(10.2,3.3)),((4.0,3.5),(4.0,6.0))]: wall(*a,*b,3.18,6.0,.16)
box(10.0,.65,3.18,12.8,3.3,3.35,'slab_ff')
for a,b in [((10.0,.65),(12.8,.65)),((12.8,.65),(12.8,3.3)),((10.0,3.3),(12.8,3.3))]: wall(*a,*b,3.35,4.25,.10,'metal')
for a,b in [((5.8,9.9),(9.8,9.9)),((9.8,8.0),(9.8,9.9)),((5.8,8.0),(5.8,9.9))]: wall(*a,*b,3.18,4.0,.14)
box(0.0,7.0,6.0,4.0,10.25,6.15,'roof'); box(5.8,8.0,6.0,9.8,10.25,6.15,'roof')

obj=OUT/'house_corrected_plan_model.obj'; mtl=OUT/'house_corrected_plan_model.mtl'
with obj.open('w') as f:
    f.write('mtllib house_corrected_plan_model.mtl\n')
    for v in V: f.write('v %.3f %.3f %.3f\n'%v)
    last=None
    for face,mat in zip(F,M):
        if mat!=last: f.write('usemtl %s\n'%mat); last=mat
        f.write('f '+' '.join(map(str,face))+'\n')
with mtl.open('w') as f:
    cols={'wall':(.78,.76,.70),'slab_gf':(.5,.53,.57),'slab_ff':(.58,.60,.63),'site':(.25,.42,.20),'glass':(.08,.35,.55),'stair':(.55,.36,.20),'metal':(.12,.14,.16),'roof':(.42,.16,.10)}
    for n,c in cols.items(): f.write(f'newmtl {n}\nKd {c[0]} {c[1]} {c[2]}\nKa .1 .1 .1\n\n')

im=Image.new('RGB',(1200,850),'#eef1f4'); d=ImageDraw.Draw(im)
cols={'wall':'#d9d2c7','slab_gf':'#909aa3','slab_ff':'#aeb5bb','site':'#79996f','glass':'#4e91aa','stair':'#9d6c47','metal':'#46515a','roof':'#a35440'}
def pr(v):
    x,y,z=v; return (520+(x-y)*34,650-(x+y)*16-z*46)
items=[]
for mat,idx in zip(M,F):
    pts=[pr(V[i-1]) for i in idx]; items.append((sum(p[1] for p in pts)/len(pts),mat,pts))
for _,mat,pts in sorted(items,reverse=True): d.polygon(pts,fill=cols.get(mat,'#ccc'),outline='#4f5a64')
d.text((30,25),'BAHEEJ RESIDENCE - CORRECTED ORIGINAL-PLAN MODEL',fill='#18232c')
d.text((30,50),'Lower floor: kitchen / dining / living | Upper floor: bedrooms / terrace / balcony',fill='#4b5560')
im.save(OUT/'house_corrected_plan_preview.png')
