# Contract: AVI 60-Second Promotional Launch Video

## Purpose
Specifies the structure, assets, timing, visual scenes, and render pipeline for the 60-second promotional launch video of AVI (avi-recall-desk) generated via the /brag workflow and HyperFrames engine.

## Inputs
- `source_project`: `C:\Users\h3r0\UI-UX-Hackathon\avi-recall-desk` (Next.js app, UI styles, SQLite store schemas, typography, colors)
- `target_duration`: 60.0 seconds (requested 1-minute launch promo)
- `aspect_ratio`: 1920x1080 (16:9 landscape)
- `music_track`: `happy-beats-business-moves-vol-1-by-ende-dot-app.mp3` with volume automation and closing fade
- `sfx_assets`: CC0 UI and tactile sounds (`rollover2.ogg`, `switch1.ogg`, `keypress-*.wav`, `impactBell_heavy_000.ogg`)
- `tone_preset`: `polished` with warm editorial craft direction

## Outputs
- `brag-output/brag-plan.md`: Step 2 plan answering the 9-question rubric and beat-by-beat storyboard
- `brag-output/composition-brief.md`: Step 3 HyperFrames composition brief
- `brag-output/composition/index.html`: Fully deterministic HyperFrames HTML composition
- `brag-output/composition/assets/`: Copied local audio and font assets
- `brag-output/brag.mp4`: High quality rendered 60-second MP4 video (H.264 / AAC)
- `brag-output/brag.jpg`: Crisp poster frame extracted at peak settled beat
- `brag-output/share-copy.txt`: 1-sentence release copy for social platforms

## Behavior cases (input → expected output)
| # | Input | Expected output | Notes |
|---|-------|------------------|-------|
| 1 | `npx hyperframes check` inside `brag-output/composition` | Passes with 0 errors across lint, runtime, and layout audits | Mandatory gate before rendering |
| 2 | Render at t=0s to t=7s (Scene 1: Hook & Brand) | Displays "Your web saves deserve a desk, not a graveyard." transitioning into brand title "avi." with amber period | Establishes the core problem and aesthetic |
| 3 | Render at t=7s to t=17s (Scene 2: Tactile Recall Card) | Displays warm craft paper card with "RELEVANT NOW", why-saved quote, and embossed "KEPT FOR LATER" stamp | Shows actual UI card structure verbatim |
| 4 | Render at t=17s to t=27s (Scene 3: Quick Capture) | Displays capture dialogue ("Save a scrap") with animated typing and "Saved on this device" local storage badge | Demonstrates entry user flow |
| 5 | Render at t=27s to t=43s (Scene 4: Review Queue & Triage) | Displays Review view with 3 pending suggestions, `j`/`k` queue navigation, and tactile `a` stamp confirmation | Demonstrates key triage action and user agency |
| 6 | Render at t=43s to t=52s (Scene 5: Instant Recall & Rooms) | Displays project rooms rail, tag filtering, and instant search modal (`Cmd+K`) | Shows organization and retrieval |
| 7 | Render at t=52s to t=60s (Scene 6: Outro & Punchline) | Displays "A calm desk for your thoughts. Local-first. Yours forever." with final brand mark and audio fade | Leaves confident, quiet closing impression |
| 8 | Poster frame extraction at t=12.5s (Scene 2 settled card) | Generates `brag.jpg` with high resolution and bakes into frame 0 of `brag.mp4` | Ensures idle thumbnail is informative everywhere |

## Edge cases that must be covered
- All text must meet WCAG contrast thresholds against the craft paper background.
- Total runtime must match exactly 60.0 seconds.
- Video audio mixer must use local relative paths for all audio elements.
- GSAP timeline must be seekable, deterministic, paused on init, and attached to `window.__timelines["main"]`.
- No infinite loops, unseeded random values, or external network requests during rendering.

## Explicitly out of scope
- Modifying AVI application database schemas or production Next.js routes.
- Cloud-hosted TTS narration (user did not specify `--voice`).
- Generic SaaS gradient animations or stock corporate 3D elements.

## Status
- [x] Drafted
- [ ] Reviewed by a human
- [x] Implementation matches this contract
- [x] Render and validation gates verified (hyperframes check passed, 60.00s MP4 rendered, poster baked)
