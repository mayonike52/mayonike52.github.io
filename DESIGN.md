---
name: Sughosh Desai — Portfolio
description: A ship's flight manifest after dropping out of hyperspace; real robot cargo on a calm navy hull.
colors:
  void: "#07080F"
  bg: "#0E111C"
  hull: "#151A29"
  panel: "#1C2235"
  line: "rgba(168, 205, 239, .14)"
  line-2: "rgba(168, 205, 239, .28)"
  text: "#E9ECF4"
  muted: "#A9B1C6"
  amber: "#F2C29A"
  amber-hi: "#F8D6B6"
  holo: "#A8CDEF"
  saber: "#E2A0B8"
  on-amber: "#1A1420"
typography:
  display:
    fontFamily: "Chakra Petch, system-ui, sans-serif"
    fontSize: "clamp(3rem, 8vw, 6rem)"
    fontWeight: 700
    lineHeight: 0.95
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Chakra Petch, system-ui, sans-serif"
    fontSize: "clamp(2.25rem, 5vw, 3.5rem)"
    fontWeight: 600
    lineHeight: 1.08
    letterSpacing: "-0.02em"
  role:
    fontFamily: "Chakra Petch, system-ui, sans-serif"
    fontSize: "clamp(1.25rem, 2.4vw, 1.75rem)"
    fontWeight: 500
    lineHeight: 1.25
  title:
    fontFamily: "Chakra Petch, system-ui, sans-serif"
    fontSize: "clamp(1.5rem, 2.6vw, 2rem)"
    fontWeight: 600
    lineHeight: 1.08
    letterSpacing: "-0.01em"
  subtitle:
    fontFamily: "Chakra Petch, system-ui, sans-serif"
    fontSize: "1.05rem"
    fontWeight: 600
    lineHeight: 1.08
  body:
    fontFamily: "Atkinson Hyperlegible, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.6
  body-lede:
    fontFamily: "Atkinson Hyperlegible, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Chakra Petch, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: 1.4
  small:
    fontFamily: "Atkinson Hyperlegible, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.6
rounded:
  xs: "6px"
  sm: "8px"
  md: "10px"
  lg: "12px"
  xl: "14px"
spacing:
  gutter: "clamp(20px, 5vw, 64px)"
  section: "clamp(80px, 11vw, 140px)"
  max: "1180px"
  row: "14px"
  stack: "18px"
components:
  button-primary:
    backgroundColor: "{colors.amber}"
    textColor: "{colors.on-amber}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "14px 20px"
  button-primary-hover:
    backgroundColor: "{colors.amber-hi}"
  button-ghost:
    textColor: "{colors.text}"
    rounded: "{rounded.md}"
    padding: "14px 20px"
  button-text:
    textColor: "{colors.holo}"
    padding: "14px 6px"
  button-sm:
    padding: "10px 14px"
  nav-link:
    textColor: "{colors.muted}"
    rounded: "{rounded.sm}"
    padding: "10px 12px"
  console-frame:
    backgroundColor: "{colors.panel}"
    rounded: "{rounded.xl}"
  manifest-row:
    textColor: "{colors.text}"
    rounded: "{rounded.sm}"
    padding: "14px 4px"
  shot-thumb:
    backgroundColor: "{colors.hull}"
    rounded: "{rounded.lg}"
  lightbox:
    backgroundColor: "{colors.hull}"
    textColor: "{colors.text}"
    rounded: "{rounded.xl}"
    padding: "12px"
---

# Design System: Sughosh Desai — Portfolio

Scope: the 2D home (`index.html`, `home.css`, `js/home.js`). The 3D starship (`ship.html`, `style.css`) is a separate experience with its own styles and is not governed here.

## Overview

**Creative North Star: "The Flight Manifest"**

The page is a ship's manifest read just after dropping out of hyperspace: a calm navy hull, a field of slow stars, and a ledger of real cargo (combat robots, video, CAD, schematics) set out in hairline console frames. Nothing on the page claims; it lists what is aboard and lets the footage prove it. The starfield streaks on load and settles, and the copy settles with it.

The tone is calm but working. The ground is deep, cool navy, the type is a squared technical display face over a highly legible reading face, and color is rationed: one warm amber for the action that matters, holo blue for data and links, saber pink only for what is unfinished or next. The world rejects the generic developer-portfolio hero and card grid: records are rows on hairlines, not tiles.

**Key Characteristics:**
- Dark navy ground with a tiled faint starfield and a live canvas starfield in the hero.
- Hairline console frames with two corner ticks, used for media and status panels only.
- Data written as ledger rows (term on the left, value on the right) separated by hairlines.
- Three accents with fixed meanings: amber acts, holo informs, saber means next.
- Motion is atmospheric and slow (settle, drift, hyperspace jump) and fully disabled under reduced motion.

