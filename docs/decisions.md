# Decisions

Append new decisions at the bottom. Do not edit an old one; add a new decision that supersedes it.

## D1. Concept
Daily game: 5 passwords a day; players guess each one's breach count on a log scale. Chosen after confirming no existing game uses this mechanic. Passwordle (passwordle.online) is a different game, where you guess a password Wordle-style.

## D2. Data source: Pwned Passwords range API
HIBP's support documentation states the Pwned Passwords API is free, has no rate limit, and has no licensing or attribution requirements. HIBP is credited anyway as a courtesy (R24). The dataset only contains hashes, so readable passwords must come from our own candidate generation (D3).

## D3. Candidate sources: seed lists plus SecLists
Both repo-maintained seed lists with variation rules, and public SecLists common-password lists. Confirm SecLists' licence in T4 and record it in the about page.

Confirmed in T4: SecLists is MIT licensed (Copyright (c) 2018 Daniel Miessler). We vendor `Passwords/Common-Credentials/10k-most-common.txt` in `scripts/seeds/seclists/` with its `LICENSE` file next to it. The about page (T18) must credit SecLists.

## D4. Players never enter passwords
Players only ever type numbers. A security game must not train people to type passwords into websites. R22 says so explicitly on the site.

## D5. Scoring: bell curve on the log scale
`score = 100 * e^(-(d/K)^2)` with `K = 1.25`. A straight-line penalty felt harsh on near misses and generous on large misses; the bell curve is forgiving within about 3x and near zero beyond about 100x. K is a single tuning value for after playtesting. `count + 1` is used inside the log so zero counts work.

## D6. Tier labels mirror a password-strength meter (Medium label superseded by D40)
Uncrackable, Strong, Medium, Weak, Pwned. Used per password, for the daily result, and in the share text.

## D7. Counts revealed by the server, one at a time
The client gets the day's passwords but not the counts. Anyone can still look a password up on HIBP themselves; that is accepted and not monitored. Server-side guess enforcement is not needed.

## D8. Stack
Next.js (App Router) + TypeScript on Vercel, Tailwind, approved puzzle JSON imported only from server code, TypeScript pipeline scripts run locally. No database and no login. Chosen to keep the moving parts to one language, one repo and one deploy.

## D9. Monetisation: free everything plus Buy Me a Coffee
Daily puzzle and full archive are free. Unlimited practice mode is deferred past v1.

## D10. Review workflow: JSON files in the repo
The pipeline writes a week of draft puzzles at a time. Harry reviews by editing the files and committing. No admin UI.

## D11. Published puzzles are frozen
Counts are recorded when a puzzle is generated and never refreshed after its date passes, so archive results and old share texts stay consistent even as HIBP's counts grow.

## D12. Strict content policy
No profanity, slurs, sexual or drug terms, and nothing resembling personal data. Enforced by the filter (R30), the validator (R35), and Harry's review.

## D13. No themes in v1; random order within a day
Random mixes give the most surprising reveals. Event themes may come later (R38).

## D14. HIBP outreach after launch
Launch first; contact Troy Hunt once the game has regular players (R40).

## D15. Tickets and learnings live in markdown
`docs/backlog.md` and `docs/learnings.md`, kept up to date as each ticket is finished.

## D16. Unreviewed days still go out (supersedes part of D10)
Players should never be stuck. If Harry hasn't approved a day, its draft is served as-is. A weekly GitHub Action keeps drafts generated 14 days ahead, so a missing day needs two consecutive failed runs. The trade-off is that an unreviewed day may have a weaker password mix or an awkward Claude-drafted note; the automated filter and validator still apply. Review stays the norm, just not a gate.

## D17. Commit format
Conventional Commits: `<type>(<optional scope>): <Description>`, imperative mood, capitalised, no full stop, subject aimed at 50 characters and capped at 72, body wrapped at 72 explaining what and why. No AI attribution trailers. A local commit-msg hook enforces this.

## D18. Local tooling stays out of the repo
Editor configuration is kept local through `.git/info/exclude`, so the repository holds only the product, its docs and its CI.

## D19. One-line commits (supersedes part of D17)
Commit messages are a single Conventional Commits subject line with no body. The commit-msg hook rejects bodies. Context that would have gone in a body goes in `docs/learnings.md` or a decision instead.

## D20. Notes drafted by Claude Haiku 5.5
The pipeline drafts reveal notes with `claude-haiku-5-5` at low effort, through the official `@anthropic-ai/sdk` (a dev dependency, used only by `scripts/`). A note is two short sentences, so the cheapest current model is enough. Every draft is checked against R32 and retried up to three times; Harry's review catches the rest.

