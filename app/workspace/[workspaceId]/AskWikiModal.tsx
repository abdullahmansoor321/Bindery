"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUp, BookOpen, Copy, ArrowUpRight } from "lucide-react";
import { generateRagResponse } from "@/app/actions/rag-response";
import { Modal } from "@/components/ui/Modal";
import { Button, Alert } from "@/components/ui/Button";

type Answer = Awaited<ReturnType<typeof generateRagResponse>> & {
  question: string;
};
export default function Ask({
  id,
  name,
  open,
  close,
}: {
  id: string;
  name: string;
  open: boolean;
  close: () => void;
}) {
  const [history, update] = useState<Answer[]>([]),
    [query, set] = useState(""),
    [pending, wait] = useState(""),
    [error, fail] = useState("");
  const bottom = useRef<HTMLDivElement>(null);
  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }, [pending, open, history]);
  async function send() {
    const question = query.trim();
    if (!question || pending) return;
    wait(question);
    fail("");
    set("");
    try {
      const result = await generateRagResponse(id, question);
      update((prev) => [...prev, { question, ...result }]);
    } catch {
      fail("Bindery couldn’t answer. Try again or open the page directly.");
      set(question);
    } finally {
      wait("");
    }
  }
  if (!open) return null;
  return (
    <Modal title="Ask Bindery" close={close} kind="ask">
      <div className="between">
        <small className="cut">{name}</small>
        {history.length > 0 && (
          <button
            className="textLink"
            onClick={() => update([])}
            disabled={!!pending}
          >
            Clear history
          </button>
        )}
      </div>
      <div className="answers">
        {!history.length && !pending ? (
          <div className="suggestions stack">
            <h3 className="display">What do you want to know?</h3>
            <p>
              AI answers from this library. Check the sources before relying on
              an answer.
            </p>
            {[
              "How do we onboard a new teammate?",
              "What’s our release process?",
              "Where are our brand guidelines?",
            ].map((q) => (
              <button
                className="between"
                key={q}
                onClick={() => {
                  set(q);
                  document.getElementById("question")?.focus();
                }}
              >
                {q}
                <ArrowUpRight />
              </button>
            ))}
          </div>
        ) : (
          history.map((item, i) => (
            <Response key={i} item={item} id={id} close={close} />
          ))
        )}
        {pending && (
          <div role="status">
            <h3>{pending}</h3>
            <p>Looking through your library…</p>
          </div>
        )}
        <div ref={bottom} />
      </div>
      <Alert>{error}</Alert>
      <form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <div className="line">
          <textarea
            data-focus
            id="question"
            rows={2}
            placeholder="Ask about your pages…"
            aria-label="Question"
            value={query}
            readOnly={!!pending}
            onChange={(e) => set(e.target.value)}
            onKeyDown={(e) => {
              if (
                e.key === "Enter" &&
                !e.shiftKey &&
                !e.nativeEvent.isComposing
              ) {
                e.preventDefault();
                send();
              }
            }}
          />
          <Button
            type="submit"
            className="primary"
            aria-label="Ask question"
            busy={!!pending}
            disabled={!query.trim()}
          >
            {!pending && <ArrowUp />}
          </Button>
        </div>
        <small>
          Each question stands alone. History stays in this tab until you leave
          the workspace.
        </small>
      </form>
    </Modal>
  );
}
function Response({
  item,
  id,
  close,
}: {
  item: Answer;
  id: string;
  close: () => void;
}) {
  const [copy, set] = useState("Copy answer");
  return (
    <section>
      <h3>{item.question}</h3>
      <div className="answer">{item.answer}</div>
      {item.citations.length ? (
        <div className="sources">
          <strong>Sources</strong>
          {item.citations.map((c, i) => (
            <Link
              className="line textLink"
              key={i}
              href={"/workspace/" + id + "/page/" + c.pageId}
              onNavigate={close}
            >
              <BookOpen />
              {c.pageName}
            </Link>
          ))}
        </div>
      ) : (
        <small>
          {item.answer.startsWith("I couldn't find")
            ? "No matching pages"
            : "No sources were cited. Check the answer against your pages."}
        </small>
      )}
      <button
        className="line"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(item.answer);
            set("Copied");
          } catch {
            set("Select the answer to copy manually");
          }
        }}
      >
        <Copy />
        <span role="status">{copy}</span>
      </button>
    </section>
  );
}
