import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

export default function Home() {
  return <main className="landing"><nav className="landing-nav"><Link href="/" className="brand"><span className="brand-mark"><Sparkles size={18} /></span><span>SARAL AI</span></Link><Link className="text-link" href="/dashboard">Open dashboard <ArrowRight size={14} style={{ verticalAlign: "middle" }} /></Link></nav><section className="landing-hero"><div className="eyebrow">AI for Better Life · RSBVP 2026–27</div><h1>Make every document<br /><span style={{ color: "#4169df" }}>easier to understand.</span></h1><p className="subtle">SARAL AI is a multilingual document intelligence platform designed to make information clearer and more accessible.</p><Link href="/dashboard" className="button-primary">Explore the workspace <ArrowRight size={15} /></Link><div className="landing-footer">A science exhibition project built for a more accessible future.</div></section></main>;
}
