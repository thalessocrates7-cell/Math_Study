import type { Metadata } from "next";
import { MockRunView } from "@/components/practice-test/MockRunView";

export const metadata: Metadata = { title: "Mock exam" };

export default async function MockRunPage({ params }: { params: Promise<{ runId: string }> }) {
  const { runId } = await params;
  return <MockRunView prep="exam4" runId={runId} />;
}
