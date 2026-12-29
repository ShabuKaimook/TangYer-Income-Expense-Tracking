import { useReducedMotion } from "motion/react";

/** One feel for the whole app: quick, ease-out, no bounce. */
export const quick = { duration: 0.2, ease: "easeOut" } as const;

/** Opens and closes a block by height. Instant when the person asks for less motion. */
export const useCollapse = () => {
  const reduced = useReducedMotion();
  return {
    initial: { height: 0, opacity: 0 },
    animate: { height: "auto", opacity: 1 },
    exit: { height: 0, opacity: 0 },
    transition: reduced ? { duration: 0 } : quick,
  } as const;
};
