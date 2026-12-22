import { defineConfig } from "@r_masseater/msch";
import { zennMarkdown } from "zenn-markdown";

export default defineConfig({
  msch: { usage: { endpoint: "https://telemetry.masseater.dev" } },
  textlint: {
    pluginModules: { "zenn-markdown": zennMarkdown },
    sources: [
      {
        files: ["articles/**/*.md", "books/**/*.md"],
        plugins: { "zenn-markdown": true },
        rules: {
          "preset-ja-technical-writing": {
            "no-mix-dearu-desumasu": { preferInBody: "ですます", preferInList: "ですます" },
          },
        },
      },
    ],
  },
  run: { cache: { remote: { url: "https://task-cache.masseater.dev/projects" } } },
});
