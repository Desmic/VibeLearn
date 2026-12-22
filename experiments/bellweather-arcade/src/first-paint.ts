// (task FZ1) imported by main.ts right after what is to be seen first (the title, the lab's lines), before everything else.
// one picture on the screen before the page is held (a hidden tab draws none: it does not wait). A cold browser takes a second or
// more to its first frame: at a limit of 250 ms the building began first, and the window stayed white 3.7 s
if (!document.hidden) await new Promise<void>(r => { const go = () => setTimeout(r, 0); requestAnimationFrame(() => requestAnimationFrame(go)); setTimeout(r, 4000); });
export {};
