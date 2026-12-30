#!/usr/bin/env python3
"""Janko (jan_talk.png) avait trois mains : on lui greffe le bras de jan_point.png (la main sur la bretelle), il garde celle qui salue.

    python3 web-games/aventure/tools/janko_ruky.py <jan_talk.png d'origine>     (git show 7a52ff3:web-games/aventure/art/jan_talk.png)

A relancer apres cut_v2.py, qui refait l'image d'origine."""
import os, sys, cv2, numpy as np
D = os.path.join(os.path.dirname(os.path.realpath(__file__)), '..', 'art'); A = cv2.imread(sys.argv[1], -1); B = cv2.imread(f'{D}/jan_point.png', -1)
M = np.float32([[1.00434411, -.10765273, 20.58896], [.10765273, 1.00434411, -19.644576]]); B = cv2.warpAffine(B, M, (A.shape[1], A.shape[0]), flags=cv2.INTER_CUBIC)
P = np.array([(134, 152), (150, 144), (172, 141), (186, 143), (198, 150), (208, 156), (218, 152), (226, 150), (230, 156), (233, 172), (233, 206), (234, 231), (190, 238), (150, 231), (137, 223), (128, 208), (126, 190), (129, 170)])
m = np.zeros(A.shape[:2], np.uint8); cv2.fillPoly(m, [P], 255); m = cv2.GaussianBlur(m, (0, 0), 1.1)[..., None] / 255.
O = (A * (1 - m) + B * m).round().clip(0, 255).astype(np.uint8); O[..., 3] = np.maximum(O[..., 3], np.where((m[..., 0] > .5) & (A[..., 3] > 200), 255, 0))
n, l, s, _ = cv2.connectedComponentsWithStats((O[..., 3] > 0).astype(np.uint8))
for i in range(1, n):
    if s[i][4] < 40: O[l == i] = 0
cv2.imwrite(f'{D}/jan_talk.png', O)
