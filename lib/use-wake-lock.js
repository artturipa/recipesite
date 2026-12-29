import { useEffect, useState } from "react";

// Keeps the screen on while "active" is true. Returns true when the browser really does so.
export function useWakeLock(active) {
  const [locked, setLocked] = useState(false);

  useEffect(() => {
    if (!active || !("wakeLock" in navigator)) return;
    let lock = null;
    let stopped = false;

    async function acquire() {
      if (document.visibilityState !== "visible" || (lock && !lock.released)) return;
      try {
        const next = await navigator.wakeLock.request("screen");
        if (stopped) return next.release();
        lock = next;
        setLocked(true);
        lock.addEventListener("release", () => setLocked(false));
      } catch {
        // For example a low battery. Cooking mode works without it.
        setLocked(false);
      }
    }

    acquire();
    // The browser releases the lock when the user visits another app.
    document.addEventListener("visibilitychange", acquire);
    return () => {
      stopped = true;
      document.removeEventListener("visibilitychange", acquire);
      lock?.release();
    };
  }, [active]);

  return locked;
}
