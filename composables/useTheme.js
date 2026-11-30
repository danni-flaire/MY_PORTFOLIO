export const useTheme = () => {
  const getDomTheme = () => {
    if (!import.meta.client) return "dark";
    const attr = document.documentElement.getAttribute("data-theme");
    if (attr === "light" || attr === "dark") return attr;
    const stored = localStorage.getItem("df_theme");
    if (stored === "light" || stored === "dark") return stored;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  };

  const theme = useState("theme", () => getDomTheme());

  // Browser chrome (mobile address bar) should match the page background.
  const syncThemeColor = (value) => {
    if (!import.meta.client) return;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", value === "light" ? "#fbfbfa" : "#000000");
  };

  const applyDomTheme = (value) => {
    if (!import.meta.client) return;
    document.documentElement.setAttribute("data-theme", value);
    document.documentElement.classList.remove("light", "dark");
    document.documentElement.classList.add(value);
    localStorage.setItem("df_theme", value);
    syncThemeColor(value);
    window.dispatchEvent(
      new CustomEvent("theme-change", { detail: { theme: value } }),
    );
  };

  const setTheme = (newTheme) => {
    const chosenTheme = newTheme === "light" ? "light" : "dark";
    theme.value = chosenTheme;
    applyDomTheme(chosenTheme);
  };

  const toggleTheme = () => {
    const current = import.meta.client ? getDomTheme() : theme.value;
    const nextTheme = current === "dark" ? "light" : "dark";
    setTheme(nextTheme);
  };

  // Module-level flag: every component that calls useTheme() would otherwise
  // attach its own "theme-change" listener and re-apply the DOM theme.
  let listening = false;

  const initTheme = () => {
    if (!import.meta.client) return;
    const current = getDomTheme();
    theme.value = current;
    applyDomTheme(current);

    if (listening) return;
    listening = true;

    // Keep the shared state in sync with toggles made anywhere else on the
    // page (e.g. the inline head script or a second header instance).
    window.addEventListener("theme-change", (e) => {
      if (e?.detail?.theme && e.detail.theme !== theme.value) {
        theme.value = e.detail.theme;
      }
    });
  };

  return {
    theme,
    setTheme,
    toggleTheme,
    initTheme,
  };
};
