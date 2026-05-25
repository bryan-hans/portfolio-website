import { type Transition, type Variants } from "framer-motion";

export const ease = [0.22, 1, 0.36, 1] as const;

export const spring: Transition = {
  type: "spring",
  stiffness: 110,
  damping: 18,
  mass: 0.85,
};

export const springSnappy: Transition = {
  type: "spring",
  stiffness: 220,
  damping: 22,
};

export const springBouncy: Transition = {
  type: "spring",
  stiffness: 380,
  damping: 18,
};

export const defaultViewport = {
  once: true,
  margin: "-12% 0px -8% 0px",
  amount: 0.2,
} as const;

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0 },
};

export const fadeUpSpring: Variants = {
  hidden: { opacity: 0, y: 52, filter: "blur(10px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: spring,
  },
};

export const fadeUpLite: Variants = {
  hidden: { opacity: 0, y: 32 },
  visible: { opacity: 1, y: 0, transition: spring },
};

export const slideInLeft: Variants = {
  hidden: { opacity: 0, x: -48, filter: "blur(8px)" },
  visible: {
    opacity: 1,
    x: 0,
    filter: "blur(0px)",
    transition: spring,
  },
};

export const slideInRight: Variants = {
  hidden: { opacity: 0, x: 56, filter: "blur(8px)" },
  visible: {
    opacity: 1,
    x: 0,
    filter: "blur(0px)",
    transition: spring,
  },
};

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.88, filter: "blur(6px)" },
  visible: {
    opacity: 1,
    scale: 1,
    filter: "blur(0px)",
    transition: spring,
  },
};

export const lineGrow: Variants = {
  hidden: { scaleX: 0, opacity: 0 },
  visible: {
    scaleX: 1,
    opacity: 1,
    transition: { duration: 0.75, ease },
  },
};

export const popIn: Variants = {
  hidden: { opacity: 0, scale: 0.72, y: 16 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: springBouncy,
  },
};

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

export const stagger = (delay = 0.08): Variants => ({
  hidden: {},
  visible: {
    transition: { staggerChildren: delay, delayChildren: 0.06 },
  },
});

export const staggerSpring = (delay = 0.1, delayChildren = 0.08): Variants => ({
  hidden: {},
  visible: {
    transition: { staggerChildren: delay, delayChildren },
  },
});

export function motionVariants(reduce: boolean | null) {
  if (reduce) {
    return {
      enter: fadeUp,
      enterLite: fadeUp,
      fromLeft: fadeUp,
      fromRight: fadeUp,
      scale: fadeUp,
      pop: fadeUp,
      line: fadeIn,
      stagger: stagger(0.08),
      staggerSpring: stagger(0.08),
    };
  }
  return {
    enter: fadeUpSpring,
    enterLite: fadeUpLite,
    fromLeft: slideInLeft,
    fromRight: slideInRight,
    scale: scaleIn,
    pop: popIn,
    line: lineGrow,
    stagger: stagger(0.1),
    staggerSpring: staggerSpring(0.12, 0.08),
  };
}
