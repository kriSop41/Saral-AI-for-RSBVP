"use client";

import Link from "next/link";
import { ArrowRight, FileText, Library } from "lucide-react";
import { WorkspaceShell } from "@/components/workspace-shell";
import { useDocumentState } from "@/components/document-state";

export default function WorkspacePage() {
  const { result, recent } = useDocumentState();
  return <WorkspaceShell><div className="library-page"><header className="page-intro"><div className="eyebrow">Browser session</div><h1 className="page-title">Document Library</h1><p className="subtle">Only filenames and processing details are kept in this list. Uploaded files are not stored and this list clears when the tab closes.</p></header>
    {result && <section className="current-document-card"><span className="current-file-icon"><FileText size={20} /></span><div><span className="eyebrow">Available in this tab</span><h2>{result.filename}</h2><p>{result.document_type.toUpperCase()} · {result.number_of_pages} {result.number_of_pages === 1 ? "page" : "pages"} · {result.processing_status === "completed" ? "Processed" : "Processed with notes"}</p></div><Link href="/reader" className="recent-open">Open current document <ArrowRight size={15} /></Link></section>}
    <section aria-labelledby="library-heading"><div className="section-heading dashboard-section-heading"><div><div className="eyebrow">Recent activity</div><h2 id="library-heading">Processed this visit</h2></div><span>{recent.length} {recent.length === 1 ? "document" : "documents"}</span></div>{recent.length ? <div className="recent-list">{recent.map((item) => <article className="recent-item" key={`${item.filename}-${item.document_type}`}><span className="recent-file-icon"><FileText size={17} /></span><div className="recent-file-copy"><strong>{item.filename}</strong><span>{item.document_type.toUpperCase()} · {item.number_of_pages} {item.number_of_pages === 1 ? "page" : "pages"}</span></div><span className={`processing-badge ${item.processing_status === "completed" ? "complete" : "noted"}`}>{item.processing_status === "completed" ? "Processed" : "Processed with notes"}</span></article>)}</div> : <div className="library-empty"><span className="empty-icon"><Library size={20} /></span><h2>No documents in this session</h2><p>Process a PDF or image to see its actual filename and processing status here.</p><Link href="/reader" className="button-primary">Go to document reader <ArrowRight size={15} /></Link></div>}</section>
  </div></WorkspaceShell>;
}
