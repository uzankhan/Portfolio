import { certificateCategories, type CertificateCategory } from "@/lib/portfolio-data";

export interface CertificateRecord {
  id: string;
  name: string;
  issuer: string;
  category: CertificateCategory;
  issue_date: string | null;
  credential_id: string | null;
  description: string | null;
  verification_url: string | null;
  file: Blob | null;
  file_type: string | null;
  is_published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

interface CertificateArchiveRecord extends Omit<CertificateRecord, "file"> {
  file_data: string | null;
}

const DB_NAME = "uzan-khan-portfolio";
const DB_VERSION = 1;
const CERTIFICATE_STORE = "certificates";
const META_STORE = "metadata";
const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/png", "image/jpeg", "image/webp", "application/pdf"]);

const seedDetails: Array<Pick<CertificateRecord, "name" | "issuer" | "category" | "description">> =
  [
    {
      name: "LLM Security Professional",
      issuer: "Red Teamers",
      category: "Cyber Security",
      description: null,
    },
    { name: "Ethical Hacking", issuer: "Cisco", category: "Cyber Security", description: null },
    {
      name: "Ethical Hacking",
      issuer: "Bano Qabil",
      category: "Cyber Security",
      description: null,
    },
    {
      name: "Cyber Security Fundamentals",
      issuer: "Bano Qabil",
      category: "Cyber Security",
      description: null,
    },
    {
      name: "Cyber Security certificates (2)",
      issuer: "CCP",
      category: "Cyber Security",
      description: "The public README lists two certificates without individual titles.",
    },
    {
      name: "Cyber Security course digital badge",
      issuer: "Harvard University",
      category: "Cyber Security",
      description: null,
    },
    {
      name: "SnowPro Core",
      issuer: "Snowflake",
      category: "Cloud & Data Engineering",
      description: null,
    },
    {
      name: "Additional Snowflake badges (multiple)",
      issuer: "Snowflake",
      category: "Cloud & Data Engineering",
      description: "The public README does not name these badges individually.",
    },
    {
      name: "Cloud Data Engineering",
      issuer: "SMIT",
      category: "Cloud & Data Engineering",
      description: null,
    },
    {
      name: "Fabric DP-700",
      issuer: "Microsoft",
      category: "Microsoft & Cloud Certifications",
      description: null,
    },
    {
      name: "MLOps Digital Badge",
      issuer: "Google",
      category: "Artificial Intelligence & Machine Learning",
      description: null,
    },
    {
      name: "Claude 101",
      issuer: "Anthropic",
      category: "Professional Courses",
      description: null,
    },
    {
      name: "Claude Code 101",
      issuer: "Anthropic",
      category: "Professional Courses",
      description: null,
    },
    {
      name: "Claude Platform 101",
      issuer: "Anthropic",
      category: "Professional Courses",
      description: null,
    },
    {
      name: "Introduction to Claude Cowork",
      issuer: "Anthropic",
      category: "Professional Courses",
      description: null,
    },
    {
      name: "Claude Code in Action",
      issuer: "Anthropic",
      category: "Professional Courses",
      description: null,
    },
    {
      name: "AI Fluency: Framework & Foundations",
      issuer: "Anthropic",
      category: "Professional Courses",
      description: null,
    },
    {
      name: "Building with the Claude API",
      issuer: "Anthropic",
      category: "Professional Courses",
      description: null,
    },
    {
      name: "Introduction to Model Context Protocol",
      issuer: "Anthropic",
      category: "Professional Courses",
      description: null,
    },
    {
      name: "AI Fluency for educators",
      issuer: "Anthropic",
      category: "Professional Courses",
      description: null,
    },
    {
      name: "AI Fluency for students",
      issuer: "Anthropic",
      category: "Professional Courses",
      description: null,
    },
    {
      name: "Model Context Protocol: Advanced Topics",
      issuer: "Anthropic",
      category: "Professional Courses",
      description: null,
    },
    {
      name: "Claude with Amazon Bedrock",
      issuer: "Anthropic",
      category: "Professional Courses",
      description: null,
    },
    {
      name: "Claude on Google Cloud",
      issuer: "Anthropic",
      category: "Professional Courses",
      description: null,
    },
    {
      name: "Teaching AI Fluency",
      issuer: "Anthropic",
      category: "Professional Courses",
      description: null,
    },
    {
      name: "AI Fluency for nonprofits",
      issuer: "Anthropic",
      category: "Professional Courses",
      description: null,
    },
    {
      name: "Introduction to agent skills",
      issuer: "Anthropic",
      category: "Professional Courses",
      description: null,
    },
    {
      name: "Introduction to subagents",
      issuer: "Anthropic",
      category: "Professional Courses",
      description: null,
    },
    {
      name: "AI Capabilities and Limitations",
      issuer: "Anthropic",
      category: "Professional Courses",
      description: null,
    },
    {
      name: "AI Fluency for Small Businesses",
      issuer: "Anthropic",
      category: "Professional Courses",
      description: null,
    },
    {
      name: "AI Fluency for Builders",
      issuer: "Anthropic",
      category: "Professional Courses",
      description: null,
    },
    {
      name: "AI Fluency for pK-12 Educators",
      issuer: "Anthropic",
      category: "Professional Courses",
      description: null,
    },
    {
      name: "AI Fluency for Creative Work",
      issuer: "Anthropic",
      category: "Professional Courses",
      description: null,
    },
    {
      name: "Deploying Claude Enterprise with Confidence",
      issuer: "Anthropic",
      category: "Professional Courses",
      description:
        "The public README lists the course subtitle: The five decisions that shape your rollout.",
    },
  ];

export function createSeedCertificates(): CertificateRecord[] {
  const now = new Date(0).toISOString();
  return seedDetails.map((details, index) => ({
    ...details,
    id: `readme-${index + 1}`,
    issue_date: null,
    credential_id: null,
    verification_url: null,
    file: null,
    file_type: null,
    is_published: true,
    sort_order: (index + 1) * 10,
    created_at: now,
    updated_at: now,
  }));
}

function openDatabase(): Promise<IDBDatabase> {
  if (typeof window === "undefined" || !window.indexedDB) {
    return Promise.reject(new Error("IndexedDB is not available in this browser."));
  }
  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(CERTIFICATE_STORE)) {
        database.createObjectStore(CERTIFICATE_STORE, { keyPath: "id" });
      }
      if (!database.objectStoreNames.contains(META_STORE)) {
        database.createObjectStore(META_STORE, { keyPath: "key" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error("Could not open local certificate storage."));
    request.onblocked = () =>
      reject(new Error("Close other portfolio tabs, then try local certificate storage again."));
  });
}

