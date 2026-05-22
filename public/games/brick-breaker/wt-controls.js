/*
 * WonderTales drag-control shim — direct paddle position tracking.
 *
 * The bundled game's render loop has been patched to expose two
 * window globals each frame:
 *
 *   window.__wtPaddle  — the paddle Three.js mesh (read its position)
 *   window.__wtBound   — half-width clamp (paddle.x ∈ [-bound, +bound])
 *
 * and to honour a third when set:
 *
 *   window.__wtTargetX — when not null, the render loop forces the
 *                        paddle to this exact X every frame (clamped).
 *                        When null, the game falls back to the normal
 *                        keyboard / on-screen-button input flags.
 *
 * This shim listens for pointer events on the canvas and sets
 * __wtTargetX to a value computed from the pointer's horizontal
 * position, mapped linearly into the playfield's world-x range. The
 * result is the paddle sitting under the kid's finger / cursor in
 * real time — no inertia, no lag.
 *
 * On pointer release we clear __wtTargetX so arrow keys / A/D /
 * on-screen ◀ ▶ buttons remain useful as alternative inputs.
 */
(function () {
  "use strict";

  function ready(fn) {
    if (document.readyState !== "loading") {
      fn();
    } else {
      document.addEventListener("DOMContentLoaded", fn);
    }
  }

  ready(init);

  function init() {
    const canvas = document.getElementById("game-canvas");
    if (!canvas) {
      setTimeout(init, 200);
      return;
    }

    let dragging = false;

    // Convert a pointer event's clientX into a world-space x for the
    // paddle. The playfield is rendered to the full canvas width, so a
    // linear map from [0, canvasWidth] → [-bound, +bound] places the
    // paddle exactly under the finger.
    function pointerToWorldX(e) {
      const bound = window.__wtBound;
      if (typeof bound !== "number") return null;
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0) return null;
      const t = (e.clientX - rect.left) / rect.width; // 0..1
      const clampedT = Math.max(0, Math.min(1, t));
      // Map 0..1 → -bound..+bound. Clamp happens again inside the game
      // loop, so a tiny over-shoot here is harmless.
      return (clampedT - 0.5) * 2 * bound;
    }

    function isOnUiOverlay(target) {
      if (!target || !target.closest) return false;
      return !!(
        target.closest("#controls") ||
        target.closest("#start-screen") ||
        target.closest("#game-over") ||
        target.closest("#game-win") ||
        target.closest("#hud")
      );
    }

    function onPointerDown(e) {
      if (isOnUiOverlay(e.target)) return;
      if (e.button !== undefined && e.button !== 0) return;
      // If the game hasn't started yet __wtPaddle won't exist — don't
      // engage; the kid is likely tapping the START GAME button.
      if (!window.__wtPaddle) return;

      dragging = true;
      const x = pointerToWorldX(e);
      if (x !== null) window.__wtTargetX = x;
      canvas.classList.add("wt-dragging");
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch (_) {}
    }

    function onPointerMove(e) {
      if (!dragging) return;
      const x = pointerToWorldX(e);
      if (x !== null) window.__wtTargetX = x;
    }

    function release(e) {
      if (!dragging) return;
      dragging = false;
      window.__wtTargetX = null;
      canvas.classList.remove("wt-dragging");
      try {
        if (e && e.pointerId !== undefined) {
          canvas.releasePointerCapture(e.pointerId);
        }
      } catch (_) {}
    }

    canvas.addEventListener("pointerdown", onPointerDown, { passive: true });
    canvas.addEventListener("pointermove", onPointerMove, { passive: true });
    canvas.addEventListener("pointerup", release, { passive: true });
    canvas.addEventListener("pointercancel", release, { passive: true });
    canvas.addEventListener("pointerleave", release, { passive: true });

    // Safety nets — if the kid switches tabs or the window blurs while
    // dragging, drop the override so the paddle doesn't lock to a
    // stale x while keyboard input is happening.
    window.addEventListener("blur", function () { release(null); });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) release(null);
    });
  }
})();
