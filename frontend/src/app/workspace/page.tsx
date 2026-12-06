"use client";

import Link from "next/link";
import { FileText } from "lucide-react";
import { WorkspaceShell } from "@/components/workspace-shell";
import { useDocumentState } from "@/components/document-state";

export default function WorkspacePage() {
  const { result, recent } = useDocumentState();
  return <WorkspaceShell><div className="eyebrow">Your library</div><h1 className="page-title">Workspace</h1><p className="subtle">Your current document stays available while you move around SARAL AI. Files are held in this tab’s memory only.</p>{result && <section className="privacy-card"><h2>Current document</h2><p><strong>{result.filename}</strong> · {result.number_of_pages} pages processed</p><Link href="/dashboard" className="text-link">Return to document and chat</Link></section>}<section><div className="section-heading"><h2>Recent documents</h2><span className="subtle">This visit only</span></div><div className="document-list">{recent.length ? recent.map((item) => <article className="document-row" key={item.filename}><span className="file-icon"><FileText size={17} /></span><div><div className="document-name">{item.filename}</div><div className="document-meta">{item.number_of_pages} {item.number_of_pages === 1 ? "page" : "pages"} · original file is not saved</div></div></article>) : <p className="subtle">No documents yet. <Link href="/dashboard" className="text-link">Upload one from the dashboard.</Link></p>}</div></section></WorkspaceShell>;
}
