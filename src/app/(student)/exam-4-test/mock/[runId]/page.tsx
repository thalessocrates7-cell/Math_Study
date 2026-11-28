import type { Metadata } from "next";
import { MockRunView } from "@/components/exam4/MockRunView";

export const metadata: Metadata = { title: "Mock exam" };

export default async function MockRunPage({ params }: { params: Promise<{ runId: string }> }) {
  const { runId } = await params;
  return <MockRunView runId={runId} />;
}