## D21. Puzzle files and the generate window
Each `data/puzzles/YYYY-MM-DD.json` holds `date`, `status` (`draft` or `approved`) and `passwords`: 5 entries of `{password, count, note}` in display order (R4). `pipeline:generate` fills today through today+13, in UTC like R2. `pipeline:replace` only touches drafts dated today+2 or later, because the server can already serve anything up to today+1.

## D22. Launch date
`LAUNCH_DATE` is a single config value: 2026-10-20. T22 first set it to 2026-10-24; it moved four days earlier on 2026-10-12. The puzzle number (R1) is computed from it in T10 and never stored in puzzle files. `pipeline:generate` never writes a file dated before it. Before launch, its 14-day window starts at `LAUNCH_DATE` instead of today, so the first 14 days can be drafted and approved ahead of time. The T9a Action runs every Monday at 06:17 UTC and can still be started by hand.

## D23. Note bands
Notes are drafted from a band, never the count, so they cannot restate it: never leaked (0), rare (1 to 999), common (1,000 to 99,999), extremely common (100,000 or more). A draft is one sentence under 140 characters. It is rejected if it uses stock phrases ("attackers", "hackers", "breach corpus"), restates the count, or uses wording that contradicts its band. This tightens D20 and R32.

## D24. Dev fixture puzzle
In development only, the loader skips the `LAUNCH_DATE` check. It serves the real file for a date when one exists, and otherwise a fixed fixture puzzle numbered #0, so the game can be built and played before launch. The fixture lives in `lib/`, outside `data/puzzles/`, so the pipeline never sees its passwords. Production builds never load it.

## D25. Visual direction
Dark and quiet, drawn from old terminal printouts and dot-matrix images. No green terminal text and no glitch effects. Near-black background, off-white text, thin 1px lines, and one red accent kept for the main action (Lock in, the slider thumb) and errors. The password sits in a 1px window whose title bar shows the progress, with square brackets at each side.

Colour tokens (in `app/globals.css`; T14 adds the tier colours there when it first uses them):
- `void` #0b0b0c: background
- `bone` #e8e5df: text, focus outlines
- `ash` #8d8a84: secondary text and labels
- `line` #2a2a2d: 1px borders and rules
- `signal` #e5322d: the accent

Tier colours run from blue to yellow and get lighter as the tier improves, so their order survives colour blindness; none of them is near the red accent. Each one passes 4.5:1 on `void`, and the tier label always appears next to it (R25):
- Pwned #5f7fc0, Weak #8fa3c4, Medium #b9b39b, Strong #dcc062, Uncrackable #fde74c

Type: Archivo for prose and buttons; IBM Plex Mono for passwords, numbers and labels (lowercase, never all caps); Doto, a dot-matrix face, only for the Pwnedle wordmark.

## D26. Traffic-light tier colours (supersedes the D25 tier tokens)
Tier colours now match the R19 share squares: green and olive-lime for the top two tiers, then amber, orange and red. Pwned reuses the `signal` accent, so red means a bad result as well as the main action. Uncrackable is a saturated green with its chroma held below the phosphor green D25 rules out for text.

A saturated green can't be much lighter than OKLab L 0.85, so the ramp is compressed under it: each tier is about 0.05 to 0.07 OKLab lightness lighter than the one below. Under a deuteranopia simulation (Machado 2009, full severity) the hues collapse to yellows but the steps remain, so the order still reads, though the top two steps are the smallest. The tier label always appears next to the colour (R25). Contrast on `void` is at least 4.5:1; Pwned is the lowest at 4.52:1.
- Pwned #e5322d, Weak #e76d04, Medium #e19906, Strong #a7cc0a, Uncrackable #56ee66

## D27. Buy Me a Coffee link
The link is https://buymeacoffee.com/hahalaa, stored once as `COFFEE_URL` in `lib/config.ts` so the end screen (T15) and the footer (T18) share it.

## D28. Custom domain deferred (superseded by D39)
The site lives at https://pwnedle.vercel.app, stored as `SITE_URL` in `lib/config.ts`, and the share text ends with `pwnedle.vercel.app`. A custom domain waits until the game has regular players and donations can cover it.

## D29. Safety note only in how-to-play (amends R22)
R22 first put the "Pwnedle will never ask for your passwords" note in the footer as well. On every page it was clutter. It now appears only in the how-to-play popup, which every new player sees on their first visit. The footer holds just the about and Buy Me a Coffee links.

## D30. Local date from a time-zone cookie (R2)
The browser saves its IANA time zone in a first-party `tz` cookie, and server pages work out the player's local date from it on each request. The home page, the archive list and the archive cut-off all use that date. The cookie is untrusted. An unknown or missing zone falls back to UTC, and the date is clamped to within one day of UTC, which covers every real zone. The serving window stays launch to UTC today+1, enforced by `loadPuzzle`. On a first visit the server uses UTC, then the browser sets the cookie and refreshes once. The cookie is functional only, and the about page does not mention it.

