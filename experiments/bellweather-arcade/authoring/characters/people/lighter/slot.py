# (task AS4) python slot.py <script.py> <args...>: waits for a Blender place (fewer than three blender.exe on the PC), then runs the script in a
# background Blender behind room.sh (4 GB available). One process that looks every two seconds: on a full machine starting a shell to count takes a minute.
import ctypes, os, subprocess, sys, time
from ctypes import wintypes as W
class PE(ctypes.Structure): _fields_ = [('dwSize', W.DWORD), ('u', W.DWORD), ('pid', W.DWORD), ('heap', ctypes.c_size_t), ('mod', W.DWORD), ('threads', W.DWORD), ('parent', W.DWORD), ('pri', W.LONG), ('flags', W.DWORD), ('exe', ctypes.c_char * 260)]
k = ctypes.windll.kernel32; k.CreateToolhelp32Snapshot.restype = ctypes.c_void_p
def blenders():
    h = ctypes.c_void_p(k.CreateToolhelp32Snapshot(2, 0)); e = PE(); e.dwSize = ctypes.sizeof(PE); n = 0; ok = k.Process32First(h, ctypes.byref(e))
    while ok: n += e.exe.lower() == b'blender.exe'; ok = k.Process32Next(h, ctypes.byref(e))
    k.CloseHandle(h); return n
if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__)); game = os.path.normpath(os.path.join(here, '..', '..', '..', '..')); tmp = os.path.normpath(os.path.join(game, '..', '..', '_scratch_review', 'as4', 'tmp')); os.makedirs(tmp, exist_ok=True); t = time.time(); said = 0
    while blenders() >= 3:
        if time.time() - said > 60: print(time.strftime('%H:%M:%S'), blenders(), 'Blenders, waiting', flush=True); said = time.time()
        time.sleep(2)
    print(time.strftime('%H:%M:%S'), 'a place after', round(time.time() - t), 's', flush=True); env = dict(os.environ, TEMP=tmp, TMP=tmp)
    sys.exit(subprocess.call([r'C:\Program Files\Git\bin\bash.exe', os.path.join(game, 'tools', 'probes', 'room.sh').replace('\\', '/'), '4', 'E:/Program Files/Blender Foundation/Blender 5.2/blender.exe', '-b', '-t', '4', '--factory-startup', '--python', os.path.join(here, sys.argv[1]).replace('\\', '/'), '--', *sys.argv[2:]], env=env))
