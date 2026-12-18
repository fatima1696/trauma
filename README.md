# Trauma Survivors & Extreme Awareness — Cinematic 2.5D Vector Motion Graphics (9:16, 30fps)

Deterministic **1080×1920 (`9:16`), 30fps** HTML5 Canvas 2D / `Path2D` 2.5D layered vector motion graphics film directed with **`shot-director` (`cinematic-skills`)** and rendered via **Playwright Chromium (`window.setTime(t)`) + FFmpeg** on GitHub Actions.

## Key Craft Highlights
- **Authoritative Heavy Baritone Voiceover (`audio/voiceover.mp3`, `59.5829s`)**: Deep resonant baritone blend (`am_onyx` + `am_fenrir` + `bm_george`) mastered with `-1.35` semitone sub-chest gravitas, `105 Hz` warm chest EQ, `3.1 kHz` authority presence, and studio broadcast compression.
- **Rich Character Detail & Non-Repetitive Acting (`src/character.js`, `src/scenes.js`)**:
  - Multi-layer hair with head-turn counter-inertia, layered field jacket with stitched collar lapels, brass zipper pull, chest pocket flap, rolled cuffs, silver wristwatch, sculpted multi-finger hands, and flush expressive eyes (dark irises with warm catchlights, upper eyelid creases, lead-in eye saccades, subtle under-eye fatigue crescents, asymmetric micro-expression brows/mouths).
  - Every shot drives **progressive, story-specific physical blocking** across 3 parallax depth planes (`BG 0.55×`, `MG 1.0×`, `FG 1.48×`) — zero idle sine-bounce loops.

## `shot-director` 9:16 Shot List (`59.58s` @ `90 BPM`)

| # | Time | Beat / Purpose | Framing · Depth | Progressive Subject Action | Sealed Camera Move | Sound / Cut Cue |
|---|---|---|---|---|---|---|
| 1 | `0.00–7.05s` | Hook: Hyper-awareness beyond overthinking | Medium · 3-plane evening café | Server walks across BG; Maya lifts mug, pauses at glass clink, eyes dart right before head turns, sets mug down as golden radar locks 3 cues | Slow dolly push-in (`1.0→1.15×`) | Off-screen `cafe_clink` (`2.42s`) + `radar_ping` |
| 2 | `7.05–13.85s` | Micro-cues in tone, face, and behavior | OTS Medium-Close → Under-table insert | Marcus's polite smile drops into a `0.4s` lip-corner micro-twitch; camera tilts below tabletop exposing tapping fingers & exit-aimed shoe | Slight push → triggered pedestal tilt down at `11.25s` | `pop_forensic` reticles (`9.4s`, `10.45s`, `11.75s`) |
| 3 | `13.85–21.25s` | Spotting manipulation & predicting outcomes | Wide-Medium · Pillared lounge | Marcus extends gold promise card trailing crimson puppeteer threads; Maya steps back & sweeps open-blade hand to sever strings as 3 ghostly dominoes topple ahead | Lateral tracking truck left (`180°` line held) | FG column wipe + `cord_snap` (`17.15s`) |
| 4 | `21.25–28.15s` | Sixth sense illusion → Survival response truth | Centered Portrait + Brain X-Ray | Maya closes eyes under indigo astrolabe halo, then snaps eyes wide open as Amygdala-Thalamus survival brain ignites | **True Dolly Zoom (Vertigo)** at `25.35s` (subject locked, corridor recedes) | `vertigo_riser` + double heartbeat (`25.35s`) |
| 5 | `28.15–37.30s` | Childhood origin: word, silence, energy | Wide-Medium · Desaturated slate memory room | Child Maya hugs knees on bed edge: flinches upward at door sound shards, holds breath as clock freezes in `0.0 dB` silence, tracks shadow & floor ripples under door | Creeping push-in toward closed door | `clock_freeze` (`34.45s`) + `low_footstep_thud` (`35.72s`) |
| 6A | `37.30–43.05s` | Exhaustion of constant alertness (`2:14 AM`) | Medium · Night apartment sofa | Adult Maya slumps rubbing forehead (`9%` reserve), then jolts upright checking window as passing headlight sweeps blinds | Slow push-in (`1.0→1.12×`) | `whoosh_deep` (`37.22s`) |
| 6B | `43.05–47.20s` | Questioning intentions & bracing for impact | Medium-Full · Studio corridor | Maya walks left-to-right in full 2-leg stride past chatting coworkers, glancing over shoulder & pulling collar closed | Gimbal lateral tracking follow | `pop_forensic` scan brackets (`43.95s`) |
| 7 | `47.20–53.95s` | Held stillness & releasing past armor | Medium · Sunrise window | Static hold on `"truth:"`; Maya reaches across forearm, unclasps heavy iron survival bracers (dropping to floor), relaxes shoulders & opens palms to sunbeam | Static hold (`47.2–49.3s`) → rising pedestal push | `armor_drop` (`50.35s`) + D-major score turn |
| 8 | `53.95–59.58s` | Healing: Real Danger vs. Old Fear | Medium-Wide · Golden-hour park | Prefrontal-Amygdala emerald regulation calms brain as crimson `OLD FEAR` dissolves into gold motes; Maya exhales, touches sunbeam mote, and smiles warmly | Gentle crane pull-back & rise | `healing_chime` (`54.05s`) |

## Quick Commands
```bash
npm install
node render.js --preview   # Renders 2 credit-saving verification frames (preview_t17.png, preview_t57.png)
node render.js             # Full 1080x1920 30fps MP4 render (automated on GitHub Actions)
```
