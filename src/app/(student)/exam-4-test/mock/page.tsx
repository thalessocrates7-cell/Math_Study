import type { Metadata } from "next";
import { MockStartView } from "@/components/exam4/MockStartView";

export const metadata: Metadata = { title: "Mock exam" };

export default function MockStartPage() {
  return <MockStartView />;
}
