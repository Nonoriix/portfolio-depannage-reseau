import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import beforeSchema from "@/assets/topologie-pannes.png";
import afterSchema from "@/assets/topologie-corrigee.png";

const schemas = {
  avant: { label: "Avec pannes", src: beforeSchema },
  apres: { label: "Pannes résolues", src: afterSchema },
} as const;

export function CiscoSchemas() {
  const [view, setView] = useState<keyof typeof schemas>("avant");
  return (
    <div className="manuscript-frame rounded-xl border border-border bg-card p-4 shadow-manuscript">
      <div role="group" aria-label="Schéma Packet Tracer" className="mb-4 inline-flex rounded-full border border-border bg-secondary p-1 text-sm">
        {(Object.keys(schemas) as (keyof typeof schemas)[]).map((k) => (
          <Button variant="ghost" key={k} type="button" aria-pressed={view === k} onClick={() => setView(k)}
            className={cn("rounded-full px-4 py-1.5 font-medium", view === k ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}>
            {schemas[k].label}
          </Button>
        ))}
      </div>
      <a href={schemas[view].src} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-lg border border-border bg-background">
        <img src={schemas[view].src} alt={`Schéma Cisco Packet Tracer — ${schemas[view].label}`} className="h-auto w-full" />
      </a>
      <p className="mt-3 text-xs text-muted-foreground">Captures originales de la maquette Cisco Packet Tracer. Cliquer pour agrandir.</p>
    </div>
  );
}
