import { access, type Params } from "../../access";
import { prisma } from "@/lib/prisma";
import Members from "./Members";
export const metadata = { title: "Members" };
export default async function Page({ params }: Params) {
  const { workspaceId } = await params;
  const { user, space } = await access(workspaceId);
  const rows = await prisma.memberships.findMany({
    where: { workspace_id: workspaceId },
    orderBy: { created_at: "asc" },
    select: {
      id: true,
      user_id: true,
      role: true,
      users: {
        select: { email: true, profiles: { select: { display_name: true } } },
      },
    },
  });
  return (
    <Members
      space={space}
      members={rows.map((m) => ({
        id: m.id,
        self: m.user_id === user.id,
        role: m.role,
        email: m.users.email ?? "",
        name:
          m.users.profiles?.display_name ||
          m.users.email?.split("@")[0] ||
          "Member",
      }))}
    />
  );
}
