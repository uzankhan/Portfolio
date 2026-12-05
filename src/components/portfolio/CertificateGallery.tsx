import { useEffect, useState } from "react";
import { ArrowUpRight, ExternalLink, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { certificateCategories } from "@/lib/portfolio-data";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

type CertificateRecord = Tables<"certificates">;

export function usePublishedCertificates() {
  const [certificates, setCertificates] = useState<CertificateRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = () => {
    setLoading(true);
    void supabase
      .from("certificates")
      .select("*")
      .eq("is_published", true)
      .order("sort_order", { ascending: true })
      .then(({ data, error: resultError }) => {
        if (resultError) throw resultError;
        setCertificates(data ?? []);
        setError("");
      })
      .catch(() => setError("Public credential records could not be loaded right now."))
      .finally(() => setLoading(false));
  };

  useEffect(() => { refresh(); }, []);
  return { certificates, loading, error, refresh };
}

export function CertificateGallery({ certificates, loading, error, onRetry }: {
  certificates: CertificateRecord[];
  loading: boolean;
  error: string;
  onRetry: () => void;
}) {
  const [category, setCategory] = useState<string>("All");
  const [selected, setSelected] = useState<CertificateRecord | null>(null);
  const [fileUrl, setFileUrl] = useState("");
  const visible = category === "All" ? certificates : certificates.filter((item) => item.category === category);

  useEffect(() => {
    let current = true;
    setFileUrl("");
    if (!selected?.file_path) return;
    void supabase.storage.from("certificate-vault").createSignedUrl(selected.file_path, 900).then(({ data }) => {
      if (current && data?.signedUrl) setFileUrl(data.signedUrl);
    });
    return () => { current = false; };
  }, [selected]);

  return (
    <section className="content-section content-section--alternate" id="certificates">
      <div className="section-shell">
        <div className="section-heading">
          <div><span className="section-kicker">05 / Learning & credentials</span><h2 className="section-title">Certificate vault.</h2></div>
          <p className="section-lede">Credentials listed in the public GitHub README. Images, dates and verification links appear only when supplied.</p>
        </div>
        <div className="certificate-category-row" role="tablist" aria-label="Certificate categories">
          {["All", ...certificateCategories].map((item) => <button key={item} type="button" role="tab" aria-selected={category === item} className="category-tab" data-active={category === item} onClick={() => setCategory(item)}>{item}</button>)}
        </div>
        {loading && certificates.length === 0 && <div className="empty-state" role="status">Loading published credentials…</div>}
        {error && <div className="repo-error" role="alert">{error} <button type="button" className="text-action" onClick={onRetry}>Try again</button></div>}
        {!loading && !error && visible.length === 0 && <div className="empty-state">No published records in this category.</div>}
        <div className="certificate-grid">
          {visible.map((certificate) => (
            <div className="certificate-item" key={certificate.id}>
              <button type="button" onClick={() => setSelected(certificate)} aria-label={`View ${certificate.name}`}>
                <span><strong>{certificate.name}</strong><br /><small>{certificate.issuer}</small></span><ArrowUpRight aria-hidden="true" />
              </button>
              {certificate.issue_date && <small>{new Date(`${certificate.issue_date}T00:00:00`).toLocaleDateString(undefined, { year: "numeric", month: "long" })}</small>}
            </div>
          ))}
        </div>
        <p className="certificate-note">A named credential record is not a substitute for the original certificate document.</p>
      </div>
      {selected && (
        <div className="certificate-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}>
          <section className="certificate-modal" role="dialog" aria-modal="true" aria-labelledby="certificate-modal-title">
            <div className="certificate-modal-head"><div><span className="section-kicker">{selected.category}</span><h3 id="certificate-modal-title">{selected.name}</h3></div><Button type="button" variant="ghost" size="icon" aria-label="Close certificate details" onClick={() => setSelected(null)}><X aria-hidden="true" /></Button></div>
            <div className="certificate-modal-body">
              <div className="certificate-preview-frame">
                {fileUrl && selected.file_type === "application/pdf" ? <iframe title={`${selected.name} PDF`} src={fileUrl} /> : null}
                {fileUrl && selected.file_type !== "application/pdf" ? <img src={fileUrl} alt={`${selected.name} certificate`} /> : null}
                {!fileUrl && <div className="certificate-no-image"><strong>{selected.issuer}</strong>{selected.file_path ? "The uploaded document could not be opened." : "No certificate image or document has been uploaded."}</div>}
              </div>
              <div><span className="micro-label">Issued by</span><p>{selected.issuer}</p>{selected.description && <p>{selected.description}</p>}{selected.credential_id && <p><span className="micro-label">Credential ID</span><br />{selected.credential_id}</p>}{selected.verification_url && <Button asChild variant="outline"><a href={selected.verification_url} target="_blank" rel="noreferrer">Verify credential <ExternalLink aria-hidden="true" /></a></Button>}</div>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}