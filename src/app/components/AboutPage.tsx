import React, { useState } from "react";
import { Toggle, Branch, text16, TREE_INDENT, CONTENT_PAD_RIGHT } from "./WorkTree";
import { intro, experiences, awards, education } from "../../content/about";
import type { CvRow } from "../../content/about";

/* ═══ Desktop About: [Intro] › [Bio] tree with intro text and CV tables ═══ */


const cvText: React.CSSProperties = {
  ...text16,
  minWidth: 0,
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
};

/** Year (197px) · name · organisation (353px, right-aligned); rows separated by 0.8px lines with 4px above and below */
function CvTable({ title, rows }: { title: string; rows: CvRow[] }) {
  return (
    <section style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
      <span style={text16}>[{title}]</span>
      <div style={{ borderBottom: "0.8px solid black" }}>
        {rows.map((r, i) => (
          <div
            key={i}
            style={{
              display: "grid",
              gridTemplateColumns: "197px minmax(0, 1fr) minmax(0, 353px)",
              columnGap: "20px",
              borderTop: "0.8px solid black",
              padding: "4px 0",
            }}
          >
            <span style={cvText} title={r.year}>{r.year}</span>
            <span style={cvText} title={r.name}>{r.name}</span>
            <span style={{ ...cvText, textAlign: "right" }} title={r.type}>{r.type}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export function AboutTree() {
  const [bioOpen, setBioOpen] = useState(true);
  const [titleOpen, setTitleOpen] = useState(true);

  return (
    // CV tables end 16px further in than the Work table
    <div style={{ padding: `0 ${CONTENT_PAD_RIGHT + 16}px 40px ${TREE_INDENT}px` }}>
      <Toggle label="Intro" open={bioOpen} onToggle={() => setBioOpen((o) => !o)} />
      {bioOpen && (
        <Branch>
          <div style={{ paddingTop: "7px" }}>
            <Toggle label="Bio" open={titleOpen} onToggle={() => setTitleOpen((o) => !o)} />
          </div>
          <Branch>
            {titleOpen && (
              <div style={{ paddingTop: "8px", display: "flex", flexDirection: "column", gap: "40px" }}>
                <div style={{ ...text16, maxWidth: "510px", display: "flex", flexDirection: "column", gap: "20.8px" }}>
                  {intro.map((para, i) => (
                    <p key={i} style={{ margin: 0 }}>{para}</p>
                  ))}
                </div>
                <CvTable title="Experience" rows={experiences} />
                <CvTable title="Awards" rows={awards} />
                <CvTable title="Education" rows={education} />
              </div>
            )}
          </Branch>
        </Branch>
      )}
    </div>
  );
}

/* ═══ Mobile About ═══ */

const m12Text: React.CSSProperties = {
  fontFamily: "'Switzer', sans-serif",
  fontWeight: 400,
  fontSize: "14px",
  lineHeight: 1.4,
  letterSpacing: "-0.0762px",
  color: "black",
  margin: 0,
};
const m10Text: React.CSSProperties = m12Text;
const mRule = <div style={{ height: 0, borderTop: "0.8px solid black", width: "100%" }} />;

function MobileCv({ title, rows }: { title: string; rows: CvRow[] }) {
  return (
    <section style={{ display: "flex", flexDirection: "column", gap: "4px", width: "100%" }}>
      <p style={m12Text}>[{title}]</p>
      <div style={{ display: "flex", flexDirection: "column", gap: "4px", width: "100%" }}>
        {mRule}
        {rows.map((r, i) => (
          <React.Fragment key={i}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "16px" }}>
              <p style={{ ...m10Text, flex: 1, minWidth: 0 }}>
                {r.name}, {r.year}
              </p>
              {r.type !== "-" && <p style={{ ...m10Text, maxWidth: "130px", textAlign: "right" }}>{r.type}</p>}
            </div>
            {mRule}
          </React.Fragment>
        ))}
      </div>
    </section>
  );
}

export function MobileAbout({ introOpen, bioOpen, email }: { introOpen: boolean; bioOpen: boolean; email: string }) {
  const contactText: React.CSSProperties = m12Text;
  return (
    <div style={{ padding: "16px 12px 40px", display: "flex", flexDirection: "column", gap: "36px" }}>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <p style={contactText}>Contact for inquiry</p>
        <a href={`mailto:${email}`} style={{ ...contactText, textDecoration: "none" }}>
          → {email}
        </a>
      </div>

      {introOpen && (
        <div className="work-fade-in" style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
          <p style={m12Text}>[Intro]</p>
          <div style={{ display: "flex", flexDirection: "column", gap: `${14 * 1.4}px` }}>
            {intro.map((para, i) => (
              <p key={i} style={m12Text}>{para}</p>
            ))}
          </div>
        </div>
      )}

      {bioOpen && (
        <div className="work-fade-in" style={{ display: "flex", flexDirection: "column", gap: "40px" }}>
          <MobileCv title="Experience" rows={experiences} />
          <MobileCv title="Awards" rows={awards} />
          <MobileCv title="Education" rows={education} />
        </div>
      )}
    </div>
  );
}
