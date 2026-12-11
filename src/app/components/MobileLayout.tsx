import { useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import chevronIcon from "../../assets/m-chevron.svg";
import chevronDimIcon from "../../assets/m-chevron-dim.svg";
import triangleIcon from "../../assets/m-triangle.svg";

/* ═══ Mobile layout: top nav, breadcrumb, filter dropdown ═══ */

export const M_PAD = 12;
export const M_CONTACT_EMAIL = "heo0eunje@gmail.com";

const font: CSSProperties = { fontFamily: "'Switzer', sans-serif", fontWeight: 400, fontStyle: "normal" };
export const m16: CSSProperties = { ...font, fontSize: "16px", lineHeight: "20.8px", letterSpacing: "-0.0762px", color: "black" };
export const m12: CSSProperties = { ...font, fontSize: "14px", lineHeight: "22px", letterSpacing: "-0.0762px", color: "#262626" };

const resetButton: CSSProperties = {
  background: "none",
  border: "none",
  padding: 0,
  margin: 0,
  cursor: "pointer",
  color: "inherit",
  font: "inherit",
  textAlign: "inherit",
};

/* ── Top navigation: 12px margins, the four labels spread with equal space between them ── */
type NavItem = { label: string; onClick?: () => void; href?: string };

export function MobileNav({ onHome, onAbout, onWork }: { onHome: () => void; onAbout: () => void; onWork: () => void }) {
  const items: NavItem[] = [
    { label: "EUNJE HEO", onClick: onHome },
    { label: "ABOUT", onClick: onAbout },
    { label: "WORK", onClick: onWork },
    { label: "CONTACT", href: `mailto:${M_CONTACT_EMAIL}` },
  ];
  return (
    <div
      style={{
        position: "absolute",
        top: "15px",
        left: `${M_PAD}px`,
        right: `${M_PAD}px`,
        height: "31px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
      {items.map((it) => {
        const boxStyle: CSSProperties = {
          ...resetButton,
          ...m16,
          display: "block",
          textAlign: "left",
          whiteSpace: "nowrap",
          textDecoration: "none",
          lineHeight: "31px",
        };
        return it.href ? (
          <a key={it.label} href={it.href} style={boxStyle}>{it.label}</a>
        ) : (
          <button key={it.label} type="button" onClick={it.onClick} style={boxStyle}>{it.label}</button>
        );
      })}
    </div>
  );
}

/* ── Breadcrumb: > WORK > All > Selected ── */
export type Crumb = { label: string; dim?: boolean; onClick?: () => void };

/** `besideFilter`: leave room for the ▼ [All] filter on the right; otherwise run to the right margin. */
export function Breadcrumb({ crumbs, besideFilter = true }: { crumbs: Crumb[]; besideFilter?: boolean }) {
  return (
    <div style={{ position: "absolute", top: "70px", left: `${M_PAD}px`, right: besideFilter ? "90px" : `${M_PAD}px`, display: "flex", alignItems: "center", gap: "12px", overflow: "hidden" }}>
      {crumbs.map((c, i) => (
        <button
          key={i}
          type="button"
          onClick={c.onClick}
          disabled={!c.onClick}
          style={{ ...resetButton, display: "flex", alignItems: "center", gap: "12px", minWidth: 0, flex: i === crumbs.length - 1 ? "0 1 auto" : "none", cursor: c.onClick ? "pointer" : "default" }}
        >
          {/* A down chevron (12×6) turned -90° → ">" in a 6×12 box */}
          <span style={{ width: "6px", height: "12px", flex: "none", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ display: "block", width: "12px", height: "6px", transform: "rotate(-90deg)", position: "relative", flex: "none" }}>
              <img
                alt=""
                src={c.dim ? chevronDimIcon : chevronIcon}
                style={{ position: "absolute", inset: "-5.38% -2.69% -10.61% -2.61%", width: "auto", height: "auto", maxWidth: "none", display: "block" }}
                width={12.6365}
                height={6.95938}
              />
            </span>
          </span>
          <span
            style={{
              ...m12,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              opacity: c.dim ? 0.4 : 1,
              transition: "opacity 0.25s ease",
            }}
          >
            {c.label}
          </span>
        </button>
      ))}
    </div>
  );
}

/* ── ▼ [All] filter dropdown, top right ── */
export function FilterDropdown({
  options,
  active,
  onSelect,
  renderLabel,
}: {
  options: string[];
  active: string;
  onSelect: (label: string) => void;
  renderLabel: (label: string) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  return (
    <div ref={ref} style={{ position: "absolute", top: "70px", right: `${M_PAD}px`, zIndex: 5 }}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        style={{ ...resetButton, display: "flex", alignItems: "center", gap: "4px" }}
      >
        <img
          alt=""
          src={triangleIcon}
          width={11}
          height={6}
          style={{ display: "block", transform: open ? "rotate(180deg)" : "none", transition: "transform 0.25s ease" }}
        />
        <span style={{ ...m12, whiteSpace: "nowrap", display: "inline-flex", alignItems: "center" }}>[{renderLabel(active)}]</span>
      </button>

      <div
        style={{
          position: "absolute",
          top: "100%",
          right: 0,
          background: "white",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-end",
          padding: "4px 0 8px 16px",
          opacity: open ? 1 : 0,
          transform: open ? "translateY(0)" : "translateY(-4px)",
          pointerEvents: open ? "auto" : "none",
          transition: "opacity 0.2s ease, transform 0.2s ease",
        }}
      >
        {options.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => {
              onSelect(opt);
              setOpen(false);
            }}
            style={{
              ...resetButton,
              ...m12,
              whiteSpace: "nowrap",
              display: "inline-flex",
              alignItems: "center",
              opacity: opt === active ? 1 : 0.4,
              transition: "opacity 0.2s ease",
            }}
          >
            {renderLabel(opt)}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Fixed top bar (nav + breadcrumb row) over a scrolling content area starting at y=108. */
export function MobileShell({ bar, children, scrollKey }: { bar: ReactNode; children: ReactNode; scrollKey: string }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [scrollKey]);

  return (
    <div style={{ position: "fixed", inset: 0, display: "flex", flexDirection: "column", background: "white" }}>
      <div style={{ position: "relative", height: "100px", flex: "none", background: "white", zIndex: 10 }}>{bar}</div>
      <div ref={scrollRef} style={{ flex: 1, overflowY: "auto", WebkitOverflowScrolling: "touch" }}>
        {children}
      </div>
    </div>
  );
}
