/**
 * SiteNavNext: experiment based on navbar 1.2.0 (see CHANGELOG.md).
 * Shown only on the -v2 sandbox pages. Desktop: one surface (bar + drawer),
 * slides down. Mobile: the main items slide up when Explore opens.
 */
import { useState, useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import type { NavScrollState } from "../navbar/component";

const FONT_SS4 = "'Source Serif 4', Georgia, serif";
const FONT_LBL = "'Raleway', system-ui, sans-serif";
const SS4_OPSZ_DISPLAY = '"opsz" 36, "wght" 300';
const SS4_SMOOTHING: CSSProperties = { WebkitFontSmoothing: "antialiased", MozOsxFontSmoothing: "grayscale" };

const DARK = {
  bg: "#1A1714", surface: "#222120", rule: "#2C2A28", muted: "#6E6A65",
  body: "#C4BEB4", head: "#EDE9E2", bq: "#7A8B74", accent: "#D43535",
} as const;

// ── Where things go ──────────────────────────────────────────────────────────
type Leaf = { label: string; href?: string };
type Cluster = { label: string; href?: string; children?: Leaf[] };
type TopLabel = "NORWAY" | "EXPLORE" | "THE CABIN" | "ACTIVITIES";

const TOP: { label: TopLabel; href: string }[] = [
  { label: "NORWAY", href: "/" },
  { label: "EXPLORE", href: "/explore" },
  { label: "THE CABIN", href: "/cabin" },
  { label: "ACTIVITIES", href: "/activities" },
];

// Nature has no page of its own; Learn and Experience have no index page yet.
const EXPLORE: Cluster[] = [
  { label: "CULTURE & HISTORY", href: "/explore/culture-history" },
  { label: "NATURE", children: [
    { label: "OBSERVE", href: "/explore/nature/observe" },
    { label: "LEARN" },
    { label: "EXPERIENCE" },
  ] },
  { label: "WATERFALLS", href: "/explore/waterfalls" },
];

// Dark ink: used on the bar when the picture behind it is light (sky and the like).
const INK = { head: "#1A1714", lit: "#1A1714", rest: "#4A443D" } as const;
// Brightness (0 to 1) of the picture behind the bar: above ON the labels ease to dark ink,
// below OFF they ease back (the gap stops flicker while scrolling).
const LIGHT_ON = 0.50;
const LIGHT_OFF = 0.40;
// While a page is settling (the first 3.5 s, and 1.2 s after the viewport changes, e.g. the phone's browser
// bar folding away) a change of ink needs two agreeing readings ~250 ms apart; afterwards it is immediate.
const SETTLE_MS = 3500, SETTLE_AFTER_RESIZE_MS = 1200, CONFIRM_MS = 250;
// Until the first reading the bar is bare (no frosted pane); a picture that is still loading is waited for at most this long.
const PENDING_MS = 1400;
type Sample = { w: number; h: number; d: Uint8ClampedArray };
const samples = new Map<string, Promise<Sample | null>>();
/** A small copy of a picture's pixels; null if the picture cannot be read (then the ink stays light). */
function getSample(src: string): Promise<Sample | null> {
  let p = samples.get(src);
  if (!p) {
    p = new Promise((res) => {
      const im = new Image();
      im.crossOrigin = "anonymous";
      im.onload = () => {
        try {
          const w = 96, h = Math.min(256, Math.max(1, Math.round(96 * im.naturalHeight / im.naturalWidth)));
          const c = document.createElement("canvas"); c.width = w; c.height = h;
          const x = c.getContext("2d");
          if (!x) { res(null); return; }
          x.drawImage(im, 0, 0, w, h);
          res({ w, h, d: x.getImageData(0, 0, w, h).data });
        } catch { res(null); }
      };
      im.onerror = () => res(null);
      im.src = src;
    });
    samples.set(src, p);
  }
  return p;
}
/** What lies on top of the picture (the hero's dark fade, an intro veil; found among the picture's later siblings): the bar must read what is SEEN,
 *  not the raw photo. Only linear gradients and plain tints are understood; anything else is ignored. */
type Overlay = { rect: DOMRect; flat: number | null; flatLum: number; dir: "up" | "down"; stops: { p: number; a: number; l: number }[] };
const lumOf = (r: number, g: number, b: number) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
function splitTop(v: string): string[] {
  const out: string[] = []; let d = 0, cur = "";
  for (const ch of v) { if (ch === "(") d++; if (ch === ")") d--; if (ch === "," && d === 0) { out.push(cur.trim()); cur = ""; } else cur += ch; }
  if (cur.trim()) out.push(cur.trim());
  return out;
}
function parseColour(c: string): { l: number; a: number } | null {
  if (c === "transparent") return { l: 0, a: 0 };
  const m = c.match(/rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:[ ,/]+([\d.]+%?))?\s*\)/);
  if (!m) return null;
  const a = m[4] === undefined ? 1 : m[4].endsWith("%") ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
  return { l: lumOf(+m[1], +m[2], +m[3]), a };
}
function overlayOf(el: Element): Overlay | null {
  const cs = getComputedStyle(el);
  const rect = el.getBoundingClientRect();
  const bi = cs.backgroundImage || "";
  const op = Math.min(1, Math.max(0, parseFloat(cs.opacity || "1")));
  if (cs.display === "none" || cs.visibility === "hidden" || op === 0) return null;
  if (bi.startsWith("linear-gradient(") && bi.endsWith(")")) {
    const parts = splitTop(bi.slice("linear-gradient(".length, -1));
    let dir: "up" | "down" = "down";
    if (/^to\s/.test(parts[0]) || /deg$/.test(parts[0])) {
      const d = parts.shift() as string;
      if (d === "to top" || d === "0deg") dir = "up"; else if (d === "to bottom" || d === "180deg") dir = "down"; else return null;
    }
    const stops: { p: number; a: number; l: number }[] = [];
    parts.forEach((part, i) => {
      const m = part.match(/^(.*?)(?:\s+([\d.]+)%)?$/);
      const col = m ? parseColour(m[1].trim()) : null;
      if (!col) return;
      stops.push({ p: m && m[2] !== undefined ? parseFloat(m[2]) / 100 : i / Math.max(1, parts.length - 1), a: col.a * op, l: col.l });
    });
    if (stops.length < 2 || stops.length !== parts.length) return null;
    return { rect, flat: null, flatLum: 0, dir, stops };
  }
  const bc = parseColour(cs.backgroundColor || "");
  if (bc && bc.a > 0 && (bi === "none" || bi === "")) return { rect, flat: bc.a * op, flatLum: bc.l, dir: "down", stops: [] };
  return null;
}
/** Brightness of one picture pixel after the overlays on top of it, at screen point (sx, sy). */
function seen(l0: number, overlays: Overlay[], sx: number, sy: number): number {
  let l = l0;
  for (const o of overlays) {
    if (sy < o.rect.top || sy > o.rect.bottom || sx < o.rect.left || sx > o.rect.right) continue;
    let a: number, lo: number;
    if (o.flat !== null) { a = o.flat; lo = o.flatLum; }
    else {
      const h = o.rect.height || 1;
      const t = Math.min(1, Math.max(0, o.dir === "up" ? (o.rect.bottom - sy) / h : (sy - o.rect.top) / h));
      let i = 0; while (i < o.stops.length - 2 && t > o.stops[i + 1].p) i++;
      const s0 = o.stops[i], s1 = o.stops[i + 1];
      const span = s1.p - s0.p, k = span > 0 ? Math.min(1, Math.max(0, (t - s0.p) / span)) : 1;
      a = s0.a + (s1.a - s0.a) * k; lo = s0.l + (s1.l - s0.l) * k;
    }
    l = l * (1 - a) + lo * a;
  }
  return l;
}
const pct = (v: string) => (v.endsWith("%") ? Math.min(1, Math.max(0, parseFloat(v) / 100)) : 0.5);
/** Brightness of what is under the bar, or null when no readable picture is there. A page can
 *  decide for itself with data-nav-ink="dark" or "light" on an element behind the bar. */
