import { useReducedMotion } from "motion/react";

/** One feel for the whole app: quick, ease-out, no bounce. */
export const quick = { duration: 0.2, ease: "easeOut" } as const;

/** For things that push the page down. Starts gently, so the rows below do not jump. Same curve as Tailwind `ease-in-out`. */
export const push = { duration: 0.25, ease: [0.4, 0, 0.2, 1] } as const;

/** Opens and closes a block by height. Instant when the person asks for less motion. */
export const useCollapse = () => {
  const reduced = useReducedMotion();
  return {
    initial: { height: 0, opacity: 0 },
    animate: { height: "auto", opacity: 1 },
    exit: { height: 0, opacity: 0 },
    transition: reduced ? { duration: 0 } : push,
  } as const;
};
