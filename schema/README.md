# Lesson schema

- **Schema:** `schema/lesson.schema.json` (JSON Schema 2020-12; `tools/validate.mjs` enforces it with no dependencies).
- **Template:** `templates/lesson.template.json` - copy it to `content/lessons/wNN/<id>.json`.
- **Reference lessons:** `content/lessons/w01/w01-d1.json` (SIEM and Splunk) and `content/lessons/w07/w07-b1.json` (DDoS).
- **Visual + assessment configs:** `schema/visual-components.md`.

## Stable IDs
`wNN-dD` = week NN, day D (w01-d1 ... w13-d6, 78 lessons). `wNN-r` = review day. `wNN-bN` = bonus lesson (e.g. `w07-b1` DDoS). `legacyId` = the numeric id (1-78) from the original app so old progress migrates. IDs are listed in `content/curriculum.json` and **never change**; titles may be improved.

## How the 5 tabs map to fields
| Tab | Fields |
|---|---|
| Learn | `summary` (Quick mode), `objectives`, `prerequisites`, `sections` (Standard/Deep), `terms`, `useCases`, `troubleshooting` (Deep), `completion` |
| Visualize | `visuals[]` |
| Watch | `videos[]` -> `content/videos.json`; `docs[]` -> `content/resources.json` |
| Practice | `exercises[]` (+ `labs/labs.json`), `assessments[]`, `flashcards[]` |
| Interview | `interview[]` |

## Field rules (beyond the JSON Schema)
- `sections[].markdown` supports headings, lists, **bold**, `code`, fenced code blocks, links and tables. `html` is allowed but sanitized.
- `videos[].ref` / `docs[]` must exist in the catalogs; add new verified entries there first (see CONTRIBUTING.md -> links).
- `exercises[].cost` must say `Free` or carry an explicit warning (budget alert, delete resources).
- Do not mention the learner by name or claim personal experience; labs are simulated / home-lab work, never "enterprise production experience".
- Publishing: set `"status": "complete"` in the lesson file **and** in `content/curriculum.json`, set `file`, and add the path to `sw.js` CORE for offline use.
