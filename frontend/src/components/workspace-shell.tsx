"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, GitCompareArrows, LayoutDashboard, Library, ListChecks, MessageSquareText, Moon, Settings, Languages, Sparkles } from "lucide-react";
import { useEffect } from "react";

const links = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/reader", label: "Smart Document Reader", icon: BookOpen },
  { href: "/translator", label: "Document Translator", icon: Languages },
  { href: "/ask", label: "Ask Your Document", icon: MessageSquareText },
  { href: "/extract", label: "Information Extractor", icon: ListChecks },
  { href: "/compare", label: "Document Change Detective", icon: GitCompareArrows },
  { href: "/workspace", label: "Document Library", icon: Library },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function WorkspaceShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const currentLabel = links.find(({ href }) => href === pathname)?.label ?? "Overview";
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
      <nav aria-label="Main navigation">{links.map(({ href, label, icon: Icon }) => <Link key={href} href={href} className={`nav-link${pathname === href ? " active" : ""}`} aria-current={pathname === href ? "page" : undefined} title={label}><Icon size={17} /><span className="nav-text">{label}</span></Link>)}</nav>
      <div className="sidebar-bottom"><div className="local-status"><span aria-hidden="true" />Local-first workspace</div></div>
    </aside>
    <div className="main-area"><header className="topbar"><span className="breadcrumbs">SARAL AI <span aria-hidden="true">/</span> {currentLabel}</span><div className="topbar-actions"><Link className="header-settings" href="/settings"><Settings size={16} /><span>Settings</span></Link><button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle dark mode" title="Toggle dark mode"><Moon size={17} /><span>Theme</span></button></div></header><main className="content">{children}</main></div>
  </div>;
}
