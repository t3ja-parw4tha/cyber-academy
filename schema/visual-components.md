# Visual component library (config-driven)

All visuals are **app-owned**: a lesson only supplies JSON; `app/js/visuals.js` renders it (SVG/canvas, no external images, works offline, respects `prefers-reduced-motion`, tap/keyboard accessible). Contributors never write JS or HTML for visuals.

Every entry in a lesson's `visuals[]`:

```json
{ "component": "flow", "title": "Short title", "teaches": "What the learner should understand from it", "caption": "optional", "config": { } }
```

`teaches` is required: a visual that does not teach something should not exist. Live examples: `content/lessons/w01/w01-d1.json` (SIEM) and `content/lessons/w07/w07-b1.json` (DDoS).

| component | use for | config |
|---|---|---|
| `flow` | architecture / data-flow diagrams, animated packets | `width`,`height` (viewBox, default 640x300); `nodes[{id,label,sub?,x,y,detail?,blank?}]` (x,y = node centre); `edges[{source,target,label?,animate?}]`. Tap a node to show `detail`. `animate:true` draws a moving packet. |
| `sequence` | step-by-step protocol / auth / incident flows | `actors["Client","Server",...]`; `steps[{from,to,label,note?}]` (from/to = actor names). Learner presses Next/Back. |
| `traffic` | DDoS / load / rate simulations (canvas) | `target`, `capacity` (req/s units); `modes[{id,label,kind:"normal"|"volumetric"|"protocol"|"l7",sources,rate}]`; `mitigations[{id,label,blocks:{volumetric:0-1,protocol:0-1,l7:0-1}}]` (fraction of attack traffic each removes). Always illustrative; the UI says so. |
| `timeline` | incident / attack timelines | `events[{t,label,detail?,tag?,severity?:"low"|"medium"|"high"|"info"}]` |
| `chart` | bar/line charts, legend toggles, thresholds | `type:"bar"|"line"`; `xLabels[]`; `series[{name,values[]}]`; `yLabel?`; `threshold?{value,label}`; `annotations?[{x:index,label}]`; `log?:true` |
| `heatmap` | 5x5 risk matrix (likelihood x impact) | `xLabel`,`yLabel`; `items[{label,x:1-5,y:1-5}]` |
| `attackpath` | kill chain where controls break or detect steps | `steps[{id,label,tactic?}]`; `controls[{id,label,breaks:[stepId],detectOnly?:true,note?}]`. Learner toggles controls; blocked steps turn green, detect-only turn amber. |
| `pipeline` | CI/CD or detection pipelines with gates | `stages[{label,tools?,gate?:true,catches?,failNote?}]`. "Run with a flaw" stops at the first gate. |
| `layers` | pyramids / layered models (Pyramid of Pain, OSI, defence in depth) | `topLabel?`,`bottomLabel?`; `layers[{label,note}]` (top first) |
| `compare` | side-by-side concept cards | `columns[{title,points[],example?}]` |
| `text` | ASCII diagram fallback | `text` (monospace, keep <= 60 columns for phones) |

## Assessment types (`assessments[]`)

| type | fields | notes |
|---|---|---|
| `mcq` | `q`,`options[]`,`answer` (index),`explain`,`topic?`,`visualRef?` | With `visualRef` (index into `visuals[]`) the visual is shown above the question: identify-the-diagram / interpret-the-chart. |
| `order` | `q`,`items[]` (in the **correct** order),`explain` | App shuffles; learner reorders. |
| `label` | `q`,`config` (a `flow` config with some `blank:true` nodes),`answers{nodeId:label}`,`choices[]`,`explain` | Every answer must appear in `choices`. |
| `spotpath` | `q`,`steps[]`,`answer[indices]`,`explain` | "Tap the step where the attacker ..." |

`topic` feeds weak-topic tracking (<70% accuracy flags the topic on the Progress page).

## Design rules
- Phone first. The renderer stacks flows and chains below a 720px container and points connectors down. At 720px and up they run left to right and wrap. Do not shrink type to make a diagram fit.
- Body text in a visual is 16px. Labels are at least 14px. The full size, spacing, and contrast table is in DECISIONS.md under "Visual design standards".
- `label` is the short name. `sub` is the second line. `detail` is the sentence in the panel under the diagram. For an SPL pipeline, `label` is the command (shown in a monospace chip) and `sub` is the plain-language line. Set `config.layout` to `"spl"` when the title does not already contain the word SPL.
- Labeling quizzes still use authored `x` and `y`. Keep those nodes within a 640-wide viewBox and keep quiz labels short (about 18 characters).
- Max ~10 nodes per diagram; split into two visuals rather than crowd one.
- Numbers in charts/simulations are illustrative unless a source is cited in `caption`.
- Never embed third-party images or scripts. New component types need a PR to `app/js/visuals.js` + this file + `schema/lesson.schema.json` (lead dev review).
