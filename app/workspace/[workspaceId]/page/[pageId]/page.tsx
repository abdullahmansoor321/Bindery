import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { access } from "../../../access";
import { documentHtml, dateLabel, validId } from "@/components/document";
import Reader from "./Reader";
export default async function Detail({
  params,
}: {
  params: Promise<{ workspaceId: string; pageId: string }>;
}) {
  const { workspaceId, pageId } = await params;
  const { canEdit } = await access(workspaceId);
  if (!validId(pageId)) notFound();
  const page = await prisma.pages.findFirst({
    where: { id: pageId, workspace_id: workspaceId },
    select: {
      title: true,
      content: true,
      updated_at: true,
      is_public: true,
      users: { select: { email: true } },
    },
  });
  if (!page) notFound();
  return (
    <Reader
      key={pageId}
      workspace={workspaceId}
      id={pageId}
      title={page.title}
      html={documentHtml(page.content)}
      published={page.is_public}
      edit={canEdit}
      date={dateLabel(page.updated_at)}
      author={page.users?.email?.split("@")[0]}
    />
  );
}
