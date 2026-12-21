"use client";
import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useState,
  useRef,
  useMemo,
} from "react";
import {
  Search,
  ChevronsUpDown,
  Users,
  Settings,
  Library,
  Plus,
  LogOut,
  Menu,
  FileText,
  MessagesSquare,
  Check,
  PanelLeft,
} from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { Modal } from "@/components/ui/Modal";
import { Button, Alert, Role } from "@/components/ui/Button";
import { createPage } from "@/app/actions/pages";
import { signOut } from "@/app/actions/auth";
import type { Space } from "../access";
import PageTree from "./PageTree";
import Ask from "./AskWikiModal";

export type Entry = { id: string; title: string; parent_id: string | null };
type Tools = {
  add: (parent?: Entry) => void;
  ask: () => void;
  find: () => void;
  pages: Entry[];
  byId: Map<string, Entry>;
  drafts: Map<string, string>;
};
const Context = createContext<Tools | null>(null);
export function useLibrary() {
  return useContext(Context)!;
}
export function ancestors(byId: Map<string, Entry>, id: string) {
  const found = new Set<string>([id]),
    path: Entry[] = [];
  let parent = byId.get(id)?.parent_id;
  while (parent && !found.has(parent)) {
    const item = byId.get(parent);
    if (!item) break;
    path.push(item);
    found.add(parent);
    parent = item.parent_id;
  }
  return path.reverse();
}
type Panel = "nav" | "account" | "switch" | "find" | "ask" | "new" | null;
export function Shell({
  space,
  spaces,
  email,
  pages,
  children,
}: {
  space: Space;
  spaces: Space[];
  email: string;
  pages: Entry[];
  children: React.ReactNode;
}) {
  const [panel, show] = useState<Panel>(null),
    [parent, under] = useState<Entry>(),
    [compact, collapse] = useState(false);
  const [drafts] = useState(() => new Map<string, string>());
  const byId = useMemo(() => new Map(pages.map((p) => [p.id, p])), [pages]);
  const base = "/workspace/" + space.id,
    path = usePathname(),
    { pageId } = useParams<{ pageId?: string }>();
  const canEdit = space.role !== "VIEWER";
  const close = useCallback(() => show(null), []);
  const tools = useMemo<Tools>(
    () => ({
      add: (p) => {
        under(p);
        show("new");
      },
      ask: () => show("ask"),
      find: () => show("find"),
      pages,
      byId,
      drafts,
    }),
    [pages, byId, drafts],
  );
  useEffect(() => {
    function unload(e: BeforeUnloadEvent) {
      if (drafts.size) e.preventDefault();
    }
    function leave(e: MouseEvent) {
      const link =
        e.target instanceof Element
          ? e.target.closest<HTMLAnchorElement>("a[href]")
          : null;
      if (
        !drafts.size ||
        !link ||
        link.target === "_blank" ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey ||
        link.href === location.href ||
        link.hash === "#main"
      )
        return;
      const stays =
        link.origin === location.origin &&
        (link.pathname === base || link.pathname.startsWith(base + "/"));
      if (stays && (!pageId || !drafts.has(pageId))) return;
      if (
        !confirm(
          stays
            ? "Leave without saving? You can resume this draft until you reload or switch workspaces."
            : "Leave this workspace and lose unsaved drafts?",
        )
      ) {
        e.preventDefault();
        e.stopPropagation();
      }
    }
    window.addEventListener("beforeunload", unload);
    document.addEventListener("click", leave, true);
    return () => {
      window.removeEventListener("beforeunload", unload);
      document.removeEventListener("click", leave, true);
    };
  }, [base, drafts, pageId]);
  useEffect(() => {
    function hotkey(e: KeyboardEvent) {
      if (
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === "k" &&
        !document.querySelector("dialog[open]")
      ) {
        e.preventDefault();
        show("find");
      }
    }
    document.addEventListener("keydown", hotkey);
    return () => document.removeEventListener("keydown", hotkey);
  }, []);
  const nav = (
    <nav className="rail" aria-label="Workspace">
      <button
        className="workspace line"
        onClick={() => show("switch")}
        aria-label={"Switch workspace, " + space.name}
      >
        <span className="initial">{space.name[0]}</span>
        <span className="cut">{space.name}</span>
        <ChevronsUpDown />
      </button>
      <Link
        className="navItem"
        href={base}
        aria-current={path === base ? "page" : undefined}
        onNavigate={close}
      >
        <Library />
        Library
      </Link>
      <button className="navItem" onClick={tools.find}>
        <Search />
        Find a page<kbd>Ctrl K</kbd>
      </button>
      <div className="between treeHead">
        Pages
        {canEdit && (
          <button
            className="icon"
            aria-label="New page"
            title="New page"
            onClick={() => tools.add()}
          >
            <Plus />
          </button>
        )}
      </div>
      <PageTree base={base} active={pageId} close={close} canEdit={canEdit} />
      <div className="railBottom">
        {(
          [
            ["members", "Members", Users],
            ["settings", "Settings", Settings],
          ] as const
        ).map(([slug, text, Icon]) => (
          <Link
            key={slug}
            className="navItem"
            href={base + "/" + slug}
            aria-current={path === base + "/" + slug ? "page" : undefined}
            onNavigate={close}
          >
            <Icon />
            {text}
          </Link>
        ))}
      </div>
    </nav>
  );
  return (
    <Context.Provider value={tools}>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="bar between">
        <div className="line">
          <button
            className="icon mobile"
            aria-label="Open navigation"
            onClick={() => show("nav")}
          >
            <Menu />
          </button>
          <button
            className="icon desktop"
            aria-label="Toggle navigation"
            aria-expanded={!compact}
            onClick={() => collapse(!compact)}
          >
            <PanelLeft />
          </button>
          <Logo href={base} />
        </div>
        <div className="line">
          <button
            className="icon mobile"
            onClick={tools.find}
            aria-label="Find a page"
          >
            <Search />
          </button>
          <Button className="quiet askBtn" onClick={tools.ask}>
            <MessagesSquare />
            Ask Bindery
          </Button>
          <button
            className="avatar"
            onClick={() => show("account")}
            aria-label="Account"
          >
            {email[0] || "B"}
          </button>
        </div>
      </header>
      <div className={"desk" + (compact ? " compact" : "")}>
        {nav}
        <main id="main" tabIndex={-1}>
          {children}
        </main>
      </div>
      {panel === "nav" && (
        <Modal kind="drawer" title="Navigation" close={close}>
          {nav}
        </Modal>
      )}
      {panel === "account" && (
        <Modal title="Account" close={close}>
          <div>
            <h3>{email}</h3>
            <Role role={space.role} /> in {space.name}
          </div>
          <Link className="btn" href="/workspace">
            All workspaces
          </Link>
          <form
            action={signOut}
            onSubmit={(e) => {
              if (
                drafts.size &&
                !confirm("Discard unsaved changes and sign out?")
              )
                e.preventDefault();
            }}
          >
            <button className="btn quiet">
              <LogOut />
              Sign out
            </button>
          </form>
        </Modal>
      )}
      {panel === "switch" && (
        <Modal title="Switch workspace" close={close}>
          <div>
            {spaces.map((s) => (
              <Link
                key={s.id}
                href={"/workspace/" + s.id}
                className="choice line"
                onNavigate={close}
              >
                <span className="initial">{s.name[0]}</span>
                <div>{s.name}</div>
                <Role role={s.role} />
                {s.id === space.id && <Check />}
              </Link>
            ))}
          </div>
          <Link href="/workspace/onboarding" className="btn">
            <Plus />
            Create workspace
          </Link>
          <Link className="textLink" href="/workspace">
            All workspaces
          </Link>
        </Modal>
      )}
      {panel === "new" && canEdit && (
        <NewPage
          space={space}
          parent={parent}
          close={close}
          hasDraft={!!pageId && drafts.has(pageId)}
        />
      )}
      {panel === "find" && <Finder base={base} close={close} />}
      <Ask
        key={space.id}
        id={space.id}
        name={space.name}
        open={panel === "ask"}
        close={close}
      />
    </Context.Provider>
  );
}

