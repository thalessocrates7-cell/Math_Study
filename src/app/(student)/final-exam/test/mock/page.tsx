import type { Metadata } from "next";
import { MockStartView } from "@/components/practice-test/MockStartView";

export const metadata: Metadata = { title: "Final Exam · Practice finals" };

export default function FinalMockStartPage() {
  return <MockStartView prep="final" />;
}
