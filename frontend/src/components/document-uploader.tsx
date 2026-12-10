"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { AlertCircle, CheckCircle2, FileText, Languages, ListChecks, LoaderCircle, MessageSquareText, UploadCloud } from "lucide-react";
import { DocumentChat } from "@/components/document-chat";
import { useDocumentState } from "@/components/document-state";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
const MAX_FILE_SIZE = 20 * 1024 * 1024;
const ACCEPTED_TYPES = new Set(["pdf", "png", "jpg", "jpeg"]);

export type DocumentToolMode = "reader" | "translator" | "ask" | "extract";

export function DocumentUploader({ mode = "reader" }: { mode?: DocumentToolMode }) {
  const { result, setResult, file, setFile, previewUrl, setPreviewUrl, addRecent, language, setLanguage, cloudConsent } = useDocumentState();
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [activePage, setActivePage] = useState(1);
  const [targetLanguage, setTargetLanguage] = useState("Hindi");
  const [translatedPages, setTranslatedPages] = useState<string[]>([]);
  const [translatedPdfReady, setTranslatedPdfReady] = useState(false);
  const [translationError, setTranslationError] = useState("");
  const [translating, setTranslating] = useState(false);

  function upload() {
    const file = selectedFile ?? input.current?.files?.[0];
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
        setActivePage(1);
        setFile(file);
        addRecent({ filename: payload.filename, number_of_pages: payload.number_of_pages, document_type: payload.document_type, processing_status: payload.processing_status });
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

  const page = result?.pages.find((item) => item.page_number === activePage) ?? result?.pages[0];
  return <section className={`document-workspace tool-mode-${mode}`} aria-label={`${mode} document workspace`}>
    {mode === "reader" && <div className={`upload-card upload-interactive${dragOver ? " drag-over" : ""}`} onDragOver={(event) => { event.preventDefault(); setDragOver(true); }} onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragOver(false); }} onDrop={(event) => { event.preventDefault(); setDragOver(false); const dropped = event.dataTransfer.files[0]; if (dropped) setSelectedFile(dropped); }}><span className="upload-icon"><UploadCloud size={22} /></span><div className="upload-copy"><h2>Process a document</h2><p>{dragOver ? "Drop the document here" : "Drag a file here or choose one. PDF, PNG, JPG or JPEG up to 20 MB. Files are processed temporarily."}</p>
      <div className="upload-controls"><label className="file-picker">{selectedFile ? selectedFile.name : "Choose file"}<input ref={input} type="file" accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg" disabled={busy} onChange={(event) => setSelectedFile(event.target.files?.[0] ?? null)} /></label>
        <label className="language-choice"><Languages size={15} /><span>Text language</span><select aria-label="Text language" value={language} onChange={(event) => setLanguage(event.target.value)} disabled={busy}><option value="en">English</option><option value="hi">Hindi</option></select></label>
        <button className="button-primary" type="button" onClick={upload} disabled={busy}>{busy ? <LoaderCircle className="spin" size={15} /> : <UploadCloud size={15} />}{busy ? "Processing…" : "Upload and process"}</button></div>
      <p className="language-hint">For scans or photos, choose the language the text is written in. Most PDFs are read automatically.</p>
    </div></div>}
    {mode === "reader" && busy && <div className="upload-progress" role="status" aria-live="polite"><div className="progress-copy"><span>{status}</span><span>{progress}% uploaded</span></div><div className="progress-track"><div className="progress-fill" style={{ width: `${progress}%` }} /></div></div>}
    {mode === "reader" && error && <p className="upload-message error-message" role="alert"><AlertCircle size={16} />{error}</p>}
    {result && <div className="result-banner"><CheckCircle2 size={17} /><span><strong>{result.filename}</strong> · {result.document_type.toUpperCase()} · {result.number_of_pages} {result.number_of_pages === 1 ? "page" : "pages"}</span><span className="result-status">{result.processing_status === "completed" ? "Processed" : "Processed with notes"}</span></div>}
    {mode === "reader" && result && <>
      {result.warnings.map((warning) => <p className="upload-message warning-message" key={warning}><AlertCircle size={15} />{warning}</p>)}
      <div className="document-panels reader-panels">
        <details className="original-document workspace-panel" open><summary>Original document</summary>{file && previewUrl && (file.type === "application/pdf" ? <iframe src={previewUrl} title={`Original document: ${file.name}`} /> : <Image src={previewUrl} alt={`Original document: ${file.name}`} width={1200} height={1600} unoptimized />)}</details>
        <section className="page-results workspace-panel" aria-labelledby="extracted-heading"><header className="panel-heading"><div><div className="eyebrow">Smart reader</div><h2 id="extracted-heading">Extracted text</h2></div><span className="page-method">{page?.extraction_method === "pdf_text" ? "PDF text" : page?.extraction_method === "ocr" ? "OCR" : ""}</span></header>{page && <><article className="page-result"><header><span className="page-title-small"><FileText size={16} />Page {page.page_number}</span><span className="page-badges">{page.detected_language && <span>{page.detected_language === "hi" ? "Hindi" : "English"}</span>}</span></header><pre>{page.text || "We couldn't find readable text on this page."}</pre></article><div className="page-navigation"><button type="button" onClick={() => setActivePage((current) => Math.max(1, current - 1))} disabled={activePage <= 1}>Previous page</button><span>Page {page.page_number} of {result.number_of_pages}</span><button type="button" onClick={() => setActivePage((current) => Math.min(result.number_of_pages, current + 1))} disabled={activePage >= result.number_of_pages}>Next page</button></div></>}</section>
      </div>
    </>}
    {mode === "translator" && result && <section className="translation-tools"><div><div><div className="eyebrow">Document tools</div><h2>Document Translator</h2><p>Send extracted text to OpenAI for translation after enabling consent in Settings.</p></div><div className="translator-controls"><label>Language<select value={targetLanguage} onChange={(event) => setTargetLanguage(event.target.value)}><option>Hindi</option><option>Bengali</option><option>Tamil</option><option>Telugu</option><option>Marathi</option><option>Gujarati</option><option>Kannada</option><option>Malayalam</option><option>Punjabi</option><option>Urdu</option></select></label><button className="button-primary" onClick={translateDocument} disabled={translating || !cloudConsent}>{translating ? "Translating…" : file?.type === "application/pdf" ? "Translate and download PDF" : "Translate to text"}</button></div></div>{!cloudConsent && <p className="tool-note">Enable OpenAI consent in <Link href="/settings">Settings</Link> to use translation.</p>}{translationError && <p className="upload-message error-message" role="alert">{translationError}</p>}{translatedPdfReady && <p role="status">Your translated PDF was downloaded.</p>}{translatedPages.length > 0 && !translatedPdfReady && <div className="translated-pages">{translatedPages.map((text, index) => <article key={index}><h3>Page {index + 1}</h3><pre>{text}</pre></article>)}</div>}</section>}
    {mode === "ask" && result && <DocumentChat pages={result.pages} language={language} />}
    {mode === "extract" && result && <section className="action-extraction"><div className="eyebrow">Local extraction</div><h2>Important information</h2><p>Detected passages are copied from the document. Check each cited page; keyword matching can miss context.</p>{result.actions.length ? <ul>{result.actions.map((action, index) => <li key={`${action.page_number}-${index}`}><span className="action-category">{action.category}</span><blockquote>{action.text}</blockquote><small>Page {action.page_number}</small></li>)}</ul> : <div className="tool-empty">No deadline, amount, eligibility, requirement, or instruction passages were detected. Review the extracted page text.</div>}</section>}
    {mode !== "reader" && !result && <div className="tool-empty-card tool-required-state"><span className="feature-icon">{mode === "translator" ? <Languages size={18} /> : mode === "ask" ? <MessageSquareText size={18} /> : <ListChecks size={18} />}</span><h2>Start with a document</h2><p>Upload and process a document in Smart Document Reader. It will be available here for translation, questions, or information extraction during this visit.</p><Link className="button-primary" href="/reader"><UploadCloud size={15} /> Open Smart Document Reader</Link></div>}
  </section>;
}
