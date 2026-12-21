import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { documentHtml, dateLabel, validId } from "@/components/document";
import { Logo } from "@/components/ui/Logo";
import { Globe } from "lucide-react";
import Link from "next/link";
export default async function Published({
  params,
}: {
  params: Promise<{ pageId: string }>;
}) {
  const { pageId } = await params;
  if (!validId(pageId)) notFound();
  const page = await prisma.pages.findFirst({
    where: { id: pageId, is_public: true },
    select: {
      title: true,
      content: true,
      updated_at: true,
      workspaces: { select: { name: true } },
    },
  });
  if (!page) notFound();
  const html = documentHtml(page.content);
  return (
    <>
      <header className="wrap mast between">
        <Logo />
        <Link href="/login" className="btn">
          Sign in
        </Link>
      </header>
      <main className="reading published">
        <div className="line imprint">
          <Globe />
          Published by {page.workspaces.name}
        </div>
        <h1>{page.title}</h1>
        <p className="byline">Updated {dateLabel(page.updated_at)}</p>
        {html ? (
          <article
            className="prose"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        ) : (
          <p>This page is empty.</p>
        )}
        <footer>
          <Link className="textLink" href="/">
            Published with Bindery
          </Link>
        </footer>
      </main>
    </>
  );
}
