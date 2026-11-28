# Teja's additional Cyber Academy specs (Nov 28, 3:57 AM CT)
See the CEO chat for full text. Key requirements:

## Visual Learning System (t412u)
- Each lesson has 5 tabs: Learn, Visualize, Watch, Practice, Interview.
- Visuals per lesson, where relevant:
  - concept visual
  - workflow/architecture diagram
  - chart/dashboard example
  - real-world scenario visual
  - optional lightweight animation/interaction
  - link to the lab
- Every visual must teach something. Use app-owned SVG/CSS/Canvas, keep it light, no paid tools.
- Videos per lesson: a short intro, a deeper technical video, and a demo/lab video. Sources: YouTube (heavy use), plus LinkedIn Learning, MS Learn, AWS, GCP, Splunk and vendors. Link out only, never embed copyrighted content. Verify URLs.
- Visual assessments: identify-the-diagram, sequence ordering, spot-the-attack-path, chart interpretation, architecture labeling.
- First priority: full visuals for Week 1 (Splunk/SIEM/Sentinel/KQL/detection engineering) and Week 2 (CrowdStrike/Defender XDR/endpoint/IR).
- A strong DDoS lesson:
  - animation of many sources hitting one target
  - traffic-spike graph
  - volumetric vs protocol vs L7
  - mitigation diagram (CDN, WAF, rate limiting, scrubbing)
  - scenario and interview questions
- Topic examples: SIEM flows, attack chains (phishing, malware, ransomware, ATT&CK, lateral movement, privilege escalation), AWS/GCP architecture, IAM trust, GuardDuty flow, SSO/SAML/OAuth/OIDC/MFA/RBAC/PAM, network (packet/firewall/VPN/ZTNA/SASE/segmentation), vuln lifecycle, GRC (FedRAMP map, ISO 27001, CMMC, audit evidence, risk heat map), DevSecOps (CI/CD, image scanning, Terraform, K8s objects), AppSec (req/resp, SQLi, XSS, API auth, SSDLC).
- Report which lessons have diagrams, charts, animations, interactive elements and videos.

## Multi-AI collaboration (t412u + t413u)
- Lead developer (us): architecture, mobile UX, reusable visual components, GitHub, content integration, deployment, QA.
- Separate code from content. Structured lesson files with these fields:
  - id, title, difficulty, prerequisites, objectives, explanations
  - videos, docs, visual component config
  - exercises, interview Q&A, flashcards, assessments, project refs
- Publish a documented JSON schema plus a template and 1 fully completed example lesson. External lesson files must import without code changes.
- Reusable visualization engine, config-driven:
  - network traffic/DDoS sim, auth sequences, architecture diagrams
  - data-flow animations, incident timelines, interactive charts
  - attack/defense workflows, risk heat maps, CI/CD pipelines, diagram assessments
- Simulations are illustrative only; no real traffic.
- Repo is the single source of truth. Folders cover:
  - app, content, video catalog, components, labs, projects
  - schema, roadmap, tests
- Contributions come via branches/PRs. Never include private info.
- Stable IDs for all 78 lessons.
- Central task manifest (completed/assigned/outstanding, with owner), assigned to:
  - ChatGPT Plus: curriculum, detailed lessons, assessments
  - Gemini 1: video/resource research
  - Gemini 2: diagrams/visual explanations/simulation design (as config for our components)
  - MS Copilot: labs, implementation guides, portfolio projects
  - Grok 2 (job search bot): only concise skill-demand summaries; no dev or content work
- Ready-to-copy delegation prompts for each, with output format, lesson IDs, quality bar and file naming. Don't duplicate completed work.
- Automated validation: schema validation, link check, integration check (CI via GitHub Actions is fine, free).
- Progressive delivery: deploy early; finish Week 1 and the first practical project; mark incomplete content clearly.
- Usage: report remaining allowance only if measurable; otherwise say unavailable. Don't invent it.
- Required report:
  - status, repo structure, schema, example lesson, visual component architecture
  - remaining tasks, delegable tasks, delegation prompts, usage limits, deploy plan
