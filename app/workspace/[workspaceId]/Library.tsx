"use client";
import Link from "next/link";
import Image from "next/image";
import { useState, useRef } from "react";
import { Plus, FileText, Globe, Search, ArrowUpRight } from "lucide-react";
import type { Space } from "../access";
import { useLibrary } from "./Shell";
import { Button, Role } from "@/components/ui/Button";
type Recent = {
  id: string;
  title: string;
  author?: string;
  updated_at: Date;
  is_public: boolean;
};
export default function Library({
  space,
  recent,
}: {
  space: Space;
  recent: Recent[];
}) {
  const { add, find, byId, pages } = useLibrary(),
    [alpha, set] = useState(false);
  const [query, search] = useState(""),
    [limit, more] = useState(30);
  const first = useRef<HTMLAnchorElement>(null);
  const term = query.trim().toLowerCase();
  const matches = term
    ? pages.filter((p) => p.title.toLowerCase().includes(term))
    : [];
  const base = "/workspace/" + space.id,
    edit = space.role !== "VIEWER",
    count = space._count;
  return (
    <div className="content">
      <header className="libraryHead between">
        <div>
          <h1>{space.name}</h1>
          <div className="line facts">
            <Role role={space.role} />
            <span>
              {count.pages} {count.pages === 1 ? "page" : "pages"}
            </span>
            <Link href={base + "/members"}>
              {count.memberships}{" "}
              {count.memberships === 1 ? "member" : "members"}
            </Link>
          </div>
        </div>
        <Image
          src="/shelf.png"
          width={2172}
          height={724}
          sizes="380px"
          className="shelf"
          alt=""
        />
      </header>
      <div className="shortcuts line">
        {pages.length > 0 && (
          <label className="inlineSearch">
            <Search />
            <input
              type="search"
              aria-label="Search page titles"
              value={query}
              placeholder="Find a page by title…"
              onChange={(e) => {
                search(e.target.value);
                more(30);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") first.current?.click();
              }}
            />
          </label>
        )}
        {edit && (
          <Button className="primary" onClick={() => add()}>
            <Plus />
            New page
          </Button>
        )}
      </div>
      {term ? (
        <section>
          <h2 role="status">
            {matches.length
              ? matches.length +
                " matching " +
                (matches.length === 1 ? "page" : "pages")
              : "No matching titles"}
          </h2>
          {!matches.length && (
            <p>
              Try a shorter title or clear the search to return to recent pages.
            </p>
          )}
          {matches.slice(0, limit).map((p, i) => (
            <Link
              ref={i === 0 ? first : null}
              key={p.id}
              href={base + "/page/" + p.id}
              prefetch={false}
              className="line hit"
            >
              <FileText />
              <div>
                {p.title}
                <small>
                  {p.parent_id ? byId.get(p.parent_id)?.title : space.name}
                </small>
              </div>
            </Link>
          ))}
          {matches.length > limit && (
            <Button onClick={() => more(limit + 30)}>Show more</Button>
          )}
        </section>
      ) : recent.length ? (
        <section>
          <div className="between tableTitle">
            <h2>Recently edited</h2>
            <select
              aria-label="Sort recent pages"
              value={alpha ? "name" : "date"}
              onChange={(e) => set(e.target.value === "name")}
            >
              <option value="date">Latest first</option>
              <option value="name">Title A–Z</option>
            </select>
          </div>
          <div className="rowLabels record">
            <span>Page</span>
            <span>Edited by</span>
            <span>Updated</span>
          </div>
          {(alpha
            ? [...recent].sort((a, b) => a.title.localeCompare(b.title))
            : recent
          ).map((p) => {
            const parent = byId.get(p.id)?.parent_id;
            return (
              <Link key={p.id} href={base + "/page/" + p.id} className="record">
                <div className="line">
                  <FileText />
                  <div className="cut">
                    <strong>{p.title}</strong>
                    {parent && <small>{byId.get(parent)?.title}</small>}
                  </div>
                  {p.is_public && <Globe aria-label="Public" />}
                </div>
                <span className="cut">{p.author ?? "—"}</span>
                <time>
                  {p.updated_at.toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                </time>
              </Link>
            );
          })}
          {count.pages > recent.length && (
            <button className="line textLink allTitles" onClick={find}>
              Browse all {count.pages} titles <ArrowUpRight />
            </button>
          )}
        </section>
      ) : (
        <section className="empty">
          <h2>
            {edit
              ? "What should a new teammate read first?"
              : "This library is empty"}
          </h2>
          <p>
            {edit
              ? "Start with a welcome page. Add guides and checklists beneath it as you go."
              : "Pages will appear here when an editor creates them."}
          </p>
        </section>
      )}
    </div>
  );
}
