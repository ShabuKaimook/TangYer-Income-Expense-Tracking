import { MotionGlobalConfig } from "motion/react";
import { useLayoutEffect, useRef } from "react";

/**
 * TransactionList slides new rows in, but rows from the next page must just be there.
 * `MotionConfig skipAnimations` cannot do this: Motion reads it once per row, so those rows would not close up when deleted either.
 * This runs before Motion starts the new rows, and lets go two frames later.
 */
export const useStillAppend = (pageCount: number) => {
  const shown = useRef(pageCount);
  useLayoutEffect(() => {
    const appended = shown.current > 0 && pageCount > shown.current;
    shown.current = pageCount;
    if (!appended) return;
    MotionGlobalConfig.skipAnimations = true;
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        MotionGlobalConfig.skipAnimations = false;
      });
    });
    return () => {
      cancelAnimationFrame(frame);
      MotionGlobalConfig.skipAnimations = false;
    };
  }, [pageCount]);
};
