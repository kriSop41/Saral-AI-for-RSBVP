"use client";

import { FormEvent, useState } from "react";
import { Bot, Send, Sparkles } from "lucide-react";
import { useDocumentState } from "@/components/document-state";

type Page = { page_number: number; text: string };
type Evidence = { page_number: number; passage: string };
type Message = { role: "user" | "assistant"; content: string; evidence?: Evidence[]; insufficient?: boolean };
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export function DocumentChat({ id, hidden, pages, language }: { id?: string; hidden?: boolean; pages: Page[] | null; language: string }) {
  const { cloudConsent } = useDocumentState();
  const [messages, setMessages] = useState<Message[]>([]);
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [summary, setSummary] = useState("");
  const [summaryBusy, setSummaryBusy] = useState(false);
  async function send(event: FormEvent) {
    event.preventDefault();
    const text = question.trim();
    if (!text || !pages?.length || busy) return;
    const next = [...messages, { role: "user" as const, content: text }];
    setMessages(next);
    setQuestion("");
    setBusy(true);
    setError("");
    try {
      let remaining = 20_000;
      const contextPages = pages.map((page) => {
        const text = page.text.slice(0, remaining);
        remaining -= text.length;
        return { ...page, text };
      }).filter((page) => page.text.length > 0);
      const response = await fetch(`${API_URL}/api/v1/documents/${cloudConsent ? "chat" : "ask-local"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cloudConsent
          ? { pages: contextPages, question: text, language, history: messages.slice(-8).map(({ role, content }) => ({ role, content })), consent: true }
          : { pages, question: text }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.detail || "The AI couldn't answer. Please try again.");
      setMessages((current) => [...current, { role: "assistant", content: payload.answer, evidence: payload.evidence, insufficient: payload.insufficient_evidence }]);
    } catch (error) {
      setMessages((current) => current.filter((message, index) => !(index === current.length - 1 && message.role === "user" && message.content === text)));
      setQuestion(text);
      setError(error instanceof Error ? error.message : "We couldn't connect. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function summarize() {
    if (!pages || !cloudConsent) return;
    setSummaryBusy(true);
    setError("");
    try {
      const response = await fetch(`${API_URL}/api/v1/documents/summarize`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: pages.map((page) => page.text).join("\n\n").slice(0, 20_000), language, consent: true }) });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.detail || "We couldn't make a summary.");
      setSummary(payload.summary);
    } catch (error) { setError(error instanceof Error ? error.message : "We couldn't connect. Please try again."); }
    finally { setSummaryBusy(false); }
  }

  return <aside id={id} hidden={hidden} className="document-chat" aria-label="Ask your document"><header className="chat-heading"><span className="chat-icon"><Bot size={18} /></span><div><h2>Ask your document</h2><p>{cloudConsent ? "OpenAI chat · page evidence verified" : "Local evidence search · enable OpenAI chat in Settings"}</p></div></header>
    {pages && <><button className="summary-action" onClick={summarize} disabled={summaryBusy || !cloudConsent}>{summaryBusy ? "Summarizing…" : "Make an AI summary"}</button>{!cloudConsent && <p className="chat-privacy">Enable external AI consent in Settings before requesting an AI summary.</p>}</>}{summary && <div className="summary-result"><p>AI draft summary · it has no per-point citations. Verify each point against the extracted pages.</p><pre>{summary}</pre></div>}
    <div className="chat-messages" aria-live="polite">{!pages && <div className="chat-empty"><Sparkles size={20} /><p>Upload a document to ask questions and receive cited answers.</p></div>}{pages && messages.length === 0 && <div className="chat-empty"><Sparkles size={20} /><p>Ask for a requirement, date, amount, or explanation. OpenAI chat can summarize or explain the document when consent is enabled.</p></div>}{messages.map((message, index) => <div className={`chat-message ${message.role}`} key={`${index}-${message.role}`}><span>{message.role === "user" ? "You" : cloudConsent ? "SARAL AI · OPENAI · VERIFIED EVIDENCE" : "SARAL AI · LOCAL EVIDENCE"}</span><p>{message.content}</p>{message.insufficient && <p><strong>Evidence insufficient.</strong> Check the document directly.</p>}{message.evidence?.map((item, i) => <blockquote className="chat-evidence" key={`${item.page_number}-${i}`}><small>Page {item.page_number}</small><p>{item.passage}</p></blockquote>)}</div>)}{busy && <div className="chat-message assistant"><span>SARAL AI</span><p>{cloudConsent ? "Asking OpenAI with the document context…" : "Searching extracted passages…"}</p></div>}</div>
    {error && <p className="chat-error" role="alert">{error}</p>}
    <form className="chat-form" onSubmit={send}><label className="sr-only" htmlFor="document-question">Ask a question about this document</label><textarea id="document-question" value={question} onChange={(event) => setQuestion(event.target.value)} placeholder={pages ? "Ask about this document…" : "Upload a document first"} maxLength={1000} disabled={!pages || busy} rows={2} /><button type="submit" className="button-primary" disabled={!pages || busy || !question.trim()} aria-label="Send question">{busy ? "Thinking…" : <><Send size={15} /> Ask</>}</button></form>
    <p className="chat-privacy">{cloudConsent ? "Your question and extracted document text are sent to OpenAI with your consent. Page citations are checked against the source text." : "Questions are matched on this server using the extracted document text. Enable consent in Settings to use OpenAI chat."} Check cited passages against the original.</p>
  </aside>;
}
