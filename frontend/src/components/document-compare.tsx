"use client";

import { useEffect, useRef, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
type Page = { page_number: number; text: string; extraction_method: "pdf_text" | "ocr"; detected_language: string | null };
type Change = { kind: "added" | "removed" | "modified"; original_page: number | null; revised_page: number | null; original_text: string; revised_text: string };

async function extract(file: File): Promise<Page[]> {
  const data = new FormData();
  data.append("file", file);
  data.append("language", "en");
  const response = await fetch(`${API_URL}/api/v1/documents/process`, { method: "POST", body: data });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.detail || `Couldn't read ${file.name}.`);
  return payload.pages;
}

export function DocumentCompare() {
  const [original, setOriginal] = useState<File | null>(null);
  const [revised, setRevised] = useState<File | null>(null);
  const [changes, setChanges] = useState<Change[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [originalUrl, setOriginalUrl] = useState("");
  const [revisedUrl, setRevisedUrl] = useState("");
  const originalUrlRef = useRef("");
  const revisedUrlRef = useRef("");

  useEffect(() => () => {
    if (originalUrlRef.current) URL.revokeObjectURL(originalUrlRef.current);
    if (revisedUrlRef.current) URL.revokeObjectURL(revisedUrlRef.current);
  }, []);

  function selectFile(file: File | null, version: "original" | "revised") {
    const currentUrl = version === "original" ? originalUrlRef.current : revisedUrlRef.current;
    if (currentUrl) URL.revokeObjectURL(currentUrl);
    const url = file ? URL.createObjectURL(file) : "";
    if (version === "original") {
      originalUrlRef.current = url;
      setOriginalUrl(url);
      setOriginal(file);
    } else {
      revisedUrlRef.current = url;
      setRevisedUrl(url);
      setRevised(file);
    }
  }

  async function compare() {
    if (!original || !revised || busy) return;
    setBusy(true);
    setError("");
    setChanges(null);
    try {
      const [before, after] = await Promise.all([extract(original), extract(revised)]);
      const response = await fetch(`${API_URL}/api/v1/documents/compare`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ original: before, revised: after }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.detail || "Couldn't compare these versions.");
      setChanges(payload.changes);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Couldn't process these documents.");
    } finally { setBusy(false); }
  }

  return <section className="compare-card" aria-labelledby="compare-title">
    <div className="eyebrow">Signature feature</div><h2 id="compare-title">Document Change Detective</h2>
    <p>Both versions are extracted locally, then their text is compared line by line. Differences are detected text, not AI interpretations.</p>
    <details className="demo-guide"><summary>Try the exhibition sample</summary><p>These clearly fictional PDFs go through the same upload, extraction, and comparison pipeline as any document.</p><p><a href="/samples/saral-exhibition-original.pdf" download>Download original</a> · <a href="/samples/saral-exhibition-revised.pdf" download>Download revised version</a></p><p>Questions for the original: “What is the deadline?” → 15 January 2027; “What is the fee?” → INR 250. The revised version changes those to 20 January 2027 and INR 300, adds ITI students to eligibility, changes the required ID and submission portal, and adds an in-person verification instruction. The cited passage and page should come from the uploaded PDF.</p></details>
    <div className="compare-inputs"><label>Original version<input type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={(e) => selectFile(e.target.files?.[0] ?? null, "original")} /></label><label>Revised version<input type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={(e) => selectFile(e.target.files?.[0] ?? null, "revised")} /></label></div>
    {(originalUrl || revisedUrl) && <div className="compare-previews">{originalUrl && <details open><summary>Original · {original?.name}</summary><iframe title={`Original version preview: ${original?.name}`} src={originalUrl} /> </details>}{revisedUrl && <details open><summary>Revised · {revised?.name}</summary><iframe title={`Revised version preview: ${revised?.name}`} src={revisedUrl} /></details>}</div>}
    <button className="button-primary" onClick={compare} disabled={!original || !revised || busy}>{busy ? "Extracting and comparing…" : "Compare versions"}</button>
    {error && <p className="upload-message error-message" role="alert">{error}</p>}
    {changes && <div className="compare-results" aria-live="polite">{changes.length === 0 ? <div className="change-summary"><strong>No text differences detected</strong><p>The extracted text matched across the two versions.</p></div> : <><div className="change-summary"><strong>{changes.length} detected text changes</strong><span>{changes.filter((change) => change.kind === "added").length} added · {changes.filter((change) => change.kind === "removed").length} removed · {changes.filter((change) => change.kind === "modified").length} modified</span><p>Counts are based on detected text differences. Review each original and revised passage below.</p></div>{changes.map((change, index) => <article className={`change-item ${change.kind}`} key={index}><strong>{change.kind}</strong><div>{change.original_text && <p><span>Original · page {change.original_page}</span><del>{change.original_text}</del></p>}{change.revised_text && <p><span>Revised · page {change.revised_page}</span><ins>{change.revised_text}</ins></p>}</div></article>)}</>}</div>}
  </section>;
}
