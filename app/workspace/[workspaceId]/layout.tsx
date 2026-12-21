import { prisma } from "@/lib/prisma";
import { access, type Params } from "../access";
import { Shell } from "./Shell";
export default async function Layout({
  children,
  params,
}: Params & { children: React.ReactNode }) {
  const { workspaceId } = await params;
  const { user, space, spaces } = await access(workspaceId);
  // One compact title index powers the tree, breadcrumbs and local title lookup.
  const pages = await prisma.pages.findMany({
    where: { workspace_id: workspaceId },
    orderBy: { position: "asc" },
    select: { id: true, title: true, parent_id: true },
  });
  return (
    <Shell
      key={workspaceId}
      space={space}
      spaces={spaces}
      email={user.email ?? ""}
      pages={pages}
    >
      {children}
    </Shell>
  );
}
