import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowRight, ArrowDown } from "lucide-react";
import { Logo, Library } from "@/components/ui/Logo";
import Tour from "./Tour";

export default async function Landing() {
  const client = await createClient();
  if ((await client.auth.getUser()).data.user) redirect("/workspace");
  return (
    <>
      <header className="wrap mast between">
        <Logo />
        <nav className="line">
          <Link href="#tour" className="desktop">
            How it works
          </Link>
          <Link href="/login">Sign in</Link>
          <Link className="btn primary" href="/register">
            Get started
          </Link>
        </nav>
      </header>
      <main>
        <section className="wrap hero">
          <div>
            <h1>
              A home for
              <br />
              what your
              <br />
              team knows.
            </h1>
            <p>
              Write guides, organize pages, and ask AI questions that lead back
              to the source. All in one shared library.
            </p>
            <div className="line">
              <Link href="/register" className="btn primary">
                Create a workspace <ArrowRight />
              </Link>
              <a className="tourLink" href="#tour">
                <ArrowDown /> Take a tour
              </a>
            </div>
          </div>
          <Library />
        </section>
        <Tour />
        <section className="wrap questions" id="questions">
          <h2>Before you start</h2>
          {[
            [
              "Who can see my pages?",
              "Pages start inside your workspace. Owners and editors can publish individual pages to the web. Nested pages keep their own visibility.",
            ],
            [
              "What can I ask Bindery?",
              "Ask about the content your team has written, from onboarding steps to release decisions. Each question stands alone. Open the cited pages to check the details.",
            ],
            [
              "Can I invite someone just to read?",
              "Yes. Owners can invite viewers who can read and ask questions, or editors who can also write, organize, and publish pages.",
            ],
          ].map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </section>
      </main>
      <footer className="wrap mast between">
        <Logo />
        <Link className="btn primary" href="/register">
          Get started
        </Link>
      </footer>
    </>
  );
}
