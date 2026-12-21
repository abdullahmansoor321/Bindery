import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
export default function NotFound() {
  return (
    <main className="message stack">
      <Logo />
      <h1>Page unavailable</h1>
      <p>This link may be private, out of date, or outside your workspace.</p>
      <Link className="textLink" href="/">
        Return to Bindery
      </Link>
    </main>
  );
}
