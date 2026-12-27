import { beforeEach, expect, it, vi } from "vitest";
import { SITE_URL } from "@/lib/site";

let saved: Map<string, string>;
let cookieWrites: string[];
let scripts: { src?: string }[];
let sendStorageEvent: (event: { key: string | null }) => void;

// Both modules keep state, so every test loads them again
async function load(address = `${SITE_URL}/`) {
  vi.stubGlobal("location", new URL(address));
  return { ...(await import("./consent")), ...(await import("./google-analytics")) };
}

beforeEach(() => {
  vi.resetModules();
  vi.unstubAllGlobals();
  vi.stubGlobal("window", {});
  saved = new Map();
  cookieWrites = [];
  scripts = [];
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => saved.get(key) ?? null,
    setItem: (key: string, value: string) => saved.set(key, value),
  });
  vi.stubGlobal("addEventListener", (_: string, listener: typeof sendStorageEvent) => (sendStorageEvent = listener));
  vi.stubGlobal("removeEventListener", vi.fn());
  vi.stubGlobal("document", {
    createElement: () => ({}),
    head: { append: (script: object) => scripts.push(script) },
    set cookie(value: string) {
      cookieWrites.push(value);
    },
  });
});

it("asks until there is an answer and remembers it", async () => {
  const { getConsent, saveConsent, askForConsent } = await load();
  expect(getConsent()).toEqual({ choice: null, isAsking: true });

  saveConsent("denied");
  expect(getConsent()).toEqual({ choice: "denied", isAsking: false });
  expect(saved.get("ats-consent")).toBe("denied");

  askForConsent();
  expect(getConsent()).toEqual({ choice: "denied", isAsking: true });
});

it("follows a choice made in another tab", async () => {
  const { getConsent, saveConsent, subscribeToConsent } = await load();
  const listener = vi.fn();
  subscribeToConsent(listener);
  saveConsent("granted");

  saved.set("ats-consent", "denied");
  sendStorageEvent({ key: "ats-consent" });
  expect(getConsent().choice).toBe("denied");
  expect(listener).toHaveBeenCalledTimes(2);
});

it("still works when storage is blocked", async () => {
  vi.stubGlobal("localStorage", undefined);
  const { getConsent, saveConsent } = await load();
  saveConsent("granted");
  expect(getConsent()).toEqual({ choice: "granted", isAsking: false });
});

it("loads Google Analytics once, and only after consent", async () => {
  const { setAnalyticsEnabled } = await load();
  setAnalyticsEnabled(false);
  expect(scripts).toEqual([]);
  expect(window.gtag).toBeUndefined();

  setAnalyticsEnabled(true);
  setAnalyticsEnabled(true);
  expect(scripts).toHaveLength(1);
  expect(window["ga-disable-G-9NHKMPF2E1"]).toBe(false);
});

it("sends a fixed page title, because the real one can contain the name of the CV", async () => {
  const { setAnalyticsEnabled } = await load();
  setAnalyticsEnabled(true);
  const commands = window.dataLayer?.map((command) => Array.from(command as ArrayLike<unknown>));
  const set = commands?.findIndex(([name]) => name === "set") ?? -1;
  expect(commands?.[set]).toEqual(["set", { page_title: "ATS Checker" }]);
  expect(set).toBeLessThan(commands?.findIndex(([name]) => name === "config") ?? -1);
});

it("stops counting and deletes only its own cookies when consent is withdrawn", async () => {
  const { setAnalyticsEnabled } = await load();
  setAnalyticsEnabled(true);
  setAnalyticsEnabled(false);
  expect(window["ga-disable-G-9NHKMPF2E1"]).toBe(true);
  expect(cookieWrites).toEqual([
    "_ga=; max-age=0; path=/",
    `_ga=; max-age=0; path=/; domain=${new URL(SITE_URL).hostname}`,
    "_ga_9NHKMPF2E1=; max-age=0; path=/",
    `_ga_9NHKMPF2E1=; max-age=0; path=/; domain=${new URL(SITE_URL).hostname}`,
  ]);
});

it("does not count local copies of the site", async () => {
  const { setAnalyticsEnabled } = await load("http://localhost:3001/ats-checker/");
  setAnalyticsEnabled(true);
  expect(scripts).toEqual([]);
});

it("sends nothing from the CV with a scan", async () => {
  const { setAnalyticsEnabled, trackScan } = await load();
  const { analyzeCv } = await import("@/lib/analyzer");
  setAnalyticsEnabled(true);
  trackScan(analyzeCv({ text: "Ada Lane, React", file: { name: "Ada_Lane.pdf", extension: "pdf", size: 1 } }));

  const event = Array.from(window.dataLayer?.at(-1) as ArrayLike<unknown>);
  expect(event).toEqual(["event", "cv_analyzed", { file_type: "pdf", has_job_ad: false, score_band: expect.any(Number) }]);
});

it("does not count the preview of a draft, whose address is secret", async () => {
  const { setAnalyticsEnabled } = await load(`${SITE_URL}/blog/preview/abc/?token=secret`);
  setAnalyticsEnabled(true);
  expect(scripts).toHaveLength(0);
});
