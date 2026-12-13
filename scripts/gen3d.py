"""Generate a realistic 3D model for the episodes, free: FLUX.1-schnell draws a clean reference image, TRELLIS turns
it into a textured GLB. Both run on Hugging Face's free GPUs (both MIT licensed: free for commercial use).

Usage: pip install gradio_client && python3 scripts/gen3d.py <name> "<what it is>" [--reuse]
  ->  public/models/<name>.glb (+ .png reference)
  --reuse  skip FLUX and build the GLB from an existing public/models/<name>.png (after TRELLIS ran out of quota,
           or to use a reference image you checked by hand)

The free GPUs refuse anonymous jobs ("exceeded your ZeroGPU runs limit"), so a Hugging Face read token is needed:
save it as the environment variable HF_TOKEN (read here), or as a network secret (Authorization: Bearer ...) for both
Space hosts below. A free account gets about one TRELLIS run a day, renewed about 24 hours after use. Prompts ask for
a generic design with no logos: never a maker's styling or badge."""
import os, shutil, sys, time
import httpx
from gradio_client import Client, handle_file

FLUX = "https://black-forest-labs-flux-1-schnell.hf.space"
TRELLIS = "https://trellis-community-trellis.hf.space"
LOOK = (", shown alone and complete, isolated on a plain pure white background, three-quarter view, the whole object in"
        " frame with margin around it, nothing else in the picture, soft even studio lighting, realistic product"
        " photograph, generic unbranded design, no logos, no badges, no lettering, no text, no people")
QUOTA = "ZeroGPU"  # every quota refusal from a ZeroGPU Space names it


def client(src, **kw):
    return Client(src, token=os.environ.get("HF_TOKEN"), verbose=False, **kw)


def quota_exit(e):
    sys.exit(f"Hugging Face GPU quota used up, try again in about 24 hours: {e}")


def flux(what, seed, ref):
    """The Space sometimes answers 403 when its image file is fetched (the request lands on another replica), so the
    file is fetched here with retries; a whole new generation is the last resort."""
    for attempt in range(3):
        c = client(FLUX, download_files=False)
        try:
            img, _ = c.predict(prompt=what + LOOK, seed=seed + attempt, randomize_seed=False, width=1024, height=1024, num_inference_steps=4, api_name="/infer")
        except Exception as e:
            if QUOTA in str(e):
                quota_exit(e)
            print(f"FLUX attempt {attempt + 1} failed: {type(e).__name__}: {str(e)[:300]}", file=sys.stderr)
            time.sleep(10)
            continue
        url = img["url"] if isinstance(img, dict) else img
        for _ in range(5):
            r = httpx.get(url, headers=c.headers, cookies=getattr(c, "cookies", None), follow_redirects=True, timeout=120)
            if r.status_code == 200 and r.content:
                tmp = ref + ".download"
                with open(tmp, "wb") as f:
                    f.write(r.content)
                to_png(tmp, ref)
                return
            print(f"FLUX image download: HTTP {r.status_code}, retrying", file=sys.stderr)
            time.sleep(3)
    sys.exit("FLUX failed 3 times, see the messages above")


def to_png(src, dst):
    """FLUX returns WebP; save a real PNG (Pillow ships with gradio_client's dependencies)."""
    from PIL import Image
    Image.open(src).convert("RGB").save(dst, "PNG")
    os.remove(src)


def main(name, what, reuse=False, seed=7):
    os.makedirs("public/models", exist_ok=True)
    ref = f"public/models/{name}.png"
    if reuse:
        if not os.path.exists(ref):
            sys.exit(f"--reuse needs {ref}")
    else:
        flux(what, seed, ref)
        print(f"reference {ref}")
    t = client(TRELLIS)
    try:
        t.predict(api_name="/start_session")
        out = t.predict(image=handle_file(ref), multiimages=[], seed=seed, ss_guidance_strength=7.5, ss_sampling_steps=12, slat_guidance_strength=3, slat_sampling_steps=12, multiimage_algo="stochastic", mesh_simplify=0.95, texture_size=1024, api_name="/generate_and_extract_glb")
    except Exception as e:
        if QUOTA in str(e):
            quota_exit(f"{e} (reference kept: rerun with --reuse)")
        raise
    glb = out[2] if isinstance(out[2], str) else out[2]["path"]  # the download button's file
    shutil.copy(glb, f"public/models/{name}.glb")
    print(f"public/models/{name}.glb ({os.path.getsize(f'public/models/{name}.glb') // 1024} KB), reference {ref}")


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if a != "--reuse"]
    if len(args) < 2:
        sys.exit('usage: python3 scripts/gen3d.py <name> "<what it is>" [--reuse]')
    main(args[0], args[1], reuse="--reuse" in sys.argv)
