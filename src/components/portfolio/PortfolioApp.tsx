import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpenText,
  Command,
  Github,
  Instagram,
  Linkedin,
  Menu,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import LaptopFallback from "@/components/portfolio/LaptopFallback";
import { CertificateGallery } from "@/components/portfolio/CertificateGallery";
import { usePublishedCertificates } from "@/components/portfolio/usePublishedCertificates";
import { GitHubExplorer } from "@/components/portfolio/GitHubExplorer";
import { TerminalPanel } from "@/components/portfolio/TerminalPanel";
import {
  architectureFlows,
  expertiseDomains,
  featuredProjects,
  portfolioProfile,
  skillGroups,
  socialLinks,
} from "@/lib/portfolio-data";
import type { PortfolioProject } from "@/lib/portfolio-data";

const CinematicScene = lazy(() => import("@/components/portfolio/CinematicScene"));

const navigation = [
  { label: "About", id: "about" },
  { label: "Expertise", id: "expertise" },
  { label: "Work", id: "projects" },
  { label: "Credentials", id: "certificates" },
  { label: "Skills", id: "skills" },
  { label: "GitHub", id: "github" },
  { label: "Contact", id: "contact" },
];

export function ProjectArtwork({
  project,
  compact = false,
}: {
  project: PortfolioProject;
  compact?: boolean;
}) {
  return (
    <div
      className={`project-artwork project-artwork--${project.style}${compact ? " project-artwork--compact" : ""}`}
      role="img"
      aria-label={`Illustrative project visual for ${project.name}`}
    >
      <div className="artwork-window">
        <div className="artwork-window-head">
          <span>{project.category.toUpperCase()}</span>
          <span>{project.language ?? "PROJECT"}</span>
        </div>
        <div className="artwork-code" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>
        <div className="artwork-data-grid" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
      </div>
    </div>
  );
}

type PaletteOption = { label: string; section: string; hint: string; searchText?: string };

