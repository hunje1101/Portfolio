import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import chevron from "../../assets/chevron.svg";

/* Same motion as the About page CV panel */
const REVEAL_MS = 550;
const REVEAL_EASE = "cubic-bezier(0.4, 0, 0.2, 1)";
export const LINE_REVEAL_MS = REVEAL_MS;
/** After content has folded into its line, the empty space closes over this long */
export const FOLD_COLLAPSE_MS = 300;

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

/** `[label]` with a sideways chevron — "›" when closed (dimmed, click to unfold), "‹" when open (click to fold back). */
export function Toggle({
  label,
  open,
  onToggle,
  dim,
  style,
}: {
  label: string;
  open: boolean;
  onToggle: () => void;
  /** Force 40% without turning the chevron (defaults to dim when closed) */
  dim?: boolean;
  style?: CSSProperties;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="tree-toggle"
      aria-expanded={open}
      style={{
        ...resetButton,
        display: "flex",
        alignItems: "center",
        gap: "11px",
        height: "21px",
        // Colour changes the moment it is clicked; the chevron and line follow
        opacity: (dim ?? !open) ? DIM : 1,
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
            // The asset points down: turned to "‹" when open, "›" when closed
            transform: `rotate(${open ? 90 : -90}deg)`,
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
/**
 * [Tittle] toggle with the [Categories] column header beside it. The header
 * belongs to the table: when [Tittle] closes it slides left under the toggle
 * and fades, together with the rows folding into the line.
 */
export function CategoryHeaderRow({ toggle, open = true }: { toggle: ReactNode; open?: boolean }) {
  const move = `left ${REVEAL_MS}ms ${REVEAL_EASE}`;
  return (
    <div style={{ position: "relative", paddingTop: "7px", height: "28px", boxSizing: "border-box" }}>
      <div style={{ position: "relative", zIndex: 1, display: "inline-block", background: "#fbfbfb" }}>{toggle}</div>
      <span
        aria-hidden={!open}
        style={{
          ...ellipsis,
          lineHeight: "20.8px",
          position: "absolute",
          top: "7px",
          left: open ? `calc(50% + ${TREE_INDENT / 2}px)` : "0px",
          maxWidth: `calc(50% - ${TREE_INDENT / 2}px)`,
          opacity: open ? 1 : 0,
          transition: open ? `${move}, opacity 0.3s ease` : `${move}, opacity 0.3s ease 0.1s`,
          pointerEvents: "none",
        }}
      >
        [Categories]
      </span>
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

/**
 * Window on the right of a line. Closing, its content slides left into the
 * line and vanishes there; opening, it slides back out of the line.
 */
function FoldWindow({ open, width, children }: { open: boolean; width?: number; children: ReactNode }) {
  return (
    <div style={{ width: open ? "100%" : "0%", overflow: "hidden", transition: `width ${REVEAL_MS}ms ${REVEAL_EASE}` }}>
      <div
        style={{
          width,
          opacity: open ? 1 : 0,
          transform: open ? "translateX(0)" : "translateX(-100%)",
          transition: open
            ? `transform ${REVEAL_MS}ms ${REVEAL_EASE}, opacity 0.3s ease`
            : `transform ${REVEAL_MS}ms ${REVEAL_EASE}, opacity 0.3s ease 0.25s`,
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
  // Height: opens straight away, closes only after the content has folded into the line
  const [tall, setTall] = useState(open);
  const [ref, innerW] = useInnerWidth(TREE_INDENT);

  useEffect(() => {
    if (open) {
      setRendered(true);
      setTall(true);
      const t = setTimeout(() => setExpanded(true), 30);
      return () => clearTimeout(t);
    }
    setExpanded(false);
    const t1 = setTimeout(() => setTall(false), REVEAL_MS);
    const t2 = setTimeout(() => setRendered(false), REVEAL_MS + FOLD_COLLAPSE_MS);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [open]);

  if (!rendered && !holdLine) return null;
  return (
    <div
      style={{
        display: "grid",
        gridTemplateRows: tall || holdLine ? "1fr" : "0fr",
        transition: `grid-template-rows ${FOLD_COLLAPSE_MS}ms ${REVEAL_EASE}`,
      }}
    >
      <div ref={ref} style={{ minHeight: 0, overflow: "hidden" }}>
        <Branch>
          <FoldWindow open={expanded} width={innerW}>
            {rendered ? children : null}
          </FoldWindow>
        </Branch>
      </div>
    </div>
  );
}

/**
 * The [Whole Archive] view coming out of the [Selected] line.
 * Closed: [Selected] and its line sit where they are on the home view (left).
 * Open: [Selected] stays put at 40%; only its line travels to the right edge,
 * revealing all projects behind it on the rows below.
 */
/** Height of the [Selected] row: 7px above + 21px toggle + 8px to the content below */
const SELECTED_ROW_H = 36;

export function LineReveal({ open, header, children }: { open: boolean; header: ReactNode; children: ReactNode }) {
  const [ref, innerW] = useInnerWidth(CONTENT_PAD_RIGHT);

  return (
    <div ref={ref} style={{ position: "relative", paddingRight: `${CONTENT_PAD_RIGHT}px` }}>
      {/* [Selected] label stays where it is on the home view (dimmed); only its line travels */}
      <div style={{ position: "absolute", top: "7px", left: 0, zIndex: 1 }}>{header}</div>

      {/* The travelling line */}
      <div
        style={{
          position: "absolute",
          top: `${SELECTED_ROW_H}px`,
          bottom: 0,
          width: "0.8px",
          background: "black",
          left: open ? "calc(100% - 0.8px)" : "0px",
          opacity: open ? DIM : 1,
          transition: `left ${REVEAL_MS}ms ${REVEAL_EASE}, opacity ${REVEAL_MS}ms ease`,
        }}
      />

      {/* [Selected] keeps its own row (as on the home view); the full list starts on the row below, like [Tittle] did */}
      <div style={{ paddingTop: `${SELECTED_ROW_H}px` }}>
        <FoldWindow open={open} width={innerW}>{children}</FoldWindow>
      </div>
    </div>
  );
}