## D31. End screen keeps only Share (amends R12, R23 and D27)
R12 and R23 first put the Buy Me a Coffee link on the end screen as well as in the footer. The end screen now shows Share result alone, and the link stays in the footer. `COFFEE_URL` is still set once in `lib/config.ts`; only the footer uses it. The stats heading "daily tiers" is now "tiers". R17 still describes the same data.

## D32. Analytics: Umami Cloud (R27)
Checked on 2026-10-11. Vercel Web Analytics on the free Hobby plan counts page views but has no custom events, which need Pro. Umami Cloud's free Hobby plan has custom events, 100k events a month, one site and 6 months of history, and it sets no cookies. Umami loads as one script tag, so there is no npm package. Its site ID is public and lives in `lib/config.ts` as `UMAMI_WEBSITE_ID`. `data-domains` limits counting to the live site.

Two events go with the page views: `puzzle-start` on a puzzle's first lock-in and `puzzle-complete` on See results. Each carries only the puzzle number and the archive flag, never a password, guess or count.

## D33. No near-duplicates within 14 days
A password's base word comes from the content filter's normalisation: lowercase, cut the trailing digits and symbols, undo leetspeak, then drop anything left that isn't a letter. "Whatever123" and "whatever2024" both give "whatever", and "m@nutd" and "manutd" both give "manutd". No two passwords dated less than 14 days apart, including two in the same puzzle, may share a base word. All-digit passwords such as "1962" have no base word and are exempt. The selector, `generate` and `replace` avoid such pairs, and `pipeline:validate` reports them as errors. This tightens R5 and R31.

## D34. Playtest on a throwaway preview (T23)
T23 needs 1 or more testers instead of 5, since Harry is the main playtester. Harry has already seen the approved launch puzzles, so the playtest used 14 fresh puzzles generated on a `playtest` branch, dated 2026-09-28 to 2026-10-11, with `LAUNCH_DATE` moved to 2026-09-28 on that branch only. Vercel built the branch as a preview, where the 2026-10-11 puzzle was #14 and the other 13 were in the archive. The branch was never merged and was deleted when T23 finished. Its preview stays behind Vercel login and is left to expire, so it needs no manual deletion. Umami sends nothing from the preview, because `data-domains` only allows the live host. Testers send each puzzle's share text and answer three questions: was scoring too harsh or too soft, did any password feel unfair, and did any zero-count password look implausible.

Outcome, 2026-10-11: Harry played all 14. Scores averaged about 270 out of 500, from 125 to 377, with one Strong day and mostly Medium. Scoring by ratio felt right, no password felt unfair, and the zero-count passwords looked plausible and were fun. K stays 1.25 and the R3 mix rules stay as they are. K gets another look after launch, using real players' share texts.

## D35. Tier sounds are on by default (T34)
Each reveal plays a short square-wave sound for its tier, made with the Web Audio API. Sound is on for a new player. A reveal always follows a click on Lock in, so browsers let it play. The mute toggle sits in the header nav after stats, labelled "sound" or "muted" so the nav still fits on one line at 390px. The choice is saved in localStorage under `pwnedle-muted`.

## D36. Icon nav on phones (amends D35)
Below the `sm` breakpoint the header nav shows icons instead of words: a circled question mark for help, a calendar for archive, a bar chart for stats, and a speaker for sound, crossed when muted. The icons are inline SVG with 1px lines to match D25, and need no icon package. Each item has an aria-label (help, archive, stats, sound on or sound muted). The icon repeats it as a hover tooltip through an SVG `<title>`, so the desktop text links show no tooltip. All four icons are drawn on a 24px grid with their outer lines on the same box, from 3.5 to 20.5, so they line up and look the same size. Each has a 44px tap target, and the 20px gap between icons keeps the targets from overlapping. On phones the nav is centred against the wordmark, which keeps the 1px lines on whole pixels. Desktop keeps the text links.

## D37. Motion (T35)
Animations last 150 to 250 ms and use only fades and slides of a few pixels. Nothing bounces or scales. The reveal, the end screen and each new page fade in over 200 ms with a 4px rise. The help and stats dialogs and their backdrops fade in and out over 200 ms. Under `prefers-reduced-motion: reduce`, one rule in `app/globals.css` turns off every animation and transition.

## D38. Upcoming puzzles are readable on GitHub
The repository is public, so anyone can open `data/puzzles/` and read the counts and notes for days that haven't been played yet. This is accepted for the same reason as D7: anyone can look a password up on HIBP anyway.

