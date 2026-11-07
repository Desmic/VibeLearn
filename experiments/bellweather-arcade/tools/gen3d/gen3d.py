"""Free-tier 3D generation for the asset pipeline: a concept picture, then a textured mesh.

Runs the public Hugging Face Spaces through gradio_client (free ZeroGPU tier; a free account's token in
HF_TOKEN gives more daily GPU minutes than anonymous use). Every model used here has a permissive licence:
  concept  black-forest-labs/FLUX.1-schnell (Apache-2.0)  prompt -> picture
  mesh     TencentARC/Pixal3D (MIT code and weights)      picture -> textured GLB
Outputs go to authoring/characters/ai/<name>/ (concept.png, raw.glb, meta.json); then
authoring/characters/import_ai_character.py makes a game-ready, rigged part of it in Blender.

  python3 tools/gen3d/gen3d.py concept --name baker --prompt "..."
  python3 tools/gen3d/gen3d.py mesh --name baker [--image path.png] [--faces 12000] [--tex 1024]
  python3 tools/gen3d/gen3d.py all --name baker --prompt "..."

The token is read from the environment or the repo's .env and never printed.
Characters are original designs: prompts must not describe or name real people.
"""
import argparse, json, os, shutil, sys, time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "authoring" / "characters" / "ai"
SPACES = {"concept": "black-forest-labs/FLUX.1-schnell", "mesh": "TencentARC/Pixal3D"}
# what makes a clean mesh (the field's advice): one figure, full body, A-pose, open hands, soft even
# light (no baked shadows), plain background, the game's painted, stylized look
STYLE = ("full body character turnaround front view, single character centred, standing in a relaxed A-pose, "
         "arms slightly away from the body, open hands, feet apart, plain light grey background, soft even studio light, "
         "no cast shadows, stylized painterly 3D game character, chunky readable shapes, big friendly head, "
         "hand-painted colours, original design")


def token():
    t = os.environ.get("HF_TOKEN")
    if not t:
        env = ROOT.parent.parent / ".env"   # the repo root's .env (E:\\Projects\\VibeLearn\\.env)
        for p in (env, ROOT / ".env"):
            if p.exists():
                for line in p.read_text(encoding="utf-8", errors="ignore").splitlines():
                    if line.strip().startswith("HF_TOKEN="):
                        t = line.split("=", 1)[1].strip().strip('"\'')
    return t or None


def client(space):
    from gradio_client import Client
    return Client(space, hf_token=token(), verbose=False)


def concept(name, prompt, seed=0, size=(768, 1024)):
    d = OUT / name; d.mkdir(parents=True, exist_ok=True)
    c = client(SPACES["concept"])
    full = f"{prompt}. {STYLE}"
    r = c.predict(full, seed, seed == 0, size[0], size[1], 4, api_name="/infer")
    img = r[0] if isinstance(r, (list, tuple)) else r
    img = img.get("path", img) if isinstance(img, dict) else img
    shutil.copy(img, d / "concept.png")
    meta(d, concept={"space": SPACES["concept"], "prompt": full, "seed": r[1] if isinstance(r, (list, tuple)) and len(r) > 1 else seed})
    print("concept", d / "concept.png")
    return d / "concept.png"


def mesh(name, image=None, faces=12000, tex=1024, seed=1):
    from gradio_client import handle_file
    d = OUT / name; d.mkdir(parents=True, exist_ok=True)
    image = Path(image) if image else d / "concept.png"
    c = client(SPACES["mesh"])
    sid = f"vl-{name}-{int(time.time())}"
    t0 = time.time()
    pre = c.predict(handle_file(str(image)), api_name="/preprocess")
    pre = pre.get("path", pre) if isinstance(pre, dict) else pre
    g = c.predict(handle_file(pre), seed, 1024, api_name="/generate_3d")
    state = g["state_path"] if isinstance(g, dict) else g
    glb = c.predict(state, faces, tex, sid, api_name="/extract_glb_api")
    glb = glb.get("path", glb) if isinstance(glb, dict) else glb
    shutil.copy(glb, d / "raw.glb")
    meta(d, mesh={"space": SPACES["mesh"], "image": image.name, "faces": faces, "texture": tex, "seed": seed, "seconds": round(time.time() - t0)})
    print("mesh", d / "raw.glb", os.path.getsize(d / "raw.glb"), "bytes")
    return d / "raw.glb"


def meta(d, **kw):
    p = d / "meta.json"
    m = json.loads(p.read_text()) if p.exists() else {"licence": "outputs of permissively licensed models (see tools/gen3d/gen3d.py)", "original_design": True}
    m.update(kw); p.write_text(json.dumps(m, indent=2))


if __name__ == "__main__":
    a = argparse.ArgumentParser()
    a.add_argument("step", choices=["concept", "mesh", "all", "api"])
    a.add_argument("--name", required=False, default="test")
    a.add_argument("--prompt", default="")
    a.add_argument("--image")
    a.add_argument("--faces", type=int, default=12000)
    a.add_argument("--tex", type=int, default=1024)
    a.add_argument("--seed", type=int, default=0)
    o = a.parse_args()
    if o.step == "api":   # print each Space's API, to check the calls above still match
        for s in SPACES.values():
            print("==", s); client(s).view_api()
        sys.exit()
    if o.step in ("concept", "all"):
        if not o.prompt: sys.exit("--prompt is required")
        concept(o.name, o.prompt, o.seed)
    if o.step in ("mesh", "all"):
        mesh(o.name, o.image, o.faces, o.tex, max(1, o.seed))
