import { useEffect, useState, useMemo, useCallback, useRef } from "react";
import { ProjectCard } from "./components/ProjectCard";
import { AboutTree, MobileAbout } from "./components/AboutPage";
import { MobileShell, MobileNav, Breadcrumb, FilterDropdown, M_PAD, M_CONTACT_EMAIL } from "./components/MobileLayout";
import type { Crumb } from "./components/MobileLayout";
import { ProjectDetailPage } from "./components/ProjectDetailPage";
import { RipOffIntro } from "./components/splash";
import { projects, Project } from "../content/projects";
import {
  Toggle, Branch, ProjectTable, CategoryHeaderRow, NameColumn, AboutColumn, LineReveal, FoldBranch,
  TREE_INDENT, HEADER_H, CONTENT_PAD_RIGHT, DIM, LINE_REVEAL_MS, FOLD_COLLAPSE_MS, text16, text18,
} from "./components/WorkTree";

function seededRandom(seed: number) {
  const x = Math.sin(seed * 9301 + 49297) * 49297;
  return x - Math.floor(x);
}

type RowDef = { indices: number[]; widths: number[] };

function buildRowWidths(indices: number[], projectList: Project[], rowSeed: number): number[] {
  const hws = indices.map(i => projectList[i]?.home?.[1]);
  if (indices.length === 1) return [1];
  if (indices.length === 2) {
    let split: number;
    if (hws[0] != null) split = hws[0];
    else if (hws[1] != null) split = 1 - hws[1];
    else {
      const hasAward0 = projectList[indices[0]]?.award;
      const hasAward1 = projectList[indices[1]]?.award;
      if (hasAward0 && !hasAward1) split = 0.55 + seededRandom(rowSeed + 77) * 0.05;
      else if (!hasAward0 && hasAward1) split = 0.4 + seededRandom(rowSeed + 77) * 0.05;
      else split = 0.4 + seededRandom(rowSeed + 77) * 0.2;
    }
    return [split, 1 - split];
  }
  if (hws.some(w => w != null)) {
    const total = hws.reduce((s, w) => s + (w ?? 1 / indices.length), 0);
    return hws.map(w => (w ?? 1 / indices.length) / total);
  }
  const awardPos = indices.findIndex(idx => projectList[idx]?.award);
  const a = 0.25 + seededRandom(rowSeed + 88) * 0.2;
  const b = 0.25 + seededRandom(rowSeed + 99) * 0.2;
  const c = 1 - a - b;
  const w = [a, b, c];
  if (awardPos >= 0) {
    const maxI = w.indexOf(Math.max(...w));
    if (maxI !== awardPos) [w[maxI], w[awardPos]] = [w[awardPos], w[maxI]];
  }
  return w;
}

function buildHomeRows(projectList: Project[]): RowDef[] {
  const hasExplicitRows = projectList.some(p => p.home != null);

  if (hasExplicitRows) {
    const groups = new Map<number, number[]>();
    let autoKey = 10000;
    projectList.forEach((p, i) => {
      const key = p.home?.[0] ?? autoKey++;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key)!.push(i);
    });
    return [...groups.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([key, indices]) => ({ indices, widths: buildRowWidths(indices, projectList, key) }));
  }

  const rows: RowDef[] = [];
  let i = 0;
  let rowSeed = 0;
  while (i < projectList.length) {
    const remaining = projectList.length - i;
    const r = seededRandom(rowSeed + 42);
    const cardsInRow = remaining === 1 ? 1 : remaining === 2 ? 2 : r < 0.5 ? 2 : 3;
    const indices: number[] = [];
    for (let j = 0; j < cardsInRow && i < projectList.length; j++, i++) indices.push(i);
    rows.push({ indices, widths: buildRowWidths(indices, projectList, rowSeed) });
    rowSeed++;
  }
  return rows;
}

/* ── Filter categories mapped to project tags ── */
const filterCategories = [
  { label: "All", matchTags: [] },
  { label: "Editorial", matchTags: ["Editorial"] },
  { label: "Graphic", matchTags: ["Graphic", "Content Creation"] },
  { label: "Identity", matchTags: ["Brand Identity", "Identity"] },
  { label: "Interface", matchTags: ["UI Design", "Interface"] },
  { label: "Motion", matchTags: ["Motion"] },
  { label: "Package", matchTags: ["Package", "Package Design"] },
  { label: "Space", matchTags: ["Space", "Space Design"] },
  { label: "Web", matchTags: ["Web Design", "Web"] },
  { label: "★", matchTags: ["★"] },
];

