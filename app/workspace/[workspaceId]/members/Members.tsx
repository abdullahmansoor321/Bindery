"use client";
import { useState } from "react";
import { UserPlus, UserMinus } from "lucide-react";
import { Button, Alert, Role } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import {
  inviteMember,
  removeMember,
  updateMemberRole,
} from "@/app/actions/members";
import type { Space } from "../../access";
type Member = {
  id: string;
  name: string;
  email: string;
  self: boolean;
  role: Space["role"];
};
export default function Members({
  space,
  members,
}: {
  space: Space;
  members: Member[];
}) {
  const [query, filter] = useState(""),
    [member, select] = useState<Member | "invite">(),
    [busy, wait] = useState(""),
    [error, fail] = useState(""),
    [notice, note] = useState("");
  const owner = space.role === "OWNER",
    workspaceId = space.id;
  const visible = members.filter((m) =>
    (m.name + " " + m.email).toLowerCase().includes(query.trim().toLowerCase()),
  );
  function reset(next?: Member | "invite") {
    select(next);
    fail("");
    note("");
  }
  async function run(
    key: string,
    action: () => Promise<unknown>,
    message: string,
  ) {
    if (busy) return;
    wait(key);
    fail("");
    note("");
    try {
      await action();
      select(undefined);
      note(message);
    } catch {
      fail(
        key === "invite"
          ? "Couldn’t add this address. Check if they’re already a member."
          : "Couldn’t update this membership. Check your access and try again.",
      );
    } finally {
      wait("");
    }
  }
  return (
    <div className="content manage">
      <h1>Members</h1>
      <p>
        {members.length} {members.length === 1 ? "person has" : "people have"}{" "}
        access to {space.name}.
      </p>
      <div className="between manageBar">
        <input
          type="search"
          placeholder="Filter by name or email"
          aria-label="Filter members"
          value={query}
          onChange={(e) => filter(e.target.value)}
        />
        {owner && (
          <Button
            className="primary"
            disabled={!!busy}
            onClick={() => reset("invite")}
          >
            <UserPlus />
            Invite
          </Button>
        )}
      </div>
      {!owner && <p>Only owners can invite people or change access.</p>}
      {notice && (
        <p className="notice" role="status">
          {notice}
        </p>
      )}
      {!member && <Alert>{error}</Alert>}
      {visible.map((m) => (
        <div key={m.id} className="line member">
          <span className="avatar">{m.name[0]}</span>
          <div>
            <strong>
              {m.name}
              {m.self ? " (you)" : ""}
            </strong>
            <small>{m.email}</small>
          </div>
          {owner && !m.self && m.role !== "OWNER" ? (
            <select
              aria-label={"Role for " + m.name}
              disabled={!!busy}
              value={m.role}
              onChange={(e) => {
                const newRole = e.target.value as "EDITOR" | "VIEWER";
                run(
                  m.id,
                  () =>
                    updateMemberRole({
                      workspaceId,
                      membershipId: m.id,
                      newRole,
                    }),
                  "Access updated for " + m.name + ".",
                );
              }}
            >
              <option value="VIEWER">Viewer</option>
              <option value="EDITOR">Editor</option>
            </select>
          ) : (
            <Role role={m.role} />
          )}
          {busy === m.id && <small role="status">Saving…</small>}
          {owner && !m.self && (
            <button
              className="icon"
              title="Remove member"
              disabled={!!busy}
              aria-label={"Remove " + m.name}
              onClick={() => reset(m)}
            >
              <UserMinus />
            </button>
          )}
        </div>
      ))}
      {!visible.length && <p>No matching members.</p>}
      {member && (
        <Modal
          busy={!!busy}
          title={member === "invite" ? "Invite a member" : "Remove member?"}
          close={() => reset()}
        >
          {member === "invite" ? (
            <form
              className="fields"
              onSubmit={(e) => {
                e.preventDefault();
                const data = new FormData(e.currentTarget),
                  email = String(data.get("email")).trim(),
                  role = data.get("role") as "EDITOR" | "VIEWER";
                run(
                  "invite",
                  () => inviteMember({ workspaceId, email, role }),
                  email + " added. Email delivery is unconfirmed.",
                );
              }}
            >
              <label>
                Email address
                <input type="email" name="email" required data-focus />
              </label>
              <label>
                Access
                <select name="role">
                  <option value="VIEWER">Viewer</option>
                  <option value="EDITOR">Editor</option>
                </select>
              </label>
              <p>
                Viewers can read and ask questions. Editors can also change,
                publish and delete pages.
              </p>
              <Alert>{error}</Alert>
              <Button className="primary" type="submit" busy={!!busy}>
                Invite member
              </Button>
            </form>
          ) : (
            <>
              <p>
                {member.name} will lose access to all private pages in{" "}
                {space.name}.
              </p>
              <Alert>{error}</Alert>
              <div className="actions">
                <Button disabled={!!busy} onClick={() => reset()}>
                  Cancel
                </Button>
                <Button
                  className="danger"
                  busy={!!busy}
                  onClick={() =>
                    run(
                      "remove",
                      () =>
                        removeMember({ workspaceId, membershipId: member.id }),
                      member.name + " removed.",
                    )
                  }
                >
                  Remove member
                </Button>
              </div>
            </>
          )}
        </Modal>
      )}
    </div>
  );
}
