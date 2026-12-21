"use client";
import Link from "next/link";
import { memo, useMemo, useState, useEffect, useRef } from "react";
import { ChevronRight, FileText, GripVertical, Plus } from "lucide-react";
import { movePage } from "@/app/actions/pages";
import { Alert } from "@/components/ui/Button";
import { ancestors, useLibrary, type Entry } from "./Shell";

type Target = { row: Entry; edge: "before" | "after" | "inside" };
export default memo(PageTree);
function PageTree({
  base,
  active,
  canEdit,
  close,
}: {
  base: string;
  active?: string;
  canEdit: boolean;
  close: () => void;
}) {
  const { pages, byId, add } = useLibrary();
  const groups = useMemo(() => {
    const groups = new Map<string | null, Entry[]>();
    for (const p of pages) {
      if (!groups.has(p.parent_id)) groups.set(p.parent_id, []);
      groups.get(p.parent_id)!.push(p);
    }
    return groups;
  }, [pages]);
  const [limits, limit] = useState<Record<string, number>>({});
  const [expanded, set] = useState<Record<string, boolean>>({}),
    [fold, hide] = useState<Record<string, string>>({});
  const [drag, start] = useState(""),
    [over, mark] = useState<Target>(),
    [busy, wait] = useState(false),
    [error, fail] = useState("");
  const tree = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const panel = tree.current;
    const row = panel?.querySelector<HTMLElement>('[data-current="true"]');
    if (panel && row) {
      const bounds = panel.getBoundingClientRect(),
        item = row.getBoundingClientRect();
      if (item.top < bounds.top || item.bottom > bounds.bottom)
        panel.scrollTop += item.top - bounds.top - bounds.height / 3;
    }
  }, [active]);
  const path = new Set(ancestors(byId, active ?? "").map((p) => p.id));
  function clear() {
    start("");
    mark(undefined);
  }
  async function drop({ row, edge }: Target) {
    clear();
    if (!drag || row.id === drag || busy) return;
    const parent = edge === "inside" ? row.id : row.parent_id;
    const siblings = groups.get(row.parent_id)!;
    const after =
      edge === "inside"
        ? null
        : edge === "after"
          ? row.id
          : (siblings[siblings.indexOf(row) - 1]?.id ?? null);
    if (after === drag) return;
    if (
      parent &&
      (parent === drag || ancestors(byId, parent).some((a) => a.id === drag))
    ) {
      fail("A page can’t move inside itself or its subpages.");
      return;
    }
    wait(true);
    fail("");
    try {
      await movePage({
        pageId: drag,
        newParentId: parent,
        afterSiblingId: after,
      });
      if (parent) set((prev) => ({ ...prev, [parent]: true }));
    } catch {
      fail("Move failed. Check your access and try again.");
    } finally {
      wait(false);
    }
  }
  function rows(parent: string | null, level: number): React.ReactNode {
    const group = groups.get(parent) ?? [],
      key = parent ?? "root";
    const count = limits[key] ?? 60;
    // Leave the selected path reachable even when its siblings are paged.
    const visible = group.slice(0, count);
    const current = group
      .slice(count)
      .find((p) => p.id === active || path.has(p.id));
    function item(row: Entry) {
      const { id, title } = row,
        branch = groups.has(id),
        open = expanded[id] || (path.has(id) && fold[id] !== active);
      return (
        <div key={id}>
          <div
            className="treeRow"
            style={{ paddingLeft: Math.min(70, level * 15) }}
            data-current={id === active}
            data-edge={over?.row.id === id ? over.edge : undefined}
            onDragOver={(e) => {
              if (!drag || drag === id) return;
              e.preventDefault();
              const rect = e.currentTarget.getBoundingClientRect(),
                ratio = (e.clientY - rect.top) / rect.height;
              const edge =
                ratio < 0.25 ? "before" : ratio > 0.75 ? "after" : "inside";
              if (over?.row !== row || over.edge !== edge) mark({ row, edge });
            }}
            onDrop={(e) => {
              e.preventDefault();
              if (over && over.row.id === id) drop(over);
            }}
          >
            {canEdit && (
              <span
                className="grip"
                draggable={!busy}
                title="Drag to move. Drop on a title to nest, or between titles to reorder."
                onDragStart={(e) => {
                  e.dataTransfer.setData("text/plain", title);
                  e.dataTransfer.effectAllowed = "move";
                  start(id);
                }}
                onDragEnd={clear}
              >
                <GripVertical />
              </span>
            )}
            {branch ? (
              <button
                aria-label={(open ? "Collapse " : "Expand ") + title}
                aria-expanded={!!open}
                onClick={() => {
                  set({ ...expanded, [id]: !open });
                  hide({ ...fold, [id]: open ? (active ?? "") : "" });
                }}
              >
                <ChevronRight />
              </button>
            ) : (
              <FileText />
            )}
            <Link
              className="cut"
              title={title}
              draggable={false}
              prefetch={false}
              href={base + "/page/" + id}
              aria-current={active === id ? "page" : undefined}
              onNavigate={close}
            >
              {title}
            </Link>
            {canEdit && (
              <button
                className="addChild"
                title="New subpage"
                aria-label={"Add a subpage to " + title}
                onClick={() => add(row)}
              >
                <Plus />
              </button>
            )}
          </div>
          {branch && open && rows(id, level + 1)}
        </div>
      );
    }
    return (
      <>
        {visible.map(item)}
        {group.length > count && (
          <button
            className="moreRows"
            onClick={() => limit({ ...limits, [key]: count + 60 })}
          >
            Show more pages ({group.length - count})
          </button>
        )}
        {current && item(current)}
      </>
    );
  }
  return (
    <div className="tree" ref={tree} aria-busy={busy}>
      {busy && <small role="status">Moving page…</small>}
      <Alert>{error}</Alert>
      {!pages.length && <small>No pages yet</small>}
      {rows(null, 0)}
    </div>
  );
}
