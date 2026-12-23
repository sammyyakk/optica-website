import type { Metadata } from "next";
import Stage from "@/components/stage/Stage";

// For the big screen at events. Linked from nowhere on purpose.
export const metadata: Metadata = {
  title: "Stage",
  robots: { index: false, follow: false },
};

export default function StagePage() {
  return <Stage />;
}
