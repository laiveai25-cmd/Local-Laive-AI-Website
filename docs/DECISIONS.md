# Decisions

## 2026-12-27 — Services at half speed; on phones a hard flick is one chapter
**Why:** the owner found the services animation too fast. He asked for "exactly half its present speed" per scroll, evenly,
and on phones: "every hard scroll should stop at a checkpoint", while a soft scroll "should appear smoothly and continuously".
**How:** `--svc-pace` is doubled. On touch screens `chapter-steps.js` takes the finger over while the section is pinned: let go
faster than `HARD` and it plays to the next of `STOPS`; slower and it glides out. Links, keys, wheels and trackpads scroll as
usual. Words and looping scenes keep their own timing (his choice).
**Trade-off:** exactly half means twelve screens on a laptop. He also wrote "6–8 screens", which would be faster than half;
`--svc-pace: calc(4vh / 3)` gives eight. Skip and Back to the top are there for visitors who want to move on.
**Turned down:** CSS scroll snapping. It cannot tell a hard flick from a gentle swipe, and browsers differ on flicks that
go past several stops.

## 2026-12-27 — Every animation plays on scroll, for everyone; no play or stop button
**Why:** the owner's words: "The animation should always play automatically as you scroll. No animation should be paused until a
button is clicked." Devices set to less motion had a "Play the animation" button in the services section, and phones held
sideways a still picture. Both now get the animation itself, and the quote, the process steps and the section fades play there too.
**How:** the still version is gone. Less motion now means calmer, not off: things fade in place instead of sliding, tilting or
blurring, and bands and particles drift at about half speed. The services animation only moves as fast as the visitor scrolls.
**Trade-off:** visitors who are sensitive to motion can no longer switch the services animation off. Replaces the two older
entries on less motion below where they differ.

## 2026-12-27 — No opening screen; everything needed for the first screen in one trip
**Why:** the owner wants headline and buttons ready in under 2 seconds, also on slow 4G. The count to 100 alone cost 1.8
seconds on every connection. Asked to choose, he removed it and let the logo come in around the headline.
**How:** see "How a page loads" in ARCHITECTURE.md. Slow 4G phone: 4.5 s → 0.9 s.
**Turned down:** shortening the count (still a wait); splitting the start-up of the page into turns with Suspense (measured, no gain);
replacing React with a smaller library (a new dependency, for a wait nobody notices now).

## 2026-12-27 — Fonts from our own site
**Why:** Google Fonts meant two more servers before the headline could appear, and sends visitors' addresses to Google.
**How:** subsets of Google's own files (Latin, Sora 400–800), hinting kept so small text looks the same on Windows. All three
licences (SIL Open Font License) allow this; they are in `src/fonts/`. To add characters, make new subsets with fonttools.

## 2026-12-27 — "Book a demo" is a link first
**Why:** a button does nothing until the script has run, about 2 seconds on slow 4G. A link to the booking page works at once,
and without scripts. The script turns it into the booking window.

## 2026-12-27 — Movement for visitors who ask for less motion: gentler, not off
**Why:** the owner's device has that setting and he asked, several times, why things stood still. Logos, testimonials and particles
drift at about half speed there; nothing jumps or zooms.

## 2026-12-27 — Pages come from a list
**Why:** case studies and a blog are next. One frame, one HTML template and a list of pages mean a new page is one file and one
entry. **Turned down:** Next.js or Astro: not needed for a site of this size; look again if articles are to be edited by
people who don't use GitHub.

## 2026-12-24 — Light mode as variables, dark by default
**Why:** Owner's choice: visitors first see the dark site, with a switch. Every colour that was
fixed for dark is now a variable in `tokens/colors.css` ("Theme hooks") with its old value, and
`styles/theme-light.css` holds only what differs. Dark therefore looks as it did.
**Text:** small gold text in light mode uses `#86650E`, because the brand golds are too pale to read
on cream. All light-mode text measures at least 4.5:1.
**Turned down:** following the device setting; a light mode that keeps the hero dark.

