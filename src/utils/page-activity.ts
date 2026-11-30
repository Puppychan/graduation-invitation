import { useSyncExternalStore } from "react";

// Active = tab visible AND not blurred (other tab or app in front). Starts
// focused: iframes and DevTools report no focus at load but must still render.
let focused = true;
const listeners = new Set<() => void>();

const isActive = () => focused && document.visibilityState === "visible";

function notify() {
  document.documentElement.toggleAttribute("data-page-inactive", !isActive());
  listeners.forEach((listener) => listener());
}

const onFocus = () => {
  focused = true;
  notify();
};
const onBlur = () => {
  focused = false;
  notify();
};

function subscribe(listener: () => void) {
  if (listeners.size === 0) {
    window.addEventListener("focus", onFocus);
    window.addEventListener("blur", onBlur);
    window.addEventListener("pageshow", notify);
    window.addEventListener("pagehide", notify);
    document.addEventListener("visibilitychange", notify);
    notify();
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("pageshow", notify);
      window.removeEventListener("pagehide", notify);
      document.removeEventListener("visibilitychange", notify);
    }
  };
}

export function usePageActive(): boolean {
  return useSyncExternalStore(subscribe, isActive, () => true);
}
