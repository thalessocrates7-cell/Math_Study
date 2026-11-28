import { ArrowRight, Timer } from "lucide-react";
import Link from "next/link";
import { QUICK_MOCK } from "@content/exam-4-test";
import { startMockAction } from "@/app/actions/exam4";
import { PageTransition } from "@/components/PageTransition";
import { getDb } from "@/db/client";
import { requireStudent } from "@/lib/auth";
import { MOCK_BASE, TEST_BASE } from "@/lib/exam4-test";
import { getTestSettings, openMock } from "@/server/exam4-test";

export async function MockStartView() {
  const student = await requireStudent();
  const db = await getDb();
  const now = new Date();
  const [settings, running] = await Promise.all([getTestSettings(db), openMock(db, student.id, now)]);
  if (!settings.enabled) {
    return (
      <PageTransition>
        <div className="page page-narrow">
          <section className="card">
            <p>The Exam 4 Test is turned off right now.</p>
          </section>
        </div>
      </PageTransition>
    );
  }
  const tfQuick = settings.tf > 0 ? QUICK_MOCK.tf : 0;

  return (
    <PageTransition>
      <div className="page page-narrow">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <ol>
            <li>
              <Link href={TEST_BASE}>Exam 4 Test</Link>
            </li>
            <li aria-current="page">Mock exam</li>
          </ol>
        </nav>
        <header className="page-header">
          <div>
            <h1>Mock exam</h1>
            <p className="lede">A timed run in the real exam&apos;s format, to find out what you can do without help.</p>
          </div>
        </header>

        {running ? (
          <section className="card card-raised stack" aria-labelledby="running-title">
            <h2 id="running-title" className="continue-title">
              A mock exam is already running
            </h2>
            <p className="text-2">
              {Math.max(0, Math.ceil((running.deadline.getTime() - now.getTime()) / 60_000))} min left. Finish it before starting another.
            </p>
            <Link className="btn btn-primary btn-block" href={`${MOCK_BASE}/${running.id}`}>
              Back to the mock exam
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </section>
        ) : (
          <div className="mock-choices">
            <section className="card card-raised mock-choice" aria-labelledby="full-title">
              <h2 id="full-title" className="continue-title">
                Full mock
              </h2>
              <p className="mock-format">
                <span className="num">{settings.minutes}</span> minutes, <span className="num">{settings.problems}</span> problems
                {settings.tf > 0 ? (
                  <>
                    {" "}
                    and <span className="num">{settings.tf}</span> true/false
                  </>
                ) : null}
              </p>
              <p className="small text-2">Every topic on the review sheet, mostly the harder exam-style problems, the way the real exam is set.</p>
              <form action={startMockAction}>
                <input type="hidden" name="kind" value="full" />
                <button className="btn btn-primary btn-block" type="submit">
                  <Timer size={18} aria-hidden="true" />
                  Start the full mock
                </button>
              </form>
            </section>
            <section className="card mock-choice" aria-labelledby="quick-title">
              <h2 id="quick-title" className="continue-title">
                Quick mock
              </h2>
              <p className="mock-format">
                <span className="num">{QUICK_MOCK.minutes}</span> minutes, <span className="num">{QUICK_MOCK.problems}</span> problems
                {tfQuick > 0 ? (
                  <>
                    {" "}
                    and <span className="num">{tfQuick}</span> true/false
                  </>
                ) : null}
              </p>
              <p className="small text-2">A short check between study sessions.</p>
              <form action={startMockAction}>
                <input type="hidden" name="kind" value="quick" />
                <button className="btn btn-secondary btn-block" type="submit">
                  Start a quick mock
                </button>
              </form>
            </section>
          </div>
        )}

        <section className="card section-gap" aria-labelledby="rules-title">
          <h2 id="rules-title" className="card-title">
            How it works
          </h2>
          <ul className="how-list text-2">
            <li>Work on paper, without notes or a calculator, as on the exam.</li>
            <li>Type each final answer in calculator form (2sqrt(2)/3, pi/4, sin(x)^2/4 + C). Your answers save as you go.</li>
            <li>No hints, answers or walk-throughs until you hand it in. The clock keeps running if you leave the page.</li>
            <li>
              Afterwards you see every answer, the worked solutions and a walk-through for each one you missed. The site checks what it can;
              you mark the rest yourself (right, partly or wrong), since the real exam gives partial credit.
            </li>
          </ul>
        </section>
      </div>
    </PageTransition>
  );
}
