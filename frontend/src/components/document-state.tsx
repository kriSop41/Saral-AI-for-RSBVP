"use client";

import { createContext, useContext, useState } from "react";

export type Page = { page_number: number; text: string; extraction_method: "pdf_text" | "ocr"; detected_language: string | null };
export type Action = { category: "deadline" | "amount" | "eligibility" | "requirement" | "instruction"; page_number: number; text: string };
export type Result = { filename: string; document_type: string; number_of_pages: number; pages: Page[]; actions: Action[]; processing_status: "completed" | "completed_with_warnings"; warnings: string[] };
export type Recent = { filename: string; number_of_pages: number; document_type: string; processing_status: "completed" | "completed_with_warnings" };
type State = { result: Result | null; setResult: (value: Result | null) => void; file: File | null; setFile: (value: File | null) => void; previewUrl: string; setPreviewUrl: (value: string) => void; recent: Recent[]; addRecent: (value: Recent) => void; language: string; setLanguage: (value: string) => void; cloudConsent: boolean; setCloudConsent: (value: boolean) => void };
const Context = createContext<State | null>(null);
export function DocumentStateProvider({ children }: { children: React.ReactNode }) {
  const [result, setResult] = useState<Result | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [recent, setRecent] = useState<Recent[]>([]);
  const [language, setLanguage] = useState("en");
  const [cloudConsent, setCloudConsent] = useState(false);
  const addRecent = (item: Recent) => setRecent((items) => [item, ...items.filter((old) => old.filename !== item.filename)].slice(0, 5));
  return <Context.Provider value={{ result, setResult, file, setFile, previewUrl, setPreviewUrl, recent, addRecent, language, setLanguage, cloudConsent, setCloudConsent }}>{children}</Context.Provider>;
}
export function useDocumentState() {
  const state = useContext(Context);
  if (!state) throw new Error("DocumentStateProvider is missing.");
  return state;
}
