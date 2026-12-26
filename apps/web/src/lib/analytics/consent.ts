export type ConsentChoice = "granted" | "denied";

type ConsentState = {
  /** Null until the visitor chooses. */
  choice: ConsentChoice | null;
  isAsking: boolean;
};

/** Also used by the site before December 2026, so earlier choices still count. */
const STORAGE_KEY = "ats-consent";

const listeners = new Set<() => void>();
let state: ConsentState | null = null;

function readSavedState(): ConsentState {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(STORAGE_KEY);
  } catch {
    // Storage can be blocked. The choice then lasts until the page is closed.
  }
  const choice = saved === "granted" || saved === "denied" ? saved : null;
  return { choice, isAsking: choice === null };
}

function update(next: ConsentState) {
  state = next;
  listeners.forEach((listener) => listener());
}

function handleStorage({ key }: StorageEvent) {
  // The key is null when all data of the site was cleared
  if (key === STORAGE_KEY || key === null) update(readSavedState());
}

/** For useSyncExternalStore. A choice made in another tab counts here too. */
export function subscribeToConsent(listener: () => void) {
  if (listeners.size === 0) addEventListener("storage", handleStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) removeEventListener("storage", handleStorage);
  };
}

export const getConsent = () => (state ??= readSavedState());

const SERVER_STATE: ConsentState = { choice: null, isAsking: false };
export const getServerConsent = () => SERVER_STATE;

export function saveConsent(choice: ConsentChoice) {
  try {
    localStorage.setItem(STORAGE_KEY, choice);
  } catch {
    // See readSavedState
  }
  update({ choice, isAsking: false });
}

/** Opens the question again, so that the choice can be changed at any time. */
export const askForConsent = () => update({ ...getConsent(), isAsking: true });
