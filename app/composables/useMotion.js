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
          duration: 0.8,
          stagger: 0.06,
          ease: "power3.out",
          delay: 0.05,
        })
      );
    }

    scope.querySelectorAll("[data-reveal-scroll]").forEach((el) => {
      tweens.push(
        $gsap.to(el, {
          opacity: 1,
          y: 0,
          duration: 0.7,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 90%" },
        })
      );
    });
  });

  onBeforeUnmount(() => {
    tweens.forEach((tw) => {
      tw.scrollTrigger?.kill();
      tw.kill();
    });
  });
}

export function useHeroAnimation() {
  const timeline = ref(null);

  function play(container) {
    if (document.documentElement.classList.contains("reduce")) return;
    const { $gsap } = useNuxtApp();
    if (!$gsap || !container) return;

    const tl = $gsap.timeline({ defaults: { ease: "power3.out" } });

    /* Name characters */
    const nameChars = container.querySelectorAll(".hero-char");
    if (nameChars.length) {
      $gsap.set(nameChars, { opacity: 0, y: 60, rotateX: -40 });
      tl.to(nameChars, {
        opacity: 1,
        y: 0,
        rotateX: 0,
        duration: 0.9,
        stagger: 0.03,
        ease: "power4.out",
      }, 0.2);
    }

    /* Title */
    const title = container.querySelector(".hero__title");
    if (title) {
      $gsap.set(title, { opacity: 0, y: 30 });
      tl.to(title, { opacity: 0.6, y: 0, duration: 0.7 }, 0.6);
    }

    /* Bio */
    const bio = container.querySelector(".hero__bio");
    if (bio) {
      $gsap.set(bio, { opacity: 0, y: 20 });
      tl.to(bio, { opacity: 0.6, y: 0, duration: 0.6 }, 0.8);
    }

    /* Actions */
    const actions = container.querySelector(".hero__actions");
    if (actions) {
      $gsap.set(actions, { opacity: 0, y: 15 });
      tl.to(actions, { opacity: 1, y: 0, duration: 0.5 }, 0.95);
    }

    /* Status terminal */
    const terminal = container.querySelector(".status-terminal");
    if (terminal) {
      $gsap.set(terminal, { opacity: 0, x: 20 });
      tl.to(terminal, { opacity: 1, x: 0, duration: 0.6 }, 1);
    }

    /* Availability */
    const avail = container.querySelector(".hero__availability");
    if (avail) {
      $gsap.set(avail, { opacity: 0 });
      tl.to(avail, { opacity: 1, duration: 0.5 }, 1.1);
    }

    /* Scroll indicator */
    const scroll = container.querySelector(".scroll-indicator");
    if (scroll) {
      $gsap.set(scroll, { opacity: 0 });
      tl.to(scroll, { opacity: 0.4, duration: 0.5 }, 1.3);
    }

    timeline.value = tl;
  }

  onBeforeUnmount(() => {
    timeline.value?.kill();
  });

  return { play };
}
