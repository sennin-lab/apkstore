import { useSyncExternalStore } from "react";

function subscribe(cb: () => void) {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
}

const getSnapshot = () => location.hash || "#/";

export function useHash() {
  return useSyncExternalStore(subscribe, getSnapshot, () => "#/");
}