## Colors

A cool, low-chroma navy stack lit by three pale, muted accents, each with one job.

### Primary
- **Docking Amber** (#F2C29A): the one primary action. Resume buttons, the large email address in Contact, the nav scroll indicator, the focus ring and text selection. Text on amber is **Cargo Ink** (#1A1420). Hover lifts to **Amber Flare** (#F8D6B6).

### Secondary
- **Holo Blue** (#A8CDEF): data and links. Role line, organisation names, ledger and skill headings, manifest keys, text links, ghost-button hover border, frame corner ticks, completed-status dot.

### Tertiary
- **Saber Pink** (#E2A0B8): in progress and next only. In-progress status, the in-progress project record (dashed saber border on a 4% saber wash), manifest "Building" and "Next" keys, and the "What's next" frame.

### Neutral
- **Deep Void** (#07080F): the darkest field; video letterbox, ship band, hyperspace overlay, outer edge of the hero gradient.
- **Hull Navy** (#0E111C): page background and `theme-color`.
- **Hull Plate** (#151A29): raised surfaces such as thumbnails and the lightbox.
- **Console Panel** (#1C2235): frame fill (as a 70% gradient with Hull Plate) and skill chips.
- **Hairline** (rgba(168, 205, 239, .14)) and **Hairline Strong** (rgba(168, 205, 239, .28)): every divider, frame border and ghost-button border; holo-tinted, never grey.
- **Console White** (#E9ECF4): primary text.
- **Readout Grey** (#A9B1C6): secondary text, ledes, dates, captions, inactive nav.

### Named Rules
**The One Amber Rule.** Amber marks the path to the resume and the inbox, and nothing else; if a second unrelated element turns amber, it is wrong.

**The Saber Means Next Rule.** Saber pink appears only where something is in progress or coming next; finished work is holo.

## Typography

**Display Font:** Chakra Petch (500, 600, 700), fallback system-ui. Squared, instrument-panel letterforms for headings, buttons, nav, labels and data values.
**Body Font:** Atkinson Hyperlegible (400, 700), fallback system-ui. Chosen for reading speed; carries all prose, captions and list items. Its zero is slashed and has no plain alternate, so a `Digits` face (Chakra Petch 0–9 only, self-hosted in `fonts/`, `unicode-range` U+0030–0039) sits first in `--body`.

### Hierarchy
- **Display** (700, clamp(3rem, 8vw, 6rem), line-height .95, -.025em): the name in the hero, once per page.
- **Headline** (600, clamp(2.25rem, 5vw, 3.5rem), 1.08, -.02em): section titles.
- **Role** (500, clamp(1.25rem, 2.4vw, 1.75rem), 1.25, holo): the one-line role under the name.
- **Title** (600, clamp(1.5rem, 2.6vw, 2rem)): project names; base h3 is 1.3rem.
- **Subtitle** (600, 1.05rem, holo or saber): headings inside frames and ledgers.
- **Body** (400, 17px, 1.6; 16px under 640px): prose, capped at 52 to 72ch. Ledes run at 18px.
- **Label** (600, 14 to 15px, Chakra Petch): buttons, nav, ledger terms, status, manifest keys, spec values (18px).

Headings use `text-wrap: balance`, prose uses `text-wrap: pretty`, and dates and counts use tabular numerals (`.num`). All type is sentence case; there are no uppercase labels.

### Named Rules
**The Two Voices Rule.** Chakra Petch speaks for the ship (anything you click, scan or read as data); Atkinson speaks for the person (anything you read as a sentence). Never set a paragraph in the display face.

## Layout

Content sits in a centred column (max 1180px) with a fluid gutter (clamp(20px, 5vw, 64px)). Sections are separated by generous top padding (clamp(80px, 11vw, 140px)); section heads cap at 760px. The ship band breaks the column to full width.

Composition is asymmetric two-column throughout: hero copy to manifest (1.35fr / 1fr), video to Batmobile detail (1.5fr / 1fr), project media to text (1.2fr / 1fr), about copy to skills (1.3fr / 1fr), ship copy to art (1fr / 1.25fr). Experience rows are a 210px date column beside the entry. At 980px every grid collapses to one column and section links leave the nav; at 640px the "Board the ship" nav button hides, body drops to 16px, and Batmobile thumbnails go from four columns to two.

The nav is fixed; it is transparent over the hero and gains a 94% Hull Navy fill and hairline bottom border once scrolled. Anchor scrolling offsets by 84px.

## Elevation & Depth

The system is flat with tonal layering: depth comes from the navy stack (Void, Navy, Plate, Panel), the starfield behind everything, and hairline borders, not shadows.

**Shadow Vocabulary:**
- **Amber lift** (`0 6px 16px -8px rgba(0, 0, 0, .6)`, hover `0 10px 22px -10px rgba(0, 0, 0, .7)`): the primary amber button only.
- **Lightbox backdrop** (`rgba(5, 6, 12, .85)`): the image dialog scrim.

Overlays over imagery use 88 to 94% Hull Navy fills (thumbnail labels, scrolled nav, lightbox close button).

### Named Rules
**The Hull Is Flat Rule.** Only the amber button casts a shadow; every other surface separates by tone and hairline.

## Shapes

Gently rounded, technical. Radii step from 6px (thumbnail labels, focus ring) through 8px (media inside frames, nav links, manifest rows, skill chips) and 10px (buttons) to 12px (thumbnails) and 14px (frames, in-progress record, lightbox). Status dots and the close button are circles. Borders are always 1px hairlines; the single dashed border belongs to the in-progress record.

### Named Rules
**The Two Ticks Rule.** A console frame carries exactly two 12px corner ticks (2px strokes), top-left and bottom-right, offset 5px outside the border, in holo (saber on the "What's next" frame). Ticks belong to frames only.

## Components

### Buttons
Squared console keys in Chakra Petch 600, 15px, 10px radius, 14px 20px padding (small: 10px 14px, 14px type). All press down 1px on active.
- **Primary (amber):** Docking Amber fill, Cargo Ink text, amber lift shadow; hover goes to Amber Flare and rises 1px.
- **Ghost:** transparent with a Hairline Strong border; hover turns the border holo over a 7% holo wash.
- **Text:** holo label with 6px side padding; hover goes to Console White.
- **Focus (all interactive elements):** 2px amber outline, 3px offset.

### Navigation
Name in Chakra Petch 700 at 18px on the left; section links in Readout Grey (500, 15px) that turn white on hover or when active; a 2px amber indicator slides under the active link. Right side holds "Board the ship" (ghost, small) and "Resume" (amber, small).

### Console frame
The signature container: 1px hairline border, 14px radius, a 70% Panel-to-Plate vertical gradient, and two holo corner ticks. Used for the hero manifest, video and project media (10px inner padding, 8px media radius), education cards and the "What's next" panel.

### Manifest
A frame titled "Ship's manifest" beside a holo status dot, listing rows of key (84px column, Chakra Petch 600 14px, holo; saber for Building and Next) and value (15px body). Rows are links separated by hairlines; hover adds a 6% holo wash and slides 3px right.

### Ledger
Term/value rows on hairlines (76px term column, Chakra Petch 600 14px Readout Grey; 15px values). Carries project status, stack and files; in the skills panel the terms stack above values and turn holo. Batmobile specs use the same anatomy as a two-column grid with 18px Chakra Petch values.

### Status
Chakra Petch 600 14px label led by a 7px dot in currentColor: holo "Complete", saber "In progress".

### Inline link
Chakra Petch 600 15px holo with a 35% holo underline offset .3em; hover turns text and underline white. Body links are holo with a 1px underline.

### Thumbnail and lightbox
Thumbnails are 4:3 Hull Plate tiles with a hairline border and 12px radius; the image sits at 90% opacity and scales 1.05 on hover; a Chakra Petch label sits bottom-left on a 88% navy plate. Clicking opens a native `<dialog>` lightbox (Hull Plate, Hairline Strong border, 14px radius) with a circular close button that borders amber on hover.

### Big email
The contact address at clamp(1.5rem, 4.4vw, 3rem) in amber Chakra Petch; a 2px amber underline draws in from the left on hover.

### Signature: starfield and hyperspace jump
The hero canvas starfield streaks in on load and drifts with scroll; links into the 3D ship (`data-jump`) play a 900ms radial streak over Deep Void before navigating. Under reduced motion both are suppressed.

## Do's and Don'ts

### Do:
- **Do** keep amber (#F2C29A) for the resume and email path, focus and the nav indicator only.
- **Do** use saber (#E2A0B8) exclusively for in-progress and next items.
- **Do** set records as ledger rows on 1px holo-tinted hairlines (rgba(168, 205, 239, .14)).
- **Do** put video and imagery inside console frames with two corner ticks.
- **Do** use Chakra Petch for anything clicked or scanned and Atkinson Hyperlegible for sentences.
- **Do** draw icons as inline SVG strokes in currentColor (1.6 to 1.8px).
- **Do** gate every animation behind `prefers-reduced-motion: no-preference`, easing on cubic-bezier(.16, 1, .3, 1).

### Don't:
- **Do** lay projects out as two columns: Batmobile featured on the left, the other projects stacked as compact cards (small video beside text) on the right; one column under 980px. (Sughosh's choice, after trying rows and a 2×2 grid.)
- **Don't** add shadows beyond the amber button; separate surfaces by tone and hairline.
- **Don't** add uppercase eyebrows or kickers above headings; section titles stand alone in sentence case.
- **Don't** use neutral grey borders; hairlines are always holo-tinted.
- **Don't** add corner ticks to anything that is not a console frame.
- **Don't** introduce a fourth accent color.

## Interaction layer (js/fx.js)

Requested by the user ("cursor glow", "a lightsaber igniting as you scroll"), so these glows are deliberate, not decoration drift.

- **Lightsaber scroll gauge:** saber-pink blade (core #FFF5F9, glow layers of --saber) grows from a steel hilt in the left gutter as scroll progress rises; ignites with a flash once, then hums. Under 980px it becomes a 3px blade across the top edge, no hilt.
- **Cursor light:** a 22px holo dot grid behind the page, revealed only in a 180px circle around the pointer (replaced a trailing glow blob the user found annoying).
- **Spotlight panels:** console frames light their fill and border under the cursor; thumbnails, ledger rows and experience rows get a faint spotlight.
- **Tilt and magnet:** media frames tilt up to 3deg; large buttons drift toward the cursor.
- **Scroll reveals:** headings wipe in left to right; content rises 36px (CSS scroll-driven animations, skipped where unsupported).
- **Smooth scroll:** Lenis 1.1.13 from jsdelivr, progressive; page works without it.
- Reduced motion turns off tilt, magnet, decode, reveals and smooth scroll; the saber still tracks progress without easing.
- **Hero hologram:** the ship rendered as holo-blue text characters on a canvas (monospace is the rendering medium here), with a projector beam, scan line, glitch rows, and characters that scatter from the cursor.
- **Project cards:** Batmobile featured on the left; compact cards on the right with the video (poster from `images/posters/<id>.webp`) beside tags, title, description and links. Compact videos preview on hover; every video opens in the lightbox player on click.
- The saber sits 72px outside the content column; under 1240px it becomes the top-edge blade.
- **Pill nav:** floating rounded nav (1100px, shrinks to 980px and gains a hull fill once scrolled).
- **Two-tone headings:** bold one-word statement, then a muted continuation at half size on its own line (#8790AA); replaces separate subtitle paragraphs.
- **Skills ticker:** display-size skill names scroll slowly between Experience and the ship band, separated by saber dots; pauses on hover, static wrap under reduced motion.
- **Projects first (user feedback):** Projects is the first section after the hero; Batmobile is the featured left-column card, built from `COMBAT` in js/data.js. Its header (tags and title on the left, a large "4th place" with Semifinalist and the tournament on the right, over a hairline) sits on top; then a 16:9 fight loop that plays muted while on screen (click opens the full fight), a strip of four thumbnails (robot photo + three CAD renders), then the summary and its two contribution bullets. Every section shares a 1440px max width (the nav pill spans the same content width), so headings line up; projects go to one column under 1100px. Experience points the WATBOT row at Batmobile instead of repeating it; teaching roles sit in a compact block. Hero (concept A, chosen by Sughosh, then trimmed by him): name, "Nanotechnology Engineering, University of Waterloo", the two actions, and the cut-out Batmobile photo (`images/batmobile/robot-cut.webp`) with no labels. The award lives only in the Batmobile section.
- **Motion layer (js/motion.js):** section h2s draw a holo underline as they scroll in (holo, not saber: pink means in progress); media reveals top-down like a hologram scan; one parallax star layer carrying both star tiles (two stacked full-screen layers halved scroll fps); skills ticker skews and speeds up with scroll velocity. Text itself is never split or animated per letter or word (removed for readability). Fully disabled under prefers-reduced-motion.
- **Cursor layer:** a small soft holo glow follows the pointer (amber over clickable things), fine pointers only; the hero text, the robot and the star layer shift with the cursor at different depths.
- **Personality (user feedback):** the voice lives in About only (first-person copy, "Now" and "Off the clock" lists from `PROFILE.now` / `PROFILE.offClock`), the contact line, the footer joke and `404.html`. Experience, honors and project copy stay straight. Personal lines must come from Sughosh's own answers.
- **Cursor grid (canvas #dots):** dots light up around the cursor, bulge away from it and trail its motion; clicks send a pink shockwave; the grid scrolls at half speed and fast scrolling briefly reveals it whole. Per-frame values are written only to the elements that use them, never to `<html>` (that restyled every split heading letter and caused the cursor lag).
- **Lightsaber placement:** the scroll-progress blade runs along the bottom edge of the floating nav pill on every screen size (no hilt), so it never sits beside content.
