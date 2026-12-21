"use client";
import { useCallback, useEffect, useState } from "react";
import { useEditor, EditorContent, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import Typography from "@tiptap/extension-typography";
import Highlight from "@tiptap/extension-highlight";
import TaskList from "@tiptap/extension-task-list";
import TaskItem from "@tiptap/extension-task-item";
import CharacterCount from "@tiptap/extension-character-count";
import { updatePageContent } from "@/app/actions/pages";
import { Button, Alert } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useLibrary } from "../../Shell";
import { EditorToolbar } from "./EditorToolbar";

export default function Editor({
  id,
  html,
  done,
}: {
  id: string;
  html: string;
  done: (saved: boolean) => void;
}) {
  const { drafts } = useLibrary();
  const [busy, wait] = useState(false),
    [error, fail] = useState(""),
    [discard, confirm] = useState(false);
  const [dirty, mark] = useState(drafts.has(id));
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        link: {
          openOnClick: false,
          HTMLAttributes: { rel: "noopener noreferrer", target: "_blank" },
        },
      }),
      Placeholder.configure({ placeholder: "Start writing…" }),
      Typography,
      Highlight,
      TaskList,
      TaskItem.configure({ nested: true }),
      CharacterCount,
    ],
    content: drafts.get(id) ?? html,
    autofocus: "start",
    editorProps: {
      attributes: {
        class: "prose",
        "aria-label": "Page content",
        role: "textbox",
        "aria-multiline": "true",
        spellcheck: "true",
      },
    },
    onUpdate: ({ editor }) => {
      drafts.set(id, editor.getHTML());
      mark(true);
    },
  });
  const counts = useEditorState({
    editor,
    selector: ({ editor }) =>
      editor
        ? {
            words: editor.storage.characterCount.words(),
            chars: editor.storage.characterCount.characters(),
          }
        : null,
  });
  const save = useCallback(async () => {
    if (!editor || busy || discard) return;
    wait(true);
    fail("");
    editor.setEditable(false, false);
    try {
      await updatePageContent({ pageId: id, content: editor.getHTML() });
      drafts.delete(id);
      done(true);
    } catch {
      fail(
        "Save couldn’t be confirmed. Your draft is still here. Check your connection and try saving again.",
      );
      editor.setEditable(true, false);
      wait(false);
    }
  }, [editor, busy, discard, id, drafts, done]);
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (!document.querySelector("dialog[open]")) save();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [save]);
  return (
    <div className="editing">
      <div className="tools">
        <div className="between">
          <small role="status">
            {busy ? "Saving…" : dirty ? "Unsaved changes" : "Editing"}
          </small>
          <div className="line">
            <Button
              disabled={busy}
              onClick={() => (dirty ? confirm(true) : done(false))}
            >
              Cancel
            </Button>
            <Button
              busy={busy}
              disabled={!editor}
              className="primary"
              onClick={save}
            >
              Save
            </Button>
          </div>
        </div>
        <fieldset disabled={busy}>
          <EditorToolbar editor={editor} />
        </fieldset>
        <Alert>{error}</Alert>
      </div>
      <EditorContent editor={editor} />
      {counts && (
        <small>
          {counts.words} words · {counts.chars} characters
        </small>
      )}
      {discard && (
        <Modal title="Discard changes?" close={() => confirm(false)}>
          <p>Your unsaved edits will be lost.</p>
          <div className="actions">
            <Button onClick={() => confirm(false)}>Keep editing</Button>
            <Button
              className="danger"
              onClick={() => {
                drafts.delete(id);
                done(false);
              }}
            >
              Discard changes
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
