"use client";
import { useState } from "react";
import {
  BookOpen,
  FileText,
  Globe,
  MessagesSquare,
  CornerDownRight,
} from "lucide-react";
const steps = [
  {
    title: "Write a playbook",
    icon: BookOpen,
    copy: "Give each process a page. Keep related checklists and decisions together under a shared chapter.",
  },
  {
    title: "Ask the library",
    icon: MessagesSquare,
    copy: "Ask a question in your own words. Follow a citation to the page behind the answer.",
  },
  {
    title: "Publish a page",
    icon: Globe,
    copy: "Share a release note on the web while the rest of your launch plan stays with the team.",
  },
];
export default function Tour() {
  const [i, set] = useState(0);
  return (
    <section className="tour" id="tour">
      <div className="wrap">
        <div className="between">
          <h2>Inside Bindery</h2>
          <span>Example workspace</span>
        </div>
        <div className="demo">
          <div>
            {steps.map(({ title, icon: Icon, copy }, n) => (
              <button key={title} aria-pressed={i === n} onClick={() => set(n)}>
                <Icon />
                <span>
                  {title}
                  <small>{copy}</small>
                </span>
              </button>
            ))}
          </div>
          <div className="sample" aria-live="polite">
            {i === 1 ? (
              <>
                <span className="line">
                  <MessagesSquare /> Ask Bindery
                </span>
                <h3>Who signs off on launch?</h3>
                <p>
                  The release lead approves the build after support has checked
                  the release notes.
                </p>
                <button className="line textLink" onClick={() => set(0)}>
                  <FileText /> Source · Launch checklist
                </button>
              </>
            ) : i === 2 ? (
              <>
                <span className="line">
                  <Globe /> Public page
                </span>
                <h3>Release notes</h3>
                <p>
                  Map layers are here. Switch between street and satellite views
                  without losing your place.
                </p>
              </>
            ) : (
              <>
                <span className="line">
                  <BookOpen /> Release playbook <CornerDownRight /> Launch
                  checklist
                </span>
                <h3>Launch checklist</h3>
                <ol>
                  <li>Run the final tests on staging.</li>
                  <li>Have support check the release notes.</li>
                  <li>Get build approval from the release lead.</li>
                </ol>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
