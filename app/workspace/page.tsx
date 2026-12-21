import Link from "next/link";
import Image from "next/image";
import { Plus, ChevronRight, LogOut } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { Role } from "@/components/ui/Button";
import { signOut } from "@/app/actions/auth";
import { memberships } from "./access";
export const metadata = { title: "Workspaces" };
export default async function Select() {
  const { user, spaces } = await memberships();
  return (
    <>
      <header className="wrap mast between">
        <Logo />
        <form action={signOut} className="line">
          <small className="desktop cut">{user.email}</small>
          <button className="btn">
            <LogOut />
            Sign out
          </button>
        </form>
      </header>
      <main className="chooser stack">
        <Image
          className="shelf"
          src="/shelf.png"
          alt=""
          width={2172}
          height={724}
          sizes="420px"
        />
        <h1>{spaces.length ? "Your workspaces" : "Start your library"}</h1>
        <p>
          {spaces.length
            ? "Choose a workspace to open its library."
            : "Create your first workspace. You can invite teammates or start writing on your own."}
        </p>
        <div>
          {spaces.map((s) => (
            <Link
              className="choice line"
              key={s.id}
              href={"/workspace/" + s.id}
            >
              <span className="initial">{s.name[0]}</span>
              <div>
                <h3>{s.name}</h3>
                <small>
                  {s._count.pages} {s._count.pages === 1 ? "page" : "pages"} ·{" "}
                  {s._count.memberships}{" "}
                  {s._count.memberships === 1 ? "member" : "members"}
                </small>
              </div>
              <Role role={s.role} />
              <ChevronRight />
            </Link>
          ))}
        </div>
        <Link className="btn primary" href="/workspace/onboarding">
          <Plus />
          Create workspace
        </Link>
      </main>
    </>
  );
}
