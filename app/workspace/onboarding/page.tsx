"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { Button, Alert } from "@/components/ui/Button";
import { createWorkspace } from "@/app/actions/workspace";
import { inviteMember } from "@/app/actions/members";

type Row = { email: string; role: "VIEWER" | "EDITOR" };
export default function Setup() {
  const [name, setName] = useState(""),
    [id, setId] = useState(""),
    [busy, setBusy] = useState(false),
    [error, fail] = useState("");
  const [rows, change] = useState<Row[]>([{ email: "", role: "EDITOR" }]);
  const router = useRouter();
  async function submit() {
    if (busy) return;
    setBusy(true);
    fail("");
    if (!id) {
      try {
        const space = await createWorkspace({ name: name.trim() });
        setId(space.id);
      } catch {
        fail(
          "Couldn’t create the workspace. Check your connection and try again.",
        );
      }
      setBusy(false);
      return;
    }
    const failed: Row[] = [];
    for (const row of rows) {
      if (!row.email.trim()) continue;
      try {
        await inviteMember({
          ...row,
          email: row.email.trim(),
          workspaceId: id,
        });
      } catch {
        failed.push(row);
      }
    }
    if (!failed.length) {
      router.replace("/workspace/" + id);
      return;
    }
    change(failed);
    fail(
      "We couldn’t confirm these invites. Check the addresses or review Members in your workspace.",
    );
    setBusy(false);
  }
  return (
    <>
      <header className="wrap mast between">
        <Logo href="/workspace" />
        <Link href="/workspace" className="textLink">
          All workspaces
        </Link>
      </header>
      <main className="chooser setup stack">
        <small>Step {id ? 2 : 1} of 2</small>
        <h1>{id ? "Invite your team" : "Name your workspace"}</h1>
        <p>
          {id
            ? "Editors can write and publish. Viewers can read and ask questions."
            : "Choose a name your teammates will recognize. You can change it later."}
        </p>
        <form
          className="fields"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          {id ? (
            <>
              {rows.map((row, index) => (
                <div className="line invite" key={index}>
                  <input
                    type="email"
                    aria-label={"Email " + (index + 1)}
                    disabled={busy}
                    value={row.email}
                    placeholder="name@company.com"
                    onChange={(e) =>
                      change(
                        rows.map((r, i) =>
                          i === index ? { ...r, email: e.target.value } : r,
                        ),
                      )
                    }
                  />
                  <select
                    aria-label={"Role " + (index + 1)}
                    disabled={busy}
                    value={row.role}
                    onChange={(e) =>
                      change(
                        rows.map((r, i) =>
                          i === index
                            ? { ...r, role: e.target.value as Row["role"] }
                            : r,
                        ),
                      )
                    }
                  >
                    <option value="EDITOR">Editor</option>
                    <option value="VIEWER">Viewer</option>
                  </select>
                  {rows.length > 1 && (
                    <Button
                      className="quiet"
                      aria-label={"Remove row " + (index + 1)}
                      disabled={busy}
                      onClick={() => change(rows.filter((_, i) => index !== i))}
                    >
                      <Trash2 />
                    </Button>
                  )}
                </div>
              ))}
              <button
                type="button"
                className="line textLink"
                disabled={busy}
                onClick={() => change([...rows, { email: "", role: "VIEWER" }])}
              >
                <Plus /> Add another person
              </button>
            </>
          ) : (
            <label>
              Workspace name
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={100}
                required
                disabled={busy}
                placeholder="e.g. Northwind Studio"
              />
            </label>
          )}
          <Alert>{error}</Alert>
          <div className="actions">
            {id && (
              <Button
                disabled={busy}
                onClick={() => router.replace("/workspace/" + id)}
              >
                {error ? "Continue anyway" : "Skip for now"}
              </Button>
            )}
            <Button
              className="primary"
              type="submit"
              busy={busy}
              disabled={id ? !rows.some((r) => r.email.trim()) : !name.trim()}
            >
              {id ? "Invite and open" : "Create workspace"}
            </Button>
          </div>
        </form>
      </main>
    </>
  );
}
