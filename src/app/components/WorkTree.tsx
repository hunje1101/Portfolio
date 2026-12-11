import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import chevron from "../../assets/chevron.svg";

/* Same motion as the About page CV panel */
const REVEAL_MS = 550;
const REVEAL_EASE = "cubic-bezier(0.4, 0, 0.2, 1)";
export const LINE_REVEAL_MS = REVEAL_MS;

/* ── Desktop layout measurements (designed at a 1512px wide window) ── */
export const NAME_COL_W = 187;
export const ABOUT_COL_W = 97;
export const CONTENT_LEFT = NAME_COL_W + ABOUT_COL_W; // 284
export const TREE_INDENT = 20;
export const HEADER_H = 54;
export const CONTENT_PAD_RIGHT = 21;
/** Unselected / closed items */
export const DIM = 0.4;

export const text16: CSSProperties = {
  fontFamily: "'Switzer', sans-serif",
  fontSize: "16px",
  lineHeight: "20.8px",
  letterSpacing: "-0.0762px",
  fontWeight: 400,
  color: "black",
};

export const text18: CSSProperties = { ...text16, fontSize: "18px" };
export const text12: CSSProperties = { ...text16, fontSize: "12px" };

const resetButton: CSSProperties = {
  background: "none",
  border: "none",
  padding: 0,
  margin: 0,
  cursor: "pointer",
};

