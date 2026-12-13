# Canon register: vosswaterfalls.no v2

A piece becomes canon only when the owner says it is right and gives a GO.
Each canon version is recorded here and tagged in git (`canon/<piece>-v<N>`).
A later change to a canon piece is visible against its tag; a new canon
version goes through the same gate again.

| Piece | Version | Tag | Approved |
|---|---|---|---|
| Navbar | v1 (superseded by v2) | `canon/navbar-v1` | 2026-10-01 19:29 (+02:00) |
| Navbar | v2 | `canon/navbar-v2` | 2026-10-07 16:37 (+02:00) |
| Navbar | v2.1 (fix to v2) | `canon/navbar-v2.1` | 2026-10-08 15:56 (+02:00) |
| Navbar | v2.2 (mobile menu closes after the toggles) | `canon/navbar-v2.2` | 2026-10-09 20:42 (+02:00) |
| Navbar | v2.3 (ink adapts to light pictures) | `canon/navbar-v2.3` | 2026-12-12 12:14 (+01:00) |
| Navbar | v2.4 (steadier ink on load, no frosted flash) | `canon/navbar-v2.4` | 2026-12-13 18:07 (+01:00) |
| Navbar | v2.5 (dark ink gets a little more body) | `canon/navbar-v2.5` | 2026-12-13 18:17 (+01:00) |
| Footer | v1 | `canon/footer-v1` | 2026-10-09 20:44 (+02:00) |
| Footer | v1.1 (vignette, tablet margins) | `canon/footer-v1.1` | 2026-10-10 11:04 (+02:00) |
| Footer | v1.2 (dark map a little more visible) | `canon/footer-v1.2` | 2026-10-28 13:20 (+01:00) |
| Observe (page type) | v3 | no tag (page type); file `src/page-types/observe-feed-v3/ObserveFeedV3.tsx`, blob `3de3eddebfd3`, last changed in `d786a99` | 2026-12-07 11:23 (+01:00) |
| Culture & History (page type) | v5 | no tag (page type); file `src/page-types/culture-feed-v5/CultureFeedV5.tsx`, blob `f7ae94abcb2a`, last changed in `90ab6ec` | 2026-12-12 12:17 (+01:00) |
| Experience (page type) | v3 | no tag (page type); file `src/page-types/experience-article-v3/ExperienceV3.tsx`, blob `d1c0b7c715db`, last changed in `0dcc96e` | 2026-12-13 13:24 (+01:00); refreshed 2026-12-13 19:58 (+01:00) |

## Navbar v1

**Approved:** 2026-10-01, by the owner, after review on the live preview
(Tvindefossen first, then all pages), with a GO.

**Reference:** the canon Replit mockup `/__mockup/preview/nav/SiteNavDesktop`,
measured on 2026-10-01.

**What is canon**
- Look: one constant bar, never transparent: "soft",
  `rgba(19, 20, 22, 0.28)` + `blur(5px)`, at every scroll position.
- Hides after scrolling down past one viewport height.
- Reveals after scrolling up an accumulated 20% of the viewport height.
- Mobile breakpoint: viewport < 768px.
- Component: SiteNav from the webglobals export
  (`replit-cloudflare-adapter-shell`), unchanged.

**Files** (moved on 2026-10-02 into the globals structure; content unchanged,
same git blob ids as at approval)
- `src/globals/navbar/component.tsx`: `da4b9ccf876c1504633aeefd5edbaf5037d42d9e`
- `src/globals/navbar/behavior.ts`: `aba32a6f0fdd85b03d5390eb4f26d2459a9a1e3a`

**Locked as** navbar 1.0.0 in `globals.lock.json`; the build fails if the
files in `src/globals/navbar/` differ from the lock.

**Where it applies:** every page. The shell (`src/shell/SiteShell.tsx`) is the
only place the navbar is mounted, and every page type goes through the shell.

