import { featuredProjects } from "@/lib/portfolio-data";

export default function LaptopFallback({ projectIndex }: { projectIndex: number }) {
  const project = featuredProjects[projectIndex] ?? featuredProjects[0];
  if (!project) return null;

  return (
    <div className="scene-fallback" aria-hidden="true">
      <div className="scene-fallback__laptop">
        <div className="scene-fallback__lid">
          <div className="scene-fallback__screen">
            <span className="scene-fallback__eyebrow">Uzan Khan / Selected work</span>
            <strong>{project.name}</strong>
            <span className="scene-fallback__category">{project.category}</span>
            <p>{project.summary}</p>
            <span className="scene-fallback__rule" />
          </div>
        </div>
        <div className="scene-fallback__base">
          <span className="scene-fallback__trackpad" />
        </div>
      </div>
    </div>
  );
}