function transactionDone(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () =>
      reject(transaction.error ?? new Error("Local certificate storage failed."));
    transaction.onabort = () =>
      reject(transaction.error ?? new Error("Local certificate storage was cancelled."));
  });
}

async function ensureSeeded(database: IDBDatabase): Promise<void> {
  const transaction = database.transaction([CERTIFICATE_STORE, META_STORE], "readwrite");
  const completion = transactionDone(transaction);
  const certificates = transaction.objectStore(CERTIFICATE_STORE);
  const metadata = transaction.objectStore(META_STORE);
  const seedStatus = metadata.get("seeded");
  seedStatus.onsuccess = () => {
    if (seedStatus.result) return;
    for (const certificate of createSeedCertificates()) certificates.put(certificate);
    metadata.put({ key: "seeded", value: true });
  };
  await completion;
}

export async function listCertificates(): Promise<CertificateRecord[]> {
  const database = await openDatabase();
  try {
    await ensureSeeded(database);
    const transaction = database.transaction(CERTIFICATE_STORE, "readonly");
    const completion = transactionDone(transaction);
    const request = transaction.objectStore(CERTIFICATE_STORE).getAll() as IDBRequest<
      CertificateRecord[]
    >;
    const records = await new Promise<CertificateRecord[]>((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () =>
        reject(request.error ?? new Error("Could not read local certificates."));
    });
    await completion;
    return records.sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name));
  } finally {
    database.close();
  }
}

export async function saveCertificate(certificate: CertificateRecord): Promise<void> {
  const database = await openDatabase();
  try {
    const transaction = database.transaction(CERTIFICATE_STORE, "readwrite");
    const completion = transactionDone(transaction);
    transaction
      .objectStore(CERTIFICATE_STORE)
      .put({ ...certificate, updated_at: new Date().toISOString() });
    await completion;
  } finally {
    database.close();
  }
}

export async function deleteCertificate(id: string): Promise<void> {
  const database = await openDatabase();
  try {
    const transaction = database.transaction(CERTIFICATE_STORE, "readwrite");
    const completion = transactionDone(transaction);
    transaction.objectStore(CERTIFICATE_STORE).delete(id);
    await completion;
  } finally {
    database.close();
  }
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      typeof reader.result === "string"
        ? resolve(reader.result)
        : reject(new Error("Could not encode certificate file."));
    reader.onerror = () => reject(new Error("Could not read certificate file."));
    reader.readAsDataURL(blob);
  });
}

export async function createCertificateArchive(): Promise<Blob> {
  const certificates = await listCertificates();
  const archived: CertificateArchiveRecord[] = await Promise.all(
    certificates.map(async ({ file, ...certificate }) => ({
      ...certificate,
      file_data: file ? await blobToDataUrl(file) : null,
    })),
  );
  const archive = {
    format: "uzan-khan-certificate-archive",
    version: 1,
    exported_at: new Date().toISOString(),
    certificates: archived,
  };
  return new Blob([JSON.stringify(archive, null, 2)], { type: "application/json" });
}

function isCategory(value: unknown): value is CertificateCategory {
  return typeof value === "string" && (certificateCategories as readonly string[]).includes(value);
}

