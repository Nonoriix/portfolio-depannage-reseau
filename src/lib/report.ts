import { getConfigurationChangeCount, incidents, type Incident } from "@/data/incidents";

export function buildMarkdownReport(entries: Incident[] = incidents) {
  const sections = entries.map(
    (incident) => `## ${incident.number}. ${incident.title}

**Équipement :** ${incident.device} — ${incident.deviceRole}  
**Catégorie :** ${incident.category}  
**Correction :** ${incident.changeCount} ${incident.changeLabel}

### Symptôme
${incident.symptom}

### Diagnostic
${incident.diagnosis}

### Réparation
${incident.correction}

### Résultat
${incident.result}

### Commandes de contrôle
\`\`\`text
${incident.command}
\`\`\`

### Avant
\`\`\`text
${incident.before.join("\n")}
\`\`\`

### Après
\`\`\`text
${incident.after.join("\n")}
\`\`\`

### Validation
${incident.validation.map((step) => `- ${step}`).join("\n")}
${incident.caveat ? `\n> **Point de revue :** ${incident.caveat}\n` : ""}`,
  );

  return `# Rapport de dépannage réseau — Noura B.

**Formation :** Administratrice Système et Réseaux  
**Maquette :** Cisco Packet Tracer  
**Périmètre :** 2 routeurs, 2 switches, 5 VLAN et une sortie FAI

## Synthèse

Ce rapport documente ${entries.length} corrections et ${getConfigurationChangeCount()} réglages de configuration ajustés. Les extraits avant/après sont condensés pour faciliter la lecture ; les running-config fournis constituent la référence.

${sections.join("\n\n---\n\n")}

## Méthode

1. Commencer par la couche physique (modèle OSI) : vérifier et corriger le câblage.
2. Relever les configurations et identifier les écarts avant/après.
3. Corriger la cause sans multiplier les changements inutiles.
4. Valider couche par couche : liaison, VLAN, passerelle, services puis sortie WAN.
`;
}

export function downloadMarkdownReport() {
  const blob = new Blob([buildMarkdownReport()], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "rapport-depannage-noura-b.md";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