## D39. Domain: pwnedle.com (supersedes D28)
Bought through Vercel on 2026-10-11. The site lives at https://pwnedle.com, stored as `SITE_URL` in `lib/config.ts`, and the share text ends with `pwnedle.com`. `metadataBase` and Umami's `data-domains` both take their host from `SITE_URL`. www.pwnedle.com and pwnedle.vercel.app redirect to it with a permanent 308. Both redirects live in the Vercel domain settings, so preview URLs are unaffected. The link preview image's source is `docs/og-source.html`.

## D40. Mid replaces Medium (supersedes the D6 label)
The tiers are now Uncrackable, Strong, Mid, Weak and Pwned, with the same score bands (R11). The colour token `--color-medium` is now `--color-mid`, with the same D26 colour. Saved games store each result's tier, so `loadGame` reads an old "Medium" as Mid. Stats work from scores and need no change.

## D41. Drawings (T41)
The drawings show a hooded figure at a laptop. The sources are in `docs/art/`. The six on white (coffee and one per tier) were traced once with potrace and live in `public/art/` as filled paths in `currentColor` on a transparent background. Pages show them through a CSS mask filled with the text colour, so they follow the theme and need no runtime package. On the dark background, filled parts such as the coffee cup turn light and still read as a cup.

The tab icon (`app/icon.svg`) is the white-on-black favicon drawing, cropped square on a `void` rounded square. Its lines were thickened before tracing so it reads at 16px on light and dark tab bars. The link preview image is unchanged.

Every other icon is rendered from `icon.svg` with the same crop and padding. `apple-icon.png` is 180×180 on a solid `void` square without rounded corners, because iOS rounds the corners itself and fills transparency with black. `icon1.png` (32×32) and `favicon.ico` (16 and 32) cover browsers without SVG favicons and keep the transparent corners. The site has no web manifest and nothing asks for one, so there are no 192 or 512 icons.

The coffee drawing sits inside the footer's Buy Me a Coffee link, after the words, at the link's height of 20px. It is decorative and hidden from screen readers.

The end screen shows the drawing for the daily tier beside the total, at the total's height, so it adds no height. It is decorative and hidden from screen readers; the tier label still names the tier in its colour (R25). Reveals show no drawing. T42 compared the traced line art with a 40-cell dot-matrix version and kept the line art, which keeps the facial expressions the dot grid lost.

## D42. Reveal panel (T48, replaces the T43 zoom; amends D37)
The reveal is one sequence of under 2 seconds; D37's 150 to 250 ms limit still holds for everything else. After Lock in, a panel replaces the slider and the password stays at the top.

A chart shows the log axis, labelled at 0 and each power of ten. A tick past either end of the final view has no label, since the clip box would cut it (T75). The count is a dashed line labelled "answer" with its number, on the top row. The guess is a solid line in the tier colour labelled "you" with its number, on the lower row, so the two labels never collide. A label shifts left by the same share of its width as its line's place across the chart, so it stays inside the edges. The chart fades in zoomed to two decades around the guess, then eases out until both lines fit, with 20% of the gap to spare on each side. The view widens by the same factor at each step, so a wild miss sweeps evenly across several labels and a near miss barely moves.

Below the chart, one row holds the ratio, the only large text, in the tier colour: "4.2× too low" or "12.5k× too high", using (count+1)/(guess+1) or its inverse like the score does, so a count of 0 works. It has one decimal below 10, whole numbers to 999, then k and m like the axis, and says "Exact" only when the guess equals the count. The points ("78/100") and the tier sit small on the right. The row rises in as the zoom ends, and a 2px meter under it fills in the tier colour as the points count up, starting just before the zoom stops so the motion never stalls. The tier sound plays as it lands. The tier and the note in muted text fade in 80 and 40 ms ahead of the landing, and the button as it lands, so the whole reveal takes 1.75 seconds.

Only transform and opacity animate, and nothing bounces. A click or key press skips to the end without also pressing a button or following a link. Players with reduced motion, resumed reveals and finished archive games get the end state at once, and the live region announces the reveal straight away. Every timing is in `REVEAL` in `app/round.tsx`.

## D43. Light theme (T44, amends D25 and D26)
A warm paper theme sits alongside the dark one. It follows the system setting. A toggle after sound in the header nav overrides it and saves the choice in localStorage under `pwnedle-theme`. Like the sound toggle, it shows the current state: "dark" or "light" on desktop, and a moon or sun on phones in the D36 style, with aria-labels "dark theme" and "light theme". An inline script in the page head applies a saved choice before first paint. Each colour token in `app/globals.css` is a `light-dark(light, dark)` pair, so the dark values are unchanged. The share squares, link preview image and tab icon stay as they are.

