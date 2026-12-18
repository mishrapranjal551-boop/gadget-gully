import { useSyncExternalStore } from "react";

/** Lets the navbar search tell the phones page that new results are on their way. */
let searching = false;
const listeners = new Set<() => void>();
export function setSearching(next: boolean) { if (next !== searching) { searching = next; listeners.forEach((l) => l()); } }
export const useSearching = () => useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => searching, () => false);