## Navbar v2

**Approved:** 2026-10-07, by the owner, with a GO, after review on the live
preview (desktop, mobile, tablet portrait). Supersedes Navbar v1.

**What is canon**
- One shell surface: bar and drawer are the same surface (no seam); the drawer
  opens on hover (120 ms), with a 200 ms close grace; it slides open under Explore.
- Items: rest and lit colours are fixed (no transparency), the same rule for main
  and sub-items. Current section is marked with a red square before the item.
- Mobile and tablet portrait (up to 1023 px wide, upright): slide-up full-screen
  menu. Veil with blur; fade in 0.48 s, whole menu fades out together on hide
  (text does not animate). Bottom of the list is fixed, 7% of the screen height
  above the footer; opening Explore moves only the lines above it upward. On a
  page inside Explore the menu opens already expanded. Two taps on Explore from
  outside it (expand, then go).
- Hide and reveal on scroll: unchanged from v1 (`behavior.ts`).
- Component: `src/globals/navbar-next/` (version 2.0.0). The v1 files stay in
  `src/globals/navbar/` unused, apart from `behavior.ts`, which the shell still uses.

**Where it applies:** every page, mounted only by the shell.

## Navbar v2.1 (fix to v2)

**Approved:** 2026-10-08, by the owner, with a GO. Navbar v2 stays canon; this is
a fix. The red current-page marker is now drawn on items that are not links yet
(Learn, Experience), on the desktop drawer and the mobile menu. Before, those
items lit up as active but had no marker. Locked as navbar-next 2.0.1.

## Navbar v2.2 (addition to v2)

**Approved:** 2026-10-09, by the owner, with a GO, after trying it on a phone. Navbar v2
stays canon; this is an addition. On the mobile menu (and tablet held upright), tapping the
dark/light toggle or the audio toggle closes the menu after a 200 ms beat, with the usual
0.48 s fade, returning the visitor to the page. Desktop is unchanged. Locked as
navbar-next 2.0.2.

## Navbar v2.3 (addition to v2)

**Approved:** 2026-12-12, by the owner, with a GO, after trying it on the preview pages. Navbar v2 stays
canon; this is an addition. Locked as navbar-next 2.0.4 (2.0.3 was a draft step and never canon).

**What is canon**
- The bar reads the brightness of the picture behind it, on load and while scrolling, with a look-ahead of
  about 54 px on the side the content arrives from. Above 0.62 the wordmark, labels and icons ease (0.22 s)
  to a dark ink (`#1A1714`, resting `#4A443D`); below 0.52 they ease back to the light ink.
- While the ink is dark the bar is bare (no tint, no blur); the dark glass returns with the light ink.
- Never applies on the dark glass state, the open drawer or the open mobile menu. If a picture cannot be
  read, the ink stays light. A page can decide with `data-nav-ink="dark"` or `"light"`.
- The menu marks Culture v4 and v5 as current (Explore and Culture & History).

**Where it applies:** every page, mounted only by the shell.

## Navbar v2.4 (addition to v2.3)

**Approved:** 2026-12-13, by the owner, after trying it on his phone. Navbar v2 and v2.3 stay canon; this
refines how the ink is decided. Locked as navbar-next 2.0.5.

**What is canon (in addition to v2.3)**
- The bar reads what is SEEN behind it: the dark fade a page paints over its picture (linear gradients, with
  their opacity) counts; plain tints such as an intro veil that fades away do not.
- Switching points: dark ink above 0.50, back to light ink below 0.40 (were 0.62 / 0.52).
- The same reading at rest and at the very top as when scrolling down (the strip arriving from below is read too).
- No frosted flash on load: the bar is bare until its first reading (a picture still loading is waited for at
  most 1.4 s); the first reading applies at once. During the first 3.5 s of a page, and for 1.2 s after the
  viewport changes, a later change of ink needs two agreeing readings about 250 ms apart.
