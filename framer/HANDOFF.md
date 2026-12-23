# Handoff: Ginci portfolio (updated 2026-11-04, evening)

Framer project: "Ginci Portfolio — Iteration 3" (My Team)
https://framer.com/projects/Ginci-Portfolio-Iteration-3--vQYX53a0u7he9Kdenr94-7S9HO

**The site is built and passes Framer's publish check. It has never been published.**
Next for Gift: write the case-study content in the CMS, send the social links, then publish.

## What's in this folder
| File | What it is |
|---|---|
| `content.mjs` | All CMS copy for the "Projects" collection. Brackets = missing facts. |
| `seed.mjs` | Talks to Framer. `check`, `dump`, `seed` (first time only), `sync` (update the CMS in place from content.mjs). Reads the key from `FRAMER_API_KEY`. Never publishes. |
| `ThemeToggle.tsx` | Copy of the Framer code file of the same name: site CSS, theme toggle, hover preview, CMS accents, TOC, reveal motion. Framer is the source of truth; paste over it there if you change this copy. |
| `package.json` | `npm i` installs `framer-api`. |

Editing content: either edit the CMS in Framer directly, **or** edit `content.mjs` and run `node seed.mjs sync`.
Don't mix the two: `sync` overwrites the CMS text fields with what's in content.mjs (it leaves images alone).

## How the site is put together now
- **CMS "Projects"** (5 items). Order on Home and the Next links: Tranzakt → NSIA → Content Scribe → MyGreenBlock → Dado → Tranzakt.
  - Fields: Title, Order, Index line, Accent, Case study label, Read time, Kicker, Lede, Result, Client, Role, Timeline, Team, Platforms, Stats, Cover, Preview, S01–S10 label/title/body, S06–S09 image, Step 1–4 label/title/line, Next project.
  - `label` = the short TOC name (e.g. "Treasury"); `title` = the section heading. An empty S-title hides that section and its TOC entry.
  - Not shown on the page yet: Kicker, Result, Team, Stats (kept for later).
