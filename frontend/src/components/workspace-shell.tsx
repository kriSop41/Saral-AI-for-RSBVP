"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, FileText, FolderOpen, Gauge, Settings, Sparkles } from "lucide-react";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: Gauge },
  { href: "/workspace", label: "Workspace", icon: FolderOpen },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function WorkspaceShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return <div className="app-shell">
    <aside className="sidebar">
      <Link href="/" className="brand"><span className="brand-mark"><Sparkles size={18} /></span><span className="brand-name">SARAL AI</span></Link>
      <div className="nav-label">WORKSPACE</div>
      <nav aria-label="Main navigation">{links.map(({ href, label, icon: Icon }) => <Link key={href} href={href} className={`nav-link${pathname === href ? " active" : ""}`} aria-current={pathname === href ? "page" : undefined}><Icon size={17} /><span className="nav-text">{label}</span></Link>)}</nav>
      <div className="sidebar-bottom"><div className="profile"><span className="avatar">S</span><span className="profile-copy">Science exhibition</span></div></div>
    </aside>
    <div className="main-area"><header className="topbar"><span className="breadcrumbs">SARAL AI <span aria-hidden="true">/</span> {pathname.slice(1) || "Dashboard"}</span><div className="topbar-actions"><Bell size={17} aria-label="Notifications" /><span className="avatar" aria-label="Profile">S</span></div></header><main className="content">{children}</main></div>
  </div>;
}

export function PlaceholderPage({ title, description }: { title: string; description: string }) {
  return <WorkspaceShell><div className="eyebrow">Workspace</div><h1 className="page-title">{title}</h1><p className="subtle" style={{ marginBottom: 26 }}>{description}</p><section className="placeholder"><div><span className="feature-icon"><FileText size={19} /></span><h2 style={{ fontSize: 15, margin: "0 0 7px" }}>Coming soon</h2><p className="subtle" style={{ margin: 0 }}>This area is part of the SARAL AI foundation. Document intelligence will be added in a future phase.</p></div></section></WorkspaceShell>;
}
