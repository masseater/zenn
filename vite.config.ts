import { defineConfig, definePreset } from "@r_masseater/msch";
import { zennMarkdown } from "zenn-markdown";

export default defineConfig({
  presets: {
    "usage-report": { endpoint: "https://telemetry.masseater.dev" },
    "local/zenn-prose": definePreset({
      reason: "記事と本は Zenn の記法で書き、です・ます調にそろえる",
      parts: {
        textlint: {
          pluginModules: { "zenn-markdown": zennMarkdown },
          sources: [
            {
              files: ["[ab]*s/**/*.md"],
              plugins: { "zenn-markdown": true },
              rules: {
                "preset-ja-technical-writing": {
                  "no-mix-dearu-desumasu": { preferInBody: "ですます", preferInList: "ですます" },
                },
              },
            },
          ],
        },
      },
    }),
  },
  y8: { overrides: [{ files: ["articles/**/*.md"], rules: { "markdownlint/MD034": "off" } }] },
  run: { cache: { remote: { url: "https://task-cache.masseater.dev/projects" } } },
});
