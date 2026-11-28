import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Flip } from "gsap/Flip";

export default defineNuxtPlugin(() => {
  if (import.meta.client) {
    gsap.registerPlugin(ScrollTrigger, Flip);
  }

  return {
    provide: {
      gsap,
      ScrollTrigger,
      Flip,
    },
  };
});
