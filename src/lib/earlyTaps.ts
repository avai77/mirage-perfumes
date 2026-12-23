/**
 * TAPS BEFORE THE SITE IS READY
 * ------------------------------------------------------------------
 * On a slow phone the finished page is visible a few seconds before its
 * buttons work. A tiny script in index.html remembers buttons pressed in that
 * time (and shows them as pressed). This presses them again for real.
 */
declare global {
  interface Window {
    /** Buttons pressed early, by their label. Set in index.html. */
    __early?: { taps: string[]; stop: () => void };
  }
}

export function replayEarlyTaps() {
  const early = window.__early;
  if (!early) return;
  early.stop();
  for (const label of early.taps) {
    const button = [...document.querySelectorAll<HTMLButtonElement>('#root button')].find(
      (b) => (b.getAttribute('aria-label') ?? b.textContent) === label,
    );
    button?.click();
  }
  delete window.__early;
}
