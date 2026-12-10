# Changelog

## site-workflow 1.3.0 (2026-12-10)

`review-intake`: a requirement ledger, so no demand in outside feedback drops out between intake and "done".
- Step 1 builds a ledger saved in the plans folder: one row per demand, quoted verbatim, with a stable ID. A cell or sentence holding several demands becomes several rows; nothing is grouped by section.
- Step 2 gives every row its own verdict and evidence, then exactly one status: Build / Already built (with evidence) / Declined by owner / Owner's call. A blank or merged row blocks planning.
- Step 4: every plan item cites ledger IDs, and a coverage check maps every ID to a plan item, an evidenced "already built" or a logged decline.
- Step 6 verifies against the ledger (not the plan) with evidence per row, runs an unanchored audit (a subagent given only the original feedback and the URL) before reporting, and reports coverage as "N of M requirements: built / already built / declined / not done".

## site-workflow 1.2.0 (2026-12-09)

`review-intake`, from a real review run:
- Merge repeated pastes and list where they disagree; tag every point Visible or Technical (technical points are translated to the project's standards by default); words inside pasted code samples count as visible copy.
- New verdict "Conflicts with logged decision", citing the dated decisions-log row.
- New `scripts/survey.mjs`: per-section ground, boxed blocks, lists and paragraph lengths, flags boxed sections back to back and repeated grounds, and `--quotes` checks whether the reviewer's quoted copy is already on the page.
- Reuse a running dev server instead of starting a second one.
- Interview in rounds: choices, then new copy with word counts, then drafted labels.
- Design review of the plan (impeccable bans + common build breakages) before asking to build; kept bans logged as preferences with a cost.
- Build step: edit by unique text inside the intended component and check `git diff` hunks after scripted edits.

## site-workflow 1.1.0 (2026-11-14)

- impeccable is now a plugin dependency and installs with site-workflow.
- The ux-gate skill sets out how the gate and impeccable split the work.
- The setup skill checks that impeccable is present and uses `PRODUCT.md` as the context file both skills share.

## site-workflow 1.0.0 (2026-11-14)

- `ux-gate`: generic UX gate with per-project rules in `.claude/ux-gate/`.
- Verify scripts driven by the project config: `a11y.mjs`, `measure.mjs`, `shots.mjs`, `diff.py` (noise-aware) and `token-contrast.py` (any CSS colour variables).
- `setup`: survey, interview, templates, script check and a dry run.
- `review-intake`: verify outside feedback, interview, then plan.
