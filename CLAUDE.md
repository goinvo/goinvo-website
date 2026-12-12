# GoInvo Website — Project Instructions

> Append durable operational facts here (auth, deploy steps, gotchas). This file
> loads every session; uncommitted scratch notes get lost. **Commit changes to it.**

> **Practices & open work:** durable engineering practices + architecture decisions live in
> [`docs/engineering-practices.md`](docs/engineering-practices.md); anything that still needs
> work is tracked in [GitHub Issues](https://github.com/goinvo/goinvo-website/issues) (labeled
> `tech-debt` / `analytics` / `seo` / `infra`) — file an issue rather than leaving it implicit.

> **OLD GATSBY SITE (pre-Next migration — the migration source of truth):**
> `C:\Users\quest\Programming\GoInvo\goinvo.com`. Reference for migration fidelity (legacy
> markup, styles, behavior); run with `npm run develop` (Gatsby dev :8000) to compare. NOTE:
> the legacy `/features/*` interactive microsites (careplans, disrupt, design-for-life, zika…)
> are NOT in this repo — Gatsby only *linked* to them.
>
> ### Recovering legacy `/old/` feature assets — NO credentials needed
> The deployed legacy feature microsites + their assets live in the **public** GitHub repo
> **`goinvo/goinvo.com-2018-old-features`** (described as "still houses the live code for old
> feature articles"), under `source/` (e.g. `source/features/careplans/data/conditions.json`,
> `source/images/features/careplans/*_obese.png`, `source/images/features/disrupt/slideshow/*.jpg`,
> `source/images/features/design-for-life/{timeline,dates,locations}/*`). Pull with
> `gh`/`raw.githubusercontent.com` and drop into `public/<path-minus-source/>`. To FIND an asset
> across the org: `gh search code "<distinctive-filename>" --owner goinvo`. Individual features
> also have their own public repos (`goinvo/Careplans` [design PDFs], `goinvo/EmergingTechnologiesBookWebsite`
> [disrupt], `goinvo/InvoUnderstandingZika` [the PDF], `goinvo/KillerTruths`, `goinvo/healthroom`).
>
> ### THE OLD SITE'S S3 BUCKET IS LIVE AND PUBLIC — try it FIRST
> ```
> https://s3.amazonaws.com/goinvo.com/<path>          # e.g. images/history/foo.jpg
> https://s3.amazonaws.com/www.goinvo.com/<path>      # same content, both public, no creds
> ```
> It serves the **whole 2018 site's** assets at their original paths, so a dead `/old/images/X`
> becomes `https://s3.amazonaws.com/goinvo.com/images/X`. Verified 2026-08-12: byte-identical to
> the GitHub copy (`images/history/invoSV_dirk_andrei_start.jpg`, 111,198 bytes, `image/jpeg`).
> **No credentials needed** — it is a public read. `scripts/recover-old-assets.mjs` does the pull.
>
> A previous note here said "do NOT chase S3, the public repo is the source". That was WRONG and
> cost real time twice. It was concluded from the ONE bucket `www.goinvo.com-2018` (403, and it is
> genuinely redirect-only) and generalised to all of S3 without testing `goinvo.com` /
> `www.goinvo.com`. Order of attack for any missing legacy asset: **S3 bucket first** (complete,
> original paths), then the public repo `goinvo/goinvo.com-2018-old-features` under `source/`
> (has the old *feature microsites* but not everything), then
> `gh search code "<filename>" --owner goinvo`. CloudFront 404s for anything not migrated; that
> part of the old note is correct.
>
> Gotchas that cost time on the 2026-08-12 timeline recovery (55 photos):
> - **Strip query strings** before treating a URL as an object key — `...jpg?dl=0` 403s.
> - **The requested path is not always where the file lives.** `images/team_photos/adam_pere.jpg`
>   only exists at `images/features/us-healthcare/adam_pere.jpg`; copy it to the requested path.
> - **Some legacy paths carry an extra segment**: the Ebola PDF is
>   `features/ebola/files/understanding_ebola.pdf`, not `images/features/ebola/...`.
> - **Git Bash mangles a leading `/old/...` argument** into `C:/Program Files/Git/old/...` —
>   pass the path without the leading slash.
> - **Not everything on a legacy page is ours.** `hs-fs/hub/356419/...` is HubSpot-hosted
>   (`yes.goinvo.com`) and was never broken; don't hunt for it.
> - Content that lives **outside the repo** (the studio timeline's slides come from a Google
>   Sheet) is invisible to grep. `tests/fixtures/legacy-timeline-media.txt` pins those URLs and
>   `tests/legacy-timeline-media.test.ts` fails if a file goes missing again.
>
> **Broken links across the CMS:** `node scripts/check-cms-links.mjs` scans every published
> document for relative hrefs (`../x/` resolves differently per page depth — always a latent
> 404), dead internal paths and, with `--external`, off-site links. `--fix` rewrites relative
> hrefs to absolute and applies its documented old-slug → new-slug map.
>
> Caveat: legacy scripts hard-code `/old/images/...`, but this site serves the
> canonical `/images/...`. The careplans whitepaper + zika guide PDFs were **consolidated OUT of
> `public/old/`** (that dir is now removed) to their canonical `public/images/features/...` path
> and serve directly; **reverse** redirects in `redirects.json` (`old/images/.../*.pdf` →
> `/images/.../*.pdf`) keep the historical `/old/...` URLs (which the old 308-permanent redirect may
> have cached) resolving. Guard: `tests/legacy-pdf-urls.test.ts` pins the invariant. If you re-add a
> legacy asset, place it at its canonical `public/images/...` path, not `/old/`.

## Driving / screenshotting the Sanity Studio with an authenticated session

To see or headlessly drive the Studio UI (e.g. the Marketing **Calendar**), use the
committed helper — it is the established, working method:

```
# app must be running at :3000 first (npm run dev  OR  npx next start)
node scripts/studio-screenshot.mjs --tab "Calendar" --out c:/tmp/studio-calendar.png
node scripts/studio-screenshot.mjs --path /studio/marketing --tab "Channels" --expect "Channels"
```

How auth works: the script injects a Sanity **USER SESSION token** into the Studio's
localStorage key `__studio_auth_token_<NEXT_PUBLIC_SANITY_PROJECT_ID>` *before* the bundle
loads, then asserts the authenticated workspace rendered (fails loudly on a login wall —
never silently "passes").

- The token comes from **`npx sanity login`** (writes `~/.config/sanity/config.json`,
  `authType: "normal"`) **or** the `SANITY_AUTH_TOKEN` env var.
- This must be a **user session token**, NOT `SANITY_API_WRITE_TOKEN` (that is a
  robot/manage token — it authenticates the data API but will NOT authenticate the Studio UI).
- **The user is already logged in** (`~/.config/sanity/config.json` present) — confirmed
  driving the Marketing Calendar headlessly on 2026-06-09. No per-session login needed
  unless the token expires; if it does, the user re-runs `npx sanity login`.
- Flags: `--path` (default `/studio/marketing`), `--tab "<exact view name>"`
  (Dashboard / Research / SEO / Strategy / Strategy Brief / A/B Tests / Calendar /
  Channels / Quick Links), `--expect "<text>"`, `--out <file>`, `--scroll <0..1|bottom>`,
  `--base <url>`.

## Sharing draft previews (built 2026-07)

