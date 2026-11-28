import { gsap } from 'gsap';

export const useMotion = () => {
  const isReduced = () => {
    if (!import.meta.client) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  };

  const fadeIn = (element, options = {}) => {
    if (!import.meta.client || !element || isReduced()) return;
    return gsap.from(element, {
      opacity: 0,
      y: options.y || 16,
      duration: options.duration || 0.6,
      ease: 'power2.out',
      delay: options.delay || 0,
      ...options,
    });
  };

  const staggerList = (elements, options = {}) => {
    if (!import.meta.client || !elements || isReduced()) return;
    return gsap.from(elements, {
      opacity: 0,
      y: options.y || 20,
      duration: options.duration || 0.5,
      stagger: options.stagger || 0.08,
      ease: 'power2.out',
      delay: options.delay || 0,
      ...options,
    });
  };

  return {
    fadeIn,
    staggerList,
    isReduced,
  };
};