- **Case-study page** `/work/:slug` (page "Case study"): header, facts, cover, TOC, 10 section slots, process timeline (section 05), images in 06–09, Next project. Page title/description come from Title/Lede.
- **Home Work list** is a CMS collection list ("Work list" → repeated "Row / Project"), numbered by item index, linking to each case study. "View more work on Dribbble ↗" button under it.
- **Accent colours** come from the CMS: hidden 1×1 layers "Accent swatch" / "Next accent swatch" / "Preview swatch" have their fill bound to Accent / Next project.Accent / Preview; ThemeToggle.tsx reads them. Don't delete those layers.
- **Hover preview** on Home uses each project's Preview image; projects without one show a card in their accent colour. Tranzakt and Dado have previews.
- Old hand-built `/dado` page: set to **draft** (kept for reference). `/dado-2` is an empty leftover: **delete it** in Framer (the API can't delete pages).

## Fixed this round
- **Theme toggle didn't work**: rewritten. Clicks are handled at the document level (doesn't depend on Framer passing the override's click through), the light theme inverts the root element (covers the preview, grain and rails too), keyboard works, choice persists.
- **Broken CSS**: a stray `}` swallowed the whole tablet block, and a stray `")}")}` leaked a phone-only rule (Next project arrow) to every width and dropped the row accent default. Rewritten as one clean stylesheet; old duplicated "restatement" blocks removed.
- **Phones had sideways scroll** before sections animated in (slide-in from the right). `#main` now clips horizontal overflow.
- **Work rows**: page background at rest; on hover the row shows a surface tinted with that project's accent. Work section now on the page background.
- **Socials** grouped with the email (Contact → "Email group"), no longer reading as footer links.
- **Links**: nothing linked anywhere before. Nav Work/About/Contact → section anchors, Email me + email → mailto, View work → #work, rows → case studies, crumb → #work.
- Site title/description were Framer's defaults ("My Framer Site"). Now "Gift Njom — Ginci Designs".

## Still open
1. **Social links** (LinkedIn, Dribbble, Behance, Read.cv) have no URLs. The "View more work" button points to dribbble.com until the profile URL is known.
2. **Content**: everything in [brackets] in the CMS; Content Scribe and MyGreenBlock are placeholders; NSIA mostly. Tranzakt needs a Cover image.
3. **Real-device check** after publishing: 390 / 834 / 1200, dark + light, Home + each case study. (Tested here in a local browser harness and Framer canvas renders; Framer can't render 390px without publishing.)
4. Accent colours for Content Scribe (#8C7CF0) and NSIA/Dado are placeholders until confirmed.
5. Framer plan limits found: no branching, no redirects.
6. Tickets queued: logo-hover switcher for Ginci Designs / GNC Merch / GNC Scenes; hero photo of Gift.

## Tranzakt mockups (2026-11-04)
- Built from current Figma screens (Treasury `ra8HHfBAgq0D6OrDsoNU2Z`, Merchants `TzCgD5SXWEIjB1AseKxHt6`):
  Treasury dashboard 1244:10571 · KYB status hub 38670:424180 · merchant dashboard 37388:619580 · mobile KYB 37848:10076, 37824:10076.
- `mockups/mock.cjs` composes them (browser + phone on a Tranzakt-green backdrop) at 2× (preview 3×). Export screens with the Figma MCP
  `get_screenshot` into the same folder as `treasury@1x.png` etc., run `node mock.cjs`, then upload to the CMS.
- In CMS: Cover, Preview, S06 (Treasury), S08 (KYC/KYB), S09 (merchant dashboard). S07 (checkout) from the Payment Gateway file.
- **Fix in Figma:** the Treasury dashboard's "Net flow today" says +₦87.85B; 184,293,000 − 96,441,500 = **₦87.85M**. The mockups were
  corrected (B→M patched in the export); fix the source so future exports match.

## Copy (2026-11-04)
- Home rewritten for a senior product designer: kicker (title, 6+ years, Enugu), headline "I make complex financial and operational
  products feel calm.", scope-and-ownership lede, About keeps the Enugu story and adds how Gift leads, Contact "Have a complex product to
  untangle? Let's talk.", footer status "Designing at Tranzakt". About pill: "Senior product designer · Enugu, Nigeria".
- Tranzakt: role Senior Product Designer; Overview = challenge / my role / outcome; Context names the four products correctly
  (Tranzpay = **payroll**); Problem frames constraints; Treasury leads with the decision; KYC adds the status hub; merchant dashboard
  rewritten from the real first-run screen. Still open: Outcome numbers, process steps, checkout image.

## Outcomes, coming soon, locked projects (2026-11-04)
- **Outcome lines** describe what the design solved instead of numbers (Tranzakt, Dado). `Result` holds the one-liner; the Overview has
  "What the design solved". NSIA, Content Scribe and MyGreenBlock carry a bracketed prompt in the same style.
- **Locked projects:** CMS field `Locked` (on/off). A locked project shows the "Project locked" card on hover and, on its page, the
  "Locked panel" (Under NDA, Request access → email). Keep its sections empty: everything in the CMS is public in the page source, so the
  real case study is shared privately (password-protected page or PDF) after a request. Framer's page password works per page, not per CMS item.
- **MyGreenBlock is locked** (Gift, 2026-11-04): locked cards, sections emptied. The `[Confidential project]` placeholder was removed.
- **Content Scribe uses the "coming soon" card** as Preview and Cover. `mockups/cards.cjs` renders both card types.
- Tranzakt checkout: Payment Gateway UI Explorations 1.0 `2jRfbKXNAV3EqqBCFluTCX`, page V2 (web 6007:114030, mobile 6007:112659 and 6007:109291). Mockup in S07.

## Breakpoints (2026-11-07)
- Home and the Case study page now have real **Tablet (810)** and **Phone (390)** breakpoints, so the canvas shows what visitors get.
  Overrides set on them: section padding, type sizes (headline 60/40, row names 52/30, case title 88/44, section titles 34/28),
  hero/About/footer stacking, nav links hidden on phone, TOC hidden below desktop, facts in two columns, image heights, crumb stacked on phone.
- ThemeToggle.tsx still carries matching media-query rules (with !important) from before the breakpoints existed. They agree with the
  canvas today; if a canvas edit at tablet/phone doesn't show in Preview, a CSS rule is overriding it: remove that rule.
- **Case-study background lightened** to #20201E (nav, header, page), with #2A2A27 for the Next project block and the locked panel.
  Root frame renamed "Case study page" (ThemeToggle uses it for the nav colour).

## Publish-prep pass (2026-11-07)
- Hero: "Gift Njom — Senior Product Designer" / "I design fintech and B2B products people trust." / lede on six years across payments,
  treasury, delivery and supply chain. Section labels lost their numbers (Selected work, About, Contact). Contact: "Building something
  complex? Let's talk." Button: "More work on Dribbble ↗".
- **Portrait section** ("02 Portrait") between hero and Selected work: portrait tile + intro + "More about me ↓" (→ #about).
  **Needs Gift's photo:** select "Portrait (set Fill → Image to your photo)", set its fill to the photo, delete the "GN" monogram.
- About photo pill (AboutPill) **hidden**, not deleted (its gallery was empty and the resume had no file).
- Case studies: section labels and TOC unnumbered; a label is hidden when it equals its heading (Overview/Context/Scope/Process).
- Hover effects (row tint, colour change, Next project arrow) only on devices with a mouse; on phones/tablets a tap just opens the project.
- CMS text is no longer synced from content.mjs by default: Gift edits the CMS directly now (e.g. Title "Tranzakt"). Run `sync` only after
  pulling those edits into content.mjs, or it overwrites them.

## Polish pass (2026-11-08)
- Gift's canvas edits kept: hero/contact copy rewritten by Gift (3 typos fixed), kicker removed, portrait moved after Selected work,
  photo pill visible again, page wrapped in "Page content column".
- Projects: **MyGreenBlock set to draft** (hidden, kept). **"Mobile app" placeholder** added 4th (slug `mobile`, blue accent #5B8DEF,
  coming-soon cards). Next links: Content Scribe → Mobile app → Dado. These were written straight to the CMS; content.mjs does not
  have the mobile item yet, so don't run `sync` without adding it.
- Nav: #0B0B0A in dark (scrolled pill rgba(11,11,10,.92)); in light the scrolled pill is pure white.
- Section hairlines removed except above the footer.
- Vertical rails ~40% fainter and clipped to start 75% down the hero (or the case-study header), following scroll.
- Case study process steps are cards (#2A2A27, 14px radius); step text styles restored.
- Light theme case study: near-white page (#0D0D0C before invert) and darker body/label text for contrast.

## Mobile menu (2026-11-08)
- Phone nav: logo + hamburger ("Menu button", override `withMobileMenu`) on Home and the Case study page. The theme toggle and
  "Get in touch" are hidden on the Phone breakpoint; Tablet and Desktop keep the full nav.
- The sidebar is drawn by ThemeToggle.tsx (`MobileMenu`): Work / About / Contact, a Dark/Light switch, "Get in touch" (mailto) and the
  email. Closes on ✕, the dimmed backdrop, Escape, or choosing a link; locks page scroll and keeps keyboard focus inside while open.
  Edit the links or email in `MENU_LINKS` / `MENU_EMAIL` at the top of that block.
- The old "nav links" component (projects/notes/about/contact, from an earlier iteration) is unused; safe to delete.

## Folders, expandable About, theme pill (2026-11-11)
Inspired by lanrefadire.com (patterns recreated in our own code and visual language; none of his code, images or text).
- **Theme switch:** sun/moon segmented pill (radio group, arrow keys). Rendered by `withThemeToggle` in place of the "Theme toggle"
  layer, which still starts the site effects, so don't delete that layer.
- **Nav:** Work/About/Contact links hidden. Desktop/tablet: theme pill + "Get in touch". Phone: logo + pill (hamburger hidden;
  `withMobileMenu` code kept but unused).
- **Home order:** Hero → About (collapsed) → Selected work → "03 Shelf" (folders) → Contact → Footer. Portrait section deleted.
- **About:** collapsed until the hero's "More about me ↓" chip (centred on a dashed divider, override `withAboutToggle`) is clicked;
  the chip flips to "Less about me ↑". "Download CV" now sits inside About (no file linked yet).
- **Folders** (code component `Folders.tsx`): Resources, Writing, Photography, Other outlets. Edit titles, count lines, shortcut keys,
  links, card labels and photos in the Properties panel. Hover lifts the folder and fans out three cards (mouse only); shortcut keys
  R/W/P/O open the pages; tap opens on touch. 2×2 at every size (grid capped at 760px, centred). Folders.tsx measures its own width and scales the icons and labels to fit two per row, so it looks right on the canvas too. Keep the instance's Columns at 2.
- **Folder pages:** /writing, /resources, /photography (2-column photo grid), /outlets. Each lists items from the **Shelf** CMS
  collection filtered by its `Folder` field (Title, Meta, Link, Image, Order). 15 placeholder items. Escape returns home.
  These pages have one (desktop) breakpoint; phone/tablet spacing comes from ThemeToggle.tsx CSS.
- All mailto links now use hi@ginciDesign.com (the address shown in Contact).

## About ribbon (2026-11-11)
- The hero ends with an "About toggle" row: Dotted line · "MORE ABOUT ME ↓" button (override `withAboutToggle`) · Dotted line.
  The row runs to the screen edges (CSS pulls it over the hero's side padding: 80 / 32 / 20px).
- "04 About" (bio + Download CV) is collapsed on the canvas too (height 0, clip). To edit it on the canvas, set its height to
  Fit temporarily, then back to 0. On the site it opens when the button is clicked (label flips to LESS ABOUT ME ↑).
- Visible Home order: Hero → ribbon → Selected work → folders → Contact → Footer.

## Inline chips, hero intro, toggle on canvas (2026-11-11)
- Hero intro rewritten in the reference's structure (who → now → before → AI) with inline chips: Tranzakt and Dado Foods link
  to their case studies (green / orange tint, solid fill on hover). Link style preset "Inline chip" + CSS in ThemeToggle.tsx.
- About bio ends "…The full story, with dates and roles, is in my CV." "CV" is a chip; hover fills and shows ↓.
  **The CV link is a placeholder mailto (hi@ginciDesign.com, subject "CV request") until the PDF is uploaded**; then point the
  run's link at the file (any link ending .pdf gets the same ↓ hover). The Download CV button was removed.
- MORE ABOUT ME button: opening it smooth-scrolls the About section up to the middle of the screen (never scrolls up; instant with reduced motion). Hover fills white, label turns dark, arrow drops in from the top (rises when open).
- About opens with 16px above it.
- Theme toggle layers on all six pages rebuilt on the canvas as the sun/moon pill (Lucide icons) so the canvas matches the site.

## Shader, summary case study, go-live prep (2026-11-12)
- **Background shader** (Gift's ShaderGradient, layer renamed "Background shader", its own grain Off) now sits behind the
  content: pointer-events off, z-index 0, content column z-index 1. Light theme: multiply blend, 50% opacity, re-inverted so
  it keeps soft colour instead of washing out. A copy sits on the case-study page too.
- **Grain** lighter and wider: opacity .035, baseFrequency .62, 2 octaves, 260px tile. Reads as texture, not dots.
- **Inline chips**: Framer's link hover rule was zeroing padding and radius (the "shake"). Padding, margin and the 0.3em radius
  are pinned with !important on a and a:hover. CV chip has no arrow now; Content Scribe chip is violet.
  **CV still points to a mailto placeholder** until the PDF is uploaded; then set the run's link to the file.
- **Email**: every mailto opens ginciDesign@outlook.com; the displayed text stays hi@ginciDesign.com as a placeholder.
- **Nav CTA** is a calendar icon button (Lucide "Calendar") with a ring wiggle + pulse every 4.5s, reduced-motion safe.
  It opens email with subject "Book a call" until a booking link exists.
- "More work" (Dribbble) button removed.
- **Folders**: Coming soon (Folders `comingSoon` prop): no links, no shortcuts, a COMING SOON pill. /writing, /resources,
  /photography and /outlets are draft.
- **About bio** rewritten in the reference's tone, three paragraphs, Outfit 300. Bracketed facts still to fill:
  "[How you got into design, and when.]" and "[One line of recognition: awards, talks or features.]".
- **Case study is a summary now**: header (+ "Visit live site ↗" from the new Live link field), facts, cover, Outcomes
  (result + stats grid), a dotted "Read the full story" ribbon (withStoryToggle) and the full body folded beneath it, then Next.
  Page background matches home (#121211).
- **Images** scale by aspect ratio (cover 1120/760 capped at 1280px, section images 880/460) instead of fixed heights.
- Case page nav is Gift's new layer (old id CNkYL3GMJ is gone); CSS handles its transparency.

## About bio v2 + queued hero change (2026-11-12)
- About bio rewritten to be personal (who Gift is, experience, what drives them) and to name no projects, so it no longer
  repeats the hero or the work list. The CV chip is still the mailto placeholder. Recognition line dropped; add one later if wanted.
- ~~Queued: hero intro swaps the Dado Foods chip for 9mobile~~ Cancelled 2026-11-15, 9mobile is not used. Old note:
  "Before that I led the redesign of 9mobile ([what 9mobile is now, after the acquisition]): a full website redesign plus a
  content management system for the brand." Needs a 9mobile case study (CMS item) first so the chip has somewhere to link.

## Case page cleanup, type scale, light shader (2026-11-13)
- Hero headline: the duplicate offset layer is gone. One layer, thickened with `-webkit-text-stroke: 0.04em` (paint-order
  stroke fill), so it scales with the font and can't drift apart on phones. Wrapper is now a 100%-wide auto-height stack.
- **Type sizes live on the canvas only.** The old CSS font-size overrides (which forced e.g. the case title to ~126px and
  the phone headline to 40px) were removed. Scale (desktop / tablet / phone): hero headline 48/40/30, lede 18/18/16,
  work row name 32/28/22, contact line 24/22/18, email 128/76/32; case title 56/48/36, case lede 20/18/16, facts 18/18/16,
  outcome line 24/22/18, section titles 32/28/24, next title 56/48/32, TOC 14.
- Case header: "← Work" left and an underlined "Visit live site ↗" right on one row, 24px under the nav. Case label and read
  time removed. Title smaller (56px) with 120px above it. Facts are Client and Role only (Timeline and Platforms layers deleted).
- Outcomes: 2 columns on tablet, 1 per row on phone.
- Process (05) and "What I'd do next" (10) sections + their TOC rows deleted from the template.
- Tranzakt copy rewritten short: Overview (industry, role, goal) → Problem → Approach (4 steps) → Scope → four
  Problem / Solution / Result sections. Old long copy kept in archive/tranzakt-long-copy-2026-11-12.html.txt.
- Light theme shader: same treatment as dark (difference, 25%). The page inversion keeps the teal, so it shows on white.
- Hero padding now comes from the canvas on every breakpoint (tablet and phone CSS padding overrides removed, 2026-11-15).
- Hero intro is the same on all breakpoints (2026-11-15): Tranzakt → "payment solutions for Nigerian businesses", then Dado Foods. 9mobile is not used (Gift); its CMS item stays draft.

## Case template v3 (reference layout), Work page, headline (2026-11-15)
- **Case page layout:** header, cover, then two columns: a sticky sidebar (desktop) beside Facts → Outcomes →
  "Read the full story" → sections. Each section shows its **label as the heading** and its **title field as a one-paragraph
  summary**; the **body and image only appear after "Read the full story"** (button then says "Short version").
  Sidebar rows are named "TOC / NN" (the code needs that prefix) and highlight the section in view; the old Body fold used
  overflow:hidden, which is what broke the sticky sidebar.
- **CMS section convention (use this for every new case study):**
  S01 = The problem · S02 = Approach · S06–S09 = feature sections (with images) · S03 = Results (shown last) ·
  S04/S05/S10 unused (leave empty). For each: label = sidebar name, title = one-sentence summary, body = detail
  (Problem / Solution / Result for features). Empty title hides the section and its sidebar row.
- Facts are rows: Industry (the old Kicker field, renamed), Client, Role, Team. Empty fields hide their row.
- Tranzakt and Dado rewritten in this structure (old Dado copy in archive/). Tranzakt Team is empty until confirmed.
- **Work page** `/work`: header + the full project list (all published projects) + footer, with tablet/phone breakpoints.
  Home list is limited to 4 and has "View all projects →" beside the label. The case page "← Work" now goes to /work.
- Hero headline text effect: letter-by-letter (character tokenization, blur 6px → 0, 0.03s stagger) on all breakpoints.

## Hand-written headline (2026-11-15, updated)
- Now "Product designer. Vibe coder." One line on desktop/tablet; on phones it stays one line if the screen is wide
  enough (about 15.6em of the font size) and breaks into two lines otherwise (CSS container query). Speed 1 (~2.9s), start delay 0.1s.
  Replays on every visit to Home. Prop names on the instance are $control__size / $control__startDelay.
- Hero paragraph (Lede) uses the About statement's word reveal (opacity 0, y 10, blur 10) on mount, 0.04s per word,
  so its ~54 words finish (~2.5s) just before the headline (~2.9s). Set on all three breakpoints.
- The hero headline is now the **HandHeadline** code component (layer "Headline (hand-written)"). Every letter of
  Playwrite AR is traced as a pen stroke in reading order, then filled, about 3.3s in total (Speed 1.2, start delay 0.2s).
  Size per breakpoint: 48 / 40 / 30. Props: Size, Line height, Color, Weight (extra stroke), Speed, Start delay.
- The old rich-text headline layer is hidden on all breakpoints (kept for reference). Reduced motion and the Framer canvas
  show the finished text with no animation.
- Changing the words means regenerating the outlines: see tools/hand-headline/README.md.

## Work page tabs, back link, nav fix (2026-11-16)
- Work page: "← Home" back link 24px under the nav; a **WorkTabs** pill (Case studies / Playground) above the list.
  WorkTabs shows the layer named "Work list" or "Playground list" (html[data-g-tab]) and keeps the choice in the URL
  (#playground). Arrow keys switch tabs.
- **Playground** CMS collection (Title, Line, Image, Order) with 6 items: Dado customer/courier/vendor landing pages,
  Dado App Store screens, Menu as a Service templates, CreatorScribe landing page. The Playground list reuses the case
  list style; rows show the title and one line (hidden on phone), hover shows the image, rows have no link yet.
- Nav pill no longer sticks halfway: on at >80px, off at <16px (hysteresis) and `overflow-anchor: none`.

## Published 2026-11-16: case studies, Playground pages, light shaders, link styles
- **Live** at gincidesign.framer.website (versions 3b62c602c, then 28a1be64c).
- **Light-theme shaders:** every page with a shader (Home, Work, case study, Playground item) now has "Background shader (light)",
  a pale mint / peach / sky copy. The code shows only the one matching the theme and inverts the light one back, so its
  colours appear as picked (45% opacity). Edit its colours on the canvas.
- **Case studies in the CMS:** 9mobile (now published), NSIA, CreatorScribe (title renamed; slug still contentscribe) and
  Dado's new sections (Checkout and wallet, Menu as a Service). Order: Tranzakt, 9mobile, Dado, NSIA, CreatorScribe, Mobile app.
  Images are the 0.35-scale Figma exports upscaled; swap for sharp ones when Figma's rate limit allows
  (scratchpad hires.py retries).
- **Playground item page** `/playground/:Playground`: type, title, summary, audience, "Preview in Figma ↗", "Buy the template ↗"
  (hidden until the Template link field is filled), image. Rows on /work open it via the withPlaygroundLink override,
  which reads a hidden "Link slug" text (Framer wouldn't accept a field for a CMS link there).
- **Section headers** (Featured work, More from me, Contact, About, Work, Outcomes) are Outfit 500 22/20/18.
  **Link buttons** (View all projects, ← Home, ← Work, ← Playground, Preview/Buy) use the Back-to-top type, underlined.

## Fixes published 2026-11-16 (version 3177e0da8)
- **Stacking:** the canvas sets the content column's z-index to 0 inline, which let the shader (later in the DOM) paint over
  the content and nav. CSS now forces z-index 1 !important. Grid lines moved to z-index 0 (behind content and nav).
  The case page's own nav is excluded from that rule, so it stays sticky and becomes the floating pill like other pages.
- Light shader: canvas opacity is respected (no CSS override); CSS adds saturate(0.55) on top of the inversion.
- Case study page: grid lines at 20% opacity; footer added (copy of the Home footer).
- Back links (← Home, ← Work, ← Playground): 15px, underline only on hover. View all / Preview / Buy stay underlined.
- CMS: Mobile app placeholder set to draft (hidden). 9mobile is "9mobile (now T2)", client "9mobile (now T2), through
  Devstudio", live link https://www.t2mobile.com.ng. NSIA was already credited through Devstudio.

## Canvas is now the source of layout (2026-11-16, not yet published)
- 22 CSS rules that forced padding / gap / layout per breakpoint were removed from ThemeToggle.tsx. Their live values were
  measured on the published site and written into the canvas first (section paddings incl. desktop 160px top/bottom on
  Work/About/Contact, nav rest padding 20/32 tablet and 16/20 phone, footers, case Header / Cover wrap / Main / Next,
  phone hero frame and footer stacking). **Edit spacing on the canvas now; the code no longer overrides it.**
- Still in code on purpose (things the canvas can't express): nav pill on scroll, light theme inversion + shader swap,
  grain and grid overlays, chip hover, About and story folds, full-bleed dotted ribbons, sticky TOC, reveal-on-scroll,
  row hover bleed on phone, outcomes grid, link underline styles, and a safety z-index for content above shaders.
- Baseline metrics/screenshots for the before/after comparison are in the session scratchpad (cons/). Re-run the diff after
  the next publish.

## Hero: sketch to screen + wet-sand trail: REMOVED (2026-11-16)
- Both deleted at Gift's request (layers, Framer code files and repo files). Headline/paragraph start at 0.1s again.

## (historical) Hero: sketch to screen + wet-sand trail
- **HeroSketch** (layer "Hero sketch", absolute, centred, top 190 / 124 / 96): a card wireframe draws itself like a pen,
  a cursor taps its button, and it becomes UI (surface, green button, solid text bars). 2.4s. Props: Size (280/240/200),
  Ink, Surface, Button, Duration, Start delay. ("Size", not "width": Framer reserves width.)
- **Sequencing:** headline Start delay = 2.5s; hero paragraph text effect delay = 2.5s, so both start as the sketch finishes.
- **SandTrail** (layer "Sand trail", fills the hero behind the text): pointer presses a groove into damp sand (dark trench,
  faint ridge, wet sheen); slow strokes are wide, fast ones thin; settles in 2.6s. Mouse/trackpad only, off for reduced
  motion, idle when nothing moves. Props: Settles in, Groove width, Depth.

## Availability pill + Listening-to tab (2026-11-16, not yet published)
- **"Available for work"** pill (layer "Status", native frame) sits directly above the headline and fades in at 3.1s via its
  appear effect, after the headline finishes. The dot pulses (CSS, from 3.4s). Hero top padding reduced by 46px
  (514 / 354 / 274) so the headline stays where it was.
- **NowPlaying** (layer "Listening to (edge tab)" in the hero): fixed to the right edge on the live site (rendered into
  <body>), flat right side, rounded left, animated music bars; hover/focus/tap slides it out to show cover, "Listening to",
  track and artist; docks again on leave. Live data needs Last.fm (connect Spotify to Last.fm, then set "Last.fm user" and
  a read-only "Last.fm key"). Until then it shows the fallback Track/Artist/Cover/Link props, or "Nothing right now".
  Shows "Last played" when the latest Last.fm track isn't playing now. "From bottom" sets its height on screen.
- Case study page: footer moved below "Next project".

## Hover, headers, Playground fix, tab position (2026-11-16, not yet published)
- Listening-to tab now sits 40px below the nav's bottom edge (follows the nav as it turns into the pill). Prop "Below nav".
- Project list hover is one colour everywhere (Home, Work, Playground): white at 50% with dark text for contrast.
  The per-project accent hover is gone. Playground rows renamed "Row / Playground" so they share the list styles.
- Work page "Work" header and Home "Contact" header now match the other Home headers: Geist Mono 500, 16/15/14.
- **Playground tab blocker fixed:** the rows' Framer appear effect never fired when the tab switched (the list was hidden at
  load), so the rows stayed invisible. Appear effects removed from both Work-page lists. Rows sort by the Order field.

## Light shader palette + speed pass (2026-11-16, not yet published)
- Light shaders (all 4 pages) now lean blue: soft aqua rgb(198,234,232), pale periwinkle rgb(196,214,246),
  light cyan rgb(205,240,246). The peach (which read orange/murky once inverted) is gone.
- **Speed:**
  - All 8 shaders: lighting "Light" (3D) instead of "Env". Env made the library download three ~1.1MB HDR maps
    (city, dawn, lobby: 3.3MB of the 4.2MB each page transferred). Pixel density 2.3 → 1 (the shader is blurred 100px,
    so the extra pixels were wasted GPU work). Lazy load on, so the shader for the inactive theme (display:none) never starts.
  - Scroll handler (grid + sidebar) throttled to one update per animation frame (it measured layout on every scroll event).
  - Deleted the hidden old rich-text headline (it was the only Playwrite AR use); TOC labels moved off Inter to Nunito.
  - Baseline (live, before): ~4.2MB transferred per page, 33 to 42 requests; three HDR files were the largest assets.

## Status row + solid hover (2026-11-16, not yet published)
- Project row hover is now solid site white (#F4F3EE) with dark text.
- Listening-to (latest): folded it's a 28px round button with music bars always moving. Desktop: hover opens, leaving
  closes, clicking the track opens it. Touch: tap toggles, tapping elsewhere closes, and while open tapping the track opens it.
- Listening-to moved off the screen edge: it's now a pill beside the status pill in a "Status row" above the headline,
  same height and type (Geist Mono 12). Animated bars only when a track is live; label "Listening to" (live) or
  "Last played"; "Not playing right now" until Last.fm or a fallback track is set. Fades in at 3.25s, just after the
  status pill (3.1s). Clicking opens the track.

## Light shader = dark palette, subtle hover, Work spacing (2026-11-16, not yet published)
- NOW (latest): cyan-blue light palette aqua 190,236,232 / cyan 176,226,238 / icy blue 204,232,244 at 30%, no desaturate
  (periwinkle read purple). Orange option if wanted later: mint 207,235,221 / peach 246,216,196 / sky 215,230,245.
- Earlier revert: light shaders back to the pale blue palette (aqua 198,234,232 / periwinkle 196,214,246 /
  cyan 205,240,246) with the saturate(0.55) filter, opacity lowered from 0.6 to 0.3. (Superseded note follows.)
- (superseded) Light shaders now use the dark theme's palette (teal, navy, cyan) at 35% opacity; CSS only cancels the page inversion
  (no desaturate). A browser simulation of the filter chain gives soft teal / slate-blue tints with no orange.
  The earlier pale palette came out washed-out grey, and the warmth came from the shader's lighting on very pale colours.
- Row hover: rgba(244,243,238,0.05) everywhere, text keeps its colour (inverted to a soft grey in light mode).
- Light theme grid lines raised to 9% so they stay visible over the shader.
- Work page: back link 40px under the nav, then 200px to the "Work" header (tablet 32/140, phone 24/96).

## Published 2026-11-16 (versions 85981b859 → 39a30ffa8)
- Live: blue-cyan light shader at 30%, subtle row hover, Work page spacing, status row with the folding Listening-to button,
  Playground rows visible, speed pass.
- **Measured live after the speed pass:** ~0.85MB per page (was ~4.2MB), 30–33 requests (was 33–42), one shader canvas
  running (was two), JS heap roughly halved. (Headless test browsers render WebGL in software, so frame-rate numbers
  from them are not meaningful.)
- Listening-to unfolds to ~195px on hover live. Framer measures the folded 28px, so the component drops the incoming
  width and the CSS lets its wrapper grow.
- Last.fm connected (version 472dc1de5): username "ginci" and the read-only API key are set on the "Listening to" layer
  (key kept out of this repo; the shared secret is not used). Verified live: the pill showed the current Spotify track.

## Phone browser bars (2026-11-16, published f91988f25)
- iOS Safari showed white above the status bar and behind the bottom toolbar: Home's breakpoint frames had fill #ffffff.
  Now rgb(18,18,17) on all three. CSS sets html and body to #121211 (body transparent in light theme), and applyTheme()
  writes <meta name="theme-color"> = #121211 (dark) / #EDEDEE (light) so the browser chrome follows the theme.

## Phone polish (2026-11-16, published f91988f25, verified on an iPhone-size screen)
- Listening-to pill (published b0ec0bea1, verified on iPhone and Pixel sizes): folded is locked to 28px with !important, because ThemeToggle's phone rule `#main * { max-width: 100% }`
  outranked it and stretched the folded pill across the row on phones. Fixed 28px height; when it opens it measures the room to the right and never passes the 20px gutter
  (max 360px); the track name truncates with an ellipsis instead of pushing the pill off screen.
- Phone nav shows the mail button (36px) on every page; logo 60px wide on phones.
- Section headers back to Geist Mono 400 12px grey (rgb 133,132,126): Featured work, More from me, Contact, About, and the
  Work page "Work" label.
- "More about me" ribbon: full screen width at every size (100vw, centred), so the button is always centred; replaces the
  old per-breakpoint negative margins that no longer matched the hero padding.
- Phone spacing: 20px side gutter everywhere (hero, shelf), Work section top 64, Contact 72/72 with 48 gap, email 28px.

## Link buttons 12px (2026-11-16, published 713008f19, verified live)
- All link buttons are Geist Mono 12px: All projects, ← Home / ← Work / ← Playground (CSS no longer forces 15px),
  Visit live site, Preview in Figma, Buy the template. Back links still underline only on hover.

## Phone speed pass (2026-11-16, not yet published)
- Measured live on an emulated mid-range phone (slow 4G, 4x CPU): Home ~850KB, first paint ~1.0s, largest paint ~3.5s
  (mostly the hero intro animation), plus the WebGL shader running continuously.
- Phones (<=809px) now: no WebGL shader (hidden; with Lazy load on it never starts), replaced by a still CSS radial glow in
  the shader colours on the page frames; no grain overlay; no backdrop blur on the scrolled nav pill.
- Nunito Sans removed site-wide (4 canvas texts + Folders.tsx now use Nunito): two fewer font files (~75KB).
- Desktop and tablet unchanged.

## No-delay load (2026-11-16, published 9084cbe4f)
- A throttled refresh showed: headline at <1s, but the hero paragraph and ribbon only after ~6s, site CSS only after ~4s
  (it was injected by code after hydration, so pages first painted unstyled), 10 sections hidden by scroll-reveal,
  and the shader appearing last.
- **Site CSS now also lives in the page <head>** (Framer custom code, headEnd) together with a tiny theme bootstrap
  (applies the saved light/dark theme and theme-color before first paint). tools/headcode.mjs rebuilds it from
  ThemeToggle.tsx's CSS constant; **re-run it after every ThemeToggle change** (ensureStyle keeps the same id).
- Removed JS-gated reveals: hero paragraph text effect (now a 0.7s pure-CSS fade), project-row appear effects (Home),
  case cover appear effect, and the scroll-reveal script (setupReveal is a no-op).
- Still glow in the shader colours on every page frame, so the background is there at first paint; the WebGL shader fades in
  over it on desktop/tablet. Kept on purpose: the handwritten headline, and the Available / Listening pills' late entrance.

## Scroll starts at the top (2026-11-16, published c31673e9e, verified live)
- Framer restores scroll itself after hydration, so settleTop() holds scrollY at 0 for ~1.2s after each visit (stops as soon
  as the visitor scrolls, clicks or types); route changes are detected by polling location.pathname every 100ms.
- history.scrollRestoration = "manual" in the head bootstrap and in ThemeToggle; scroll to top on first load, on pageshow
  (back/forward cache), and on every route change (pushState/replaceState/popstate are watched), so refresh, back,
  the logo and returning from Work/case pages all start at the top. Links with a #hash still land on their section.

## Playground parked (2026-11-16, published 9084cbe4f)
- Work page shows case studies only: "Work tabs" (WorkTabs) and "Playground list" are hidden (visible=false), and a plain
  "Case studies" label sits above the list. All 6 Playground CMS items are drafts, so /playground/* pages aren't published.
- Nothing deleted: the collection, the /playground/:Playground page, WorkTabs and withPlaygroundLink remain.
- To restore later: un-draft items, set Work tabs + Playground list visible, remove the "Case studies" label.
- Gift's direction for the rethink: group the Playground by type (Websites, SaaS, Mobile apps) with each type opening its
  pieces; anything that belongs to a case study (e.g. the Dado landing pages) should live in that case study, not twice.

## Floating nav: minimal change — REVERTED at Gift's request (back to max 920px, top 14, padding 10/10/10/24; phone top 10)
- The scrolled pill now wraps the resting nav content plus 8px on every side, so logo and buttons stay put:
  desktop top 24 / width calc(100% - 224px), tablet top 12 / calc(100% - 48px), phone top 8 / calc(100% - 24px),
  padding 8px everywhere (was: max 920px wide, top 14, padding 10/10/10/24). Matches resting padding 32/120, 20/32, 16/20.

## Pill, ribbon, nav width (2026-11-16, published bce998a56, verified live)
- "Available" pill back to the original green: fill rgba(111,208,140,0.08), border rgba(111,208,140,0.28), text #F4F3EE.
  It inverts cleanly to a light-green pill with dark text in light mode (the grey version lost contrast there).
- "More about me" ribbon: Gift's fixed-width vector lines replaced by two "Dotted line" frames (width 1fr, CSS draws the
  dotted border) so they reach both screen edges at any width (checked at 1920px); the button never shrinks; phone
  padding 8/16/8/14 (arrow sits 17px from the edge).
- Floating nav pill: width = screen minus 16px each side on every device (calc(100vw - 32px)), not capped by the
  1200px content column.

## Phone grid + button (2026-11-16, not yet published)
- Phones now show all four grid lines with the same alternating motion as desktop (lines 1/3 draw down, 2/4 draw up).
  Previously lines 1 and 3 were hidden on phones, leaving two lines both moving up.
- "More about me" on phones: padding 8/20/8/16 (more room before the arrow).

## Phone hero fits the screen — REMOVED (Gift sets the phone hero on the canvas; CSS no longer overrides it)
- Phones: 01 Hero min-height calc(100svh - 70px) (nav ~70px), padding 24/24, content stacked from the bottom, so the
  "More about me" button sits 24px above the bottom edge (checked: iPhone 13, Pixel 7, iPhone 14 Pro Max). On very short
  screens (iPhone SE) the intro is taller than the screen, so the button falls just below the fold. This CSS overrides
  the phone canvas top padding (274px).

## Canvas vs live: what only the live site shows (2026-11-16)
- The Framer editor doesn't run ThemeToggle.tsx, so code-driven effects only appear on the published site (or in Framer's
  preview): edge-to-edge dotted lines (100vw), the floating nav pill, grid lines, grain, light theme, the phone CSS glow.
  Live check of the ribbon lines at 390 / 834 / 1280 / 1440 / 2560px: both lines reach the screen edges.

## Decisions log
- No design-system sections (Gift, 2026-11-02).
- Tranzakt: two user types (customers, merchants). Scope led by consolidated login, payment gateway, KYC/KYB updates, merchant dashboard updates. Deep dives: Treasury, Checkout, KYC/KYB (real copy from content/case-studies.json), Merchant dashboard (Merchant AI framing + placeholder for shipped updates). Website moved into Scope (Gift, 2026-11-04).
- Home starts with Tranzakt; the list ends with a link to Dribbble instead of Load more (Gift, 2026-11-04). Dribbble link removed (Gift, 2026-11-12).
- Folders ship as Coming soon; case studies ship as summaries with the full story folded (Gift, 2026-11-12).

## 16 Nov 2026: floating nav width
- Reverted the `width: calc(100vw - 32px)` attempt; it broke the floating-pill look.
- The pill keeps its original max-width animation, with a wider cap: `min(1200px, calc(100% - 32px))` (was 920px). On phones it's `calc(100% - 32px)` (was `100% - 20px`).
- Verified live: rounded 999px pill, inset 16px, top 14px (10px on phone) at 390, 834, 1440 and 1920px.
- If this ever needs undoing, the original values were 920px and, on phones, `100% - 20px`.

## 16 Nov 2026: "More about me" dotted lines built in the canvas
- The edge-to-edge dotted lines are now real canvas layers, not a CSS trick, so they show in the editor.
- Inside "About toggle" there are two absolute layers, "Dotted line (bleed left)" and "Dotted line (bleed right)". Each is 3000px wide and pinned 3000px outside the toggle's edges (bottom 13px; 14px on Phone). They grow with the screen and are clipped at the screen edge.
- All dotted lines use a canvas border: 1px dotted, top only, rgba(244,243,238,0.36).
- "Page content column" overflow is now Visible so the extensions can pass the 1200px column.
- Removed the CSS `width:100vw; margin-left:calc(50% - 50vw)` rule on About toggle.
- Phone CSS `#main * { max-width:100% }` now skips layers named "Dotted line (bleed…".
- Not published yet (waiting for "publish").

## 16 Nov 2026: case study button says "Read more"
- Canvas label changed from "READ THE FULL STORY" to "READ MORE" on Desktop, Tablet and Phone. The text layer is renamed "Read more". The button layer keeps its name "CTA / Read the full story" because the CSS targets it.
- withStoryToggle now swaps between "Read more" and "Short version" (open).
- On phones the label wrapped onto four lines and cut off the arrow, because of `#main * { max-width:100% }`. New CSS sizes the pill and its text to max-content with no wrapping, at every breakpoint.
- Not published yet.
- Update, same day: the "Dotted line (bleed …)" canvas layers were deleted in the editor before publishing, so the 100vw CSS rule on About toggle is back. Published and verified edge to edge at 390, 834, 1440 and 2560 with no horizontal scroll. "READ MORE" is live.

## 17 Nov 2026: "More about me" dotted lines back to content width
- Gift no longer wants edge-to-edge lines. The 100vw CSS rule on About toggle and the phone bleed exception are removed.
- "Page content column" overflow is set back to Clip.
- The lines now follow the canvas: they span the hero's content width (80px in on desktop, 40 on tablet, 20 on phone).
- Uploaded, not published yet.

## 17 Nov 2026: button labels never wrap
- On phones "Request access" (CTA / Email request, locked case study) wrapped onto three lines, again because of `#main * { max-width:100% }`.
- Replaced the one-off "Read more" fix with one rule. Every layer named "CTA / …" that has a text label is sized to max-content with nowrap at every breakpoint. Icon-only CTAs (CTA / Email me) are excluded via `:has(p)`, so they keep their size.
- To make a new button follow this, name it "CTA / Something".
- Uploaded, not published yet (still waiting for "publish", together with the dotted-line revert).

## 17 Nov 2026: high-resolution case study images (partly done)
- Exported from Figma at 2× with the Figma connector (download_assets, defaultScale 2), then composed in the Tranzakt style by `mockups/case-mocks.cjs`: browser windows on a branded backdrop, rendered at 2×. Address bars show product names, not invented URLs.
- **Replaced in the CMS:**
  - 9mobile: Cover + Preview (2240×1520), S06 website, S07 eShop, S08 CMS (1760×920).
  - NSIA: Cover + Preview (newer dashboard, `8918:67547`), S07 daily production (filled report, `6875:149979`; the old one was an empty table).
  - Previous image URLs: `mockups/cms-images-before-2026-11-17.json`.
- **Still the old low-res images:**
  - NSIA S09 reports (use `10168:90400`). NSIA S08 flow is already high resolution, so it's fine.
  - CreatorScribe Cover/Preview, S06–S08 (`492:22172`, `482:24227`, `482:25357`, `482:28441` in `vAfry4XNlu5JpVPhWa6J7i`).
  - Dado S08 checkout (pick single phone screens from `15479:56662` in `cRhK9EMb7YHnin0eUbJCbb`; the current image is a slide of tiny phones) and S09 MaaS (`3331:55288` in `qbmBAvzSsnH8mHj34N3UR8`).
- **Blocked by Figma's Starter-plan limits:**
  - REST image API: 429, Retry-After 257,844 s (about 20 Nov).
  - Figma connector: "tool call limit on the Starter plan".
- To finish: export the frames above at 2× into the scratchpad `fig/src` as `<name>-top.png`, add scenes to `case-mocks.cjs`, run it, then upload like `hiimg.mjs` does.
- Not published yet.

## 17 Nov 2026: Tranzakt repositioned around the Business Suite
- Gift: Tranzakt is B2B payments. The live core is the Business Suite (merchant dashboard, payment links, collections). Treasury isn't live.
- CMS rewritten:
  - index line, lede, result, stats
  - S01–S03
  - S06 is now "Business Suite"; S09 is "Treasury (not yet live)"
  - S07 Checkout and S08 Verification unchanged
- Images: S06 and S09 swapped. Cover and Preview re-rendered with the merchant dashboard (`mockups/mock.cjs` cover/preview scenes now use `merchant@1x.png`).
- Review notes: `drafts/tranzakt-rewrite-2026-11-17.md`. Previous field values: `drafts/tranzakt-cms-before-2026-11-17.json`.
- Not published yet.
- Update, same day: Gift asked to drop Treasury entirely. S09 label/title/body/image cleared and the Treasury line removed from the S02 scope. Published (fab5e7124). Live sidebar: The problem › Approach › Business Suite › Checkout › Verification › Results. No Treasury text on the page.

## 17 Nov 2026: one page margin, Shots tab, phone type scale (uploaded, not published)
**Margins.** Every page now lines up with the Home hero.
- Canvas: desktop sections on Work, Case study and Playground/Shots item pages use 80px side padding (was 120 on several). Page wrappers are 0.
- CSS (ThemeToggle, ≥1200px): sections inside "Page content column", "Case study page" and "Playground / Index" get `max(80px, (100% − 1200px)/2 + 80px)` side padding, which equals Home's 1200 column + 80 padding. Backgrounds stay full-bleed. The nav is skipped when it's the floating pill.
- Checked by injecting the rule live: content and logo start at 120/200/440px at 1280/1440/1920 on Home, Work and case studies.
- Tablet (32) and phone (20) already matched.

**Work tabs: Case studies / Shots.**
- `WorkTabs.tsx`: second tab is "Shots", hash `#shots` (`#playground` still works). It shows the "Shots list" layer and hides "Work list" plus the hover preview. "Playground list" stays hidden.
- New code component `Shots.tsx` (Framer file I4NQo6B), in the "Shots list" frame under the Work list:
  - masonry grid of rounded tiles (3 / 2 / 1 columns)
  - each tile is a phone or browser mockup; tiles rise in on scroll and devices float gently
  - placeholders shimmer; reduced-motion is respected
- Property panel → Shots: per item Title, Device (phone/browser), Screenshot, Video (mp4/webm, autoplay, muted, loop) and Link. With no items it shows 6 placeholders.
- On the Work page the "Case studies" label is hidden and the tabs are visible.

**Phone type scale (canvas phone breakpoints only).**

| Text | Size |
|---|---|
| Hand headline size | 28 → 24 |
| Case title | 36 → 30 |
| Next title | 32 → 26 |
| Work title | 28 → 24 |
| Contact email | 28 → 22 |
| Locked title | 24 → 21 |
| Arrows | 32 / 24 → 22 / 20 |
| Names | 20 → 18 |
| About statement | 20 → 18 |
| Section labels | 19 → 17 |
| Contact heading | 18 → 17 |
| Lede, outcomes label/result | 18 → 16 |
| Locked body | 17 → 16 |

## 17 Nov 2026: floating nav shrinks inward; all published (bc63eb5a3)
- On scroll the nav pill is narrower than the content:
  - desktop: `max-width: calc(min(100%, 1200px) - 192px)` (16px inside the 80px margins)
  - tablet: `calc(100% - 96px)` (16px inside 32)
  - phone: `calc(100% - 56px)` (8px inside 20)
  - Before, it was 1200px wide on desktop, which pushed it outside the content edges.
- Verified live:
  - pill edges at 216..1224 (1440), 456..1464 (1920), 48..786 (834), 28..362 (390), the same on Home, Work and case studies
  - text starts at 200/440/32/20 on every page
  - Shots tab: `#shots`, 6 tiles, Work list hidden
  - phone case title 30px

## 17 Nov 2026: hero photo hover, CV wording → experience (published 4cab576c4)
**Photo hover.** Hovering "Gift" in the hero lede shows a 200×250 halftone portrait card.
- It follows the cursor, sits above and to the right of it, is tilted −4°, and is smaller than the project preview.
- Touch: tap "Gift" to show it for about 2.6 s.
- Code: `setupPhotoHover()` + `drawHalftone()` in ThemeToggle (canvas, 45° dot grid, light dots on #121211).
- Photo source: the layer **"Hover photo (set fill to your photo)"** in "01 Hero" (CSS keeps it invisible). Set its Fill → Image to Gift's photo and republish.
- With no photo it draws a halftone silhouette. No photo of Gift exists in the repo, the Framer project or the conversation, so the silhouette is live for now.

**CV wording → experience:**
- The About chip was "…Dates and titles live in my CV." It's now "…Want the full picture? **Explore my experience**." The chip link is mailto `ginciDesign@outlook.com?subject=Your experience` (no experience page or PDF exists yet; point it there when one does).
- Socials "Read.cv ↗" → "Experience ↗". None of the socials have links yet.
- The earlier notes above about the "CV" chip / "Download CV" are superseded by this.

## 20 Nov 2026: phone hero puts "More about me" at the base of the first screen (uploaded, not published)
- Phone (≤809px) Home hero: `min-height: calc(100svh - 70px)` (falls back to 100vh), content justified to the bottom, padding 96 top / 68 bottom.
- The button ends 68px above the screen bottom on every phone, clear of the "Made in Framer" badge (about the bottom 57px). Use 20px if the badge is ever removed.
- Canvas phone hero set to match: padding 96/20/68/20, distribution End. Desktop and tablet unchanged.
- Tested by injecting the rule live: gap 68px on iPhone SE (568), iPhone 13 (664), 14 Pro Max (740) and Pixel 7 (839). Before, a fixed 160px top gave gaps from 23 to 294px.

## 20 Nov 2026: status/music pills were hidden on phone; published b8fbfb88c
- Cause: a "Content" frame (`jNJjtKXYa`, wrapping Status row + headline/lede in "01 Hero") was added on the canvas with a fixed 1040×229 size, overflow Clip and centred content.
  - On phone the pills sat above its clipped box, so they were invisible, and the lede was cut off.
  - Phone pills were also centred.
- Fix (all breakpoints): width 100%, height Fit, overflow Visible, alignment and distribution Start. Gap 24 kept.
- Verified live:
  - pills visible and left-aligned at 20px (phone) / 200px (desktop); the full lede shows
  - "More about me" sits 68px above the screen bottom on iPhone 13 and Pixel 7
  - on iPhone SE (568px tall) the hero content is taller than the screen, so the button lands just below the fold
- The status pill text is now "Creating" (changed on the canvas). Gift remembered it as "Available".

## 20 Nov 2026: hero headline is now "Product designer." (published f3fd84425)
- "Vibe coder." removed at Gift's request. HandHeadline regenerated with `tools/hand-headline/gen.cjs` lines `["Product designer.", "Product designer."]`: one line at every width, about 1.75 s write-on.
- Still says "Vibe coder": the site's SEO/share description "Designer. Builder. Vibe coder" (Framer Site Settings → General → Description; used for Google and link previews).
- Update, 20 Nov: canvas phone hero height set to 100vh (distribution End, padding 96/20/68/20), so the editor shows the content at the base of the screen like the live site. Live CSS overrides it with `height:auto` plus `min-height: calc(100svh - 70px)` so the 70px nav is accounted for. Uploaded, not published.

## 20 Nov 2026: hero gets location, focus and "Get in touch" (uploaded, not published)
- Added under the lede, in the hero's text stack (`BlF2lX0m3`), a "Hero footer" frame (gap 28):
  - "Hero meta" row (wraps, gap 48): LOCATION "Lagos, GMT+1" · FOCUS "AI · Fintech · Commerce". Labels Geist Mono 11/0.06em grey; values Outfit 16 light.
  - "CTA / Get in touch": solid light pill (#F4F3EE, text #121211, Outfit 15/500), link `mailto:ginciDesign@outlook.com?subject=Hello Gift`.
- Third focus "Commerce" chosen from the work: Dado marketplace and Menu as a Service, 9mobile eShop.
- Order is now: hero (… lede, meta, Get in touch) → "More about me" → work.
- Location set to Lagos everywhere except Dado's story: the About pill line ("Senior product designer · Lagos, Nigeria") and the footer clocks on Home and Work ("Now · Lagos … WAT"). The clock time is unchanged (WAT = GMT+1).
- Phone hero top padding 96 → 32 (canvas and CSS) so the taller hero still fits; content stays at the bottom of the screen.
- Gift's Framer comments can't be read through framer-api (no comments API or query type). Ask Gift to paste them.
- Next conversation: splitting the full case studies into smaller pieces of work.

## 20 Nov 2026: nav byline in the Logo component (uploaded, not published)
- From Gift's Framer comment (Framer comments can't be read via framer-api, so the instructions came through chat).
- The Logo component (`d0D1RTQxD`) now holds a "Byline" stack after the logo, in both variants, so it shows on every page. Variant 1 height is auto.
  - Geist Mono 10px.
  - The location line uses `withNowTime`: it shows live Lagos time where the text contains "00:00".
- Gift then edited it on the canvas to: "by" hidden; "by Gift Njom"; "Lagos, GMT+1" (no time placeholder, so no clock). Gift's version is kept.
- CSS: the byline folds away (opacity, max-width) while the nav is the floating pill and returns at the top.
- Phone logo instance was fixed at 60×28 with an aspect ratio; it's now Fit, so the byline isn't clipped.
- The nav mail button now shows a phone icon (Gift's edit).

## 20 Nov 2026: hero headline cycles Product designer. → Builder. → Vibe coder. (uploaded, not published)
- Gift: after writing, wait 1 s, write it backwards, then write the next text; loop. Gift said "byproduct"; it was read as "Vibe coder." (matches the site description "Designer. Builder. Vibe coder"). Change it in `gen.cjs` if wrong.
- `tools/hand-headline/build_cycle.cjs` generates the new `HandHeadline.tsx`. Controls: Size, Color, Weight, Speed, Hold (s), Start delay. Line height is gone: each phrase is a single line.
- Timings: writing takes 2.1 / 1.2 / 1.5 s; full loop is about 13 s. Tested in a browser: the phrases cycle and erasing goes from the last letter back.

## 20 Nov 2026: published b8dce7623
- Live and checked on desktop, iPhone 13 and iPhone SE:
  - the headline cycles Product designer. → Builder. → Vibe coder. (phone widths 224 / 107 / 143)
  - nav byline "by GIFT NJOM / Lagos, GMT+1" at the top of the page
  - "Get in touch →" opens `mailto:ginciDesign@outlook.com?subject=Hello Gift`
  - "More about me" sits 68px above the bottom on iPhone 13 and just below the fold on iPhone SE
- Gift's canvas edits kept: the "Hero meta" row (Location / Focus) was deleted (location now lives in the nav byline). The button layer was renamed "Get in touch", so it's no longer covered by the `CTA / …` no-wrap rule; rename it back to "CTA / Get in touch" to restore that.

## 20 Nov 2026: hero fills the first screen, smoother nav, byline moved to the hero (published bd111fd7c)
- "Get in touch" removed (Hero footer deleted).
- Home hero fills the screen below the nav at every size (canvas: height 100vh, distribution End; CSS: `height:auto; min-height: calc(100svh - var(--g-nav-h))`). "More about me" rests 24px above the bottom (68px on phone, clear of the Framer badge).
  - Canvas paddings: desktop 120/80/24/80, tablet 120/40/24/40, phone 32/20/68/20.
  - JS measures the resting nav into `--g-nav-h` and `--g-nav-pad`.
- Nav switch to and from the pill:
  - `margin-bottom: calc(var(--g-nav-pad) - 20px)` (phone −16) offsets the padding change, so the page no longer shifts. Verified: content y is constant through the switch at 1440, 1280, 834 and 390.
  - Radius 999 → 32 so it animates evenly; the blur fades (blur(0) at rest).
  - Everything uses 0.55s on the site EASE.
- Byline moved out of the nav: the Logo component's "Byline" is hidden (kept). A new absolute "Hero byline" sits right-aligned in the Status row ("by GIFT NJOM" / "Lagos, GMT+1", Geist Mono 11). The phone Status row is now 100% wide. The old fold-away CSS is removed.
- Gift wants to review this placement before anything more changes on the byline.

## 21 Nov 2026: byline under the logo, call/calendar icon swap, About size fix (uploaded, not published)
- Byline: Gift didn't like it in the hero, so the "Hero byline" was deleted.
  - The Logo component's "Byline" is visible again, pinned under the logo (absolute, left 0, bottom −15px), so the nav height doesn't change. It reads "ginci designs / by GIFT NJOM"; the location line is hidden.
  - It fades and lifts away (opacity + translateY, 0.45–0.55s) while the nav is the pill.
  - "Lagos, GMT+1" isn't shown anywhere now.
- Nav call button (Home, Work, Case study, Shots item; all breakpoints):
  - the first icon is named "Call icon" (Phone Call)
  - the "Book icon" (Calendar) is visible and pinned in the centre (12px, or 10px on the 36px phone button)
  - CSS `g-icon-a` / `g-icon-b`: the icons take turns every 8s with a fade + 30° turn; the ring shake stays
  - reduced motion shows the call icon only
  - Work, Case and Shots item pages had a mail icon, now Phone Call
  - folder pages (not live) unchanged
- About: the third paragraph ("Away from the screen…", Gift's edit with 4ourfits) had no font size stored, so it rendered at 16px. Its runs now set 26 (desktop) / 24 (tablet) / 18 (phone) to match.
- Hero headline size unchanged, at Gift's request.

## 21 Nov 2026: byline matches the logo width; published 5708f13d5
- Byline under the logo is now two lines: "by" (grey) / "GIFT NJOM" (light), Geist Mono 9px, letter-spacing 0.02em, so "GIFT NJOM" is 50px wide, the same as the logo. Pinned at bottom −26px, gap 1px.
- Nav overflow is visible (CSS for all pages, canvas on Home) so the phone nav doesn't clip the second line.
- The byline fade needed `!important` (Framer sets opacity inline).
- About statement paragraphs are forced to one size per breakpoint in CSS (26 / 24 / 18), because the phone/tablet run sizes didn't stick in Framer.
- Verified live:
  - logo 50.0 vs name 50.2 (desktop), 50.0 vs 50.0 (phone)
  - byline opacity 1 at the top, 0 when scrolled, 1 back at the top (desktop, tablet, phone)
  - call/calendar icons alternate
  - About paragraphs 26/26/26, 24/24/24, 18/18/18

## 21 Nov 2026: tighter headline → intro spacing (uploaded, not published)
- The Playwrite AR descenders go 583 units below the baseline, and the headline box reserved about 600 units (29px at 48px) for every phrase, even ones without descenders.
- `build_cycle.cjs` now keeps `bottom = 400`. Deeper tails (the "g" in "designer") hang below the box; the SVG overflow is visible.
- COPY stack gap (headline → lede) 16 → 8px on all breakpoints.

## 21 Nov 2026: new hero and About copy, AI glyphs, real photo in the hover (published 71b52d783)
- Headline cycles "Product designer." → "Fintech & AI." → "Idea to prototype."
  - Playwrite AR's cursive capitals look like "a" and "l", so `gen.cjs` swaps the glyphs for "AI" to the font's plain print capitals: A gid 5 (advance 877), I gid 11 (advance 394).
- Intro (all breakpoints): "I'm Gift, a senior product designer with six years shaping products people trust with their money. I design payments at Tranzakt and use AI to turn ideas into working prototypes, fast." The "Gift" run (hover target) and the Tranzakt chip are kept.
- About statement:
  1. "I make complex products feel simple. Six years in, I still design for the moment a confusing screen finally clicks."
  2. "Good design respects people's time: no manual, no support call. I ask sharp questions, prototype fast and keep only what earns its place."
  3. "Off screen, I style and shoot for 4ourfits, my fashion line. It keeps my eye honest: if it doesn't look right, it isn't done. ⏎ Want the full picture? [Take a look at my experience]."
- Photo hover: Gift's image is on "Hover photo (set fill to your photo)". The halftone source is now brightness 1.3 / contrast 1.25 so the face reads. Verified live.
- How code and canvas relate: see the chat summary, 21 Nov. Rule of thumb: canvas for layout, content and sizes; code only for behaviour (animation, hover, scroll state). Any code rule that sets layout should be moved back to the canvas.

## 21 Nov 2026: plain photo, nav button folds to icon, byline fade, smooth nav both ways, top blur (published a3409e0ba)
- Photo hover: the halftone is removed. The card shows Gift's image as uploaded (`<img>`, object-fit cover, 200×250, −4° tilt). With no photo nothing pops up.
- Nav "Get in touch" (Gift re-added the label):
  - At rest: label + call/calendar icon swap. The Book icon is pinned right 12 / top 10 over the Call icon; button gap 8.
  - Floating pill: the label folds (max-width 140 → 0, opacity) into the round 40px icon button; the icons keep swapping.
  - Phone: label hidden (36px icon button).
  - The selector is prefixed with `#main` to beat the CTA no-wrap rule.
- Byline (Gift moved it to the right of the logo): opacity fade only, 0.5s.
- Nav switch both ways: one curve `NAVEASE = cubic-bezier(0.45,0,0.2,1)`, 0.7s.
  - Two things made desktop snap: the pill width `calc(min(100%,1200px) - 192px)` can't be interpolated, so it's now `--g-pill-w` measured in JS; and the margin rule set the resting nav to `max-width: none`, now 100%.
  - Verified frame by frame: phone eases 334 → 390 over about 0.6s both ways. Desktop shows mid values (headless runs the shader in software, so its frames are sparse).
- Top blur: `#g-topblur` (fixed, 96px / 76px on phone, `backdrop-filter: blur(3px)`, mask fading down), placed next to the nav in the same stacking layer (z 19 under the nav's 20). It only appears while the nav floats.

## 21 Nov 2026: no delay on the nav's return, hero follows canvas height, twinkling constellations (uploaded, not published)
- Nav return delay had two causes: the nav only switched back within 16px of the top (hysteresis 16/80), and the curve started slowly. Now the thresholds are 32 (off) / 56 (on) and `NAVEASE = cubic-bezier(0.22,1,0.36,1)` (moves at once, soft landing), 0.6s.
- Hero: Gift set desktop/tablet height to 80.25vh in the canvas. The CSS that forced `min-height: 100svh − nav` now only applies on phones, so the canvas height rules desktop and tablet.
- "Dots" (constellation images Gift added top and bottom of Home, opacity 0.8): CSS adds `g-twinkle` (a light band drifting across via a mask, 14s), `g-breathe` (opacity .62–.9, 7s) and `g-drift` (−10px float, 26s). The second image runs out of step. Off for reduced motion.
- Published 8959b1ec6. Verified:
  - desktop hero is 80% of the screen (canvas 80.25vh); phone hero still fills the screen below the nav
  - both "Dots" run g-twinkle, g-breathe and g-drift, out of step
  - scrolling up step by step, the phone nav starts widening on the first frame after crossing the threshold and eases 334 → 390 with no stall (desktop headless frames too sparse to time)

## 21 Nov 2026: wider content (fluid margin) and one nav on every page (uploaded, not published)
- Desktop margin is now fluid: `--g-m: clamp(80px, 8.333vw, 160px)`, which gives 107 / 120 / 160px at 1280 / 1440 / 1920. Was 200px at 1440.
  - Applies to Home (its "Page content column" 1200 cap is lifted in CSS), Work, Case study and Shots item.
  - The pill width (`--g-pill-w`) is the content width minus 32.
  - Tested by injecting the rule live: text, logo and button edges match on all three pages; no horizontal scroll.
- Nav made identical to Home on Work, Case study and Shots item, on all breakpoints:
  - nav padding 32/80, overflow visible (byline isn't clipped)
  - button: auto width, padding 0 12, gap 8; label "Get in touch" (Outfit 500 16, Home's style); icons 16×20 with Book pinned right 12 / top 10
  - phone: 36px icon-only (label hidden, padding 0 10, Book right 10 / top 8)
- Published a4ca396fd. Verified on Home, Work and Tranzakt:
  - 1440: text at 120px; "Get in touch" button (133px) with the byline visible at rest; the pill sits 135..1305 (≈16px inside the content) and the button folds to the ~42px icon
  - phone: text at 20px, 36px icon button, byline visible, pill 28..362

## 21 Nov 2026: margin back to the original, less 16px a side (uploaded, not published)
- Gift found 120px too wide. `--g-m` is now `max(64px, calc((100vw - 1200px) / 2 + 64px))`: the original 1200 column with 80px padding, 16px narrower each side → 104 / 184 / 424px at 1280 / 1440 / 1920. The pill JS uses the same formula.
- Tablet and phone unchanged. Tested by injecting the rule live on Home, Work and Tranzakt: edges match, no horizontal scroll.

## 21 Nov 2026: layout draft "Home B" at /home-b (canvas only, not published)
- Cloned Home (`augiA20Il`) → page `JIUEvpsxe`, path `/home-b`, name "Home B (layout draft)". The real Home is untouched. The page frame is renamed back to "Home V2 / Index (dark)" so the site code styles it like Home.
- Layout ("Index"):
  - Hero split (`CMFDwKIb0`, horizontal, gap 80): left = Content (pills, headline, intro); right = "Hero index" (440px) with the Featured work header, the CMS Work list and the hover preview, moved out of "03 Work".
  - Rows compacted: padding 14, name 22, arrow 18, number 12.
  - "03 Work" is hidden; the hero is auto height (padding 160/80/24).
  - Then: More about me ribbon → About → Folders → Contact → Footer.
- Tablet/phone: split stacks vertically, index full width; hero padding 96/40 (tablet), 48/20 (phone).
- Screenshots: `mockups/out/home-b-desktop.png`, `mockups/out/home-b-phone.png`.
- To adopt it: swap the paths (Home → /home-a, Home B → /) or copy the layout into Home. To drop it: delete the page.

## 23 Nov 2026: layout polish batch + canvas-first cleanup (published 9d4915388, live)
- Desktop margin `--g-m = max(64px, (100vw − 1200px)/2 + 64px)` is live: text at 184px at 1440. Tablet/phone unchanged.
- Grid rails: `#g-grid` opacity 0.3 (case studies keep 0.2).
- Folders: `columns` is now "Max per row" (set to 4 on all breakpoints). All four sit in one row when each gets ≥180px, else two per row. The component measures its parent, not itself. 1440: 4 × 256px; phone: 2 × 171px.
- Contact (canvas): divider (0.3px top border) removed on all breakpoints. Email + socials sit lower: desktop padding 160/80/72, gap 120; tablet 120/32/56, gap 96; phone 72/20/40, gap 64.
- Phone footer (canvas): one row, © left, Back to top right; padding 24/20/72 so the Framer badge doesn't cover the button.
- About toggle: both "Dotted line" layers deleted; the button now sits left under the intro. Top padding 40 / 32 / 24.
- Removed CSS that repeated canvas settings (canvas now wins): About toggle dotted-line rules, section `border-top: 0` and footer border, phone hero padding, tablet About direction/gap/width, phone nav-link hiding, phone Lede width, phone Socials wrap/gaps. 177 → 167 `!important`.
- Still code-controlled on purpose: desktop side margin (`--g-m`, one value for all pages), About statement font sizes (Framer runs don't hold them), nav pill, grid, grain, theme, reveal, case-study tablet/phone layout.
- Publishing kit: `tools/kit/` (`node upload.mjs publish`). `publish()` updates the live domain directly.

## 23 Nov 2026: wandering grid rails (published 431d19e74, live)
- `#g-grid` opacity 0.6 (case studies 0.35). Rails are now SVG paths: each starts near its column (20/40/60/80%), wanders up to min(5% width, 72px) sideways through 9 random points (Catmull-Rom curves), new route every visit. Still drawn by scroll (stroke-dashoffset), rails 1/3 from the top, 2/4 from the bottom, glowing dot follows the path (getPointAtLength).

## 23 Nov 2026: maze grid rails (published 5c090735f, live)
- Gift didn't want curves: each rail is now a maze route of straight runs with right-angle turns inside its own fifth of the screen (cells 18–40px). Alternates a vertical run (mostly down 1–4 cells, sometimes back up 1–2) and a sideways run; never crosses itself; seeded random per visit (mulberry32). Rails 2/4 start at the bottom. Opacity 0.6 unchanged.

## 23 Nov 2026: grid behind content, overlay blend, longer maze runs (published fbdac9abc, live)
- JS moves `#g-grid` into the page frame right after the last "Background shader" layer (re-checked on every scroll), so it sits above the gradient and behind all content (content column is z 1). `#g-grid` is fixed, z 0, with `!important` so the case-study child rules don't pad or re-stack it.
- `mix-blend-mode: overlay` with white strokes (base 0.10, drawn 0.55): lines are a lighter tint of the gradient on dark, a darker tint on light (via the page invert). Case studies opacity 0.6.
- Maze cells max(30, min(84, band/3.4)) px; vertical runs 2–5 cells; sideways runs favour the far columns.

## 23 Nov 2026: grid stronger by 0.2 (published 65c04384a)
- Strokes: base 0.30 (light 0.32), drawn 0.75; case studies opacity 0.8. Kept the logo thread's phone logo rules.

## 24 Nov 2026: grid moves on its own, end-of-page fade, email letter fill (published 06bbbeb63)
- Grid no longer follows scroll. Each rail draws its maze with the Web Animations API (stroke-dashoffset, linear, 42px/s desktop, 28px/s phone, 16–60s), the dot rides it with CSS `offset-path`; then rests 2.6s, fades 1.4s and starts a new random route. Started once per #g-grid (`__gRun`); restarts on width change. Reduced motion: static full route.
- Phone rails centred at 0 / 36 / 64 / 100% of the width (bands 30% wide), so the outer two run half off screen.
- Strokes 0.1 lower: drawn 0.65, base 0.20 (light 0.22), case studies 0.7.
- "05 Contact" gets a gradient to #0A0A09; "06 Footer" is #0A0A09. Home footer border removed on the canvas.
- Email: `setupEmailFill` wraps each letter in `.g-ch` (opacity 0.22); hover lights them one by one (min(180ms, 3.6s/n) a step), leave dims them back from the last lit. Touch: fills when 60% in view.

## 24 Nov 2026: hero exploration (draft pages, NOT published yet)
- Home B (`JIUEvpsxe`, /home-b): headline instance fontSize 76 / 56 / 34 (desktop height 112px); the two About-toggle dotted lines hidden on all breakpoints; desktop About toggle top padding 56 → 32.
- Photo variant: copy of Home B (`eX41MCiol`, Framer named it /home-b-2; the API can't rename paths). Hero index hidden on all breakpoints; new code component `HeroPortrait.tsx` (code file PHwTd9y) placed as first child of 01 Hero ("Hero portrait", absolute: desktop right 0, top/bottom 0, 56% wide; tablet 70% × 560; phone 100% × 440). Desktop Content max-width 600.
- HeroPortrait: resting duotone (grayscale + shader-colour "color" blend, 0.3 opacity, closest-side feathered mask) + a cursor-following soft circle revealing the photo (lightly tinted so it isn't a white spotlight). Touch: the reveal wanders slowly.
- Publishing from this cloud session was blocked by the permission classifier; needs Gift's explicit OK. Publishing puts /home-b and /home-b-2 live (unlinked); the real Home is untouched.

## 24 Nov 2026 (afternoon): footer, nav, lists, About replay, pixel photo reveal (uploaded, NOT published)
- Footer: Contact → footer now eases (9 stops) into #14201F, the shader teal behind the Contact heading, instead of near-black; footer bg #14201F; hairline above copyright via `06 Footer::before` (left/right = footer padding, set in gridUpdate as --g-fl/--g-fr). Back to top is a 44px round icon button (text kept for screen readers, arrow drawn with a CSS mask).
- Email: rest opacity 0.34; one rAF clock drives letters and the underline (line width set to the address width, edge follows the last lit letter); whole address ≈1.5s. The old `:has(:hover)` underline rule is gone.
- Nav pill: glass (rgba(24,24,22,.38), blur 20 saturate 1.6, faint inset highlight) on every page and on phones; light theme rgba(0,0,0,.42) before the invert.
- Home lists (Hero index, 03 Work): no line under each row; one hairline on top of the Work list. "Selected work" label 12px like "All projects".
- Grid: clip starts 16px under the nav's bottom edge.
- About: `playAboutWords()` re-runs the word blur-up on every open (Framer's own reveal ran once while closed).
- Phone home hero: no longer min-height 100vh / flex-end; height auto, 56px top padding.
- HeroPortrait: circle reveal replaced by a canvas pixel reveal (block of colour → photo per square, random + distance order, 1.1s in / 0.9s out). Touch: IntersectionObserver loop (reveal 1.3s, hold 1.8s, hide 1.1s, rest 1.4s), tap restarts, stops off screen. Control "Pixel size" (16) replaces "Reveal size".
- Revised (same day): HeroPortrait now pixelates the photo itself (mosaic steps 72px → 1px while fading in; reverse to hide), plain rectangle, nothing shown at rest. Trigger: hovering "Gift" (`[data-g-photo]`, delegated); the pop-up photo card is hidden on pages with the portrait (`html[data-g-portrait] #g-photo`). Touch loop unchanged. Desktop portrait width 42% so it clears the text. Email fill ≈1s (step min(75, 1050/n)).
- Revised again (15:10): HeroPortrait keeps the blended duotone at rest, as a square with pixel-torn edges (cell mask), and pixelates fabric → photo on "Gift" hover. The nav label rules now use `:is(#main, body)`. See /mnt/project-files/handoff/session-handoff-2026-11-24.md.
- 24 Nov 19:10: fixed "Gift hover not triggering": the first animation frame could run with a rAF time slightly before t0, giving a negative progress → invalid pixel level → drawImage threw and the animation died. Progress is now clamped. HeroPortrait also wraps "Gift" itself when the site script has not (e.g. Framer preview).
- 24 Nov 19:20: phone photo is tap-to-toggle (tap "Gift" or the photo; hides when scrolled away). Phone hero with a "Hero portrait" child fills the screen below the nav (CSS :has rule): photo fills the space under the nav, text and "More about me" at the bottom.

## 27 Nov 2026 (uploaded to Framer, NOT published)
- **HeroPortrait edge pixels (PHwTd9y):** `buildMask` also builds an eroded copy of the cell mask (`inner`/`innerBig`: weakest alpha within 2 cells). `draw()` lays the real photo only inside it (`realIn`), so the torn outer cells stay in duotone/page colours and the photo eases into them.
- **Folders (Gj3I0QJ):** phones only (`max-width: 809px`): icon wrapper `.g-fi` children zoom .75, card padding 16/4/12, gap 6. Icon 144 → 108px on iPhone 13.
- **Made in Framer badge:** phone photo hero padding-bottom 20 → 60px so "More about me" clears the free-plan badge. Revert to 20 if the plan is upgraded.
- **"Gift" hover prompt (ThemeToggle):** a pill tag ("Hover me" on desktop, "Tap me" on touch screens) with its pointer built in sits above "Gift" and bobs gently. "Gift" gets a dotted underline and a light teal sweep across the letters every ~4.5s. The tag is appended to `<body>` (`position: fixed`, `placeGiftTag()` on scroll/resize) because the text frames clip anything above "Gift". It hides for good after the first hover or tap (sessionStorage `g-gift-seen`).
- **28 Nov: PUBLISHED (deploy 8303ff657)** with everything above (photo edge, folders, badge clearance, Gift tag).
- **Phone headline:** the live "/" is page `augiA20Il` (not the 76/56/34 instance, which is on a draft page and stays at 34). Live phone instance `a0zL8FVCIxzEJQ1G0t`: width 63% → 100%, fontSize 24 → 32 (about 311px of the 326px column). Set in Framer, NOT yet published.
- **28 Nov (uploaded, NOT published):**
  - Phone headline (`a0zL8FVCIxzEJQ1G0t`) 32 → 34.
  - "Tap me / Hover me" tag now fades in and out on a 3s loop (`g-tag-pulse`) instead of staying on.
  - Phone photo hero: the photo runs edge to edge (`100vw`, `margin-left: calc(50% - 50vw)`), straight under the nav (padding-top 0). Bottom padding is back to 20px, so "More about me" rests on the bottom edge again. The free-plan badge covers it until the Framer plan is upgraded (Gift's choice).
  - Desktop (≥1200): the photo spans the full width and starts at the top of the screen, level with the nav (top −nav height, height hero + nav). Tablet unchanged.
- **28 Nov: PUBLISHED (deploy d22b9eeb8).** Includes the 28 Nov batch above, plus:
  - Desktop photo height now runs from the top of the screen to the status row + 16px (`sizeHeroPhoto()` sets `--g-photo-h`), so only its torn edge reaches the tags. Live: photo 0–602, status row at 586.
  - The Gift tag no longer hides for the whole session. It hides while hovering "Gift" (returns 1.6s after leaving) or for 6s after a tap.
  - Note: the photo's size and position come from site CSS, so the Framer canvas can't edit them.
- **28 Nov (uploaded, NOT published):**
  - The "Tap me / Hover me" tag starts after 6s (was 1.2s), so the headline draws and can be read first. Its loop is 4.5s.
  - NowPlaying (`dwtG0tF`): the labels are now "Vibing to" (live) and "Vibed to" (last played). On phones, the "Creating" pill hides while the track pill is open (`data-g-np-open` on the Status row), and the pill gets the full row width. Before this, the track text got 5px on phones.
- **28 Nov: PUBLISHED (deploy 341e4619d).** The Vibing/Vibed to labels, the full-row track on phones and the 6s Gift tag delay are live and checked on iPhone 13.

## 3 Dec 2026: redesign phase 1 (uploaded, NOT published)
- **Nav:** once scrolled, the nav bar is transparent. The logo (`Nav > :first-child > *`, its wrapper is display:contents) and the actions frame (`Nav > :last-child`) are each a glass pill (same glass values as before). There's a light-theme override too.
- **Project rows (`ROW`):**
  - Layout: `Num` hidden. Title weight 300, `clamp(24px, 2.6vw, 38px)`, -0.012em. Rows are full-bleed (100vw with `calc(50vw - 50%)` padding), 44px vertical padding.
  - Hover: a pixel wash (`.g-row-px` canvas, screen blend) comes in from the top-right corner, and the arrow fades in.
  - Year · industry: a `.g-row-meta` span is injected into the title. Values are in `ROW_META`, keyed by slug: years from Gift, industry from the CMS. Shown on hover, always on touch screens.
  - The cursor preview image is replaced by a rounded "See what we did →" chip (`#g-preview`), which stands in for the cursor (`cursor: none` on rows).
- **Footer:** `#0A0A09` on every page. `pixelEdge()` draws a 112px (64 on phones) strip of cubes above it that dissolves the page into black. Framer's top border (`::after`) is hidden, and Back to top is square.

## 3 Dec 2026: redesign phase 2, studio About (uploaded, NOT published)
- **Copy:** the About is now about the studio, in the "we" voice. The copy is in `STUDIO_COPY` + `STUDIO_CTA` in ThemeToggle. The same text is set on the Framer Statement nodes (`Ub6wB2w5r` and its tablet/phone variants), so search engines and the no-JS page carry it.
- **Rendering (`renderStudio()`):**
  - It builds `.g-studio` inside "04 About": paragraphs alternate left/right, followed by a CTA ("Let's build it together") that scrolls to "05 Contact".
  - It hides the Framer statement wrapper (`data-g-studio`) and renames the label "About" → "The studio".
  - `pixelPanel()` draws the section background `#0C1211` with pixel-torn top and bottom edges.
- **Motion:** `playAboutWords` now reveals the studio words one after another (42ms stagger, blur-up, short pause between paragraphs).
- **Hero while the About is open:** its content softens (blur 3px, opacity .6). The "More about me" button stays sharp, and the Gift tag hides.
- Preview tip: the live script rewrites `#ginci-site-css` when the toggle is clicked, so for previews add a separate style tag at the end of `<body>`.
- **3 Dec: PUBLISHED (deploy c8213e4ee)** phases 1 and 2, checked live on desktop and iPhone 13 with no page errors. After that, `setupRows` ignores `?query`/`#hash` in row links (uploaded, goes out with the next publish).

## 4 Dec 2026: batch A (uploaded, NOT published)
- **Shapes:** sharp edges everywhere (`* { border-radius: 0 !important }`).
- **Margins:** `--g-m` = 120px on desktop. The nav pills sit exactly on the margins (`--g-pill-w = pw - 2m`). Project rows add 40px of inner padding.
- **Project rows:**
  - The arrow is gone. Titles are `clamp(28px, 3.3vw, 50px)`, weight 300.
  - `ROW_META` is now `[year, industry]`, rendered under the title: the year (`<b>`), with the industry wrapping under it.
  - The wash comes in from both top corners across the full width. The title's text box (measured with a Range) stays clear.
- **Cursor chip:** sharp, 14px, with a blinking eye SVG (`.g-lid`, `g-blink`). Its phrase rotates per row: See what we did / Take a closer look / Read the case study / See how we did it.
- **Status tags:** `placeStatus()` pins the Status row next to the logo pill (fixed). Music sits above "Creating", bottom-aligned with the logo. Each tag is 23px (19 on phones). `sizeHeroPhoto` now anchors the photo to the headline.
- **Footer:** the pixel edge is 240px (120 on phones).
- **Home list, 5th project:** the item limit isn't in the API. Set it in Framer: home "Work list" collection → Limit 5.

## 4 Dec 2026: batches B + C, published (aba8d21cd, then fix 7e7096f80)
Batch A went live with this publish too.
- **Headline** (`HandHeadline.tsx`, Framer `sUpXFm8`): Space Grotesk 500 on a canvas. Each phrase forms from square pixels left to right (a mint flash as each lands), resolves to crisp type, holds, breaks back into pixels that drop out, then the next phrase. Same props. The width comes from the phrases, so it works in the fit-content box; each phrase is centred. The font is loaded from Google Fonts, and the component waits for the stylesheet before measuring. The Framer canvas and reduced motion show plain text.
- **Cube band** (`#g-band`): placed after `#g-grid` in the page frame. It covers the top 24% of the first screen and scrolls away. Light and dark cubes blend over the shader in overlay mode. Cubes pop in on load and on page switches, and about 9% twinkle while the band is on screen (~30fps).
- **Page switch** (`#g-boot`): clicking a link to another page covers the screen in dark cubes. Once the DOM has been quiet for 150ms (1.8s at most), the cubes break up top-down. Framer's router changes the URL before our click listener runs, so the path is read at pointer-down.
- **Feed-off** (`canvas.g-feed`): sits in the footer, 64px on desktop and 40px on phones. Light cubes thicken toward the bottom and flicker at ~12fps while visible.
- **Grid rails** snap to the cube size (24px, or 16px on phones), so the lines run along cube seams.
- **Interlude** (`.g-inter`): inserted by JS before "03 Shelf", one screen tall. Its `pixelPanel` edges are 20% of the height each, with a dark middle. The middle runs two marquee rows of the 5 project covers, with the "Case study coming soon" placeholder left out.
  - Desktop hover: a cube wash from both sides and the "View shots" chip (`.g-chip`). The link goes to /work#shots.
- **Folders** (`Folders.tsx`):
  - 4 per row whenever each card gets 180px or more, whatever the instance's "Max per row" says.
  - Sharp bordered cards with the icon and text on the left and a ↗ in the top-right corner.
  - Hover: a 12px-cell cube wash from all four edges, with the icon and text kept clear. The cursor becomes a chip: "Open X", or "X: coming soon" while Coming soon is on.
  - The breakdown shows on hover (always on touch). It comes from the new "Inside" prop, or by title from the example counts (Resources: Kits 12 · Templates 2 · Freebies 5 and so on). Swap in the real counts when Gift sends them.
- `upload.mjs` now also uploads HandHeadline.tsx (found by name).
- Still on Gift: set the home Work list Limit to 5 in Framer. Open question: should "More about me" become "About the studio"?

- 4 Dec (later): the About button text "More about me" now reads "The studio". Changed in the Framer project (text layer DTigWzyFK, inside the button component), not published yet. Layer names are unchanged, so the CSS still applies.

## 5 Dec 2026: hover-style cubes everywhere (uploaded, not published)
- Status tags now sit on one line next to the logo: "Creating", then the music tag.
- The studio panel (opened from the About button) has less padding: 64px (40px on phones). Its dark pixel block is replaced by the shared hover wash: light cubes in from the edges, with the text kept clear. It fades in on open and out on close (`sec.__gWash`, depth 0.45).
- Top band: light cubes only, at low contrast (screen blend), with a few mint glints.
- `cubeWash(host, cell, clear, depth)` is now the folder hover style: all four edges, square cells, lighter (alpha .05–.18). The interlude hover uses it with 12px cells. The folders' own wash is lighter to match.
- Folders: the breakdown sits at the top-left of the card, beside the ↗. The card top padding is 88px (70px compact), so the fanned-out cards clear it.

## 5 Dec 2026 (later): shorter nav travel, softer cubes, new folder card (uploaded, not published)
- Nav on scroll: `--g-pill-w` = parent width − 2 × (unscrolled nav padding − 10). The logo and action pills only move ~10px sideways (plus the 22px lift) instead of ~80px. Tablet and phone use the same variable.
- Studio panel: padding is now 144px top and bottom (88px on phones), and the text block has 40px side padding, so the first line and the closing line sit clear of the cubes.
- Cube washes (`cubeWash`: studio panel and interlude; the folders' `useWash`) use the project-row alpha: .02 + keep × .05, with mint glints at .1.
- Folder card: the title (20px) and a plain-words line sit at the top, level with the ↗. The text comes from the new "About" prop, or by title from `DESC`. The folder sits centred and up to 1.3× bigger. "What's inside" shows at the bottom on hover. The phone .75 zoom is gone, because the scale handles it.

## 5 Dec 2026 (3): status stack as tall as the logo, studio opens like the interlude, simpler folders (uploaded, not published)
- Status tags are stacked again (music on top of "Creating"). The stack's height is the logo artwork's height (`--g-st-h`, set by placeStatus) and it shares the logo's bottom edge. Tag text is 9px.
- Music hover fix: the nav's full-width box was catching the pointer. The nav is now `pointer-events: none`, and only the logo and action pills take it.
- Studio panel: `pixelPanel(sec, [10,10,9], 168/96, 24/16)`, full-bleed (100vw canvas). It fades in when opened, matching the interlude: page, cubes, dark space, cubes, page. Padding is 224px (136px on phones). `pixelPanel` now measures its own canvas width.
- Folders:
  - The breakdown is removed (the prop and the data).
  - Title and copy sit at the top. The folder sits at the bottom, with the same 22px padding all round (14px compact) and 72px of free space above it for the fan-out.
  - Key tags are smaller (8.5px).
  - The hover cubes keep an even ring of E px (10, or 6 compact) around the text block and the folder.

## 5 Dec 2026 (4): grid, status, panels, rows, footer, page switch (uploaded, not published)
- Grid rails: one maze step is two cubes (48px desktop, 32px phone), and vertical runs are 1–3 steps. Shorter runs and more turns, still on the cube seams.
- Status tags: side by side at rest, 23px, on the logo's baseline. Once the nav floats they stack (music on top), as tall as the logo pill, on glass chips. `#g-topblur` now has a mask hole where the tags sit (`--g-hole-*` from placeStatus), so the blur band no longer blurs them.
- Theme toggle buttons are 34px, so the toggle is 40px, the same as "Get in touch".
- `pixelPanel` fixes:
  - The top edge was flipped (densest at the very top), which caused the hard line where the studio panel and the interlude began. Fixed.
  - Both ends now have a soft gradient under the cubes, and the cubes fade with depth.
  - It measures its canvas, not the host.
- Studio panel: drawn in the page colour (from the page frame, rgb 18,18,17), not #0A0A09. The canvas starts 40px above the section.
- Interlude: no cube wash on hover (the chip stays).
- Rows:
  - Year and industry sit above the title, on one line.
  - The cubes run behind the title, slightly thinner there (keep −0.2).
  - The Arrow layer is back, shown on hover (always on touch).
- Footer edge under the socials (`pixelEdge`): a live ~12fps flicker like the feed-off, with a soft gradient underneath. The page now flows into and out of the dark footer the same way.
- Folders: bottom padding is the side padding + 10px.
- Page switch: the cover fades in over .18s in the page colour. Each cube fades out with a smoothstep over .42s, with no teal flash.

## 5 Dec 2026: published d7dc4bd45 (everything up to batch 4, plus hero option 3)
- Hero hierarchy (option 3): HandHeadline fontSize is 72 desktop, 56 tablet and 40 phone (instance controls). The lede in 01 Hero is 17px (14.5px phone), #8E8D87, line-height 1.65.
- Live check: no page errors. Footer edge flickers. Toggle is 40px. The button reads "The studio". Arrow shows on row hover. Status: row at rest, column-reverse when scrolled.
- Home still shows 4 projects, so the Work list Limit is still 4 in Framer.
- After the publish: 20px between the headline and the lede (10px phone). Uploaded, not published; the second publish needs Gift's go-ahead.

- 5 Dec: published 13729962c (headline/lede spacing: Lede margin-top 20px desktop, 10px phone). Verified live, no errors. Screenshot 33-live-hero-spacing.png.

## 6 Dec 2026: Gift's long round (published 987a414f5, one fix uploaded after)
- Hero headline back to the hand-written HandHeadline (from 5b07123), centred (svg margin auto). Sizes 48 / 40 / 32.
- Top band: same flicker as the footer feed-off (shared `flickerCubes`), light cubes, first child of the page frame (under the shader layers, scrolls with the page), no blend mode.
- Footer edge: light flickering cubes over the gradient into the footer (no dark cubes).
- Grid maze: sideways steps limited to 1–2 cells, shortest first.
- Status: `01 Hero` z-index 5 while status is placed, so the fixed tags stay visible/hoverable after scrolling. Now playing chip is light (#F4F3EE, dark text) when hovered/open.
- Theme toggle: light pill (#F4F3EE) with dark active button in dark theme; inverts with the page in light theme.
- Interlude: intro block before it ("Shots", line, "View all shots →"), lighter base [30,30,28], rows 20vh with 56px gap, shots at .6 opacity; bottom caption removed.
- Section titles ("Featured work", "More from me", "Shots") 32px Outfit (24 phone). 03 Shelf padding-top 120px.
- Folder cards: frosted glass (rgba(30,30,28,.38) + blur(10px) saturate(1.3)).
- Studio panel navy [17,24,42]. Open studio closes once more than half has scrolled past the top; scroll follows so Featured work stays put.
- Boot: on landing on / and on navigating to /, the logo (from the Logo art image) builds from cubes in the middle, "ginci" then "designs", then breaks up with the cover. Head CSS covers the home page until the script takes over (3s safety).
- Case study images: the 8 green-backdrop images re-staged on neutral graphite by `mockups/neutral.cjs` (windows lifted from the published images; section windows scaled to sit fully inside the frame). Uploaded with `tools/kit/neutralup.mjs`; old URLs in `drafts/cms-images-before-2026-12-06.json`. Interlude SHOTS updated to the new covers.
- **Uploaded, not published:** Next project block z-index 2 (the footer is z 1 and came later, so its cube edge covered "Next project" on case studies).
- Not done, needs Gift: footer CTA "increase" (the email is already 128px; size, brightness or spacing?).

## 7 Dec 2026: Gift's follow-up round (uploaded, NOT published)
- Case study images: the 8 neutral re-stagings reverted to the original green ones (CMS fields restored from `drafts/cms-images-before-2026-12-06.json`; interlude SHOTS back to the original covers). `mockups/neutral.cjs` kept in case.
- Interlude: back to the original row sizes (23vh rows, 16px gap), shots at full strength under a dim veil; on hover a soft light follows the pointer (CSS mask + `@property --g-r`). No blend modes anywhere (`.g-inter-px` no longer screen-blends; the hover filter rule that flipped images in light mode is overridden). Panel is blue [20,29,54] at 90% opacity so the shader drifts through.
- Top band: footer-sized cubes (12 / 8px), falls into place once and holds still; replays on page switches and after "Back to top". Full width on every page (JS sets its width, CSS centres it). `#g-topblur` (6px) shows at all times behind the nav.
- Footer: the cube edge above the footer is gone; the feed-off at the very bottom is the only footer effect.
- Every page without a "05 Contact" gets the same contact block (`setupContact`: label, line, big email, socials) above the footer. Cross-page layer copies through the API don't work (setParent across pages is a silent no-op); a stray clone on the home page was removed.
- Next project block: soft cube hover only (`setupNextWash`, cubeWash).
- Case studies: grid lines blurred (2px) and at 40%.
- Theme toggle: filled sun, inactive icon #3A3A37.
- Project rows: arrow in a 56px square (40 phone), like the next-project arrow.
- Status tags: 20px (17 phone), weight 600; stacked, each (logo height − 12)/2, centred on the logo.
- Studio: text weight 400; panel no longer clipped at the page margins (overflow visible + clip-path inset(-40px -100vw 0)); auto-close past halfway snaps shut and scrolls Featured work to the top of the screen.
- Contact email: clamp(40px, 10.2vw, 160px) (about 147px at 1440).
- More from me cards: blur 4px; hover lifts the card 4px with a drop shadow, brighter outline and bolder title; arrow smaller (19 / 15px), bolder on hover.
- Hero options: `mockups/hero-options/hero-A/B/C.png` (wire.html).

## 8 Dec 2026: published 64806a5fd, then d42f486f8
- Everything from 7 Dec published, plus:
- Footer join: the `06 Footer` #0A0A09 override removed, so the footer keeps the contact section's #14201F; `.g-contact` (case studies) has the same fade.
- The real cause of the "cut off" line: the Background shader layers were a fixed 3400px tall and ended above the footer on the longer page. Now `position: fixed; height: 100vh`, behind every section.
- Interlude: dark see-through panel [9,10,12] at 62% over its own drifting shader (`.g-inter-sh`: teal / navy / violet radial gradients, blurred, 38s drift, faded at the top and bottom); veil rgba(8,9,12,.5).
- Hero: Gift will design it; the three options are not being pursued.
- Verified live: no errors, footer is one colour, edge canvas gone, contact block on case studies, band full width, status 20px, studio auto-close puts Featured work at the top (0px).

## 9 Dec 2026: published 15aabc2c7 (scroll-stepped cube edges, after Gift's reference video)
- Reference: a section edge breaking into big square blocks that switch on or off one at a time as you scroll (no fades), with a few stragglers left behind. It's paced by scroll, not by time.
- One gate for every edge (`gateOn` / `gateTh` in ThemeToggle): each cube has its own threshold (row plus hash, a few stragglers). `out` means the edge breaks up as it rises; `in` means it builds from the dense side. A single rAF-throttled scroll driver (`onScrollFrame`) redraws a canvas only when its step changes.
- Top band: still falls into place on load and page switches, then breaks up block by block over the first 60% of a screen of scrolling. It comes back on the way up.
- Footer feed (84px desktop / 48px phone, cubes 12/8): builds up from the bottom edge over the last half-screen and is complete at the very bottom. It keeps its slow twinkle.
- Interlude:
  - It's on the page background now (own shader `.g-inter-sh` and the dark `pixelPanel` removed).
  - The start and end are `canvas.g-iedge` bands, 6×24px cubes on desktop and 5×16px on phone. The colours are solid page tones (near black, deep teal, navy, dark green) with a few light and mint cubes.
  - The start breaks up as it rises through the screen; the end builds up as you reach it.
  - The "Shots" heading, line and "View all shots" link moved inside the section, right above the rows.
  - The height follows the content (padding 168px desktop / 96px phone), so there's no empty screen on phones (604px instead of 92vh).
- Hover chips (project "See what we did", "View shots", folders): smaller. Padding 8/12/8/10, 12.5px text, 14px icon.
- Socials to copyright: 48px less on desktop (`05 Contact` padding-bottom 240 → 192; `.g-contact` 200 → 152) and 32px less on phones (72 → 40).
- Phones:
  - Project rows line up with the section edge (the 40px indent is gone), so the titles stay on one line, with the year/industry above and the arrow box at the right.
  - The hero lede sits 24px lower, so the "Tap me" tag no longer covers the headline.
- Verified live, desktop and phone: no errors, the interlude children are [edges, intro, rows], the band and feed are present, contact padding is 192/40 and the chip padding is 8/12/8/10. Screenshots: `mockups/27nov/40-interlude-edge-live.png`, `41-phone-interlude-live.png`.

## 10 Dec 2026: Gift's final-changes round (published a1ef61ea2, then d44447a2a)
- **Top blur:** a 56px drip (48px on phones) that fades out, with no hard edge.
- **Bottom cubes:** the footer cubes are as tall as the top band (24% of the screen) with the same look, so the page ends the way it starts.
- **Studio:**
  - Paragraph weight is 300.
  - Padding is 288px (168px on phones).
  - The CTA is reworked: the question "Have a product that deserves this kind of care?", one line of copy, and a "Start a project →" button.
  - The navy fill is replaced by the page shader through a depth layer (`.g-depth`: soft teal centre, dark vignette), with scroll-stepped cube edges.
  - Grid lines fade (`data-g-deep`) while you're inside the studio or the interlude.
- **Studio auto-close:**
  - The content fades out (`data-g-closing`, 380ms).
  - The section then folds away while what's on screen holds still (scroll compensation).
  - The page then glides Featured work to the top.
- **Work list:**
  - Titles and year/industry are centred. The Name box gets 72px of left padding to balance the arrow box.
  - Rows are taller (72px padding; 34px on phones).
  - On hover, two small shots (168px, cover plus one case screen, `ROW_POPS`) pop out beside the title.
  - The cursor chip is just the eye, in a 40px circle.
- **Interlude:**
  - It gets the same depth layer.
  - The heading lines up with "Featured work".
  - Rows run edge to edge: a page-wide 120px side padding was narrowing them.
  - Gaps are 40px between rows and 32px between shots.
- "More from me" padding-top is 200px (112px on phones).
- **Folders:**
  - At rest, the cards take turns peeking out, one folder at a time (1.3s on, 1.5s pause).
  - On phones the folders stack one per row, with the folder beside the text.
- **Contact:** the line above the email is bigger (22–34px), with more room under it.
- **Now playing on phones:** it unfolds on tap again. The width used to be measured from the row after the other tags hid, which gave 28px.
- **Parked:** a more geometric "G" in the logo, to be done last.
- **Follow-up fix (d44447a2a):**
  - The eye chip's radius needed `!important`, because a global `* { border-radius: 0 !important }` was winning.
  - A page-wide rule pads every section 120px, so the interlude now sets inline `padding-left/right: 0 !important`. Its rows run 0–1440.
- **Verified live:**
  - No errors.
  - The eye chip is 40×40 and round.
  - The studio close holds the screen still, then glides Featured work to 0.
  - Phone now-playing opens on tap (28px to 169px).
  - Phone folders are 350px wide, one per row.

## 11 Dec 2026: published 6c31b71de
- Work list: arrows removed (`Arrow` display none) and with them the 72px/52px left padding that balanced them; titles at weight 200.
- Verified live, desktop and phone: no arrows, weight 200, no errors.

## 12 Dec 2026: the page breaks into a fill (published c1ddbebd5)
- **`breakPanel`:** a dark green fill, rgb(17,33,29), with a faint cube texture.
  - The start grows up into the page block by block as you scroll in (12 rows of 24px on desktop, 8 of 16px on phones).
  - The end drops away so the page builds back.
  - It's full width, and the light theme inverts it.
  - Used by the studio (replacing the 10 Dec depth layer and edges; the text, CTA and close changes are kept) and by the interlude (padding 320/168).
- **Hero top band:** the same dark green cubes, broken at the top and building back as you scroll. It still lands once on load.
- **Shader:** now scrolls with the page (`position: absolute; height: 100%`). It's no longer fixed at 100vh.
- **Grid (`#g-grid`):** now absolute and as tall as the page. The routes span the page and redraw when its height changes by more than 300px. The clip under the nav is measured at the top.
- **Shots tab on /work:** `Shots.tsx` shows the home page's five shots (no device frame) when no shots are set in Framer.
- Verified live:
  - No errors.
  - The shader is absolute and page-tall (desktop; phones hide it by design).
  - The grid is absolute and page-tall (viewBox 1440x5190).
  - There are two break panels (studio, interlude).
  - The /work Shots tab shows 5 shots.

## 13 Dec — breathing room, broken-page interlude, menu, filled tags (published 441358be8 … 645eb44cc)
- Interlude padding 416px (phone 224); studio drop-down 392/360 (phone 216/200); more space under the pixel edge before the first paragraph.
- Studio fill softened (SOFT palette, close to the page bg); interlude uses DEEP palette so it reads as the page breaking into a separate dark section, cubes rebuild at the end.
- Shots tab: real device shots (Dado, Tranzakt, 9mobile, Contentscribe) linking to their case studies.
- Menu on the logo ("+" mark): Work W, Shots S, Studio A, Contact C, All projects P; Esc / outside click closes.
- Status tags (Creating, music) filled: light on dark, dark on light via the theme inversion; no glass blur.
- Top blur strip now starts right of the logo + tags (`left: var(--g-hole-w)`): Chromium ignored the cut-out mask under backdrop-filter, which blurred the tags when scrolled.

## 14 Dec — menu button, green interlude, real shots, case studies end at Next project (published a9b436602)
- Menu: the "+" on the logo is gone. Once the page scrolls, the status tags give way to a filled menu button (`#g-fab`) beside the logo showing the current page (pixel icon + name). Hover (mouse) or click opens `#g-fmenu`: Home, Work, Shots, Studio, Contact, All projects, with 0.3 divider lines; keys H W S A C P; Esc / outside click closes. It follows the logo on a 120ms interval because the nav slides on its own timing.
- Interlude: deep green palette (DEEP); break cubes in the studio and interlude now match the top band (12px, 8px phone). Studio fill thinner (alpha .6) so the shader mixes through.
- Section titles 24px (phone 20). Shelf: 24px top padding, 72px between "More from me" and the folders.
- "All projects" moved from the list header to a filled button after the last project (`.g-all-cta`).
- Back to top filled light. Landing logo: scroll locked (`data-g-lock`, 6s failsafe).
- Case studies: band under the shader as on home; "← Work" / "Visit live site" are 14px bordered buttons; contact block and footer hidden, the page ends at Next project.
- Shots tab: 24 real screens from the Projects/Playground CMS, shown whole (no device frame or crop) with captions, linking to their studies.

## 15 Dec — neutral break panels, logo mark, tile menu, shot previews (published b40772cd1)
- Break panels (studio, interlude) and the top band: neutral page colour, see-through (alpha ~.5–.6) so the shader sets the colour; cubes only in a 14-row (10 on phones) zone at each end, no texture in the middle.
- Status tags back above the hand-written headline (`data-g-tags` keeps their fill; `data-g-status` no longer set).
- Menu: glass button (icon, page name, 8-pixel scroll progress, 3x3 pixel glyph that folds to an x) opening a 3x2 grid of glass tiles that build in with stepped clip-path; current page is the filled tile; full width on phones.
- Nav logo: the "gi" mark (Logo mark asset I88AT8eURjYMFIBofIok9X11a8s.png, cropped by background-position), 48px tall at rest, 36px floating.
- Page side margin --g-m 120 → 40px (desktop). Row pop-ups 168 → 232px.
- Contact email letter-lighting runs on every visible copy, and on the injected contact block.
- Case studies: plain larger back / live-site labels; next-project cube hover spans the whole block.
- /work: "View shots" after the list (home keeps "All projects").
- Shots: 31 shots (24 whole screens + 7 zoomed details); tall images framed 4:3; light-theme card fill; click opens a preview modal (arrows, Esc, "View case study").
- Hero concept (not built): framer/concepts/hero-concept.html, hero-desktop.png, hero-phone.png.

## 16 Dec — tags back in the nav, menu becomes a bottom button (published f96293eff)
- Creating / music tags sit beside the logo again (placeStatus sets both data-g-status and data-g-tags).
- Menu button `#g-fab` is fixed at the bottom centre (bottom-left on phones, clear of the Framer badge). `data-g-fab` shows it when you scroll back up, hides it while you scroll down and within 120px of the top. The tile panel opens upwards above it.

## 17 Dec — phone fixes (uploaded, not yet published)
- Phone menu button centred at the bottom, 68px up so it clears the "Made in Framer" badge; hide-on-down / show-on-up unchanged.
- Phone floating nav: the top blur strip goes full width at z-index 4 (below the hero layer, z 5, that holds the tags) with a light tint, 14px blur and a mask that stays solid to 72%, so content no longer reads through behind the logo.
- Email: the displayed address now matches the link, ginciDesign@outlook.com (hi@ginciDesign.com is not live). Text nodes are swapped before the letter-lighting splits them; the injected contact block uses it too.
- Shots: "Contentscribe" labels renamed "CreatorScribe" to match the case study's own title.

## 18 Dec — more phone changes (uploaded, not yet published; same batch as 17 Dec)
- Phones (≤809px): the nav shows the wordmark again (64×32 at rest, 56×28 floating); the mark stays on desktop.
- Phones: pixel icons (12×12 grid, like the menu) replace the line sun/moon in the theme toggle and the call/calendar icons on the CTA (`.g-pxi`, `setupPhone`).
- Touch screens (hover: none): folder cards rise and settle into place as they scroll in; cards, rows, the CTA and menu tiles press in on tap; the project row crossing a thin band above the middle of the screen lights up and opens to show its cover under the title while the others dim (`data-g-rowfocus`, `.g-focus`, `.g-pm`).

## 19 Dec — nav and pixel tweaks (uploaded, not yet published; same batch as 17–18 Dec)
- Menu button: stays on screen once you're past the top (no hide on scroll down); solid like the nav CTAs (#F4F3EE, dark text, green progress dots), so the light theme shows it dark.
- Logo: sits on a light box like the CTA buttons (#F4F3EE, square, CTA height); desktop mark drawn with a CSS mask in #121211, phone wordmark inverted. The light theme's page inversion flips it to a dark box with a light mark, like the CTAs.
- Creating/music tags: stacked at rest too (placeStatus always uses the stacked position).
- Studio + interlude pixels: edge cubes use EDGE_D (lighter greys, dark theme) / EDGE_L (drawn dark, shows light in the light theme); middle fills unchanged. Panels redraw on a theme switch.
- Checked at 390px in both themes, plus a desktop glance.

## 19 Dec (2) — colourways, case studies, shots (uploaded, not yet published; same batch)
- Background: four colourways (teal/navy, violet, emerald, ember), one picked per page load (`html[data-g-pal]`, set in setupFX). Each overrides the CSS glow colours and hue-rotates both WebGL shaders.
- Case studies: the cover mockup is rounded (16px desktop, 10px phones) and capped to fit one screen under the nav (width min(100%, (100svh − 180px) × 1120/760)).
- Top band (every page): light cubes (EDGE_D); the light theme's inversion shows them as grey cubes. The phone nav blur now also applies on case studies (the rule no longer needs data-g-status).
- Shots: the preview is portalled to the body (the Shots list's tab animation left a transform that trapped the fixed modal, so a tap seemed to do nothing). Close at the top right, previous/next at the bottom centre. Phones: whole images in 4:3 cards, close-up crops hidden. 7 more shots (Dado cart, NSIA flows + 5 close-ups).
- "View shots" is hidden on the Shots tab (`html[data-g-tab] .g-all-cta`).
- Preview note: inject the CSS under a new style id (the live script rewrites #ginci-site-css).

## 19 Dec (3) — page top, loader, Shots section (uploaded, not yet published; same batch)
- Top band on every page now draws the footer's cubes (flickerCubes, dense at the top, ~12fps flicker with mint glints), landing row by row and breaking up on scroll. The light theme shows them as grey cubes, as at the footer.
- Loader: bootCells builds the "gi" mark (from the mark PNG) first, then the wordmark slides in from the left beside it (~1.7s); falls back to the old cube logo. scrollLock now also blocks wheel/touch/keys, and page switches lock scrolling until the cover breaks up.
- Shots section: the veil is re-inverted in the light theme so it stays dark (was a white wash); the hover light is wider (--g-r 820px, clear core 38%).
- 19 Dec (4): light theme top cubes are light (white, mint glints) like the studio/Shots edges: flickerCubes takes an `inv` flag and draws dark cubes that the page inversion turns light.
- 19 Dec (5): published c6713af7c (whole batch), republished as f2dad4c2e without the fix by mistake. Follow-up fix uploaded, NOT yet published: the page-switch cover (setupBoot click handler) skips `.g-shot` links, which open the preview instead (live, a shot tap ran the pixel cover over the preview).

## 20 Dec — Shots canvas, email text, mark on phones (uploaded, not yet published; also holds the 19 Dec shot-tap fix)
- Shots tab (Shots.tsx): a canvas of uniform 4:5 cards (232px desktop, 208 tablet, 148 phone), endless left/right and down, hard top edge. Drag (with momentum), wheel/trackpad (shift+wheel = sideways), arrow keys. Scrolling down over it first scrolls the page until the tabs stick, then pans; panning up past the top hands back to the page. Cards: hover lift + zoom + caption (phones: caption always on), press scale, staggered entrance, "Drag to explore" hint until the first move. Tap → preview grows out of the card (WAAPI), prev/next in a bottom bar with a counter, swipe, arrow keys, Esc/close fades out. navigator.vibrate ticks on open/next/close and tab switch.
- WorkTabs.tsx (now in upload.mjs): on the Shots tab the tab row is sticky (top 72px, 64px phones) with a glass band once stuck (`html[data-g-barstuck]`, set by Shots). The tab-in animation no longer leaves a transform behind.
- Email: shows hi@ginciDesign.com everywhere (emailFill swaps any outlook text back); every link still opens ginciDesign@outlook.com.
- Logo: the mark on phones too (20px tall, 18px scrolled), on the light box; the wordmark rules are gone.
- Harness for the canvas: scratchpad h/main3.jsx + t3.cjs (stand-in tabs bar; the sticky top must match the phone/desktop value).

## 21 Dec — accent pixels per colourway, wider mark, music beside logo, quieter theme switch (uploaded, not yet published)
- Accent pixels (band, footer, loader, edges, inter cubes, name shimmer) now take the current colourway (`gAcc()` / `GPAL*` by `data-g-pal`).
- Mark stretched x1.35 across (desktop, scrolled, phone); logo box padding trimmed.
- "Creating" tag hidden; the music tag sits beside the logo box at exactly its height (top/bottom aligned), faded glass at rest, fills light and opens on hover/tap; row drops to 0.75 opacity once scrolled.
- Theme switch (`.g-pill`): faded glass at rest, active option on light, inactive icon light; hover fills outline + background.

## 21 Dec (b) — Studio opens as the page breaking into space (uploaded, not yet published)
- `spacePanel()` replaces `breakPanel` for "04 About": darker fill (SPACE_FILL) with faint twinkling stars; both ends get the top band's flickering cubes plus ragged fill cubes. `sec.__gSpace(open)` animates them in (1.3s, fill side first) and out in reverse (0.75s).
- Closing (button or the auto-close on scroll) now runs the reverse first, then folds the section.
- 120px (phone 72px) gap above the section when open; `.g-studio` side padding 80px (phone 28px).
- Hero blur no longer sits on the music tag's ancestors (a filter made the fixed tag move); the FAB drops to 0.28 opacity while the studio is open.

## 21 Dec (c) — Home Shots stage, band-identical pixel breaks, project-coloured next hover (uploaded, not yet published)
- Home: the CTA after the 4 projects reads "View more" (120px / 80px above it).
- The interlude ("Shots") is rebuilt: `spacePanel(sec, true)` opener/closer play as each end scrolls into view; centred heading + sub, no "View all shots" label;
  `shotStage()` replaces the marquee rows: staggered columns repeating sideways, 6 rows (8 on phones), pan by drag/wheel/keys; the page docks the stage
  mid-screen, pans, then hands back at either end. Blur at the stage's top (and a lighter one at the bottom). Tap opens `shotModal()` (prev/next/close, swipe, Esc).
  `SV_LIST` is a copy of Shots.tsx `REAL` — keep the two in step.
- `spacePanel` now matches the top band exactly: cube size 12/8, depth 24% of the screen, same landing timing (1.35s) and flicker gain. Studio uses it too.
- Case studies: the next-project hover cubes use shades of the block's "Next accent swatch" colour.
- Case-study top band: could not reproduce a cut-off at 390/1024/1440/1920 (it spans the viewport); waiting on a screenshot.
- 21 Dec (d): last fixed teal tones in the pixel palettes (interlude edge cubes, panel glints) now follow the colourway too.

## 21 Dec (e) — published 1d9941257 (everything up to 3bf4086). Then: project-row emphasis (uploaded, not yet published)
- Phones: titles 24px / weight 400; the row in focus shows two shots (one each side, tilted) and its title scales to 0.9, back to 1 as the next row takes over.
- Desktop: hovering a row scales its title to 0.93 while its two shots pop out; the other rows fade to 0.4.

## 22 Dec — section breaks are the page itself breaking up; Shots view pins (uploaded, not yet published)
- `breakCubes()` is the one pixel edge: the top band's light cubes (colourway glints), densest on the page side, landing top-to-bottom. No dark cubes anywhere.
- Studio `spacePanel()`: dark fill fades in across each edge (no hard line) under `breakCubes` at both ends; open 1.35s, close reverses 0.75s.
- Home Shots (`shotStage(sec)`): `.g-inter.g-sx` is 250vh with a sticky 100vh `.g-sx-pin`. Page scroll moves the shots up while pinned; drag / sideways scroll pan any way;
  rows repeat forever both ways (7 row variants), odd/even rows drift opposite ways when idle. Cards (padded, rounded) sized from each image's shape (`SV_AR`), 1024px images on desktop.
  Top/bottom covers: page-tinted blur + `edgeBand()` cubes; heading sits in the top cover. Hover veil with the pointer light is back.
- More from me: 144px (96px phones) above it.
- 22 Dec (b): published. Fix: a page-wide 40px side padding reached #g-band on case studies after navigating from Home, squeezing the cubes in from the edges; canvases now forced to padding 0.

## 22 Dec (c): nav and menu tidy (published 0f8f836fc)
- Theme toggle is one button: it shows the current theme's icon and a click switches theme (36px desktop, 32px phone).
- Phones use the web icons. The logo is mark-only with a bolder outline on every page; the wordmark is used only on the loading screen.
- Nav CTA is 36px on desktop and 32px on phone.
- Music tag: placeSolo() adds `#g-np-solo` right of the logo on pages without the home Status row.
- Menu button: the 3×3 grid leads and acts as the scroll tracker (dots fill green as you read), then the section label. No icon, no divider. 40px desktop, 36px phone. "All projects" is now "Projects".
- Work page Shots canvas fades at all edges (mask) instead of a hard cut.

## 23 Dec: theme chip + music bars (uploaded, not published)
- Theme button is a solid chip like the other nav buttons; a tap presses it and a ring pulses out.
- Music tag bars are white at rest (see-through tag) and turn green when opened or hovered.

## 23 Dec (b): menu chip, Work header, Shots canvas (uploaded, not published)
- Menu: progress grid sits on a dark chip (grey dots, green as you read).
- Work header: title 48/28px, intro 16/14px in muted grey.
- Work Shots: cards keep each shot's shape (rows like home), 20/32px gaps, infinite in every direction once docked under the tabs; no edge fades.
- Home Shots: same 20/32px gaps; on phones no blur over the shots, shallower edges.

## 24 Dec: Shots vignette off (uploaded, not published)
- Home Shots: pointer veil and dark edge depth hidden.

## 24 Dec (b): studio edges, Shots drift, logo, music hover (uploaded, not published)
- Studio: no twinkling middle pixels; edge cubes light (grey to white, gain 3.6, alpha capped).
- Work Shots: idle drift, odd/even rows slide opposite ways; pauses 1.5s after a drag.
- Nav logo is the ginci designs wordmark again (masks off, img darkened on the light box).
- Music tag hovered/open: glass background, white bars.

## 24 Dec (c): published 65b679cc8
- Live checks: wordmark logo, solid theme chip, dark tracker chip on the menu, Shots drift and shaped cards. No page errors.
- Fix uploaded (not published): Work Shots canvas forced to 100vw (it was cut ~40px short on the right on phones).

## 25 Dec: phone Shots reworked (uploaded, not published)
- Home (phones): shotRails() replaces the pinned stage: heading, two native swipe rails (snap, real-shape cards 196/150px tall), "Swipe the rows" + "View all shots" footer; tap opens shotModal. No pinning, no covers.
- Work Shots tab (phones): two-column grid (second column offset 36px), cards keep shape (landscape capped 1.3), scrolls with the page, tap opens the preview. Desktop keeps the drag canvas.

## 25 Dec (b): published 7f559b170
- Live at 390px: Home swipe rails (38 cards, no pinned stage) and Work two-column grid (38 cards, canvas hidden); tap opens the preview on both; no page errors.

## 26 Dec: Work Shots grid full width on phones (uploaded, not published)
- .g-sgrid is 100vw, 8px gutters; desktop canvas was already edge to edge.

## 26 Dec (b): project rows pop one mockup, alternating sides (uploaded, not published)
- Rows get .g-pm-alt on every second visible row; odd rows show the left pop, even rows the right. Phones: 100px pop, vertically centred, nudged outward.

## 20 Dec: published 6870bb8bf
- Live at 390px: project rows pop one mockup, sides alternate (L R L R); Work Shots grid full width (x0, 390px, 38 cards, no sideways scroll); no page errors.

## 20 Dec (b): studio "How we work", wordmark loader, logo morph (uploaded, not published)
- Studio: spacePanel removed (no break cubes, no dark fill). Centred: heading, a 28-cube line that fills green, four steps (STUDIO_STEPS: title, line, 5x5 glyph; "*" = colourway glint) that build cube by cube on open, then the CTA. Fits one screen at 1440x900, 1280x720, 390x844, 375x667 (short phones hide the CTA sub line). Opening scrolls the section top to the screen top after it expands.
- Loader: bootCells samples only the wordmark (300/200px wide), built left to right.
- Logo: setupLogoMorph. Wordmark -> symbol on every load (after the loader on home), ~1.1s cell morph, then the exact MARK_PNG crop (423x595, no stretch) at the wordmark height (26/22, phones 22/20). Reduced motion: symbol at once. html[data-g-logo] = morph | mark.

## 20 Dec (c): published 599d2e04d
- Live: logo morph runs (morph > mark, symbol 18.5x26 desktop, 15.6x22 phone); studio is How we work, no space canvas, 38 glyph cubes lit; no page errors.
- Found live: on desktop the open-scroll used the first 04 About in the page (a hidden breakpoint copy) and stopped 110px short. Fixed to use the visible copy; uploaded, not yet published.

## 20 Dec (d): published 02a3214ce
- Studio open-scroll: the section stays 0 tall for ~1s after opening, then gains a 120px top margin. The scroll now waits until its height and top hold still. Live: section top at 5/0/0px at 1440x900, 1280x720, 390x844; button ends at 615/600/612; no errors. (57af53122 had the visible-copy fix only.)

## 20 Dec (e): heavier nav symbol (uploaded, not published)
- The nav symbol is now `MARK_BOLD`, a 111×156 data-URI PNG (top of ThemeToggle.tsx). It is the MARK_PNG crop with a round dilation of 16 source px, so strokes are about 1px heavier: +1.06px at 26px, +0.89px at 22px, +0.81px at 20px. The dot moves up 32 source px so its gap to the stem stays the original 25. The aspect is padded to 423:595, so it fills the same logo boxes (18.48/15.64/14.22 wide); no layout change.
- The mark CSS (desktop 26/22, phone 22/20) now uses `url(MARK_BOLD) center / 100% 100%`. The wordmark-to-symbol morph is unchanged, except that its target cells are sampled from MARK_BOLD so they land on the heavier symbol.
- Checked with an injected build at 1440 and 390 in dark and light: the morph frames and the final symbol look right (art 18.5x26 / 15.6x22, 0 errors).

## 20 Dec (f): published 6573cf73e
- Live: the logo ends on the heavier symbol (MARK_BOLD mask) at 18.5x26 on desktop and 15.6x22 on phone; no page errors.

## 20 Dec (g): logo morph on scroll, published ab9bb3cdb
- The nav logo is the wordmark at the top of every page. It morphs into the symbol when the nav turns into its scrolled pill (`data-g-scrolled`, on past 56px, off under 32px) and morphs back at the top. It's one clock g (0 = wordmark, 1.1 = symbol), so a change of mind mid-way just turns it around. Same cells, stagger and ease as before. No auto morph on load any more.
- No shrink on scroll: the logo stays 26px tall on desktop (wordmark 52 wide, symbol 18.48) and 22px on phone (44 / 15.64). The scrolled size rules for the wordmark, morph and mark were removed.
- The box width is driven from the same clock as an inline !important width while the morph runs, because the desktop nav re-renders on scroll and drops a CSS width transition. The inline width is removed at rest. `data-g-logo` is morph (forward), unmorph (back: img hidden, wordmark width), mark, or absent (wordmark).
- Reduced motion: the two states swap without the cells.
- Live check: home and Work at 1440 and 390 load as the wordmark, morph to the symbol on scroll and back at the top; 0 errors. Headless desktop renders the live page at ~3-6 fps, so the timing looks slow there; the injected test (v65) at normal fps finishes in about 1.1s.

## 20 Dec (h): studio cards and Shots round (uploaded, not published)
Studio
- The four steps are cards: numbered 01–04, 9px pixel icon, 22px titles (18px on phone), 15px lines. They reveal one after another (`--k` × 220ms), then `.g-st-done` (2s) stops the reveal so hover can run its own animation: the icon re-forms in a diagonal wave (`--h`), the card lifts and its border brightens. Short desktops (max-height 820px) get tighter padding; it fits 1280×720 (button at 582px).
- Opening: `studioTop(sec)` centres the open studio in the space under the nav (and above the phone menu button), with one smooth scroll once the section has settled.
- Auto-close on scroll: `holdWheel()` stops wheel and touch momentum while the studio folds, then the page lands on the Featured work heading (`workHeadTop`, 24px under the nav), with a correction at 750ms.
Shots (home)
- Fewer cubes (density 0.4). The edges only come in once the section reaches the top and pins, and fade out as the section scrolls away (opacity tied to its bottom edge). Before the pin: blur and shots only.
- Lighter blur over the top and bottom (6px, 12% tint).
- Title chip: solid dark with white text; the eye button is light, with a soft shade under the caption. The same in both themes (light-theme values are written pre-inversion). The "Drag to explore" chip is solid light.
- Hover icon: a geometric eye that opens (lid, then pupil). Also on the Work canvas (Shots.tsx).
- Drift: rows alternate direction; hovering a shot eases the motion to a stop and leaving eases it back (`hov` is set from pointerover on `.g-ct`; mouse only).
- Viewer: the shot at its own pixel size, capped to the screen (it fills the screen until the full image loads, then fits the real size).
- Light mats under the shots (#ECEBE6; pre-inverted in the light theme so they stay light), also on the Work canvas and the phone cards.
Site
- Section headers: 14px from the text to its line (`Frame:has(+ Hairline)`).
Checked with an injected build on the live page at 1440×900, 1280×720, 390×844 (dark and light) and 375×667: everything above holds, 0 errors. Note for testing: opening the studio on the live page runs the old ensureStyle, so the harness re-applies the new CSS after the click.

## 20 Dec (i): section headers; published 0070c88a3 (studio/Shots round + headers), then b193dd85c (mobile pass)
- Gift said in this session to publish once the run was done, then optimise for mobile and publish again.
- `setupHeads()` (called in setupFX and when the studio renders) gives every section header the same pattern: a 5×5 pixel glyph in the studio cubes' style (`HEAD_GL`: work, shots, studio, contact, more, outcomes, section), a short uppercase Geist Mono label (12px, 11px on phone), and a dotted cube line under it (`.g-hd-line`, as wide as the label, min 112px). The line draws in cube by cube once (clip-path with steps(--n)), when it scrolls into view (IntersectionObserver). Reduced motion: whole.
- Covered: Home "Featured work" (now "Work"), Shots, Studio (a new "Studio" label above "How we work"; hidden on short phones), More from me, Contact; Work page "Works" and Contact; case studies "Outcomes" and every "Section label". The Framer hairline under the header and, on phones, the Work list's top rule are hidden.
- holdWheel now lets go only once the wheel has been quiet for 280ms (2.5s max), so trackpad momentum can't carry the page past the Featured work heading after the studio auto-closes.
- Live checks: studio open centres it (desktop: section top 62 after settling; phone: box 73..755, button above the menu button); auto-close lands the heading 90px from the top (nav + 24); the phone viewer fits a 1140×855 shot at 366×275 with the caption under it; headers on Home, Work and Dado at 1440 and 390 in both themes; 0 errors.

## 21 Dec — sign-off blockers, dark preview in the light theme (uploaded, NOT published)
- CMS (Projects): Dado Stats lost the two unconfirmed bracketed items ("[2 cities: Enugu & Lagos]", "[12] research conversations"); the "mobile" item (template copy, live at /work/mobile) is a draft again; Tranzakt Lede is now one product-first line from the old copy: "A B2B payments platform for Nigerian businesses: a Business Suite where merchants get paid through payment links, collections and a hosted checkout, on web and mobile." Old lede: "Leading product design for Tranzakt, a B2B payments platform for Nigerian businesses. At its core is the Business Suite, where merchants get paid by their customers through payment links, collections and a hosted checkout, on web and mobile."
- Socials (LinkedIn, Dribbble, Behance, Experience) had no addresses: hidden (`Socials` and `.g-contact-soc`) until Gift gives the URLs.
- Shot preview: light-theme overrides keep the backdrop, caption, buttons and bar dark (pre-inverted values).
- Case-study top band: already full width and the same as Home at 390/1024/1440/1920 in both themes, also after navigating from Home; no change.
- Still open for Gift: social URLs; Dado's city and research-conversation numbers; Tranzakt Title reads "Tranzakt finance" (lowercase f); hidden step titles "[Discover]" etc. on four case studies (not shown on the page); /home-b is a live duplicate of Home; the email shows hi@ginciDesign.com but opens ginciDesign@outlook.com.
- 21 Dec (2), Gift's word: Dado Stats gained "3 cities: Enugu, Lagos & Abuja" (no research count: no data); Tranzakt Title "Tranzakt Finance"; /home-b page set to draft (the current Home is final). Socials stay hidden until Gift sends the URLs. Published 079974c45; live check: /home-b and /work/mobile 404, Tranzakt title/lede, Dado stats, no visible socials, light-theme preview dark, 0 page errors.

## 21 Dec (3) — studio, headers, Shots, phone pass (uploaded, NOT published)
- Studio cards bigger: desktop titles 22 → 30px, body 15 → 17px, cards ~305×272 (were 268×222), heading up to 46px; short desktops 26px. Phones: titles 18 → 22px, body 14.5px; the CTA sub-line is hidden on phones so the button clears the menu button; short phones (≤760px tall) put the pixel icon in the card corner.
- Section headers: the label sits on a solid chip with pixel-cut corners (13px desktop, 12px phones), glyph cells 4px. Still left-aligned.
- Shots cards sit on their project's accent colour (CMS Accent: Tranzakt, Dado, 9mobile, NSIA, CreatorScribe) via `--acc` set in shotStage, the phone row and Shots.tsx (home canvas, /work canvas and grid). The light theme shows a light tint of the same hue. Desktop mats 8 → 10px.
- Shots opener: the top edge cubes start as soon as the section scrolls into view (they waited for the pin, which left a straight edge); the bottom edge still waits for the pin.
- Shots header: the line under the label is 28–40px #F4F3EE Outfit on a soft dark backing (phones 24px).
- Phones: the hero gets 72px bottom padding (the `:has(> Hero portrait)` rule set 20px), so the bio and "The studio" sit above the Made in Framer badge; they overlapped it by ~35px on every phone. Project row mockups sit 10px inside the edge (they were cut off once tilted).
- 21 Dec (3) published d824fe03e (Gift's word). Live check at 1440/390/375: studio cards 305×272 / 150×207 / 143×129, titles 30/22/19px, phone button 755/844 and 555/667; header chips; shot cards on accent colours; Shots line 40px / 24px; hero "The studio" above the badge; 0 page errors.

## 21 Dec (4) — row mockups clear of the edges (uploaded, NOT published)
- Desktop: the two hover mockups beside a project title are held at least the page margin + 24px (64px) from the screen edges (setupRows clamps --g-pl/--g-pr); at 1440 they sit 230px+ in, at 1024 72px.
- Phones: the focused row's mockup sits 36px in (was 10px), 88px wide; about 33px of clear space to the edge after the tilt.
- 21 Dec (4) published 870be8047 (Gift's word). Live check: 1024 pops 72px+ from the edges, 390 phone mockups 33px; 0 page errors.

## 22 Dec: new round (uploaded, NOT published)

Merge first: another session (branch `claude/studio-shots-rework`, plus later direct uploads such as "21 Dec (k)") published studio v3 and Shots changes over this branch's 21 Dec work. ThemeToggle.tsx and Shots.tsx are now a three-way merge (base 0b7b05b, this branch, Framer's current files), so both sets of work are kept. The studio markup takes this round's new stage (studio v3's cards and icon code are removed); the studio close timing "(k)", the Shots pixel edge, the header field and the Work Shots hint come from the other session. Shots header sub stays 40px (Gift's later ask); its field is theirs.

1. Menu button: `#g-fab-blur`, a soft blurred field behind it (fixed, z 70, radial mask), shown with the FAB, hidden while the menu is open.
2. Section headers: chip and glyph kept; the dotted line is 10 cubes (67px).
3. Studio rethought as a pixel stage (`.g-s3`, set up by `setupStudio3`): a cube field that ripples and lights under the pointer, a big looping 9x9 icon, and the step's number, name and line, with four tabs below. Each tab has its own looping icon and a stepped progress bar. Steps auto-advance every 4.2s; hovering a tab picks it, hovering the panel holds it, tap picks it on phones. Icons: Listen (equaliser), Shape (cubes re-form square, diamond, circle, plus), Test (viewfinder scan, then a check), Ship (arrow with speed lines). Reduced motion: still frames, no auto-advance.
4. Music tag: at rest only white bars (no chip, border or blur); on hover a white chip with dark bars and what's playing.
5. Logo: unchanged.
6. /work Shots: the same frame as home (accent mat, 16px radius, 10px inset; 12px/6px on phones).
7. Page headers: /work title 34px light, intro 15px muted, three project mockups beside the header from 1200px; case studies: title 40px light, lede 17px muted (56ch), a small mono year and industry line above the title (from ROW_META).

Checked at 1440x900, 390x844 and 375x667 by injection into the live pages: no page errors, studio icons animate, studio button clear of the menu button on phones.

## 23 Dec: studio stage v2, section tags, Shots plate, sticky tags (uploaded, NOT published)

1. Studio bigger (up to 1440 wide; stage 40vh, 330–500px). The big looping icon sits on a light tile with pixel-cut corners; icon, number line and copy are top-aligned. Icons are now 13x13 and drawn every frame (~30fps) with cells fading in and out, so motion runs smoothly between cells: equaliser (Listen), square to diamond to circle to plus (Shape), viewfinder scan and a check (Test), arrow with trail (Ship). Step copy rewritten (STUDIO_STEPS); the number line carries the step's tag (Discovery, Prototype, Validate, Deliver).
2. Stage field acts out the step, soft and low-contrast: sound rings from the icon (Listen), screens drawing their outlines (Shape), a scan band with a few cells lighting as passes (Test), streaks heading right (Ship). Steps cross-fade; a soft glow follows the pointer.
3. CTA moved to the foot: full width, question (and supporting line on screens taller than 940px) on the left, button on the right.
4. Intro line under the heading ("Every product we take on moves through the same four steps, from the first conversation to launch day."); it arrives first, then the stage and tabs.
5. Phones: no big icon; the copy fills the stage and the four icons sit under it as the tracker (the active one on a light tile); CTA at the foot with a full-width button. Fits 390x844 and 375x667 above the menu button.
6. Shots header on a solid dark plate (pixel-cut corners, border, shadow) instead of the soft field.
7. Section tags: glyph and dotted line removed; chip 3px shorter (5px/4px padding desktop/phone).
8. Try-out: sticky section tags (`#g-stag`, setupStickyTag). When a section's tag reaches the middle of the nav logo, a copy holds there, just right of the logo and the music tag, until the section ends and pushes it out; the next section's tag then takes over. The page's own tag fades as it reaches the nav. Hidden while the menu is open or the music tag is hovered.
Also: the menu-button blur is now a halo centred on the button (340x96 desktop, 260x84 phones), so it no longer blurs the studio's button on phones.

Checked by injection at 1440x900 (both themes), 390x844 and 375x667: no page errors, icons and field animate, studio fits the screen, sticky tag centred on the logo (y 40 desktop, 32 phones).
