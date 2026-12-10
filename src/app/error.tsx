"use client";

import { useEffect } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import StatusScreen from "@/components/errors/StatusScreen";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <StatusScreen
      code="Error"
      title="Something broke the beam."
      actions={
        <>
          <Button onClick={reset}>Try again</Button>
          <ButtonLink href="/" variant="ghost">
            Back to home
          </ButtonLink>
        </>
      }
    >
      An unexpected error occurred. You can retry, or head back to the home page.
    </StatusScreen>
  );
}
