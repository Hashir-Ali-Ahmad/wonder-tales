# Synthwave Brick Breaker — DO NOT REBUILD WITHOUT READING THIS

This folder contains a pre-built Vite/Three.js bundle. **Three of the
files have local hand-edits that will be wiped by any rebuild:**

| File | What was changed | Why |
|---|---|---|
| `assets/index-BTAyCdZ0.js` | Patched one line of the render loop to expose `window.__wtPaddle`, `window.__wtBound`, `window.__wtInput`, and honour `window.__wtTargetX` for direct-position control | Cursor-tracking shim ([wt-controls.js](./wt-controls.js)) writes the target X each frame so the paddle teleports under the finger / cursor instead of crawling at the game's fixed key-driven speed |
| `wt-responsive.css` | New file — responsive overrides for phone viewports | Title overflowed, controls were too big, start screen too padded |
| `wt-controls.js` | New file — pointer-drag → `__wtTargetX` writer | Mobile touch + desktop mouse drag didn't work in the upstream build |

`index.html` was also edited to `<link>` the responsive CSS and `<script defer>` the controls shim — those tags reference the new files above.

## If you rebuild the game

1. **The hash in the JS filename will change** (`index-BTAyCdZ0.js` → `index-NEWHASH.js`). The patch is byte-replaced into that exact file; a rebuild produces a new file and the patch is gone.
2. **The render-loop edit will need to be re-applied.** Search the new minified bundle for the pattern that updates `paddle.position.x` based on the left/right input flags — it'll look something like:
   ```js
   De.Left&&(Yn.position.x=Math.max(Yn.position.x-wc*t,-e)),De.Right&&(...)
   ```
   (variable names will be different — they're minifier-generated and re-randomised on each build).

   Prepend:
   ```js
   (window.__wtPaddle=Yn,window.__wtBound=e,window.__wtInput=De),
   window.__wtTargetX!=null
     ?(Yn.position.x=Math.max(-e,Math.min(e,window.__wtTargetX)))
     :(/* the original two lines unchanged */)
   ```

3. **Or — better — fork the bundle's source** and add the cursor-tracking + responsive layout natively, then ship that. The current setup is a stopgap, not a permanent architecture.

## If you swap the game out for one of our own React games

Delete this whole folder, remove the entry from [`app/child/games/page.tsx`](../../../app/child/games/page.tsx), and the route at [`app/child/games/brick-breaker/page.tsx`](../../../app/child/games/brick-breaker/page.tsx). The new natively-built games (Word Race, Pop the Bubble, Maze Runner) live in [`components/games/`](../../../components/games/) and integrate cleanly with `JuiceLayer`.