async function brightnessUnder(root: HTMLElement | null, barH: number, dir: number): Promise<number | null> {  // -1: a picture is still loading
  const els = document.elementsFromPoint(window.innerWidth / 2, barH / 2);
  for (const el of els) {
    if (root && root.contains(el)) continue;
    const decl = el.closest("[data-nav-ink]");
    if (decl) return decl.getAttribute("data-nav-ink") === "dark" ? 0.95 : 0.05;
    if (el instanceof HTMLImageElement && !el.complete) return -1; // a picture is still loading under the bar
    if (!(el instanceof HTMLImageElement) || !el.currentSrc || !el.naturalWidth) continue;
    const sm = await getSample(el.currentSrc);
    if (!sm) return null;
    // The layers painted over the picture: the siblings that follow it (a hero's fade and veil ignore the
    // pointer, so elementsFromPoint cannot list them), in paint order.
    const overlays: Overlay[] = [];
    for (let sib = el.nextElementSibling; sib; sib = sib.nextElementSibling) {
      if (root && root.contains(sib)) continue;
      const o = overlayOf(sib); if (o && o.flat === null) overlays.push(o); // plain tints (an intro veil) are not counted: they fade away
    }
    const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
    const nw = el.naturalWidth, nh = el.naturalHeight;
    const cover = cs.objectFit === "cover";
    const k = Math.max(r.width / nw, r.height / nh);
    const kx = cover ? k : r.width / nw, ky = cover ? k : r.height / nh;
    const pos = (cs.objectPosition || "50% 50%").split(" ");
    const ox = (r.width - nw * kx) * pct(pos[0] || "50%"), oy = (r.height - nh * ky) * pct(pos[1] || "50%");
    let sum = 0, n = 0;
    // Rows under the bar, plus a look-ahead strip on the side the content is arriving from (scroll direction).
    const rows = [barH * 0.25, barH * 0.5, barH * 0.75];
    if (dir > 0) rows.push(barH + 18, barH + 36, barH + 54);
    else if (dir < 0) rows.push(-18, -36, -54);
    for (let xi = 0; xi < 12; xi++) for (const sy of rows) {
      const sx = window.innerWidth * (xi + 0.5) / 12;
      const u = Math.floor(((sx - r.left - ox) / kx) / nw * sm.w), v = Math.floor(((sy - r.top - oy) / ky) / nh * sm.h);
      if (u < 0 || v < 0 || u >= sm.w || v >= sm.h) continue;
      const i = (v * sm.w + u) * 4;
      sum += seen(lumOf(sm.d[i], sm.d[i + 1], sm.d[i + 2]), overlays, sx, sy); n++;
    }
    return n ? sum / n : null;
  }
  return null;
}