Light values, with contrast on `void`:
- `void` #f1ece1: background
- `bone` #1d1b18: 14.6:1
- `ash` #6b665d: 4.84:1
- `line` #d9d2c4: 1.28:1, close to the dark theme's 1.37:1
- `signal` #ce2422: 4.57:1, which also covers the background-coloured text on Lock in

Tier colours: Pwned #ce2422 (the light `signal`), Weak #9b4a0e, Mid #754f0b, Strong #425209, Uncrackable #074c13. Contrast runs from 4.57:1 for Pwned to 8.69:1 for Uncrackable. On the light background the ramp is reversed, with better tiers darker. To pass 4.5:1 on paper, a green can't be lighter than about OKLab L 0.51, while a red can reach about 0.55, so red has to sit at the light end. Under the D26 deuteranopia simulation the tiers keep their order, with OKLab lightness 0.567, 0.514, 0.466, 0.415 and 0.366. Each step is about 0.05, more than the smallest D26 step. At this lightness Weak, Mid and Strong come out as burnt orange, ochre and olive. The tier label still appears next to every colour (R25).

## D44. One type family (T47, amends D25)
All text uses IBM Plex Mono, which replaces Archivo for prose, buttons and dialogs. The body sets it once, so elements don't repeat `font-mono`. Doto stays on the Pwnedle wordmark only. Plex Mono loads at weights 400 and 600; buttons use 600. Mono runs wider than Archivo, so the about page is capped at 65 characters a line (`max-w-prose`). The reveal note uses the full column, so on desktop it lines up with the ratio row and meter above it (T76). The how-to-play dialog is already narrower than that.

## D45. Phones can play the dev server (T50)
`next.config.ts` lists this Mac's address on the local network in `allowedDevOrigins`, so a phone on the same Wi-Fi can play `npm run dev`. Without it Next 16 blocks the dev scripts and the page never hydrates. If the Mac's address changes, update the entry.

## D46. Enter plays the round (T51)
Enter anywhere on the round locks in once the player has moved the slider or typed in the box, and moves focus to the button. Before that, Enter sends nothing and, on desktop, moves focus to the guess box; a mouse click on Lock in still sends the default 0. While the reveal plays, the first Enter only skips to its end (T43); Enter after the button shows moves to the next password. Enter on a link or another button, or while a dialog is open, keeps its own behaviour. On desktop, a Next pressed from the keyboard or clicked with a mouse puts focus in the next guess box, and a touch or pen tap doesn't. On a touch screen (`(pointer: coarse)`) nothing moves focus into the guess box, so the phone keyboard only opens when the player taps the box. iOS can report a tap's click with an empty pointerType, so the pointer type alone isn't enough.

## D47. Hash background (T49, amends D25 and D37)
Faint columns of SHA-1 hex pairs drift up or down behind every page, a nod to how Pwned Passwords lookups work. Harry chose it over a node network, a circuit-board version of that network, a dot-matrix "breach dump" and no background. One canvas in `app/backdrop.tsx` draws it in the `line` colour, in IBM Plex Mono, so it follows the theme.

About a third of the 34px column slots carry glyphs. Each drifts at 4 to 12px a second and fades in and out over 18 to 40 seconds, with the fades staggered so about half show at once. On desktop the columns stay in the margins, at least 24px clear of the content column, and both margins get the same number. Phones have no margins, so the columns run across the screen, behind the text, at 45% strength in the dark theme and 28% in the light.

On desktop no glyph sits behind text. On phones a glyph passing behind red text (the Pwned tier, the ratio, errors) drops it from 4.52:1 to about 4.0:1 at worst in the dark theme, and from 4.57:1 to about 4.25:1 in the light theme, for as long as the glyph is there. This is accepted because the tier is always written out as a word next to its colour (R25, D26). Other text stays at 4.5:1 or above: in the light theme 28% is the most the muted `ash` text allows (4.50:1), so the light theme on phones is fainter than the dark. T54 looks for a way to keep red text at 4.5:1 as well.

It redraws at most 24 times a second, which is 20 on a 60Hz screen. Browsers don't run `requestAnimationFrame` in a hidden tab, so it pauses there. With reduced motion it draws one still frame and redraws only when the window size or theme changes. D37's 150 to 250 ms limit is for interface feedback, so it doesn't apply to this slow drift.

