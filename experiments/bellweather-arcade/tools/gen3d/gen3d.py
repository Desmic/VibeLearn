"""Free-tier 3D generation for the asset pipeline: a concept picture, then a textured mesh.

Concept pictures: OpenAI's GPT Image (Desmic's choice, 7 Nov: "more advanced than flux"; key OPENAI_API_KEY,
needs api.openai.com allowed) or FLUX.1-schnell (Apache-2.0) on its free Space; or make the picture by hand
in ChatGPT with `prompt` below and save it as authoring/characters/ai/<name>/concept.png.
Meshes: TencentARC/Pixal3D (MIT code and weights) on its public Hugging Face Space through gradio_client
(free ZeroGPU tier; a free account's token in HF_TOKEN gives more daily GPU minutes than anonymous use).
Outputs go to authoring/characters/ai/<name>/ (concept.png, raw.glb, meta.json); then
authoring/characters/import_ai_character.py makes a game-ready, rigged part of it in Blender.

  python3 tools/gen3d/gen3d.py prompt --prompt "a baker"           # the full prompt to paste into ChatGPT
  python3 tools/gen3d/gen3d.py concept --name baker --prompt "..." [--via gpt|flux]
  python3 tools/gen3d/gen3d.py mesh --name baker [--image path.png] [--faces 12000] [--tex 1024]
  python3 tools/gen3d/gen3d.py all --name baker --prompt "..."

The token is read from the environment or the repo's .env and never printed.
Characters are original designs: prompts must not describe or name real people.
"""
import argparse, json, os, shutil, sys, time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "authoring" / "characters" / "ai"
SPACES = {"concept": "black-forest-labs/FLUX.1-schnell", "mesh": "TencentARC/Pixal3D", "mesh-trellis2": "microsoft/TRELLIS.2"}
# what makes a clean mesh (the field's advice): one figure, full body, the skeleton's rest pose (arms down), open hands, soft even
# light (no baked shadows), plain background, the game's painted, stylized look
STYLE = ("full body, front view, one single character centred, standing straight, arms hanging relaxed at the sides "
         "a little apart from the body, open hands, feet slightly apart, plain light grey background, soft even studio light, "
         "no cast shadows, stylized painterly 3D game character, chunky readable shapes, big friendly head, "
         "a calm closed-mouth smile with the lips together and no teeth showing, empty hands (nothing held), "
         "hand-painted colours, original design")


def secret(key):
    """from the environment or a .env (the repo root's, or the game's); never printed"""
    t = os.environ.get(key)
    if not t:
        for p in (ROOT.parent.parent / ".env", ROOT / ".env"):
            if p.exists():
                for line in p.read_text(encoding="utf-8", errors="ignore").splitlines():
                    k, eq, v = line.partition("=")
                    if eq and k.strip() == key:   # tolerate "KEY = value"
                        t = v.strip().strip('"\'')
    return t or None


def token():
    return secret("HF_TOKEN")


def client(space, download=True):
    """download=False: don't fetch the files in results (Pixal3D's /generate_3d returns preview renders its Space refuses to serve)"""
    from gradio_client import Client
    extra = {} if download else {"download_files": False}
    try:   # gradio_client 2.x renamed hf_token to token
        return Client(space, token=token(), verbose=False, **extra)
    except TypeError:
        return Client(space, hf_token=token(), verbose=False, **extra)


def full_prompt(prompt):
    return f"{prompt}. {STYLE}"


