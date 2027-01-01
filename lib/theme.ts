/** Light and dark: the switch itself, and the colours the canvas drawings need. */
const THEME_KEY = "theme";
export const THEME_EVENT = "themechange";

/** Runs before the first paint, so a saved dark theme never flashes light. */
export const themeScript = `try{if(localStorage.getItem("${THEME_KEY}")==="dark")document.documentElement.dataset.theme="dark"}catch(e){}`;

export const isDark = () => document.documentElement.dataset.theme === "dark";

/** Gives the phone's browser bar the page colour. */
export const syncBrowserBar = () =>
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", palette().bg);

export function setTheme(dark: boolean) {
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  try {
    localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
  } catch {
    // private browsing: the choice simply is not kept
  }
  syncBrowserBar();
  window.dispatchEvent(new Event(THEME_EVENT));
}

// colours are "r g b", ready for rgb(... / alpha); these mirror app/globals.css
const LIGHT = {
  ink: "17 17 20",
  accent: "75 71 214",
  spark: "139 92 246",
  bg: "#ffffff",
  surface: "#ffffff",
  border: "#e9e9ee",
  /** Front to back through the brain. */
  hues: ["14 148 222", "75 71 214", "139 92 246", "204 76 160"],
};
const DARK: typeof LIGHT = {
  ink: "240 240 248",
  accent: "147 141 255",
  spark: "190 145 255",
  bg: "#0c0b14",
  surface: "#191826",
  border: "#302e45",
  hues: ["56 189 248", "129 140 248", "180 146 255", "244 114 182"],
};

export const palette = () => (isDark() ? DARK : LIGHT);
