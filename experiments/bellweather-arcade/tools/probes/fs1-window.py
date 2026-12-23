# Task FS1 (FS1-D2): what the window itself shows, recorded from outside the browser: Windows' own composed picture of one window (PrintWindow with
# PW_RENDERFULLCONTENT), never the rest of the screen. Only the windows of the process it is given, so only a test Chrome's.
#   python tools/probes/fs1-window.py <pid> <out.avi> <width> <frames a second> <most seconds>     beside it <out>.txt: the wall clock of every frame, ms
import sys, time, ctypes as C, numpy as np, cv2
from ctypes import wintypes as W
pid, out, wide, fps, most = int(sys.argv[1]), sys.argv[2], int(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5])
u, g = C.windll.user32, C.windll.gdi32
u.SetProcessDpiAwarenessContext(C.c_void_p(-4))
for f, r, a in ((u.GetWindowDC, W.HDC, [W.HWND]), (u.ReleaseDC, C.c_int, [W.HWND, W.HDC]), (u.PrintWindow, W.BOOL, [W.HWND, W.HDC, W.UINT]), (g.CreateCompatibleDC, W.HDC, [W.HDC]), (g.CreateCompatibleBitmap, W.HBITMAP, [W.HDC, C.c_int, C.c_int]), (g.SelectObject, W.HGDIOBJ, [W.HDC, W.HGDIOBJ]), (g.GetDIBits, C.c_int, [W.HDC, W.HBITMAP, W.UINT, W.UINT, C.c_void_p, C.c_void_p, W.UINT])): f.restype, f.argtypes = r, a
def find():
    best = [0, None]
    @C.WINFUNCTYPE(W.BOOL, W.HWND, W.LPARAM)
    def each(h, _):
        p = W.DWORD(); u.GetWindowThreadProcessId(h, C.byref(p))
        if p.value == pid and u.IsWindowVisible(h):
            r = W.RECT(); u.GetWindowRect(h, C.byref(r)); a = (r.right - r.left) * (r.bottom - r.top)
            if a > best[0]: best[:] = [a, h]
        return True
    u.EnumWindows(each, 0); return best[1]
h = None; t0 = time.time()
while not h and time.time() - t0 < 20: h = find(); time.sleep(.1)
if not h: print('no window'); sys.exit(1)
r = W.RECT(); u.GetWindowRect(h, C.byref(r)); w, k = r.right - r.left, r.bottom - r.top; print('window', w, k, flush=True)
dc = u.GetWindowDC(h); m = g.CreateCompatibleDC(dc); b = g.CreateCompatibleBitmap(dc, w, k); g.SelectObject(m, b)
head = np.array([40, w, -k, 1 | 32 << 16, 0, 0, 0, 0, 0, 0], np.int32); px = np.zeros((k, w, 4), np.uint8)
size = (wide, round(wide * k / w / 2) * 2); V = cv2.VideoWriter(out, cv2.VideoWriter_fourcc(*'MJPG'), fps, size); T = open(out + '.txt', 'w'); n = 0
while time.time() - t0 < most and u.IsWindow(h):
    t = time.time()
    if not u.PrintWindow(h, m, 2): break
    s = time.time(); rows = g.GetDIBits(m, b, 0, k, px.ctypes.data, head.ctypes.data, 0); V.write(cv2.resize(px[:, :, :3], size, interpolation=cv2.INTER_AREA)); T.write(f'{s * 1000:.0f}\n'); T.flush(); n += 1
    if n == 5: print('rows', rows, 'mean', px[:, :, :3].mean().round(1), flush=True)
    time.sleep(max(0, 1 / fps - (time.time() - t)))
V.release(); print(n, 'frames in', round(time.time() - t0, 1), 's')