/** `[label]` with a chevron — ">" when open, "<" when closed (dimmed). */
export function Toggle({
  label,
  open,
  onToggle,
  style,
}: {
  label: string;
  open: boolean;
  onToggle: () => void;
  style?: CSSProperties;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="dim-btn"
      aria-expanded={open}
      style={{
        ...resetButton,
        display: "flex",
        alignItems: "center",
        gap: "11px",
        height: "21px",
        opacity: open ? 1 : DIM,
        transition: "opacity 0.25s ease",
        ...style,
      }}
    >
      <span style={{ width: 8, height: 16.5, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
        <img
          src={chevron}
          alt=""
          width={17.1266}
          height={8.95459}
          style={{
            display: "block",
            maxWidth: "none",
            flex: "none",
            transform: `rotate(${open ? -90 : 90}deg)`,
            transition: "transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          }}
        />
      </span>
      <span style={{ ...text16, whiteSpace: "nowrap" }}>[{label}]</span>
    </button>
  );
}

/**
 * Content under an open toggle: a 1px vertical guide starting 8px below the
 * toggle, content indented 20px. A nested toggle header adds 7px on top.
 */
export function Branch({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <div
      style={{
        marginTop: "8px",
        // 0.8px guide line + 19.2px = 20px indent
        paddingLeft: `${TREE_INDENT - 0.8}px`,
        borderLeft: "0.8px solid black",
        position: "relative",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export type TableRow = {
  key: string;
  title: string;
  categories: string;
  onClick?: () => void;
};

/** Title | Categories split the table row half and half at every width */
const TABLE_COLUMNS = "minmax(0, 1fr) minmax(0, 1fr)";

/** One line only; anything longer than its half ends in "..." */
const ellipsis: CSSProperties = {
  ...text16,
  lineHeight: "20px",
  minWidth: 0,
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
};

/**
 * The header row starts one indent (20px) left of the table, so its first
 * column is half the table plus that indent: [Categories] lines up with the
 * categories column below.
 */
export function CategoryHeaderRow({ toggle }: { toggle: ReactNode }) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: `calc(50% + ${TREE_INDENT / 2}px) minmax(0, 1fr)`,
        alignItems: "center",
        paddingTop: "7px",
      }}
    >
      <div>{toggle}</div>
      <span style={{ ...ellipsis, lineHeight: "20.8px" }}>[Categories]</span>
    </div>
  );
}

export function ProjectTable({ rows }: { rows: TableRow[] }) {
  return (
    <div style={{ borderBottom: "0.8px solid black" }}>
      {rows.map((r) => (
        <div
          key={r.key}
          onClick={r.onClick}
          className="work-table-row"
          style={{
            display: "grid",
            gridTemplateColumns: TABLE_COLUMNS,
            borderTop: "0.8px solid black",
            height: "28px",
            boxSizing: "border-box",
            paddingTop: "3.2px",
            cursor: r.onClick ? "pointer" : "default",
          }}
        >
          <span style={{ ...ellipsis, paddingRight: "16px" }} title={r.title}>{r.title}</span>
          <span style={ellipsis} title={r.categories}>{r.categories}</span>
        </div>
      ))}
    </div>
  );
}

/** Left column: name, contact, social links. */
/** Status pills under "Announcement" in the left column — edit the labels here. */
const ANNOUNCEMENTS = [
  {
    label: "Website WIP",
    background:
      "linear-gradient(0deg, rgb(255, 229, 0) 5.7692%, rgba(255, 229, 0, 0) 91.708%, rgb(255, 229, 0) 125%), linear-gradient(90deg, rgb(255, 254, 227) 0%, rgb(255, 254, 227) 100%)",
  },
  {
    label: "Practice Research WIP",
    background:
      "linear-gradient(0deg, rgb(0, 255, 17) 5.7692%, rgba(155, 239, 7, 0.391) 82.477%, rgba(255, 229, 0, 0) 91.708%, rgb(0, 255, 17) 110.01%), linear-gradient(90deg, rgb(255, 254, 227) 0%, rgb(255, 254, 227) 100%)",
  },
];

export function NameColumn() {
  return (
    <aside
      style={{
        position: "relative",
        width: NAME_COL_W,
        minWidth: NAME_COL_W,
        height: "100%",
        borderRight: "0.8px solid black",
      }}
    >
      <div
        style={{
          height: "58px",
          borderBottom: "0.8px solid black",
          display: "flex",
          justifyContent: "center",
          paddingTop: "17px",
          boxSizing: "border-box",
        }}
      >
        <span style={{ ...text18, letterSpacing: 0, whiteSpace: "nowrap" }}>EUNJE HEO</span>
      </div>

      <div style={{ padding: "5px 20px 0", width: 146 + 40, boxSizing: "border-box" }}>
        <div style={{ ...text12, height: "15px", display: "flex", alignItems: "center", marginBottom: "-2px" }}>
          Contact for inquiry
        </div>
        <a href="mailto:heo0eunje@gmail.com" style={{ display: "flex", gap: "8px", alignItems: "flex-start", textDecoration: "none" }}>
          <span style={{ ...text16, fontSize: "13px", width: "10px", height: "21px" }}>→</span>
          <span
            className="hover:opacity-70 transition-opacity"
            style={{ ...text12, lineHeight: "16px", padding: "2px 8px 2px 4px", whiteSpace: "nowrap" }}
          >
            heo0eunje@gmail.com
          </span>
        </a>
      </div>

      {/* Announcement: rule across the column, centred underlined label, status pills */}
      <div style={{ position: "absolute", top: "100px", left: 0, right: 0, borderTop: "0.8px solid black" }} />
      <div
        style={{
          ...text12,
          position: "absolute",
          top: "113px",
          left: 0,
          right: 0,
          height: "15px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        Announcement
      </div>
      <div style={{ position: "absolute", top: "129px", left: "51px", width: "85px", borderTop: "0.8px solid black" }} />
      {ANNOUNCEMENTS.map((a, i) => (
        <div
          key={a.label}
          style={{
            ...text12,
            lineHeight: "16px",
            position: "absolute",
            top: `${145 + i * 27}px`,
            left: "20px",
            width: "147px",
            height: "21px",
            borderRadius: "100px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            whiteSpace: "nowrap",
            backgroundImage: a.background,
          }}
        >
          {a.label}
        </div>
      ))}

      <div style={{ position: "absolute", left: 20, right: 18, bottom: 12, display: "flex", justifyContent: "space-between" }}>
        <a href="https://www.behance.net/eunje_heo" target="_blank" rel="noopener noreferrer" style={{ ...text12, textDecoration: "none" }}>
          Behance
        </a>
        <a href="https://www.linkedin.com/in/eunje-heo-966364377/" target="_blank" rel="noopener noreferrer" style={{ ...text12, textDecoration: "none" }}>
          Linkedin
        </a>
      </div>
    </aside>
  );
}

/** Second column: ABOUT link. */
export function AboutColumn({ active, onClick }: { active: boolean; onClick: () => void }) {
  return (
    <div style={{ width: ABOUT_COL_W, minWidth: ABOUT_COL_W, height: "100%", borderRight: "0.8px solid black" }}>
      <button
        type="button"
        onClick={onClick}
        className="dim-btn"
        style={{ ...resetButton, ...text18, marginTop: "17px", marginLeft: "18px", opacity: active ? 1 : DIM, transition: "opacity 0.25s ease" }}
      >
        ABOUT
      </button>
    </div>
  );
}

/** Keeps an element's content at a fixed width while its window opens or closes, so nothing reflows. */
function useInnerWidth(subtract: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState<number>();
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setW(el.clientWidth - subtract);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [subtract]);
  return [ref, w] as const;
}

/** Window that grows to the right of a line / folds back into it. */
function FoldWindow({ open, width, children }: { open: boolean; width?: number; children: ReactNode }) {
  return (
    <div style={{ width: open ? "100%" : "0%", overflow: "hidden", transition: `width ${REVEAL_MS}ms ${REVEAL_EASE}` }}>
      <div
        style={{
          width,
          opacity: open ? 1 : 0,
          transform: open ? "translateX(0)" : "translateX(-20px)",
          transition: open
            ? "opacity 0.4s ease 0.15s, transform 0.4s ease 0.15s"
            : "opacity 0.3s ease, transform 0.3s ease",
        }}
      >
        {children}
      </div>
    </div>
  );
}

/**
 * A branch whose content folds into its guide line (like the About CV) and
 * unfolds back out of it. Once folded, the content and line are removed so
 * the space closes — unless `holdLine` keeps the line for the next step.
 */
export function FoldBranch({ open, holdLine = false, children }: { open: boolean; holdLine?: boolean; children: ReactNode }) {
  const [rendered, setRendered] = useState(open);
  const [expanded, setExpanded] = useState(open);
  const [ref, innerW] = useInnerWidth(TREE_INDENT);

  useEffect(() => {
    if (open) {
      setRendered(true);
      const t = setTimeout(() => setExpanded(true), 30);
      return () => clearTimeout(t);
    }
    setExpanded(false);
    const t = setTimeout(() => setRendered(false), REVEAL_MS);
    return () => clearTimeout(t);
  }, [open]);

  if (!rendered && !holdLine) return null;
  return (
    <div ref={ref}>
      <Branch>
        <FoldWindow open={expanded} width={innerW}>
          {rendered ? children : null}
        </FoldWindow>
      </Branch>
    </div>
  );
}

/**
 * The [Index] view coming out of the [Selected] line.
 * Closed: [Selected] and its line sit where they are on the home view (left).
 * Open: the label and line travel together to the right edge and all projects
 * are revealed behind them.
 */
export function LineReveal({ open, header, children }: { open: boolean; header: ReactNode; children: ReactNode }) {
  const [ref, innerW] = useInnerWidth(CONTENT_PAD_RIGHT);
  const headerRef = useRef<HTMLDivElement>(null);
  const [headerW, setHeaderW] = useState(0);
  useLayoutEffect(() => {
    if (headerRef.current) setHeaderW(headerRef.current.offsetWidth);
  }, []);

  return (
    <div ref={ref} style={{ position: "relative", paddingRight: `${CONTENT_PAD_RIGHT}px` }}>
      {/* [Selected] label: starts on the left like the home view, ends right-aligned to the line (+2px) */}
      <div
        ref={headerRef}
        style={{
          position: "absolute",
          top: "7px",
          left: open ? `calc(100% - ${headerW - 2}px)` : "0px",
          zIndex: 1,
          background: "#fbfbfb",
          transition: `left ${REVEAL_MS}ms ${REVEAL_EASE}`,
        }}
      >
        {header}
      </div>

      {/* The travelling line */}
      <div
        style={{
          position: "absolute",
          top: "36px",
          bottom: 0,
          width: "0.8px",
          background: "black",
          left: open ? "calc(100% - 0.8px)" : "0px",
          opacity: open ? DIM : 1,
          transition: `left ${REVEAL_MS}ms ${REVEAL_EASE}, opacity ${REVEAL_MS}ms ease`,
        }}
      />

      <FoldWindow open={open} width={innerW}>{children}</FoldWindow>
    </div>
  );
}
