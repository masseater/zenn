import { repositoryConfig } from "@r_masseater/msch/config";
import { defineConfig } from "vite-plus";
import { zennMarkdown } from "zenn-markdown";

export default defineConfig({
  ...(await repositoryConfig({
    root: import.meta.dirname,
    usage: { endpoint: "https://telemetry.masseater.dev" },
    fallow: { ignoreDependencies: ["oxlint-tsgolint"] },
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
    run: { remoteCache: "https://task-cache.masseater.dev/projects" },
  })),
  skills: {
    "philtzjp/skills": {
      commit: "996c255918e69d657641e17bfc08a1262e66ba88",
      root: ".agents/skills",
      skills: ["japanese"],
    },
  },
  msch: {},
});