const norm = (p: string) => (p.replace(/\/+$/, "") || "/");

/** Which top-level section the current address belongs to. */
function sectionOf(path: string): TopLabel | null {
  const p = norm(path);
  if (p === "/" || p === "/home-v2") return "NORWAY";
  if (p.startsWith("/explore") || ["/learn-v2", "/experience-v2", "/culture-v2", "/culture-v3", "/culture-v4", "/culture-v5", "/observe-v2", "/observe-v3", "/tvindefossen-v2"].includes(p)) return "EXPLORE";
  if (p.startsWith("/cabin")) return "THE CABIN";
  if (p.startsWith("/activit")) return "ACTIVITIES";
  return null;
}

/** Which Explore sub-item the current address belongs to. */
function subOf(path: string): string | null {
  const p = norm(path);
  if (p.startsWith("/explore/culture-history") || p === "/culture-v2" || p === "/culture-v3" || p === "/culture-v4" || p === "/culture-v5") return "CULTURE & HISTORY";
  if (p.startsWith("/explore/waterfalls") || p === "/tvindefossen-v2") return "WATERFALLS";
  if (p.startsWith("/explore/nature/observe") || p === "/observe-v2" || p === "/observe-v3") return "OBSERVE";
  if (p.startsWith("/explore/nature/learn") || p === "/learn-v2") return "LEARN";
  if (p.startsWith("/explore/nature/experience") || p === "/experience-v2") return "EXPERIENCE";
  return null;
}

// Two solid colours for every nav item, main or sub (no transparency, so the
// colour does not shift with what is behind it): resting, and lit (hover/current).
const REST = "#A8A49E";
const LIT = DARK.head;
// Mobile main words (large italic) rest at a softer white; lit = full.
const MAIN_REST = "#CFCBC5";

const GLASS_BG = "rgba(19,20,22,0.48)";
const OPEN_BG = "rgba(19,20,22,0.50)";
const OVERLAY_BG = "rgba(19,20,22,0.56)";
const BAR_H = 56;
const MOBILE_BAR_H = 68;
const EASE = "cubic-bezier(0.4, 0, 0.2, 1)";

interface Props {
  scrollState?: NavScrollState;
  isMobile?: boolean;
  hidden?: boolean;
  isDark?: boolean;
  onIsDarkChange?: (_: boolean) => void;
  onAudioToggle?: () => void;
  audioPlaying?: boolean;
  currentPath?: string;
}

/** Small red square in front of the current item (a mark, never a fill). */
function Mark({ on, size = 7 }: { on: boolean; size?: number }) {
  return (
    <span aria-hidden="true" style={{
      position: "absolute", left: 0, top: "50%", width: size, height: size, marginTop: -size / 2,
      background: DARK.accent, opacity: on ? 1 : 0, transition: "opacity 200ms ease-out",
    }} />
  );
}