- Related, outside the global: the frame hides the page until the shell has measured the screen, so the
  server's wide first paint never shows on a phone (`SiteLayout.astro`, `site.css`, `SiteShell.tsx`).

**Where it applies:** every page, mounted only by the shell.

## Navbar v2.5 (addition to v2.4)

**Approved:** 2026-12-13, by the owner, after trying it on his phone ("the difference is subtle but real").
Navbar v2, v2.3 and v2.4 stay canon; this refines the dark ink. Locked as navbar-next 2.0.6.

**What is canon (in addition to v2.4)**
- While the ink is dark (dark ink on a light picture), the wordmark and the labels get a 0.35 px outline in
  their own colour (no change in width), and the icons are drawn 0.3 px heavier (menu lines 1.8 px, sound
  icon 1.4 px, theme icon 1.5 px). Both ease in and out with the 0.22 s ink fade.
- The light ink is unchanged. The close icon (menu open) is unchanged.

**Where it applies:** every page, mounted only by the shell.

## Footer v1

**Approved:** 2026-10-09, by the owner, with a GO, after review on a phone (dark and light).

**What is canon**
- A closing room one step deeper than the page, in dark and in light (they fade with the theme):
  dark `#131210`; light a neutral mid stone `#B9B6B0`. No red, no quote, no added colour.
- Wordmark "Voss Waterfalls" as a link home; links Home, Explore, The Cabin, Contact,
  Compliance (Contact and Compliance are plain text until their pages exist). Links use the
  waterfall detail behaviour: a dim underline at 3 px that fades on hover.
- A faint outline map of Vestland (from Kartverket municipality data, CC BY 4.0) with Voss a
  small step lighter in dark and darker in light, so it reads as relief. Same low contrast in both modes.
- The Vf mark at the right of the last row, level with the "Voss, Norway" line: off-white at 40%
  on dark, black at 45% on light; 45 px high on phones, 56 px from 600 px wide.
- Generous space above the wordmark (7 / 6 / 5 rem on desktop / tablet / phone).
- Component: `src/globals/footer-next/` (version 1.0.0). The Vf is the owner's own mark; the web
  files are PNGs, to be replaced by a vector version. The map is a simplified outline that can be
  refined.

**Known and accepted**
- Link and small text are about 3.7:1 on dark, below the 4.5:1 minimum for small text, by choice for
  the mood; light is about 4.5:1. To be reconsidered before launch.
- Shown only on the -v2 pages. The footer is mounted for every page only when the owner decides
  (as the navbar was).
- No privacy, cookie or booking links yet; they come with the Contact and Compliance pages.

## Footer v1.1 (addition to v1)

**Approved:** 2026-10-10, by the owner, with a GO, after review on a phone and an iPad (dark and
light, portrait and landscape). Footer v1 stays canon; this is an addition. Locked as footer-next 1.1.0.

**What is added**
- A soft vignette over the map, one radial layer under the type: clear in the middle, shading
  toward the edges on all four sides. On phones the centre sits lower (70% down) and the strength is
  a little lower. Dark and light are tuned separately so they look alike: the light one is a larger
  oval. A straight fade in both modes.
- Side margins on tablets: 3rem from 600 to 1023px wide, 4rem from 1024 to 1279px, so the footer no
  longer sits on the gutter in portrait. From 1280px up it is unchanged (1200 wide, centred). On the
  1024 to 1279px range the map is kept on the page.

**Known and accepted**
- Carried over from v1: link contrast on dark, shown only on the -v2 pages, no privacy, cookie or
  booking links yet.
- The Vf is still a PNG; a vector version is planned. The map is a simplified outline that can be
  refined.

## Footer v1.2 (addition to v1.1)

**Approved:** 2026-10-28, by the owner, with a GO, after review on phone and desktop. Footer v1 and v1.1
stay canon; this is an addition. Locked as footer-next 1.2.0.

