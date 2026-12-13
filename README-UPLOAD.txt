# NEXUS Drive — 3D Edition

This upload package replaces the existing 2D browser game with a Three.js 3D driving game.

## Upload
1. Open your GitHub repository.
2. Open the `web` folder.
3. Replace `index.html`, `style.css`, and `favicon.svg` with the files in this package's `web` folder.
4. Add `game3d.js` to the same `web` folder.
5. Commit the changes to `main`.
6. GitHub Actions should deploy the site automatically.

Keep `.github/workflows/pages.yml` unchanged. It already publishes the `web/` directory.

## Controls
- Arrow keys or WASD: steer and accelerate/brake
- Space: pause
- Mobile: use the four on-screen controls

## Technical notes
- Three.js is loaded from jsDelivr CDN; an internet connection is required.
- This is a lightweight 3D arcade driving foundation, not a full open-world simulator.
- Mobile graphics are deliberately conservative: antialiasing and dynamic shadows are disabled.
- Test on the target phone after deployment. Performance varies by browser and device.