## 2026-12-24 — Services by business result, one AI service
**Why:** Laive AI now sells IT services well beyond AI. The owner chose to group them by result and
to drop the three AI product names from the site. Cybersecurity is not listed: it is a partner's
service (Vendetta Security). Only problems the owner confirmed with clients are named.
**Less motion:** the section stays still for visitors whose device asks for that, but offers a button to
play it (`choosePlay` in `lib/settings.js`), because the owner's own computer has the setting or a small
window and saw only the still picture. Windows as short as 430px now get the animated version.
**The AI chapter** stays on the layers instead of cutting to a separate window (owner's choice), so the
story that starts with four problems ends with the same four solved. An approval is still given by a
person in the scene, matching the text: AI moves it along, it does not decide. All details in the
scenes (times, "Quote logged") are illustrative.

## 2026-12-12 — GitHub is the master copy (not Claude Design)
**Why:** The owner chose to make future changes in GitHub with Claude. A Claude Design
re-export would bring back the deleted files and undo the refactor.
**Turned down:** keeping the Claude Design editor plumbing (Tweaks panel, design-system
bundle) so the export could be re-synced.

## 2026-12-12 — Pre-built bundle instead of compiling in the browser
**Why:** The site downloaded the Babel compiler (~3 MB) and developer builds of React,
then compiled 11 files on every visit, on every phone. A build step on Vercel ships
one minified bundle instead. Vercel runs it automatically; nothing changes for the owner.
**Tool:** esbuild (single dependency, fast, no config). **Turned down:** Next.js / Vite —
heavier than this site needs today; revisit with pre-rendering (below).

## 2026-12-12 — React 19.2.8, pinned
**Why:** The live site used React 18.3.1 from a CDN. 19.2.8 is the version the visual
comparison was run with, so what was tested is exactly what ships. The code uses no API
that changed between 18 and 19. Versions are pinned exactly in package.json.

## 2026-12-12 — Remove everything the site doesn't load
**Why:** Owner's instruction. Everything in the repo was publicly downloadable from
laiveai.com, including 51 MB of working files, brochures and older site versions.
Removed files are still on `main` and in Git history.
**Kept on purpose:** the full set of brand design tokens (`src/styles/tokens/`, about 10 KB):
90 of 173 tokens aren't used by today's page, but they are the brand's colour, type and
spacing scale that the planned service pages and blog will use.

## 2026-12-12 — Tweaks panel replaced by `src/lib/settings.js`
**Why:** The panel only appeared inside the Claude Design editor; visitors always saw its
default values. Those values are now plain settings. Removed with it: the copper accent
variant and "replay intro" button (never reachable by visitors).

## 2026-12-12 — No image fallback file
**Why:** `brand-fallback.js` (1.9 MB of base64 images) existed for single-file exports.
It was marked "low priority" but browsers still downloaded it on every visit.

## 2026-12-12 — Visual comparison with stubbed fonts and frozen time
**Why:** Proves a refactor changes no pixels. Fonts, analytics and Cal.com are stubbed so
runs are repeatable; time, random numbers and animations are frozen. The one-off
comparison of the original (in-browser Babel) site used a local copy of React and
pre-compiled JSX in place of the CDN; see the QA report.
**Result (2026-12-12):** 61 of 62 screens pixel-identical to the original. The last one
differs by 14 pixels (at most 5 of 255 colour steps) where the film-grain overlay meets the
phone menu button; the grain's CSS is unchanged and hiding it removes the difference, so it
is browser compositing, not the site. Two original runs also differ on 6 of 62 screens
(product demo timing), which is why the comparison uses two runs of the original.

## 2026-12-24 — The page is written to HTML at build time
**Why:** visitors saw a blank page until the script ran, and search engines other than Google saw nothing.
`build.mjs` renders `Page.jsx` with `react-dom/server` (already installed with React) and the browser takes
over with `hydrateRoot`. No new library, same look.
**Rules it brings:** rendering must give the same result on the build machine and in the browser, so no
`window`, dates or random numbers there. The footer year is set again on opening for that reason.
**Turned down:** moving to Next.js or Astro. One page does not need a framework.

## 2026-12-24 — Phones: bottom bar books, top bar stays light
**Why:** two booking buttons and two menu buttons were on screen all the time. The owner chose the bottom bar
for menu, section name and booking, and the top bar for logo and light/dark switch. On the first screen the
bottom booking button is outlined, because the hero has its own gold one.
Also chosen: services in about five screens of scrolling (was seven), testimonials as a row to swipe, tighter
spacing, and lighter effects (no blurred glass, still grain, fewer hero strokes at half the frame rate).

## 2026-12-25 — One particle field behind the whole page (on trial)
**Why:** the owner wanted to see the hero's particles carried through every section, faintly.
**How:** one fixed canvas instead of one per section: the streams stay in place and dim as the hero scrolls
away. Chosen: 37.5% strength (raised by half from 25% after seeing it), half the particles, 60% of the speed, a gentler push from the pointer, 18.75% behind
the services animation, fewer frames on phones. Visitors who ask for less motion get a slow drift in every section
(it first stood still below the hero for them, and the owner reported it as not animated).
**To undo:** set `strength` and `strengthInServices` to 0 in `SETTINGS.field`.

## 2026-12-24 — One style file per section
**Why:** `site.css` had grown to 690 lines, and the same looks were also written inline in the components, so
phone rules could not reach them. Styles now sit in one file per section with its phone rules at the end.
**Proof:** laptop screens in both modes compared before and after the clean-up. What changed: the sliding
logo and framework bands (they now rest when out of sight and for visitors who ask for less motion), images
(new files, same picture), and hairline smoothing inside one small animated card.
