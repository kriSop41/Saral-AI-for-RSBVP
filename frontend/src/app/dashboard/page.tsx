import Link from "next/link";
import { ArrowUpRight, FileText, Languages, Search, ShieldCheck, UploadCloud } from "lucide-react";
import { WorkspaceShell } from "@/components/workspace-shell";

const features = [
  { icon: Search, title: "Understand documents", description: "Find key information in a document with less effort." },
  { icon: Languages, title: "Explore in your language", description: "Make information more accessible across languages." },
  { icon: ShieldCheck, title: "Designed for clarity", description: "A calm, focused space for working with information." },
];

export default function Dashboard() {
  return <WorkspaceShell><section className="welcome"><div><div className="eyebrow">Your workspace</div><h1 className="page-title">Welcome to SARAL AI</h1><p className="subtle" style={{ margin: 0 }}>A simpler way to work with important information.</p></div><Link href="/workspace" className="button-primary"><UploadCloud size={15} /> Add a document</Link></section>
    <section className="upload-card" aria-label="Document upload placeholder"><span className="upload-icon"><UploadCloud size={22} /></span><div><h2>Bring a document into your workspace</h2><p>Document upload will be available in a future project phase.</p></div></section>
    <section><div className="section-heading"><h2>Quick access</h2></div><div className="feature-grid">{features.map(({ icon: Icon, title, description }) => <article className="feature-card" key={title}><span className="feature-icon"><Icon size={18} /></span><h3>{title}</h3><p>{description}</p><ArrowUpRight size={14} style={{ color: "#97a3b7", marginTop: 15 }} /></article>)}</div></section>
    <section><div className="section-heading"><h2>Recent documents</h2><span className="subtle" style={{ fontSize: 11 }}>No documents yet</span></div><div className="document-list"><article className="document-row"><span className="file-icon"><FileText size={17} /></span><div><div className="document-name">Your documents will appear here</div><div className="document-meta">Add a document to get started</div></div><span className="document-status">Empty workspace</span></article></div></section>
  </WorkspaceShell>;
}
