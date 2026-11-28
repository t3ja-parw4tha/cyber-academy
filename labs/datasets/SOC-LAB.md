# Project 1 — SOC investigation

Start in week 1. Use synthetic events only. Splunk local availability depends on your computer architecture and licensing; use an eligible trial or an authorized lab. If unavailable, inspect the CSV using Python or a spreadsheet and label the exercise as a simulation.

1. Download soc-sample.csv. Inspect its five columns and timestamps.
2. In Splunk, create an index named cyberlab. Use Add Data > Upload, select the CSV, confirm field extraction and timestamp parsing, and select cyberlab. Set the time picker to All time or a suitable date range.
3. Search `index=cyberlab | table _time user src_ip action host`. Confirm 30 rows.
4. Search `index=cyberlab action=failure | stats count by user src_ip`. Expected: 10 failures for alex, 192.0.2.42.
5. Search `index=cyberlab action=failure | timechart span=5m count`. Inspect the burst and check the later success from the same IP. Do not assume a successful compromise based on this alone.
6. Propose a detection for repeated failures and a success from the same source. Document threshold, timeframe, benign explanations, and follow-up evidence needed. Map to MITRE ATT&CK T1110 as a hypothesis, not a confirmed attack.
7. Save a table or dashboard showing failures by source and user. Export sanitized screenshots or recreate a clearly labeled mockup.
8. Write a one-page incident report: scope, timeline, evidence, confidence, alternate explanations, recommended response and limitations.
9. Create a local repository with README, queries, dataset, dashboard screenshot and incident report. Review for secrets before publishing. Never describe synthetic results as production experience.

Expected result: 30 events, 10 failures, a later success from the same source. The dataset intentionally contains no proof of actual compromise.
