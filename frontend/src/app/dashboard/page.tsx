"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, FileSearch, GitCompareArrows, History, Languages, ListChecks, MessageSquareText, ShieldCheck, UploadCloud } from "lucide-react";
import { WorkspaceShell } from "@/components/workspace-shell";
import { useDocumentState } from "@/components/document-state";

const tools = [
  { title: "Smart Document Reader", description: "Preview original pages beside extracted text.", href: "/reader", icon: BookOpen, label: "Open reader" },
  { title: "AI Summarizer", description: "Generate a plain-language draft from your document.", href: "/ask", icon: FileSearch, label: "Open summary and chat" },
  { title: "Document Translator", description: "Translate extracted pages into a supported language.", href: "/translator", icon: Languages, label: "Open translator" },
  { title: "Ask Your Document", description: "Ask follow-up questions with page evidence.", href: "/ask", icon: MessageSquareText, label: "Open document chat" },
  { title: "Information Extractor", description: "Review detected dates, amounts, requirements, and instructions.", href: "/extract", icon: ListChecks, label: "Open extracted information" },
  { title: "Document Change Detective", description: "Compare two real versions and inspect detected changes.", href: "/compare", icon: GitCompareArrows, label: "Compare documents" },
];

export default function Dashboard() {
  const { recent, result } = useDocumentState();
  return <WorkspaceShell><div className="dashboard-page" id="overview">
    <section className="dashboard-hero">
      <div className="dashboard-hero-copy"><div className="eyebrow"><span className="status-dot" /> SARAL AI · DOCUMENT INTELLIGENCE</div><h1>Understand your documents.</h1><p>From Documents to Understanding. Upload, analyse, translate and discover information from your documents.</p><div className="hero-actions"><Link href="/reader" className="button-primary"><UploadCloud size={17} /> Start with a document <ArrowRight size={16} /></Link><span><ShieldCheck size={15} /> Local-first processing</span></div></div>
      <div className="hero-note"><span className="hero-note-icon"><Languages size={20} /></span><div><strong>Made for multilingual documents</strong><p>Read and review documents page by page. OpenAI chat and translation are optional and require your consent.</p></div></div>
    </section>

    <section aria-labelledby="tools-heading"><div className="section-heading dashboard-section-heading"><div><div className="eyebrow">Your tools</div><h2 id="tools-heading">One workspace, six ways to understand</h2></div><span>Choose a tool to open its workspace</span></div><div className="feature-grid dashboard-tools">{tools.map(({ title, description, href, icon: Icon, label }) => <Link className="feature-card dashboard-tool-card" href={href} key={title} aria-label={`${label}: ${title}`}><span className="feature-icon"><Icon size={18} /></span><h3>{title}</h3><p>{description}</p><span className="tool-card-link">{label}<ArrowRight size={14} /></span></Link>)}</div></section>

    <section className="recent-section" aria-labelledby="recent-heading"><div className="section-heading dashboard-section-heading"><div><div className="eyebrow">This visit</div><h2 id="recent-heading">Recent documents</h2></div><Link href="/workspace" className="text-link">Open document library <ArrowRight size={14} /></Link></div>{recent.length ? <div className="recent-list">{recent.map((item) => <article className="recent-item" key={`${item.filename}-${item.document_type}`}><span className="recent-file-icon"><History size={17} /></span><div className="recent-file-copy"><strong>{item.filename}</strong><span>{item.document_type.toUpperCase()} · {item.number_of_pages} {item.number_of_pages === 1 ? "page" : "pages"}</span></div><span className={`processing-badge ${item.processing_status === "completed" ? "complete" : "noted"}`}>{item.processing_status === "completed" ? "Processed" : "Processed with notes"}</span>{result?.filename === item.filename && <Link href="/reader" className="recent-open">Open current <ArrowRight size={14} /></Link>}</article>)}</div> : <div className="recent-empty"><History size={19} /><div><strong>No recent documents yet</strong><p>After you process a file, its name and processing status will appear here for this visit.</p></div></div>}</section>
  </div></WorkspaceShell>;
}
