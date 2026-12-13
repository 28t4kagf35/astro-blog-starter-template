# navbar-next: changelog

## 2.0.6 (draft: Navbar v2.5; builds on canon Navbar v2.4; tag follows the owner's check on his phone)

- Dark ink gets a little more body, because dark on a light picture looks thinner than light ink on glass.
  While the ink is dark the wordmark and the labels get a 0.35 px outline in their own colour (no change in
  width, so nothing shifts), and the icons are drawn 0.3 px heavier (menu lines 1.5 to 1.8 px, sound icon
  1.1 to 1.4 px, theme icon 1.2 to 1.5 px). Both ease in and out with the 0.22 s ink fade. The light ink is
  unchanged. (The close icon only shows with the menu open, where the ink is always light.)

## 2.0.5 (canon: Navbar v2.4, approved 2026-12-13; builds on canon Navbar v2.3)

- Steadier ink on load. A photo whose brightness sits near the switching point made the ink flip twice
  while a phone page settled (the sharper picture arriving, the browser bar folding away and the picture
  re-cropping). Now, during the first 3.5 s of a page and for 1.2 s after the viewport changes, a change of
  ink needs two agreeing readings about 250 ms apart. After that it is immediate, as before.
- The bar now reads what is SEEN behind it, not the raw photo: it takes into account the dark fade a page
  paints over its picture (linear gradients and plain tints, with their opacity). Before, the bar over the
  dark foot of a hero still read the bright snow underneath and kept its dark ink, which then vanished.
- No frosted flash on load: until the first reading (a few tenths of a second; a picture still loading is
  waited for at most 1.4 s) the bar is bare, then it takes its look: frosted with light ink, or bare with dark
  ink. The first reading applies at once; the two-reading rule only guards later changes. A page with no
  picture under the bar gets its frosted pane fading in (0.26 s) after the load instead of from the first paint.
  Plain tints over a picture (an intro veil that fades away) are not counted in the reading, so the first
  reading does not change when the veil clears.
- The same answer at rest as in motion: at rest and at the very top of a page the bar now also reads the strip
  arriving from below (as when scrolling down). Before, it read only the strip directly under the bar until
  the first scroll, so a sky that reads just under the switching point started with light ink and turned dark
  only after the first scroll.
- The switching points are lower: dark ink above 0.50, back to light ink below 0.40 (were 0.62 / 0.52). A sky that
  reads between the old two points (about 0.55) used to start with light ink and the frosted pane, turn dark
  after the first scroll, and then stay dark; now it starts dark. On a bare bar dark ink is also the better
  contrast from about 0.5 upward.
- Nothing else changes (look-ahead, 0.22 s fade, bare bar while the ink is dark, `data-nav-ink`).

## 2.0.4 (canon: Navbar v2.3, approved 2026-12-12; builds on canon Navbar v2.2)

- The bar adapts to a light picture behind it (sky and the like): it reads the brightness of the picture
  under the bar, on load and while scrolling, and when that is above 0.62 the wordmark, labels and icons
  ease (0.22 s) to a dark ink (`#1A1714`, resting `#4A443D`); they ease back below 0.52. While the ink is
  dark the bar is bare (no tint, no blur), so nothing can clash with the picture; the dark glass returns with
  the light ink. It never applies on the dark glass state, the open drawer or the
  open mobile menu, which keep the light ink. If the picture cannot be read, the ink stays light.
- It looks ahead: besides the rows under the bar it samples a strip of about 54 px on the side the content is
  arriving from (below when scrolling down, above when scrolling up), so the ink changes as the new picture
  approaches, not after it has arrived.
- A page can decide for itself: `data-nav-ink="dark"` or `"light"` on an element behind the bar.
- Culture v4 and v5 show their place in the menu (Explore and Culture & History marked).

## 2.0.3 (never canon; folded into 2.0.4)

- The new Culture & History page (`/culture-v3`) and the new Observe page (`/observe-v3`) now show their
  place in the menu, like their v2 pages: Explore and the page's own item are marked as current.
  Nothing else changes.

## 2.0.2 (canon: Navbar v2.2, approved 2026-10-09)

- Mobile and tablet portrait: tapping the dark/light toggle or the audio toggle in the menu now
  closes the menu (after a 200 ms beat so the toggle visibly responds; then the usual 0.48 s fade),
  returning the visitor to the page. Desktop is unchanged. Nothing else changes. Tag: `canon/navbar-v2.2`.

## 2.0.1 (canon fix: Navbar v2.1, approved 2026-10-08)

- The red current-page marker is now drawn on items that are not links yet (Learn and
  Experience), on both the desktop drawer and the mobile menu. Before, they lit up as
  active but had no marker. Nothing else changes. Tag: `canon/navbar-v2.1`.

## 2.0.0 (canon: Navbar v2, approved 2026-10-07, supersedes navbar v1)

Same code as 0.9.5, promoted to canon after review on desktop, mobile and
tablet portrait. Shown on every page. Tag: `canon/navbar-v2`.

## 0.9.5 (builds on 0.9.4)

- Tablet held upright (up to 1023px wide) now gets the mobile menu on the -v2 pages
  (chosen in the shell; the component is unchanged). Landscape and desktop keep the
  hover drawer. The canon navbar's own 767px rule is untouched.