Unpublished drafts 404 on the public site (verified: unauth GROQ returns `[]` for `drafts.*`,
and since 2026-09-30 the whole `production` dataset is private — see "The production dataset is
PRIVATE" below). Three ways to show one to a reviewer:

- **"Share preview" document action** — the primary, self-serve path. On any `feature` or
  `caseStudy` (the two types with a public page: `/vision/<slug>`, `/work/<slug>`), the editor's
  action menu (⋯ next to Publish, in Content OR the Presentation side panel) has **Share
  preview** → dialog to mint a **no-login, expiring (7/14/30-day), revocable** link
  `https://www.goinvo.com/preview/<token>`. Copy-once: only the token's SHA-256 hash is stored,
  so the link can't be re-shown (create a fresh one) — but active links are listed with Revoke.
- **Sanity project members** (the studio's team all have accounts): send the Presentation
  deep link `.../studio/presentation?preview=/vision/<slug>` — draft rendered next to its editor,
  supports in-Studio comments.
- **Sanity's built-in shared-preview toggle** (Presentation URL-bar share menu) also works but is
  short-lived (`SECRET_TTL` = 1h) and project-global — prefer the document action for review links.

How the token links work (`/preview/<token>`):
- **Storage** = a `previewShareLink` doc (managed purely via the data API — NOT a Studio schema)
  holding `{ tokenHash (sha256), docId (bare), createdAt, expiresAt, revokedAt }`. Safe even when
  the prod dataset was world-readable (it is private since 2026-09-30): hash reveals nothing, `docId` is an opaque uuid (no title/path
  leak — the consume route resolves the slug server-side at open time). Raw 256-bit token lives
  only in the URL.
- **Core:** `src/lib/previewShare.ts` (pure, isomorphic, unit-tested: paths, expiry clamp,
  `isShareLinkActive`, `shareLinkUrl`) + `src/lib/previewShare.server.ts` (node:crypto token
  gen/hash, server-only). **Routes:** `/api/preview-share` POST create / GET list / DELETE revoke
  (all `assertStudioOrApiKey` — Studio session via `x-sanity-session` OR `MARKETING_API_KEY`;
  fail-closed 503 without `SANITY_API_WRITE_TOKEN`), and the public `app/preview/[token]/route.ts`
  (validates → `draftMode().enable()` → redirects to the real page `#sanity-preview`; anything
  invalid/expired/revoked → `/preview/invalid`). **Action UI:**
  `src/sanity/actions/previewShareAction.tsx`, wired in `sanity.config.ts` `document.actions`.
- **Clean page = the actual site page in draft mode** (site header/footer, NOT the Studio shell).
  Reuses the `#sanity-preview` DraftModeGuard marker (below) so no login is needed and draft mode
  survives in-tab navigation. Env: needs `SANITY_API_WRITE_TOKEN` (create/revoke) — already on
  Vercel; the clean URL host prefers `MARKETING_PUBLIC_BASE_URL` else the request origin.

Underlying draft-mode plumbing (shared by all three paths): `src/app/api/draft-mode/enable/route.ts`
is a hand-rolled `defineEnableDraftMode` that tags **top-level** redirects with `#sanity-preview`
(skipped when `Sec-Fetch-Dest: iframe`). `DraftModeGuard` promotes that fragment to a **per-tab**
sessionStorage marker (constants in `src/lib/draftPreview.ts` — import, don't re-hardcode) and
keeps draft mode only in marked tabs; any unmarked tab still auto-disables the draft cookie (the
stale-cookie-leak protection). Consequence: browsing the site in a normal tab clears the cookie
globally, so an open preview tab loses drafts on its next reload — re-open the share link to
re-enable. Requires `SANITY_API_READ_TOKEN` or the write token (`previewToken` in
`src/sanity/env.ts`).

Verify (dev server on :3000): `node scripts/verify-preview-share-links.mjs` (token links:
401-unauth, mint, no-login render of the real page, list, revoke→invalid, expired→invalid) and
`node scripts/verify-preview-share.mjs` (the underlying enable-route: previews in a plain tab, no
leak in a fresh tab). Unit: `npx vitest run tests/preview-share.test.ts`.

## Gated internal plan pages: /marketing-plan, /outreach-plan, /action-plan, /audience-brief

Three unlisted, noindexed internal decks, all gated by ONE `MARKETING_PLAN_KEY` (HMAC session
cookie `goinvo_marketing_plan_session`, 8h, minted by `POST /api/marketing/plan-session` with a
hidden allowlisted `next` field). `/marketing-plan` = strategy deck (public-dataset CMS records);
`/outreach-plan` = warm-network brief (private outreach dataset); **`/action-plan` = the
execution plan (built 2026-08-17)** — the 12-week Sep–Nov 2026 plan rendered from LIVE CMS docs:
timeline with phase progress, month calendar (`?month=YYYY-MM`, clamped), next-two-weeks queue,
decision gates, and live-composed supporting documents (per-segment call scripts from real
openers/offers/evidence, email templates, offer one-pagers).

- **Data model:** plan actions are REAL documents. 16 `marketingOperation` docs in the PRIVATE
  outreach dataset (sourceKey prefix `exec-plan-2026q4/`, deterministic `_id`s, phases
  `phase1|phase2|phase3|gate`) + 13 neutral `marketingCalendarItem` docs in production (`_id`
  prefix `mcal-plan2026q4-`, `idea`/`drafting`, `autoPublish:false` — the publish worker can
  never claim them). Mark work done in Studio (Operations board / Calendar) → the page follows.
- **Seed:** `npx tsx scripts/seed-execution-plan.ts` (dry-run default; `--write --confirm
  seed:exec-plan-2026q4`). `createIfNotExists` ONLY — re-runs are no-ops, Studio edits always
  survive, catalog edits do NOT propagate (birth certificate, not a sync source). Catalog:
  `src/lib/marketing/executionPlanSeed.ts`; pure helpers `src/lib/marketing/executionPlan.ts`;
  tests `tests/execution-plan.test.ts` include a **neutrality guard** (production-bound
  titles/briefs must carry no crisis framing / person names / emails — that dataset was
  world-readable until 2026-09-30 and a flip back to public is the rollback; candid framing lives only on the outreach-dataset operations).
- **/audience-brief (built 2026-08-24)** answers WHO WE ACTUALLY HAVE — the other three are
  written around a warm network the CMS does not contain. Renders live from the private
  dataset: segment mix, the named organisations behind each buyer segment, coverage gaps
  (a segment the plan targets but the list cannot support), offers whose price band has no
  numbers, and the open `needsHuman` decisions. Pure helpers + tests:
  `src/lib/marketing/audienceBrief.ts`, `tests/audience-brief.test.ts`.
  Never write `warmth` or `segment` from a domain — a domain proves where someone works,
  never that they know us. Enrichment: `node scripts/enrich-outreach-contacts.mjs [--apply]`,
  which sets `organization` + `researchSuggestedSegment` ONLY. An unambiguous TLD (.edu/.gov)
  is allowed to correct a stored suggestion — a umd.edu contact was sitting in the
  med-device cluster and inflating the very segment the brief flags as unreachable.
- All four pages now set `robots: { index: false, follow: false }`. They were only *unlisted*
  before (absent from the sitemap), which does not stop a crawler that finds the URL.
- **Gotchas fixed 2026-08-17, don't regress:** the session cookie must be `path: '/'` (it was
  `/marketing-plan`, which made every OTHER gated page loop on its gate forever — covered in
  `tests/marketing-plan-session-route.test.ts`); a new gated route must be added to
  `ALLOWED_DESTINATIONS` in the plan-session route; calendar-style CSS grids need
  `repeat(7, minmax(0,1fr))` (bare `1fr` floors at the widest nowrap chip and scrolls the page
  sideways); GROQ `count(*[...].array[])` counts a NULL per doc missing the array — use
  `math::sum(*[...]{"n": count(coalesce(array, []))}.n)`.

## Lead magnet: Clinical AI Pilot Pre-Mortem (started 2026-08-03)

Pipeline-first strategy (approved by the studio): lead magnet before homepage
experiments. **The drafts now live in the CMS, not the repo** (moved 2026-08-17; this repo is
PUBLIC, so unpublished drafts must not be committed here). Three `marketingIdea` documents hold
the byte-exact markdown — `marketingIdea.lead-magnet-premortem-article`,
`…-premortem-worksheet`, `…-package-strategy`. `marketingIdea` is anon-hidden (verified: 23 docs
with a token, 0 without), which is what makes it a safe home for an article whose taxonomy
question is still undecided. The open decisions + citation cautions are also
`marketingOperation` docs under `exec-plan-2026q4/phase2/decision-*` in the private outreach
dataset, so they surface on the Operations board and on /action-plan.
Key facts: ungated article + ungated one-page scorecard, email gate ONLY on the
facilitator's kit; public info + published case studies only (the fix methodology
stays paid); the F1–F8 failure taxonomy is INTERNAL-only strategy content today —
publishing it is an open decision for the studio. Email capture today = third-party
EmailOctopus embeds (`eocampaign1.com`, form id in `src/lib/config.ts`) — blockable,
uninstrumented (zero signup events in GA4 ever); the build plan replaces it with a
first-party `/api/newsletter/subscribe` route (needs `EMAILOCTOPUS_API_KEY`).
Citation cautions: never cite the "KLAS 23%" vendor-blog stat; HIMSS 18% unverified.

## The weekly marketing plan — "This week" (built 2026-08-24)

The suite decides WHAT to do (gap detection + `marketingOperation` board); this decides HOW MUCH
fits in the hours the studio has. **`marketingSettings.weeklyMarketingHours`** (default 4) is the
budget; **`marketingOperation.estimatedMinutes`** is the per-task cost (explicit wins; otherwise
inferred from `kind` in `src/lib/marketing/effort.ts`).

- **Planner:** `src/lib/marketing/weeklyPlan.ts` — pure + unit-tested (`tests/weekly-plan.test.ts`).
  Order: overdue → due this week → undated → future (pulled forward only when hours are spare).
  `survival`/`rebuild` posture promotes outreach. Greedy fill that BACKFILLS (a 3h task never
  starves the week). Decisions always surface but are **capped at 4/week**. Every deferral carries
  a reason; invariant: every operation returns exactly once (item | decision | deferral).
- **Route:** `POST|GET /api/marketing/plan-week` (`?dryRun=1`), `assertStudioWriterOrApiKey`,
  reads the PRIVATE outreach dataset. Idempotent per ISO week via
  `sourceKey: weekly-plan/<YYYY-Www>` — re-planning updates the same doc, never forks the week.
- **AI does NOT budget.** Claude is handed the already-decided plan and only writes the theme +
  rationale; it cannot add/drop/reorder. Missing `ANTHROPIC_API_KEY` = plan still returns, minus
  the narrative.
- **View:** `WeeklyPlanWorkspace.tsx`, first tab of the Home surface. Studio components MUST call
  marketing routes through `authenticatedMarketingRequest` (sends `x-sanity-session`) — a bare
  `fetch` is silently 401'd.
- Two lessons pinned by tests: excluding future-dated work **emptied the week** (the seeded
  quarter is Sep–Nov), and 13 open decisions ate 205 of 240 minutes.

## Marqueta catches ideas floated in Slack (built 2026-08-27)

Projects get proposed in #marketing-bot and then scroll away. Marqueta watches the channel and
puts a proposal on the board — always as a PROPOSAL: `needsReview: true`, one press to bin.

- **Filter is pure, free, and deliberately conservative:** `src/lib/marketing/ideaCapture.ts`
  (`looksLikeAnIdea` — proposal markers, minus status-questions / availability / bare links /
  anything under 25 chars). NO model call, so it runs on every message at zero cost. Missing an
  idea costs nothing (it is still in the channel); capturing chatter costs the board's
  credibility. Tests: `tests/idea-capture.test.ts`.
- **Wiring:** `src/app/api/slack/events/route.ts` handles `SLACK_MARKETING_CHANNEL_ID` FIRST and
  returns, so an idea can never fall through into the visitor-chat/dispute lookups. Thread
  replies are skipped (they are answers to the digest, not new proposals).
- **Reply is IN THREAD** (`chat:write`, no new scope) with *Keep it* / *Not an idea* — a reply
  per idea in the channel would double traffic and get the bot muted.
- **Judge it anywhere:** the Slack thread, the **This week** Studio surface (`Caught in Slack —
  are these ideas?`), or `GET|POST /api/marketing/ideas/review`. Discard marks `dropped`, never
  deletes — deleting lets a Slack redelivery recreate it and loses the record of the miss.
- **Idempotent:** deterministic `_id` = `marketingIdea.slack-<channel>-<ts>`, and a redelivery
  posts no second thread reply. Verified with signed events against the live route.
- `relatedUrl` comes from **`chat.getPermalink`** (`getSlackPermalink` in `src/lib/chat/slack.ts`),
  not a constructed URL — no `SLACK_WORKSPACE_DOMAIN` to configure or get wrong.
### The three reasons she missed the first two real ideas (fixed 2026-08-28)
A teammate posted merch ideas for a town-day event and a finished newsletter draft; Marqueta
caught neither. Three independent causes, all worth remembering:
1. **She was in the wrong room.** She watched `#marketing-bot` (built FOR her, **0 human
   messages ever**) while marketing is discussed elsewhere. `SLACK_MARKETING_CHANNEL_IDS`
   (comma-separated, falls back to the singular var) now lets her sit in several. She also has
   no `channels:read`, so `conversations.list` 500s — she cannot discover channels herself;
   **someone must `/invite @goinvo_website_chat` and give the id.**
2. **The markers were imagined, not observed.** "What about:" over a bulleted list matched
   nothing. Added `what about`, `might be a good`, `any other ideas`, and proposal-by-assertion
   (`inexpensive experiment`, `quick win`). Write markers from real channel text.
3. **A draft is not an idea.** "Next newsletter is for X, here's a draft: >…" has no proposal
   phrasing at all, and filing it on the idea board would throw away the copy. `classifyMessage`
   now returns `idea | draft | none`; a draft becomes a `marketingCalendarItem`
   (`status: drafting`, `autoPublish: false`, `contentDraft` = the blockquote, **no date**).

**She is in `#marketing` as of 2026-09-01, and TALKS ONLY IN HER OWN ROOM.**
`SLACK_MARKETING_CHANNEL_IDS` lists both channel ids (watched; the ids live in the env, not here); `SLACK_MARKETING_CHANNEL_ID`
(#marketing-bot) is where she posts and where she replies in-thread. In a watched human
channel she captures **silently** — reviewed in one batch on **This week** and in the digest.
Why: replaying the filter over **189 real #marketing messages** would have caught 22 things,
of which only ~7 are board-worthy. A bot replying under two-thirds-wrong guesses in a channel
people work in gets muted, and then the third that WAS right is lost too.

**Run the filter over real channel history before trusting it** (`conversations.history` +
`classifyMessage`). Doing so found two substring bugs that examples never would:
`"bul-LETS ON them"` matched `lets ` (a bug report captured as a proposal) and
`"mo-OOO-oore"` matched the availability marker `ooo` (real feedback thrown away as a
holiday notice). Markers are now matched on **word boundaries**, with a trailing plural
allowed (`inexpensive experiments`) but nothing longer, so `we can` is not found inside
`we cannot` — which means the opposite. Both are pinned in `tests/idea-capture.test.ts`.

### Talking TO Marqueta (built 2026-09-01)
She listens silently but ANSWERS when addressed — `Marqueta, <x>` or a mention of her bot user in
any channel she is in, or a DM (see "Marqueta v2" below: a typed "@Marqueta" is not a mention).
Being asked is not noise, so she replies even in a channel where she is otherwise quiet (in-thread
in a channel, plain in a DM).

- **Pure intent parsing:** `src/lib/marketing/marquetaChat.ts` (`parseMarquetaIntent`,
  `addressesMarqueta`, `stripMention`, `marquetaHelpText`). Answers:
  `src/lib/marketing/marquetaChat.server.ts`. Tests: `tests/marqueta-chat.test.ts`.
- **NO model call** — every answer is a lookup she already knows how to do, so a question
  about the runway is answered from the runway record or not at all.
- **Intent order matters:** explicit `capture <x>` beats everything (being told to file
  something is not an invitation to judge it) → availability → question keywords matched
  ANYWHERE but only when the message is not itself a proposal (so "we should review the
  board every week" is filed, not answered) → the shared `classifyMessage`.
- **She knows her own id** via `getSlackBotUserId()` (cached `auth.test`) — no env var to
  paste wrong and no way to go deaf to her own name silently.
- **DMs need a manual Slack step:** add the **`im:history`** scope and subscribe to the
  **`message.im`** event, then reinstall. Mentions in channels need NOTHING new (they arrive
  on `message.channels`, which she already has).

**Burst coalescing:**

**Burst coalescing:** one thought said over four messages is ONE idea. `findBurstToJoin` folds a
follow-on into the same person's unreviewed capture in the same channel within
`BURST_WINDOW_MINUTES` (12) and posts no second thread reply. Only *unreviewed* captures are
joinable — appending to one somebody already judged changes something they signed off.
Both real messages are pinned verbatim as fixtures in `tests/idea-capture.test.ts`.

- **GOTCHA:** there is **no `ideas` Studio view** (`marketingIdea` only renders inside SEO). An
  unknown `?view=` makes the Studio restore the last-opened view from localStorage — the same
  bug that once sent "open the plan" to the Shop. Links point at `view=thisWeek`.

### Marqueta drafts on request, grounded + cited (built 2026-09-02, landed 2026-09-25)

**The grammar is `draft <format>: <topic>`, and the colon is required.** Formats: `outline`
(→`article`), `script` (→`video`), `post` (→`socialPost`), `email` (→`email`). The draft is a
STARTING POINT — filed on the calendar as `drafting` with **no date**, so it can never post itself.

- **Why the colon exists.** Call prep already owns the bare verbs: `^outline`, `script`,
  `draft|write … email|note|message` in `PREP_VERBS`. Generation and prep would otherwise fight
  over the same words, and the loser does not fail — it becomes **unreachable**. Prep never needs
  a colon, so requiring one makes the split total. Generation is checked **before** prep (it is
  the narrower rule; prep's `^draft\s+email` would otherwise swallow the colon forms first).
  `tests/marqueta-trigger-collision.test.ts` pins both directions plus a liveness check that every
  advertised format is reachable — **add a case there before giving either feature a new phrase.**
- **Grounding is the whole point.** The generator only sees VERIFIED `marketingOrgResearch`
  (quotes already confirmed to appear in the page they cite), real case studies and the brand
  voice. Citations are rendered from OUR verified set (`marquetaCitations.ts`), never trusted
  from the model, so a draft cannot invent a source or a stat. Unverified research is a lead,
  labelled "do not repeat as fact"; a `#:~:text=` deep link scrolls to the exact sentence.
- **Pure core:** `marquetaGenerate.ts` (`detectGenerationRequest`, per-format prompts + parse,
  `generatedToCalendarDraft`, `chunkForSlack`), `marquetaCitations.ts` (re-exports the one
  `escapeSlackText` from `slackText`). Server: `marquetaGenerate.server.ts`. Card:
  `buildGenerationResultBlocks` in `slackDelegation.ts`, which reuses the **same discard action
  and value shape** as `buildDraftCaptureBlocks`, so one handler bins both kinds of draft.
- **Slack timing:** slow (a model call), so the events route acks immediately and does the work
  behind `after()` (`maxDuration = 120`). Idempotent on redelivery via `draftDocIdForMessage`.
- **Headless twin:** `POST /api/marketing/generate` runs the same core, fail-closed without
  `ANTHROPIC_API_KEY`. No new Slack scope.

### Marqueta suggests what to make (built 2026-10-02)

`Marqueta, suggest from our work` · `suggest from the field` · `suggest: <brief>` (attach or link
documents for detail). A bare `suggest` gets a three-line menu, so nothing is spent on a guess.
Up to 5 suggestions per card, each with **Draft it** (runs the same drafter as `draft <format>:`,
in the thread) and **Save as idea** (→ `marketingIdea`, `needsReview: false`; reversed by the
existing *Not an idea*).

- **Anchoring is enforced, not requested.** The model sees our work and research only as ids
  (W1/R1/D1), never URLs; links are drawn from our records afterwards. A `field` source survives
  only if `web_search` actually returned that URL (`comparableUrl`). A work/field suggestion left
  with no real anchor is DROPPED and counted on the card. Tests: `tests/marqueta-suggest.test.ts`
  (each guard falsified once to prove it fires).
- **Idea and draft keys differ** (`-s<i>` vs `-d<i>` on the card ts): the shared discard tries
  the idea id first, so a shared key made "Not for the calendar" bin the saved idea.
  `withJudgement` now redraws the PRESSED row (it used to take the first judged row in the message).
- **Documents:** links are read from the RAW event text (`decodeSlackText` reduces
  `<url|label>` to the label). Google Docs/Slides are read via their plain-text export (must be
  shared "anyone with the link"). PDFs go to Claude as native document blocks
  (`generateClaudeText({ pdfs })`). Every fetch passes `isFetchableUrl` on EVERY redirect hop.
  Unreadable documents are named on the card with the reason.
- **Slack attachments need `files:read`** (not granted; add it and reinstall). Without it Slack
  answers with its sign-in page, which is detected and reported as "I need files:read".
  Attachments arrive as `subtype: file_share`; only the Marqueta-addressed path accepts them.
- **Gate:** suggestions AND drafting now go through `marquetaWorkRefusal` (team-only, and only in
  her rooms or a DM). Drafting used to skip it, despite citing private research.
- Code: `marquetaSuggest.ts` (pure), `marquetaSuggest.server.ts`, `marquetaDraftDelivery.server.ts`
  (the shared draft → calendar → card path), `buildSuggestionBlocks`/`redrawSuggestion` in
  `slackDelegation.ts`. Headless twin: `POST /api/marketing/suggest`
  (`{source, details?, documents?: [{name,text}|{name,pdfBase64}|{url}]}`, 4 MB body cap).
  `field` takes ~80s; the events route `maxDuration` is 300.

### Marqueta as strategist — intent, terrain, sitrep (slice 1 built 2026-10-05)

The owner asked for a "general": survey the terrain, decide where to focus while covering the flank,
plan backwards from goals, recommend — and take pushback. Three slices; **slice 1 = intent + terrain
+ sitrep** (slice 2: allocation into the weekly planner + a recorded pushback loop + more blind spots;
slice 3: backwards plan with decision points + a watch list).

- **Intent** (`strategyIntent.ts` pure, `.server` reads/writes): one end state, ≤3 objectives, each
  with ONE measure + target + date + early signs; what we won't do; limits; assumptions with check
  dates. She drafts, people approve. **Approval follows Team permissions** (below: anyone under
  `equal`, named approvers under `byRole`), checked with the presser's verified
  Slack identity AND the card's version (a press on a redrafted card is refused as stale). An
  objective without measure/target/date cannot be approved. Every version kept in `history`.
  Over HTTP, `approve` needs `MARKETING_API_KEY` (a Studio session can't prove who `by` is).
- **The goals are DATA, never code.** First draft: `npx tsx scripts/seed-strategy-intent.ts --notes
  <file OUTSIDE the repo> --by <name> --write` (refuses a notes file inside the repo). The notes
  live only in the private record (`contextNotes`).
- **Terrain** (`terrainRecon.ts` pure, `.server` runs, `terrainScan.server.ts` reads): Sunday
  22:00 UTC cron → `/api/marketing/strategy/recon` (CRON_SECRET; `?dryRun=1`). Keyless sources:
  openFDA "use error" reports, App Store 1–2★ reviews of patient apps, HN comments, PubMed titles,
  plus Claude `web_search`. **Reddit's API is NOT called**: its terms make business monitoring
  commercial (manual contract); Reddit threads arrive via web search. Bluesky search needs auth.
  Rules (tests + falsified once): a web finding survives only if search returned its URL (dropped
  ones counted); quotes shown only once found in the fetched page; pains point at signal ids
  (invented ids → nothing; no signal → pain dropped); "opening" needs our work behind it; a signal
  seen in an earlier scan is not recounted; trends are arithmetic (`painTrend`: rising needs ×1.5
  AND +2). One record per ISO week keyed to the week it INFORMS (Sunday run → Monday's week).
- **openFDA gotchas:** data lags 6+ weeks (nothing received in the last 30 days is published), so
  the window is 75 days with dedupe; a search with no matches is **HTTP 404** = empty, not failure.
- **Time budget:** a real run took 161 s (route maxDuration 300). The model is capped at 8 web
  quotes + 8 pains — uncapped, 15 quotes overflowed 6k output tokens and the run took 262 s.
  Quote checks run together under one 25 s deadline (late pages stay unverified, never dropped).
- **Untrusted text:** complaints and pages are written by strangers; both prompts say to treat them
  as data. Links in the sitrep come only from records (`noUrls` strips any the model writes).
- **Reads are writer-only:** `GET /api/marketing/strategy/intent` needs a Studio WRITER or the API
  key (private data read with the write token), like the other outreach reads.
- **Sitrep** (`sitrep.ts`): BLIND SPOTS are rules over records (draft intent, unmeasured or stale
  objective, lapsed assumption, failed source, rising pain on our flank); SEE / RECOMMEND / WATCH
  come from the model, each recommendation tagged with what it serves (objective key | flank |
  reserve). No model → a rules version that says so. Stored on the scan; Monday's digest shows 3
  lines under the week line; a scan older than 8 days says so instead.
- **Slack:** `Marqueta, sitrep` · `terrain` · `intent` (stored-record lookups, gated to her rooms +
  team) · `draft our intent` (model, behind `after()`). Intent card: **Approve** (green, only when
  allowed and unblocked) · **Change…** (form → she redrafts with your words → new DRAFT version).
- **Watchdog:** `marketingHeartbeat.recon`; `check-heartbeat.mjs` fails on never-ran/failed/stale,
  warns only when some sources failed. Both new types are in `INTERNAL_MARKETING_TYPES`.

### Team permissions — everyone has the principals' permissions (built 2026-10-05)

The owner's call: GoInvo is small, so **everyone on the team has the same permissions as the
principals**. It is a setting, `marketingSettings.teamAccess` (Settings → Business → Team
permissions; pure rules in `teamAccess.ts`, cached server read in `teamAccess.server.ts`, Studio
hook `useTeamAccess`):

- `equal` (DEFAULT): any PERSON on the Sanity project passes `assertStudioWriterOrApiKey`, gets the
  Outreach session cookie and the Outreach screen's actions, whatever their Sanity role; anyone can
  approve the intent. `byRole`: the old rule (administrator/developer/editor) + named approvers.
- **People only, in both modes.** An API token also answers `users/me` and can carry a role, so a
  role alone never proves a person: `users/me` must show a sign-in provider + email
  (`provider: "sanity-token"` = robot) and the ACL must say `isRobot: false`. Server-to-server
  callers use `MARKETING_API_KEY`. `assertStudioOrApiKey` refuses tokens too.
- An unreadable setting is the STRICTER rule (`STRICT_TEAM_ACCESS`), never the wider one.
- Unchanged, and it applies to the principals too: Slack guests / other workspaces are refused, and
  Marqueta keeps money, outreach and strategy talk to her own channels + DMs (a channel can hold
  outsiders; she has no `channels:read` to check).
- Tests: `tests/team-access.test.ts` + the security-boundary and outreach-session suites
  (fixtures model a PERSON explicitly).

## The weekly tick — the suite finally runs on its own (built 2026-09-02)

Nothing was ever scheduled. The planner, digest, runway check-in, identity prompt and
unjudged-idea nudge were all built and **none had ever fired by itself** — the dataset held
exactly 2 `weekly-plan/*` records, both from a human calling the route by hand.

- **`/api/marketing/tick`** (`vercel.json` cron, Mondays `0 13 * * 1` = 9am EDT). Plans the week,
  **verifies the week actually persisted by querying for `weekly-plan/<ISO week>`**, then posts the
  digest. Auth is `CRON_SECRET` ONLY — not the Studio session auth, since it writes the week and
  posts to a channel of colleagues.
- **`GET /api/marketing/plan-week` is hardcoded `dryRun`** (`route.ts:128-130`, `handle(request, true)`)
  so the Studio can read safely. **Vercel crons issue GET**, so a cron pointed straight at it would
  compute the week, return 200 and persist NOTHING. The tick POSTs instead. Do not "fix" the GET.
- **Liveness is the point, not the schedule.** `src/lib/marketing/heartbeat.ts` +
  `marketingHeartbeat` doc record what each run DID; `heartbeatHealth` separates never-ran /
  ran-and-failed / stale (collapsing them is how a dead job looks healthy) and `tickDidSomething`
  asks whether anything actually changed. Ask her in Slack: **`Marqueta, tick`**.
- **Step counts are DATA, not prose.** The first `tickDidSomething` regex-matched `detail` for a
  non-zero digit and found the YEAR in `"0 item(s) planned for 2026-W36"` — an inert run reporting
  itself productive, which is the exact bug the feature exists to catch. Tests: `tests/heartbeat.test.ts`.
- **The tick calls its OWN origin, never `MARKETING_PUBLIC_BASE_URL`.** That var is
  `https://www.goinvo.com` in every environment including a laptop, so the first local dry run
  drove PRODUCTION (it only surfaced as a 401 because the local key differs). With matching keys a
  test run would have planned the real week and posted to the team's Slack.
- Digest accepts `{ planRecorded }` and says out loud when the plan did not save, rather than
  presenting the raw board as though it were a planned week.
- **Needs on Vercel:** `CRON_SECRET` and `MARKETING_API_KEY` (the tick calls the other routes with it).
### Domain expiry — free, keyless, no model (built 2026-09-02)
A domain renewal once came close to lapsing without warning (renewed in time; now 2027-09-03).
A lapsed domain takes the site, client email and every scheduled job down together.

- **RDAP, not WHOIS**: the registries' own JSON API. No key, no account, no vendor, no LLM — an
  expiry date is a fact to read, not a judgement. `src/lib/marketing/domainWatch.ts` (pure) +
  `domainWatch.server.ts` (fetch, never throws). Tests: `tests/domain-watch.test.ts`.
- Straight to the registry per TLD (`rdap.verisign.com` for com/net,
  `rdap.publicinterestregistry.org` for org); `rdap.org` only as fallback for other TLDs.
- **Tiered and SILENT by default**: nothing until 60 days out, then notice / warning (30) /
  urgent (7) / expired. Both domains currently read `ok`, so the digest says nothing.
- **A failed lookup is `unknown`, never `ok`** — a silently-failing check is indistinguishable
  from a healthy domain, which is the exact failure being prevented.
- **Urgent fails the tick on purpose**, so the GitHub watchdog emails rather than leaving it in a
  Slack line people scroll past.
- Watch list: `MARKETING_WATCHED_DOMAINS` (defaults `goinvo.com,determinantsofhealth.org`).
- **The real killer is auto-renew succeeding against an expired card** — the urgent copy says so.

- **Watchdog lives OUTSIDE Vercel:** `.github/workflows/marketing-heartbeat.yml` runs
  `npm run check:heartbeat` on Tuesdays and exits non-zero when the tick never ran / failed /
  went stale, so GitHub emails somebody. A watchdog inside the tick shares its failure domain and
  is decoration. Needs repo secrets `NEXT_PUBLIC_SANITY_PROJECT_ID` + `SANITY_API_READ_TOKEN`.
  It correctly FAILS today, because nothing is scheduled in production yet.

## Marqueta v2 — outreach-first, and she runs the week (built 2026-09-24)

Outreach is the priority and cold calling is stressful, so Marqueta now preps calls on request,
logs them from Slack, checks in on Thursdays, and ASKS (never assigns) people to take work. Still
**no model call anywhere in Marqueta**: everything is composed from reviewed records + fixed copy.

**Addressing her:** start a message with `Marqueta,` (or `Marqueta:`), or mention her real bot user
(`@goinvo_website_chat`). She posts as "Marqueta" per message, so a typed "@Marqueta" is plain text
and never reaches her. In copy she names herself with `marquetaHandle(botUserId)` / hints with
`askMarqueta('my calls')` → `` `Marqueta, my calls` `` — never the literal "@Marqueta".

What she does (pure module → server module):
- **Call prep** `Marqueta, prep Jane Doe at MGB` · `my calls` — `callPrep.ts` / `callPrep.server.ts`.
  First message: header (`Call prep:` / `Meeting prep:` / `Email first:` / `Hold off:`), who, the
  10-second cheat sheet (say / ask / if no / exit), the action row (`Log it…` · Add · Open Outreach),
  why now (VERIFIED research quote only), questions, "if they say…". Thread: offer, voicemail, email
  draft, background. An unreviewed `callBrief`/`suggestedOpener` is background, never "say this".
  Somebody not on file is the COMMON case (the warm network is not in the CMS): the outline uses only
  the typed words, a typed "met him at HIMSS" counts as knowing them, and *Add <Name> to outreach*
  creates `marketingContact.slack-<hash>` (never infers email/phone/warmth/segment).
- **Logging calls** — the `Log it…` modal, or `Marqueta, called Jane at MGB, left a voicemail`:
  exactly one contact + a guessable outcome logs at once with *Undo*; two matches → one `Log …`
  button each; a log that would move a contact DOWN (`needsConfirmation`) always goes through the
  prefilled form. `callLog.ts` is the single definition of a logged touch — the Studio's `saveLog`
  calls `buildContactLogWrite` too. `won` is absorbing; interaction `_key` = `slack-<view id>` makes a
  resubmit a no-op; the Slack path rolls weekend follow-ups to Monday.
- **Follow-ups stay on the contact** (`followUpAt`); `followUps.ts` reads them live. plan-week reserves
  `min(15m × due, 40% of budget)` for them (`reservedMinutes`) instead of minting tasks.
- **Thursday check-in** — `/api/marketing/checkin` (`vercel.json` `0 14 * * 4`, CRON_SECRET via
  `cronAuth.ts`, `?dryRun=1`, `?force=1`). Scope: owned work that is overdue, due by end of next week,
  or working/blocked. Each person @-mentioned once, fitted to 45 phone lines (`checkInPhoneLines`).
  Cards: Done · Stuck… · Hand back; Unstuck on stuck; Keep — next week / Drop it on work slipping ≥14
  days; Reopen on done/dropped. No "still on it" button — silence means still on it. An empty week
  still posts one line (silence looks like a dead job). **Claim-before-post** on
  `marketingHeartbeat.checkin` (`ifRevisionId`); the Monday digest claims `marketingHeartbeat.digest`
  the same way. The GitHub watchdog checks the check-in doc with stale/failed rules only.
- **The Monday plan** — blocks only (no attachments: Slack draws attachments BELOW every block, which
  put the first take button ~100 phone lines down). Order: header · week line · warnings · last week ·
  *Needs an owner* (asks first) · *Decisions waiting* · *Outreach this week* · money and direction ·
  ideas · setup · hint · footer actions LAST. The tick passes `plan: {itemIds, decisionIds, …}` so the
  digest shows the same week This week shows; without it, it says it is the open board. Over 50 blocks,
  whole groups give way (follow-ups, call sheet, asked twice, away, decisions), each leaving a count.
  A needsHuman task is a DECISION to the planner only when `isDecisionTask` says so — a "Not me" task
  is unowned work (it lost the 4 decision slots to the seeded gates and vanished from every Monday);
  decisions sort this-week-first, then priority, then overdue, and the digest still shows a passed-on
  task the plan did not fit. The last-week line carries no follow-ups ("Outreach this week" owns them).
- **Asks, not assignments** (`ownerAsk.ts`) — one mapped, available person per unclaimed task, in the
  TOP-LEVEL blocks and `text` (mentions inside attachments don't reliably notify). Never the same
  person twice (`askHistory` with `week` + `kind`); after two asks → *Drop it*. No capacity claims
  about colleagues. "Not me" = `decline` → `passOnTask` (records a pass); "Hand back" =
  `taskHandBack` → `handBackTask` (clears owner, records nothing) — one label, one action, always.
- **Money and direction** (`strategyCheck.ts`) — one question at a time in `mq_money_*` blocks:
  the runway check-in first, then "does the plan still fit". The strategy review is due every
  `RUNWAY_STALE_DAYS` and IMMEDIATELY when the runway moves the studio into a different posture;
  *Needs a rethink* files one urgent dated decision on This week. A new win makes the runway check-in
  ask whether it extended the runway. `runway` (with pipeline), `strategy`, `pipeline` answer in Slack.
- **Conversation ladder** (`parseMarquetaIntent`): acknowledgement → SILENCE ("thanks!") · greeting
  → 3 lines · help (short) · prep · log · signed · time-off question · availability · proposal ·
  contact · topics · unknown → suggest a command, never run a guess. Work answers only in her own rooms
  or a DM. Time off is written only from a first-person statement with readable dates, via the same
  safe write as the Monday button, with Undo ("is a teammate away next week?" writes nothing).

**The message design system is code:** `src/lib/marketing/marquetaStyle.ts` — `LABEL` (every button
label), `VIEW_TITLE` (Studio tab names), `formatSlackDay` ("Mon 21 Sep", New York time, never ISO),
`countLabel` (never "(s)"), `stateNote`, `errorLine`, `askMarqueta`, `slackReadable` (for stored log
text shown in Slack). Rules: ≤1 green button per card and it is leftmost (never green for taking over,
confirming a number, or dropping); ≤3 buttons per card; a label ending "…" opens a form; every press
redraws its OWN block in place with a state note and the reversing button; ephemeral only for errors
and private details. One task card everywhere: `buildTaskCard(mode: 'plan'|'mine')`; status words from
`taskStatusWords` (shared with the Studio pill).

**CI guards (these fail the build — keep them green, don't loosen them):**
- `tests/marqueta-style.test.ts` — a hand-typed or retired button label, or "the board" in Slack copy.
- `tests/marqueta-wiring.test.ts` — every emitted `action_id` has a handler whose value reader matches
  the encoder; every modal is routed by `callback_id` above the answer-form catch-all; every Studio
  landing param is read. **Adding a button:** id in `MARQUETA_ACTION`/`MARKETING_ACTION`, an explicit
  handler in the interactions route, and a `VALUE_READER` entry in that test. The route now REFUSES an
  unknown `MARKETING_ACTION` id (it used to treat it as "Not me").
- `tests/slack-delegation.test.ts` — one label never maps to two action ids.
- Every Block Kit builder's tests run `expectValidSlackBlocks` / `expectValidSlackModal`
  (`tests/support/slackBlocks.ts`) — Slack rejects a whole message for one empty text object.

Rules that each cost a review round to learn:
- **Slack text in/out goes through `slackText.ts`.** Inbound is escaped (`AT&amp;T`,
  `<mailto:…|…>`, a pasted quote arrives as `&gt;`) — decode BEFORE parsing or capture. Outbound record
  text is escaped before mrkdwn, clipped after escaping, never cut inside `<…>`.
- **Status writes use `buildOperationStatusPatch`** (operations.ts) — the operations route's transition
  rules and completedAt bookkeeping. Unstuck clears `blocker` (the planner defers anything with one).
- **A presser's board name is `resolvePresserName`/`resolveOwnerName`** (linked identity first); a
  namesake linked to a different Slack id resolves to `'Someone'`, and every write refuses `'Someone'`.
  A write that files something UNDER the name (Take, Add to outreach, Log it) uses
  `resolveOwnerNameForWrite`: an unlinked display name the team list does not know is `'Someone'` too
  (a full Slack display name became an owner nobody could hand back once the person linked under their first name).
- **`MARKETING_TEAM_NAMES`** (set on Vercel; unset or empty = board owners only) is who the
  Monday setup offers. It used to offer only names that owned open work, so a teammate with none could
  never link — and only linked people are ever asked. The Studio desk's owner select offers every
  team page by first name for the same reason.
- **A redraw rewrites the WHOLE message**, so two presses that both read before either writes lose one
  card. After every redraw (and on a press that changed nothing) `settleTaskCards` re-reads the message
  once and redraws any card whose drawn owner/status disagrees with its record (`refreshStaleTaskCards`).
  The money group has no record to compare with; its next press redraws it.
- **An away cover takes only while the owner is away TODAY** (`absencesOn`); the legacy "Take it
  over" passes `takeOverFrom`, never `coverFor`.
- **Undated operations have no `dueAt`** (a stored `""` falls out of GROQ date filters and sorts
  first); queries still treat `""` as undated for older records.
- **`getOutreachClient()`** (pinned OUTREACH_DATASET, `perspective: 'published'`) for contacts,
  operations, availability and heartbeat docs — not the router, whose escape hatch can point at the
  public dataset.
- **Every Marqueta button is team-only**: guests, Slack Connect users (other `team_id`, `is_stranger`)
  and failed profile lookups are refused before anything is read. Contact email/phone go only to the
  requester (ephemeral) or inline in a DM. No buttons in ephemeral messages, ever.
- **view_submission has no response_url.** Modals carry channel + thread (+ message ts) in
  `private_metadata` and confirm/redraw via `chat.postMessage`/`chat.update`. Redraws re-read the live
  message (`conversations.history`/`replies`) rather than trusting the press-time snapshot.
- **No Sanity read before `views.open`** — trigger_id lives ~3s; labels come from the button value or
  the clicked blocks.
- `slackDelegation.ts` must never import `weeklyCheckIn.ts` (load-order cycle).

**Studio landings** (`marketingTool.tsx`): `?contact=&action=prep|log`, `?owner=`, `?focus=caught|
followUps|decisions` are read once and stripped (keeping `window.history.state`); `?task=` stays for
`TaskFocusBanner`, which can now act (Done / Stuck / Unstuck / Reopen / answer a decision). This week
shows follow-ups, the reserved time, the pulse sentence and the runway line; the desk's owner is
`ownerName` (the name Slack writes) and a Studio owner change clears `ownerSlackUserId`; weekly-plan
records are filtered with `isWeeklyPlanRecord`. The Studio money nudge never writes `setAt` — only the
explicit "Override the runway" select does (writing it used to make a stale bin beat the runway). The
Outreach landing opens the contact with the same outline (`CallOutlinePanel`) and the same outcome
chips; the browser e2e clicks `Log it for <name>` by that name (`scripts/test-marketing-principal-e2e.ts`).

**Manual Slack steps (no new scopes):**
1. Everyone who owns marketing tasks must JOIN #marketing-bot — a mention of a non-member notifies
   nobody and Slack reports no error, so asks and check-ins fail silently.
2. Optional, recommended: rename the app's display name to **Marqueta** (App Home) so `@Marqueta`
   becomes a real mention. Only after the website chat and shop set their own per-message names, or
   their posts will say "Marqueta" too.
3. DMs need `im:history` + the `message.im` event (reinstall) AND App Home → Messages Tab → allow
   messages; then set `SLACK_MARQUETA_DMS=1` so help mentions DMs. Without it, contact details arrive
   as a message only the requester can see.

**Gallery harness:** a before/after renderer of every message runs the REAL routes against an
in-memory dataset (groq-js) and a fake Slack workspace with signed requests. It found bugs unit tests
missed (the `&gt;` draft miss, blocked tasks invisible on Monday, weekend follow-ups) — rerun it when
changing message shapes (it lived in the session scratchpad; see the PR for how it was built).

## Runway — the number the whole strategy is derived from (built 2026-08-27)

The financial posture used to be a hand-picked bin with a timestamp. A bin does
not decay: once set, it would read the same a year later. So the stored
fact is now a DATE — the last day the studio is confident it can pay for — and the bin is
COMPUTED from it. The current figure lives only in the private outreach dataset, never in this repo.

- **Pure core:** `src/lib/marketing/runway.ts` — `monthsOfRunway`, `postureForRunwayMonths`
  (bounds come from `maxMonths` on the bins in `financialPosture.ts`, one source),
  `resolveRunwayPosture`, `runwayCheckIn`, `applyCommitment`, `describeRunway`. Tests:
  `tests/runway.test.ts`.
- **Recency decides.** A hand-set bin newer than the runway confirmation WINS (someone knows
  something the date does not); a runway confirmed later wins instead. They never silently
  disagree — `resolved.disagreement` says which was used and why, and the digest shows it.
- **Signed work EXTENDS, never replaces.** N months signed against a runway already reaching
  month M means month M+N, not today+N — `applyCommitment`, tested. If the runway has
  already run out it extends from today instead (signed money cannot buy back spent months).
- **Storage:** `runway` object on the `marketingFinancialPosture` doc in the PRIVATE outreach
  dataset. Server helpers `runway.server.ts`; every write stamps `confirmedAt`, which is the
  entire mechanism behind the check-in.
- **Inputs:** `npx tsx scripts/set-runway.ts [--months N|--until DATE|--confirm|--signed "X" --months N]`
  (no args = read); `GET|POST /api/marketing/runway` (`confirm`/`set`/`signed`); and in Slack
  the digest's **Runway** card — *Still right* / *We signed something* / *It has changed*.
- **Consumers wired:** `plan-week` and `assist` now resolve through the runway instead of
  reading `.posture` raw, so the plan tightens on its own as the date approaches.

### GOTCHA that cost a real leak: an unlisted type writes to the PUBLIC dataset
`getMarketingWriteClientFor(type)` → `clientForType` **passes any type not in
`INTERNAL_MARKETING_TYPES` straight through to the public dataset and reports success.**
`marketingTeamAvailability` and `marketingFinancialPosture` were both missing. Consequence:
pressing "I'm away" in Slack wrote to **production** while the digest read **outreach** — the
change silently did nothing — and it put a colleague's name + Slack id in the world-readable
dataset (one real record, found and removed 2026-08-27). Both types are now listed, with
guards in `tests/dataset-routing.test.ts` including one asserting availability routes to the
same dataset the digest reads. **When adding any `marketing*` type, add it to the router in
the same commit.**

## Marketing CMS (the "marketing tool")

- Custom Sanity Studio tool: `src/sanity/tools/marketingTool.tsx`, at `/studio` → **Marketing**.
- The content **calendar** = `marketingCalendarItem` documents, placed on the grid by their
  `publishAt`. Schema: `src/sanity/schemas/marketingCalendarItem.ts` (status =
  idea/drafting/review/scheduled/published/canceled; `contentType`; `channel` + `channelRef`;
  `brief`; `contentDraft`; `draftFrames`; funnel/audience/pillar/proof/cta references).
- Already seeded in the **production** dataset: 7 channels, 5 audience profiles, 7 message
  pillars, 12 proof points, 3 CTAs, and a June 2026 demo month (`_id` prefix
  `mcal-june2026-*`, `utmCampaign june2026-*` — easy to find/bulk-remove).
- Content creation currently goes through the Sanity write client (`createDocument`/`patch`),
  same as the Studio forms. **REST endpoints under `/api/marketing/` that mirror the UI's
  writes (for testability) are in progress** — see the audit/endpoint work.

### GA4 Measurement Protocol forward for A/B events (recovers blocker loss)

The homepage A/B experiment events reach GA4 even when the client GA tag is blocked.
The first-party beacon already delivers ~100% of experiment events server-side to
`/api/marketing/analytics/collect`; GA4's client gtag only delivers ~5% (ad/tracking
blockers). The `/collect` route re-sends each **event** to GA4 via the **Measurement
Protocol** to recover the rest.

- Lib: `src/lib/marketing/ga4MeasurementProtocol.ts` —
  `sendGa4MpEvents(clientId, events)` POSTs `{ client_id, events }` to
  `https://www.google-analytics.com/mp/collect?measurement_id=<id>&api_secret=<secret>`.
  Reads `GA4_MP_API_SECRET` + `GA4_MEASUREMENT_ID` (default `G-P00K4KL2Y9`). **INERT
  until `GA4_MP_API_SECRET` is set** (returns false, forwards nothing — no errors).
  Best-effort: short timeout, swallows errors, never throws. Injects
  `engagement_time_msec: 1` per event so hits land as engaged sessions.
- **No double-count:** in `src/lib/analytics.ts`, `trackEvent` skips `window.gtag('event', …)`
  when `experimentContext` is set (those go to GA4 via MP only). Non-experiment events still
  use gtag (GA's normal role); the `gtag('set','user_properties', …)` call is kept.
- **client_id:** the client adds `ga_client_id` to BOTH experiment beacons (event +
  engagement). It is derived from the `_ga` cookie (`GA1.<n>.<clientId>` → last two
  dot-segments), falling back to the `goinvo_marketing_visitor_id` cookie when `_ga` is
  absent (blocked visitors). A `ga_session_id` from `_ga_<container>` is added when readily
  available. Only the engagement beacon is **not** forwarded to GA4 (stays first-party).
- **Env:** `GA4_MP_API_SECRET` (GA4 Admin → Data streams → web stream → Measurement Protocol
  API secrets) and optional `GA4_MEASUREMENT_ID`. Set in `.env.local` and on Vercel; the
  feature is inert until the secret exists. Privacy: only experiment dimensions + the GA
  client_id the visitor's own GA cookie already holds — no new identifiers.

## Website chat instant replies (built 2026-11-10)

The visitor chat answers three things on its own, before a person: a bare hello ("Hi",
"Testing", "What's up, chat?") is greeted back once; "how do I cite X" asks for a format
(APA / MLA / Chicago / Harvard / AMA / Vancouver / BibTeX) and formats it; "can I use / share /
print this, what license" shows a table of what the piece's license allows, the rows the
visitor asked about first and highlighted. No model call — every answer is a lookup.

- **Licenses are never inferred.** They come only from `PIECE_RIGHTS` in
  `src/lib/chat/pieceRights.ts`, each entry quoting where GoInvo states it (page, repo or CMS
  article). A page-sourced quote must literally appear in the page file
  (`tests/chat-presets.test.ts`). An unlisted piece gets "I couldn't find a license stated for
  it" and stays waiting on a person. Do NOT scrape license sentences: the Primary Self-Care
  page names CC licenses that belong to the third-party models it cites.
- **Citations** take title/authors/date from the CMS (`feature`/`caseStudy` by slug); a
  `PIECE_RIGHTS` entry overrides where the publisher's own citation differs (Determinants of
  Health: the repo README's suggested citation says 2019, the CMS card Apr.2020).
- **Code:** pure `src/lib/chat/presets.ts` (detection, cards) + `citation.ts`; server
  `presets.server.ts` (`planPresetReply`, piece resolution); card UI
  `src/components/chat/ChatPresetCard.tsx`. Stored on the thread as `fallbackKind: 'preset'`
  + `presetKind` + `presetCard` (JSON). Route-level liveness: `tests/chat-presets-route.test.ts`.
- **The team still sees everything:** each instant reply posts an "Answered automatically" bot
  note in the conversation's Slack thread (bot posts are skipped when Slack replies are copied
  back to the visitor). A visitor's format pick is posted without the channel ping.
- A preset is not a person: it never suppresses a greeting check or counts as "the team
  replied", and the "nobody has responded" clock starts at the first visitor message after the
  last preset answer (`firstUnansweredVisitorMessage`).
- **Gotchas found in the browser, not the unit tests:** the create route REWRITES `messages`
  once Slack answers, so the preset must ride in that array too (falsified in the route test);
  and the 3s poll can draw a card while the reply that produced it is still in flight — a chip
  disabled "while submitting" then silently swallowed the press. Chips lock per card after
  their own press and queue behind an in-flight reply (`.audit`-style reproduction: hold the
  POST response with CDP `Fetch` at the Response stage, press a chip on the polled card).
- **Testing locally writes real `chatThread` docs and posts to the team's Slack.** Start the
  server with `SLACK_BOT_TOKEN= SLACK_CHAT_CHANNEL_ID= SLACK_CHANNEL_ID=` and delete the
  threads afterwards (filter on `source.pageUrl` = your localhost origin). In a worktree with a
  junctioned `node_modules`, Turbopack refuses to start; `next dev --webpack` works.

## Key checks & scripts

- `npm run check:charts` — chart-label alignment (catches dead-CSS / label-drift regressions).
- `node scripts/page-visual-audit.mjs <url> <out.png>` — HTTP status, overflow, broken images, screenshot.
- `.audit/legacy-features/<slug>-legacy.png` — Gatsby reference screenshots for migration fidelity.
- `node scripts/studio-screenshot.mjs ...` — authenticated Studio screenshots (above).
- `node scripts/check-cms-links.mjs [--fix] [--external]` — every link stored in Sanity;
  relative hrefs (`../x/`) are always a latent 404 because they resolve against page depth.
- `node scripts/check-shop-button-fit.mjs --base <url>` — storefront controls whose text
  outgrows its box. Page-level overflow checks miss this: the document doesn't scroll
  sideways, a single grid cell just spills past its edge.
- `node scripts/check-disrupt-heroes.mjs --base <url>` — proves the Disrupt heroes actually
  paint by reading back rendered pixels. `naturalWidth > 0` passed the whole time they were
  invisible white voids.
- `node scripts/recover-old-assets.mjs --list <file> --apply` — pull missing legacy assets
  from the public 2018 S3 bucket (see the top of this file).
- `python scripts/compress-poster-pdfs.py --src <dir> --out public/pdf/vision/posters` —
  flatten oversized poster PDFs; rejects any rebuild that drifts from the original per pixel.

- `node scripts/check-list-markers.mjs --base <url>` — every sitemap route, for list items
  painting TWO markers or none. Distinguishes a deliberate `list-style: none` from Tailwind
  preflight's by looking for an author rule that NAMES the list.
- `node scripts/scope-page-css.mjs --file <css> --scope <class> --write` — confine a ported
  legacy stylesheet to its page. Refuses to write if the rule count changes.
- `npx vitest run tests/page-css-scoping.test.ts` — fails if any page stylesheet uses a
  selector that doesn't start with a class/id.
- `node scripts/check-hidden-until-hydration.mjs [--base <url>] [route ...]` — renders each
  route with JavaScript off and on at a phone viewport; fails on first-screen content the
  server HTML ships invisible (framer-motion `initial={{ opacity: 0 }}`, CSS reveals) and on
  a heading that jumps once JS runs (a hero inserted by an effect). Both cost LCP/CLS for
  real visitors. Scroll reveals go through `src/lib/useScrollReveal.ts`, which keeps
  first-screen content visible from the server; don't hand-roll a new `initial` opacity 0.

- `node scripts/verify-card-transitions.mjs` (dev server on :3111, or `BASE=`) — chaos suite for the
  card → case-study transition (double click, Back/links mid-morph, Forward, rapid history, modifier
  clicks, keyboard, reduced motion, the live work grid, plain header navigation). Run it after ANY
  change to `PageTransitionContext`, `CardTransitionOverlay` or `TransitionLayout`.

### The card transition is a state machine (built 2026-11-06)
`src/context/PageTransitionContext.tsx` — pure `transitionReducer` (unit tests:
`tests/page-transition-machine.test.ts`): `idle → collapsing → navigating → open → idle`, and
`idle → closing → idle` for the reverse morph on Back. Every timed step carries its run's token; stale
steps are no-ops. Same-page Back and any link clicked mid-morph CANCEL (the newer request wins). The run
remembers `scrollY`; Back restores it before the hero shrinks into its card (it used to drop you at the
top of /work). Focus goes to the case study's h1 on arrival and back to the opening link on return.
Reduced motion: the machine runs with no delays and draws nothing. `data-transition-phase` exposes the
phase for tests. Gotchas: a timer must never outlive its phase (the scrim's did, leaving a white sheet
over the case study); during a standard page swap there is a moment with NO `<main>`, so any "page
settled" check must hold for a few hundred ms on the expected path, not pass on the first true.

**Prototype headers (2026-11-06).** `src/lib/prototypeHeaders.ts` maps a case-study slug to a
prototype (Clinical, Prior Auth, Ipsos Facto). That case study's header is then a full-width band in
the design's canvas colour with the design fitted inside it (`KeptCaseHeader`, pure CSS). A card
opening it morphs two layers (band + design) into exactly the boxes `caseHeaderFrame` computes.
Keep the CSS and the function in step: the chaos suite measures the hand-off gap (must be ≤1px). The
registry is OFF in production. The stills and prototype frames are static files in
`public/design-lab/human/assets/` (rebuilt by `scripts/build-human-prototype-frames.mjs`).
`HeroContext` `SET_CURRENT_HERO` ignores a write whose `forPath` is not the current route: an
exiting page (still mounted by `FrozenRouter`) once wrote its hero onto the page that replaced it.
Plan and decisions: `docs/plans/persistent-card-layer.md`.

**Prototype views (2026-11-07).** A homepage-study scene may list `views` (`prototypeContent.ts`,
`sceneView()`); the first is its full screen, the others bring their own prototype + annotations
and are picked under the chosen challenge (`?view=`). They sit on the audience line on purpose:
the opening is sized to the screen and cannot grow. Ipsos Facto's second view is **Key moments**
(`FactoBento`): real parts cut from several Figma screens at full size, so they stay readable.
Every client, workspace and file name in it is an obvious placeholder (Brand X, sample files);
`verify-human-home-story.mjs` fails on a real one. Building the frames needs `.audit/human-preview/image.tsx`
and `.audit/figma-flow-variables.json` (copy them from another checkout); the rebuilt
`figma-frames.css` was pixel-diffed identical for the existing frames. Stills (`<id>-assembled.png`)
are screenshots of the built page with a transparent background.

**AI search on the homepage study (2026-11-07).** "Not on the list? Describe yours." (`HomeSearch`, section
`#ask`, right after the challenge story) is the old homepage band's AI search, restyled: `src/lib/search/*`
+ `POST /api/search` came over from branch `ai-search-home` unchanged (grounding guard, honest
no-match/keyword states, two-phase render, KV rate limit + cache, 21 tests in `tests/ai-search.test.ts`).
The route answers only where the review switch is on (previews) or with `HOME_AI_SEARCH=1`: a model call
per query must not be open in production by accident. Needs `ANTHROPIC_API_KEY`; model
`claude-haiku-4-5` unless `AI_SEARCH_MODEL` is set (re-run the persona checks before changing it).
The examples beside the box and the suggestions on the "No results" and "Search failed" screens (the old
search's frowny `404-ai.png`, cropped to her, ~70% of the width, off the right edge) have STORED answers in
`src/lib/search/suggested.json`: instant, no model call, so they answer even during an outage. Rebuild with
`BASE=<preview> node scripts/build-search-suggestions.mjs` (refuses an answer that is keyword-only or
empty); `tests/search-suggestions.test.ts` fails on a suggestion without one.
Out of credit / any Claude API error → keyword matches with a plain note (`reason: 'ai-unavailable'`), never
an error wall. To SEE the failure states on a preview: `?search-state=ai-unavailable|rate-limited|error`
on the page (honoured only where the design switch is on; skips stored + cached answers). Layout: the best
match is a feature (picture off the left edge, the label + AI's read beside its top, whole match on the
first screen), the rest are picture cards. The verifier checks all of it at 1440.

### Styling architecture (rebuilt 2026-11-06)
- **Cascade:** `@layer theme, base, components, utilities, content` (declared once in globals.css).
  - Component classes (`header-xl`, `max-width`, buttons) go in `components`, so a utility on the
    element wins.
  - Rules that style content rendered INSIDE something (`.case-study-content p`, legacy feature
    scopes, the `body:has()` hero reservation) go in `content`, after utilities, on purpose.
  - Before this they all sat in `utilities` and won or lost by file order.
- **Tokens** live in `@theme static`:
  - type: `text-heading` / `page-title` / `title` / `quote` / `subhead` / `lead` / `choice` /
    `body` / `label` / `caption` / `nav`;
  - motion: `--ease-out-expo` / `emphasized` / `standard` / `gentle`.

  Framer Motion takes the same curves from `ease.*` in `src/lib/motion.ts`, along with the one
  `useReducedMotion`. `tests/motion-policy.test.ts` fails on a hand-typed curve or a Framer +
  CSS-transition fight.
- **Vocabulary:** `src/components/ui` (`Section`, `SectionHeading`, `TextLink`, `Label`, `Arrow`,
  `Reveal`, `ReadAlong`, `type`). Use them; don't hand-roll headings, labels or links.
- **One review panel** (`src/components/review/ReviewSwitches.tsx`, off in production): page links,
  design options and, on `/design-lab/human`, the headline candidates. A page hands it controls
  through `headlineBridge.ts`; don't add a second floating picker. Add a newly designed page to
  `REVIEW_PAGES`. `?picker=off` hides it. Check: `node scripts/check-tagline-picker.mjs <base>`.
- **Review switch:** `?design=human` (cookie; `?design=classic` turns it off; off in production)
  sets `html[data-design="human"]` before first paint. The human mode is
  `src/app/design-human.css`. Stylesheets imported by the root layout are site-wide by design;
  `tests/page-css-scoping.test.ts` exempts exactly those. All switches live in
  `src/lib/designSwitch.ts`; the server never reads their cookies (pages stay static).
  - **Hand-drawn option:** `?hand=accents|full|off`, `?hand-font=caveat|patrick|kalam`
    (`src/app/design-hand.css`, fonts self-hosted in `fonts-hand.css`). Fonts are matched to the
    x-height of what they replace with `font-size-adjust` (Open Sans 0.54, Jenson 0.40). Marks
    attach to `data-link-label`, `data-drawn-line`, `data-rule`, `data-hand-note`, `data-hand-circle`.
  - **Compare panel** (`ReviewSwitches`, bottom-left) appears once any option is in use or with
    `?review=1`; it flips the same cookies live.
  - **A page whose new design is a different structure** renders both versions while the switch
    is enabled (`data-design-only="classic|human"`, hidden by CSS); production renders only
    classic. Services does this (`ServicesHuman`, content shared in `services/content.ts`); its
    Calendly mounts via `WhenShown` so the hidden copy never loads. Classic Services was checked
    pixel-identical to the previous build.
  - **GOTCHA:** dev serves Services in EB Garamond, production in Jenson: services.css's
    `@import` of the Google font is dropped by the production CSS bundle. Block that font before
    pixel-diffing dev against a deployment.
- **`node scripts/visual-snapshot.mjs capture|compare`** (`DESIGN=human` to capture with the switch
  on): a pixel diff of 10 pages at 2 widths. Use it before and after any change meant to be
  invisible, and capture the baseline twice to learn the noise floor. Known noise: the A/B
  homepage, the About Google Slides embed, text anti-aliasing inside scroll reveals.
- Plan and decisions: `docs/plans/design-system.md`.

### Accessibility settings, site-wide (built 2026-11-30)
A button above the chat widget opens a dialog of five switches: low motion, larger text, higher
contrast, underlined links, wider text spacing, plus Reset. They apply on every page.
- **One record, five attributes.** `localStorage['goinvo-access']` → `data-access-motion|text|
  contrast|links|spacing` on `<html>`, written before first paint by `ACCESS_SCRIPT` (inline in the
  root layout, so nothing flashes and pages stay static). Every visual difference is CSS keyed on
  the attributes: `src/app/access.css` (unlayered, so it beats page stylesheets).
- **Files:** `src/lib/accessPrefs.ts` (pure; the server root layout imports it, so it must never
  import a React hook), `src/lib/useAccessPrefs.ts` (client store + hook),
  `src/components/layout/AccessibilitySettings.tsx` (dialog + `AccessMotion`, which hands the
  motion choice to Framer Motion).
- **One hook decides reduced motion:** `useReducedMotion` from `@/lib/motion` (the visitor's choice,
  else the system). Never import it from `framer-motion`; `tests/access-prefs.test.ts` fails if a
  file does, if the inline script and the store disagree, or if an attribute has no CSS.
- **Adding a setting:** a key in `AccessPrefs`, `ACCESS_ATTRIBUTES`, the inline script, a block in
  `access.css`, a row in the dialog. Higher contrast only overrides colour TOKENS, so a hard-coded
  hex does not follow it. A dark `Section` sets its own tokens INLINE, so `access.css` overrides
  them with `!important` under `[data-tone='dark']` (the one place that stayed under 7:1).
- **Short windows:** under 480px of prototype height, the homepage's key-moment labels move beside
  the prototype when there is room (`home-story/annotationLayout.ts`,
  `tests/annotation-layout.test.ts`). Ipsos Facto at 1100×700 has no room and keeps the old layout.
- **Heading levels:** CMS articles pick heading tags for their look (h3 under the h1, h4 under an
  h2). `HeadingOutline` sets `aria-level` where a tag skips a level (pure rule + tests:
  `src/lib/headingOutline.ts`, `tests/heading-outline.test.ts`). Tags and styles are untouched.
- **Gotcha:** low motion gives every transition 0.01ms, so a style change lands ONE FRAME later. A
  browser check that reads a computed style in the same tick sees the old value (it failed 12
  homepage checks); wait for the value instead.

**When fixing a rendering/layout bug, run the detector against PRODUCTION first.** A checker
that doesn't fail on the broken site isn't evidence of anything. Both checkers above earned
their keep that way — and both produced large batches of FALSE positives first (a DOM
ancestor-walk for contrast; counting deliberate `overflow: hidden` crops), so confirm a
failure visually before treating it as real.

## Homepage concept "the story" — /home-story (built 2026-11-03, not shipped)

Direction D ("AI knows how software works. We know how people do.") told with FELINES'
(plig-framework) scroll grammar: pinned stages, scroll-scrubbed beats, a cream fill that inverts
the hero, words that brighten as you read, detail on demand. Unlisted + noindex; new files only
(`src/components/home-story/*`, `src/app/(main)/home-story/page.tsx`) — the live A/B homepage is
untouched. Copy is all already-published claims (`storyContent.ts`). Three silent failures it hit:
- **Never hand `useScroll` progress straight to `useTransform` → opacity.** framer offloads that to
  native scroll timelines, which got the range wrong (layers stuck at opacity 1 at 83% through,
  while JS-driven clip-paths moved). `StickyStage` passes `useTransform(p, v => v)` instead.
- **A negative IntersectionObserver margin shrinks the SIDES too.** `'-80px'` excluded x<80 on a
  390px phone, so left-gutter content never revealed. Use `'-80px 0px'`. (`useScrollReveal`'s
  default `'-60px'` has the same latent bug for narrow elements near a phone's edge.)
- **Reduced motion may change values, never markup** — branching DOM on `useReducedMotion()`
  causes a hydration mismatch (the server can't know the preference).

## Ported CSS: globals.css vs the 22 per-page stylesheets

The Gatsby port copied each page's stylesheet verbatim into `src/app/**/<page>.css` AND
re-implemented Gatsby's GLOBAL layer as `globals.css`. Where a copied page file kept a chunk
of Gatsby's *global* rules, one visual is implemented twice — and because the two use
different MECHANISMS they STACK rather than override. Scoping the page rule does not help.
Three cascade facts make these invisible; check them before diagnosing anything CSS-shaped:

1. **`list-style-type: none` does NOT suppress a `list-style-image`** — the type is only a
   fallback for when the image fails to load. (This drew every Determinants bullet twice.)
2. **A page stylesheet is GLOBAL and is never unloaded.** It is merely *imported* by one
   route; after client-side navigation it keeps applying. A bare `body {}` / `header {}`
   selector in a page file restyles the WHOLE SITE for the rest of the session — zika.css
   left every page dark, careplans.css kept overriding the site header. Reach outside the
   page only via `body:has(.page-wrapper)`, which releases when the wrapper unmounts.
3. **globals.css sits in `@layer utilities`; page CSS is UNLAYERED.** Unlayered *normal*
   declarations BEAT layered ones, so page CSS silently overrides globals. But for
   `!important` the cascade REVERSES layer order — an unlayered `!important` LOSES to a
   layered one. A page therefore cannot override an `!important` in globals at all; that fix
   must go in globals.

Also: `view-transition-name` must be unique per document — a duplicate ABORTS the transition
(a bare `header {}` rule disabled view transitions on 9 pages), and `.gatsby-article ul
{ padding-left: 2em }` in globals outranks globals' own `.ul { padding-left: 0 }`, so a page
deleting its own `.ul` padding gets bullets 32px out of place.

## Critical lessons

- **Verify visual fixes on PROD (goinvo.com), not just the local dev server.** The dev server
  carries uncommitted code, so a fix split across a page *and* a shared renderer can look fixed
  locally while only half-shipping to prod (this bit own-your-health-data's peach poster frame).
- **Deploy:** prod = `main` (push → Vercel auto-deploys). Feature work lives on
  `codex/marketing-cms` and reaches prod by merging to `main`.
- The Gatsby→Next port shipped "dead-CSS" regressions (generic markup not mounting a page's own
  ported CSS); compare against the Gatsby legacy refs, not just structural DOM checks.

## Marqueta in Slack: weekly digest + task delegation (built 2026-08-26)

Posts the week's marketing work to **#marketing-bot** with a button per task, so
the plan is delegated rather than announced. Extends the EXISTING Slack app (the one behind the
website chat widget) — same bot token, same signing secret, same
`/api/slack/interactions` route, which already verifies signatures and dispatches on `action_id`.

- **Post it:** `POST /api/marketing/slack/digest` (`?dryRun=1` returns the exact blocks without
  posting). Auth: `assertStudioWriterOrApiKey`. **Fail-closed** — no token/channel, nothing posts.
- **Channel:** `SLACK_MARKETING_CHANNEL_ID`, separate from `SLACK_CHANNEL_ID` (the website-chat
  channel) so a weekly plan never lands in the middle of live visitor conversations.
- **Buttons:** "I'll take it" sets the owner; "Not me this week" CLEARS it and marks the task
  `needsHuman` — deliberately NOT reassigning to someone else, because picking a colleague
  without asking is how a plan loses the team's trust. "I'm away this week" writes a
  `marketingTeamAvailability` record and the next digest surfaces that person's work with the
  names of whoever is actually free.
- **Identity:** owners are first names; Slack has user IDs. The digest appends a one-time
  consent prompt (a select of unmapped owners) that stores the presser's Slack ID against the
  name they choose. It states what it stores, and removes itself once everyone is mapped.
- **Core:** `src/lib/marketing/availability.ts` (pure date logic — both bounds INCLUSIVE, because
  "away 1st–5th" must mean away ON the 5th), `slackDelegation.ts` (Block Kit + action encoding),
  `slackActions.server.ts` (the writes; all safe to run twice, since Slack retries).

**TWO MANUAL SLACK STEPS — the code cannot do these itself:**
1. **Invite the bot to the channel.** In #marketing-bot: `/invite @goinvo_website_chat`.
   Without it every post fails `not_in_channel`. The bot cannot self-join (needs `channels:join`)
   and cannot self-invite (`conversations.invite` requires already being in the channel).
2. **Add the `chat:write.customize` scope and reinstall** for the digest to appear as
   **Marqueta**. Granted scopes today are `chat:write, channels:history, users:read,
   channels:manage, files:write`; without `chat:write.customize` Slack silently IGNORES the
   `username`/`icon_emoji` fields and posts under the app name. Identity is set per message on
   purpose — renaming the app itself would rename it for the website chat too.

## Outreach research: identity from registries, claims from Claude, then verified

Three stages, in this order, because each answers a different KIND of question. Getting them
mixed up is what produced "Carolinashealthcare" as an organisation name and twenty claims that
failed verification.

1. **Identity is a LOOKUP, not a judgement.** `node scripts/resolve-outreach-organizations.mjs
   [--apply]` resolves a domain to an official name via **Clearbit autocomplete** and a sector
   via **Wikidata** — both keyless and free. Never ask a model to recall a company's name.
   - Clearbit returns FUZZY matches: querying `partners.org` returns "Charleys Philly Steaks".
     Only accept a hit whose domain is EXACTLY the one queried.
   - Wikidata's top hit for "MITRE" is the surname ("family name"). Reject descriptions that
     prove the match is not an organisation.
   - Sector needles must name health explicitly. "software company" made Salesforce healthtech;
     "clinic" matched inside "clinical trial". A generic word is worse than no answer.
   - SEC EDGAR also works keyless (10,403 US filers) if tickers/SIC codes are ever wanted.

2. **What they are reachable about is live, and genuinely needs a model.**
   `npx tsx scripts/research-organizations.ts [--apply] [--limit N] [--concurrency N]
   [--segment X] [--refresh]` runs Claude with the built-in `web_search` tool. One record per
   ORGANISATION (`marketingOrgResearch`, data-API managed like `previewShareLink`), not per
   contact — nine people at one hospital share one answer.
   - **NO thinking alongside web_search** — that combination 500s server-side.
   - Records written before the quote requirement (no `quote` field) are re-researched
     automatically; `--refresh` redoes everything.

3. **A claim is publishable because its evidence is inspectable, not because a model agreed.**
   `npx tsx scripts/verify-org-research.ts [--apply] [--refresh]`, adapted from
   `plig-framework/scripts/verify-quotes.ts` + `verify-claims.ts` and the evidence-pipeline
   plan in `bioinfo-workspace/biopharma-stewardship-discovery`. Two stages that must not be
   collapsed: **deterministic** (the quoted span must literally occur in the fetched page —
   plain containment, no fuzzy matching) then **advisory** (does the quote support the claim).
   A model asked to confirm a quote it just produced will confirm it.

**Verification costs NOTHING now — do not reintroduce per-claim API calls.** The research
prompt makes the model return the exact passage it relied on plus its URL, so checking it is a
fetch and a string comparison:
- `npx tsx scripts/check-org-quotes.ts --render --only-absent --apply --out <file>` proves the
  quote is literally in the cited page. No model.
- `npx tsx scripts/judge-org-claims.ts <file> --apply` checks the claim asserts nothing the
  quote lacks (`findUncitedSpecifics`). No model. It names the offending token, so the verdict
  is auditable.
- `npx tsx scripts/diagnose-unfetchable.ts` classifies a failure as bot-wall / paywall / thin /
  no-match. Those need completely different responses and "the fetcher is bad" hides all four.
- `src/lib/marketing/textProvider.ts` picks `none | ollama | anthropic`, defaulting to **none**
  so no script can spend by accident.

**The fetcher: Puppeteer IS client-side rendering.** A VM or heavier browser runs the same
engine, so if a quote is missing the cause is something else. Three self-inflicted bugs cost
real time, all of which silently discarded a good render:
- Accepting a render only when it was LONGER than the fetched text. `innerText` is usually
  SHORTER than crude tag-stripping (which keeps nav), so every success was thrown away. Judge
  by whether it CONTAINS the quote; length is only a tie-break.
- Aborting image/font requests to save bandwidth — sites hang intersection observers off
  exactly those loads, so article bodies never attach. Do not intercept.
- Scrolling in steps and back to the top, which re-virtualises long lists and unloads the text.
  **One scroll to `scrollHeight`, settle ~1.4s, and STAY at the bottom.** Measured against a
  no-scroll baseline and a progressive scroll (`scripts/compare-scroll-strategies.ts`):
  progressive reads ~3% more text and recovered nothing extra, so simple wins. Re-measure
  before adding complexity — an elaborate scroll lost to the naive one twice.

**Hard-won rules, all of which cost a wrong answer to learn:**
- The prompt forbids any date, number, name or superlative that is not in the quote. Under the
  earlier prompt **0 of 20 claims verified** — not fabrications, but over-specified: true in
  substance while asserting more than the page states. Unprovable richness goes to `context`,
  shown on the page collapsed and labelled "not verified, do not repeat as fact".
- **`unchecked` is never a pass.** When fewer than half the cited pages could be fetched
  (paywalls and bot-blocks are the norm — 17 in one run), the status is `unchecked`, not
  `unsupported`. Reporting a fetch failure as a failed claim blames the research for the network.
- Attaching one claim to a BAG of sources is the "broadening a citation to every quote from a
  source" anti-pattern; verification binds a claim to the sources whose text supports it.
- Judge a claim against ALL its verified quotes. Judging a multi-source claim against one of
  them manufactures false "overreach".

Surfaced on **/audience-brief** as "Openings we could make this week": the verified quote leads
with a `#:~:text=` deep link, the fuller claim is demoted to "Unverified", and verified
openings sort first. Pure helpers + tests: `src/lib/marketing/orgResearch.ts`,
`src/lib/marketing/sourceVerification.ts`, `tests/org-research.test.ts`,
`tests/source-verification.test.ts`.

## How a publish reaches goinvo.com (fixed 2026-11-03)

Pages cache Sanity data with no time limit (`sanityFetch` from `defineLive` = `revalidate: false`). Two things purge it:
- **The publish webhook** `POST /api/sanity/revalidate` (signed with `SANITY_REVALIDATE_SECRET`, fail-closed 503
  without it) purges the whole site plus `/sitemap.xml` and `/llms.txt` on every published-document change.
  Registered in Sanity (manage → API → Webhooks) on dataset `production`, filter
  `PUBLISH_WEBHOOK_FILTER` in `src/lib/publishRevalidation.ts`. Before it existed, a publish reached the site only
  if a visitor had a page open at that moment. **Registered and verified 2026-11-03** ("Refresh goinvo.com on
  publish"); delivery log: `GET https://api.sanity.io/v2021-10-04/hooks/projects/<projectId>/<hookId>/attempts`
  with a `sanity login` token. It is the project's ONLY webhook: the calendar → `/api/marketing/publish/schedule`
  webhook described under "Social auto-publishing" was never created.
- `<SanityLive>` in an open tab → `revalidateSanityTags` (`src/lib/sanity-actions.ts`). Sync tags are BASE64
  (`+`, `/`, `=`): the 2026-09-30 hardening allowed only `[A-Za-z0-9_-]` and silently dropped ~1 tag in 6, so the
  /vision Spotlight never refreshed. It now warns whenever it drops a tag.

Rule: a validation that drops input must log it. Before tightening one, run it over REAL values (the tags of the
site's own queries, every slug in the dataset), not hand-written examples.

Checks (daily in `.github/workflows/site-integrity.yml`, emails on failure):
- `npm run check:freshness`: the live /vision Spotlight and the latest work/vision pages match the published CMS.
  The only check that sees a dead webhook; every CMS-side check still passes when the site is stale.
- `npm run check:cms`: one Selected Feature switch per vision piece (`hiddenWorkPage` is retired and must stay
  unset), no tied or minimum `orderRank`, about-page membership by `showOnAboutPage`/`isAlumni` (NOT by `_id`
  prefix: Studio-created people get random ids), servable slugs. `--repair [--apply --backup <file outside repo>]`
  fixes the first three in one transaction.
- New orderable items are placed with `LexoRank.between(min, first)` (`orderRankInitialValue` in
  `src/sanity/orderable/rank.ts`), never the plugin default: its `genPrev()` stops at the minimum, so once one item
  sat there every new item tied with it. A bulk script write is what put items there; scripts that create orderable
  documents must set a real rank.

## The production dataset is PRIVATE (since 2026-09-30)

`production`, `production-comments` and `outreach` all read `private`
(`npx sanity dataset visibility get <name>`). Anonymous GROQ returns nothing; images and files on
`cdn.sanity.io` stay public (Sanity's design). Everything the site renders is read with a token:

- `src/sanity/lib/client.ts` uses `SANITY_API_READ_TOKEN` when set (published perspective, no CDN).
  **Without that env var every page renders empty** — it is set on Vercel for Production, Preview
  and Development. Any NEW Sanity client must pass a token; a tokenless one now reads `[]` silently.
- Preview-only clients that must see drafts pin `perspective: 'raw'` (the base client pins published).
- Live updates still work anonymously: the Live Content API delivers change tags on a private
  dataset (verified with a probe document), so published edits revalidate as before.
- **`src/lib/sanity-actions.ts` is a PUBLIC endpoint** (server actions are POST-able by anyone).
  `refetchQuery` runs only the two allowlisted page queries with `{slug}`. Never add a server action that takes a query, a type or a tag from
  the caller. Guard: `tests/sanity-actions-allowlist.test.ts`.
- CI reads live content with the repo secret `SANITY_API_READ_TOKEN` (Viewer; also used by the
  heartbeat watchdog). **GitHub Actions logs on this repo are public** — a test may count or assert
  on documents but must never print their contents.
- Rollback: `npx sanity dataset visibility set production public` (no redeploy needed).
- Before any change like this: `npx sanity dataset export <name> <file>` (the 2026-09-30 exports
  are outside the repo) and record article credits before and after — the flip was checked with an
  83-article authors/contributors/special-thanks comparison that came back identical.

## Marketing dataset split — internal records out of the public dataset (in progress 2026-08-24)

Sanity's public-dataset grant is `_id in path("*")`, which matches every id **without a dot** —
so today's "privacy" is an accident of id naming, not a rule. 75 internal marketing documents
(calendar, research, ideas, experiments…) are readable by anyone who knows the project id.
Full plan: [`docs/dataset-split-migration-plan.md`](docs/dataset-split-migration-plan.md).

- **The rule lives in ONE place:** `src/lib/marketing/datasetRouting.ts` —
  `INTERNAL_MARKETING_TYPES` / `datasetForType(type, publicDataset)` /
  `clientForType(base, type)`. Server code uses `getMarketingWriteClientFor(type)`
  (`src/lib/marketing/client.ts`); Studio components use `clientForType(useClient(...), type)`.
  **Never** hand a bare workspace client to a marketing read/write — it writes to whatever
  dataset the workspace happens to be on and reports success.
- **Escape hatch:** `NEXT_PUBLIC_MARKETING_INTERNAL_DATASET` set back to the public dataset
  reverts the whole split in ~a minute, no git operation.
- **`clientForType` only re-scopes INTERNAL types** — public types pass through on the
  caller's client. Anything that must read one specific dataset regardless of caller has to
  pin it explicitly with `withConfig({ dataset: datasetForType(type, PUBLIC_DATASET) })`
  (this is what `resolveMarketingModel` does for the `marketingSettings` singleton).
- **Health probe — run before AND after every step:** `node scripts/check-dataset-split.mjs`
  (needs a server + `MARKETING_API_KEY`) wraps `/api/marketing/health/dataset`. Per type it
  reports configured dataset, count there, count in the other, and **anonymouslyReadable**.
  Every failure mode here is silent — a repointed query that misses returns `[]`, not an
  error — so this number is the only real evidence. **Baseline: 75.** The watch list is
  derived from `INTERNAL_MARKETING_TYPES`, so a type the router protects cannot escape the
  probe; it read 73 until `marketingLeadMagnet` was found missing from BOTH source lists.
- **Data move:** `node scripts/split-marketing-dataset.mjs --wave 1 --copy|--verify|--delete`
  (dry-run by default). Copy writes the whole wave in **ONE transaction** — Sanity validates
  strong references at end-of-transaction, so batching breaks any reference whose target
  lands in a later batch. References pointing *outside* the wave are weakened in transit
  (weakening a schema field only governs new writes; stored documents keep their strong refs).
- **State: CUT OVER 2026-08-24 (Steps 1–7 done).** The 24 Wave-1 types are in
  `INTERNAL_MARKETING_TYPES`, so all reads/writes for them now resolve to `outreach`
  (probe: `internalTypes=31`). The documents ALSO still exist in production, so the window
  stays reversible — and **the leak is NOT closed yet**: the probe correctly reports 12 types
  as `LEAKING` and `anonymouslyReadable` is still **75**. **Step 8 (delete from production
  after a soak) is what closes it.** Waves 2/3 = `previewShareLink`, `cmsFeedback`.
- **Cutover gotchas, all silent:** a mock/client without `withConfig` now throws inside
  `clientForType` for any internal type (the assist tests hit this — fix the mock, do NOT
  make the router fall back to the base client, which would quietly read the public copy);
  `assertSplitIsReal` only bites once the type list grows, so its "internal === public"
  test flips from not-throwing to throwing at cutover; and `tests/dataset-routing.test.ts`
  pins the router against `WAVE_1` in the mover script so the two cannot drift (a drift
  reads from a dataset the documents were never copied to and returns `[]`, not an error).

## Marketing suite architecture — portable + testable (decided 2026-06)

Goal: decompose the `marketingTool.tsx` monolith, expose every CMS write as a testable HTTP
endpoint, and keep the suite **portable** (extractable to other Sanity sites). The tool's
write/derive logic moves into a shared core that both the Studio tool AND the REST API import
(single source of truth — no drift).

- **Portable core: `src/lib/marketing/`** (site-agnostic; config via env, no hardcoding):
  `derive` (slugify, randomKey, refs, slug/UTM/date derivations, inferences),
  `defaults` (per-type `initialValue` + array-item `_type` maps + required-field map for the
  ~20 managed `marketingXxx` types), `crud` (buildCreatePayload / buildPatch + channel-delete
  cascade + ensureMarketingChannel), `cascades` (create-linked-drafts + clones),
  `client` (write client from `@/sanity/env`), `auth` (MARKETING_API_KEY).
- **REST API: `/api/marketing/doc/[type]`** — POST create / PATCH / DELETE / GET for every
  managed type, applying the SAME server-side defaults/derivations the Studio applies; plus
  special-flow endpoints (cascade, AI-persist, seed, clone). **All gated by `MARKETING_API_KEY`**
  (`Authorization: Bearer <key>` or `x-marketing-api-key`); **fail-closed** if the key is unset.
  This is how to test + headlessly drive marketing writes without the Studio UI.
- **Tool rewire:** `marketingTool.tsx` imports the core (drops its inline
  slugify/randomKey/defaults/cascades) → smaller, no duplicated logic.
- **Auth gap closed:** ai-citation, citation-check, research/run (write routes that had
  no request auth) move behind `MARKETING_API_KEY`. (The `ga4-ab` route, once part of this
  set, was later retired/removed — per-variant engagement is now first-party.)
- **Env:** set `MARKETING_API_KEY` in `.env.local` and on Vercel.

## Social auto-publishing — scheduled posts to LinkedIn + Instagram (built 2026-06)

Posts the marketing **calendar** to social channels at their scheduled time. Built as a portable
extension of the core, **fail-closed**: with no platform credentials nothing is ever posted.

- **How an item publishes:** set `autoPublish: true` on a `marketingCalendarItem`, give it
  `status: "scheduled"`, a `publishAt`, and a `channelRef`/`channel` of `linkedin` or `instagram`.
  At that exact time the publish worker (`/api/marketing/publish/run`) claims it with an
  **optimistic revision lock** (no double-posts across overlapping runs), publishes via the
  platform adapter, and writes back `status: published` + `externalPostId` + `publishedUrl`, or
  `publishState: failed` + `publishError`.
- **Trigger = Upstash QStash (exact-time, no cron).** When an item is scheduled,
  `POST /api/marketing/publish/schedule` enqueues a one-shot QStash callback for its exact
  `publishAt` (QStash `Upstash-Not-Before`). QStash POSTs `/publish/run?id=<doc>&onlyIfDue=1` at
  that time, **forwarding our `MARKETING_API_KEY`** as the bearer (`Upstash-Forward-Authorization`)
  so the callback authenticates with the normal API auth — no JWT verification. `onlyIfDue`
  re-checks the item is still due, so a stale/rescheduled message is a safe no-op. (There is NO
  Vercel publish cron — QStash replaced it, avoiding the Pro per-15-min cron limit.)
- **Worker state** lives in new calendar fields (group "Publishing"): `autoPublish`,
  `publishState` (queued/publishing/published/failed/skipped, worker-owned), `externalPostId`,
  `publishAttemptedAt`, `publishError`, `publishLockAt` (hidden). Media: `socialImage` (single
  post / carousel cover) + per-`draftFrame` `image` (carousel slides). Instagram **requires** an
  image — text-only IG posts are rejected.
- **Core:** `src/lib/marketing/publishers/` — `types` (SocialPublisher interface), `content`
  (pure `buildPublishContent` + GROQ `DUE_ITEMS_QUERY` + claim/published/failed patch builders,
  all unit-tested), `linkedin` (Posts API + Images upload: text / single-image / link share),
  `instagram` (Graph container→publish: single image + carousel, **plus Reels/video**), `index`
  (registry + `connectionStatus`). **Reels/video are async:** publishing a `reel`/`video` item
  (with a `socialVideo` asset) creates a REELS container, then a single status check publishes it
  if FINISHED or returns `pending` (still processing). On pending the worker sets
  `publishState: processing` + `externalContainerId` and the `/run` route enqueues a QStash
  **finalize** re-check (`/run?id=&finalize=1` → `publisher.finalize(containerId)`), bounded to
  ~15 checks × 90s (override via `INSTAGRAM_REEL_MAX_CHECKS` / `INSTAGRAM_REEL_CHECK_DELAY_SEC`).
  No serverless function blocks waiting on the render. The finalize path takes its own revision
  lock (QStash is at-least-once, so a duplicate delivery can't double-publish). **Backstop:** a
  batch `/run` (no `id`) also sweeps **stale `processing` items** (not re-checked in ~3 cycles) and
  re-finalizes them — so a lost QStash callback or a failed write-back still recovers if you run a
  periodic `/run` (e.g. a daily Vercel cron).
- **Endpoints** (under `/api/marketing/publish/`): `POST /schedule` (enqueue a QStash callback for
  one item, or publish-now if already due; `?dryRun=1` previews; accepts `?id=`/`body.id`/webhook
  `_id`); `GET|POST /run` (the worker; cron-secret OR `MARKETING_API_KEY` auth; `?dryRun=1`,
  `?id=<docId>`, `?onlyIfDue=1`); `GET /status` (per-platform connection + due count). Worker/
  scheduling logic lives in the core (`publishers/worker.ts`, `publishers/schedule.ts`) so the
  routes stay thin.
- **Studio "not connected" indicator:** `components/marketing/PublishConnectionStatus.tsx` is a
  banner shown on the **Calendar** (above the grid) and **Channels** (full-width) tabs. It reads
  `/status` as the logged-in Studio user (the route uses `assertStudioOrApiKey`, so a Studio
  `x-sanity-session` token OR `MARKETING_API_KEY` works) and shows amber "LinkedIn/Instagram · Not
  connected" pills until credentials are set — so it's obvious that scheduled posts won't actually
  post yet. `/status` only ever returns platform names + missing-var NAMES + a due count (no secrets).
- **Connect a platform (only these unlock live posting — same "set the secret" gate as the rest):**
  - LinkedIn: `LINKEDIN_ACCESS_TOKEN` (w_organization_social), `LINKEDIN_AUTHOR_URN`
    (`urn:li:organization:<id>`), optional `LINKEDIN_API_VERSION` (YYYYMM). Needs the
    **Community Management API** product approved + an org admin.
  - Instagram: `INSTAGRAM_ACCESS_TOKEN` (instagram_content_publish), `INSTAGRAM_BUSINESS_ACCOUNT_ID`,
    optional `INSTAGRAM_GRAPH_VERSION`/`INSTAGRAM_GRAPH_HOST`. Needs an IG **Business/Creator**
    account + linked FB Page + Meta App Review.
- **Wire the trigger (QStash + Sanity webhook):**
  - Set `QSTASH_TOKEN` (Upstash console → QStash) and optional `MARKETING_PUBLIC_BASE_URL` (the
    absolute prod URL QStash calls back; otherwise the request origin is used) in `.env.local` + Vercel.
  - Add a **Sanity webhook** (manage.sanity.io → API → Webhooks) on `marketingCalendarItem`
    create/update → `POST https://www.goinvo.com/api/marketing/publish/schedule` with header
    `Authorization: Bearer <MARKETING_API_KEY>`. The webhook posts the doc `_id`; the endpoint
    enqueues/reschedules QStash for its `publishAt`. (Or call `/schedule` from a Studio action.)
  - Optional backstop: a daily Vercel cron (Hobby-safe) on `/publish/run` to sweep any item whose
    QStash enqueue was missed.
- **Verify locally** (dev server on :3000 + `MARKETING_API_KEY` in `.env.local`):
  `curl -X POST -H "Authorization: Bearer $KEY" "localhost:3000/api/marketing/publish/schedule?dryRun=1&id=<doc>"`
  and `curl -H "Authorization: Bearer $KEY" "localhost:3000/api/marketing/publish/run?dryRun=1"`.

## Rendomat → Instagram ingest (auto-post rendered videos as Reels, built 2026-06)

> **OFF since 2026-10-06** unless `RENDOMAT_AUTOPOST_INGEST=on` — renders now come back privately
> through *Export to Rendomat* (below). Kept for reference and as the switch's "on" behaviour.

Pulls completed renders from **Rendomat** (the `vsl-generator` project at
`C:\Users\quest\Programming\vsl-generator`) and turns them into scheduled, auto-publishing
Instagram **Reels**. This pass treats Rendomat as export-only (it renders; our calendar owns
scheduling + tokens). Videos Marqueta asks Rendomat to MAKE follow the private path in "Make it in
Rendomat" below and never go through this pass.

- **Flow:** `POST /api/marketing/rendomat/ingest` lists completed Rendomat videos with a `publish_at`
  in a look-ahead window, **dedupes by `rendomatVideoId`**, pulls each export manifest, downloads
  the MP4 (with the `rmk_` key) and **re-uploads it to Sanity** (stable public URL Instagram can
  fetch), creates a `marketingCalendarItem` (`contentType: reel`, `autoPublish`, `status: scheduled`,
  `socialVideo` asset, caption→`contentDraft`, alt→`draftAltText`, `publish_at`→`publishAt`), and
  enqueues the exact-time QStash publish. From there the normal publish worker posts the Reel.
- **Core:** `src/lib/marketing/rendomat.ts` — `isRendomatConfigured`, `listCompletedVideos`,
  `getRendomatExport`, `downloadRendomatAsset`, `resolveRendomatUrl` (relative `/api/files/…` →
  absolute), `buildCalendarItemFields` (pure, unit-tested). Route:
  `src/app/api/marketing/rendomat/ingest/route.ts` (cron-secret OR `MARKETING_API_KEY`; `?dryRun=1`,
  `?days=N`, `?limit=N`). Fail-closed: nothing ingests unless `RENDOMAT_API_BASE` + `RENDOMAT_API_KEY`
  are set (503 otherwise).
- **Connect Rendomat:** `RENDOMAT_API_BASE` (the Rendomat app URL) + `RENDOMAT_API_KEY` (an `rmk_…`
  key with `read` scope, from Rendomat **Account → API keys**). The external API only exposes the
  rendered **video** (no per-slide images), so Instagram posts are **Reels**, not image carousels.
- **Trigger:** a daily Vercel cron (`GET`, `CRON_SECRET` only, `30 12 * * *`) — or a manual `POST`.
  A video made for a Marqueta draft (`external_ref` set, or its item carries `rendomatProjectUrl`) is
  **never** taken by this publish_at pass; the linked pass below attaches it privately instead. Verify: `curl -X POST -H "Authorization: Bearer $KEY" "localhost:3000/api/marketing/rendomat/ingest?dryRun=1"`.
- **Storage note:** each ingested render is **re-hosted to Sanity** (a public `cdn.sanity.io` file
  URL) so Instagram can fetch it independently of Rendomat uptime — it counts against Sanity asset
  storage/bandwidth, and the asset stays public (these are marketing videos bound for a public IG
  post anyway). Downloads are timeout-bounded (25s) to stay within the serverless limit. If a
  render's `publish_at` is past, schedulePublish enqueues it for immediate posting; if QStash is
  unset the item is still created (status scheduled) and a periodic `/publish/run` sweep posts it.

## Export to Rendomat — Marqueta's scripts become videos, renders come back privately (built 2026-10-06)

`Marqueta, draft script: <topic>` files a video script on the Calendar (no date, `drafting`) and the
card gains **Export to Rendomat** (green, leftmost, one row with *Not for the calendar* + *Open
Calendar*). The press creates a Rendomat project in the GoInvo organization with GoInvo's brand
kit; the finished render comes back onto the SAME calendar item, **privately**, because a client may
have to sign off first. **Nothing Marqueta drafts ever posts itself or goes public on its own.**
Slack is only where the export starts: the video's home is the calendar item, its file is in Blob.

- **Structure is kept:** the script contract asks for a short `onScreen` line per hook / beat / close
  (spoken `body` unchanged); `parseGeneration` returns `frames`; `generatedToCalendarDraft` writes
  them to `draftFrames` (title = beat label, body = spoken, visualDirection = on-screen) and records
  `slackChannel` + `slackThreadTs` so a later message can find the thread.
- **The press** (`makeInRendomat.server.ts`, route branch `MARQUETA_ACTION.makeInRendomat`): ack, then
  `after()`: team-only, reads the item with `getOutreachClient()`, refuses missing / binned / non-video,
  answers an already-linked item from the record, builds slides from the **record's** `draftFrames` at
  press time (Calendar edits count; the flattened draft only as fallback), `POST /api/v1/videos`
  (`mode: "script"`, `external_ref` = item `_id`, `brand_kit_id: goinvo-health`, 9:16), writes ONLY
  `rendomatVideoId` / `rendomatProjectUrl` / `rendomatLinkedAt` (`setIfMissing`), redraws the row as
  `stateNote('exportedToRendomat')` over [Open in Rendomat · Not for the calendar · Open Calendar].
  **No reversing button, on purpose:** its reverse is deleting a Rendomat project, which must not be
  one press away in a channel; it is done in Rendomat. A Rendomat 400 `{problems:[{slide, field,
  reason}]}` becomes an ephemeral line naming the beat ("shorten it on the Calendar and press again").
  **Rendomat's fit check is the only one** — this side keeps no character budget that could drift.
- **The contract** (both sides): 400 problems with 0-based `slide`; optional `narration` on every
  slide (the hook's spoken text goes on the cover); `editor_url` absolute (fallback
  `RENDOMAT_API_BASE/videos/<id>`); GET one/list return `external_ref` (list filters `?external_ref=`);
  a repeated `external_ref` answers 200 `existing: true`, never a second video; `rmk_` key with
  `write` for POST, `read` for GET. The key is sent only to Rendomat's own origin (`isRendomatOrigin`).
- **The private copy** (`rendomatPrivateCopy.server.ts`, the ingest route's linked pass): for items
  with `rendomatProjectUrl` and no `privateVideo`, GET the video; attach only when `completed` +
  `download_url` + `external_ref == item._id` (each skip says why); bounded download → **private
  Vercel Blob** (`access: 'private'`, `marketing/rendomat/<item id>/<video id>.mp4`, multipart above
  50 MB) → patch ONLY `privateVideo` + `clientSignOff: {status: 'pending'}` (`PRIVATE_COPY_FIELDS`).
  Then Marqueta says in the draft's thread that it is ready to watch in the Studio, private until
  signed off. **Why Blob, not Sanity:** every Sanity asset on this plan is a public CDN URL (private
  assets are an Enterprise add-on and do not cover video), so the item stores a blob PATHNAME, never
  a URL.
- **Storage is swappable.** Only `privateMedia.server.ts` imports `@vercel/blob`; everything else
  goes through it and stores a pathname. Moving to cheaper storage later = replace that one file
  (keep its put / sign / copy-to-public functions) and move the existing objects.
- **The old auto-posting pass is OFF** (owner, 2026-10-06). The ingest route's `publish_at` pass
  (copy a render to the public Sanity CDN and schedule an Instagram Reel) runs only when
  `RENDOMAT_AUTOPOST_INGEST=on`; otherwise every unlinked render is skipped with that reason
  (`publishAtPassDecision` in `rendomatLink.ts`). Linked renders never take that path either way.
- **Studio** (`PrivateVideoPanel.tsx` in the calendar item editor): plays the file through
  `POST /api/marketing/private-media/sign` (15-minute signed GET URL scoped to that pathname);
  records the client's answer via `POST /api/marketing/private-media/sign-off`
  (`pending | approved | changesRequested`, the typed name + the VERIFIED Sanity user id); and only
  after approval offers **Copy to public media for posting…** (`POST /api/marketing/private-media/publish`,
  needs `confirmed: true` after a plain "anyone with the link can watch it" confirmation) which fills
  `socialVideo` and schedules nothing. All three routes are `assertStudioWriterOrApiKey`.
- **Fail-closed:** no button unless `RENDOMAT_API_BASE` + `RENDOMAT_API_KEY` + `RENDOMAT_CLIENT_ID`;
  the press re-checks. The cron `GET` answers 200 `{skipped, reason}` without Rendomat or the private
  store (POST keeps its 503); sign/publish 503 without the store.
- **Tests (each rule falsified once):** `tests/rendomat-link.test.ts` (frames, card, slides from the
  record, refusal words, attach decision, patch fields), `tests/make-in-rendomat.test.ts` (the press +
  the client: idempotent, key only to Rendomat's origin), `tests/rendomat-private-copy.test.ts` ("a
  linked item never auto-posts and never goes public", through the real ingest route, and the old
  pass is off unless switched on),
  `tests/slack-interactions-rendomat.test.ts` (the press is LIVE through the real interactions route),
  plus the wiring/style guards and the `make-video` capture scene.
- **GOTCHA:** `handleMarqueta` in the interactions route answers EVERY `goinvo_marqueta_*` id and falls
  through to an ack. A new Marqueta button's branch must live INSIDE it; one placed after it in `POST`
  is unreachable, and the source-reading wiring guard still passes. Prove it with a route-level test.
- **Owner steps (nothing works until these are done):**
  1. Vercel → goinvo-website → Storage → Create → **Blob → Private** → connect it to the project
     (sets `BLOB_READ_WRITE_TOKEN`). It must be a PRIVATE store.
  2. Sign in to Rendomat with a verified GoInvo Google account; create (or share with the team) the
     GoInvo organization and note its id; mint an `rmk_` key with **read + write** (shown once).
  3. Set `RENDOMAT_API_BASE=https://rendomat.vercel.app` (the app's Vercel URL — read from env, never
     hard-coded), `RENDOMAT_API_KEY`, `RENDOMAT_CLIENT_ID` on Vercel, then **redeploy** (env is baked
     at build).
  4. Rendomat's side must be deployed first with `external_ref` (its own schema push is an owner step there).

## Posting-time research — "best time to post" per channel (built 2026-06, runs on Claude)

Researches the best posting times for each content source (channel) via **live web research**
and stores them on the channel so they can default a calendar item's `publishAt`.

- **Engine = Claude `web_search`, NOT OpenAI.** `src/lib/marketing/postingTimeResearch.ts`:
  `buildPostingTimePlan(channel)` derives a research plan (platform/contentTypes/audience/goal +
  the ET→PT timezone logic); `researchChannelPostingTimes` consumes it by calling Claude
  (**`claude-sonnet-4-6`** by default — see the model setting below) **with the built-in `web_search`
  server tool** via `@anthropic-ai/sdk` (searches the live web, returns a structured recommendation +
  cited sources — streamed, **NO `thinking`**: thinking + web_search 500s server-side, web_search alone
  is reliable; no temperature/top_p); `applyPostingTimeResearch` persists it;
  `nextRecommendedPublishAt(slots, from, contentType?)` is the DST-aware next-slot helper for
  defaulting `publishAt`. **Gated by `ANTHROPIC_API_KEY`** (fail-closed). **Why Claude not OpenAI:**
  the OpenAI account is **`insufficient_quota`** (no billing), so **all marketing AI now runs on
  Claude** — the `assist`/strategist, `citation-check`, and `ai-citation` (web_search visibility
  panel) routes were moved to the shared helper `src/lib/marketing/anthropicJson.ts`
  (`generateClaudeText` + `parseJsonObject`); the OpenAI env vars (`OPENAI_API_KEY`,
  `MARKETING_AI_MODEL`, `MARKETING_STRATEGIST_AI_MODEL`) are no longer used.
- **Schema:** `marketingChannel` has `recommendedPostingTimes` (slot array: dayOfWeek/time/timezone/
  label/contentType/rationale/confidence) + `postingTimesResearch` (summary/timezoneLogic/avoid/
  model/sources) — both readOnly.
- **API:** `POST /api/marketing/research/posting-times` — body/query `channelId` or `all=1`,
  `dryRun=1` (returns the plan, no LLM call), optional `audience`/`goal`/`model`. Studio or
  `MARKETING_API_KEY` auth; `maxDuration=300` (live research is ~60–135s/channel, batched concurrently).
- **Model setting (two ways to change it):** the whole suite (assist, citation-check, ai-citation,
  posting-time) resolves its model via **`resolveMarketingModel(client)`** in `anthropicJson.ts` —
  precedence **explicit override > in-Studio picker > `MARKETING_CLAUDE_MODEL` env > Opus default**.
  (1) **In-Studio picker** on the Dashboard (`MarketingAiModelSetting.tsx` → `marketingSettings`
  singleton, field `aiModel`) lets designers switch with no env var. (2) **`MARKETING_CLAUDE_MODEL`**
  env is the deploy-level fallback. Default **`claude-opus-4-8`** (best quality: sharper strategic
  judgment head-to-head; also the FASTEST for these output-heavy gens — ~8s Opus vs ~16s Sonnet for
  an 1800-tok suggestion; cost ~cents/call → a few $/month). Options: `claude-sonnet-4-6` (~3× cheaper,
  ~equal quality), `claude-haiku-4-5` (cheapest, rougher). `MARKETING_RESEARCH_AI_MODEL` overrides
  just research; `MARKETING_RESEARCH_TIMEOUT_MS` the timeout. (`marketingClaudeModel()` = the sync
  env-only fallback used when no client is available.) Also set `ANTHROPIC_API_KEY` in `.env.local`
  **and on Vercel**.
- **UI (done):** a **"Research posting times" / "Re-research" button** + recommended-times panel on
  the Channels tab (`ChannelWorkspace.tsx`), and a **"Use recommended day"** button on the calendar
  item's publish-date field (`CalendarWorkspace.tsx`) that defaults from the channel's times
  (day-granular — the calendar stores noon-anchored dates). The scheduler is SDK-free in
  `src/lib/marketing/postingTimeSchedule.ts` so the Studio client doesn't bundle the Anthropic SDK.
- **Verified** live: all 7 channels researched + stored (Instagram → Wed 12:00 ET carousel), Channels
  panel render screenshot-verified, calendar button shows the next recommended day.

## The human design is the site default (2026-11-30)

`humanIsDefault` in `src/lib/designSwitch.ts` (on unless `NEXT_PUBLIC_DESIGN_DEFAULT=classic`):
the server renders `data-design="human"`; `/` is the human homepage (`HomeStory variant="human"`),
and in production `/services` and `/contact` render only their human versions. Rollback: set
`NEXT_PUBLIC_DESIGN_DEFAULT=classic` and redeploy (env is baked at build), or a Vercel rollback.

- `src/proxy.ts` skips `/` while human is the default: the classic homepage experiments
  (`/__exp/<code>`) do not run on the new homepage. Without that skip, production would keep
  serving the classic homepage through the rewrite.
- The review panel, headline picker and `?design=` switch stay off in production. Off production,
  `?design=classic` stores `goinvo-design=classic` and removes the attribute.
- Homepage search section renders only where `homeSearchEnabled()` is true (previews, or
  `HOME_AI_SEARCH=1` in production, which also needs `ANTHROPIC_API_KEY`). Without it the section and
  its "Describe yours" prompt are left out, so nobody meets a search that 404s.
- The opening must fit one short-laptop screen (1265×714): a subline over ~105 characters adds a
  line and fails `scripts/verify-human-home-story.mjs`. Run that script against
  `/design-lab/human` (it asserts noindex); `/` is the same component, indexed.
- The evidence section follows the situation picked in the opening (`evidenceLens` in
  `HumanHome.tsx`): heading, lead, and which published result comes first.
