"use client";

import { useRef, useState } from "react";
import { AlertCircle, CheckCircle2, FileText, Languages, LoaderCircle, UploadCloud } from "lucide-react";

type Page = { page_number: number; text: string; extraction_method: "pdf_text" | "ocr"; detected_language: string | null };
type Result = { filename: string; document_type: string; number_of_pages: number; pages: Page[]; processing_status: "completed" | "completed_with_warnings"; warnings: string[] };
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
const MAX_FILE_SIZE = 20 * 1024 * 1024;
const ACCEPTED_TYPES = new Set(["pdf", "png", "jpg", "jpeg"]);

export function DocumentUploader() {
  const input = useRef<HTMLInputElement>(null);
  const [language, setLanguage] = useState("en");
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);

  function upload() {
    const file = input.current?.files?.[0];
    if (!file) return setError("Choose a PDF, PNG, JPG, or JPEG file first.");
    const extension = file.name.split(".").pop()?.toLowerCase() || "";
    if (!ACCEPTED_TYPES.has(extension)) return setError("That file type is not supported. Choose a PDF, PNG, JPG, or JPEG.");
    if (file.size > MAX_FILE_SIZE) return setError("Files must be 20 MB or smaller.");

    setBusy(true);
    setError("");
    setResult(null);
    setProgress(0);
    setStatus("Uploading document…");
    const body = new FormData();
    body.append("file", file);
    body.append("language", language);
    const request = new XMLHttpRequest();
    request.open("POST", `${API_URL}/api/v1/documents/process`);
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) setProgress(Math.round((event.loaded / event.total) * 100));
    };
    request.upload.onload = () => setStatus("Processing pages…");
    request.onload = () => {
      setBusy(false);
      try {
        const payload = JSON.parse(request.responseText);
        if (request.status < 200 || request.status >= 300) {
          setError(typeof payload.detail === "string" ? payload.detail : "The document could not be processed.");
          setStatus("");
          return;
        }
        setResult(payload as Result);
        setProgress(100);
        setStatus("Document processed");
      } catch {
        setError("The server returned an unreadable response. Please try again.");
        setStatus("");
      }
    };
    request.onerror = () => {
      setBusy(false);
      setError("Could not reach SARAL AI. Check that the backend is running and try again.");
      setStatus("");
    };
    request.send(body);
  }

  return <section aria-labelledby="upload-heading">
    <div className="upload-card upload-interactive"><span className="upload-icon"><UploadCloud size={22} /></span><div className="upload-copy"><h2 id="upload-heading">Process a document</h2><p>PDF, PNG, JPG, or JPEG · up to 20 MB · files are processed in memory.</p>
      <div className="upload-controls"><label className="file-picker">Choose file<input ref={input} type="file" accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg" disabled={busy} /></label>
        <label className="language-choice"><Languages size={15} /><span className="sr-only">OCR language</span><select aria-label="OCR language" value={language} onChange={(event) => setLanguage(event.target.value)} disabled={busy}><option value="en">English OCR</option><option value="hi">Hindi OCR</option></select></label>
        <button className="button-primary" type="button" onClick={upload} disabled={busy}>{busy ? <LoaderCircle className="spin" size={15} /> : <UploadCloud size={15} />}{busy ? "Processing…" : "Upload and process"}</button></div>
    </div></div>
    {busy && <div className="upload-progress" role="status" aria-live="polite"><div className="progress-copy"><span>{status}</span><span>{progress}% uploaded</span></div><div className="progress-track"><div className="progress-fill" style={{ width: `${progress}%` }} /></div></div>}
    {error && <p className="upload-message error-message" role="alert"><AlertCircle size={16} />{error}</p>}
    {result && <section className="results-section" aria-labelledby="results-heading"><div className="result-banner"><CheckCircle2 size={17} /><span><strong id="results-heading">{result.filename}</strong> · {result.number_of_pages} {result.number_of_pages === 1 ? "page" : "pages"} processed</span><span className="result-status">{result.processing_status === "completed" ? "Complete" : "Complete with notes"}</span></div>
      {result.warnings.map((warning) => <p className="upload-message warning-message" key={warning}><AlertCircle size={15} />{warning}</p>)}
      <div className="page-results">{result.pages.map((page) => <article className="page-result" key={page.page_number}><header><span className="page-title-small"><FileText size={16} />Page {page.page_number}</span><span className="page-badges"><span>{page.extraction_method === "pdf_text" ? "PDF text" : "OCR"}</span>{page.detected_language && <span>{page.detected_language === "hi" ? "Hindi" : "English"}</span>}</span></header><pre>{page.text || "No text could be extracted from this page."}</pre></article>)}</div>
    </section>}
  </section>;
}
