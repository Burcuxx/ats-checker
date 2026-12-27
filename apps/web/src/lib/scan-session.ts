import { useSyncExternalStore } from "react";
import type { AnalysisResult } from "@/lib/analyzer";

/** The last scan, so that no page asks for the CV and the job ad again. */
export type Scan = { result: AnalysisResult; jobAd: string };

type Session = {
  scan: Scan | null;
  /** The visitor agreed to send the CV text to the AI provider. */
  aiConsent: boolean;
};

const EMPTY: Session = { scan: null, aiConsent: false };

const listeners = new Set<() => void>();
/** Only in memory: a reload or closing the page clears it, so no CV is ever stored. */
let session = EMPTY;

function update(change: Partial<Session>) {
  session = { ...session, ...change };
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export const useSession = () =>
  useSyncExternalStore(
    subscribe,
    () => session,
    () => EMPTY,
  );

export const saveScan = (scan: Scan | null) => update({ scan });
export const giveAiConsent = () => update({ aiConsent: true });
