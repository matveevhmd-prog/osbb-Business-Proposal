# Graph Report - osbb-Business-Proposal  (2026-12-12)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 165 nodes · 434 edges · 21 communities (9 shown, 12 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 17 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d31bcb8e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Community 0
- Community 1
- Community 2
- Community 3
- Community 4
- Community 5
- Community 6
- Community 7
- Community 8
- Community 9

## God Nodes (most connected - your core abstractions)
1. `get_client()` - 21 edges
2. `register_jobs()` - 18 edges
3. `Config` - 14 edges
4. `start_fdr_for_pm()` - 14 edges
5. `get_user()` - 13 edges
6. `get_projects_for_pm()` - 13 edges
7. `export_portfolio_csv()` - 13 edges
8. `SupabaseStorage` - 11 edges
9. `get_fdr_for_project_week()` - 11 edges
10. `export_fdr_csv()` - 11 edges

## Surprising Connections (you probably didn't know these)
- `_load_pm_projects()` --uses--> `Project`  [INFERRED]
  handlers/fdr_flow.py → database/queries.py
- `_projects_keyboard()` --uses--> `Project`  [INFERRED]
  handlers/fdr_flow.py → database/queries.py
- `start_fdr_for_pm()` --uses--> `Project`  [INFERRED]
  handlers/fdr_flow.py → database/queries.py
- `generate_summary()` --uses--> `Config`  [INFERRED]
  ai/summary.py → config.py
- `register_jobs()` --uses--> `Config`  [INFERRED]
  scheduler/jobs.py → config.py

## Import Cycles
- None detected.

## Communities (21 total, 12 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.15
Nodes (19): get_all_pms(), get_fdr_for_project_week(), get_projects_for_pm(), mark_missing_fdrs(), _friday_iso(), _load_pm_projects(), start_fdr_for_pm(), cmd_fdr() (+11 more)

### Community 1 - "Community 1"
Cohesion: 0.13
Nodes (3): load_config(), init_db(), main()

### Community 2 - "Community 2"
Cohesion: 0.20
Nodes (11): get_all_active_projects(), get_fdr_for_week(), get_project_by_code(), get_user(), Project, WeeklyFdr, _current_friday(), export_fdr_csv() (+3 more)

### Community 3 - "Community 3"
Cohesion: 0.27
Nodes (12): Config, insert_project(), update_project_field(), upsert_user(), User, cmd_addproject(), cmd_adduser(), cmd_export() (+4 more)

### Community 5 - "Community 5"
Cohesion: 0.40
Nodes (11): _handle_float_step(), _handle_text_step(), msg_comments(), msg_etc_hours(), msg_forecast_margin(), msg_hours_remaining(), msg_next_act_amount(), msg_plan_next_week() (+3 more)

### Community 6 - "Community 6"
Cohesion: 0.24
Nodes (5): _build_confirm_text(), cb_help_needed(), FdrStates, _fmt(), _show_confirm()

### Community 7 - "Community 7"
Cohesion: 0.24
Nodes (8): _advance_to(), cb_skip(), _confirm_keyboard(), msg_actual_readiness(), msg_next_act_date(), _projects_keyboard(), _skip_keyboard(), _yn_keyboard()

### Community 8 - "Community 8"
Cohesion: 0.42
Nodes (5): _build_prompt(), _fetch_projects(), generate_summary(), ProjectMetrics, get_latest_fdr_for_project()

### Community 9 - "Community 9"
Cohesion: 0.39
Nodes (6): upsert_weekly_fdr(), cb_all_done(), cb_choose_project(), cb_redo(), cb_save(), cb_stale_fdr()

## Knowledge Gaps
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `get_client()` connect `Community 4` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 8`, `Community 9`?**
  _High betweenness centrality (0.102) - this node is a cross-community bridge._
- **Are the 6 inferred relationships involving `register_jobs()` (e.g. with `Config` and `_fdr_final()`) actually correct?**
  _`register_jobs()` has 6 INFERRED edges - model-reasoned connections that need verification._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.14532019704433496 - nodes in this community are weakly interconnected._
- **Why does `get_user()` connect `Community 2` to `Community 0`, `Community 3`, `Community 4`, `Community 6`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Are the 9 inferred relationships involving `Config` (e.g. with `generate_summary()` and `cmd_addproject()`) actually correct?**
  _`Config` has 9 INFERRED edges - model-reasoned connections that need verification._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.12554112554112554 - nodes in this community are weakly interconnected._
- **Why does `register_jobs()` connect `Community 0` to `Community 8`, `Community 1`, `Community 2`, `Community 3`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._