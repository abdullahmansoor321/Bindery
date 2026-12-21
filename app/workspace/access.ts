import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/utils/supabase/server";

// Share identity and membership only inside the current server render.
export const memberships = cache(async () => {
  const client = await createClient();
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) redirect("/login");
  const rows = await prisma.memberships.findMany({
    where: { user_id: user.id },
    orderBy: { created_at: "asc" },
    select: {
      role: true,
      workspaces: {
        select: {
          id: true,
          name: true,
          _count: { select: { pages: true, memberships: true } },
        },
      },
    },
  });
  return {
    user,
    spaces: rows.map(({ role, workspaces }) => ({ ...workspaces, role })),
  };
});
export const access = cache(async (id: string) => {
  const { user, spaces } = await memberships();
  const space = spaces.find((s) => s.id === id);
  if (!space) notFound();
  return { space, user, spaces, canEdit: space.role !== "VIEWER" };
});
export type Space = Awaited<ReturnType<typeof access>>["space"];
export type Params = { params: Promise<{ workspaceId: string }> };