**What is added**
- Dark mode only: the map is a little more visible. Land `#191715` to `#1B1917`, Voss `#1E1C1A` to
  `#22201E` (same warm hue). Light mode and everything else are unchanged.

**Known and accepted**
- The dark map stays quiet by design; on a screen with low backlight it can still read as faint.

## Observe v3 (page type)

**Approved:** the design on 2026-10-25 (phone, tablet and desktop); registered as canon by the owner on
2026-12-07. Page types carry no tag and no lock: the reference is the file's git blob (above). A later
change to this file is visible against it and goes through the same gate again.

**What is settled:** the card (picture 4:5 on phone, square on tablet and desktop; photo exposure 0.9 only;
edge vignette to `rgba(10,8,6,0.46)` at the corners, farthest-corner oval, clear to 58%, lower half masked; the
caption bowl; the caption in `#E6E1D9`, weight 300). Details are in the Day 6 memo.

**Not part of this:** making v3 the live Observe page. That is a separate decision; the live route
`/explore/nature/observe` still shows the earlier page.

## Culture & History v5 (page type)

**Approved:** the design 2026-10-30 (phone, tablet, desktop; "v5 is done"); the card vignette in blue slate
2026-12-12; registered as canon by the owner on 2026-12-12. Page types carry no tag and no lock: the reference
is the file's git blob (above). A later change to this file is visible against it and goes through the same gate.
Observe v3 (registered 2026-12-07) was confirmed canon again the same day; its file is unchanged.

**What is settled**
- Phone (under 600 px): swipe pager with the cover card (counter 0 / 15, "<< Swipe this card left to start", one
  opening nudge of 15 px after 1 s), progress strip, next-card peek.
- Tablet and desktop: one scrolling 600 px column; the shared hero with three lines (Explore · Culture & History /
  Culture & History / 15 fun short stories about Norway); in-place "Read on", one story open at a time, at least
  four lines of text before "Read on"; hero text on the body edge (option A, the shared `Hero`).
- Card pictures: Observe's edge vignette all round, in blue slate `rgba(38,54,82,0.42)` (tablet and desktop).

**Not part of this:** making v5 the live Culture page (the live route `/explore/culture-history` still shows the
earlier page), and the indexing question (one page or 15 addresses), which is parked.

## Experience v3 (page type)

**Approved:** 2026-12-13, by the owner, after trying it on the preview (dark and light). Registered as canon by the
owner on 2026-12-13; locked again as it now stands (blob `d1c0b7c715db`, last changed in `0dcc96e`) on 2026-12-13
19:58, after the chapter and lede refinements below. Page types carry no tag and no lock: the reference is the file's git blob (above). A later change
to this file is visible against it and goes through the same gate.

**What is settled**
- The shared compact hero with its text on the body edge (option A); on tablet the hero text and the 600 px reading
  column are centred, as on Culture and Observe.
- A continuous reading walk (Source Serif 4 body, sensory lines as quiet sub-quotes), and, when the copy has headings,
  chapters: an italic title (no counter), each chapter on its own band, alternating between the page surface and
  the page background, in dark and in light.
- Closing: the two "Continue" cards.
- The first chapter sits on the page background, so the hero fade runs on into it; the surface bands start at
  chapter 2 and alternate from there.
- The opening line of an article that starts with one is the first ordinary paragraph under the first chapter title
  (same body text, no italic, no divider). Colour details (for example a red hairline) are deferred until all pages
  are done and can be tried across the whole site.
- Chapter titles are copy: they live in Sanity as heading blocks. Provisional titles were added on 2026-12-13 to
  three articles (Cold Water, Warm Birch; Late April Under a Full Moon; The Feel of Folgefonna); the other three
  stay continuous.

**Not part of this:** making v3 the live Experience page (the live route `/explore/nature/experience/<slug>` still
uses the earlier page type), and the Experience index page.
