const THEME_KEY = "theme";
const LIGHT = "light";
const DARK = "dark";

function getPreferredTheme(): string {
  const stored = localStorage.getItem(THEME_KEY);
  return stored === DARK ? DARK : LIGHT;
}

// Reuse the value already set by the inline FOUC-prevention script if available.
let themeValue: string =
  (window as unknown as { __theme?: { value: string } }).__theme?.value ??
  getPreferredTheme();

function persist(): void {
  localStorage.setItem(THEME_KEY, themeValue);
  reflect();
}

function reflect(): void {
  const root = document.firstElementChild;
  root?.setAttribute("data-theme", themeValue);
  root?.classList.toggle("dark", themeValue === DARK);
  const button = document.querySelector("#theme-btn");
  button?.setAttribute(
    "aria-label",
    `Switch to ${themeValue === DARK ? LIGHT : DARK} mode`
  );

  // Fill <meta name="theme-color"> with the computed background colour so
  // Android's browser chrome matches the page background.
  const bg = window.getComputedStyle(document.body).backgroundColor;
  document
    .querySelector("meta[name='theme-color']")
    ?.setAttribute("content", bg);
}

function setup(): void {
  reflect();
  document.querySelector("#theme-btn")?.addEventListener("click", () => {
    themeValue = themeValue === LIGHT ? DARK : LIGHT;
    persist();
  });
}

setup();

// Re-run after View Transitions navigation.
document.addEventListener("astro:after-swap", setup);

// Apply the current theme to the incoming document before it is displayed.
// This preserves the palette during client-side navigation, including Back/Forward.
document.addEventListener("astro:before-swap", event => {
  const next = (event as { newDocument: Document }).newDocument;
  next.documentElement.setAttribute("data-theme", themeValue);
  next.documentElement.classList.toggle("dark", themeValue === DARK);
  const color = document
    .querySelector("meta[name='theme-color']")
    ?.getAttribute("content");
  if (color)
    next
      .querySelector("meta[name='theme-color']")
      ?.setAttribute("content", color);
});