function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const navigate = useNavigate();
  const options = useMemo<PaletteOption[]>(() => {
    const actions: PaletteOption[] = [
      ...navigation.map((item) => ({ label: item.label, section: item.id, hint: "Section" })),
      { label: "Architecture", section: "architecture", hint: "Section" },
      { label: "Terminal", section: "terminal", hint: "Section" },
      { label: "Open certificate manager", section: "vault", hint: "Local" },
      { label: "GitHub profile", section: "github-profile", hint: "External" },
      ...featuredProjects.map((project) => ({
        label: project.name,
        section: `project:${project.slug}`,
        hint: `Project · ${project.category}`,
        searchText: `${project.summary} ${project.language ?? ""} ${project.technologies.join(" ")}`,
      })),
    ];
    return actions.filter((item) =>
      `${item.label} ${item.hint} ${item.searchText ?? ""}`
        .toLowerCase()
        .includes(query.toLowerCase()),
    );
  }, [query]);

  const choose = useCallback(
    (section: string) => {
      if (section.startsWith("project:")) {
        window.location.assign(`/projects/${section.slice("project:".length)}`);
      } else if (section === "vault") {
        void navigate({ to: "/vault" });
      } else if (section === "github-profile") {
        window.open(portfolioProfile.github, "_blank", "noopener,noreferrer");
      } else {
        document.getElementById(section)?.scrollIntoView({ behavior: "smooth" });
      }
      setQuery("");
      setActive(0);
      onClose();
    },
    [navigate, onClose],
  );

  useEffect(() => {
    const onGlobalKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onGlobalKey);
    return () => window.removeEventListener("keydown", onGlobalKey);
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const onGlobalKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setActive((index) => Math.min(index + 1, options.length - 1));
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        setActive((index) => Math.max(index - 1, 0));
      }
      if (event.key === "Enter") {
        event.preventDefault();
        const item = options[active];
        if (item) choose(item.section);
      }
    };
    window.addEventListener("keydown", onGlobalKey);
    return () => window.removeEventListener("keydown", onGlobalKey);
  }, [open, options, active, choose, onClose]);

  if (!open) return null;
  return (
    <div
      className="palette-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="palette-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="palette-title"
      >
        <div className="palette-head">
          <span id="palette-title" className="micro-label">
            Navigate
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Close command menu"
            onClick={onClose}
          >
            <X aria-hidden="true" />
          </Button>
        </div>
        <div className="palette-search-wrap">
          <label className="sr-only" htmlFor="palette-search">
            Find a page or section
          </label>
          <input
            id="palette-search"
            className="palette-search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            autoFocus
            placeholder="Find a section or page"
          />
        </div>
        <div className="palette-list">
          {options.map((item, index) => (
            <button
              className="palette-option"
              data-active={active === index}
              key={item.section}
              type="button"
              onMouseEnter={() => setActive(index)}
              onClick={() => choose(item.section)}
            >
              <span>{item.label}</span>
              <small>{item.hint}</small>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

function SiteHeader({
  activeSection,
  onPalette,
  mobileOpen,
  setMobileOpen,
}: {
  activeSection: string;
  onPalette: () => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}) {
  return (
    <header className="site-header">
      <a className="brand-lockup" href="#home" aria-label="Uzan Khan home">
        <span className="brand-monogram">UK</span>
        <span>
          <span className="brand-name">UZAN KHAN</span>
          <span className="brand-caption">Engineering · Security · AI</span>
        </span>
      </a>
      <nav className="site-nav" aria-label="Main navigation" data-open={mobileOpen}>
        {navigation.map((item) => (
          <a
            className="nav-link"
            data-active={activeSection === item.id}
            key={item.id}
            href={`#${item.id}`}
            onClick={() => setMobileOpen(false)}
          >
            {item.label}
          </a>
        ))}
      </nav>
      <div className="header-actions">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="desktop-command"
          onClick={onPalette}
          aria-label="Open navigation menu"
        >
          <Search aria-hidden="true" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="header-menu-button"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
        >
          {mobileOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </Button>
        <Button asChild size="sm">
          <a href="#contact">
            Let’s connect <ArrowUpRight aria-hidden="true" />
          </a>
        </Button>
      </div>
    </header>
  );
}

function HeroSection({
  progress,
  projectIndex,
  setProjectIndex,
}: {
  progress: React.MutableRefObject<number>;
  projectIndex: number;
  setProjectIndex: (index: number) => void;
}) {
  const stageRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLElement>(null);
  const [sceneReady, setSceneReady] = useState(false);

  useEffect(() => {
    let trigger: { kill: () => void } | null = null;
    let cancelled = false;
    void Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([gsapModule, scrollModule]) => {
        if (cancelled || !trackRef.current || !stageRef.current) return;
        const gsap = gsapModule.gsap;
        const ScrollTrigger = scrollModule.ScrollTrigger;
        gsap.registerPlugin(ScrollTrigger);
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        trigger = ScrollTrigger.create({
          trigger: trackRef.current,
          start: "top top",
          end: window.matchMedia("(max-width: 640px)").matches ? "+=45%" : "+=110%",
          scrub: 0.65,
          pin: window.matchMedia("(min-width: 641px)").matches ? stageRef.current : false,
          onUpdate: (instance) => {
            progress.current = instance.progress;
          },
        });
      },
    );
    return () => {
      cancelled = true;
      trigger?.kill();
      progress.current = 0;
    };
  }, [progress]);

  const project = featuredProjects[projectIndex] ?? featuredProjects[0];
  return (
    <section className="hero-track" ref={trackRef} id="home">
      <section className="hero-stage" ref={stageRef} aria-label="Uzan Khan portfolio introduction">
        <div className="hero-scene" data-scene-ready={sceneReady ? "true" : undefined}>
          <Suspense fallback={<LaptopFallback projectIndex={projectIndex} />}>
            <CinematicScene
              progress={progress}
              projectIndex={projectIndex}
              onReady={() => setSceneReady(true)}
            />
          </Suspense>
        </div>
        <div className="hero-copy">
          <span className="hero-kicker">
            <span className="status-dot" /> Cloud · Data · AI · Security
          </span>
          <h1 className="hero-title">
            UZAN <span>KHAN</span>
          </h1>
          <p className="hero-intro">{portfolioProfile.intro}</p>
          <p className="hero-disciplines">
            Cloud Data Engineering / Artificial Intelligence / Cyber Security
          </p>
          <div className="hero-cta">
            <Button asChild>
              <a href="#projects">
                Explore selected work <ArrowDownRight aria-hidden="true" />
              </a>
            </Button>
            <Button asChild variant="outline">
              <a href="#about">About Uzan</a>
            </Button>
          </div>
        </div>
        <div className="hero-project-controls" aria-label="Featured project preview selection">
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Previous featured project"
            onClick={() =>
              setProjectIndex(
                (projectIndex - 1 + featuredProjects.length) % featuredProjects.length,
              )
            }
          >
            <ArrowLeft aria-hidden="true" />
          </Button>
          <span className="hero-project-name">
            {String(projectIndex + 1).padStart(2, "0")} / {project?.name}
          </span>
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Next featured project"
            onClick={() => setProjectIndex((projectIndex + 1) % featuredProjects.length)}
          >
            <ArrowRight aria-hidden="true" />
          </Button>
        </div>
        <div className="hero-bottom-note">
          <span>{portfolioProfile.tagline}</span>
          <a href="#about">
            Scroll to explore <ArrowDown aria-hidden="true" />
          </a>
        </div>
      </section>
    </section>
  );
}

function ExpertiseSection() {
  const [active, setActive] = useState(architectureFlows[0]?.id ?? "data");
  const flow = architectureFlows.find((item) => item.id === active) ?? architectureFlows[0];
  return (
    <section className="content-section" id="expertise">
      <div className="section-shell">
        <div className="section-heading" data-reveal>
          <div>
            <span className="section-kicker">03 / System thinking</span>
            <h2 className="section-title">Engineering, in layers.</h2>
          </div>
          <p className="section-lede">
            Technical interests mapped as responsive systems diagrams—not proficiency scores or
            claims about a deployed architecture.
          </p>
        </div>
        <div className="expertise-layout">
          <div className="expertise-tabs" role="tablist" aria-label="Engineering system diagrams">
            {architectureFlows.map((item) => (
              <button
                className="expertise-tab"
                data-active={active === item.id}
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active === item.id}
                onClick={() => setActive(item.id)}
              >
                <span>{item.label}</span>
                <ArrowRight aria-hidden="true" />
              </button>
            ))}
          </div>
          <div className="expertise-detail" role="tabpanel" data-reveal>
            <span className="micro-label">Interactive architecture view</span>
            <h3>{flow?.title}</h3>
            <p>{flow?.description}</p>
            <div className="flow-map">
              {flow?.nodes.map((node, index) => (
                <span className="flow-segment" key={node}>
                  <span className="flow-node">{node}</span>
                  {index < flow.nodes.length - 1 && (
                    <span className="flow-arrow" aria-hidden="true">
                      →
                    </span>
                  )}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ProjectsSection() {
  return (
    <section className="content-section content-section--alternate" id="projects">
      <div className="section-shell">
        <div className="section-heading" data-reveal>
          <div>
            <span className="section-kicker">04 / Selected work</span>
            <h2 className="section-title">Built across disciplines.</h2>
          </div>
          <p className="section-lede">
            Projects and experiments described by their public repositories and Uzan’s README.
            Visuals are original illustrations, not claimed screenshots.
          </p>
        </div>
        <div className="project-list">
          {featuredProjects.map((project) => (
            <article className="project-feature" key={project.slug} data-reveal>
              <ProjectArtwork project={project} />
              <div className="project-copy">
                <span className="section-kicker">{project.category}</span>
                <h3>{project.name}</h3>
                <p>{project.summary}</p>
                <div className="project-tags">
                  {project.technologies.map((technology) => (
                    <span className="project-tag" key={technology}>
                      {technology}
                    </span>
                  ))}
                </div>
                <div className="project-links">
                  <Button asChild variant="outline">
                    <Link to="/projects/$slug" params={{ slug: project.slug }}>
                      Explore project <ArrowUpRight aria-hidden="true" />
                    </Link>
                  </Button>
                  {project.repoUrl && (
                    <a
                      className="project-open-link"
                      href={project.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      GitHub <ArrowUpRight aria-hidden="true" />
                    </a>
                  )}
                  {project.liveUrl && (
                    <a
                      className="project-open-link"
                      href={project.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {project.slug === "numnumdock" ? "Package" : "Live site"}{" "}
                      <ArrowUpRight aria-hidden="true" />
                    </a>
                  )}
                </div>
                {project.note && <small className="project-note">{project.note}</small>}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function AboutSection() {
  return (
    <section className="content-section" id="about">
      <div className="section-shell">
        <div className="section-heading" data-reveal>
          <div>
            <span className="section-kicker">01 / Who I am</span>
            <h2 className="section-title">Build with intent.</h2>
          </div>
          <p className="section-lede">
            A multidisciplinary practice grounded in practical engineering and a security-first
            mindset.
          </p>
        </div>
        <div className="about-grid">
          <figure className="about-portrait" data-reveal>
            <img
              src="/images/uzan-khan.webp"
              width="800"
              height="800"
              loading="lazy"
              decoding="async"
              alt="Portrait of Uzan Khan"
            />
            <figcaption>
              Uzan Khan <span>Cloud · Data · AI · Security</span>
            </figcaption>
          </figure>
          <div className="about-copy" data-reveal>
            <p>{portfolioProfile.bio}</p>
            <p>
              Across cloud data engineering, AI and cybersecurity, I’m interested in systems that
              are intelligent, scalable, secure and useful.
            </p>
          </div>
          <aside className="about-side">
            <div className="fact-line">
              <strong>Working across</strong>
              <span>Cloud data · AI · Security</span>
            </div>
            <div className="fact-line">
              <strong>Learning now</strong>
              <span>DevOps · CI/CD · Cloud-native architecture</span>
            </div>
            <div className="fact-line">
              <strong>Approach</strong>
              <span>Security-first engineering</span>
            </div>
            <div>
              <span className="quote-mark">“</span>
              <div className="micro-label">{portfolioProfile.tagline}</div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

function DisciplinesSection() {
  return (
    <section
      className="content-section content-section--alternate"
      aria-labelledby="disciplines-title"
    >
      <div className="section-shell">
        <div className="section-heading" data-reveal>
          <div>
            <span className="section-kicker">02 / Areas of focus</span>
            <h2 className="section-title" id="disciplines-title">
              Three connected fields.
            </h2>
          </div>
          <p className="section-lede">
            Technical interests and tools are presented without unsupported proficiency ratings.
          </p>
        </div>
        <div className="discipline-grid">
          {expertiseDomains.map((domain) => (
            <article className="discipline-item" key={domain.number} data-reveal>
              <span className="discipline-index">{domain.number} / 03</span>
              <h3>{domain.title}</h3>
              <p>{domain.description}</p>
              <div className="tag-cloud">
                {domain.tags.map((tag) => (
                  <span className="tech-tag" key={tag}>
                    {tag}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function SkillsSection() {
  return (
    <section className="content-section" id="skills">
      <div className="section-shell">
        <div className="section-heading" data-reveal>
          <div>
            <span className="section-kicker">07 / Technology map</span>
            <h2 className="section-title">The tools I reach for.</h2>
          </div>
          <p className="section-lede">
            Grouped by how they relate to the work; no invented percentage ratings.
          </p>
        </div>
        <div className="skills-layout">
          {skillGroups.map((group) => (
            <article className="skill-group" key={group.title} data-reveal>
              <h3>{group.title}</h3>
              <div className="tag-cloud">
                {group.tags.map((tag) => (
                  <span className="tech-tag" key={tag}>
                    {tag}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function ContactSection() {
  const iconFor = (kind: string) =>
    kind === "github" ? (
      <Github aria-hidden="true" />
    ) : kind === "linkedin" ? (
      <Linkedin aria-hidden="true" />
    ) : kind === "instagram" ? (
      <Instagram aria-hidden="true" />
    ) : (
      <BookOpenText aria-hidden="true" />
    );
  return (
    <footer className="contact-band" id="contact">
      <div className="section-shell">
        <span className="section-kicker">10 / Connect</span>
        <h2 className="contact-title">Have a thoughtful problem to solve?</h2>
        <p className="contact-copy">
          For collaboration, networking or work-related conversations, use the public channels
          below.
        </p>
        <div className="social-links">
          {socialLinks.map((item) => (
            <Button asChild variant="outline" key={item.label}>
              <a href={item.href} target="_blank" rel="noreferrer">
                {iconFor(item.kind)} {item.label} <ArrowUpRight aria-hidden="true" />
              </a>
            </Button>
          ))}
        </div>
        <div className="contact-bottom">
          <span>© {new Date().getFullYear()} Uzan Khan</span>
          <a className="portfolio-link" href="#home">
            Back to top ↑
          </a>
          <Link className="portfolio-link" to="/vault">
            <ShieldCheck aria-hidden="true" /> Local certificate manager
          </Link>
        </div>
      </div>
    </footer>
  );
}

export function PortfolioApp() {
  const progress = useRef(0);
  const progressBar = useRef<HTMLSpanElement>(null);
  const [activeSection, setActiveSection] = useState("home");
  const [projectIndex, setProjectIndex] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const certificates = usePublishedCertificates();

  useEffect(() => {
    const updateProgress = () => {
      const available = document.documentElement.scrollHeight - window.innerHeight;
      const value = available <= 0 ? 0 : Math.min(1, Math.max(0, window.scrollY / available));
      progressBar.current?.style.setProperty("--scroll-progress", String(value));
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    return () => {
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) setActiveSection(visible.target.id);
      },
      { rootMargin: "-20% 0px -65% 0px", threshold: [0, 0.15, 0.4] },
    );
    for (const section of document.querySelectorAll(
      "#home, #about, #expertise, #projects, #certificates, #skills, #github, #contact",
    ))
      observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    )
      return;
    const elements = document.querySelectorAll<HTMLElement>("[data-reveal]");
    if (!elements.length) return;
    document.documentElement.classList.add("reveal-ready");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );
    elements.forEach((element) => observer.observe(element));
    return () => {
      observer.disconnect();
      document.documentElement.classList.remove("reveal-ready");
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <main className="portfolio-page">
      <div className="scroll-progress" aria-hidden="true">
        <span className="scroll-progress__bar" ref={progressBar} />
      </div>
      <SiteHeader
        activeSection={activeSection}
        onPalette={() => setPaletteOpen(true)}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />
      <HeroSection
        progress={progress}
        projectIndex={projectIndex}
        setProjectIndex={setProjectIndex}
      />
      <AboutSection />
      <DisciplinesSection />
      <ExpertiseSection />
      <ProjectsSection />
      <CertificateGallery
        certificates={certificates.certificates}
        loading={certificates.loading}
        error={certificates.error}
        onRetry={certificates.refresh}
      />
      <SkillsSection />
      <GitHubExplorer />
      <TerminalPanel certificates={certificates.certificates} />
      <ContactSection />
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </main>
  );
}
