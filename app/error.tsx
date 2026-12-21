"use client";
import { Button } from "@/components/ui/Button";
export default function ErrorView({ retry }: { retry: () => void }) {
  return (
    <main className="message stack">
      <h1>Unable to load this view</h1>
      <p role="alert">Check your connection and try again.</p>
      <Button onClick={retry}>Try again</Button>
    </main>
  );
}