function decodeDataUrl(value: string, expectedType: string | null): Blob {
  const match = value.match(/^data:([^;,]+);base64,([a-zA-Z0-9+/=]+)$/);
  if (!match) throw new Error("The archive contains an invalid certificate file.");
  const mediaType = match[1];
  const encoded = match[2];
  if (!mediaType || !encoded) throw new Error("The archive contains an invalid certificate file.");
  if (!ALLOWED_TYPES.has(mediaType) || (expectedType && expectedType !== mediaType)) {
    throw new Error("The archive contains an unsupported certificate file type.");
  }
  const binary = atob(encoded);
  if (binary.length > MAX_UPLOAD_BYTES)
    throw new Error("A certificate file in the archive exceeds the 8 MB limit.");
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return new Blob([bytes], { type: mediaType });
}

function validateArchiveCertificate(value: unknown, index: number): CertificateRecord {
  if (!value || typeof value !== "object")
    throw new Error(`Certificate ${index + 1} is not valid.`);
  const row = value as {
    id?: unknown;
    name?: unknown;
    issuer?: unknown;
    category?: unknown;
    issue_date?: unknown;
    credential_id?: unknown;
    description?: unknown;
    verification_url?: unknown;
    file_type?: unknown;
    file_data?: unknown;
    is_published?: unknown;
    sort_order?: unknown;
    created_at?: unknown;
  };
  if (
    typeof row.name !== "string" ||
    !row.name.trim() ||
    typeof row.issuer !== "string" ||
    !row.issuer.trim()
  ) {
    throw new Error(`Certificate ${index + 1} needs a name and issuer.`);
  }
  if (!isCategory(row.category))
    throw new Error(`Certificate ${index + 1} has an unknown category.`);
  let verificationUrl: string | null = null;
  if (typeof row.verification_url === "string" && row.verification_url.trim()) {
    let parsed: URL;
    try {
      parsed = new URL(row.verification_url);
    } catch {
      throw new Error(`Certificate ${index + 1} has an invalid verification URL.`);
    }
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:")
      throw new Error(`Certificate ${index + 1} must use an HTTP or HTTPS verification URL.`);
    verificationUrl = parsed.toString();
  }
  const fileType =
    typeof row.file_type === "string" && ALLOWED_TYPES.has(row.file_type) ? row.file_type : null;
  const file = typeof row.file_data === "string" ? decodeDataUrl(row.file_data, fileType) : null;
  const now = new Date().toISOString();
  return {
    id: typeof row.id === "string" && row.id ? row.id : crypto.randomUUID(),
    name: row.name.trim().slice(0, 160),
    issuer: row.issuer.trim().slice(0, 120),
    category: row.category,
    issue_date:
      typeof row.issue_date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(row.issue_date)
        ? row.issue_date
        : null,
    credential_id: typeof row.credential_id === "string" ? row.credential_id.slice(0, 160) : null,
    description: typeof row.description === "string" ? row.description.slice(0, 1200) : null,
    verification_url: verificationUrl,
    file,
    file_type: file?.type ?? null,
    is_published: row.is_published === true,
    sort_order: Number.isFinite(row.sort_order) ? Number(row.sort_order) : (index + 1) * 10,
    created_at: typeof row.created_at === "string" ? row.created_at : now,
    updated_at: now,
  };
}

export async function importCertificateArchive(file: File): Promise<number> {
  if (file.size > 32 * 1024 * 1024) throw new Error("The archive exceeds the 32 MB limit.");
  let parsed: unknown;
  try {
    parsed = JSON.parse(await file.text());
  } catch {
    throw new Error("The selected file is not valid JSON.");
  }
  if (!parsed || typeof parsed !== "object") throw new Error("This is not a certificate archive.");
  const archive = parsed as { format?: unknown; version?: unknown; certificates?: unknown };
  if (
    archive.format !== "uzan-khan-certificate-archive" ||
    archive.version !== 1 ||
    !Array.isArray(archive.certificates)
  ) {
    throw new Error("This portfolio cannot read that certificate archive format.");
  }
  if (archive.certificates.length > 200)
    throw new Error("The archive contains more than 200 certificates.");
  const certificates = archive.certificates.map(validateArchiveCertificate);
  const database = await openDatabase();
  try {
    const transaction = database.transaction([CERTIFICATE_STORE, META_STORE], "readwrite");
    const completion = transactionDone(transaction);
    const store = transaction.objectStore(CERTIFICATE_STORE);
    store.clear();
    for (const certificate of certificates) store.put(certificate);
    transaction.objectStore(META_STORE).put({ key: "seeded", value: true });
    await completion;
  } finally {
    database.close();
  }
  return certificates.length;
}

export const certificateUploadRules = {
  maxBytes: MAX_UPLOAD_BYTES,
  allowedTypes: ALLOWED_TYPES,
} as const;
