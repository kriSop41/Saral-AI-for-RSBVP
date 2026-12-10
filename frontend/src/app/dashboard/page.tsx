import { WorkspaceShell } from "@/components/workspace-shell";
import { DocumentUploader } from "@/components/document-uploader";
import { DocumentCompare } from "@/components/document-compare";

export default function Dashboard() {
  return <WorkspaceShell><section className="welcome"><div><div className="eyebrow">Your workspace</div><h1 className="page-title">Welcome to SARAL AI</h1><p className="subtle" style={{ margin: 0 }}>A simpler way to work with important information.</p></div></section>
    <DocumentUploader /><DocumentCompare />
  </WorkspaceShell>;
}
