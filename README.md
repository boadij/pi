# Pi

Open-source extensions, skills and tools for the [Pi coding agent](https://github.com/earendil-works/pi). Each project is developed and released independently.

## Projects

<!-- BEGIN PI PROJECTS -->

**9 projects · 263 GitHub stars**

| Project | Description | Type | Stars | Status |
| --- | --- | --- | ---: | --- |
| [pi-herdsman](https://github.com/boadij/pi-herdsman) | Asynchronous Pi subagents and agent fleet orchestration for parallel coding agents with nested delegation, background work, and supervision in herdr. | extension, skill | 254 |  |
| [pi-bots](https://github.com/boadij/pi-bots) | Turn any Pi session into an addressable bot. | extension | 6 |  |
| [pi-file](https://github.com/boadij/pi-file) | Create temporary Markdown files from Pi command text and embed them in the input editor. | extension | 3 |  |
| [pi-downshift](https://github.com/boadij/pi-downshift) | Start premium. Finish cheap. Downshift cuts long Pi Coding Agent session costs by switching from your premium model to an economy model when context gets expensive. | extension | 0 | inactive |
| [pi-insert](https://github.com/boadij/pi-insert) | Paste large text into Pi as temporary files with Embed/Reference control and optional labels. | extension | 0 |  |
| [pi-killswitch](https://github.com/boadij/pi-killswitch) | Keep Pi runs controlled with automatic context-budget wrap-up and kill thresholds. | extension | 0 | inactive |
| [pi-operator](https://github.com/boadij/pi-operator) | A separate, attached conversation for a busy Pi session | extension | 0 |  |
| [pi-ref](https://github.com/boadij/pi-ref) | Expand local file references in Pi context and skill files. | extension | 0 |  |
| [pi-session-inspector](https://github.com/boadij/pi-session-inspector) | Branch-aware, bounded Pi session inspection tool | extension | 0 |  |

Last verified: 2026-12-11 (UTC).

<!-- END PI PROJECTS -->

For installation and documentation, see the individual project repositories.

## Skills

Small local skills can live in [`skills/`](./skills/).

## Design rules

- One narrow responsibility per extension or skill.
- Prefer predictable behavior over broad orchestration.
- Keep extension implementation in its own repo.
- Keep shared conventions here.
- Avoid submodules unless this repo becomes a pinned integration workspace.
- Keep this repo useful without a build step.

## Registry

[`registry.json`](./registry.json) is generated from public repositories owned by `boadij`. Projects declare Pi resources in `package.json`, use the `pi-package` keyword, or opt in with the `pi-project` GitHub topic. Forks and private repositories are excluded. Projects are ranked by GitHub stars, then by name. Source versions are not published release versions. [`overrides.json`](./overrides.json) holds intentional maintenance designations keyed by stable GitHub repository ID. Archived status takes precedence. The date advances on changes or after seven days of successful verification.

Run `node generate.mjs` to refresh and `node --test` to check. The scheduled workflow validates the schema before publishing both outputs. Do not edit the generated project section or registry by hand. The profile consumes the same marked section.

## Templates

- [`templates/extension.md`](./templates/extension.md)
- [`templates/skill.md`](./templates/skill.md)
