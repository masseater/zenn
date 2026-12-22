# zenn

Follow `mstyle`, a skill in the `mstyle` plugin of [masseater/agent-plugins](github:masseater/agent-plugins) that says which skills to load in each situation. The project settings of Claude Code enable that plugin and `mstyle-principles`, and `vp install` puts the other skills in `.agents/skills/`.

Each workspace has its own AGENTS.md describing it and the rules that apply only there. Read it before changing that workspace.

This repository holds masseater's Zenn articles in `articles/`, books in `books/` and their images in `images/`. Zenn's GitHub integration still reads the `zenn` branch of [masseater/masseater.dev](github:masseater/masseater.dev), where the articles were before they moved here, and the owner leaves it so. A change merged to main here does not change a published article. Articles are written properly for other people to read.

## Tech stack

The base stack is Markdown, TypeScript 7, Effect and Vite+.

## Commands

- `vp run verify` runs every check in this repository except the tests. The pre-push hook and the stop hook run it.
- `vp run ci` runs verify and every test. The `verify` workflow runs it on each push to main; tests do not run before a push.
- To run one test, run `vp test run <file>` in that package's directory.

## Rules

- Keep `articles/`, `books/` and `images/` at the repository root, where Zenn reads them.
