import { describe, expect, it } from "vitest";
import { incidents, getConfigurationChangeCount } from "@/data/incidents";
import { buildMarkdownReport } from "@/lib/report";

describe("Portfolio de dépannage", () => {
  it("commence par le câblage physique avant les configurations", () => {
    expect(incidents[0]?.slug).toBe("cablage");
    expect(incidents[0]?.category).toBe("Câblage");
    expect(incidents[0]?.changeCount).toBe(0);
    expect(incidents[1]?.category).toBe("Commutation");
  });

  it("numérote les réparations dans leur ordre de dépannage", () => {
    expect(incidents.map((incident) => incident.number)).toEqual([
      "01", "02", "03", "04", "05", "06", "07", "08", "09", "10",
    ]);
  });

  it("compte les réglages documentés sans compter les câbles", () => {
    expect(getConfigurationChangeCount()).toBe(56);
  });

  it("exporte les dix réparations dans le même ordre", () => {
    const report = buildMarkdownReport();
    const sections = report.match(/^## \d{2}\. .+$/gm) ?? [];
    expect(sections).toHaveLength(10);
    expect(sections.map((section) => section.slice(3, 5))).toEqual(incidents.map((incident) => incident.number));
  });
});