def concept_gpt(name, prompt, model=None):
    """OpenAI Images API (GPT Image): portrait, high quality, opaque background"""
    import base64, urllib.request
    key = secret("OPENAI_API_KEY")
    if not key:
        sys.exit("OPENAI_API_KEY is not set (environment or .env)")
    d = OUT / name; d.mkdir(parents=True, exist_ok=True)
    model = model or os.environ.get("VL_IMAGE_MODEL", "gpt-image-1")
    body = json.dumps({"model": model, "prompt": full_prompt(prompt), "size": "1024x1536", "quality": "high", "background": "opaque", "n": 1}).encode()
    req = urllib.request.Request("https://api.openai.com/v1/images/generations", body, {"Authorization": "Bearer " + key, "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=300) as r:
        data = json.load(r)["data"][0]
    (d / "concept.png").write_bytes(base64.b64decode(data["b64_json"]))
    meta(d, concept={"via": "openai", "model": model, "prompt": full_prompt(prompt)})
    print("concept", d / "concept.png")
    return d / "concept.png"


def concept(name, prompt, seed=0, size=(768, 1024), via="flux"):
    if via == "gpt":
        return concept_gpt(name, prompt)
    d = OUT / name; d.mkdir(parents=True, exist_ok=True)
    c = client(SPACES["concept"])
    full = full_prompt(prompt)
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
    g = client(SPACES["mesh"], download=False).predict(handle_file(pre), seed, 1024, api_name="/generate_3d")
    print("generate_3d ok", round(time.time() - t0), "s; keys:", sorted(g) if isinstance(g, dict) else type(g).__name__, flush=True)
    state = g["state_path"] if isinstance(g, dict) else g
    glb = c.predict(state, faces, tex, sid, api_name="/extract_glb_api")
    glb = glb.get("path", glb) if isinstance(glb, dict) else glb
    shutil.copy(glb, d / "raw.glb")
    meta(d, mesh={"space": SPACES["mesh"], "image": image.name, "faces": faces, "texture": tex, "seed": seed, "seconds": round(time.time() - t0)})
    print("mesh", d / "raw.glb", os.path.getsize(d / "raw.glb"), "bytes")
    return d / "raw.glb"


def mesh_trellis2(name, image=None, faces=40000, tex=1024, seed=1):
    """TRELLIS.2 (MIT) on microsoft/TRELLIS.2. Its Space keeps the generated state per session, so one Client does all
    calls; every GPU call asks for 120 s, which a free account may request (Pixal3D's export asks for 240 s, which it may not)."""
    from gradio_client import handle_file
    d = OUT / name; d.mkdir(parents=True, exist_ok=True)
    image = Path(image) if image else d / "concept.png"
    c = client(SPACES["mesh-trellis2"])
    t0 = time.time()
    c.predict(api_name="/start_session")
    pre = c.predict(handle_file(str(image)), api_name="/preprocess_image")
    pre = pre.get("path", pre) if isinstance(pre, dict) else pre
    c.predict(handle_file(pre), seed, "1024", api_name="/image_to_3d")
    print("image_to_3d ok", round(time.time() - t0), "s", flush=True)
    glb = c.predict(faces, tex, api_name="/extract_glb")
    glb = glb[0] if isinstance(glb, (list, tuple)) else glb
    glb = glb.get("path", glb) if isinstance(glb, dict) else glb
    shutil.copy(glb, d / "raw.glb")
    meta(d, mesh={"space": SPACES["mesh-trellis2"], "image": image.name, "faces": faces, "texture": tex, "seed": seed, "seconds": round(time.time() - t0)})
    print("mesh", d / "raw.glb", os.path.getsize(d / "raw.glb"), "bytes")
    return d / "raw.glb"


def meta(d, **kw):
    p = d / "meta.json"
    m = json.loads(p.read_text()) if p.exists() else {"licence": "outputs of permissively licensed models (see tools/gen3d/gen3d.py)", "original_design": True}
    m.update(kw); p.write_text(json.dumps(m, indent=2))


if __name__ == "__main__":
    a = argparse.ArgumentParser()
    a.add_argument("step", choices=["prompt", "concept", "mesh", "all", "api"])
    a.add_argument("--via", choices=["gpt", "flux"], default="gpt")
    a.add_argument("--engine", choices=["pixal3d", "trellis2"], default="trellis2")   # pixal3d export needs a 240 s GPU call: not on free accounts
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
    if o.step == "prompt":
        print(full_prompt(o.prompt or "<who they are and what they wear>")); sys.exit()
    if o.step in ("concept", "all"):
        if not o.prompt: sys.exit("--prompt is required")
        concept(o.name, o.prompt, o.seed, via=o.via)
    if o.step in ("mesh", "all"):
        if o.engine == "trellis2":
            mesh_trellis2(o.name, o.image, o.faces if o.faces != 12000 else 40000, o.tex, max(1, o.seed))
        else:
            mesh(o.name, o.image, o.faces, o.tex, max(1, o.seed))
