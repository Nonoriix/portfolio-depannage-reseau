import { describe, expect, it } from "vitest";
import { getStaticPages } from "../lib/static-pages";
import { incidents } from "../data/incidents";
import { createRouter } from "@tanstack/react-router";
import { QueryClient } from "@tanstack/react-query";
import { routeTree } from "../routeTree.gen";

describe("Publication GitHub Pages", () => {
  it("génère l’accueil à l’adresse du dépôt", () => {
    expect(getStaticPages("/portfolio-depannage-reseau/")[0]?.path).toBe("/portfolio-depannage-reseau/");
  });

  it("exporte chaque fiche pour permettre son ouverture directe", () => {
    const paths = getStaticPages("/portfolio-depannage-reseau/").map((page) => page.path);
    expect(paths).toHaveLength(11);
    for (const incident of incidents) {
      expect(paths).toContain(`/portfolio-depannage-reseau/reparations/${incident.slug}`);
    }
  });

  it("conserve le sous-dossier dans les liens de navigation", () => {
    const router = createRouter({ routeTree, basepath: "/portfolio-depannage-reseau/", context: { queryClient: new QueryClient() } });
    expect(router.buildLocation({ to: "/", hash: "topologie" }).href).toBe("/portfolio-depannage-reseau/#topologie");
    expect(router.buildLocation({ to: "/reparations/$slug", params: { slug: "cablage" } }).href).toBe("/portfolio-depannage-reseau/reparations/cablage");
  });
});