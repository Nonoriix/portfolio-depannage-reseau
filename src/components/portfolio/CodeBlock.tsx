import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CodeBlock({ title, lines, tone }: { title: string; lines: string; tone?: "before" | "after" }) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-code text-code-foreground">
      <div className="flex items-center justify-between border-b border-border/30 px-4 py-2 text-xs">
        <span className="flex items-center gap-2 font-semibold uppercase tracking-wider">
          {tone && <span className={tone === "before" ? "h-2 w-2 rounded-full bg-destructive" : "h-2 w-2 rounded-full bg-success"} />}
          {title}
        </span>
        <Button variant="ghost" size="sm" type="button" onClick={async () => {
          try {
            await navigator.clipboard.writeText(lines);
            setCopyError(false);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          } catch {
            setCopyError(true);
          }
        }}
          className="inline-flex items-center gap-1 opacity-80 hover:opacity-100" aria-label={`Copier ${title}`}>
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}{copied ? "Copié" : "Copier"}
        </Button>
      </div>
      {copyError && <p role="status" className="px-4 pt-3 text-xs">Copie indisponible : sélectionnez les commandes ci-dessous.</p>}
      <pre className="code-scroll overflow-x-auto p-4 font-mono text-[13px] leading-relaxed"><code>{lines}</code></pre>
    </div>
  );
}
