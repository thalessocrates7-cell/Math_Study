import type { Metadata } from "next";
import { TestHubView } from "@/components/practice-test/TestHubView";

export const metadata: Metadata = { title: "Exam 4 Test" };

export default function ExamFourTestPage() {
  return <TestHubView prep="exam4" />;
}
