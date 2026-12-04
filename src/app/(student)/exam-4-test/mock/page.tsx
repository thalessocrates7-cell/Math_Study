import type { Metadata } from "next";
import { MockStartView } from "@/components/practice-test/MockStartView";

export const metadata: Metadata = { title: "Mock exam" };

export default function MockStartPage() {
  return <MockStartView prep="exam4" />;
}
