# Open work

Left by the session that rewrote the lessons, hints and explanations
(PRs #1 to #8, ending 2026-12-07). Each entry is self-contained. Delete an
entry when it is done, and the file when it is empty.

## 1. Em dashes left in the lesson text

The owner wants no em dashes in the app's text. Item explanations, hints and
generator output are clean; about 80 remain in `LESSONS` (`index.html`, roughly
lines 570 to 1530). Two kinds:

- **Prose** in `hook`, `rule` and `trap`, e.g. the `serestar`, `paises`,
  `fonetica` and `porque` lessons. Replace with a colon, a comma or a full stop.
- **`pairs` tables** that use ` — ` as a separator inside one cell, e.g.
  `["origen","ser — Eles são da Colômbia."]` and the antónimos pairs
  `["alto — bajo","alto — baixo"]`. Look at how a pair renders before choosing
  a replacement (a colon usually reads well: `ser: Eles são da Colômbia.`).

Once none are left, a test that rejects `—` in lessons, hints and explanations
would stop them coming back. Comments in the code are English and may keep them.

## 2. Two leftover uses of "detrás" for word order

"Detrás" collides with the preposition lesson (detrás de = atrás de), so
explanations now say "después". Two places still say "detrás", both clear in
context but worth aligning:

- the `alfabeto` lesson rule: "se leen con una ê detrás: bê, cê, dê";
- the `g-rotina` generator hint: "va delante o detrás?".

## 3. "o blaiser" in the roupas items

`rou-3` and the roupas lesson spell it "blaiser"; the usual Brazilian spelling
is "blazer". Check the clothing handout in the owner's Drive folder before
changing it: it may be copied from there on purpose.

## 4. Nobody has looked at the rewrite on a screen

PRs #4 to #8 changed most of the Spanish text in the app (lessons, hints,
explanations, Repare notes in Verbos). Tests pass, but the session could not
take screenshots. Open the app and read a few explanations per topic,
especially the generated ones: Verbos drills (each tense), números, dias,
horas, plurais, diminutivos.

## 5. `tools/build-prova.js` is not in DEVELOPING.md

PR #7 added it (builds the Exame-only copy: `node tools/build-prova.js [outdir]`).
The file list in DEVELOPING.md only names `tools/make-icons.py`.

## 6. Branches to delete (the session cannot)

The proxy blocks branch deletion from cloud sessions; the owner deletes them at
https://github.com/kpbara/portu/branches. Merged, safe to delete:

- `ccr-305119cd-thr3mv` (#1)
- `claude/verbos-apostila-179661461331141` (#2)
- `claude/verbos-or-nota-17966149304740` (#3)
- `claude/verbos-grupos-texto-17966150169093` (#4)
- `claude/verbos-notas-17966156135216` (#5)
- `claude/pistas-diretas-179661625324435` (#6)
- `claude/project-thread-cz5nzr` (#7)
- `claude/explicacoes-diretas-1796616918` (#8)
- `claude/mistake-rate-1796616629` (its commit is already on `main`, 46f8c4e)

Not from this session, not merged as branches; check with whoever owns them
before deleting:

- `ccr-bbd6d445-ptpwia` (prova build; the script reached `main` through #7)
- `ccr-99bde95d-l8c7mt` (Falhas above the footer)
- `ccr-837a1a10-rypr0u` (a plural exercise)
- `ccr-b4720e02-pkgcd8` (reverts the unfinished Leitura texts, from October)

## For the record: commit 98abc0e has the wrong title

On `main`, 98abc0e is titled "Rewrite the question explanations as direct
reference text (#7)", but it contains PR #7, "Add the prova-only build script"
(`tools/build-prova.js` and the cache filter in `sw.js`). It was merged by
mistake from another session, reviewed afterwards, and kept: the script works
and the `sw.js` change only stops the app deleting caches that are not its own.
The title cannot be fixed without rewriting `main`, which CLAUDE.md forbids.
Nothing to do; this note is so the log does not mislead.
