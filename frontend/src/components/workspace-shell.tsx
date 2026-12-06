"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FolderOpen, Gauge, Moon, Settings, Sparkles } from "lucide-react";
import { useEffect } from "react";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: Gauge },
  { href: "/workspace", label: "How it works", icon: FolderOpen },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function WorkspaceShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  useEffect(() => {
    const saved = localStorage.getItem("saral-theme") === "dark";
    document.documentElement.dataset.theme = saved ? "dark" : "light";
  }, []);
  function toggleTheme() {
    const next = document.documentElement.dataset.theme !== "dark";
    document.documentElement.dataset.theme = next ? "dark" : "light";
    localStorage.setItem("saral-theme", next ? "dark" : "light");
  }
  return <div className="app-shell">
    <aside className="sidebar">
      <Link href="/" className="brand"><span className="brand-mark"><Sparkles size={18} /></span><span className="brand-name">SARAL AI</span></Link>
      <div className="nav-label">WORKSPACE</div>
      <nav aria-label="Main navigation">{links.map(({ href, label, icon: Icon }) => <Link key={href} href={href} className={`nav-link${pathname === href ? " active" : ""}`} aria-current={pathname === href ? "page" : undefined}><Icon size={17} /><span className="nav-text">{label}</span></Link>)}</nav>
      <div className="sidebar-bottom"><div className="profile"><span className="avatar">S</span><span className="profile-copy">Science exhibition</span></div></div>
    </aside>
    <div className="main-area"><header className="topbar"><span className="breadcrumbs">SARAL AI <span aria-hidden="true">/</span> {pathname.slice(1) || "Dashboard"}</span><div className="topbar-actions"><button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle dark mode" title="Toggle dark mode"><Moon size={17} /><span>Theme</span></button><span className="avatar" aria-label="Profile">S</span></div></header><main className="content">{children}</main></div>
  </div>;
}
