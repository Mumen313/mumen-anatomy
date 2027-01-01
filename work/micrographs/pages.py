"""Real screenshots -> pictures for the video: python3 pages.py <folder with the browser screenshots> <json name map>
Leeds pages: everything except menus, titles and buttons is blurred (pictures, body text and logo are (c) University of Leeds).
Slides: Berkshire Community College Bioscience Image Library, CC0, from Wikimedia Commons (cytology/photos.mjs)."""
import cv2,sys,json,os
D,M=sys.argv[1],json.load(open(sys.argv[2]));O='/home/claude/w/real';os.makedirs(O,exist_ok=True)
import glob
def rd(k): return cv2.imread(glob.glob(f'{D}/*{M[k]}*')[0])
TOP=[(0,73,485,160)]
SHARP={'mystery':TOP+[(0,162,485,256),(0,272,485,372),(20,630,330,648)],'menu':TOP+[(0,160,485,757)],
 'simple':TOP+[(0,162,485,300),(0,318,200,356)],'classify':TOP+[(0,162,485,256),(0,470,485,505),(0,510,485,648),(0,725,485,757)],
 'phago':TOP+[(0,162,485,345),(165,614,475,634)],'quiz':TOP+[(0,162,485,300),(0,690,130,730)]}
for k,R in SHARP.items():
    a=rd(k)[:,:485];b=cv2.GaussianBlur(a,(0,0),7)
    for x0,y0,x1,y1 in R: b[y0:y1,x0:x1]=a[y0:y1,x0:x1]
    b[0:72,250:485]=(33,33,33)
    cv2.imwrite(f'{O}/{k}.png',cv2.resize(b,(836,round(757*836/485)),interpolation=cv2.INTER_LANCZOS4))
for k in ['columnar','pseudo','strat','trans','loose','elastic','retic']: cv2.imwrite(f'{O}/{k}.jpg',rd(k)[120:830],[1,93])
a=rd('smear');print('smear',a.shape);cv2.imwrite(f'{O}/smear_raw.png',a)
# crops for video.py
import numpy as np
cv2.imwrite(O+'/smear.png',a[:,68:1460]);cv2.imwrite(O+'/myst.png',cv2.resize(a[150:780,560:1100],None,fx=1.74,fy=1.74,interpolation=4))
c=[cv2.resize(a[y-62:y+62,x-62:x+62],(300,300),interpolation=4) for x,y in [(595,187),(1037,727),(632,289)]];g=np.full((300,20,3),255,np.uint8)
cv2.imwrite(O+'/wbc.png',np.hstack([c[0],g,c[1],g,c[2]]));cv2.imwrite(O+'/rbc.png',cv2.resize(a[110:330,780:1240],None,fx=1.9,fy=1.9,interpolation=4))