## 0.9.4 (builds on 0.9.3)

- Mobile menu: the bottom line sits much lower (7% of the screen height above the
  footer) and the gap never shrinks, so opening Explore only moves the lines above
  it upward; The Cabin and Activities stay put. A very tall list scrolls.
- Mobile menu: on a page inside Explore (Tvindefossen, etc.) the menu opens already
  expanded, with nothing animating. On other pages, the first tap on Explore
  expands it (animated) and the second goes to the Explore home page.

## 0.9.3 (builds on 0.9.2)

- Mobile menu: the bottom of the list is fixed. Opening Explore (or Nature) animates
  only the submenu growing open; the lines above are pushed upward by it, and
  nothing moves downward or bounces. The shrinking top spacer and the changing gap
  between the main words are gone (one fixed gap, 2rem).

## 0.9.2 (builds on 0.9.1)

- Mobile menu: the text lines expand a little slower: main words slide 0.72s (was 0.57s),
  sub-items open 0.42s (was 0.32s). Desktop unchanged. Fades stay 0.48s.

## 0.9.1 (builds on 0.9.0)

- Mobile menu: reveal back to the 0.8.0 behaviour (the menu fades in while Explore
  and Nature open into place), 50% slower: fade 0.48s (was 0.32s), slide 0.57s
  (was 0.38s).
- Mobile menu: on hide only the whole menu fades out (0.48s); the text does not
  animate. The folded state is restored after the menu is fully invisible.

## 0.9.0 (builds on 0.8.0)

- Mobile menu: slower reveal (0.7s fade-in, was 0.32s).
- Mobile menu: on hide, the whole menu (veil, blur and text) fades out together
  (0.5s); the text no longer moves while it disappears. The menu's shape is reset
  only after it is fully invisible, and a page inside Explore opens with Explore
  already in place.

## 0.8.0 (builds on the canon 0.7.0)

- Mobile menu: pressing an item lights it, the touch equivalent of hover.
- Mobile menu: opened on a page inside Explore, it opens with Explore already
  expanded (and Nature, for Observe / Learn / Experience), so the current page
  shows its red square at once (on Tvindefossen: Explore, then Waterfalls).
- No grey tap flash on touch.
- Mobile menu: the whole column sits further in from the left edge (3.1rem, was 2rem),
  so the red square has room (about 1.7rem from the edge).
- Mobile menu: the large main words rest at a softer white (#CFCBC5); current or
  pressed is full white (#EDE9E2). Sub-items keep the two-colour rule of 0.7.0.

## 0.7.0 (experiment, 2026-10-07)

- No transparency on nav text: two solid colours for every item, main or sub:
  resting #A8A49E, lit (hover or current) #EDE9E2. The colour of an item no longer
  changes when the submenu opens, and Culture & History matches the rest.
- The audio and light/dark buttons use the same two colours.
- Learn and Experience (not links yet) use the same colours; their cursor stays a plain arrow.

## 0.6.0 (experiment, 2026-10-07)

- Back to a square (the dot read as a bullet point), slightly smaller than 0.4.0:
  7 px top level, 8 px large mobile items, 5-6 px sub-items.

## 0.5.0 (experiment, 2026-10-07)

- The current-item mark is a round dot, same size as the square was (try-out; 0.4.0 has the square).

## 0.4.0 (experiment, 2026-10-07)

- Expanded menu lighter again: desktop drawer 50% dark, mobile overlay 56%.
- Red square a little bigger (8 px top level, 9 px large mobile items, 6-7 px sub-items)
  and set further from the text.

## 0.3.0 (experiment, 2026-10-07)

- Expanded menu lighter still: desktop drawer 60% dark, mobile overlay 66% (blur keeps text legible).
- Current item: a small red square in front of it (6 px) instead of the left line.
- More air between sub-menu items (desktop and mobile).

## 0.2.0 (experiment, 2026-10-07)

- Expanded menu (desktop drawer and mobile overlay): more transparent, still dark
  (74% and 80%, was 88% and 93%).
- Every nav item lights up on hover, including the sub-items, the not-yet-links
  and the audio and light/dark buttons.
- Current item: a 2px red line on its left edge (as the green line on Tvindefossen's
  indented titles), replacing the underline.

## 0.1.0 (experiment, 2026-10-04)

Shown only on the `-v2` sandbox pages. The real navbar (1.2.0) is untouched.

- Desktop: the Explore panel is one surface with the bar (no seam, no doubled
  colour) and slides down like a drawer. Opens after 120 ms on hover (was 500 ms).
  Items: Culture & History, Nature (with Observe, Learn, Experience beneath), Waterfalls.
- Mobile: tapping EXPLORE opens its sub-list and the main items slide up to make
  room; tapping EXPLORE again follows the link to /explore. Tapping NATURE opens
  Observe, Learn, Experience. No arrows.
- Current section: full brightness with a thin red line under it (red as a line
  mark only). Inside the panel the current sub-page is marked the same way.
- Hover: item brightens to full and shows a faint line (pointer devices only).
- Learn and Experience have no index page yet: shown dimmed, not links.
