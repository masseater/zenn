import { repositoryConfig } from "@r_masseater/msch/config";
import { defineConfig } from "vite-plus";
import { zennMarkdown } from "zenn-markdown";

export default defineConfig({
  ...(await repositoryConfig({
    root: import.meta.dirname,
    usage: { endpoint: "https://telemetry.masseater.dev" },
    textlint: {
      pluginModules: { "zenn-markdown": zennMarkdown },
      sources: [
        {
          files: ["articles/**/*.md", "books/**/*.md"],
          plugins: { "zenn-markdown": true },
          style: "ですます",
        },
      ],
    },
    fallow: { typeAware: { apiEntryPoints: ["vite.config.ts"] } },
    run: { remoteCache: "https://task-cache.masseater.dev/projects" },
  })),
  msch: {},
});
