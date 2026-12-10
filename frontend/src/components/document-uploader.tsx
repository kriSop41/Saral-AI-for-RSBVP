"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { AlertCircle, CheckCircle2, FileText, Languages, LoaderCircle, UploadCloud } from "lucide-react";
import { DocumentChat } from "@/components/document-chat";
import { useDocumentState } from "@/components/document-state";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
const MAX_FILE_SIZE = 20 * 1024 * 1024;
const ACCEPTED_TYPES = new Set(["pdf", "png", "jpg", "jpeg"]);

export function DocumentUploader() {
  const { result, setResult, file, setFile, previewUrl, setPreviewUrl, addRecent, language, setLanguage, cloudConsent } = useDocumentState();
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [view, setView] = useState<"workspace" | "chat">("workspace");
  const [targetLanguage, setTargetLanguage] = useState("Hindi");
  const [translatedPages, setTranslatedPages] = useState<string[]>([]);
  const [translatedPdfReady, setTranslatedPdfReady] = useState(false);
  const [translationError, setTranslationError] = useState("");
  const [translating, setTranslating] = useState(false);

  function upload() {
    const file = input.current?.files?.[0];
    if (!file) return setError("Choose a PDF, PNG, JPG, or JPEG file first.");
    const extension = file.name.split(".").pop()?.toLowerCase() || "";
    if (!ACCEPTED_TYPES.has(extension)) return setError("That file type is not supported. Choose a PDF, PNG, JPG, or JPEG.");
    if (file.size > MAX_FILE_SIZE) return setError("Files must be 20 MB or smaller.");

    setBusy(true);
    setError("");
    setProgress(0);
    setStatus("Uploading document…");
    const body = new FormData();
    body.append("file", file);
    body.append("language", language);
    const previewUrl = URL.createObjectURL(file);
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
          URL.revokeObjectURL(previewUrl);
          setError(typeof payload.detail === "string" ? payload.detail : "The document could not be processed.");
          setStatus("");
          return;
        }
        setResult(payload);
        setFile(file);
        addRecent({ filename: payload.filename, number_of_pages: payload.number_of_pages });
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        setPreviewUrl(URL.createObjectURL(file));
        setProgress(100);
        setStatus("Document processed");
      } catch {
        URL.revokeObjectURL(previewUrl);
        setError("Something went wrong while reading this file. Please try again.");
        setStatus("");
      }
    };
    request.onerror = () => {
      URL.revokeObjectURL(previewUrl);
      setBusy(false);
      setError("We couldn't connect. Please try again in a moment.");
      setStatus("");
    };
    request.send(body);
  }

  async function translateDocument() {
    if (!result || !cloudConsent) return;
    setTranslating(true);
    setTranslationError("");
    try {
      const isPdf = file?.type === "application/pdf";
      const response = await fetch(`${API_URL}/api/v1/documents/translate`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pages: result.pages.map((page) => page.text).slice(0, 50), target_language: targetLanguage, make_pdf: isPdf, consent: true }) });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.detail || "We couldn't translate this document.");
      setTranslatedPages(payload.pages);
      setTranslatedPdfReady(Boolean(payload.pdf_base64));
      if (payload.pdf_base64) {
        const link = document.createElement("a");
        link.href = `data:application/pdf;base64,${payload.pdf_base64}`;
        link.download = `${result.filename.replace(/\.pdf$/i, "")}-${targetLanguage}.pdf`;
        link.click();
      }
    } catch (error) { setTranslationError(error instanceof Error ? error.message : "We couldn't connect. Please try again."); }
    finally { setTranslating(false); }
  }

  return <section className={`document-workspace${view === "chat" ? " chat-view" : ""}`} aria-label="Document workspace and chat">
    <div className="workspace-tabs" role="tablist" aria-label="Document tools"><button id="workspace-tab" role="tab" aria-selected={view === "workspace"} aria-controls="workspace-panel" className={view === "workspace" ? "active" : ""} onClick={() => setView("workspace")}>Workspace</button><button id="chat-tab" role="tab" aria-selected={view === "chat"} aria-controls="chat-panel" className={view === "chat" ? "active" : ""} onClick={() => setView("chat")}>Chat with document</button></div>
    <div id="workspace-panel" role="tabpanel" aria-labelledby="workspace-tab" hidden={view !== "workspace"}>
    <div className="upload-card upload-interactive"><span className="upload-icon"><UploadCloud size={22} /></span><div className="upload-copy"><h2 id="upload-heading">Process a document</h2><p>Choose a PDF or image up to 20 MB. Your file is not saved.</p>
      <div className="upload-controls"><label className="file-picker">Choose file<input ref={input} type="file" accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg" disabled={busy} /></label>
        <label className="language-choice"><Languages size={15} /><span>Text language</span><select aria-label="Text language" value={language} onChange={(event) => setLanguage(event.target.value)} disabled={busy}><option value="en">English</option><option value="hi">Hindi</option></select></label>
        <button className="button-primary" type="button" onClick={upload} disabled={busy}>{busy ? <LoaderCircle className="spin" size={15} /> : <UploadCloud size={15} />}{busy ? "Processing…" : "Upload and process"}</button></div>
      <p className="language-hint">For scans or photos, choose the language the text is written in. Most PDFs are read automatically.</p>
    </div></div>
    {view === "workspace" && busy && <div className="upload-progress" role="status" aria-live="polite"><div className="progress-copy"><span>{status}</span><span>{progress}% uploaded</span></div><div className="progress-track"><div className="progress-fill" style={{ width: `${progress}%` }} /></div></div>}
    {view === "workspace" && error && <p className="upload-message error-message" role="alert"><AlertCircle size={16} />{error}</p>}
    {result && <section className="results-section" aria-labelledby="results-heading"><div className="result-banner"><CheckCircle2 size={17} /><span><strong id="results-heading">{result.filename}</strong> · {result.number_of_pages} {result.number_of_pages === 1 ? "page" : "pages"} processed</span><span className="result-status">{result.processing_status === "completed" ? "Complete" : "Finished with notes"}</span></div>
      {result.warnings.map((warning) => <p className="upload-message warning-message" key={warning}><AlertCircle size={15} />{warning}</p>)}
      <section className="translation-tools"><h2>Document Translator</h2><p>Translation uses an external AI service. The extracted text is sent only after consent is enabled in Settings.</p><div><label>Language<select value={targetLanguage} onChange={(event) => setTargetLanguage(event.target.value)}><option>Hindi</option><option>Bengali</option><option>Tamil</option><option>Telugu</option><option>Marathi</option><option>Gujarati</option><option>Kannada</option><option>Malayalam</option><option>Punjabi</option><option>Urdu</option></select></label><button className="button-primary" onClick={translateDocument} disabled={translating || !cloudConsent}>{translating ? "Translating…" : file?.type === "application/pdf" ? "Translate and download PDF" : "Translate to text"}</button></div>{!cloudConsent && <p>Enable external AI consent in Settings to use translation.</p>}{translationError && <p className="upload-message error-message" role="alert">{translationError}</p>}{translatedPdfReady && <p role="status">Your translated PDF was downloaded.</p>}{translatedPages.length > 0 && (!translatedPdfReady) && <div className="translated-pages">{translatedPages.map((text, index) => <article key={index}><h3>Page {index + 1}</h3><pre>{text}</pre></article>)}</div>}</section>
      <section className="action-extraction"><h2>Document to Action</h2><p>Local text scan. Each item is a verbatim passage; verify it on the cited page.</p>{result.actions.length ? <ul>{result.actions.map((action, index) => <li key={`${action.page_number}-${index}`}><span className="action-category">{action.category}</span><blockquote>{action.text}</blockquote><small>Page {action.page_number}</small></li>)}</ul> : <p>No deadline, amount, eligibility, requirement, or instruction passages were detected. Review the extracted pages.</p>}</section>
      <div className="reader-layout">{file && previewUrl && <details className="original-document"><summary>Original document</summary>{file.type === "application/pdf" ? <iframe src={previewUrl} title={`Original document: ${file.name}`} /> : <Image src={previewUrl} alt={`Original document: ${file.name}`} width={1200} height={1600} unoptimized />}</details>}
        <details className="page-results"><summary>Extracted text · {result.number_of_pages} {result.number_of_pages === 1 ? "page" : "pages"}</summary>{result.pages.map((page) => <article className="page-result" key={page.page_number}><header><span className="page-title-small"><FileText size={16} />Page {page.page_number}</span><span className="page-badges"><span>{page.extraction_method === "pdf_text" ? "Read from PDF" : file?.type === "application/pdf" ? "Read from scanned page" : "Read from image"}</span>{page.detected_language && <span>{page.detected_language === "hi" ? "Hindi" : "English"}</span>}</span></header><pre>{page.text || "We couldn't find readable text on this page."}</pre></article>)}</details>
      </div>
    </section>}
    </div>
    <DocumentChat id="chat-panel" hidden={view !== "chat"} pages={result?.pages ?? null} language={language} />
  </section>;
}
