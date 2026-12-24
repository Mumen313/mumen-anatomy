# Crops the department micrographs for the Histology guide and removes the old numbers/arrows.
# python3 photos.py <out dir>
import cv2, numpy as np, sys, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../histology/img/')
# id: slide, crop % (x0,y0,x1,y1), boxes % to clean ([] = none, 1 = whole crop), dark limit, rotate
P = {
 'heart': (4, (2, 34, 95, 99), 1, 95, 0), 'pericard': (12, (50, 4, 100, 60), [], 0, 0), 'aorta': (20, (0, 4, 99, 72), [], 0, 0),
 'musart': (25, (3, 44, 93, 100), [(9, 56, 26, 78)], 120, 0), 'smallart': (28, (45, 28, 99, 72), [(58, 20, 67, 37)], 90, 0),
 'microc': (33, (0, 0, 58, 61), [(22, 25, 34, 45), (20, 60, 28, 66)], 110, 0), 'veins': (40, (3, 0, 96, 53), [(0, 33, 14, 60), (60, 0, 82, 12), (84, 44, 93, 54)], 85, 0),
 'ivc': (42, (0, 6, 100, 88), [], 0, 0), 'lip': (47, (0, 0, 100, 100), [], 0, 1), 'tooth': (48, (28.3, 1, 79.6, 41.5), 1, 100, 0),
 'tongue': (52, (0, 0, 100, 48.3), [], 0, 0), 'palton': (56, (41.3, 6, 99, 80), 1, 70, 0), 'parotid': (60, (47.5, 30, 100, 99), [(66, 44, 75, 56), (87, 47, 95, 60)], 110, 0),
 'submand': (61, (31, 22, 100, 74), [], 0, 0), 'subling': (64, (0, 14, 100, 82), [], 0, 0), 'pharynx': (66, (0, 0, 100, 100), [], 0, 0),
 'esoph': (72, (39.3, 1, 100, 62), 1, 75, 0), 'fundus': (78, (0, 1, 100, 66), 1, 60, 0), 'pylorus': (84, (0, 1, 100, 68), 1, 62, 0),
 'small': (97, (39, .8, 100, 53.8), 1, 60, 0), 'large': (105, (43.5, 24, 100, 93), 1, 90, 0), 'pancreas': (130, (0, 3, 100, 92), 1, 45, 0),
 'nasal': (136, (7, 61, 78, 100), 1, 60, 0), 'epig': (138, (42.6, 1, 99.6, 63), 1, 66, 0), 'trachea': (144, (43.5, 1, 100, 82), 1, 60, 0),
 'lung': (159, (0, 0, 100, 100), [], 0, 0), 'kidney': (171, (47.5, 3.5, 99.5, 47), [], 0, 0), 'ovary': (188, (0, 51.5, 53.5, 99.5), [], 0, 0),
 'testis': (213, (0, 23, 40.6, 78), 1, 110, 0), 'epid': (217, (38, 6, 99.5, 48), 1, 85, 0),
 't_aorta': (17, (0, 0, 100, 70), [], 0, 0), 't_subling': (63, (0, 0, 100, 100), [], 0, 0),
}
if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    for k, (n, c, boxes, lim, rot) in P.items():
        a = cv2.imread(f'{R}s{n:03d}.webp'); h, w = a.shape[:2]
        if boxes:
            dark = ((a.max(2) < lim) & (a.max(2).astype(int) - a.min(2) < 34)).astype(np.uint8)
            if boxes == 1:
                # keep nuclei: only marks that are long or solid
                q, lab, st, _ = cv2.connectedComponentsWithStats(dark, connectivity=8); keep = np.zeros(q, np.uint8)
                for i in range(1, q): keep[i] = max(st[i, 2], st[i, 3]) >= 13 and st[i, 4] >= 22
                dark = keep[lab]
            else:
                m = np.zeros_like(dark)
                for x0, y0, x1, y1 in boxes: m[int(y0*h/100):int(y1*h/100), int(x0*w/100):int(x1*w/100)] = 1
                dark &= m
            if k == 'microc': dark |= ((a[:,:,0].astype(int) - a[:,:,2] > 25) & (a[:,:,0].astype(int) - a[:,:,1] > 6)).astype(np.uint8)
            a = cv2.inpaint(a, cv2.dilate(dark, np.ones((5, 5), np.uint8)), 4, cv2.INPAINT_TELEA)
        a = a[int(c[1]*h/100):int(c[3]*h/100), int(c[0]*w/100):int(c[2]*w/100)]
        if rot: a = cv2.rotate(a, cv2.ROTATE_90_CLOCKWISE)
        cv2.imwrite(f'{out}/{k}.jpg', a, [1, 88])
