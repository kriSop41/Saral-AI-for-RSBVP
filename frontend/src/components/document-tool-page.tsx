import { DocumentUploader, type DocumentToolMode } from "@/components/document-uploader";
import { WorkspaceShell } from "@/components/workspace-shell";

type DocumentToolPageProps = {
  mode: DocumentToolMode;
  eyebrow: string;
  title: string;
  description: string;
};

export function DocumentToolPage({ mode, eyebrow, title, description }: DocumentToolPageProps) {
  return <WorkspaceShell><div className="tool-page">
    <header className="page-intro">
      <div className="eyebrow">{eyebrow}</div>
      <h1 className="page-title">{title}</h1>
      <p className="subtle">{description}</p>
    </header>
    <DocumentUploader mode={mode} />
  </div></WorkspaceShell>;
}
