"""Generate a realistic 3D model for the episodes, free: FLUX.1-schnell draws a clean reference image, TRELLIS turns
it into a textured GLB. Both run on Hugging Face's free GPUs (both MIT licensed: free for commercial use).

Usage: pip install gradio_client && python3 scripts/gen3d.py <name> "<what it is>"  ->  public/models/<name>.glb (+ .png reference)

The free GPUs refuse anonymous jobs ("exceeded your ZeroGPU runs limit"), so a Hugging Face read token is needed:
save it as the environment variable HF_TOKEN (read here), or as a network secret (Authorization: Bearer ...) for both
Space hosts below. A free account gets about one TRELLIS run a day. Prompts ask for a generic design with no logos: never a maker's styling or badge."""
import os, shutil, sys
from gradio_client import Client, handle_file

FLUX = "https://black-forest-labs-flux-1-schnell.hf.space"
TRELLIS = "https://trellis-community-trellis.hf.space"
LOOK = ", three-quarter view, the whole object in frame, plain pure white background, soft even studio lighting, realistic product photograph, generic design, no logos, no badges, no text, no people"


def client(src):
    return Client(src, token=os.environ.get("HF_TOKEN"), verbose=False)


def main(name, what, seed=7):
    os.makedirs("public/models", exist_ok=True)
    # FLUX's image download sometimes answers 403 for one image; a new seed gives a new image and usually gets through
    for attempt in range(3):
        try:
            img, _ = client(FLUX).predict(prompt=what + LOOK, seed=seed + attempt, randomize_seed=False, width=1024, height=1024, num_inference_steps=4, api_name="/infer")
            break
        except Exception as e:
            if attempt == 2:
                raise
            print(f"FLUX try {attempt + 1} failed ({str(e)[:120]}); trying another seed", file=sys.stderr)
    ref = f"public/models/{name}.png"
    shutil.copy(img["path"] if isinstance(img, dict) else img, ref)
    t = client(TRELLIS)
    t.predict(api_name="/start_session")
    out = t.predict(image=handle_file(ref), multiimages=[], seed=seed, ss_guidance_strength=7.5, ss_sampling_steps=12, slat_guidance_strength=3, slat_sampling_steps=12, multiimage_algo="stochastic", mesh_simplify=0.95, texture_size=1024, api_name="/generate_and_extract_glb")
    glb = out[2] if isinstance(out[2], str) else out[2]["path"]  # the download button's file
    shutil.copy(glb, f"public/models/{name}.glb")
    print(f"public/models/{name}.glb ({os.path.getsize(f'public/models/{name}.glb') // 1024} KB), reference {ref}")


if __name__ == "__main__":
    if len(sys.argv) < 3:
        sys.exit('usage: python3 scripts/gen3d.py <name> "<what it is>"')
    main(sys.argv[1], sys.argv[2])
