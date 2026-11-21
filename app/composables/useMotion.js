export function useReveal(root) {
  const tweens = [];

  onMounted(() => {
    if (document.documentElement.classList.contains("reduce")) return;
    const { $gsap } = useNuxtApp();
    const scope = root.value;
    if (!scope || !$gsap) return;

    const immediate = scope.querySelectorAll("[data-reveal]");
    if (immediate.length) {
      tweens.push(
        $gsap.to(immediate, {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.045,
          ease: "power2.out",
          delay: 0.02,
        }),
      );
    }

    scope.querySelectorAll("[data-reveal-scroll]").forEach((element) => {
      tweens.push(
        $gsap.to(element, {
          opacity: 1,
          y: 0,
          duration: 0.65,
          ease: "power2.out",
          scrollTrigger: { trigger: element, start: "top 92%" },
        }),
      );
    });
  });

  onBeforeUnmount(() => {
    tweens.forEach((tween) => {
      tween.scrollTrigger?.kill();
      tween.kill();
    });
  });
}
