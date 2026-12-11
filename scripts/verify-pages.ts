import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { incidents } from "../src/data/incidents";
import { getStaticPages } from "../src/lib/static-pages";

const directory = "dist/client";
const repository = process.env["GITHUB_REPOSITORY"]?.split("/").at(-1) ?? "portfolio-depannage-reseau";
const basepath = repository.endsWith(".github.io") ? "/" : `/${repository}/`;
const entryUrl = new URL("../dist/server/server.js", import.meta.url).href;
const { default: server } = await import(entryUrl) as { default: { fetch: (request: Request) => Promise<Response> } };

// Render the built app directly: Vite's preview middleware can otherwise double-prefix subpaths.
// Only the generated HTML and browser assets are uploaded, never the server bundle.
for (const page of getStaticPages(basepath)) {
  const response = await server.fetch(new Request(`https://portfolio.example${page.path}`));
  if (response.status !== 200) throw new Error(`Export impossible : ${page.path} (${response.status})`);
  const relative = page.path.slice(basepath.length).replace(/\/$/, "");
  const path = `${directory}/${relative ? `${relative}/` : ""}index.html`;
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, await response.text());
}
for (const incident of incidents) {
  const path = `${directory}/reparations/${incident.slug}/index.html`;
  const html = await readFile(path, "utf8");
  if (!html.includes(incident.title)) throw new Error(`Fiche manquante : ${incident.slug}`);
}
await writeFile(`${directory}/.nojekyll`, "");
console.log(`GitHub Pages : accueil et ${incidents.length} fiches vérifiés dans ${directory}.`);