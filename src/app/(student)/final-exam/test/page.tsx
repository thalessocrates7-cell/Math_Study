import type { Metadata } from "next";
import { TestHubView } from "@/components/practice-test/TestHubView";

export const metadata: Metadata = { title: "Final Exam · Test" };

export default function FinalExamTestPage() {
  return <TestHubView prep="final" />;
}
