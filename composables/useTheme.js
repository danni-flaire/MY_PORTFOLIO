export const useTheme = () => {
  const theme = useState("theme", () => "dark");

  // The inline head script has already chosen the theme before hydration.
  // Sync state to it so the toggle icon and label match on the first paint.
  if (import.meta.client) {
    const current = document.documentElement.getAttribute("data-theme");
    if (current === "light" || current === "dark") theme.value = current;
  }

  const setTheme = (newTheme) => {
    theme.value = newTheme;
    if (import.meta.client) {
      localStorage.setItem("df_theme", newTheme);
      document.documentElement.setAttribute("data-theme", newTheme);
      document.documentElement.classList.remove("light", "dark");
      document.documentElement.classList.add(newTheme);
      window.dispatchEvent(
        new CustomEvent("theme-change", { detail: { theme: newTheme } }),
      );
    }
  };

  const toggleTheme = () => {
    setTheme(theme.value === "dark" ? "light" : "dark");
  };

  const initTheme = () => {
    if (!import.meta.client) return;
    const stored = localStorage.getItem("df_theme");
    if (stored === "light" || stored === "dark") {
      setTheme(stored);
    } else {
      const prefersDark = window.matchMedia(
        "(prefers-color-scheme: dark)",
      ).matches;
      setTheme(prefersDark ? "dark" : "light");
    }
  };

  return {
    theme,
    setTheme,
    toggleTheme,
    initTheme,
  };
};
