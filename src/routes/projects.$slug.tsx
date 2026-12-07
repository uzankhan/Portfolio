import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ProjectArtwork } from "@/components/portfolio/PortfolioApp";
import { featuredProjects } from "@/lib/portfolio-data";

export const Route = createFileRoute("/projects/$slug")({
  beforeLoad: ({ params }) => {
    if (!featuredProjects.some((project) => project.slug === params.slug)) throw notFound();
  },
  head: ({ params }) => {
    const project = featuredProjects.find((item) => item.slug === params.slug);
    const title = project ? `${project.name} — Uzan Khan` : "Project — Uzan Khan";
    const description = project?.summary ?? "Explore work by Uzan Khan.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: ProjectDetailPage,
});

function ProjectDetailPage() {
  const { slug } = Route.useParams();
  const project = featuredProjects.find((item) => item.slug === slug);
  if (!project) return null;
  return (
    <main className="project-detail-page">
      <div className="project-detail-shell">
        <div className="project-detail-top">
          <Button asChild variant="ghost">
            <Link to="/">
              <ArrowLeft aria-hidden="true" /> Back to portfolio
            </Link>
          </Button>
          <span className="micro-label">{project.category}</span>
        </div>
        <div className="project-detail-hero">
          <ProjectArtwork project={project} />
          <div>
            <span className="section-kicker">{project.language ?? "Selected work"}</span>
            <h1>{project.name}</h1>
            <p>{project.summary}</p>
            {project.note && <p className="project-note">{project.note}</p>}
            <div className="project-tags">
              {project.technologies.map((technology) => (
                <span className="project-tag" key={technology}>
                  {technology}
                </span>
              ))}
            </div>
            <div className="project-links">
              {project.repoUrl && (
                <Button asChild>
                  <a href={project.repoUrl} target="_blank" rel="noreferrer">
                    Repository <ArrowUpRight aria-hidden="true" />
                  </a>
                </Button>
              )}
              {project.liveUrl && (
                <Button asChild variant="outline">
                  <a href={project.liveUrl} target="_blank" rel="noreferrer">
                    {project.slug === "numnumdock" ? "Package" : "Live project"}{" "}
                    <ArrowUpRight aria-hidden="true" />
                  </a>
                </Button>
              )}
            </div>
          </div>
        </div>
        <section className="project-detail-section">
          <h2>Overview</h2>
          <p>{project.summary}</p>
        </section>
        <section className="project-detail-section">
          <h2>Documented details</h2>
          <ul className="project-feature-list">
            {project.features.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
        </section>
        <section className="project-detail-section">
          <h2>Technologies</h2>
          <div className="tag-cloud">
            {project.technologies.map((technology) => (
              <span className="tech-tag" key={technology}>
                {technology}
              </span>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