/** Animates between zero height and the content's own height. */
function Collapse({ open, children, slow }: { open: boolean; children: ReactNode; slow?: boolean }) {
  return (
    <div style={{ display: "grid", gridTemplateRows: open ? "1fr" : "0fr", opacity: open ? 1 : 0, transition: slow ? `grid-template-rows 420ms ${EASE}, opacity 310ms ease-out` : `grid-template-rows 320ms ${EASE}, opacity 240ms ease-out` }}>
      <div style={{ overflow: "hidden", minHeight: 0 }}>{children}</div>
    </div>
  );
}

export function SiteNavNext({
  scrollState = "soft", isMobile = false, hidden = false, isDark: isDarkProp, onIsDarkChange,
  onAudioToggle, audioPlaying, currentPath = "",
}: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [exploreOpen, setExploreOpen] = useState(false);
  const [natureOpen, setNatureOpen] = useState(false);
  const [audioOn, setAudioOn] = useState(false);
  const [isDarkInt, setIsDarkInt] = useState(true);
  const [hoverKey, setHoverKey] = useState<string | null>(null);
  const [exploreLeft, setExploreLeft] = useState<number | null>(null);

  const [tone, setTone] = useState<"light" | "dark" | "pending">("pending");
  const rootRef = useRef<HTMLDivElement>(null);
  const exploreRef = useRef<HTMLAnchorElement>(null);
  const openTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isDark = isDarkProp !== undefined ? isDarkProp : isDarkInt;
  // On the mobile menu, tapping the theme or audio toggle returns the visitor to the page:
  // a short beat so the toggle visibly responds, then the menu fades out as it always does.
  const closeMenuSoon = () => { if (isMobile && menuOpen) window.setTimeout(() => setMenuOpen(false), 200); };
  const toggleDark = () => { (onIsDarkChange ? onIsDarkChange(!isDark) : setIsDarkInt((d) => !d)); closeMenuSoon(); };
  const overlayOpen = menuOpen && isMobile;
  const section = sectionOf(currentPath);
  const sub = subOf(currentPath);

  const openedBefore = useRef(false);
  useEffect(() => {
    // The menu's resting shape for this page: on a page inside Explore, Explore is
    // already open (and Nature, for Observe / Learn / Experience), so the menu
    // appears in place with nothing animating.
    const inExplore = isMobile && section === "EXPLORE";
    const restExplore = inExplore;
    const restNature = inExplore && (sub === "OBSERVE" || sub === "LEARN" || sub === "EXPERIENCE");
    if (menuOpen) { openedBefore.current = true; return; }
    // Closed: the shape is set while the menu is invisible. Straight away before
    // the first opening; after a closing, only once the fade-out is finished.
    if (!openedBefore.current) { setExploreOpen(restExplore); setNatureOpen(restNature); return; }
    const t = setTimeout(() => { setExploreOpen(restExplore); setNatureOpen(restNature); }, 650);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [menuOpen, isMobile, section, sub]);
  useEffect(() => { if (!isMobile) setMenuOpen(false); }, [isMobile]);
  // Tone of the ink: read the picture behind the bar now and while scrolling.
  useEffect(() => {
    let raf = 0, alive = true, cur: "light" | "dark" = "light", lastY = window.scrollY, dir = 1, decided = false;
    const pendingUntil = performance.now() + PENDING_MS;
    let settleUntil = performance.now() + SETTLE_MS, cand: "light" | "dark" | null = null, candAt = 0;
    const extra: ReturnType<typeof setTimeout>[] = [];
    const run = async () => {
      // At rest, and at the very top, the content arrives from below: read it as when scrolling down.
      const b = await brightnessUnder(rootRef.current, isMobile ? MOBILE_BAR_H : BAR_H, window.scrollY <= 2 ? 1 : dir);
      if (!alive) return;
      if (!decided) {
        // First reading: wait for a picture that is still loading (at most PENDING_MS), then decide at once.
        if (b === -1 && performance.now() < pendingUntil) return;
        decided = true; cur = b != null && b !== -1 && b > LIGHT_ON ? "dark" : "light"; setTone(cur);
        return;
      }
      if (b === -1) return;
      let next = cur;
      if (b == null) next = "light";
      else if (cur === "light" && b > LIGHT_ON) next = "dark";
      else if (cur === "dark" && b < LIGHT_OFF) next = "light";
      if (next === cur) { cand = null; return; }
      const now = performance.now();
      if (now < settleUntil) {
        if (cand !== next) { cand = next; candAt = now; extra.push(setTimeout(queue, CONFIRM_MS + 30)); return; }
        if (now - candAt < CONFIRM_MS) { extra.push(setTimeout(queue, CONFIRM_MS + 30)); return; }
      }
      cand = null; cur = next; setTone(next);
    };
    const onScroll = () => { const y = window.scrollY; if (y !== lastY) { dir = y > lastY ? 1 : -1; lastY = y; } queue(); };
    const queue = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; void run(); }); };
    window.addEventListener("scroll", onScroll, { passive: true });
    const onResize = () => { settleUntil = Math.max(settleUntil, performance.now() + SETTLE_AFTER_RESIZE_MS); queue(); };
    window.addEventListener("resize", onResize);
    document.addEventListener("load", queue, true);
    const timers = [150, 600, 1500, 1700, 3500].map((ms) => setTimeout(queue, ms));
    queue();
    return () => {
      alive = false; if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onResize); extra.forEach(clearTimeout);
      document.removeEventListener("load", queue, true); timers.forEach(clearTimeout);
    };
  }, [isMobile, currentPath]);
  useEffect(() => {
    const measure = () => { if (exploreRef.current) setExploreLeft(exploreRef.current.getBoundingClientRect().left); };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [isMobile]);

  const clear = () => {
    if (openTimer.current) { clearTimeout(openTimer.current); openTimer.current = null; }
    if (closeTimer.current) { clearTimeout(closeTimer.current); closeTimer.current = null; }
  };
  // Pointer devices: open after 120 ms, close after a 200 ms grace.
  const onExploreEnter = () => { if (isMobile) return; clear(); openTimer.current = setTimeout(() => setExploreOpen(true), 120); setHoverKey("EXPLORE"); };
  const onOtherEnter = (k: string) => { clear(); setExploreOpen(false); setHoverKey(k); };
  const onShellLeave = () => { clear(); setHoverKey(null); closeTimer.current = setTimeout(() => setExploreOpen(false), 200); };
  const onShellEnter = () => { if (closeTimer.current) { clearTimeout(closeTimer.current); closeTimer.current = null; } };
  // Touch: pressing an item lights it, as hover does for a pointer.
  const press = (k: string) => ({
    onTouchStart: () => setHoverKey(k),
    onTouchEnd: () => { setTimeout(() => setHoverKey(null), 280); },
    onTouchCancel: () => setHoverKey(null),
  });
  const touchOnly = () => typeof window !== "undefined" && window.matchMedia("(hover: none)").matches;

  const BAR_LOOK = {
    ghost: { bg: "transparent", blur: "none" },
    veil: { bg: "rgba(19,20,22,0.14)", blur: "none" },
    soft: { bg: "rgba(19,20,22,0.28)", blur: "blur(5px)" },
    glass: { bg: GLASS_BG, blur: "blur(22px)" },
  } as const;
  const drawerOpen = !isMobile && exploreOpen;
  // Dark ink on a light picture: only while the bar is not on its dark glass state, the open drawer or
  // the open menu; the bar then has no tint at all (bare, so no colour can clash with the picture); the dark glass returns with the light ink.
  const onLight = tone === "dark" && scrollState !== "glass" && !overlayOpen && !menuOpen && !drawerOpen;
  // Before the first reading the bar is bare, so no frosted pane flashes up and then goes.
  const pendingBare = tone === "pending" && !menuOpen && !drawerOpen;
  const look = overlayOpen || onLight || pendingBare ? BAR_LOOK.ghost : BAR_LOOK[scrollState];
  const cHead = onLight ? INK.head : DARK.head;
  const cLit = onLight ? INK.lit : LIT;
  const cRest = onLight ? INK.rest : REST;
  // Dark ink on a light picture looks thinner than light ink on glass: it gets a little more body (no change in width).
  const bodyStroke: CSSProperties = { WebkitTextStrokeWidth: onLight ? "0.35px" : "0px", WebkitTextStrokeColor: "currentColor" };
  const INK_FADE = "color 220ms ease-out, -webkit-text-stroke-width 220ms ease-out";

  // One surface: the bar and the drawer share this background, so there is no seam.
  const shellStyle: CSSProperties = {
    position: "fixed", top: 0, left: 0, right: 0, zIndex: 1000,
    background: drawerOpen ? OPEN_BG : look.bg,
    backdropFilter: drawerOpen ? "blur(22px)" : look.blur,
    WebkitBackdropFilter: drawerOpen ? "blur(22px)" : look.blur,
    transition: `background 260ms ease-out, transform 416ms ${EASE}`,
    transform: hidden ? "translateY(-100%)" : "translateY(0)",
    boxSizing: "border-box",
  };
  const barRow: CSSProperties = {
    height: isMobile ? MOBILE_BAR_H : BAR_H, boxSizing: "border-box",
    display: "flex", alignItems: "center", justifyContent: "space-between",
    paddingInline: isMobile ? "1.25rem" : "2rem",
  };
  const wordmark: CSSProperties = {
    fontFamily: FONT_LBL, fontSize: "0.92rem", fontWeight: 300, textTransform: "uppercase",
    letterSpacing: "0.30em", color: cHead, userSelect: "none", lineHeight: 1, transition: INK_FADE, ...bodyStroke,
  };
  const navItem: CSSProperties = {
    fontFamily: FONT_LBL, fontSize: "0.76rem", fontWeight: 400, letterSpacing: "0.14em",
    textTransform: "uppercase", lineHeight: 1, color: cHead, userSelect: "none",
    textDecoration: "none", position: "relative", display: "inline-block", paddingBlock: "6px",
    paddingLeft: "1.3rem",
  };
  const overlayNavItem: CSSProperties = {
    ...SS4_SMOOTHING, fontFamily: FONT_SS4, fontSize: "1.85rem", fontWeight: 300, fontStyle: "italic",
    fontVariationSettings: SS4_OPSZ_DISPLAY, letterSpacing: "-0.01em", textTransform: "none",
    color: DARK.head, lineHeight: 1.15, textDecoration: "none", position: "relative", display: "inline-block",
    paddingLeft: "1.4rem", marginLeft: "-1.4rem", transition: "color 200ms ease-out",
  };

  /** One link in the desktop drawer. */
  const panelLink = (item: Leaf, small?: boolean) => {
    const key = "p:" + item.label;
    const active = sub === item.label;
    const hover = hoverKey === key;
    const style: CSSProperties = {
      ...navItem, fontSize: small ? "0.7rem" : "0.76rem", paddingBlock: small ? "0.55rem" : "0.85rem",
      color: active || hover ? LIT : REST,
      transition: "color 200ms ease-out", cursor: item.href ? "pointer" : "default",
    };
    return item.href ? (
      <a key={item.label} href={item.href} style={style} aria-current={active ? "page" : undefined}
         onMouseEnter={() => setHoverKey(key)} onMouseLeave={() => setHoverKey("EXPLORE")}><Mark on={active} size={small ? 5 : 6} />{item.label}</a>
    ) : (
      <span key={item.label} style={style} title="Coming"
        onMouseEnter={() => setHoverKey(key)} onMouseLeave={() => setHoverKey("EXPLORE")}><Mark on={active} size={small ? 5 : 6} />{item.label}</span>
    );
  };

  /** One row in the mobile sub-list. */
  const mobileSub = (item: Leaf, level: 1 | 2) => {
    const key = "m:" + item.label;
    const active = sub === item.label;
    const hover = hoverKey === key;
    const style: CSSProperties = {
      fontFamily: FONT_LBL, fontSize: level === 1 ? "0.86rem" : "0.76rem", fontWeight: 400,
      letterSpacing: "0.14em", textTransform: "uppercase", textDecoration: "none",
      display: "inline-block", position: "relative", paddingBlock: level === 1 ? "0.8rem" : "0.7rem",
      paddingLeft: "1.1rem", marginLeft: "-1.1rem",
      color: active || hover ? LIT : REST,
      transition: "color 200ms ease-out",
    };
    const enter = () => setHoverKey(key);
    const touch = press(key);
    const leave = () => setHoverKey(null);
    return item.href ? (
      <a key={item.label} href={item.href} style={style} aria-current={active ? "page" : undefined} onMouseEnter={enter} onMouseLeave={leave} {...touch}>
        <Mark on={active} size={level === 1 ? 6 : 5} />{item.label}
      </a>
    ) : (
      <span key={item.label} style={style} onMouseEnter={enter} onMouseLeave={leave} {...touch}><Mark on={active} size={level === 1 ? 6 : 5} />{item.label}</span>
    );
  };

  return (
    <div data-scroll ref={rootRef} style={{ ...SS4_SMOOTHING, WebkitTapHighlightColor: "transparent" }}>
      {/* click-away layer behind the open drawer */}
      {!isMobile && exploreOpen && (
        <div onClick={() => setExploreOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 998 }} aria-hidden="true" />
      )}

      <div style={shellStyle} onMouseEnter={onShellEnter} onMouseLeave={onShellLeave}>
        <div style={barRow}>
          {overlayOpen ? <span /> : <span style={wordmark}>Voss Waterfalls</span>}

          {!isMobile && (
            <div style={{ display: "flex", alignItems: "center", gap: "2.6rem" }}>
              {TOP.map((t) => {
                const isExplore = t.label === "EXPLORE";
                const active = section === t.label;
                const hover = hoverKey === t.label;
                const color = active || hover || (isExplore && exploreOpen) ? cLit : cRest;
                return (
                  <a
                    key={t.label}
                    href={t.href}
                    ref={isExplore ? exploreRef : undefined}
                    aria-current={active ? "page" : undefined}
                    style={{ ...navItem, color, transition: INK_FADE, ...bodyStroke }}
                    onMouseEnter={isExplore ? onExploreEnter : () => onOtherEnter(t.label)}
                    onClick={isExplore ? (e) => { if (touchOnly() && !exploreOpen) { e.preventDefault(); setExploreOpen(true); } } : undefined}
                  >
                    <Mark on={active} />{t.label}
                  </a>
                );
              })}
            </div>
          )}

          <div style={{ display: "flex", alignItems: "center", gap: isMobile ? 0 : "1.4rem" }}>
            {(!isMobile || overlayOpen) && (
              <button onClick={() => { setAudioOn((v) => !v); onAudioToggle?.(); closeMenuSoon(); }}
                onMouseEnter={() => setHoverKey("c:audio")} onMouseLeave={() => setHoverKey(null)}
                style={{ background: "none", border: "none", cursor: "pointer", padding: 0, lineHeight: 0, width: isMobile ? 44 : "auto", height: isMobile ? 44 : "auto", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}
                title={audioOn ? "Mute ambient audio" : "Play ambient audio"}>
                <AudioIcon bold={onLight} color={hoverKey === "c:audio" ? cLit : cRest} on={audioPlaying !== undefined ? audioPlaying : audioOn} />
              </button>
            )}
            {(overlayOpen || !isMobile) && (
              <button onClick={toggleDark}
                onMouseEnter={() => setHoverKey("c:dark")} onMouseLeave={() => setHoverKey(null)}
                style={{ background: "none", border: "none", cursor: "pointer", padding: 0, lineHeight: 0, width: 44, height: 44, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}
                title={isDark ? "Switch to light mode" : "Switch to dark mode"}>
                <DarkLightIcon bold={onLight} color={hoverKey === "c:dark" ? cLit : cRest} isDark={isDark} />
              </button>
            )}
            {isMobile && (
              <button onClick={() => setMenuOpen((v) => !v)}
                style={{ background: "none", border: "none", cursor: "pointer", padding: 0, width: 44, height: 44, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}
                title={menuOpen ? "Close menu" : "Open menu"}>
                {menuOpen ? <CloseIcon color={DARK.head} /> : <HamburgerIcon bold={onLight} color={cHead} />}
              </button>
            )}
          </div>
        </div>

        {/* Desktop drawer: part of the same surface, grows down out of the bar */}
        {!isMobile && (
          <Collapse open={exploreOpen}>
            <div style={{ display: "flex", flexDirection: "column", padding: "0.6rem 0 2rem", paddingLeft: exploreLeft != null ? `${exploreLeft}px` : "calc(50% - 5rem)" }}>
              {EXPLORE.map((c) => (
                <div key={c.label} style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
                  {panelLink(c)}
                  {c.children && (
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", paddingLeft: "1.1rem", paddingBottom: "0.3rem" }}>
                      {c.children.map((ch) => panelLink(ch, true))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Collapse>
        )}
      </div>

      {/* Mobile overlay: the bottom of the list is fixed; opening Explore only pushes the lines above it upward */}
      {isMobile && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 999, background: OVERLAY_BG,
          backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)",
          display: "flex", flexDirection: "column", padding: `${MOBILE_BAR_H}px 2rem 0 3.1rem`,
          overflowY: "auto", opacity: menuOpen ? 1 : 0, pointerEvents: menuOpen ? "all" : "none",
          transition: "opacity 480ms ease-out",
        }}>
          <div style={{ flexGrow: 1, flexShrink: 1, flexBasis: 0 }} />

          <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
            {TOP.map((t) => {
              const isExplore = t.label === "EXPLORE";
              const active = section === t.label;
              return (
                <div key={t.label}>
                  <a
                    href={t.href}
                    aria-current={active ? "page" : undefined}
                    style={{ ...overlayNavItem, color: active || (isExplore && exploreOpen) || hoverKey === "m:" + t.label ? LIT : MAIN_REST }}
                    onMouseEnter={() => setHoverKey("m:" + t.label)}
                    onMouseLeave={() => setHoverKey(null)}
                    {...press("m:" + t.label)}
                    onClick={isExplore ? (e) => { if (!exploreOpen) { e.preventDefault(); setExploreOpen(true); } } : undefined}
                  >
                    <Mark on={active} size={8} />{t.label}
                  </a>
                  {isExplore && (
                    <Collapse slow open={exploreOpen}>
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", paddingTop: "1rem", paddingLeft: "1.1rem" }}>
                        {EXPLORE.map((c) => (
                          <div key={c.label} style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
                            {c.href ? mobileSub(c, 1) : (
                              <span
                                role="button" tabIndex={0}
                                onClick={() => setNatureOpen((v) => !v)}
                                onMouseEnter={() => setHoverKey("m:NATURE")} onMouseLeave={() => setHoverKey(null)} {...press("m:NATURE")}
                                style={{ fontFamily: FONT_LBL, fontSize: "0.86rem", fontWeight: 400, letterSpacing: "0.14em", textTransform: "uppercase", color: natureOpen || hoverKey === "m:NATURE" ? LIT : REST, paddingBlock: "0.8rem", transition: "color 200ms ease-out", cursor: "pointer", userSelect: "none", display: "inline-block", paddingLeft: "1.1rem", marginLeft: "-1.1rem" }}
                              >
                                {c.label}
                              </span>
                            )}
                            {c.children && (
                              <Collapse slow open={natureOpen}>
                                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", paddingLeft: "1.1rem" }}>
                                  {c.children.map((ch) => mobileSub(ch, 2))}
                                </div>
                              </Collapse>
                            )}
                          </div>
                        ))}
                      </div>
                    </Collapse>
                  )}
                </div>
              );
            })}
          </div>

          <div style={{ flexGrow: 0, flexShrink: 0, flexBasis: "7dvh" }} />
          <div style={{ paddingBottom: "2.4rem", paddingTop: "1rem" }}>
            <span style={{ fontFamily: FONT_LBL, fontSize: "0.92rem", fontWeight: 300, letterSpacing: "0.30em", color: DARK.head, opacity: 0.30, textTransform: "uppercase" }}>
              vosswaterfalls.no
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Icons ─────────────────────────────────────────────────────────────────────
function AudioIcon({ color, on, bold }: { color: string; on: boolean; bold?: boolean }) {
  const sw = (w: number) => ({ stroke: color, strokeWidth: bold ? w + 0.3 : w, transition: "stroke 220ms ease-out, stroke-width 220ms ease-out" });
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden="true">
      <path d="M1.5 5.25v4.5H4.5L8.5 13.5v-12L4.5 5.25H1.5z" style={sw(1.1)} strokeLinejoin="round" />
      {on && (
        <>
          <path d="M10.5 5.25c.9.65 1.4 1.5 1.4 2.25s-.5 1.6-1.4 2.25" style={sw(1.1)} strokeLinecap="round" />
          <path d="M12.5 3.5c1.5 1.1 2.2 2.5 2.2 4s-.7 2.9-2.2 4" style={sw(1.1)} strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

function HamburgerIcon({ color, bold }: { color: string; bold?: boolean }) {
  const sw = (w: number) => ({ stroke: color, strokeWidth: bold ? w + 0.3 : w, transition: "stroke 220ms ease-out, stroke-width 220ms ease-out" });
  return (
    <svg width="22" height="14" viewBox="0 0 22 14" fill="none" aria-hidden="true">
      <line x1="0" y1="1"  x2="22" y2="1"  style={sw(1.5)} strokeLinecap="round" />
      <line x1="6" y1="7"  x2="22" y2="7"  style={sw(1.5)} strokeLinecap="round" />
      <line x1="0" y1="13" x2="22" y2="13" style={sw(1.5)} strokeLinecap="round" />
    </svg>
  );
}

function CloseIcon({ color }: { color: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <line x1="2" y1="2" x2="14" y2="14" style={{ stroke: color, transition: "stroke 220ms ease-out" }} strokeWidth="1.4" strokeLinecap="round" />
      <line x1="14" y1="2" x2="2"  y2="14" style={{ stroke: color, transition: "stroke 220ms ease-out" }} strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function DarkLightIcon({ color, isDark, bold }: { color: string; isDark: boolean; bold?: boolean }) {
  const sw = (w: number) => ({ stroke: color, strokeWidth: bold ? w + 0.3 : w, transition: "stroke 220ms ease-out, stroke-width 220ms ease-out" });
  return (
    <svg
      width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"
      style={{ transform: isDark ? "none" : "scaleX(-1)", transformOrigin: "center", transition: "transform 300ms ease" }}
    >
      <circle cx="8" cy="8" r="6" style={sw(1.2)} />
      <path d="M8 2 A6 6 0 0 1 8 14 Z" style={{ fill: color, transition: "fill 220ms ease-out" }} />
    </svg>
  );
}
