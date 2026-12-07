import { useCallback, useEffect, useState } from "react";

import {
  createSeedCertificates,
  listCertificates,
  type CertificateRecord,
} from "@/lib/certificate-store";

export function usePublishedCertificates() {
  const [certificates, setCertificates] = useState<CertificateRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const records = await listCertificates();
      setCertificates(records.filter((certificate) => certificate.is_published));
      setError("");
    } catch {
      setCertificates(createSeedCertificates());
      setError(
        "Browser storage is unavailable. Showing README-listed credentials without uploaded documents.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);
  return { certificates, loading, error, refresh };
}
