# Changelog

## site-workflow 1.4.1 (2026-12-10)

Subagents and model selection, written down from the same review run.

`review-intake`:
- New **Delegation** section: reading and building go to subagents, judgement stays in the main session.
  - Models are picked by tier, with today's names as examples: mid-tier (Sonnet) for searches, builders and the unanchored audit; a fast model (Haiku) for a single known lookup. Never a costlier model than the main session's unless the owner asks.
  - Builders run in parallel only when no two touch the same file; one agent owns any shared file.
  - Every builder's brief quotes its ledger rows verbatim with IDs and names the files it owns and must not touch; no dev servers, builds or commits.
  - A builder's "done" isn't evidence: the main session reads each diff against its rows and checks the browser itself.
- Step 4: independent groups can run as builder subagents or as separate sessions; the plan says which.

`ux-gate`: the gate's order notes that building and scripted checks can be delegated, but the verdict, diff review and browser check stay in the main session.

`setup`: the Explore subagent for large repos runs on a mid-tier model and returns conclusions, not file dumps.

## site-workflow 1.4.0 (2026-12-10)

From a real review run where the owner had to correct the same kinds of slip five times.

`review-intake`:
- **The feedback answers itself first.** A precise instruction (blueprint row, exact value, class list) beats a summary or an "e.g." line; the resolution is written in the ledger and shown in the plan, not asked. Only equally precise conflicts, gaps the feedback leaves open, and hard standards (WCAG, legal, H1 proof) become interview questions.
- Rows whose words or figures the feedback states are *Build*, not *Owner's call*; unsourced figures are flagged once. An explicit change to a logged decision goes in the plan as "reopens <row>: <cost>" and is settled by plan approval.
- **Quote before you recommend:** any departure from the feedback starts with the clause verbatim, read in its own syntax (class lists included), before calling anything contradictory.
- **Split again before verdicts:** a row holding a general and a specific demand ("alternate cleanly…; never two slate…") becomes two rows, so the general half isn't marked built on the specific half's evidence.
- **Moved elements:** when the owner moves or reshapes an element, reread the feedback's container, width and alignment rows against the new spot before building.
- **Post-build survey is a required step** in "After building", before the ledger pass.


`review-intake/scripts/survey.mjs`:
- New `gapAbove` column (content to content, from the previous section) and an "uneven gap" flag against the page median.
- New "centred narrower block" flag: a block centred in its section but narrower than its content edges, with the inset in px. Blocks inside cards or framed boxes are skipped (padding, not layout).
- Content edges ignore what `overflow` clips (collapsed accordion panels).

`ux-gate`:
- Tier M adds a **layout check** when a section or block is added, moved or resized: run the survey at 390 and 1440, clear or explain same-ground, uneven-gap and centred-narrower flags, and report each new block's edges against its neighbours.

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
