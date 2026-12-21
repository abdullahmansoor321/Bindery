"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { deleteWorkspace, renameWorkspace } from "@/app/actions/workspace";
import { Alert, Button, Role } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import Link from "next/link";
import type { Space } from "../../access";
export default function Settings({ space }: { space: Space }) {
  const [name, set] = useState(space.name),
    [confirm, type] = useState(""),
    [open, show] = useState(false),
    [busy, wait] = useState(false),
    [error, fail] = useState(""),
    [saved, note] = useState(false);
  const router = useRouter(),
    workspaceId = space.id,
    owner = space.role === "OWNER";
  async function submit() {
    if (busy) return;
    wait(true);
    fail("");
    note(false);
    try {
      if (open) {
        if (confirm !== space.name) return;
        await deleteWorkspace({ workspaceId });
        router.replace("/workspace");
      } else {
        await renameWorkspace({ workspaceId, name: name.trim() });
        note(true);
        set(name.trim());
      }
    } catch {
      fail("Couldn’t confirm the change. Check your connection and access.");
    } finally {
      wait(false);
    }
  }
  return (
    <div className="content manage">
      <h1>Workspace settings</h1>
      <p>
        <Role role={space.role} /> in {space.name}
      </p>
      <section className="setting">
        <h2>Workspace name</h2>
        {owner ? (
          <form
            className="fields"
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
          >
            <input
              aria-label="Workspace name"
              required
              maxLength={100}
              disabled={busy}
              value={name}
              onChange={(e) => {
                set(e.target.value);
                note(false);
              }}
            />
            {!open && <Alert>{error}</Alert>}
            <div className="actions">
              {saved && <small role="status">Name updated</small>}
              <Button
                busy={busy && !open}
                className="primary"
                type="submit"
                disabled={!name.trim() || name.trim() === space.name}
              >
                Save name
              </Button>
            </div>
          </form>
        ) : (
          <p>
            Only owners can change the workspace name or delete the workspace.
          </p>
        )}
      </section>
      <section className="setting">
        <h2>Access</h2>
        <div className="stack">
          <p>
            Members can read all pages in this workspace. Editors can publish
            individual pages to the web.
          </p>
          <Link
            className="textLink"
            href={"/workspace/" + workspaceId + "/members"}
          >
            View members
          </Link>
        </div>
      </section>
      {owner && (
        <section className="setting">
          <h2>Delete workspace</h2>
          <div className="stack">
            <p>
              Permanently delete every page and remove access for everyone. This
              cannot be undone.
            </p>
            <div>
              <Button
                className="dangerText"
                onClick={() => {
                  show(true);
                  type("");
                  fail("");
                }}
              >
                Delete workspace
              </Button>
            </div>
          </div>
        </section>
      )}
      {open && owner && (
        <Modal
          title="Delete workspace?"
          close={() => {
            show(false);
            fail("");
          }}
          busy={busy}
        >
          <p>
            This will permanently delete {space.name}, including its public
            pages and all memberships.
          </p>
          <form
            className="fields"
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
          >
            <label>
              Type “{space.name}” to confirm
              <input
                data-focus
                required
                autoComplete="off"
                value={confirm}
                onChange={(e) => type(e.target.value)}
              />
            </label>
            <Alert>{error}</Alert>
            <div className="actions">
              <Button disabled={busy} onClick={() => show(false)}>
                Cancel
              </Button>
              <Button
                className="danger"
                type="submit"
                busy={busy}
                disabled={confirm !== space.name}
              >
                Delete permanently
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
