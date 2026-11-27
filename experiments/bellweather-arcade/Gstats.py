#!/usr/bin/env python3
# Task G: numbers of one world image (sRGB-encoded values 0..1): mean saturation (HSV S), % pixels with any channel
# over 0.98 (clipped), % pixels with luma over 0.98, luma p5 / p50 / p95 (Rec. 709 weights on the encoded values).
import sys, json
import numpy as np
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32) / 255.0
mx, mn = a.max(axis=2), a.min(axis=2)
sat = np.where(mx > 1e-4, (mx - mn) / np.maximum(mx, 1e-4), 0.0)
luma = a[..., 0] * .2126 + a[..., 1] * .7152 + a[..., 2] * .0722
p5, p50, p95 = np.percentile(luma, [5, 50, 95])
print(json.dumps({'sat': round(float(sat.mean()), 3), 'clip': round(float((mx > .98).mean() * 100), 2), 'clipL': round(float((luma > .98).mean() * 100), 2),
                  'p5': round(float(p5), 3), 'p50': round(float(p50), 3), 'p95': round(float(p95), 3), 'range': round(float(p95 - p5), 3)}))
