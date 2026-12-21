"use client";
import { type Editor, useEditorState } from "@tiptap/react";
import { useState } from "react";
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Code,
  Link2,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  ListChecks,
  Quote,
  Minus,
  Highlighter,
  Undo2,
  Redo2,
  Code2,
  RemoveFormatting,
  type LucideIcon,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button, Alert } from "@/components/ui/Button";

export function EditorToolbar({ editor }: { editor: Editor | null }) {
  const [url, change] = useState<string | null>(null),
    [error, fail] = useState("");
  const state = useEditorState({
    editor,
    selector: ({ editor: e }) =>
      e && {
        undo: e.can().undo(),
        redo: e.can().redo(),
        marks: [
          "bold",
          "italic",
          "underline",
          "strike",
          "highlight",
          "code",
          "link",
          "bulletList",
          "orderedList",
          "taskList",
          "blockquote",
          "codeBlock",
        ].filter((key) => e.isActive(key)),
        heading: [1, 2, 3].find((level) => e.isActive("heading", { level })),
      },
  });
  if (!editor || !state) return null;
  const chain = () => editor.chain().focus();
  function tool(
    title: string,
    Icon: LucideIcon,
    run: () => void,
    key?: string | number,
    disabled = false,
  ) {
    return (
      <button
        type="button"
        className="icon"
        title={title}
        aria-label={title}
        disabled={disabled}
        aria-pressed={
          typeof key === "number"
            ? state?.heading === key
            : key
              ? state?.marks.includes(key)
              : undefined
        }
        onMouseDown={(e) => e.preventDefault()}
        onClick={run}
      >
        <Icon />
      </button>
    );
  }
  return (
    <div className="format" role="group" aria-label="Formatting">
      {tool("Undo", Undo2, () => chain().undo().run(), undefined, !state.undo)}
      {tool("Redo", Redo2, () => chain().redo().run(), undefined, !state.redo)}
      <i />
      {tool(
        "Heading 1",
        Heading1,
        () => chain().toggleHeading({ level: 1 }).run(),
        1,
      )}
      {tool(
        "Heading 2",
        Heading2,
        () => chain().toggleHeading({ level: 2 }).run(),
        2,
      )}
      {tool(
        "Heading 3",
        Heading3,
        () => chain().toggleHeading({ level: 3 }).run(),
        3,
      )}
      <i />
      {tool("Bold", Bold, () => chain().toggleBold().run(), "bold")}
      {tool("Italic", Italic, () => chain().toggleItalic().run(), "italic")}
      {tool(
        "Underline",
        Underline,
        () => chain().toggleUnderline().run(),
        "underline",
      )}
      {tool(
        "Strike",
        Strikethrough,
        () => chain().toggleStrike().run(),
        "strike",
      )}
      {tool(
        "Highlight",
        Highlighter,
        () => chain().toggleHighlight().run(),
        "highlight",
      )}
      {tool("Inline code", Code, () => chain().toggleCode().run(), "code")}
      {tool(
        "Link",
        Link2,
        () => {
          fail("");
          change(editor.getAttributes("link").href ?? "");
        },
        "link",
      )}
      <i />
      {tool(
        "Bullet list",
        List,
        () => chain().toggleBulletList().run(),
        "bulletList",
      )}
      {tool(
        "Numbered list",
        ListOrdered,
        () => chain().toggleOrderedList().run(),
        "orderedList",
      )}
      {tool(
        "Task list",
        ListChecks,
        () => chain().toggleTaskList().run(),
        "taskList",
      )}
      {tool(
        "Quote",
        Quote,
        () => chain().toggleBlockquote().run(),
        "blockquote",
      )}
      {tool(
        "Code block",
        Code2,
        () => chain().toggleCodeBlock().run(),
        "codeBlock",
      )}
      {tool("Divider", Minus, () => chain().setHorizontalRule().run())}
      {tool("Clear formatting", RemoveFormatting, () =>
        chain().clearNodes().unsetAllMarks().run(),
      )}
      {url !== null && (
        <Modal title="Link" close={() => change(null)}>
          <form
            className="fields"
            onSubmit={(e) => {
              e.preventDefault();
              const href = url.trim();
              if (!/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(href)) {
                fail(
                  "Use a web address beginning with https://, an email link, or a relative path.",
                );
                return;
              }
              const command = chain().extendMarkRange("link");
              const ok =
                editor.state.selection.empty && !editor.isActive("link")
                  ? command
                      .insertContent({
                        type: "text",
                        text: href,
                        marks: [{ type: "link", attrs: { href } }],
                      })
                      .run()
                  : command.setLink({ href }).run();
              if (ok) change(null);
              else fail("Check the link and try again.");
            }}
          >
            <label>
              Address
              <input
                value={url}
                data-focus
                required
                onChange={(e) => change(e.target.value)}
                placeholder="https://"
              />
            </label>
            <Alert>{error}</Alert>
            <div className="actions">
              {editor.isActive("link") && (
                <Button
                  onClick={() => {
                    chain().extendMarkRange("link").unsetLink().run();
                    change(null);
                  }}
                >
                  Remove link
                </Button>
              )}
              <Button className="primary" type="submit">
                Apply link
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
