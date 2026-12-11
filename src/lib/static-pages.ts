import { incidents } from "../data/incidents";

export function getStaticPages(basepath: string) {
  const base = `/${basepath.split("/").filter(Boolean).join("/")}`;
  const prefix = base === "/" ? "" : base;
  return [
    { path: `${prefix}/` },
    ...incidents.map((incident) => ({ path: `${prefix}/reparations/${incident.slug}` })),
  ];
}