import { Link } from "@tanstack/react-router";
import { Download } from "lucide-react";
import { downloadMarkdownReport } from "@/lib/report";
import { Button } from "@/components/ui/button";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/85 backdrop-blur">
      <div className="container-manuscript flex h-16 items-center justify-between gap-4">
        <Link to="/" className="min-w-0 font-display text-xl font-bold">
          <span className="text-gold">⚜</span> Noura B.
        </Link>
        <nav className="flex items-center gap-1 text-sm sm:gap-4">
          <Link to="/" hash="topologie" className="hidden text-muted-foreground hover:text-foreground sm:inline">Topologie</Link>
          <Link to="/" hash="reparations" className="hidden text-muted-foreground hover:text-foreground sm:inline">Réparations</Link>
          <Button type="button" onClick={downloadMarkdownReport}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 font-medium text-primary-foreground hover:opacity-90">
            <Download className="h-4 w-4" /> Rapport
          </Button>
        </nav>
      </div>
    </header>
  );
}
