import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Download,
  FileUp,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { certificateCategories, type CertificateCategory } from "@/lib/portfolio-data";
import {
  certificateUploadRules,
  createCertificateArchive,
  deleteCertificate,
  importCertificateArchive,
  listCertificates,
  saveCertificate,
  type CertificateRecord,
} from "@/lib/certificate-store";

export const Route = createFileRoute("/vault")({
  head: () => ({
    meta: [
      { title: "Local Certificate Manager | Uzan Khan" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: CertificateManagerPage,
});

type Draft = {
  name: string;
  issuer: string;
  category: CertificateCategory;
  issue_date: string;
  credential_id: string;
  description: string;
  verification_url: string;
  file: Blob | null;
  file_type: string | null;
  is_published: boolean;
};

function blankDraft(): Draft {
  return {
    name: "",
    issuer: "",
    category: certificateCategories[0],
    issue_date: "",
    credential_id: "",
    description: "",
    verification_url: "",
    file: null,
    file_type: null,
    is_published: false,
  };
}

function makeId(): string {
  return (
    globalThis.crypto?.randomUUID?.() ??
    `certificate-${Date.now()}-${Math.random().toString(36).slice(2)}`
  );
}

function CertificateManagerPage() {
  const [records, setRecords] = useState<CertificateRecord[]>([]);
  const [draft, setDraft] = useState<Draft>(blankDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [noticeIsError, setNoticeIsError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const importInput = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState("");

  const refresh = useCallback(async () => {
    try {
      setRecords(await listCertificates());
      setNotice("");
      setNoticeIsError(false);
    } catch (error) {
      setNotice(
        error instanceof Error ? error.message : "Could not open local certificate storage.",
      );
      setNoticeIsError(true);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    if (!draft.file) {
      setPreviewUrl("");
      return;
    }
    const url = URL.createObjectURL(draft.file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [draft.file]);

  const setMessage = (message: string, isError = false) => {
    setNotice(message);
    setNoticeIsError(isError);
  };

  const acceptUpload = (file?: File) => {
    if (!file) return;
    if (!certificateUploadRules.allowedTypes.has(file.type)) {
      setMessage("Choose a PNG, JPG, WEBP or PDF file.", true);
      return;
    }
    if (file.size > certificateUploadRules.maxBytes) {
      setMessage("This file is larger than 8 MB. Choose a smaller file.", true);
      return;
    }
    setDraft((current) => ({ ...current, file, file_type: file.type }));
    setMessage("File ready to save.");
  };

  const onFileChange = (event: ChangeEvent<HTMLInputElement>) =>
    acceptUpload(event.target.files?.[0]);
  const onDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragging(false);
    acceptUpload(event.dataTransfer.files?.[0]);
  };

  const edit = (record: CertificateRecord) => {
    setEditingId(record.id);
    setDraft({
      name: record.name,
      issuer: record.issuer,
      category: record.category,
      issue_date: record.issue_date ?? "",
      credential_id: record.credential_id ?? "",
      description: record.description ?? "",
      verification_url: record.verification_url ?? "",
      file: record.file,
      file_type: record.file_type,
      is_published: record.is_published,
    });
    setMessage(`Editing ${record.name}.`);
  };

  const reset = () => {
    setEditingId(null);
    setDraft(blankDraft());
    if (fileInput.current) fileInput.current.value = "";
  };

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.name.trim() || !draft.issuer.trim()) {
      setMessage("Enter the certificate name and issuing organization.", true);
      return;
    }
    let verificationUrl: string | null = null;
    if (draft.verification_url.trim()) {
      try {
        const parsed = new URL(draft.verification_url.trim());
        if (parsed.protocol !== "https:" && parsed.protocol !== "http:") throw new Error();
        verificationUrl = parsed.toString();
      } catch {
        setMessage("Enter a valid HTTP or HTTPS verification link.", true);
        return;
      }
    }
    setBusy(true);
    try {
      const existing = records.find((record) => record.id === editingId);
      const now = new Date().toISOString();
      await saveCertificate({
        id: existing?.id ?? makeId(),
        name: draft.name.trim(),
        issuer: draft.issuer.trim(),
        category: draft.category,
        issue_date: draft.issue_date || null,
        credential_id: draft.credential_id.trim() || null,
        description: draft.description.trim() || null,
        verification_url: verificationUrl,
        file: draft.file,
        file_type: draft.file_type,
        is_published: draft.is_published,
        sort_order:
          existing?.sort_order ??
          records.reduce((max, item) => Math.max(max, item.sort_order), 0) + 10,
        created_at: existing?.created_at ?? now,
        updated_at: now,
      });
      await refresh();
      reset();
      setMessage("Saved in this browser.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save this certificate.", true);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (record: CertificateRecord) => {
    if (!window.confirm(`Delete “${record.name}” from this browser?`)) return;
    setBusy(true);
    try {
      await deleteCertificate(record.id);
      if (editingId === record.id) reset();
      await refresh();
      setMessage("Certificate deleted from this browser.");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Could not delete this certificate.",
        true,
      );
    } finally {
      setBusy(false);
    }
  };

  const reorder = async (id: string, direction: -1 | 1) => {
    const ordered = [...records].sort((a, b) => a.sort_order - b.sort_order);
    const index = ordered.findIndex((record) => record.id === id);
    const next = index + direction;
    if (index < 0 || next < 0 || next >= ordered.length) return;
    [ordered[index], ordered[next]] = [ordered[next]!, ordered[index]!];
    setBusy(true);
    try {
      for (let position = 0; position < ordered.length; position += 1) {
        const record = ordered[position]!;
        await saveCertificate({ ...record, sort_order: (position + 1) * 10 });
      }
      await refresh();
      setMessage("Display order updated.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not reorder certificates.", true);
    } finally {
      setBusy(false);
    }
  };

  const exportArchive = async () => {
    setBusy(true);
    try {
      const archive = await createCertificateArchive();
      const url = URL.createObjectURL(archive);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `uzan-khan-certificates-${new Date().toISOString().slice(0, 10)}.json`;
      anchor.click();
      URL.revokeObjectURL(url);
      setMessage("Archive exported. Store the file somewhere safe.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not export the archive.", true);
    } finally {
      setBusy(false);
    }
  };

  const importArchive = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (
      !window.confirm(
        "Importing replaces every certificate in this browser. Export a backup first if needed. Continue?",
      )
    )
      return;
    setBusy(true);
    try {
      const count = await importCertificateArchive(file);
      await refresh();
      reset();
      setMessage(`Imported ${count} certificate records.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not import this archive.", true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="vault-page">
      <div className="vault-shell">
        <div className="vault-topbar">
          <div>
            <span className="section-kicker">Certificate tools</span>
            <h1>Local certificate manager</h1>
            <p className="section-lede">
              Manage the credentials shown in this browser’s portfolio gallery.
            </p>
          </div>
          <Button asChild variant="outline">
            <Link to="/">
              <ArrowLeft aria-hidden="true" /> Back to portfolio
            </Link>
          </Button>
        </div>
        <aside className="local-mode-notice" role="note">
          <strong>Browser-only mode</strong>
          <p>
            Changes and files stay in this browser. They do not update the public site or sync to
            another device. This page has no sign-in, so anyone using this browser can edit its
            records. Export a JSON archive to keep a backup.
          </p>
        </aside>
        <div className="vault-actions">
          <Button
            type="button"
            variant="outline"
            onClick={() => void exportArchive()}
            disabled={busy}
          >
            <Download aria-hidden="true" /> Export archive
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => importInput.current?.click()}
            disabled={busy}
          >
            <FileUp aria-hidden="true" /> Import archive
          </Button>
          <input
            ref={importInput}
            className="sr-only"
            type="file"
            accept="application/json,.json"
            aria-label="Import certificate archive"
            onChange={importArchive}
          />
        </div>
        <div className="vault-grid">
          <section className="certificate-form-panel" aria-labelledby="certificate-form-title">
            <div className="manager-panel-heading">
              <div>
                <span className="micro-label">{editingId ? "Edit record" : "New record"}</span>
                <h2 id="certificate-form-title">
                  {editingId ? "Update credential" : "Add a credential"}
                </h2>
              </div>
              {editingId && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Cancel editing"
                  onClick={reset}
                >
                  <X aria-hidden="true" />
                </Button>
              )}
            </div>
            <form className="certificate-form" onSubmit={save}>
              <label>
                Certificate name
                <input
                  required
                  maxLength={160}
                  value={draft.name}
                  onChange={(event) => setDraft({ ...draft, name: event.target.value })}
                />
              </label>
              <label>
                Issuing organization
                <input
                  required
                  maxLength={120}
                  value={draft.issuer}
                  onChange={(event) => setDraft({ ...draft, issuer: event.target.value })}
                />
              </label>
              <label>
                Category
                <select
                  value={draft.category}
                  onChange={(event) =>
                    setDraft({ ...draft, category: event.target.value as CertificateCategory })
                  }
                >
                  {certificateCategories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Issue date
                <input
                  type="date"
                  value={draft.issue_date}
                  onChange={(event) => setDraft({ ...draft, issue_date: event.target.value })}
                />
              </label>
              <label>
                Credential ID (optional)
                <input
                  maxLength={160}
                  value={draft.credential_id}
                  onChange={(event) => setDraft({ ...draft, credential_id: event.target.value })}
                />
              </label>
              <label>
                Verification link (optional)
                <input
                  type="url"
                  placeholder="https://"
                  value={draft.verification_url}
                  onChange={(event) => setDraft({ ...draft, verification_url: event.target.value })}
                />
              </label>
              <label>
                Description (optional)
                <textarea
                  maxLength={1200}
                  value={draft.description}
                  onChange={(event) => setDraft({ ...draft, description: event.target.value })}
                />
              </label>
              <label
                className="upload-dropzone"
                data-dragging={dragging}
                onDragOver={(event) => {
                  event.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
              >
                <input
                  ref={fileInput}
                  className="sr-only"
                  type="file"
                  accept="image/png,image/jpeg,image/webp,application/pdf"
                  onChange={onFileChange}
                />
                {previewUrl && draft.file_type === "application/pdf" ? (
                  <iframe
                    className="upload-preview-pdf"
                    src={previewUrl}
                    title="Selected certificate PDF preview"
                  />
                ) : null}
                {previewUrl && draft.file_type !== "application/pdf" ? (
                  <img
                    className="upload-preview"
                    src={previewUrl}
                    alt="Selected certificate preview"
                  />
                ) : null}
                {!previewUrl && (
                  <span>
                    <Plus aria-hidden="true" />
                    <strong>Choose a certificate file</strong>
                    <small>Drop it here or browse. PNG, JPG, WEBP or PDF, up to 8 MB.</small>
                  </span>
                )}
              </label>
              {draft.file && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setDraft({ ...draft, file: null, file_type: null })}
                >
                  <Trash2 aria-hidden="true" /> Remove attached file
                </Button>
              )}
              <label className="publish-toggle">
                <input
                  type="checkbox"
                  checked={draft.is_published}
                  onChange={(event) => setDraft({ ...draft, is_published: event.target.checked })}
                />
                <span>Show in this browser’s public gallery</span>
              </label>
              <div className="button-row">
                <Button type="submit" disabled={busy}>
                  <Save aria-hidden="true" />{" "}
                  {busy ? "Saving…" : editingId ? "Save changes" : "Add credential"}
                </Button>
                {!editingId && (
                  <Button type="button" variant="outline" onClick={reset}>
                    Clear form
                  </Button>
                )}
              </div>
            </form>
          </section>
          <section className="certificate-manager-list" aria-labelledby="certificate-list-title">
            <div className="manager-panel-heading">
              <div>
                <span className="micro-label">{records.length} records</span>
                <h2 id="certificate-list-title">Credentials</h2>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  reset();
                  setMessage("New credential form ready.");
                }}
              >
                <Plus aria-hidden="true" /> Add
              </Button>
            </div>
            {records.length === 0 ? (
              <p className="empty-state">
                No records yet. Add a credential or import a saved archive.
              </p>
            ) : (
              records.map((record, index) => (
                <article className="manager-certificate-row" key={record.id}>
                  <div>
                    <strong>{record.name}</strong>
                    <small>
                      {record.issuer} · {record.category} ·{" "}
                      {record.is_published ? "Visible here" : "Draft"}
                    </small>
                  </div>
                  <div className="manager-certificate-actions">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Move ${record.name} up`}
                      disabled={busy || index === 0}
                      onClick={() => void reorder(record.id, -1)}
                    >
                      <ArrowUp aria-hidden="true" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Move ${record.name} down`}
                      disabled={busy || index === records.length - 1}
                      onClick={() => void reorder(record.id, 1)}
                    >
                      <ArrowDown aria-hidden="true" />
                    </Button>
                    <Button type="button" variant="ghost" size="sm" onClick={() => edit(record)}>
                      Edit
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Delete ${record.name}`}
                      disabled={busy}
                      onClick={() => void remove(record)}
                    >
                      <Trash2 aria-hidden="true" />
                    </Button>
                  </div>
                </article>
              ))
            )}
          </section>
        </div>
        {notice && (
          <p className="vault-message" data-error={noticeIsError} role="status">
            {notice}
          </p>
        )}
      </div>
    </main>
  );
}
