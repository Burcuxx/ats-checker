export const THEMES = ["system", "light", "dark"] as const;
export type Theme = (typeof THEMES)[number];

const STORAGE_KEY = "ats-theme";

/** Runs before the first paint, so the page never flashes in the wrong theme. */
export const themeScript = `try{const t=localStorage.getItem("${STORAGE_KEY}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch{}`;

/** Reads the theme from the page, not from storage: another tab may have saved a different one. */
export function readCurrentTheme(): Theme {
  const current = document.documentElement.dataset.theme;
  return THEMES.find((theme) => theme === current) ?? "system";
}

export function applyTheme(theme: Theme) {
  if (theme === "system") delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Storage can be blocked. The theme then lasts until the page is closed.
  }
}
