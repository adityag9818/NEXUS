# NEXUS Ultimate Open World — browser game prototype

This version expands the original starter with a set of lightweight GTA-inspired sandbox systems.

## Included
- Procedural low-poly city blocks and nearby chunk streaming
- Third-person on-foot movement and running
- Enterable traffic vehicles and arcade driving
- Ambient pedestrian movement and panic reactions
- Police pursuit with a 0–5 wanted level and health/busted loop
- Mission objective and reward loop
- Non-graphic stun-pulse action
- Simple safehouse interaction near buildings
- Cash pickups, HUD, minimap, mobile touch controls
- Local save/load (K to save, L to load)
- Daylight movement

## Deploy to GitHub Pages
Copy all files inside `web/` into your repository's `web/` folder, replacing the previous files. Keep the existing GitHub Actions Pages workflow that publishes `web/`. Commit to `main`.

## Controls
Desktop: WASD/arrows move, Shift run, E interact/enter/exit, F action, Space brake, M start mission, K save, L load.
Mobile: directional pad and RUN / ENTER / ACTION / BRAKE buttons.

## Honest limitations
This is an original, lightweight browser sandbox prototype, not a complete GTA-scale production. "All" major systems are represented as basic prototypes, not finished AAA implementations:
- Traffic is scripted rather than a full road-network AI.
- Pedestrians use lightweight wandering rather than complex schedules or dialogue.
- Police pursuit is simple steering, not tactical police AI.
- Missions currently use a single reach-the-marker objective.
- Safehouse is a basic interaction state, not a fully modelled interior.
- Action is a non-graphic stun pulse; there is no weapon inventory or realistic combat.
- No multiplayer, voice acting, cinematic story, real-world map, advanced physics, or server-side accounts.

## Performance
Low-poly meshes, no real-time shadows, capped pixel ratio and nearby chunk streaming reduce load. Performance still depends on browser, thermal state, battery mode and device. Three.js loads from jsDelivr, so internet is required. Test on the target phone before adding more systems.
