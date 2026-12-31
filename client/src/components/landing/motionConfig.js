// Shared calm clinical motion tokens for the MediConnect landing page.
// Uses smooth deceleration with zero bounce or overshoot.

export const CALM_EASE = [0.22, 1, 0.36, 1];
export const EXIT_EASE = [0.4, 0, 1, 1];

export const VIEWPORT_ONCE = {
  once: true,
  amount: 'some',
};

export const REVEAL_VARIANTS = {
  hidden: { opacity: 0, y: 14 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.58,
      delay,
      ease: CALM_EASE,
    },
  }),
};

export const STAGGER_CONTAINER = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.04,
    },
  },
};

export const STAGGER_ITEM = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.52,
      ease: CALM_EASE,
    },
  },
};
