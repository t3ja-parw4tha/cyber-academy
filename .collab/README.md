# Task manifest

One YAML file per task in `.collab/tasks/`, file name = `id`. Fields: `id`, `title`, `owner` (lead-dev | chatgpt | gemini-1 | gemini-2 | copilot | grok-2 | teja), `depends_on`, `status`, `inputs`, `outputs` (paths you may edit), `acceptance`, optional `prompt` (copy-ready prompt in `contrib/prompts/`) and `notes`.

Status flow: `pending` -> `assigned` -> `in_progress` -> `completed` -> `validation` (PR open, CI green) -> `accepted` (lead dev merged). `blocked` + a note when stuck.

`node tools/validate.mjs` checks every task file has the required fields, a valid status and known dependencies.

| Owner | Role | Prompt |
|---|---|---|
| chatgpt | full lessons w02-w13, review days | contrib/prompts/chatgpt.md |
| gemini-1 | verified videos, LinkedIn Learning courses, docs | contrib/prompts/gemini-1.md |
| gemini-2 | visual configs + visual assessments | contrib/prompts/gemini-2.md |
| copilot | labs, projects P1 wk2 + P2-P5, datasets, code | contrib/prompts/copilot.md |
| grok-2 | skill-demand summaries only | contrib/prompts/grok-2.md |
| lead-dev | architecture, reviews, merges, component library | - |
