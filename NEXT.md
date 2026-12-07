# Open work

Left by the session that rewrote the lessons, hints and explanations
(PRs #1 to #8, ending 2026-12-07). Each entry is self-contained. Delete an
entry when it is done, and the file when it is empty.

## 1. "o blaiser" in the roupas items

`rou-3` and the roupas lesson spell it "blaiser"; the usual Brazilian spelling
is "blazer". Check the clothing handout in the owner's Drive folder before
changing it: it may be copied from there on purpose.

## 2. Two things seen on screen, not yet fixed

A screenshot pass on 2026-12-07 (eight lessons, wrong-answer cards in números,
horas, plurais, diminutivos, rotina and Verbos) read cleanly. It found:

- **"escreve-se" in the números prompts** (`index.html` around lines 1769 to
  1775, plus "chama-se:" near 1911). That is European word order; Brazil says
  "se escreve", "se chama". Ask the owner before changing: the prompts may
  copy the handout.
- **The 500 item offers the wrong lesson.** "O número 500 escreve-se:" shows
  "Rever a regra: Do zero ao dez" instead of the centenas lesson. Check its
  tags against `lessonsFor`.

## 3. Branches to delete (the session cannot)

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
