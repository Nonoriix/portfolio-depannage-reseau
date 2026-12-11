import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, AlertTriangle } from "lucide-react";
import { getIncident, incidents } from "@/data/incidents";
import { SiteHeader } from "@/components/portfolio/SiteHeader";
import { CodeBlock } from "@/components/portfolio/CodeBlock";

export const Route = createFileRoute("/reparations/$slug")({
  loader: ({ params }) => {
    const incident = getIncident(params.slug);
    if (!incident) throw notFound();
    return { incident };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.incident.number}. ${loaderData.incident.title} — Noura B.` },
          { name: "description", content: loaderData.incident.summary },
          { property: "og:title", content: `${loaderData.incident.number}. ${loaderData.incident.title} — Noura B.` },
          { property: "og:description", content: loaderData.incident.summary },
          { property: "og:type", content: "article" },
          { name: "twitter:card", content: "summary_large_image" },
        ]
      : [{ title: "Réparation introuvable — Noura B." }, { name: "robots", content: "noindex" }],
  }),
  notFoundComponent: () => (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background">
      <h1 className="font-display text-4xl font-bold">Réparation introuvable</h1>
      <Link to="/" className="text-primary underline">Retour au carnet</Link>
    </div>
  ),
  errorComponent: () => (
    <div className="flex min-h-screen items-center justify-center bg-background">Impossible d’afficher cette fiche.</div>
  ),
  component: IncidentPage,
});

function IncidentPage() {
  const { incident: i } = Route.useLoaderData();
  const idx = incidents.findIndex((x) => x.slug === i.slug);
  const prev = incidents[idx - 1];
  const next = incidents[idx + 1];
  const sections: [string, string][] = [["Symptôme", i.symptom], ["Diagnostic", i.diagnosis], ["Réparation", i.correction], ["Résultat", i.result]];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <article className="container-manuscript py-12 md:py-16">
        <Link to="/" hash="reparations" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Toutes les réparations
        </Link>
        <header className="mt-6 max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">Quête {i.number} · {i.category}</p>
          <h1 className="mt-3 font-display text-4xl font-bold leading-tight md:text-6xl">{i.title}</h1>
          <p className="mt-4 text-lg text-muted-foreground">{i.summary}</p>
          <div className="mt-6 flex flex-wrap gap-3 text-sm">
            <span className="rounded-full bg-primary px-4 py-1.5 text-primary-foreground">{i.device} · {i.deviceRole}</span>
            <span className="rounded-full border border-gold px-4 py-1.5">{i.changeCount > 0 ? `${i.changeCount} ${i.changeLabel}` : "Couche 1 · physique"}</span>
          </div>
        </header>

        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {sections.map(([t, body]) => (
            <section key={t} className="manuscript-frame rounded-xl border border-border bg-card p-6 shadow-manuscript">
              <h2 className="font-display text-2xl font-bold">{t}</h2>
              <p className="mt-2 text-muted-foreground">{body}</p>
            </section>
          ))}
        </div>

        <h2 className="mt-14 font-display text-3xl font-bold">Configuration avant / après</h2>
        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <CodeBlock title="Avant" tone="before" lines={i.before.join("\n")} />
          <CodeBlock title="Après" tone="after" lines={i.after.join("\n")} />
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-3xl font-bold">Commandes de contrôle</h2>
            <div className="mt-4"><CodeBlock title="Terminal" lines={i.command} /></div>
          </div>
          <div>
            <h2 className="font-display text-3xl font-bold">Validation</h2>
            <ol className="mt-4 space-y-3">
              {i.validation.map((v, n) => (
                <li key={v} className="flex gap-3 rounded-lg border border-border bg-card p-3 text-sm">
                  <span className="font-display text-lg font-bold text-gold">{n + 1}</span>{v}
                </li>
              ))}
            </ol>
          </div>
        </div>

        {i.caveat && (
          <div className="mt-10 flex gap-3 rounded-xl border border-gold bg-accent p-5 text-sm">
            <AlertTriangle className="h-5 w-5 shrink-0 text-gold" /><p>{i.caveat}</p>
          </div>
        )}

        <nav className="mt-16 grid gap-4 border-t border-border pt-8 sm:grid-cols-2">
          {prev ? (
            <Link to="/reparations/$slug" params={{ slug: prev.slug }} className="rounded-xl border border-border p-4 hover:border-gold">
              <span className="flex items-center gap-1 text-xs text-muted-foreground"><ArrowLeft className="h-3 w-3" /> Précédente</span>
              <span className="font-display text-xl font-bold">{prev.title}</span>
            </Link>
          ) : <span />}
          {next && (
            <Link to="/reparations/$slug" params={{ slug: next.slug }} className="rounded-xl border border-border p-4 text-right hover:border-gold">
              <span className="flex items-center justify-end gap-1 text-xs text-muted-foreground">Suivante <ArrowRight className="h-3 w-3" /></span>
              <span className="font-display text-xl font-bold">{next.title}</span>
            </Link>
          )}
        </nav>
      </article>
    </div>
  );
}
