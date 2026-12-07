import type { Metadata } from "next";
import { MockRunView } from "@/components/practice-test/MockRunView";

export const metadata: Metadata = { title: "Final Exam · Practice finals" };

export default async function FinalMockRunPage({ params }: { params: Promise<{ runId: string }> }) {
  const { runId } = await params;
  return <MockRunView prep="final" runId={runId} />;
}