## D48. Reopening a reveal (T56)
Each row in the end screen's breakdown is a button that reopens that password's reveal, at home and in the archive. The view looks like the round did: the prompt, the password window with its progress and dots, the reveal, and "Back to results" where Next was. It replays the D42 sequence, tier sound included, and mute and reduced motion apply as they do in the round. It reads only the saved game: no guess goes to the API, the saved game, stats and streak stay as they were, and no Umami event is sent. The reopened view isn't saved either, so a refresh lands on the end screen. "Back to results", or Escape once the reveal has landed, returns to the end screen without its fade and puts focus back on the row. While the reveal plays, Escape only skips, like any other key.

## D49. Theme days (T58, supersedes R6 and D13 for theme days)
A puzzle file can set `"theme"`: `"halloween"`, `"christmas"` or `"newyear"` so far. Allowed themes are listed in `THEMES` in `lib/config.ts`, and `pipeline:validate` reports any other value as an error. Days without a theme are still random mixes (R6, D13). R3, R5 and D33 apply to theme days as well.

On a Halloween puzzle, two carved pumpkins sit on the top edge of the password window, at the right. They show in the round, in reopened reveals and on the end screen, at home and in the archive. `docs/art/` has no pumpkin drawing, so `app/pumpkin.tsx` draws them with 1px lines in `ash`, like the nav icons. They are 20px tall and sit in the gap above the window, clear of the text and the reveal, and screen readers skip them. The theme goes to the browser with the passwords, which reveals nothing about the counts (R13). In the archive list, a theme day shows an emoji and a label next to its number, such as "🎃 halloween special". `THEME_TAGS` in `lib/config.ts` sets them for each theme (T77).

