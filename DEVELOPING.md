# Developing

Technical notes for the person maintaining this. The user-facing page — what the
app is, where it came from, how to install it — is in [README.md](README.md).

No build step, no dependencies, no framework. `index.html` is the whole app:
markup, styles, logic and question bank in one file. Open it through any static
server and it runs. `package.json` exists only to name the test command.

## Layout

```
index.html              the whole app — markup, styles, logic, question bank
js/progress.js          where progress is saved (IndexedDB, localStorage fallback)
sw.js                   the offline copy; also what makes it installable
manifest.webmanifest    name, icon, standalone launch
icons/                  app icons
images/logo-master.png  the source the icons are generated from
content/ids.lock.json   every item id ever shipped (see Checks)
test/                   the checks, run with `npm test`
tools/make-icons.py     regenerates icons/ from images/logo-master.png
tools/build-prova.js    builds the Exame-only copy: `node tools/build-prova.js [outdir]`
```

`reference/` is gitignored on purpose. It holds the original Claude-artifact
prototype and its handoff notes, which name the teacher and a graded score.
The class handouts themselves live in the owner's Google Drive, in a folder
called **Portu**; `reference/handouts/` is where local copies go. Neither is
committed, and neither should be. The README promises the course documents are
not redistributed here, and that promise is the reason this app paraphrases its
material rather than reproducing it.

## How the app is put together

**Four tabs, not one stacked screen** — `Treinar` (the round, and above its
footer links the Falhas list: misses grouped by the kind of error; it was its
own tab until 2026-12), `Assuntos` (the material, browsable), `Verbos`
(one verb at a time, conjugated) and `Exame` (the provas). The home screen used
to grow by one row per class; the tabs exist to stop that. `Exame` went on the
end rather than anywhere more prominent: the app is already installed on phones,
and moving a tab a thumb has learned costs more than any ordering gains. A fifth
tab shifts all five of them whatever you do, so `Verbos` went in front of `Exame`
rather than after it: the one position worth protecting is the edge.

**A verb writes down only what cannot be worked out.** `VERBS` in `index.html`
is eighty-eight of them in three groups — regulares, semirregulares, irregulares
— and a regular verb is five fields, because `VEND` already holds the endings
of its class. The others override the one tense the rule cannot reach. The
gerúndio needs no override from anybody: stem + -ndo holds for all eighty-eight,
pôr and ir included. `Assuntos` cuts this same grammar by tense; `Verbos` cuts
it by verb, which is the question a learner asks out loud.

**The verb tables are the verb question bank.** Every verb, tense and box makes
one question, filed under that triple, so missing *nós almoçamos* brings that
box back rather than the whole verb. The drill is scoped by whichever screen
starts it — a tense, a group, or one verb — and the wrong answers it offers are
the slips the lessons already name. A table that drifted from the drill would
teach one form and mark another right, so both read `vformas()` and a test
holds them to it.

**A prova is a date plus the teacher's own list.** `PROVAS` in `index.html`
holds them. Each carries a date, a `size`, and `points` — the numbered list as
it was dictated in class, where every point names the assuntos covering it. The
numbering is kept rather than flattened into a set of topic ids, so the screen
can be checked against the paper it came from and a point that takes two
assuntos (presente *and* pretérito perfeito) still reads as one point.
**A prova is not a longer round.** `startProva` sets `ses.prova`, and both
`answer()` and `done()` read it: no hint, no second try, and
nothing comes back at the end. A round forgives you twice because it is for
learning. The simulation has to produce the mark the real prova would, or it
is worth nothing as a warning.

`provaDraw` fills every point first and spreads only the remainder by weight.
A purely weighted draw over twenty items can miss a point completely, and a
point you were never asked about reads on the report as a point you are fine
on — which is the one thing a report like this must not say.

`provaReport` closes it: every point scored, worst first, each one a tap from
its assunto, and the two weakest named outright. *Outra rodada* becomes
*Outra prova* and re-runs the prova rather than falling back to a general
round.

A prova outlives its date — the screen and the drill stay once it has passed,
because the material does not stop being the material. Adding one is a date and
a list; nothing else here has to change.

**Four fixed categories.** `CATS` in `index.html` maps topics into Verbos,
Palavras pequenas, Som e letras and Vocabulário. Topics grow with the course;
categories do not. That is the whole point — it is what keeps the app legible at
class thirty.

> **When you add a class pack, file each new topic into `CATS`.** An unfiled
> topic falls into an automatic *Outros* category. Nothing breaks, but *Outros*
> appearing means the filing step was skipped. Past tenses and participles → Verbos; new
> pronunciation → Som e letras; new vocabulary → Vocabulário.

**Every topic needs a hue.** One entry in `HUES` and its `.t-<id>` CSS rule; the
colour is carried into the tile, the lesson row and the question card. A topic
with no hue renders grey.

**Lessons are two kinds, and the UI depends on the difference.** A lesson whose
`pick` has only a `topic` teaches that one assunto and lives inside it. A lesson
with `pick.tag` or `pick.tags` describes a slip that cuts across assuntos, and
lives in the Falhas list on the Treinar tab. Currently twenty-four of the first kind and eight of
the second. Every assunto has at least one of the first kind, so no screen opens
straight onto the drill button any more.

**An assunto can carry more than one aula.** `lessonsForTopic` returns every
topic lesson for an assunto in declaration order: the first opens inline under
*A aula*, the rest sit under *Continuação* and open on their own screen. Os
números uses four, and seven other assuntos use two. The rule for splitting is
length, not symmetry: split when one screen will not hold the table, and leave
one part when the assunto is one idea. A wrong answer still offers
`lessonsFor(it)[0]`, and parts of one course all score the same, so it offers
the first part — narrow a part with a tag if it ever needs to claim its own
items.

