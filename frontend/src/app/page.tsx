import PendulumWipeHero from "@/components/ui/pendulum-wipe-hero";

export default function Home() {
  return (
    <PendulumWipeHero
      brand="SARAL AI"
      links={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "How it works", href: "/workspace" },
        { label: "Settings", href: "/settings" },
      ]}
      questions={["LONG PDF?", "SCANNED?", "NEED A SUMMARY?"]}
      answers={["READ IT.", "OCR READY.", "ASK SARAL."]}
      tagline="Understand PDFs and scanned documents in English and Hindi."
      ctaLabel="Open the workspace"
      ctaHref="/dashboard"
    />
  );
}
