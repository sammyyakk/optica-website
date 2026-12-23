import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/Button";
import StatusScreen from "@/components/errors/StatusScreen";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <StatusScreen
      code="404"
      title="This light went somewhere else."
      actions={<ButtonLink href="/">Back to home</ButtonLink>}
    >
      The page you were looking for does not exist or has moved.
    </StatusScreen>
  );
}
