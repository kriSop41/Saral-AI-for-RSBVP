"use client";

import { Languages, ShieldCheck } from "lucide-react";
import { WorkspaceShell } from "@/components/workspace-shell";
import { useDocumentState } from "@/components/document-state";

export default function SettingsPage() {
  const { language, setLanguage, cloudConsent, setCloudConsent } = useDocumentState();
  return <WorkspaceShell><div className="eyebrow">Preferences</div><h1 className="page-title">Settings</h1><section className="privacy-card"><span className="feature-icon"><Languages size={18} /></span><h2>Text language</h2><p>Used for reading scans and for AI replies. Most digital PDFs are read automatically.</p><label className="settings-select">Choose a language<select value={language} onChange={(event) => setLanguage(event.target.value)}><option value="en">English</option><option value="hi">Hindi</option></select></label></section><section className="privacy-card"><span className="feature-icon"><ShieldCheck size={18} /></span><h2>Privacy and external AI</h2><p>Uploads are processed temporarily; extracted text is held in this browser tab. With consent off, questions use local passage search. With consent on, chat, summaries, and translation send extracted text to OpenAI when you request them.</p><label className="consent-choice"><input type="checkbox" checked={cloudConsent} onChange={(event) => setCloudConsent(event.target.checked)} />I consent to send my question and extracted document text to OpenAI for document chat, summaries, and translation. These actions may incur API charges.</label><p>Consent starts off and applies only while this tab is open. Use sample or public documents for the exhibition.</p><p>Use the Theme button in the top bar to switch between light and dark mode.</p></section></WorkspaceShell>;
}
