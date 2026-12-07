import { useEffect, useState } from "react";
import { ArrowUpRight, ExternalLink, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { certificateCategories } from "@/lib/portfolio-data";
import type { CertificateRecord } from "@/lib/certificate-store";

export type { CertificateRecord } from "@/lib/certificate-store";

export function CertificateGallery({
  certificates,
  loading,
  error,
  onRetry,
}: {
  certificates: CertificateRecord[];
  loading: boolean;
  error: string;
  onRetry: () => void;
}) {
  const [category, setCategory] = useState<string>("All");
  const [selected, setSelected] = useState<CertificateRecord | null>(null);
  const [fileUrl, setFileUrl] = useState("");
  const visible =
    category === "All" ? certificates : certificates.filter((item) => item.category === category);

  useEffect(() => {
    if (!selected?.file) {
      setFileUrl("");
      return;
    }
    const url = URL.createObjectURL(selected.file);
    setFileUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [selected]);

  useEffect(() => {
    if (!selected) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [selected]);

  return (
    <section className="content-section content-section--alternate" id="certificates">
      <div className="section-shell">
        <div className="section-heading" data-reveal>
          <div>
            <span className="section-kicker">05 / Learning & credentials</span>
            <h2 className="section-title">Learning, in public.</h2>
          </div>
          <p className="section-lede">
            This list follows the public GitHub README. Dates, credential IDs, verification links,
            and documents appear only when they are supplied.
          </p>
        </div>
        <div
          className="certificate-category-row"
          role="tablist"
          aria-label="Certificate categories"
        >
          {["All", ...certificateCategories].map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={category === item}
              className="category-tab"
              data-active={category === item}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>
        {loading && certificates.length === 0 && (
          <div className="empty-state" role="status">
            Loading credentials…
          </div>
        )}
        {error && (
          <div className="repo-error" role="status">
            {error}{" "}
            <button type="button" className="text-action" onClick={onRetry}>
              Retry
            </button>
          </div>
        )}
        {!loading && !error && visible.length === 0 && (
          <div className="empty-state">No published credentials in this category.</div>
        )}
        <div className="certificate-grid">
          {visible.map((certificate) => (
            <div className="certificate-item" key={certificate.id}>
              <button
                type="button"
                onClick={() => setSelected(certificate)}
                aria-label={`View ${certificate.name}`}
              >
                <span>
                  <strong>{certificate.name}</strong>
                  <br />
                  <small>{certificate.issuer}</small>
                </span>
                <ArrowUpRight aria-hidden="true" />
              </button>
              {certificate.issue_date && (
                <small>
                  {new Date(`${certificate.issue_date}T00:00:00`).toLocaleDateString(undefined, {
                    year: "numeric",
                    month: "long",
                  })}
                </small>
              )}
            </div>
          ))}
        </div>
        <p className="certificate-note">
          The manager stores changes in this browser only. It does not publish to other visitors or
          devices.
        </p>
      </div>
      {selected && (
        <div
          className="certificate-modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelected(null);
          }}
        >
          <section
            className="certificate-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="certificate-modal-title"
          >
            <div className="certificate-modal-head">
              <div>
                <span className="section-kicker">{selected.category}</span>
                <h3 id="certificate-modal-title">{selected.name}</h3>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Close certificate details"
                onClick={() => setSelected(null)}
              >
                <X aria-hidden="true" />
              </Button>
            </div>
            <div className="certificate-modal-body">
              <div className="certificate-preview-frame">
                {fileUrl && selected.file_type === "application/pdf" ? (
                  <iframe title={`${selected.name} PDF`} src={fileUrl} />
                ) : null}
                {fileUrl && selected.file_type !== "application/pdf" ? (
                  <img src={fileUrl} alt={`${selected.name} certificate`} />
                ) : null}
                {!fileUrl && (
                  <div className="certificate-no-image">
                    <strong>{selected.issuer}</strong>No certificate image or document has been
                    uploaded.
                  </div>
                )}
              </div>
              <div>
                <span className="micro-label">Issued by</span>
                <p>{selected.issuer}</p>
                {selected.issue_date && (
                  <p>
                    <span className="micro-label">Issue date</span>
                    <br />
                    {new Date(`${selected.issue_date}T00:00:00`).toLocaleDateString(undefined, {
                      year: "numeric",
                      month: "long",
                    })}
                  </p>
                )}
                {selected.description && <p>{selected.description}</p>}
                {selected.credential_id && (
                  <p>
                    <span className="micro-label">Credential ID</span>
                    <br />
                    {selected.credential_id}
                  </p>
                )}
                {selected.verification_url && (
                  <Button asChild variant="outline">
                    <a href={selected.verification_url} target="_blank" rel="noreferrer">
                      Verify credential <ExternalLink aria-hidden="true" />
                    </a>
                  </Button>
                )}
              </div>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}
