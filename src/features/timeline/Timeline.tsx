import { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Clock3,
  Layers3,
  LockKeyhole,
} from "lucide-react";

export function Timeline() {
  const [expanded, setExpanded] = useState(false);
  return (
    <section
      className={`timeline ${expanded ? "expanded" : ""}`}
      aria-label="Animation timeline placeholder"
    >
      <button
        className="timeline-heading"
        aria-expanded={expanded}
        onClick={() => setExpanded((value) => !value)}
      >
        <span>
          <Layers3 size={15} />
          <strong>Timeline</strong>
          <span className="phase-tag">COMING IN PHASE 2</span>
        </span>
        <span className="timeline-right">
          <Clock3 size={13} />
          <span>Bring your architecture to life</span>
          {expanded ? <ChevronDown size={15} /> : <ChevronUp size={15} />}
        </span>
      </button>
      {expanded && (
        <div className="timeline-placeholder">
          <LockKeyhole size={21} />
          <div>
            <strong>A home for your data flows</strong>
            <p>
              Animation tracks, timing, and playback will be available in Phase
              2.
            </p>
          </div>
          <div className="timeline-ruler" aria-hidden="true">
            0s<span>1s</span>
            <span>2s</span>
            <span>3s</span>
            <span>4s</span>
          </div>
        </div>
      )}
    </section>
  );
}
