import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { incidents } from "@/data/incidents";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

type NodeId = "FAI" | "RT1" | "SW1" | "SW2";
const nodes: { id: NodeId; label: string; sub: string; x: number; y: number }[] = [
  { id: "FAI", label: "FAI", sub: "Routeur opérateur", x: 380, y: 50 },
  { id: "RT1", label: "RT1", sub: "ISR4331 · NAT · DHCP", x: 380, y: 160 },
  { id: "SW1", label: "SW1", sub: "Cœur · 5 VLAN", x: 380, y: 270 },
  { id: "SW2", label: "SW2", sub: "Accès FAI · 8.8.8.8", x: 620, y: 50 },
];
const vlans = [
  { id: 11, name: "Infra", net: "192.168.11.0/24" },
  { id: 12, name: "Serveurs", net: "192.168.12.0/24" },
  { id: 13, name: "DMZ", net: "192.168.13.0/24" },
  { id: 14, name: "Client", net: "192.168.14.0/24" },
  { id: 15, name: "IT-Service", net: "192.168.15.0/28" },
];
const links: [NodeId, NodeId, string][] = [
  ["FAI", "RT1", "WAN 94.100.0.0/30"],
  ["RT1", "SW1", "Trunk 802.1Q"],
  ["FAI", "SW2", "8.8.8.0/8"],
];

export function Topology() {
  const [repaired, setRepaired] = useState(false);
  const [selected, setSelected] = useState<NodeId>("RT1");
  const faultsOf = (id: NodeId) => incidents.filter((i) => i.device === id);
  const selectedFaults = faultsOf(selected);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="manuscript-frame min-w-0 rounded-xl border border-border bg-card p-4 shadow-manuscript">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3 px-2">
          <p className="text-sm text-muted-foreground">
            {repaired ? "État réparé — corrections documentées dans les exports." : "État initial — les nœuds marqués présentent une panne."}
          </p>
          <div role="group" aria-label="État du réseau" className="inline-flex rounded-full border border-border bg-secondary p-1 text-sm">
            {[false, true].map((v) => (
              <Button variant="ghost"
                key={String(v)}
                type="button"
                aria-pressed={repaired === v}
                onClick={() => setRepaired(v)}
                className={cn(
                  "rounded-full px-4 py-1.5 font-medium transition-colors",
                  repaired === v ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {v ? "Après" : "Avant"}
              </Button>
            ))}
          </div>
        </div>
        <div className="topology-scroll overflow-x-auto">
          <svg viewBox="0 0 760 470" className="min-w-[640px] w-full" role="img" aria-label="Topologie du réseau">
            {links.map(([a, b, label]) => {
              const A = nodes.find((n) => n.id === a);
              const B = nodes.find((n) => n.id === b);
              if (!A || !B) return null;
              const broken = !repaired && (faultsOf(a).length > 0 || faultsOf(b).length > 0);
              return (
                <g key={label}>
                  <line x1={A.x} y1={A.y} x2={B.x} y2={B.y}
                    className={broken ? "stroke-destructive" : "stroke-success"}
                    strokeWidth={2.5} strokeDasharray={broken ? "7 6" : undefined} />
                  <text x={(A.x + B.x) / 2 + 10} y={(A.y + B.y) / 2 - 8} className="fill-muted-foreground text-[11px]">{label}</text>
                </g>
              );
            })}
            {vlans.map((v, i) => {
              const x = 110 + i * 135;
              return (
                <g key={v.id}>
                  <line x1={380} y1={270} x2={x} y2={390}
                    className={!repaired ? "stroke-destructive/60" : "stroke-border"} strokeWidth={1.5}
                    strokeDasharray={!repaired ? "4 5" : undefined} />
                  <rect x={x - 58} y={382} width={116} height={58} rx={8} className="fill-secondary stroke-border" />
                  <text x={x} y={404} textAnchor="middle" className="fill-foreground text-[13px] font-semibold">VLAN {v.id} · {v.name}</text>
                  <text x={x} y={424} textAnchor="middle" className="fill-muted-foreground font-mono text-[10px]">{v.net}</text>
                </g>
              );
            })}
            {nodes.map((n) => {
              const count = faultsOf(n.id).length;
              const isSel = selected === n.id;
              return (
                <g key={n.id} className="topology-node cursor-pointer" role="button" tabIndex={0}
                  aria-label={`${n.label} : ${count} correction(s)`}
                  onClick={() => setSelected(n.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelected(n.id);
                    }
                  }}>
                  <rect x={n.x - 70} y={n.y - 28} width={140} height={56} rx={10}
                    className={cn("fill-card", isSel ? "stroke-gold" : "stroke-border")} strokeWidth={isSel ? 3 : 1.5} />
                  <text x={n.x} y={n.y - 4} textAnchor="middle" className="fill-foreground font-display text-[20px] font-bold">{n.label}</text>
                  <text x={n.x} y={n.y + 15} textAnchor="middle" className="fill-muted-foreground text-[10px]">{n.sub}</text>
                  {count > 0 && (
                    <g>
                      <circle cx={n.x + 66} cy={n.y - 26} r={12} className={repaired ? "fill-success" : "fill-destructive"} />
                      <text x={n.x + 66} y={n.y - 22} textAnchor="middle" className="fill-primary-foreground text-[11px] font-bold">
                        {repaired ? "✓" : count}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      </div>
      <aside className="rounded-xl border border-border bg-card p-5 shadow-manuscript" aria-live="polite">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">Équipement sélectionné</p>
        <h3 className="mt-1 font-display text-3xl font-bold">{selected}</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          {selectedFaults.length} correction{selectedFaults.length > 1 ? "s" : ""} — {repaired ? "résolue" : "à traiter"}{selectedFaults.length > 1 ? "s" : ""}
        </p>
        <ul className="mt-4 space-y-2">
          {selectedFaults.map((i) => (
            <li key={i.slug}>
              <Link to="/reparations/$slug" params={{ slug: i.slug }}
                className="flex items-start gap-3 rounded-lg border border-border p-3 text-sm hover:border-gold hover:bg-secondary">
                <span className={cn("mt-1 h-2 w-2 shrink-0 rounded-full", repaired ? "bg-success" : "bg-destructive")} />
                <span className="min-w-0"><span className="font-mono text-xs text-muted-foreground">{i.number}</span> {i.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
