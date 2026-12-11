import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Download } from "lucide-react";
import { getConfigurationChangeCount, incidentCategories, incidents } from "@/data/incidents";
import { downloadMarkdownReport } from "@/lib/report";
import { SiteHeader } from "@/components/portfolio/SiteHeader";
import { Topology } from "@/components/portfolio/Topology";
import { CiscoSchemas } from "@/components/portfolio/CiscoSchemas";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { categorie?: string | undefined } => ({
    categorie: typeof search["categorie"] === "string" ? (search["categorie"] as string) : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Noura B. — Carnet de dépannage réseau Cisco" },
      { name: "description", content: "Dix réparations Cisco Packet Tracer documentées : VLAN, trunk, DHCP, NAT, routage et câblage." },
      { property: "og:title", content: "Noura B. — Carnet de dépannage réseau Cisco" },
      { property: "og:description", content: "Dix réparations Cisco Packet Tracer documentées : VLAN, trunk, DHCP, NAT, routage et câblage." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const steps = ["Câblage · couche 1", "VLAN · couche 2", "Routage · couche 3", "Services & NAT"];

function Index() {
  const { categorie } = Route.useSearch();
  const active = incidentCategories.find((category) => category === categorie) ?? "Toutes";
  const list = active === "Toutes" ? incidents : incidents.filter((i) => i.category === active);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <section className="paper-grain relative overflow-hidden">
        <div className="hero-grid absolute inset-0" />
        <div className="container-manuscript relative py-20 md:py-28">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">Carnet de quêtes · Cisco Packet Tracer</p>
          <h1 className="mt-4 max-w-3xl font-display text-5xl font-bold leading-[1.05] md:text-7xl">
            Dix pannes traquées, un réseau rétabli.
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-muted-foreground">
            Noura B. — Formation Administratrice Système et Réseaux. Diagnostic méthodique d’une maquette à deux routeurs,
            deux switches et cinq VLAN, de la couche physique jusqu’à la sortie Internet.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#reparations" className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-medium text-primary-foreground hover:opacity-90">
              Voir les réparations <ArrowRight className="h-4 w-4" />
            </a>
            <Button variant="outline" type="button" onClick={downloadMarkdownReport}
              className="inline-flex items-center gap-2 rounded-full border border-gold bg-card px-6 py-3 font-medium hover:bg-accent">
              <Download className="h-4 w-4" /> Télécharger le rapport
            </Button>
          </div>
          <dl className="mt-14 grid max-w-3xl grid-cols-2 gap-4 sm:grid-cols-4">
            {[[String(incidents.length), "corrections"], [String(getConfigurationChangeCount()), "réglages ajustés"], ["5", "VLAN"], ["4", "équipements"]].map(([n, l]) => (
              <div key={l} className="rounded-xl border border-border bg-card/80 p-4">
                <dt className="text-xs uppercase tracking-wider text-muted-foreground">{l}</dt>
                <dd className="font-display text-4xl font-bold text-primary">{n}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="topologie" className="container-manuscript scroll-mt-20 py-20">
        <SectionTitle kicker="La carte du royaume" title="Topologie avant / après" text="Bascule entre l’état initial et l’état réparé, puis sélectionne un équipement pour voir ses corrections." />
        <Topology />
        <div className="mt-14">
          <h3 className="mb-4 font-display text-3xl font-bold">Schémas Cisco Packet Tracer</h3>
          <CiscoSchemas />
        </div>
      </section>

      <section className="border-y border-border bg-secondary/50 py-14">
        <p className="container-manuscript mb-6 text-sm text-muted-foreground">Méthode de dépannage suivant le modèle OSI, de bas en haut : le physique d’abord, puis le reste.</p>
        <div className="container-manuscript grid gap-4 sm:grid-cols-4">
          {steps.map((s, i) => (
            <div key={s} className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold font-display text-lg font-bold text-gold">{["I", "II", "III", "IV"][i]}</span>
              <span className="font-display text-xl font-semibold">{s}</span>
            </div>
          ))}
        </div>
      </section>

      <section id="reparations" className="container-manuscript scroll-mt-20 py-20">
        <SectionTitle kicker="Le grimoire" title="Les réparations" text="Chaque fiche présente le symptôme, le diagnostic, la configuration avant/après et la validation." />
        <div role="group" aria-label="Filtrer par catégorie" className="mb-8 flex flex-wrap gap-2">
          {incidentCategories.map((c) => (
            <Link key={c} to="/" search={{ categorie: c === "Toutes" ? undefined : c }} hash="reparations" resetScroll={false}
              aria-current={active === c ? "true" : undefined}
              className={cn("rounded-full border px-4 py-1.5 text-sm font-medium",
                active === c ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-gold")}>
              {c}
            </Link>
          ))}
        </div>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {list.map((i) => (
            <Link key={i.slug} to="/reparations/$slug" params={{ slug: i.slug }}
              className="repair-card flex flex-col rounded-xl border border-border bg-card p-6 shadow-manuscript">
              <div className="flex items-center justify-between text-xs">
                <span className="font-display text-3xl font-bold text-gold">{i.number}</span>
                <span className="rounded-full bg-secondary px-3 py-1 font-medium">{i.device}</span>
              </div>
              <h3 className="mt-3 font-display text-2xl font-bold leading-tight">{i.title}</h3>
              <p className="mt-2 flex-1 text-sm text-muted-foreground">{i.summary}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {i.tags.map((t) => <span key={t} className="rounded border border-border px-2 py-0.5 text-xs">{t}</span>)}
              </div>
            </Link>
          ))}
        </div>
      </section>

      <footer className="border-t border-border py-10 text-center text-sm text-muted-foreground">
        <div className="ornament-line mx-auto mb-6 h-px w-48" />
        Noura B. · Administratrice Système et Réseaux · Maquette Cisco Packet Tracer
      </footer>
    </div>
  );
}

function SectionTitle({ kicker, title, text }: { kicker: string; title: string; text: string }) {
  return (
    <div className="mb-10 max-w-2xl">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">{kicker}</p>
      <h2 className="mt-2 font-display text-4xl font-bold md:text-5xl">{title}</h2>
      <p className="mt-3 text-muted-foreground">{text}</p>
    </div>
  );
}
