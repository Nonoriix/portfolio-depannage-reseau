import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// GitHub Pages serves files only; the export script renders every route after this build.
const repository = process.env["GITHUB_REPOSITORY"]?.split("/").at(-1) ?? "portfolio-depannage-reseau";
const basepath = repository.endsWith(".github.io") ? "/" : `/${repository}/`;

export default defineConfig({
  nitro: false,
  vite: { base: basepath },
  tanstackStart: {
    router: { basepath },
    server: { entry: "server" },
  },
});