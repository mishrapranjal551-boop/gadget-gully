import { useSyncExternalStore } from "react";

const never = () => () => {};
/** False until this page's scripts run. Buttons stay off until then, so an early click is never lost. */
export const useReady = () => useSyncExternalStore(never, () => true, () => false);