function Finder({ base, close }: { base: string; close: () => void }) {
  const { pages, byId } = useLibrary(),
    [query, set] = useState(""),
    [limit, more] = useState(50);
  const first = useRef<HTMLAnchorElement>(null);
  const term = query.trim().toLowerCase();
  const matches = term
    ? pages.filter((p) => p.title.toLowerCase().includes(term))
    : pages;
  return (
    <Modal kind="finder" title="Find a page" close={close}>
      <input
        data-focus
        aria-label="Search page titles"
        type="text"
        placeholder="Search page titles…"
        value={query}
        onChange={(e) => {
          set(e.target.value);
          more(50);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") first.current?.click();
          if (e.key === "ArrowDown") {
            e.preventDefault();
            first.current?.focus();
          }
        }}
      />
      <small role="status">
        {matches.length
          ? matches.length +
            " matching " +
            (matches.length === 1 ? "page" : "pages")
          : pages.length
            ? "No matching titles. Try fewer words."
            : "No pages yet."}
      </small>
      <div className="matches">
        {matches.slice(0, limit).map((p, i) => (
          <Link
            ref={i === 0 ? first : null}
            prefetch={false}
            href={base + "/page/" + p.id}
            className="line"
            key={p.id}
            onNavigate={close}
          >
            <FileText />
            <div>
              {p.title}
              <small className="cut">
                {ancestors(byId, p.id)
                  .map((a) => a.title)
                  .join(" / ")}
              </small>
            </div>
          </Link>
        ))}
        {limit < matches.length && (
          <Button onClick={() => more(limit + 50)}>Show more</Button>
        )}
      </div>
    </Modal>
  );
}

function NewPage({
  space,
  parent,
  close,
  hasDraft,
}: {
  space: Space;
  parent?: Entry;
  close: () => void;
  hasDraft: boolean;
}) {
  const [title, set] = useState(""),
    [busy, wait] = useState(false),
    [error, fail] = useState("");
  const router = useRouter();
  async function create() {
    if (!title.trim() || busy) return;
    if (
      hasDraft &&
      !confirm(
        "Open the new page? Your draft will stay here until you leave this workspace.",
      )
    )
      return;
    wait(true);
    fail("");
    try {
      const p = await createPage({
        workspaceId: space.id,
        title: title.trim(),
        parentId: parent?.id ?? null,
      });
      router.push("/workspace/" + space.id + "/page/" + p.id);
      close();
    } catch {
      fail("Couldn’t create this page. Check access and try again.");
      wait(false);
    }
  }
  return (
    <Modal title="New page" busy={busy} close={close}>
      <form
        className="fields"
        onSubmit={(e) => {
          e.preventDefault();
          create();
        }}
      >
        <p>In {parent?.title ?? space.name}</p>
        <label>
          Page title
          <input
            data-focus
            required
            maxLength={200}
            value={title}
            onChange={(e) => set(e.target.value)}
            placeholder="Give your page a title"
          />
        </label>
        <Alert>{error}</Alert>
        <div className="actions">
          <Button disabled={busy} onClick={close}>
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={!title.trim()}
            busy={busy}
            className="primary"
          >
            Create page
          </Button>
        </div>
      </form>
    </Modal>
  );
}
