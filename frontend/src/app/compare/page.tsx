import { GitCompareArrows, ShieldCheck } from "lucide-react";
import { WorkspaceShell } from "@/components/workspace-shell";
import { DocumentCompare } from "@/components/document-compare";

export default function ComparePage() {
  return <WorkspaceShell><div className="compare-page"><header className="page-intro"><div className="eyebrow">Version review</div><h1 className="page-title"><GitCompareArrows size={26} /> Document Change Detective</h1><p className="subtle">Compare two real document versions. Text is extracted locally, then differences are highlighted with page references.</p><div className="local-note"><ShieldCheck size={16} /> Files are processed temporarily and are not saved.</div></header><DocumentCompare /></div></WorkspaceShell>;
}
