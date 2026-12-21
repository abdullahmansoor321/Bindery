"use client";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ChevronRight,
  Ellipsis,
  Globe,
  Lock,
  PenLine,
  Plus,
  Trash2,
  FolderInput,
  Type,
  Copy,
} from "lucide-react";
import {
  deletePage,
  renamePage,
  movePage,
  togglePublic,
} from "@/app/actions/pages";
import { Button, Alert } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useLibrary, ancestors } from "../../Shell";
const Editor = dynamic(() => import("./EditPageForm"), {
  ssr: false,
  loading: () => <p role="status">Opening editor…</p>,
});

type DocumentProps = {
  workspace: string;
  id: string;
  title: string;
  html: string;
  published: boolean;
  edit: boolean;
  date: string;
  author?: string;
};
type Choice = "path" | "actions" | "rename" | "delete" | "move" | "publish";
const titles = {
  path: "Page location",
  actions: "Page options",
  rename: "Rename page",
  delete: "Delete page?",
  move: "Move page",
  publish: "Web publishing",
};
export default function Reader({
  workspace,
  id,
  title,
  html,
  published,
  edit,
  date,
  author,
}: DocumentProps) {
  const { pages, byId, drafts, add } = useLibrary(),
    base = "/workspace/" + workspace;
  const [editing, setEdit] = useState(edit && drafts.has(id)),
    [choice, choose] = useState<Choice>(),
    [status, note] = useState("");
  const [busy, wait] = useState(false),
    [error, fail] = useState(""),
    [name, setName] = useState(title);
  const [parent, setParent] = useState(""),
    [after, setAfter] = useState(""),
    [copied, copy] = useState("");
  const router = useRouter();
  const trail = ancestors(byId, id);
  function close() {
    choose(undefined);
    fail("");
    copy("");
  }
  function action(mode: Choice) {
    note("");
    setName(title);
    setParent(byId.get(id)?.parent_id ?? "");
    setAfter("");
    choose(mode);
  }
  async function submit() {
    if (busy) return;
    wait(true);
    fail("");
    try {
      if (choice === "rename") {
        await renamePage({ pageId: id, title: name.trim() });
        note("Page renamed");
      }
      if (choice === "move") {
        await movePage({
          pageId: id,
          newParentId: parent || null,
          afterSiblingId: after || null,
        });
        note("Page moved");
      }
      if (choice === "publish") {
        await togglePublic({ pageId: id, isPublic: !published });
        note(published ? "Page is now private" : "Page published");
      }
      if (choice === "delete") {
        await deletePage({ pageId: id });
        drafts.delete(id);
        router.replace(base);
      }
      close();
    } catch {
      fail("Couldn’t confirm the change. Check the page and try again.");
    } finally {
      wait(false);
    }
  }

  const url = "/p/" + id;
  return (
    <div className="reading">
      <div className="docBar between">
        <nav className="crumbs line" aria-label="Breadcrumb">
          <Link href={base}>Library</Link>
          {trail.length > 1 && (
            <button
              aria-label="Show full path"
              className="icon"
              onClick={() => action("path")}
            >
              <Ellipsis />
            </button>
          )}
          {trail.slice(-1).map((a) => (
            <span key={a.id} className="line">
              <ChevronRight />
              <Link
                href={base + "/page/" + a.id}
                title={a.title}
                className="cut"
              >
                {a.title}
              </Link>
            </span>
          ))}
        </nav>
        {edit && !editing ? (
          <div className="line docActions">
            <button
              className="icon"
              aria-label="Page options"
              title="Page options"
              onClick={() => action("actions")}
            >
              <Ellipsis />
            </button>
            <Button onClick={() => action("publish")}>
              {published ? <Globe /> : <Lock />}
              {published ? "Public" : "Publish"}
            </Button>
            <Button
              className="primary"
              onClick={() => {
                setEdit(true);
                note("");
              }}
            >
              <PenLine />
              Edit
            </Button>
          </div>
        ) : (
          <small>
            {editing ? "Editing" : published ? "Public page" : "Read only"}
          </small>
        )}
      </div>
      <h1 className={title.length > 85 ? "longTitle" : ""}>{title}</h1>
      <div className="byline">
        {author && <span>{author} · </span>}Updated {date}
        {published && (
          <>
            {" "}
            ·{" "}
            <a className="textLink" href={url} target="_blank" rel="noopener">
              Public link
            </a>
          </>
        )}
      </div>
      {status && (
        <p role="status" className="notice">
          {status}
        </p>
      )}
      {editing && edit ? (
        <Editor
          id={id}
          html={html}
          done={(saved) => {
            setEdit(false);
            note(saved ? "Page saved" : "");
          }}
        />
      ) : html && html !== "<p></p>" ? (
        <article className="prose" dangerouslySetInnerHTML={{ __html: html }} />
      ) : (
        <div className="stack">
          <p>This page is empty.</p>
          {edit && (
            <button className="line textLink" onClick={() => setEdit(true)}>
              <PenLine />
              Start writing
            </button>
          )}
        </div>
      )}
      {choice && (edit || choice === "path") && (
        <Modal title={titles[choice]} busy={busy} close={close}>
          {choice === "path" ? (
            <div className="stack">
              {trail.map((a) => (
                <Link
                  className="line textLink"
                  key={a.id}
                  onNavigate={close}
                  href={base + "/page/" + a.id}
                >
                  <ChevronRight />
                  {a.title}
                </Link>
              ))}
            </div>
          ) : choice === "actions" ? (
            <div className="options">
              <button onClick={() => action("rename")}>
                <Type />
                Rename
              </button>
              <button
                onClick={() =>
                  add({ id, title, parent_id: byId.get(id)?.parent_id ?? null })
                }
              >
                <Plus />
                New subpage
              </button>
              <button onClick={() => action("move")}>
                <FolderInput />
                Move page
              </button>
              <button className="dangerText" onClick={() => action("delete")}>
                <Trash2 />
                Delete page
              </button>
            </div>
          ) : (
            <form
              className="fields"
              onSubmit={(e) => {
                e.preventDefault();
                submit();
              }}
            >
              {choice === "rename" && (
                <label>
                  Page title
                  <input
                    data-focus
                    value={name}
                    required
                    maxLength={200}
                    onChange={(e) => setName(e.target.value)}
                  />
                </label>
              )}
              {choice === "move" && (
                <>
                  <label>
                    Move to
                    <select
                      value={parent}
                      onChange={(e) => {
                        setParent(e.target.value);
                        setAfter("");
                      }}
                    >
                      <option value="">Top level</option>
                      {pages
                        .filter(
                          (p) =>
                            p.id !== id &&
                            !ancestors(byId, p.id).some((a) => a.id === id),
                        )
                        .map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.title}
                          </option>
                        ))}
                    </select>
                  </label>
                  <label>
                    Position
                    <select
                      value={after}
                      onChange={(e) => setAfter(e.target.value)}
                    >
                      <option value="">First</option>
                      {pages
                        .filter(
                          (p) => p.id !== id && (p.parent_id ?? "") === parent,
                        )
                        .map((p) => (
                          <option key={p.id} value={p.id}>
                            After {p.title}
                          </option>
                        ))}
                    </select>
                  </label>
                </>
              )}
              {choice === "delete" && (
                <p>
                  “{title}” and all of its subpages will be permanently deleted.
                  This cannot be undone.
                </p>
              )}
              {choice === "publish" &&
                (published ? (
                  <>
                    <p>Anyone with the public link can read this page.</p>
                    <a
                      className="textLink"
                      href={url}
                      target="_blank"
                      rel="noopener"
                    >
                      Open public page
                    </a>
                    <Button
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(
                            location.origin + url,
                          );
                          copy("Link copied");
                        } catch {
                          copy("Open the public page and copy the address.");
                        }
                      }}
                    >
                      <Copy />
                      Copy link
                    </Button>
                    {copied && <small role="status">{copied}</small>}
                  </>
                ) : (
                  <p>
                    Anyone with the link will be able to read this page and
                    future edits. Subpages keep their own visibility.
                  </p>
                ))}
              <Alert>{error}</Alert>
              <div className="actions">
                <Button disabled={busy} onClick={close}>
                  {published && choice === "publish" ? "Done" : "Cancel"}
                </Button>
                <Button
                  type="submit"
                  busy={busy}
                  disabled={
                    choice === "rename" &&
                    (!name.trim() || name.trim() === title)
                  }
                  className={choice === "delete" ? "danger" : "primary"}
                >
                  {choice === "publish"
                    ? published
                      ? "Unpublish"
                      : "Publish page"
                    : choice === "delete"
                      ? "Delete page"
                      : choice === "rename"
                        ? "Save title"
                        : "Move page"}
                </Button>
              </div>
            </form>
          )}
        </Modal>
      )}
    </div>
  );
}