**A lesson has to contain the material, not point at it.** The rule field used
to name a closed set and stop: "Son 26 letras... el resto sigue el patrón bê,
cê, dê...", "fome, sede, frio, calor, sono, pressa...". Every one of those is
now a `pairs` table, because `pairs` is the only structure the renderer has —
there is no markup in a lesson field, so a list written as prose stays prose.
When you add material, ask what the closed set is and put it in rows.

**Naming both narrows, it does not widen.** `pick:{tags:[…],topic:"gostar"}` means
those slips *as they appear in gostar*, and the lesson never claims an item from
another assunto. Written as an OR it did: "Gostar precisa de" listed the `contr`
tag, so it swallowed every contraction in the bank and — being declared first —
was the lesson a crase question offered on a wrong answer. A wrong answer offers
`lessonsFor(it)[0]`, and that list comes back best fit first: a lesson matching
the item's tag beats one that only shares its assunto, and one matching both
beats either. Declaration order is only the tiebreak.

The narrowing is also how a lesson gets a drill of its own. "Quanto você gosta"
picks `{topic:"gostar",tag:"escala"}`, so *Treinar isto* draws the six items
about the scale rather than the whole gostar assunto. Without the tag it would
have had to claim the topic outright, and `weight()` — which favours tagged
items 2.2× — would have buried its own six under the seventeen tagged ones.

**Rounds are `SIZE = 20`** (10 until 2026-12), drawn from 225 static items plus 18 generators and
weighted toward what this device got wrong. Every assunto has a maker of its own
now, so no assunto can run out of fresh questions.

**Progress is a mistake rate, not points.** `state.rounds` keeps the last ten
ordinary rounds as `[questions, mistakes]`, a mistake being a question not right
on the first answer. Home and the result screen show the rate over the last
`RATE_N = 5` rounds, and the five before them once there are ten. Lessons and
provas file nothing: one drills a rule you keep missing, the other removes the
hints, and both would move the rate for reasons that are not progress. A points
total and then a running mistake count came first; both only ever grew.

## Adding material after a class

New material is a **pack**: JSON in the same shape as the built-in bank, either
committed into the bank in `index.html` or loaded on a device through *Material
adicional*. Installing a pack never disturbs existing progress.

Every pack item needs a permanent `id` of its own and a hint — the app refuses a
pack without them. The hint is not optional, because a wrong answer is supposed
to earn a question before it earns the answer; an item with no hint would skip
the learner's second try without telling them.

**Material adicional is hidden from classmates.** It loads raw JSON by hand — a
maintenance tool, not a feature, and a way for a classmate to break their own
copy with bad JSON. Visit the app once with `?dev` to mark that device and the
link appears there from then on, including on the plain URL; `?dev=0` forgets it.
The query string is stripped either way.

This is obscurity, not access control, and cannot be anything else: the site is
static, with no server and no accounts, so the check is client-side and visible
in the source. It is acceptable here because the blast radius is one device —
packs are written to that browser's own storage and reach nobody else.

## Checks

```bash
npm test
```

60 checks, no dependencies — just Node's built-in runner. They read the live
`index.html`, so they test what actually ships rather than a copy. Run them
before publishing anything.

They cover four things that are each invisible until they hurt:

**Item ids never move.** Progress is filed under the id, and ids used to be
computed from the item's position in the array — so inserting one question
shifted every later id and silently re-pointed saved progress at a different
sentence. Ids are now written into the data by hand, and `content/ids.lock.json`
records every one ever shipped. **An id may be added, never renamed or removed.**

**Generated sentences hold together.** Every assunto builds a fresh
sentence each round out of word lists, which is how the prototype once produced
*"O que eles vai fazer?"* — a plural subject with a singular verb. That passed
every structural check: the answer was among the options and there were four of
them. So the checks run each maker 300 times and read every result, testing
agreement and that the Spanish was built from the same slots as the Portuguese.

**No English comes back.** All teaching is Spanish. Since new material arrives a
pack at a time, one untranslated hint would otherwise slip in unnoticed.

> The boundary is accent-aware, and a leading hyphen marks a suffix. A JS `\b`
> falls between a letter and an accented one, so `faróis`, `fiéis`, `anéis` and
> `papéis` all read as the English *is*, and `notícia` as *not* — and those are
> the plural handout's own examples. Naming a suffix (`-is`, `-ões`, `-inho`) is
> morphology, not prose. Both exceptions are narrow: `the subject is here` is
> still caught.

**Answers stay exact.** Accents are graded, so `dancar` must not pass for
`dançar` — but capitals, trailing punctuation and spacing are ignored, since
none of that is being tested.

## Running it locally

```bash
python -m http.server 8765
```

Then open <http://localhost:8765>. A plain `file://` open will *not* work — the
service worker and IndexedDB both need a real origin.

## Publishing

GitHub Pages serves `main` from the repo root, so pushing to `main` publishes.

The service worker fetches the page **network-first** with a short timeout, so a
change to `index.html` lands on the next open with no version bump. Everything
else in `SHELL` — `js/progress.js`, the manifest, the icons — is cache-first, so
**changing one of those means bumping `VERSION` in `sw.js`** (currently
`portu-v3`) or devices keep the old copy.

## Why the app detects the install path itself

Install is the one step where every phone behaves differently, and written
instructions age badly: the automatic prompt only appears on some Chromium
browsers, Brave suppresses it entirely, Firefox has no prompt at all, and iOS
hides it in the share sheet. So the page detects the browser and either offers a
real one-tap install button — via `beforeinstallprompt`, captured early in
`index.html` before the app boots, since Brave never shows its own banner and
missing the event means losing the button — or spells out that browser's menu
path.
