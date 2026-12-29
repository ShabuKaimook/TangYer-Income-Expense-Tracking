import { useEffect, useRef } from "react";

/** Put this inside a sheet. Runs once the sheet has fully slid away and tried to give focus back. */
export const AfterClose = ({ run }: { run: () => void }) => {
  const latest = useRef(run);
  const mounted = useRef(false);
  useEffect(() => {
    latest.current = run;
  });
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      // Strict Mode unmounts and mounts again at once. That is not a close.
      setTimeout(() => !mounted.current && latest.current());
    };
  }, []);
  return null;
};