const SmileyIcon = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" xmlns="http://www.w3.org/2000/svg">
    <circle cx="12" cy="12" r="10" />
    <circle cx="9" cy="10" r="1" fill="currentColor" stroke="none" />
    <circle cx="15" cy="10" r="1" fill="currentColor" stroke="none" />
    <path d="M8 14.5C8.5 16 10 17 12 17C14 17 15.5 16 16 14.5" strokeLinecap="round" />
  </svg>
);

/* ── URLs: eunjeheo.com/<project-slug>, /about, / for everything else ── */
function pathFor(page: string, project: Project | null): string {
  if (project) return `/${project.slug}`;
  if (page === "About") return "/about";
  return "/";
}

function readLocation(): { page: string; project: Project | null; known: boolean } {
  const seg = decodeURIComponent(window.location.pathname.replace(/^\/+|\/+$/g, "")).toLowerCase();
  if (seg === "") return { page: "Home", project: null, known: true };
  if (seg === "about") return { page: "About", project: null, known: true };
  const project = projects.find(p => p.slug === seg) ?? null;
  if (!project) return { page: "Home", project: null, known: false };
  return { page: project.hidden ? "All Projects" : "Home", project, known: true };
}

export default function App() {
  const [initial] = useState(readLocation);
  const deepLink = initial.page !== "Home" || initial.project != null;
  const [loaded, setLoaded] = useState(false);
  const [currentPage, setCurrentPage] = useState(initial.page);
  const [allFlipped, setAllFlipped] = useState(false);
  const [activeFilter, setActiveFilter] = useState("All");
  const [isMobile, setIsMobile] = useState(false);
  const [currentProject, setCurrentProject] = useState<Project | null>(initial.project);
  // A direct link (e.g. /handz-up) skips the intro and opens that page
  const [introComplete, setIntroComplete] = useState(deepLink);
  // true on mount so the page-change effect keeps a deep-linked project
  const isPoppingRef = useRef(initial.project != null);

  const navigateTo = useCallback((page: string, project: Project | null = null) => {
    history.pushState({ page, projectKey: project?._key ?? null }, "", pathFor(page, project));
    setCurrentPage(page);
    setCurrentProject(project);
  }, []);

  useEffect(() => {
    history.replaceState(
      { page: initial.page, projectKey: initial.project?._key ?? null },
      "",
      initial.known ? window.location.pathname : "/",
    );
    requestAnimationFrame(() => { isPoppingRef.current = false; });

    const onPopState = (e: PopStateEvent) => {
      const s = e.state as { page: string; projectKey: string | null } | null;
      isPoppingRef.current = true;
      if (!s) {
        setCurrentPage("Home");
        setCurrentProject(null);
      } else {
        setCurrentPage(s.page);
        setCurrentProject(
          s.projectKey ? (projects.find(p => p._key === s.projectKey) ?? null) : null
        );
      }
      requestAnimationFrame(() => { isPoppingRef.current = false; });
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    document.title = currentProject
      ? `${currentProject.projectName} — EUNJE HEO`
      : currentPage === "About" ? "About — EUNJE HEO" : "EUNJE HEO";
  }, [currentProject, currentPage]);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth <= 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setLoaded(true), 100);
    return () => clearTimeout(timer);
  }, []);

  // Handle page transitions
  useEffect(() => {
    if (currentPage === "All Projects") {
      const t = setTimeout(() => setAllFlipped(true), isMobile ? 600 : 500);
      return () => clearTimeout(t);
    } else {
      setAllFlipped(false);
      // The filter is kept across [Selected] toggling
      if (!isPoppingRef.current) setCurrentProject(null);
    }
  }, [currentPage]);

  // Filter projects based on active filter
  // On "Projects" page: show all including hidden. On "Home": hide hidden ones.
  const filteredProjects = useMemo(() => {
    const pool = currentPage === "All Projects"
      ? projects
      : activeFilter === "★"
        ? projects
        : projects.filter((p) => !p.hidden);
    if (activeFilter === "All") return pool;
    const category = filterCategories.find((c) => c.label === activeFilter);
    if (!category) return pool;
    return pool.filter((p) =>
      p.tags.some((tag) =>
        category.matchTags.some(
          (mt) => tag.toLowerCase().includes(mt.toLowerCase())
        )
      )
    );
  }, [activeFilter, currentPage]);

  /* ═══ Desktop: column layout with [Whole Archive] › [Selected] › [Tittle] tree ═══ */
  const [allOpen, setAllOpen] = useState(true);
  const [titleOpen, setTitleOpen] = useState(true);
  /* [Whole Archive] view opens out of the [Selected] line right after it mounts */
  const [allRevealed, setAllRevealed] = useState(false);
  /* Returning home: [Selected]'s content mounts folded (line held), then unfolds */
  const [selectedFolding, setSelectedFolding] = useState(false);
  /* Leaving the Whole Archive view: [Selected] turns 100% at once, before its line travels back */
  const [archiveLeaving, setArchiveLeaving] = useState(false);
  const busyRef = useRef(false);
  /* Mobile About breadcrumb toggles */
  const [mIntroOpen, setMIntroOpen] = useState(true);
  const [mBioOpen, setMBioOpen] = useState(true);
  useEffect(() => {
    if (currentPage !== "All Projects") {
      setAllRevealed(false);
      return;
    }
    // Let the closed state paint first so the width/line transitions run
    const t = setTimeout(() => setAllRevealed(true), 30);
    return () => clearTimeout(t);
  }, [currentPage]);

  /*
   * [Whole Archive] (or closing [Selected]) from the home view: straight away
   * [Selected] drops to 40% and its line travels right, revealing all projects.
   * [Whole Archive] inside the Whole Archive view just folds/unfolds it.
   */
  const openAllView = useCallback(() => {
    if (busyRef.current) return;
    if (currentPage === "All Projects") {
      setAllOpen((o) => !o);
      return;
    }
    setAllOpen(true);
    navigateTo("All Projects");
  }, [currentPage, navigateTo]);

  /* Back to the home view: the reverse — line travels left folding all projects in, then [Selected] unfolds */
  const closeAllView = useCallback(() => {
    if (busyRef.current) return;
    busyRef.current = true;
    setArchiveLeaving(true);
    setAllRevealed(false);
    setTimeout(() => {
      busyRef.current = false;
      setArchiveLeaving(false);
      // Mount the home view folded (line held in place), then unfold
      setSelectedFolding(true);
      navigateTo("Home");
      setTimeout(() => setSelectedFolding(false), 30);
    }, LINE_REVEAL_MS);
  }, [navigateTo]);

  if (!isMobile) {
    const isAbout = currentPage === "About";
    const selectedOpen = currentPage !== "All Projects";
    const isClickable = (p: Project) => !(p.wip || (p.hidden && !p.detail) || p.tags.includes("★"));
    const categoriesOf = (p: Project) =>
      filterCategories
        .filter((c) => c.matchTags.length > 0 && c.label !== "★")
        .filter((c) => p.tags.some((t) => c.matchTags.some((mt) => t.toLowerCase().includes(mt.toLowerCase()))))
        .map((c) => c.label)
        .join(", ") || (p.tags.includes("★") ? "Small Work" : "");

    const goToList = () => {
      if (isAbout) navigateTo("Home");
      else if (currentProject) navigateTo(currentPage, null);
    };

    const colGap = 18;
    const rowGap = 20;
    const rows = buildHomeRows(filteredProjects);
    const grid = (
      <div style={{ display: "flex", flexWrap: "wrap", columnGap: `${colGap}px`, rowGap: `${rowGap}px`, alignItems: "flex-start", paddingBottom: "40px" }}>
        {filteredProjects.map((project, index) => {
          const row = rows.find((r) => r.indices.includes(index));
          const pos = row ? row.indices.indexOf(index) : 0;
          const frac = row ? row.widths[pos] : 0.5;
          const n = row ? row.indices.length : 2;
          const width = selectedOpen
            ? `calc(${frac * 100}% - ${(colGap * (n - 1)) / n}px)`
            : `calc(50% - ${colGap / 2}px)`;
          return (
            <div
              key={project._key}
              style={{ display: "flex", flexDirection: "column", width, transition: "width 0.8s cubic-bezier(0.4, 0, 0.2, 1)" }}
            >
              <ProjectCard
                year={project.year}
                projectName={project.projectName}
                type={project.type}
                tags={project.tags}
                image={project.image}
                award={project.award}
                wip={project.wip}
                variant="grid"
                forceFlipped={allFlipped}
                flipDelay={index * 120}
                activeFilter={activeFilter}
                isMobile={false}
                onProjectClick={isClickable(project) ? () => navigateTo(currentPage, project) : undefined}
                keyColor={project.keyColor}
              />
              <div style={{ paddingTop: "9px" }}>
                {!/^(Personal|Self-Initiated)/.test(project.type) && (
                  <div style={{ ...text16, color: "#262626", opacity: 0.7 }}>{project.type}</div>
                )}
                <div style={{ ...text16, lineHeight: "22px", color: "#262626" }}>{project.projectName}</div>
              </div>
            </div>
          );
        })}
      </div>
    );

    const titleSection = (
      <>
        <CategoryHeaderRow
          open={titleOpen}
          toggle={<Toggle label="Tittle" open={titleOpen} onToggle={() => setTitleOpen((o) => !o)} />}
        />
        {/* [Tittle] folds only the list; the images below belong to the level above */}
        <FoldBranch open={titleOpen}>
          <ProjectTable
            rows={filteredProjects.map((p) => ({
              key: p._key,
              title: p.projectName,
              categories: categoriesOf(p),
              onClick: isClickable(p) ? () => navigateTo(currentPage, p) : undefined,
            }))}
          />
        </FoldBranch>
        <div
          style={{
            paddingTop: titleOpen ? "40px" : "24px",
            transition: `padding-top ${FOLD_COLLAPSE_MS}ms ease ${titleOpen ? 0 : LINE_REVEAL_MS}ms`,
          }}
        >
          {grid}
        </div>
      </>
    );

    const workTree = (
      <div style={{ padding: `0 ${CONTENT_PAD_RIGHT}px 0 ${TREE_INDENT}px` }}>
        <Toggle label="Whole Archive" open={allOpen} onToggle={openAllView} />
        {allOpen && (
          selectedOpen ? (
            <Branch>
              <div style={{ paddingTop: "7px" }}>
                {/* Closing [Selected] is the same as opening [Whole Archive]: it drops to 40% and its line travels right */}
                <Toggle label="Selected" open onToggle={openAllView} />
              </div>
              <FoldBranch open={!selectedFolding} holdLine={selectedFolding}>
                {titleSection}
              </FoldBranch>
            </Branch>
          ) : (
            <Branch>
              {/* [Selected] and its line travel to the right edge and all projects come out behind them */}
              <LineReveal
                open={allRevealed}
                header={<Toggle label="Selected" open={!allRevealed} dim={!archiveLeaving} onToggle={closeAllView} />}
              >
                {titleSection}
              </LineReveal>
            </Branch>
          )
        )}
      </div>
    );

    return (
      <>
        {!introComplete && <RipOffIntro onComplete={() => setIntroComplete(true)} />}
        <div
          className="size-full flex bg-[#fbfbfb] transition-opacity duration-[1500ms] ease-out"
          style={{ opacity: loaded ? 1 : 0 }}
          onContextMenu={(e) => {
            if ((e.target as HTMLElement).tagName === "IMG") e.preventDefault();
          }}
        >
          <NameColumn />
          <AboutColumn active={isAbout} onClick={() => !isAbout && navigateTo("About")} />

          <main style={{ flex: 1, minWidth: 0, height: "100%", display: "flex", flexDirection: "column" }}>
            {/* Header: WORK + filters */}
            <div style={{ height: `${HEADER_H}px`, flex: "none", display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "24px", paddingRight: `${CONTENT_PAD_RIGHT}px` }}>
              <button
                type="button"
                className="dim-btn"
                onClick={goToList}
                style={{ ...text18, background: "none", border: "none", padding: 0, cursor: "pointer", marginTop: "17px", marginLeft: "18px", opacity: isAbout ? DIM : 1, flex: "none" }}
              >
                WORK
              </button>
              {/* Gap shrinks with the window (35px at the 1512px design); if it still does not fit, the row scrolls sideways instead of running into WORK */}
              <div className="filter-row" style={{ display: "flex", alignItems: "center", gap: "clamp(16px, 2.3vw, 35px)", marginTop: "18px", minWidth: 0, overflowX: "auto", opacity: isAbout ? 0 : 1, pointerEvents: isAbout ? "none" : "auto", transition: "opacity 0.25s ease" }}>
                {filterCategories.map((cat) => {
                  const isActive = activeFilter === cat.label;
                  return (
                    <button
                      key={cat.label}
                      type="button"
                      className="dim-btn"
                      onClick={() => {
                        goToList();
                        setActiveFilter(cat.label);
                      }}
                      style={{
                        ...text16,
                        height: "21px",
                        display: "flex",
                        alignItems: "center",
                        background: "none",
                        border: "none",
                        padding: 0,
                        cursor: "pointer",
                        whiteSpace: "nowrap",
                        opacity: isActive ? 1 : DIM,
                      }}
                    >
                      {cat.label === "★" ? <SmileyIcon size={16} /> : cat.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={{ flex: 1, minHeight: 0, overflow: currentProject ? "hidden" : "auto" }}>
              {isAbout ? (
                <AboutTree />
              ) : currentProject !== null ? (
                <ProjectDetailPage project={currentProject} />
              ) : (
                workTree
              )}
            </div>
          </main>
        </div>
      </>
    );
  }

  /* ═══ Mobile: nav, breadcrumb and filter bar over the project list / About ═══ */
  const isAboutM = currentPage === "About";
  const selectedOnM = currentPage !== "All Projects";
  const workPageM = selectedOnM ? "Home" : "All Projects";
  const crumbs: Crumb[] = isAboutM
    ? [
        { label: "ABOUT" },
        { label: "Intro", dim: !mIntroOpen, onClick: () => setMIntroOpen((o) => !o) },
        { label: "Bio", dim: !mBioOpen, onClick: () => setMBioOpen((o) => !o) },
      ]
    : currentProject
      ? [
          { label: "WORK", onClick: () => navigateTo(workPageM, null) },
          { label: currentProject.projectName },
        ]
      : [
          { label: "WORK", onClick: () => navigateTo("Home") },
          { label: "Whole Archive", onClick: () => navigateTo("All Projects") },
          { label: "Selected", dim: !selectedOnM, onClick: () => navigateTo(selectedOnM ? "All Projects" : "Home") },
        ];

  return (
    <>
    {!introComplete && <RipOffIntro onComplete={() => setIntroComplete(true)} />}
    <div
      style={{ opacity: loaded ? 1 : 0, transition: "opacity 1.5s ease-out" }}
      onContextMenu={(e) => {
        // 이미지 우클릭 저장 방지 (다른 요소 우클릭은 허용)
        if ((e.target as HTMLElement).tagName === "IMG") e.preventDefault();
      }}
    >
      <MobileShell
        scrollKey={`${currentPage}|${currentProject?._key ?? ""}`}
        bar={
          <>
            <MobileNav
              onHome={() => navigateTo("Home")}
              onAbout={() => navigateTo("About")}
              onWork={() => navigateTo(currentProject ? workPageM : "Home")}
            />
            <Breadcrumb crumbs={crumbs} besideFilter={!isAboutM && !currentProject} />
            {!isAboutM && !currentProject && (
              <FilterDropdown
                options={filterCategories.map((c) => c.label)}
                active={activeFilter}
                onSelect={setActiveFilter}
                renderLabel={(l) => (l === "★" ? <SmileyIcon size={14} /> : l)}
              />
            )}
          </>
        }
      >
        {isAboutM ? (
          <MobileAbout introOpen={mIntroOpen} bioOpen={mBioOpen} email={M_CONTACT_EMAIL} />
        ) : currentProject !== null ? (
          <div className="m-type">
            <ProjectDetailPage project={currentProject} />
          </div>
        ) : (
          <div style={{ padding: `16px ${M_PAD}px 24px`, display: "flex", flexDirection: "column", gap: "16px" }}>
            {filteredProjects.map((project, index) => (
              <ProjectCard
                key={project._key}
                year={project.year}
                projectName={project.projectName}
                type={project.type}
                tags={project.tags}
                image={project.image}
                award={project.award}
                wip={project.wip}
                forceFlipped={allFlipped}
                flipDelay={index * 50}
                activeFilter={activeFilter}
                isMobile={true}
                onProjectClick={(project.wip || (project.hidden && !project.detail) || project.tags.includes("★")) ? undefined : () => navigateTo(currentPage, project)}
                keyColor={project.keyColor}
              />
            ))}
          </div>
        )}
      </MobileShell>
    </div>
    </>
  );
}
