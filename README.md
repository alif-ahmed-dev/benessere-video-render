# benessere-video-render

Video render machine for Benessere Official — a GitHub Actions free runner
(`ubuntu-latest`, public repo = free Actions minutes) renders the faceless
promo videos with FFmpeg + Pillow. No paid runners, no self-hosted setup.

## How to render

1. Go to **Actions → Render video → Run workflow** (or trigger via `gh`).
2. Wait for the job to finish.
3. Download the `promo-video-30s-vertical-v3` artifact from the run page.

## Layout (mirrors the local kit folder so `v3/build_v3.py` runs as-is)

- `v3/build_v3.py` — the v3 motion-graphics explainer build (30 s, 1080×1920).
  Word timings are hardcoded in the script; no Whisper re-run needed.
- `v3/voice-v3.mp3` — voiceover (Rumi TTS, pre-rendered).
- `v3/cards/cover.png` — cover card used in the opening segment.
- `v2/fonts/*.ttf` — Montserrat Bold / ExtraBold / Regular (OFL).
- `v2/assets/clip-45039.mp4` — real Mixkit stock footage (free licence).
- `v2/kit-page-*.png` — the kit's actual Canva pages shown when named.
- `v2/music-644.mp3` — Mixkit music bed (free licence).
- `gumroad-cover-1280x720.png` — kit cover, used on the end card.
- `.github/workflows/render.yml` — the render workflow.

Output: `promo-video-30s-vertical-v3.mp4` at the repo root, uploaded as a
workflow artifact.
