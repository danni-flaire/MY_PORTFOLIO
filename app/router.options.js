export default {
  scrollBehavior(to, _from, saved) {
    if (saved) return saved;
    if (to.hash) {
      const reduce = import.meta.client && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      return { el: to.hash, top: 80, behavior: reduce ? "auto" : "smooth" };
    }
    return { top: 0 };
  },
};
