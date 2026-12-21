import { prisma } from "@/lib/prisma";
import { access, type Params } from "../access";
import Library from "./Library";
export default async function Home({ params }: Params) {
  const { workspaceId } = await params;
  const { space } = await access(workspaceId);
  const recent = await prisma.pages.findMany({
    where: { workspace_id: workspaceId },
    orderBy: { updated_at: "desc" },
    take: 12,
    select: {
      id: true,
      title: true,
      is_public: true,
      updated_at: true,
      users: { select: { email: true } },
    },
  });
  return (
    <Library
      space={space}
      recent={recent.map(({ users, ...p }) => ({
        ...p,
        author: users?.email?.split("@")[0],
      }))}
    />
  );
}
