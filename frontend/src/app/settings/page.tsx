"use client";

import { Languages, ShieldCheck } from "lucide-react";
import { WorkspaceShell } from "@/components/workspace-shell";
import { useDocumentState } from "@/components/document-state";

export default function SettingsPage() {
  const { language, setLanguage } = useDocumentState();
  return <WorkspaceShell><div className="eyebrow">Preferences</div><h1 className="page-title">Settings</h1><section className="privacy-card"><span className="feature-icon"><Languages size={18} /></span><h2>Text language</h2><p>Used for reading scans and for AI replies. Most digital PDFs are read automatically.</p><label className="settings-select">Choose a language<select value={language} onChange={(event) => setLanguage(event.target.value)}><option value="en">English</option><option value="hi">Hindi</option></select></label></section><section className="privacy-card"><span className="feature-icon"><ShieldCheck size={18} /></span><h2>Files and privacy</h2><p>Processed documents stay in this browser tab’s memory and clear when you close it. Recent items show names and page counts only.</p><p>When you ask a question or request a summary, extracted document text and your request are sent to OpenAI. The service may have a cost. Never send private documents.</p><p>Use the Theme button in the top bar to switch between light and dark mode.</p></section></WorkspaceShell>;
}
