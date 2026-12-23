# Task HN1: joins src/hands.ts to the game.
#   python hn1-wire.py --check <src>     says whether every line still finds its one place; writes nothing (may be pointed at the checkout)
#   python hn1-wire.py <copy>/src        writes them, in a BUILD COPY only (JB1's joined build, or HN1's own); all of them or none
# src/hands.ts, src/kit/{gamepad,hold-to-talk,pinch}.ts and src/worlds/first-words-hands.ts are in the checkout already. main.ts: after FT1 and JG1. (pattern: mi1-wire.py)
import sys, pathlib
LINES = {
 # (his chest on F: JG1's reader, kit/leap-ask.ts, turns a real F into a made Space; city/pieces-place.ts stays as it is, and the pad sends that Space too)
 # (the keyboard's mark: SB3 has it in kit/say-line.ts and QM2 in dream/dream.ts since 23 Dec, 22:16)
 'main.ts': [
  ("import './film/lab-first';", "import { buildHands } from './hands';const hands=buildHands();   // (task HN1) a pad is read from here on: the title is walked with it while the city is built\nimport './film/lab-first';"),
  ("stickSpeed=m>=.55?1:Math.max(.4,m/.55*.6)}", "stickSpeed=hands.padWalks?Math.max(.35,Math.min(1,m))/* (task HN1) a pad's stick: as fast as it leans */:m>=.55?1:Math.max(.4,m/.55*.6)}"),
  ("stick=createJoystick(appHost,{onUse:()=>get('hint').style.opacity='0',onTap:(x,y)=>guide?.tapAt(x,y)});", """stick=hands.join(createJoystick(appHost,{onUse:()=>get('hint').style.opacity='0',onTap:(x,y)=>guide?.tapAt(x,y)}));   // (task HN1) whichever stick is pushed: he walks by it, and `input` below steers every ride by it
{const near=(z:number)=>{zoom=T.MathUtils.clamp(z,zipRig&&!ZIP_OLD?2.4:3.7,10.5)};hands.game({scene,camera,canvas:renderer.domElement,chest:()=>zip.position.clone().setY(zip.position.y+.85),frozen:()=>!!story?.frozen,endDrag:()=>{dragging=null},nearer:m=>near(zoom-m),closer:r=>near(zoom/r),   // (task HN1)
  look:(right,up)=>{if(paused||ridePos)return;lastDragT=elapsed;yaw-=right*lookK;pitch=T.MathUtils.clamp(pitch-up*lookK*lookY,-.13,.6);get('hint').style.opacity='0'}})}   // (task HN1) (the look speed and direction of the settings; the camera turns nothing by itself just after, as with a drag)"""),
 ],
 'city/play.ts': [
  ("get fan() { return [...$.fanGlyphs.keys()]; },", "get fan() { return [...$.fanGlyphs.keys()]; }, /** (task HN1) where a word round him stands (null: not shown): a pad's light goes to it */ fanAt(key: string) { const m = $.fanGlyphs.get(key); return m?.visible ? m.getWorldPosition(new T.Vector3()) : null; },"),
 ],
 'city/inward-place.ts': [
  ("    sayGhost,", "    sayGhost, /** (task HN1) where a guess stands on his ring */ ghostAt: (w: string) => ring.ghostAt(w),"),
 ],
 'city/wall-ride-try.ts': [
  ("if (forced) return forced; ", "if (forced) return forced; { const h = (window as unknown as { __vlHands?: { stick(): { x: number; y: number } } }).__vlHands?.stick(); if (h && (h.x || h.y)) return h; } /* (task HN1) */ "),
 ],
 'kit/input-mode.ts': [
  ("let mode: InputMode =", "/** (task HN1) a pad is in use: kept beside the two, since what is drawn for 'touch' or 'desktop' stays right for the screen the pad is beside */\nlet padNow = false; const setPad = (on: boolean) => { if (on === padNow) return; padNow = on; if (on) document.documentElement.dataset.pad = '1'; else delete document.documentElement.dataset.pad; for (const f of listeners) f(mode); };   // (task HN1)\nlet mode: InputMode ="),
  ("window.addEventListener('pointerdown', e => set(", "window.addEventListener('pointerdown', e => { if (e.isTrusted) setPad(false); }, { capture: true, passive: true });   // (task HN1)\n  window.addEventListener('pointerdown', e => set("),
  ("window.addEventListener('keydown', e => { if (!e.repeat", "window.addEventListener('keydown', e => { if (!e.isTrusted) return; setPad(false); /* (task HN1: a key a pad sent is not a keyboard) */ if (!e.repeat"),
  ("  get touch() { return mode === 'touch'; },", "  get touch() { return mode === 'touch'; },\n  /** (task HN1) */ get pad() { return padNow; }, usePad() { setPad(true); },"),
 ],
}
if __name__ == '__main__':
    check = '--check' in sys.argv; src = pathlib.Path([a for a in sys.argv[1:] if a != '--check'][0]).resolve(); bad = 0; done = {}
    if not check and '_scratch_review' not in str(src): sys.exit('hn1-wire: this is not a build copy: ' + str(src))
    for name, pairs in LINES.items():
        p = src / name; b = p.read_bytes().decode('utf-8'); nl = '\r\n' if '\r\n' in b else '\n'; n0 = bad
        for old, new in pairs:
            o, w = old.replace('\n', nl), new.replace('\n', nl)
            if w in b: print(f'there already  {name}: {old[:80]}'); continue
            if b.count(o) != 1: bad += 1; print(f'NO PLACE ({b.count(o)} found, wanted 1)  {name}: {old[:140]}'); continue
            b = b.replace(o, w)
        if bad == n0: print('fits ' if check else 'wired', name, len(pairs))
        done[p] = b
    if bad: sys.exit(f'hn1-wire: {bad} line(s) without a place; nothing was written')
    if not check:
        for p, b in done.items(): p.write_bytes(b.encode('utf-8'))
