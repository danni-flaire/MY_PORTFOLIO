import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Flip } from "gsap/Flip";

export default defineNuxtPlugin(() => {
  gsap.registerPlugin(ScrollTrigger, Flip);

  /* Pause all GSAP when tab is hidden */
  if (typeof document !== "undefined") {
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        gsap.globalTimeline.pause();
      } else {
        gsap.globalTimeline.resume();
      }
    });
  }

  return { provide: { gsap, Flip } };
});
