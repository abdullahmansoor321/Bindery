import DOMPurify from "isomorphic-dompurify";

export function documentHtml(content: unknown) {
  if (!content || typeof content !== "object") return "";
  if ("html" in content && typeof content.html === "string") {
    return DOMPurify.sanitize(content.html, {
      USE_PROFILES: { html: true },
      FORBID_TAGS: ["style", "form", "button", "iframe"],
      FORBID_ATTR: ["style"],
    });
  }
  if ("text" in content && typeof content.text === "string") {
    return content.text
      .split("\n")
      .map(
        (line) =>
          "<p>" +
          line
            .replaceAll("&", "&amp;")
            .replaceAll("<", "&lt;")
            .replaceAll(">", "&gt;") +
          "</p>",
      )
      .join("");
  }
  return "";
}
export function dateLabel(date: Date) {
  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}
export const validId = (value: string) =>
  /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(value);