## D50. Halloween special (T58a, amends D47 and D49)
On a Halloween day the header, background and end screen change as well as the password window. Everything stays inside D25: no green text, no glitch effects.
- A decoration-only `pumpkin` colour token (#ff7518 dark, #a84a00 light, both above 4.5:1 on `void`) colours the wordmark and a "halloween special" label under it. It is never placed next to a tier colour.
- The hash background switches from `line` to `pumpkin-line` (#3b2414 dark, #f0cda8 light). Each is a pumpkin tint with the same luminance as `line`, so the D47 strengths and contrast figures still hold. About one column in six, at least one and starting from a random column, carries a hex word every 5 to 9 rows: B00, DEAD, BAD, 0DD, FADE, and now and then DEAD over BEEF.
- A 1px cobweb sits in the top-left bracket corner of the password window, clear of the title bar text. A line spider hangs on a thread from the header rule. It drops in on a spring with a 2px bob, once per browser session, and stays still under reduced motion.
- On the end screen, a solid pumpkin sticker with its face cut out sits on the laptop lid of the tier drawing. Its position is set per tier, measured from `public/art`.
- The share text adds 🎃 after the puzzle number (R19).
The header and background belong to the layout, which never sees the puzzle. Instead, the round's decoration carries `data-event="halloween"`, and a `halloween` CSS variant matches it with `:has()`. The round is server-rendered, so the page is themed from the first paint. The variant skips pages that Next has hidden after navigation.

## D51. Daily score counts (T63, supersedes D8's "no database" for this data only)
`/api/scores` keeps, for each date, how many players finished the daily puzzle with each total from 0 to 500, so T64 can show how everyone did. It lives in Upstash Redis on the free tier, added through Vercel, as one hash per date (`scores:<date>`), reached over Upstash's REST API with `fetch`, so there is no new package. Writes use `KV_REST_API_URL` and `KV_REST_API_TOKEN`, and reads use `KV_REST_API_READ_ONLY_TOKEN`. These keys exist only in Production. Without them, in dev, tests and previews, an in-memory store stands in.

The route rescores the five guesses with `lib/scoring.ts` and the puzzle file and never takes a score from the browser. It refuses dates before UTC today-1 or outside the serving window (R2), anything other than five whole-number guesses from 0 to 100,000,000 (R8), and bodies over 1,000 characters. It stores no IDs, IP addresses, user agents or cookies, and logs only store errors. The browser sends a daily game once, on See results, and archive games never send. The saved game is already `done` by then, so a refresh never sends it again. Anyone can still post made-up guesses, and a player on two devices counts twice; both are accepted. Everything else stays in localStorage, and there is still no login.

T65 adds a rate limit and a CDN cache. Vercel counts requests per IP, so the app still stores none. A Vercel Firewall rule in the dashboard allows 30 requests per 60 seconds per IP to `/api/scores`, GET and POST together, and answers anything over that with Vercel's own 429. Hobby allows one rate-limit rule per project, so both methods share it. Over-limit requests never reach the function or Upstash. A GET that returns counts carries `Cache-Control: public, s-maxage=15, stale-while-revalidate=30` (T69), so the CDN serves repeat reads and a revisit can lag new scores by up to about 45 seconds. A 404 or 503 is never cached. Since T69 the POST adds the total with HINCRBY, reads the hash back with HGETALL using the write token, and returns `{ counts }`. POSTs are never cached. A failed POST, a 429 included, only hides the chart; the rest of the end screen is unaffected.

## D52. How everyone did on the end screen (T64)
One line under the total, at every size. From 10 players it says "Better than X% of today's players". Under 10 it gives a rank, since a percentage of a handful says little: "You placed #R of T so far today", where T counts the player and R is 1 plus the players with a strictly higher total, so ties share a rank (T71). An archive game says "You'd have placed #R of T that day". A daily game opened from the archive page was sent, so it says "You placed #R of T that day". Its counts already hold it, so T70 never adds it locally and it counts once in T, the bars and the tiers. A player who is alone sees "You're the first player today". In archive games the other lines also say "that day" in place of "today". The line stays on one line at 360px. The chart shows at every player count, down to a single bar: 20 bars of 25 points in the tier colours with this player's bar marked "you", then the five tiers with their share of players. From lg (1024px) up the chart takes a column beside the breakdown, so the end screen grows no taller. That column is held open from the first render, so the breakdown never narrows when the counts arrive; if the read fails, or an archive day has no players, it collapses once. On phones the chart sits under Share result and the page scrolls further, which is accepted.

A daily game was sent on See results (D51), so the counts are taken to hold it once: one player at the player's total is dropped before working out "better than" and the rank. "Better than" counts only strictly lower totals among the others, rounded down. The chart and the player count then add the player back once. Archive games read that day's counts and never send. T70: the browser adds an archive game's total to the chart and the tier breakdown, so its bar shows marked "you" and the header reads "N players + you". "Better than" and N still count only that day's real players.

T69: the end screen of a game sent during this visit uses the counts its POST returned and never reads the cached GET, so they always include the player. Before T69 a cached GET from before the POST could drop another player with the same total and show "You're the first player today" to someone who wasn't. A reload or a later visit reads GET and assumes it includes the player; a reload within the cache window can still be off by one player, which is accepted. Coming back to the tab (`visibilitychange`) reads GET again. Counts only grow, so the end screen keeps the highest count per total across its reads, and a stale GET can't take out a player that an earlier read included. If a later read fails, the chart stays as it was.

## D53. Hardest password of the day (T72, extends D51)
Each POST to `/api/scores` also adds the five passwords' points to a second hash per date, `points:<date>`, with fields 0 to 4, and adds 1 to its `n` field. It holds only sums, which can't be traced back to a player, and like D51 it stores no IDs, IP addresses or cookies. Averages divide by `n`, not by the player count in `scores:<date>`, because players who finished before T72 shipped have a total but no points. Days before T72 have no points hash at all. GET and the POST reply add `averages`, each rounded to one decimal, once `n` reaches 10, and leave it out below that. The end screen then adds one line under the tier breakdown in the "how everyone did" column: "Password N was today's hardest: players averaged X points", or "that day's" in archive games. The hardest password has the lowest average, and on a tie the first one wins. Each POST now uses 9 Upstash commands instead of 2, and each GET uses 2 instead of 1.

## D54. Christmas special (T60, follows D50)
A Christmas day gets the same kind of dressing as Halloween, kept just as quiet. Nothing changes the tier colours or the contrast of any text.
- The hash columns alternate between two decoration-only tints, `holly-line` green (#152f1b dark, #badac0 light) and `berry-line` red (#41211f dark, #f4c8c4 light). Like `pumpkin-line`, each matches the luminance of `line`, so the D47 strengths and contrast figures still hold. The word columns carry DEC25, C0C0A, BE11 and C0A1, and now and then FA1A over 1A1A.
- Light snow: `*` flakes in the `line` colour, at the same strength as the columns and in the same places (the margins on desktop, the whole screen on phones). They fall at 8 to 20px a second and sway a few pixels. Under reduced motion they stay where they are.
- A "christmas special" label under the wordmark, with "christmas" in `holly` green (#2a6e35 light, #4cbb5c dark) and "special" in `berry` red (#b3222e light, #dc6a70 dark). The dark berry is a softer red than the accent. Each colour passes 4.5:1 on `void` in both themes. This is an exception to D25's colour rules for the theme label only; buttons and errors keep red to themselves. The wordmark keeps its usual colour.
- A line tree and a wrapped present sit on the password window's top edge, where the pumpkins go on Halloween, in 1px `ash` lines and hidden from screen readers.
- On the end screen, a solid Santa hat sticker sits on the laptop lid, placed like the pumpkin.
- The share text adds 🎄 after the puzzle number (R19). It takes the emoji from the theme's archive tag.
A `christmas` variant works like the `halloween` one, through `data-event="christmas"`. The canvas reads the two tints from its CSS `fill` and `stroke`, which it doesn't otherwise use, because computed styles give them as plain rgb that a canvas can draw with.

## D55. New Year special (T61, follows D54)
A New Year day is dressed like Christmas, just as quietly. Tier colours and text contrast don't change.
- The hash columns alternate between `gold-line` (#e9d098 light, #342913 dark) and `silver-line` (#ccd2da light, #262a32 dark). Each matches the luminance of `line`, so D47 still holds. The word columns carry 2027, C0FFEE (for the morning after) and CAFE, and now and then DEC31 over 0101. A long word in an edge column shifts in so it isn't cut off by the screen edge.
- Small firework bursts in place of the snow: eight 1px rays in `line`, about one per 40,000px² in the same places as the columns. They stay in place and fade slowly in and out. Under reduced motion they don't change.
- A "new year special" label under the wordmark, all in `gold` (#835e00 light, #e2b33c dark), which passes 4.5:1 on `void` at 5.0 and 10.07. The wordmark keeps its usual colour.
- A line firework and two clinking champagne flutes sit on the password window's top edge, in 1px `ash` lines and hidden from screen readers.
- On the end screen, a solid party hat sticker (a cone with a stripe cut out and a pompom) sits on the laptop lid.
- The share text adds 🎆 after the puzzle number (R19), taken from the tag "🎆 new year special".
A `newyear` variant works like the `christmas` one, through `data-event="newyear"`.

## D56. New tier bands (T80, supersedes R11's bands)
The bands are now Uncrackable 85 to 100, Strong 70 to 84, Mid 40 to 69, Weak 15 to 39 and Pwned 0 to 14, for each password and for the daily average. Past games and past days take the new bands too. Stats, the share text, the daily tier and the crowd chart already work tiers out from scores. Saved games also store each result's tier name, so `loadGame` works it out again from the score; that replaces D40's Medium-to-Mid fix. Each band edge times 5 (75, 200, 350, 425) is still a multiple of 25, so each of the crowd chart's 25-point bars still sits in a single tier.

## D57. Stats highlights (T81)
The stats dialog adds highlights, worked out in the browser from saved daily games. Archive games never count (R18), and no request goes to the server.
- Best days and worst days: up to 3 each, by daily total, with the puzzle number, date, total and daily tier. Ties go to the more recent day. The best list fills first and the worst list takes the 3 lowest of the days left over, so a day never appears in both. With 3 games the worst list is empty and hidden, and it fills as games are added. The whole section stays hidden until 3 daily games are finished.
- Each day links to its puzzle: today's to the home page, earlier days to `/archive/<number>`. A finished game opens on its end screen there, and the dialog closes on the click.
- Best guess and worst miss: the reveals closest to and furthest from the count, by the same ratio the reveal shows. They come from every saved daily reveal, including an unfinished game's, and ties go to the more recent reveal. Each shows the password, puzzle number and the reveal's wording ("4.2× too low", "Exact").
- Saved games had no password text before T81. Each new result now saves its password, and an older result shows "password N" instead.

## D58. Entrances and growing bars (T85, amends D37, D42 and D52)
D37 says nothing scales; bars are now the one exception. The crowd chart's bars grow up from the baseline and the tier bars grow from the left, each over 400 ms and 30 ms apart, with no overshoot. Everything else keeps to D37's 200 ms fades and 4px rises: the breakdown rows on the end screen (40 ms apart, done in 360 ms), the rank and hardest-password lines, and the best and worst rows in the stats dialog (40 ms apart). Only transform and opacity animate.
- Each entrance plays once per page load. Reopening the stats dialog, returning from a reveal, changing theme, a new read of the counts, or moving to another page and back never replays it. If a player finishes a second game in the same page load, its rows and chart appear without these entrances.
- The chart enters when the counts arrive. Until then the page holds the space of the chart, the rank line and the hardest-password line at every size; D52 held only the desktop column. Under 10 players the hardest-password line stays empty and keeps its space. If the read fails, all three collapse at once.
- The share message fades in, stays for 5 seconds and fades out. It keeps its space afterwards, so the lines below it don't move. With reduced motion it appears at once and stays.

## D59. Generate drafts daily (T86, supersedes D22's Monday schedule)
The generate Action runs every day at 06:17 UTC. The weekly run due on 7 December 2026 never started, probably because of a GitHub Actions outage that evening, and GitHub sends no email for a run it never creates. Drafts ran out after 13 December until Harry started a run by hand. `pipeline:generate` only writes days that have no file, so a normal run adds one draft and the next run fills any day a skipped one missed. A day now goes without a puzzle only after about two weeks of missed runs. The cost is a small commit and a deploy each day.
