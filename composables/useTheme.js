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

  const applyDomTheme = (value) => {
    if (!import.meta.client) return;
    document.documentElement.setAttribute("data-theme", value);
    document.documentElement.classList.remove("light", "dark");
    document.documentElement.classList.add(value);
    localStorage.setItem("df_theme", value);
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

  const initTheme = () => {
    if (!import.meta.client) return;
    const current = getDomTheme();
    theme.value = current;
    applyDomTheme(current);
  };

  return {
    theme,
    setTheme,
    toggleTheme,
    initTheme,
  };
};
