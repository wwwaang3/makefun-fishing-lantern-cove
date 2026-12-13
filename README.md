[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/wwwaang3/makefun-fishing-lantern-cove/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/wwwaang3/makefun-fishing-lantern-cove/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

# Lantern Cove

**Lantern Cove** is an original, painterly HTML5 coastal fishing game built with pure static ES modules and zero external dependencies or network requests. Sail a weathered cedar skiff across four distinct coastal waters from misty pine shallows at dawn to glowing moonlit trenches, read each species' surge-and-rest fight cadence instead of mashing, record your haul in an illustrated catch logbook, and outfit your tackle at the Harbor Shop.

## Highlights & Mechanics

- **Four Coastal Spots (`[1]`–`[4]`)**:
  1. **Misty Pine Shallows** (`0–8m`): Gentle gravel shelves, drifting pondweeds, brook trout, sun-perch, and ember koi.
  2. **Lantern Pier Reef** (`0–14m`): Timber pilings, barnacled stone ledges, silver mackerel, crimson snapper, and ghost eels.
  3. **Golden Kelp Drop** (`0–22m`): Tall swaying kelp forests along a sunlit shelf frequented by barracuda, tiger muskie, and cobalt sword-marlin.
  4. **Abyssal Moon Trench** (`0–32m`): Deep volcanic drop-offs bathed in bioluminescent plankton, home to moonscale sturgeon, amethyst lantern anglers, and sovereign golden coelacanth.
- **Four Times of Day (`[T]`)**: `Dawn (06:15)`, `Midday (11:30)`, `Golden Hour (17:40)`, and `Moonlit Night (22:10)` shift sky/water lighting, lighthouse lantern glow, wildlife ambiance, and species bite weights.
- **Tackle & Harbor Outfitter (`[S]`)**:
  - **3 Rods**: *Willow Fly Rod*, *Split-Cane Surf Rod*, *Carbon Deep-Sea Rod* — alter cast reach, bend stiffness, and hook control.
  - **3 Lines**: *Monofilament 8lb*, *Braided Silk 22lb*, *Titanium Leader 45lb* — expand breaking tension margins for heavy species.
  - **4 Lures**: *Topwater Hopper*, *Silver Minnow Plug*, *Heavy Brass Jig*, *Glow Squid Spoon* — alter sink rate, target depth band, and attraction radius.
- **Read-Not-Mash Catch Physics**:
  - Hold `[Space]` or Left Mouse to charge a visible parabolic cast arc and release to cast.
  - Watch approaching fish inspect the lure; react during the **Bite Strike** ripple/splash (`[Space]` or Click) to set the hook.
  - During the fight, read the fish's wake and rod strain: **ease off** (release reel, lean opposite with `[A]`/`[D]`) while the fish is **SURGING**, and **reel steadily** while **TIRED / RESTING** to drain stamina without snapping your line.
- **Catch Scale Plaquette & Dual-Page Harbor Logbook (`[L]`)**: Weigh and measure each landed species (`Keep` or `Release`), track your `12`-species illustrated checklist, inspect today's haul worth, and purchase upgraded gear.

## Controls

| Action | Input |
| :--- | :--- |
| Cast / Set Hook / Reel | `Space` or `Left Mouse` (hold to charge cast & reel; tap on bite) |
| Lean Rod Left / Right | `A` / `D` or `Left` / `Right` Arrow |
| Switch Fishing Spot | `1`, `2`, `3`, `4` (or click spot pills) |
| Advance Time / Next Day | `T` (or click time badge) |
| Open Catch Logbook | `L` |
| Open Harbor Outfitter Shop | `S` |
| Toggle Web Audio Synth | `M` (or top Audio pill) |
| Close Modal / Cancel | `Esc` |

## Architecture

All client code lives in `game/` as modular ES modules with single clear responsibilities:

- `game/index.html` & `game/styles.css` — Full-bleed `1280x720` canvas shell, slim sky ribbon HUD, Catch Scale Plaquette, and Dual-Page Logbook/Shop modal.
- `game/src/main.js` — `LanternCoveApp` fixed-timestep 60 Hz simulation loop, deterministic `?seed=` PRNG, state transitions, and state telemetry snapshot.
- `game/src/world-spots.js` — Coastal spot definitions, depth contours, terrain geometry, and four time-of-day atmospheric palettes.
- `game/src/fish-species.js` — 12 original species definitions with biological weights/lengths, preferred spots/times/depths/lures, coin values, and fight surge profiles.
- `game/src/fish-painter.js` — Multi-layered anatomical Canvas 2D species illustrator for underwater rendering, scale plaquettes, and logbook thumbnails.
- `game/src/gear-shop.js` — Rods, lines, and lures specifications, cast/sink/strength modifiers, and Harbor Outfitter economy.
- `game/src/fishing-physics.js` — Cast trajectory, lure buoyancy/sink physics, ambient fish inspection/bite AI, tension/stamina fight mechanics, and landing logic.
- `game/src/sky-scenery.js` — Painterly horizon sky, shimmering sun/moon reflection path, distant pine cove, lighthouse lantern pier, gulls/fireflies, cedar skiff, and flexing rod.
- `game/src/water-renderer.js` — Split-horizon cutaway water surface, volumetric light shafts, swaying kelp, boulders, suspended bubbles/plankton, taut catenary line, and fighting fish wakes.
- `game/src/hud-logbook.js` — Slim sky-only HUD bar, compact boatside fight gauge, Catch Scale Plaquette, and Dual-Page Illuminated Logbook & Shop renderer.
- `game/src/input-controller.js` — Unified keyboard and pointer input handling.
- `game/src/audio-synth.js` — Pure offline Web Audio API procedural soundscapes and tactile fishing SFX.

## Local Run & Dossier Packaging

```bash
# Play locally at http://127.0.0.1:8080
node serve.ts

# Package deterministic dossier into ./out
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
