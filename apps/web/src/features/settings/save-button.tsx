import { type ComponentProps, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";

/** A disabled button loses focus while it loads. This one takes it back, so keyboard users stay in place. */
export function SaveButton({ loading = false, ...props }: ComponentProps<typeof Button>) {
  const button = useRef<HTMLButtonElement>(null);
  const wasLoading = useRef(false);

  useEffect(() => {
    if (wasLoading.current && !loading && document.activeElement === document.body) button.current?.focus();
    wasLoading.current = loading;
  }, [loading]);

  return <Button ref={button} loading={loading} {...props} />;
}
