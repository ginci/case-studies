import {
    forwardRef,
    useEffect,
    useRef,
    useState,
    type ComponentType,
} from "react"
import { createPortal } from "react-dom"

// Ginci site behaviour: theme toggle, hover effects, tablet/phone layout,
// CMS-driven accents and the project preview that follows the cursor.
// Layers are targeted by their Framer layer names (data-framer-name).
// Rename a layer in Framer and its rule here stops applying.
//
// CMS hooks (hidden 1×1 layers whose fill is bound to a CMS field):
//   "Accent swatch"       in each "Row / …" (Home) and in the case-study "Header"
//   "Next accent swatch"  in the case-study "Next project (…)" block
//   "Preview swatch"      in each "Row / …" (bound to the Preview image)

const KEY = "ginci-theme"
const ARROW_LIGHT =
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 24 24' fill='none' stroke='%23F4F3EE' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 12h14'/%3E%3Cpath d='m13 6 6 6-6 6'/%3E%3C/svg%3E\")"
const ARROW_DARK =
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 24 24' fill='none' stroke='%23121211' stroke-width='1.75' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 12h14'/%3E%3Cpath d='m13 6 6 6-6 6'/%3E%3C/svg%3E\")"
const NAVEASE = "cubic-bezier(0.22, 1, 0.36, 1)" // starts moving at once, soft landing: both directions of the nav switch
const N = (name: string) => `[data-framer-name="${name}"]`
const S = (prefix: string) => `[data-framer-name^="${prefix}"]`
const EASE = "cubic-bezier(0.16, 1, 0.3, 1)"
const ROW = S("Row / ")
const NEXT = S("Next project (")
const LIGHT = `html[data-ginci-theme="light"]`

// 20 Dec: the nav symbol with strokes about 1px heavier (round dilation of the MARK_PNG crop; the dot moves up so its gap
// to the stem stays the original). Same aspect as the crop (423:595), so it fills the logo box exactly.
const MARK_BOLD = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAG8AAACcCAQAAADbyj1cAAANa0lEQVR42uWdeZAVxR3HP90zj11ccEEUOSMEARFBEIxHjAmxqKgxQNRIqPKIianyjCkrJjEpK1UarRQmKSunpabikYqmvKJl1BhEpTziBSgGRVQWCItys1zLvpnu/DE9897b3fem5+28xxvS/d/uvJ7+9u/X/Tv69/sN1LZJ4Gu8gcKng18z1PztoGgSuBZd1FcxFnAOBnAOMB2NwjfgutCsYBCQQxwM8B5AkS+iXh7NYgZFtM1sE8AhbERHtAu6h+ZDrqIp2wAlgmn4qBJwOoL7MmOyDNAFLjXs2BNgF5rVjERkE6BA0szyHqxZ6F1o/plVeC5wpdlp5XoezflZFBMCQQttRSKht+6hWIqTPRHhABfE0C48ZE6tJf1kjagHs9HomOcU8EXzfIbgAbRYTrql1lphbZpK+bkGg+ek/FyDwfskducFe259NpXpWRVEetAVijzjs6iaCXK8g4oV63/LpvXnAOcb1asc7Tw0U7Jq3ErgITT7y4DrQnNrdm0GgaQ/z6Dx8ErMotDAvT3bbgkBNPGnSMPMkydvdmMnNxubMOMWO8ziqRIW7eBujq0POFHz8QUKOJrTONTIw1dZDzj4HBStp8nj1OtAqRfvyyJAqrZ65v9RE3WlW/fmW+ilDb14Tiz4jFNvLBcxocebNPA2d7ITmc2dKBD04za2V1Cq13JGVtWyUOfURlvp2bvQ7GJ8Fn2dDnAmmq5enPClrty7etU8RUlvCFYs7g6CZ7rdDvVu0G7nyGhnShzcXtQAiYuLi1NPr6jAMS/t7ZVHsANdkXahp/MLgItbMkqOQ2ihhRb692BdiWvLzm7VskyhirRGh2aai87FTnKWY2kEDh4ARzGD6UxhGEMYgEQj8NjBJ7xFBztYz0Y+ZBvKGFwqTm6KKigWCuNDmchUJjKWkQxmIAOLxPVu9jLOYvEUks/xBiOZx9c52cLruYXlLOIpVphl9dNjxnC60/geT9Iew3g2XaFYwEK2FVmFHh4+ynQfv8hWVBFTL2Y+OUPF1KAN4QqeL9pR+Wg6hQmFk7IF6JuRvNidGvpowgNrGfOjc7rPqtUobmVDBMtuMna9mrE8Y/cv5oS+mMYB6UfyC7ZGw6YHrG/dx0PTyQ+NaErcXKAf17HZ0KxRgHWn/P3kku7CgClP4vWGhVbseXucXBIKBitxNZ0NDa1YvXuirIrRK7gcd0fe5MbvXWjusztFJTCAf2WCbqUAr44HGIB7oeINQWPuQY/9HFv5iAkiUrIHLgzoerYS/YLT8olMggsBnlEeoAsszCy4AN6L5RwcDvDNMnFgWek+mtm90U8iGMn2XqP4DsRB4RvLITn9FoX0EyW083mcOfiJNPBw2CTu2zgbUPVw2icZTaOYxrtIlFsC7sxE4DS+8aqk1zTKXLDsZjNbGcgwWpGAsla5fFzODeCJEtZ8k+NRVvA02qynxzreZz1r6KATgcNhDGcYY5mZmH7B0n7EkyxiKVvZj8MQJvAl5jLT2PZ2oyxjZjFPucB5FkFu4b7QaNq5hwWML+NVOYydFq6k7rtmC1eUcUgsYEtsKElhdnkmFJ+fEpflMQGKxT/3uYbWIsZ2S3oOh+EJ4eXRvMTRZrEdw4rC+OMkMIl1lgA9NBcVHGUuMMeSdj6aLcyOYPVmJwtgWCJ4HprH6AfdHIKF1g84kX1WZ2keze8K8CTwvJVtEOh1n6dyJkJSeD6aV+kXow7ngB9YESEU7iIEN9nSxeChudC8ipTgKXw2MS5W1xdImlhrwaAKTRtNBdb8hZWu4qG5IxZcUngemiutXMoOcJvFTBWavYwg2rwrLdbER9HOIAsRmwSeQtPB4VaeEgfBaRajBv+fHEg7zUTGR3Kssrv8RnakfOGogOfYYjWqQrOMDSaYpNLyauDwUHWahRvrzFY4tPMgIuV4FA28aKmRaCR7WGl+Fbdog0GigdMsV/kB9uCkfN0vgZUWYeWFp/9jAU8HokTiI5licQUs0TxsMXByH7hiQ6JxP7bnCwkcwZjYuyKFZC1LSTu0WyNQdCVi5TX29/ESGEULOgaeBl6jK3XWBOhkbyLq7bS/uJPAaAuaaGBpjQJFfHN5advyyTb2CIu1k8CKGuw8qrj8EMngtVodyJq2GsGrcfTJYKsnd7Etm8E1zVZP7mZPNqmnLZgTdrE7m/DsNnN/+kPWQrvtnT0DaMkmPDs9pNUk02cO3k4L5tQ4DM8m9XZaPOcDk7MJb7PlszOyyZwbrcwhOBmZtdQKCbThGbO2srU3kQkWLouGg9fOp1a7L8dcyBo8yT5WW4gHCVyCxM/S8RK4kl638HVIFJM4K1vsGey5l628jBq4DTdL4iHwLr7CjtjDJbjgnMRN+FWGKB8g6jls4Tm0xaEv8bmBc8hbR0o3wMkpEDxi5RIIkg3vY2pWAEqCPKyn2WTlBg+s+2c4hXz9kgz7as667OAvsZ77wm4dzmIux0fh4CCRPWjfIIkzwSQUgt+zz9KLKVE080ceY1IUIq5NPkLQQbO3ESz7EJ7kY+61vh6RaHzm8RZ3cRbjGc0ImtD4pmtamNwI56sbyTTBQr5Fv1h/dch8Dj79uYzLyJNHsZUNbKYTSStDOZKhOAdeQobwFA5ruIPv41mvuoPGR5IjBwzgqEb2tSgkN/EpToJLEoGLLLoh96MMEt0YPjVZpHIJtnOl5fnZXRoKJE6UESYbI+uu1LzxcXiUe3ETXmk0uNyjhEGvYIXFVfSBbKJaeBrYxxzaG7aigwb245vggITwghO0jbnsqivAZPs0b386yF6cDg5vcg47o5zI2tPDrw9zhgBdlnA6bbhJbkKral0I/sFmC2szhaMlbB4u73A6L5GrYX0OH0UT7fysdjKynF7v4bCeL/NLJLIGpSt8E1T8EKezugpZa8v2sdC/wtsmRtJPLdcgGOklvlpxicvNaTr52LiyPIoFNoozNHMt61LJvPSjlKslzDV6q0zMbSPpiIywSgGrs+wUZ4DBXM+aqvJmFX5U30obaHOKFi9pc4C70HSWpCKX9v1oXrU1qcNpHMp3WBKl3yiT9dw957k0Fbu0Ptk73MopfYAW0E/wGf4bs6hrmJSE7Qs568dyPYtMLq1N385r3M4cjmFiBKlvxdcEMI776aCT/T16JxtYGN5FikTDFioODGEyxzGZozmCw2gJA3uBTjrZxRY28jGreZ+P2FRiX+oUtKHA6TW8jGXawc7wGVHF0LKbLGymuehFefLsKzmUBY6x/9KzAmVFx4kTVpMQVTNIEOBfTuiHFp+OL1vRByYVZeSdrk6ZtdcBGyT+RVTFGLLMqtWCUuUD02tSBkymvlzVv02mTT2BZibzeqS1aQRLeQhta2han5CjuJDWbjPVwEbuZ3u6UfkSyW8raCyvMDpF97sEvl2hENh6ZpPiZbhLUOndp6vXwlz70fydtCqmSmA8HrrM27rQrGNgWj65YJhXTBGRculTPlNTWlEX+E3FHOwuNJdSMTknyUQ0cGiFwi8CkKVpgX1oCphY8SZfoBlC386eXl5aeQHGpiSwFJJRMawXawYnyScWYBGROz0VoS6AURb5FTvSo14YoFX5iZNpSiH2RQAnckjFkYKQo4qLKRO+clXF4SSao1I5XAQwq+K7NBI/Ljo/6TRWxbCLj+TsFLQXjybOjJ3f5jjqJZVEM4rS/8plwb4X5S1XLxQEZ8UkTHpoXohbgKSCYXVMeJ3E5xjO7mNolkZzVQxdwrSfFEMUJPBITO6xh2YFzX0othDU9ozLoffRzIE0b/Bd4PLY1FwPzY+gysAegUN/VsWwpkKzhSHp2igSGMeeGC+jwqOTk6rUPl3gD7HZ6XlULT5VIYFFsQn8Ppo1jKji9Tnguxap2x6aC9JlzXBfzLfI/PfQvEZTwgnkgNmo2MIJPor1tUgbCb7utdaieEZQ2GAE5atAdOcLB7iQvZZj35I+7cK9cY115YaPjFe6MkRpJnpjjFQtlCzdxtDaxK3Z00+b8pI3mBQ6x4SElLoTwzK+k3nasJ1NPY+fU7MPjdjTLzzc3+VS87GJEKZbcjd0HL9in+WIAe2OrF3kTEC/ddbFazxTIP1OzmNMCUO1cALX8Kz5lIhnXbbmZlvaiSrPT5/5PGhdNkqhzZN7aaONT/BpYTRjGB2p0HZajkLQxvHsqW1YlwM8bb3i4dWl1ys1vIQlh+ZR8w/8SASfpSNxmTRVUoY56XV2Hs2D1OXrRYWCe/WqSeeh+YBB9fp6kUtQ+6Y+5RJ9fPYwjbp9eSqoMPdoXUomBqf0N6jrZ7WCL2YsqjnAQLhcXBs1LM6CGMSSmgIMgs+vrT+4AsCnanbIBMLkkqrN41QA5vhrtM5p9jya3bWw7JJKQfixKT6YbsX395hxYMGFuj/MYlVKhbrDr6jcQ+uBB1cQ9K3cjtdHiCG0Dzk3GpdGAQgn8mjV31kIbw/b+SmDaLjvK4axYqfwsIHmWemWqihacAM/4fDGolvpQSMNFf/MphK6hNli3cPrCvCXcZ25knQbOUM3hDiEi7k3CpUs33fzb27hVPOr1KCJGouLIO5rAFM5gSlMZCSDaEaZgKxdbGIdK1nOcj6IFPUUw3H+B0rVLNyxKnEPAAAAAElFTkSuQmCC"
const CSS = `
/* ---------- Theme ----------
   Light = the whole page inverted once at the root (images flipped back).
   The root, not #main, so it also covers the preview, grain and rails. */
html, body { background: #121211; }
${LIGHT} body { background: transparent; }
/* Slide-in reveals start off to the side: never let them cause sideways scroll. */
#main { overflow-x: clip; }
${LIGHT} { filter: invert(1) hue-rotate(180deg); background: #EDEDEE; }
${LIGHT} img, ${LIGHT} video, ${LIGHT} picture, ${LIGHT} [data-framer-name="Hero portrait"] canvas { filter: invert(1) hue-rotate(180deg); }
/* The logo artwork is an SVG image fill ("Logo art"): let it invert with the page so it turns dark in light mode. */
${LIGHT} [data-framer-name="Logo art"] img { filter: none !important; }
/* Phone: smaller logo (Gift 23 Nov). 60x30 on desktop/tablet, 48x24 on phones. */
@media (max-width: 809px) { [data-framer-name="Logo art"] { width: 48px !important; height: 24px !important; } }
${N("Menu button")} { display: none !important; }
.g-pill-btn:hover { color: #121211 !important; } .g-pill-btn[aria-checked="true"]:hover { color: #F4F3EE !important; }
.g-pill-btn:focus-visible { outline: 2px solid #121211; outline-offset: 1px; }

/* ---------- Background shaders (ShaderGradient) ----------
   Each page has two: "Background shader" (dark theme) and "Background shader (light)" with its own pale palette.
   The light theme inverts the page, so the light shader is inverted back to show its colours exactly as picked. */
${S("Background shader")}, ${S("Background shader")} * { pointer-events: none !important; }
${S("Background shader")} { z-index: 0 !important; }
${N("Page content column")}, ${N("Case study page")} > :not([data-framer-name^="Background shader"]):not(${N("Nav (fixed)")}) { position: relative; z-index: 1 !important; }
${N("Case study page")} > ${N("Nav (fixed)")} { position: sticky !important; top: 0; z-index: 20 !important; }
html:not([data-ginci-theme="light"]) ${N("Background shader (light)")} { display: none !important; }
${LIGHT} ${N("Background shader")} { display: none !important; }
${LIGHT} ${N("Background shader (light)")} { mix-blend-mode: normal !important; filter: invert(1) hue-rotate(180deg) blur(100px) !important; }

/* ---------- Case study: sidebar + summaries. Each section shows its heading and one-paragraph summary;
   "Read the full story" opens the detail (body + image) under every section. ---------- */
${N("Case study page")} ${N("Body")}, ${N("Case study page")} ${N("Main")} { overflow: visible !important; }
${S("TOC (")} { position: sticky !important; top: 112px !important; align-self: flex-start !important; overflow: visible !important; }
html:not([data-g-story]) ${N("Case study page")} ${N("Section body")},
html:not([data-g-story]) ${N("Case study page")} ${N("Section image")} { display: none !important; }
html[data-g-story] ${N("Case study page")} ${N("Section body")} { animation: g-fade-in 0.5s ease both; }
@keyframes g-fade-in { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: reduce) { html[data-g-story] ${N("Case study page")} ${N("Section body")} { animation: none; } }
${N("Story toggle")} { position: relative !important; }
${N("Story toggle")} ${N("Dotted line")} { background: none !important; height: 0 !important; border-top: 1px dotted rgba(244, 243, 238, 0.36) !important; }
${S("CTA / Read the full story")}, ${S("CTA / Read the full story")} * { flex-shrink: 0 !important; white-space: nowrap !important; }
/* Buttons: every layer named "CTA / …" fits its label on one line at every breakpoint.
   (Overrides the phone rule "#main * { max-width: 100% }", which squeezed labels into several lines.) */
#main [data-framer-name^="CTA / "]:has(p), #main [data-framer-name^="CTA / "] > [data-framer-component-type="RichTextContainer"], #main [data-framer-name^="CTA / "] p { width: max-content !important; max-width: none !important; min-width: max-content !important; white-space: nowrap !important; flex: 0 0 auto !important; }
${S("CTA / Read the full story")} { background-color: #121211 !important; border: 1px solid rgba(244, 243, 238, 0.2) !important; }
${S("CTA / Read the full story")} * { color: #A3A29C !important; text-transform: uppercase !important; }
${S("CTA / Read the full story")}[aria-expanded="true"] svg { transform: rotate(180deg); }
@media (hover: hover) and (pointer: fine) {
  ${S("CTA / Read the full story")}:hover { background-color: #F4F3EE !important; border-color: #F4F3EE !important; }
  ${S("CTA / Read the full story")}:hover * { color: #121211 !important; }
  ${S("CTA / Read the full story")}:hover svg, ${S("CTA / Read the full story")}:hover svg * { stroke: #121211 !important; }
  ${S("CTA / Read the full story")}:hover svg { animation: g-drop 0.42s ${EASE}; }
  ${S("CTA / Read the full story")}[aria-expanded="true"]:hover svg { animation: g-rise 0.42s ${EASE}; }
}
/* Listening-to: let Framer's wrapper grow when the pill unfolds (it is measured at the folded 28px) */
${N("Listening to")} { width: auto !important; max-width: none !important; overflow: visible !important; }

/* ---------- Phones: lighter rendering ----------
   The WebGL shader (a live 3D scene, blurred to a glow) is the heaviest thing on the page. On phones it is replaced by
   a still CSS glow in the same colours; the shaders stay hidden so (with Lazy load on) they never start. The full-screen
   grain layer and the nav's background blur are also dropped on phones, where they cost the most while scrolling. */
/* Still glow in the shader colours on every page frame: the background is there from the first paint,
   and on desktop/tablet the WebGL shader fades in on top of it. */
${N("Home V2 / Index (dark)")}, ${N("Work / Index")}, ${N("Playground / Index")}, ${N("Case study page")} {
  background-image:
    radial-gradient(90% 520px at 78% 300px, rgba(0, 191, 188, 0.16), rgba(0, 191, 188, 0) 70%),
    radial-gradient(80% 460px at 8% 760px, rgba(0, 39, 130, 0.22), rgba(0, 39, 130, 0) 70%),
    radial-gradient(70% 420px at 60% 1500px, rgba(0, 209, 224, 0.08), rgba(0, 209, 224, 0) 70%) !important;
  background-repeat: no-repeat !important;
}
/* 19 Dec: three more colourways for the background glow and shader (0 is the teal and navy above); one is picked per load */
html[data-g-pal="1"] ${N("Home V2 / Index (dark)")}, html[data-g-pal="1"] ${N("Work / Index")}, html[data-g-pal="1"] ${N("Playground / Index")}, html[data-g-pal="1"] ${N("Case study page")} { background-image: radial-gradient(90% 520px at 78% 300px, rgba(124, 92, 255, 0.16), rgba(124, 92, 255, 0) 70%), radial-gradient(80% 460px at 8% 760px, rgba(84, 20, 140, 0.24), rgba(84, 20, 140, 0) 70%), radial-gradient(70% 420px at 60% 1500px, rgba(170, 120, 255, 0.09), rgba(170, 120, 255, 0) 70%) !important; }
html[data-g-pal="1"] ${N("Background shader")} { filter: brightness(2) hue-rotate(80deg) blur(100px) !important; }
html[data-g-pal="1"][data-ginci-theme="light"] ${N("Background shader (light)")} { filter: invert(1) hue-rotate(260deg) blur(100px) !important; }
html[data-g-pal="2"] ${N("Home V2 / Index (dark)")}, html[data-g-pal="2"] ${N("Work / Index")}, html[data-g-pal="2"] ${N("Playground / Index")}, html[data-g-pal="2"] ${N("Case study page")} { background-image: radial-gradient(90% 520px at 78% 300px, rgba(34, 197, 120, 0.16), rgba(34, 197, 120, 0) 70%), radial-gradient(80% 460px at 8% 760px, rgba(0, 96, 84, 0.24), rgba(0, 96, 84, 0) 70%), radial-gradient(70% 420px at 60% 1500px, rgba(90, 220, 170, 0.09), rgba(90, 220, 170, 0) 70%) !important; }
html[data-g-pal="2"] ${N("Background shader")} { filter: brightness(2) hue-rotate(-40deg) blur(100px) !important; }
html[data-g-pal="2"][data-ginci-theme="light"] ${N("Background shader (light)")} { filter: invert(1) hue-rotate(140deg) blur(100px) !important; }
html[data-g-pal="3"] ${N("Home V2 / Index (dark)")}, html[data-g-pal="3"] ${N("Work / Index")}, html[data-g-pal="3"] ${N("Playground / Index")}, html[data-g-pal="3"] ${N("Case study page")} { background-image: radial-gradient(90% 520px at 78% 300px, rgba(255, 122, 64, 0.16), rgba(255, 122, 64, 0) 70%), radial-gradient(80% 460px at 8% 760px, rgba(150, 32, 64, 0.24), rgba(150, 32, 64, 0) 70%), radial-gradient(70% 420px at 60% 1500px, rgba(255, 172, 96, 0.09), rgba(255, 172, 96, 0) 70%) !important; }
html[data-g-pal="3"] ${N("Background shader")} { filter: brightness(2) hue-rotate(200deg) blur(100px) !important; }
html[data-g-pal="3"][data-ginci-theme="light"] ${N("Background shader (light)")} { filter: invert(1) hue-rotate(380deg) blur(100px) !important; }
/* Hero paragraph: a short CSS fade that starts with the page (no waiting for scripts) */
${N("01 Hero")} ${N("Lede")} { animation: g-lede-in 0.7s ease 0.15s both; }
@keyframes g-lede-in { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: reduce) { ${N("01 Hero")} ${N("Lede")} { animation: none; } }
@media (max-width: 809px) {
  ${S("Background shader")} { display: none !important; }
  #g-grain { display: none !important; }
}

/* Availability pill above the headline: soft pulse on the dot */
${N("Status dot")} { box-shadow: 0 0 0 0 rgba(111, 208, 140, 0.55); }
@media (prefers-reduced-motion: no-preference) {
  ${N("Status dot")} { animation: g-status 2.4s ease-out 3.4s infinite; }
}
@keyframes g-status { 0% { box-shadow: 0 0 0 0 rgba(111, 208, 140, 0.55); } 70%, 100% { box-shadow: 0 0 0 8px rgba(111, 208, 140, 0); } }

/* Work page: the list sits right under its header */
${N("Link slug")} { display: none !important; }
/* Link buttons: Back-to-top type, underlined, so they never read as section headers */
${N("View all projects")} a, ${N("Preview link")} a, ${N("Template link")} a {
  text-decoration: underline !important; text-underline-offset: 4px; text-decoration-thickness: 1px; color: #F4F3EE !important;
}
${N("View all projects")} a:hover, ${N("Preview link")} a:hover, ${N("Template link")} a:hover { text-decoration-thickness: 2px; }
/* Back links (← Home / ← Work / ← Playground): larger, underline only on hover */
${N("Back home")} *, ${N("Crumb title")} *, ${N("Back link")} * { font-size: 12px !important; text-decoration: none !important; color: #F4F3EE !important; }
${N("Back home")} a, ${N("Crumb title")} a, ${N("Back link")} a { text-underline-offset: 5px; text-decoration-thickness: 1px; }
${N("Back home")}:hover *, ${N("Crumb title")}:hover *, ${N("Back link")}:hover * { text-decoration: underline !important; text-underline-offset: 5px; }

/* Hero headline: one layer, thickened with a stroke drawn under the fill (scales with font size). */
${N("Headline (lines rise in)")} * { -webkit-text-stroke: 0.04em currentColor; paint-order: stroke fill; }

/* Case header: back link left, underlined live-site link right */
${N("Crumb")} { align-items: center !important; }
${N("Live link")} a, ${N("Live link")} a:hover { background: none !important; padding: 0 !important; margin: 0 !important; border-radius: 0 !important;
  color: #F4F3EE !important; text-decoration: underline !important; text-underline-offset: 4px; text-decoration-thickness: 1px; }
${N("Live link")} a:hover { text-decoration-thickness: 2px; }


/* Outcomes: the Stats list as a row of figures */
${N("Outcomes stats")} ul { list-style: none !important; padding: 0 !important; margin: 0 !important; display: grid !important; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 24px; }
${N("Outcomes stats")} li { margin: 0 !important; padding-top: 14px; border-top: 1px solid rgba(244, 243, 238, 0.12); }
${N("Outcomes stats")} li { list-style: none !important; }
${N("Outcomes stats")} li::marker, ${N("Outcomes stats")} li::before { content: none !important; display: none !important; }
${N("Outcomes stats")} li > * { padding-left: 0 !important; margin-left: 0 !important; }
${N("Outcomes stats")} ul, ${N("Outcomes stats")} li, ${N("Outcomes stats")} li * { padding-inline-start: 0 !important; margin-inline-start: 0 !important; --framer-list-indent: 0px; }
@media (min-width: 810px) and (max-width: 1199px) { ${N("Outcomes stats")} ul { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px 24px; } }
@media (max-width: 809px) { ${N("Outcomes stats")} ul { grid-template-columns: 1fr; gap: 0; } ${N("Outcomes stats")} li { padding: 12px 0; } }
/* Images keep their proportions at every width and stop growing past the layout */
${N("Cover wrap")} { max-width: 1280px !important; margin-left: auto !important; margin-right: auto !important; }
${S("Cover (")} { height: auto !important; aspect-ratio: 1120 / 760; }
/* 19 Dec: rounded, and never taller than the screen under the nav */
${S("Cover (")} { width: min(100%, calc((100svh - 180px) * 1120 / 760)) !important; margin-left: auto !important; margin-right: auto !important; border-radius: 16px !important; overflow: hidden !important; }
@media (max-width: 809px) { ${S("Cover (")} { border-radius: 10px !important; } }
${N("Section image")} { height: auto !important; aspect-ratio: 880 / 460; }

/* ---------- About: collapsed until "More about me" ---------- */
${N("04 About")} { overflow: hidden !important; max-height: 2400px; }
html[data-g-about] ${N("04 About")} { height: auto !important; padding-top: 16px !important; }
html:not([data-g-about]) ${N("04 About")} {
  max-height: 0 !important; opacity: 0; padding-top: 0 !important; padding-bottom: 0 !important;
  border: 0 !important; pointer-events: none; visibility: hidden;
}
@media (prefers-reduced-motion: no-preference) {
  ${N("04 About")} { transition: max-height 0.6s ${EASE}, opacity 0.45s ease, padding 0.6s ${EASE}, visibility 0s linear 0s !important; }
  html:not([data-g-about]) ${N("04 About")} { transition: max-height 0.5s ${EASE}, opacity 0.25s ease, padding 0.5s ${EASE}, visibility 0s linear 0.5s !important; }
}
${N("About toggle")} { position: relative !important; }
${N("About toggle")} > ${S("CTA / More about me")}, ${N("About toggle")} > ${N("More about me")} { flex-shrink: 0 !important; }
@media (max-width: 809px) { ${N("About toggle")} ${N("More about me")}, ${N("About toggle")} ${S("CTA / More about me")} { padding: 8px 20px 8px 16px !important; } }
${S("CTA / More about me")} {
  background-color: #121211 !important; border: 1px solid rgba(244, 243, 238, 0.18) !important; text-transform: uppercase;
}
${S("CTA / More about me")} * { color: #A3A29C !important; text-transform: uppercase !important; }
${S("CTA / More about me")} svg { overflow: hidden; }
${S("CTA / More about me")}[aria-expanded="true"] svg { transform: rotate(180deg); }
${S("CTA / More about me")}:focus-visible { outline: 2px solid #F4F3EE; outline-offset: 3px; }
@media (hover: hover) and (pointer: fine) {
  ${S("CTA / More about me")}:hover { background-color: #F4F3EE !important; border-color: #F4F3EE !important; }
  ${S("CTA / More about me")}:hover * { color: #121211 !important; }
  ${S("CTA / More about me")}:hover svg *, ${S("CTA / More about me")}:hover svg { stroke: #121211 !important; }
  ${S("CTA / More about me")}:hover svg { animation: g-drop 0.42s ${EASE}; }
  ${S("CTA / More about me")}[aria-expanded="true"]:hover svg { animation: g-rise 0.42s ${EASE}; }
}
@keyframes g-drop { from { transform: translateY(-110%); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
@keyframes g-rise { from { transform: rotate(180deg) translateY(-110%); opacity: 0; } to { transform: rotate(180deg) translateY(0); opacity: 1; } }
@media (prefers-reduced-motion: no-preference) {
  ${S("CTA / More about me")} { transition: background-color 0.25s ease, border-color 0.25s ease !important; }
  ${S("CTA / More about me")} * { transition: color 0.25s ease; }
}

/* ---------- Inline link chips (hero intro, About) ---------- */
${N("Lede")} a, ${S("Statement")} a, ${N("Lede")} a:hover, ${S("Statement")} a:hover {
  display: inline; padding: 0.04em 0.32em !important; margin: 0 0.04em !important; border-radius: 0.3em !important; text-decoration: none !important;
  background-color: rgba(244, 243, 238, 0.12); color: #F4F3EE !important; box-decoration-break: clone; -webkit-box-decoration-break: clone;
  transition: background-color 0.25s ease, color 0.25s ease;
}
${N("Lede")} a *, ${S("Statement")} a * { color: inherit !important; }
${N("Lede")} a[href*="tranzakt"], ${S("Statement")} a[href*="tranzakt"] { background-color: rgba(111, 208, 140, 0.16); }
${N("Lede")} a[href*="dado"] { background-color: rgba(232, 114, 31, 0.18); }
${S("Statement")} a[href*="contentscribe"] { background-color: rgba(140, 124, 240, 0.18); }
${S("Statement")} a[href*="contentscribe"]:hover, ${S("Statement")} a[href*="contentscribe"]:focus-visible { background-color: #8C7CF0; }
${N("Lede")} a:hover, ${S("Statement")} a:hover, ${N("Lede")} a:focus-visible, ${S("Statement")} a:focus-visible { background-color: #F4F3EE; color: #121211 !important; outline: none; }
${N("Lede")} a[href*="tranzakt"]:hover, ${N("Lede")} a[href*="tranzakt"]:focus-visible, ${S("Statement")} a[href*="tranzakt"]:hover { background-color: #6FD08C; }
${N("Lede")} a[href*="dado"]:hover, ${N("Lede")} a[href*="dado"]:focus-visible { background-color: #E8721F; }

${N("About toggle")} > * { position: relative; z-index: 1; }
${LIGHT} #g-menu > div:first-child { background: rgba(255,255,255,0.55) !important; }

@media (prefers-reduced-motion: no-preference) { html { transition: filter 0.3s ease; } }

/* ---------- Nav ---------- */
/* Nav sits darker than the page so it always reads as its own layer. */
${N("Nav (fixed)")} { z-index: 20 !important; }
html:not([data-g-scrolled]) ${N("Nav (fixed)")} { background-color: rgba(11, 11, 10, 0) !important; border-color: transparent !important; box-shadow: 0 12px 40px rgba(0, 0, 0, 0) !important; backdrop-filter: blur(0px) saturate(1); -webkit-backdrop-filter: blur(0px) saturate(1); margin-bottom: 0 !important; }

/* ---------- Work list: page background at rest, project surface on hover ---------- */
${ROW} {
  --g-accent: #F4F3EE; cursor: pointer; position: relative !important;
  background-color: transparent !important; border-radius: 14px;
  margin-left: -20px !important; margin-right: -20px !important;
  padding-left: 20px !important; padding-right: 20px !important;
  width: calc(100% + 40px) !important; box-sizing: border-box !important;
}
${ROW}::after {
  content: ""; position: absolute; left: 20px; right: 20px; bottom: 0; height: 1px;
  background: #2A2A27; pointer-events: none;
}

${ROW} ${N("Name")} * { color: #F4F3EE !important; }
/* Home lists: no line under each project, one hairline between "Featured work / All projects" and the list */
${N("Hero index")} ${ROW}::after, ${S("03 Work")} ${ROW}::after { display: none; }
${N("Hero index")} ${N("Work list")}, ${S("03 Work")} ${N("Work list")} { border-top: 1px solid #2A2A27 !important; }
${N("Selected work")} * { font-size: 12px !important; letter-spacing: 0.02em !important; }
${ROW} ${N("Arrow")} * { color: #85847E !important; }

${N("Accent swatch")}, ${N("Next accent swatch")}, ${N("Preview swatch")} { pointer-events: none !important; }

/* ---------- Contact: socials sit with the email, not the footer ---------- */
${N("Email underline")} { width: min(1170px, 100%) !important; transform-origin: left center; transform: scaleX(0); background-color: #F4F3EE !important; }
${S("Email (")} { cursor: pointer; }
${N("Socials")} a, ${N("Socials")} [data-framer-name] { cursor: pointer; }
${N("Socials")} *:hover { color: #F4F3EE !important; }

/* ---------- CTAs ---------- */
${S("CTA / Email")} { background-color: #F4F3EE !important; border-color: #F4F3EE !important; }
${S("CTA / Email")} * { color: #121211 !important; }
${S("CTA / Email")} { box-shadow: 0 0 0 0 rgba(244, 243, 238, 0.35); }
@media (prefers-reduced-motion: no-preference) {
  ${S("CTA / Email")} { animation: g-pulse-ring 4.5s ease-out infinite; transition: transform 0.25s ${EASE}; }
  ${S("CTA / Email")} svg { transform-origin: 50% 30%; animation: g-ring 4.5s ease-in-out infinite; }
  ${S("CTA / Email")}:hover { transform: scale(1.06); }
}
@keyframes g-ring { 0%, 76%, 100% { transform: rotate(0); } 80% { transform: rotate(-14deg); } 84% { transform: rotate(12deg); } 88% { transform: rotate(-8deg); } 92% { transform: rotate(5deg); } 96% { transform: rotate(0); } }
@keyframes g-pulse-ring { 0%, 70% { box-shadow: 0 0 0 0 rgba(244, 243, 238, 0.32); } 100% { box-shadow: 0 0 0 10px rgba(244, 243, 238, 0); } }

/* ---------- Case study: CMS accent, TOC, rich text ---------- */
${N("Header")} ${N("Title")}, ${N("Header")} ${N("Title")} * { white-space: normal !important; }
${N("Header")} ${N("Title")} { max-width: 100% !important; }
${N("Facts")} > * { min-width: 0 !important; }
${N("Facts")} > * > *, ${N("Facts")} > * > * * { white-space: normal !important; max-width: 100% !important; }
${N("Crumb title")} { cursor: pointer; }
${N("TOC marker")} { display: none !important; }
${S("TOC / ")} { position: relative !important; cursor: pointer; }
${S("TOC / ")}::before {
  content: ""; position: absolute; left: -14px; top: 50%; width: 2px; height: 14px; margin-top: -7px;
  border-radius: 2px; background: var(--g-page-accent, #F4F3EE); opacity: 0;
}
${S("TOC / ")}[data-g-current]::before { opacity: 1; }
${S("TOC / ")} ${N("TOC label")} * { color: #85847E !important; }
${S("TOC / ")}[data-g-current] ${N("TOC label")} *, ${S("TOC / ")}:hover ${N("TOC label")} * { color: #F4F3EE !important; }
${N("Section body")} strong, ${N("Section body")} b { color: #F4F3EE !important; font-weight: 600; }
${N("Section body")} ul, ${N("Section body")} ol { margin: 4px 0 0 !important; padding-left: 22px !important; }
${N("Section body")} li { margin-bottom: 6px; }
${N("Section body")} li::marker { color: var(--g-page-accent, #85847E); }
${N("Section image")} { border-radius: 16px; }

/* ---------- Next project: arrow fills with the next project's colour ---------- */
${NEXT} { position: relative !important; cursor: pointer; overflow: hidden; --g-next-accent: #F4F3EE; }
${NEXT}::after {
  content: ""; position: absolute; right: 40px; top: 50%;
  width: 88px; height: 88px; margin-top: -44px; border-radius: 999px;
  border: 1.5px solid rgba(244, 243, 238, 0.55);
  background: transparent ${ARROW_LIGHT} center / 32px no-repeat;
}

${NEXT} > :not(${N("Next accent swatch")}) { max-width: calc(100% - 160px) !important; }
${NEXT} ${N("Next title")}, ${NEXT} ${N("Next title")} * { white-space: normal !important; }

/* ---------- Case study: Process as a numbered timeline ---------- */
${N("Steps")} {
  position: relative !important; counter-reset: g-step; gap: 32px !important;
  padding-top: 56px !important; overflow: visible !important;
}
${N("Steps")}::before {
  content: ""; position: absolute; left: 0; right: 0; top: 15px; height: 1px;
  background: rgba(244, 243, 238, 0.2);
}
${N("Steps")} { align-items: stretch !important; }
${N("Steps")} > * {
  position: relative !important; counter-increment: g-step; overflow: visible !important;
  background: #2A2A27 !important; border: 1px solid rgba(244, 243, 238, 0.08) !important; border-radius: 14px !important;
  box-shadow: none !important; padding: 20px !important; gap: 8px !important; height: auto !important;
}
${N("Steps")} > *::after { display: none !important; }
${N("Steps")} > *::before {
  content: counter(g-step, decimal-leading-zero); position: absolute; left: 0; top: -56px;
  width: 30px; height: 30px; box-sizing: border-box; border-radius: 50%; display: grid; place-items: center;
  background: #20201E; border: 1px solid rgba(244, 243, 238, 0.3); color: #F4F3EE;
  font: 500 11px/1 "Geist Mono", ui-monospace, monospace;
}

/* ---------- About: let the photo gallery pop out of its frames ---------- */
${N("04 About")}, ${N("04 About")} > *, ${N("04 About")} > * > * { overflow: visible !important; }

/* ---------- Sections: surfaces, hairline, spacing ---------- */

/* Light theme: the scrolled nav pill is pure white (black before the page-wide invert). */
html[data-ginci-theme="light"][data-g-scrolled] ${N("Nav (fixed)")} {
  background-color: rgba(0, 0, 0, 0.42) !important; border-color: rgba(244, 243, 238, 0.14) !important;
  box-shadow: 0 12px 40px rgba(255, 255, 255, 0.10) !important;
}

/* Light theme case studies: near-white page (dark before the invert) and stronger body text. */
${LIGHT} ${N("Case study page")} { background-color: #0D0D0C !important; }
${LIGHT} ${N("Section body")} *:not(strong):not(b), ${LIGHT} ${N("Next line")} *, ${LIGHT} ${N("Locked body")} *,
${LIGHT} ${S("TOC / ")} ${N("TOC label")} *, ${LIGHT} ${N("Facts")} * { color: #ABAAA4 !important; }
${LIGHT} ${N("Facts")} [data-framer-name$="value"] * { color: #F4F3EE !important; }

/* ---------- Footer: muted meta, one clear action ---------- */
${N("Now line")} > p::before {
  content: ""; display: inline-block; width: 6px; height: 6px; margin-right: 10px; border-radius: 50%;
  vertical-align: 1px; background: #F4F3EE; box-shadow: 0 0 8px 1px rgba(244, 243, 238, 0.55);
}
${S("Back to top")} {
  cursor: pointer; padding: 0 !important; border: 1px solid rgba(244, 243, 238, 0.18);
  border-radius: 50%; width: 44px !important; height: 44px !important; min-width: 44px; flex-shrink: 0;
  display: flex !important; align-items: center; justify-content: center; position: relative; overflow: hidden;
}
/* icon only: the words stay for screen readers, the arrow is drawn on top */
${S("Back to top")} > * { opacity: 0 !important; position: absolute !important; }
${S("Back to top")}::after { content: ""; width: 16px; height: 16px; background-color: #F4F3EE;
  -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='black' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M8 13V3M3.5 7.5 8 3l4.5 4.5'/%3E%3C/svg%3E") center / contain no-repeat;
  mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='black' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M8 13V3M3.5 7.5 8 3l4.5 4.5'/%3E%3C/svg%3E") center / contain no-repeat; }
${S("Back to top")}:hover::after, ${S("Back to top")}:focus-visible::after { background-color: #121211; }
${S("Back to top")} * { color: #F4F3EE !important; }
${S("Back to top")}:hover, ${S("Back to top")}:focus-visible { background-color: #F4F3EE; outline: none; }
${S("Back to top")}:hover *, ${S("Back to top")}:focus-visible * { color: #121211 !important; }

/* ---------- Nav: becomes a floating pill once the page scrolls ---------- */
html { overflow-anchor: none; }
${N("Nav (fixed)")} {
  align-self: center !important; width: 100% !important; max-width: 100% !important;
  border: 1px solid transparent !important; box-sizing: border-box !important;
}
html[data-g-scrolled] ${N("Nav (fixed)")} {
  top: 14px !important; max-width: var(--g-pill-w, calc(min(100%, 1200px) - 192px)) !important; /* shrinks inward: 16px inside the 80px content margins */
  border-radius: 32px !important; padding: 10px 10px 10px 24px !important;
  margin-bottom: calc(var(--g-nav-pad, 64px) - 20px) !important; /* keeps the page from shifting while the nav shrinks */
  /* glass: the page shows through, blurred and a little richer, with a faint light edge */
  background-color: rgba(24, 24, 22, 0.38) !important; border-color: rgba(244, 243, 238, 0.14) !important;
  backdrop-filter: blur(20px) saturate(1.6) !important; -webkit-backdrop-filter: blur(20px) saturate(1.6) !important;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.06) !important;
}

/* ---------- Motion (only when the visitor allows it) ---------- */
@media (prefers-reduced-motion: no-preference) {
  html { scroll-behavior: smooth; }
  ${ROW} { transition: background-color 0.35s ease; }
  ${ROW} ${N("Name")} *, ${ROW} ${N("Arrow")} * { transition: color 0.3s ease; }
  ${ROW} ${N("Arrow")} { transition: transform 0.4s ${EASE}; }

  ${NEXT}::after { transition: background-color 0.35s ease, border-color 0.35s ease, transform 0.45s ${EASE}; }
  ${NEXT} ${N("Next title")} { transition: transform 0.6s ${EASE}; }
  ${NEXT} ${N("Next title")} * { transition: color 0.35s ease; }
  ${S("TOC / ")}::before { transition: opacity 0.3s ease; }
  ${S("Back to top")} { transition: background-color 0.3s ease; }
  ${S("Back to top")}::after { transition: background-color 0.3s ease, transform 0.4s ${EASE}; }
  ${S("Back to top")}:hover::after { transform: translateY(-2px); }
  ${S("Back to top")} * { transition: color 0.3s ease; }
  ${N("Nav (fixed)")} {
    transition: max-width 0.6s ${NAVEASE}, top 0.6s ${NAVEASE}, border-radius 0.6s ${NAVEASE}, padding 0.6s ${NAVEASE}, margin 0.6s ${NAVEASE},
      background-color 0.6s ${NAVEASE}, border-color 0.6s ${NAVEASE}, box-shadow 0.6s ${NAVEASE},
      backdrop-filter 0.6s ${NAVEASE}, -webkit-backdrop-filter 0.6s ${NAVEASE} !important;
  }
  [data-g-rv] {
    opacity: 0 !important;
    transition: opacity 0.9s ${EASE}, transform 0.9s ${EASE} !important;
    transition-delay: var(--g-d, 0ms) !important;
  }
  [data-g-rv="u"] { transform: translate3d(0, 32px, 0) !important; }
  [data-g-rv="l"] { transform: translate3d(-56px, 0, 0) !important; }
  [data-g-rv="r"] { transform: translate3d(56px, 0, 0) !important; }
  [data-g-rv][data-g-in] { opacity: 1 !important; transform: none !important; }
}


/* ---------- Hover effects only where a real pointer hovers (no sticky hover after a tap on phones/tablets) ---------- */
/* One subtle hover tint for every project list (Home, Work, Playground); the light theme inverts it into a soft grey */
${ROW}:focus-visible { background-color: rgba(244, 243, 238, 0.05) !important; outline: none; }
@media (hover: hover) and (pointer: fine) {
${ROW}:hover {
  background-color: rgba(244, 243, 238, 0.05) !important; outline: none;
}
${ROW}:hover::after { opacity: 0; }
${ROW}:hover ${N("Name")} *, ${ROW}:hover ${N("Arrow")} * { color: #F4F3EE !important; }
${NEXT}:hover::after {
  background-color: var(--g-next-accent); border-color: var(--g-next-accent);
  background-image: ${ARROW_DARK}; transform: translateX(8px);
}
${NEXT}:hover ${N("Next title")} { transform: translateX(16px); }
${NEXT}:hover ${N("Next title")} * { color: var(--g-next-accent) !important; }
${ROW}:hover ${N("Arrow")} { transform: translateX(10px); }
}

/* ---------- Folders (Folders.tsx) ---------- */
/* Folder grid sizing lives in Folders.tsx (it measures itself). */
/* Folder pages (Writing, Resources, Photography, Other outlets) */
@media (max-width: 1199px) {
  ${N("Shelf header")} { padding: 120px 32px 40px !important; }
  ${N("Shelf list")} { padding: 0 32px 120px !important; }
}
@media (max-width: 809px) {
  ${N("Shelf header")} { padding: 64px 20px 32px !important; max-width: 100% !important; }
  ${N("Shelf title")} * { font-size: 40px !important; }
  ${N("Shelf description")} * { font-size: 17px !important; }
  ${N("Shelf list")} { padding: 0 20px 88px !important; grid-template-columns: 1fr !important; max-width: 100% !important; }
  ${N("Shelf list")} ${N("Shelf thumb")} { flex-shrink: 0; }
}


/* Hero: photo on hover over "Gift" (built by setupPhotoHover) */
[data-g-photo] { cursor: default; text-decoration: underline dotted rgba(244, 243, 238, 0.45); text-underline-offset: 4px; }
/* "Gift" invites a hover: dotted underline, a light sweep across the letters, and a "hover me" tag whose pointer is part of the tag.
   The tag steps aside while the photo shows and returns after (28 Nov). */
[data-g-photo="on"] { position: relative; cursor: pointer; text-decoration-color: rgba(244, 243, 238, 0.7);
  background: linear-gradient(100deg, #F4F3EE 42%, #A8E6D9 50%, #F4F3EE 58%) 100% 0 / 250% 100% no-repeat;
  -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; animation: g-gift-sweep 4.5s ease-in-out 1.4s infinite; }
@keyframes g-gift-sweep { 0%, 55% { background-position: 100% 0; } 100% { background-position: 0 0; } }
.g-gift-tag { position: fixed; left: 0; top: 0; transform: translate(-50%, calc(-100% - 10px)); z-index: 40; pointer-events: none; white-space: nowrap;
  font: 500 10px/1 "Geist Mono", monospace; letter-spacing: .08em; text-transform: uppercase; -webkit-text-fill-color: #121211; color: #121211;
  background: #F4F3EE; padding: 6px 9px 6px 10px; border-radius: 999px; box-shadow: 0 6px 18px -6px rgba(0,0,0,.5);
  opacity: 0; animation: g-tag-pulse 4.5s ease-in-out 6s infinite; /* starts after the headline has drawn and there's been time to read */ transition: opacity .25s ease; }
.g-gift-tag::after { content: ""; position: absolute; left: 50%; top: 100%; width: 9px; height: 9px; background: inherit; border-radius: 0 0 2px 0;
  transform: translate(-50%, -55%) rotate(45deg); }
@keyframes g-tag-pulse { 0% { opacity: 0; translate: 0 3px; } 25%, 65% { opacity: 1; translate: 0 0; } 90%, 100% { opacity: 0; translate: 0 -2px; } } /* fades in and out on a loop */
.g-gift-tag.g-seen, .g-gift-tag.g-gone { opacity: 0 !important; animation: none; }
@media (prefers-reduced-motion: reduce) { [data-g-photo="on"] { animation: none; } .g-gift-tag { animation: none; opacity: 1; } }
[data-framer-name^="Hover photo"] { position: absolute !important; width: 1px !important; height: 1px !important; opacity: 0 !important; pointer-events: none !important; overflow: hidden !important; }
#g-photo { position: fixed; z-index: 60; width: 200px; height: 250px; border-radius: 14px; overflow: hidden; pointer-events: none;
  background: #121211; box-shadow: 0 30px 60px -20px rgba(0,0,0,.6), 0 0 0 1px rgba(244,243,238,.12);
  opacity: 0; transform: rotate(-4deg) scale(.86); transform-origin: 0 100%; transition: opacity .22s ease, transform .32s cubic-bezier(.2,.8,.2,1); }
#g-photo.g-on { opacity: 1; transform: rotate(-4deg) scale(1); }
/* Pages with the pixelating hero photo use "Gift" as its trigger instead of the pop-up card */
html[data-g-portrait] #g-photo { display: none !important; }
#g-photo img { display: block; width: 100%; height: 100%; object-fit: cover; }
@media (prefers-reduced-motion: reduce) { #g-photo { transition: opacity .15s ease; transform: rotate(-4deg); } }

/* Nav byline "by GIFT NJOM" pinned under the logo (absolute, so the nav height never changes). It fades and lifts
   away while the nav is the floating pill, and comes back at the top. Opacity + transform only, so it stays smooth. */
${N("Nav (fixed)")} { overflow: visible !important; }
${N("Byline")} { white-space: nowrap; pointer-events: none; transition: opacity .5s ease; }
html[data-g-scrolled] ${N("Byline")} { opacity: 0 !important; }

/* Nav call button: the call icon and the calendar icon ("Book icon") take turns, crossfading with a small turn.
   Both sit in the same spot; the ring shake on the svg keeps running. Reduced motion: call icon only. */
${N("Nav (fixed)")} ${N("Call icon")}, ${N("Nav (fixed)")} ${N("Book icon")} { will-change: opacity, transform; }
@media (prefers-reduced-motion: no-preference) {
  ${N("Nav (fixed)")} ${N("Call icon")} { animation: g-icon-a 8s ${EASE} infinite; }
  ${N("Nav (fixed)")} ${N("Book icon")} { animation: g-icon-b 8s ${EASE} infinite; }
}
@media (prefers-reduced-motion: reduce) { ${N("Nav (fixed)")} ${N("Book icon")} { opacity: 0; } }
@keyframes g-icon-a { 0%, 42% { opacity: 1; transform: none; } 50%, 92% { opacity: 0; transform: scale(.55) rotate(-30deg); } 100% { opacity: 1; transform: none; } }
@keyframes g-icon-b { 0%, 42% { opacity: 0; transform: scale(.55) rotate(30deg); } 50%, 92% { opacity: 1; transform: none; } 100% { opacity: 0; transform: scale(.55) rotate(30deg); } }

/* About statement: every paragraph uses the statement's size (one paragraph had lost its own size in Framer). */
${N("Statement (word reveal on scroll)")} p { font-size: 26px !important; }
@media (max-width: 1199px) { ${N("Statement (word reveal on scroll)")} p { font-size: 24px !important; } }
@media (max-width: 809px) { ${N("Statement (word reveal on scroll)")} p { font-size: 18px !important; } }

/* Nav "Get in touch" button: at rest it shows the label and the swapping call/calendar icon. While the nav is the
   floating pill the label folds away and it becomes the round icon button; the icons keep swapping. */
:is(#main, body) ${N("Nav (fixed)")} ${S("CTA / Email")} > ${N("Email me")} { display: block; max-width: 140px !important; min-width: 0 !important; overflow: hidden; white-space: nowrap;
  transition: max-width 0.7s ${NAVEASE}, opacity 0.45s ease, margin 0.7s ${NAVEASE}; }
${N("Nav (fixed)")} ${S("CTA / Email")} { transition: padding 0.7s ${NAVEASE}, gap 0.7s ${NAVEASE} !important; }
html[data-g-scrolled] :is(#main, body) ${N("Nav (fixed)")} ${S("CTA / Email")} > ${N("Email me")} { max-width: 0 !important; opacity: 0 !important; margin-right: -8px !important; }
html[data-g-scrolled] ${N("Nav (fixed)")} ${S("CTA / Email")} { padding-left: 12px !important; padding-right: 12px !important; }

/* A very light blur band at the top of the screen, behind the floating nav. Only while the nav floats. */
#g-topblur { position: fixed; left: 0; right: 0; top: 0; height: 96px; z-index: 19; pointer-events: none; opacity: 0;
  backdrop-filter: blur(3px); -webkit-backdrop-filter: blur(3px);
  -webkit-mask-image: linear-gradient(to bottom, #000 40%, transparent); mask-image: linear-gradient(to bottom, #000 40%, transparent);
  transition: opacity 0.7s ${NAVEASE}; }
html[data-g-scrolled] #g-topblur { opacity: 1; }
/* 5 Dec: leave the status tags out of the blur band (they have their own glass chips) */
html[data-g-status] #g-topblur { -webkit-mask: linear-gradient(#000, #000) var(--g-hole-x, -999px) var(--g-hole-y, 0) / var(--g-hole-w, 480px) var(--g-hole-h, 0) no-repeat, linear-gradient(to bottom, #000 40%, transparent);
  -webkit-mask-composite: xor; mask: linear-gradient(#000, #000) var(--g-hole-x, -999px) var(--g-hole-y, 0) / var(--g-hole-w, 480px) var(--g-hole-h, 0) no-repeat, linear-gradient(to bottom, #000 40%, transparent); mask-composite: exclude; }
@media (max-width: 809px) { #g-topblur { height: 76px; } }

/* Constellation "Dots" images (top and bottom of Home): slow breathing, a soft band of light that drifts across so
   different stars brighten in turn, and a few pixels of float. The two images run out of step. Off for reduced motion. */
@media (prefers-reduced-motion: no-preference) {
  ${N("Dots")} { -webkit-mask-image: linear-gradient(105deg, rgba(0,0,0,.55) 35%, #000 50%, rgba(0,0,0,.55) 65%); mask-image: linear-gradient(105deg, rgba(0,0,0,.55) 35%, #000 50%, rgba(0,0,0,.55) 65%);
    -webkit-mask-size: 300% 100%; mask-size: 300% 100%;
    animation: g-twinkle 14s linear infinite, g-breathe 7s ease-in-out infinite, g-drift 26s ease-in-out infinite alternate; }
  ${N("Dots")} ~ ${N("Dots")} { animation-delay: -6s, -3.5s, -13s; animation-direction: reverse, normal, alternate-reverse; }
}
@keyframes g-twinkle { from { -webkit-mask-position: 100% 0; mask-position: 100% 0; } to { -webkit-mask-position: -200% 0; mask-position: -200% 0; } }
@keyframes g-breathe { 0%, 100% { opacity: .62; } 50% { opacity: .9; } }
@keyframes g-drift { from { translate: 0 0; } to { translate: 0 -10px; } }

/* ---------- One page margin everywhere ----------
   Desktop (1200px and up): every page uses the same side margin, --g-m = the original 1200px column with 80px padding,
   less 16px each side (Gift, 21 Nov): max(64px, (100vw - 1200px) / 2 + 64px) → 104 / 184 / 424px at 1280 / 1440 / 1920.
   Full-width sections get it as padding, so backgrounds stay full-bleed. Below 1200px the canvas paddings apply.
   The resting nav keeps max-width 100% (not "none") so its width animates to the pill. */
@media (min-width: 1200px) {
  :root { --g-m: 40px; } /* 4 Dec: 120px from both edges (was centred, 184 at 1440) */
  ${N("Page content column")} { max-width: none !important; }
  ${N("Page content column")} > :not([data-framer-name^="Background"]):not(${N("Nav (fixed)")}),
  ${N("Case study page")} > :not([data-framer-name^="Background"]):not(${N("Nav (fixed)")}),
  ${N("Playground / Index")} > :not([data-framer-name^="Background"]):not(${N("Nav (fixed)")}) {
    padding-left: var(--g-m) !important; padding-right: var(--g-m) !important; max-width: none !important;
  }
  html:not([data-g-scrolled]) ${N("Page content column")} > ${N("Nav (fixed)")},
  html:not([data-g-scrolled]) ${N("Case study page")} > ${N("Nav (fixed)")},
  html:not([data-g-scrolled]) ${N("Playground / Index")} > ${N("Nav (fixed)")} {
    padding-left: var(--g-m) !important; padding-right: var(--g-m) !important; max-width: 100% !important;
  }
}

/* ---------- Tablet (810–1199) ---------- */
@media (max-width: 1199px) {
  ${ROW} ${N("Meta")} { width: 220px !important; }
  ${N("Header")} p, ${N("Header")} h1, ${N("Header")} *, ${N("Facts")} * { white-space: normal !important; }
  ${N("Header")} > *, ${N("Header")} > * > * { max-width: 100% !important; }
  ${S("TOC")} { display: none !important; }
  ${N("Body")} > ${N("Main")} { flex: 1 1 100% !important; width: 100% !important; padding: 0 !important; }
  ${N("Main")} > * { width: 100% !important; }
  ${N("Main")} [data-framer-name], ${N("Main")} p, ${N("Main")} h1, ${N("Main")} h2, ${N("Main")} h3 { white-space: normal !important; max-width: 100% !important; }
  ${NEXT}::after { right: 32px; width: 72px; height: 72px; margin-top: -36px; background-size: 28px; }
}

@media (min-width: 810px) and (max-width: 1199px) { html[data-g-scrolled] ${N("Nav (fixed)")} { max-width: var(--g-pill-w, calc(100% - 96px)) !important; } } /* tablet: 16px inside the 32px margins */

/* Home hero on phones: follows its content (no longer stretched to the screen with "More about me" pinned to the bottom). */
@media (max-width: 809px) {
  ${N("Home V2 / Index (dark)")} ${N("01 Hero")} { height: auto !important; min-height: 0 !important; justify-content: flex-start !important; padding-top: 56px !important; }
}
/* Phone hero with the photo (Home B photo version): the hero fills the screen below the nav. The photo takes the space
   between the nav and the text; the text and "More about me" sit at the bottom. */
@media (max-width: 809px) {
  ${N("01 Hero")}:has(> ${N("Hero portrait")}) { display: flex !important; flex-direction: column !important; justify-content: flex-start !important;
    height: calc(100vh - var(--g-nav-h, 70px)) !important; height: calc(100svh - var(--g-nav-h, 70px)) !important; min-height: 0 !important;
    padding-top: 0 !important; padding-bottom: 20px !important; } /* exactly one screen: "More about me" rests on the bottom edge, teasing the page below (28 Nov) */
  ${N("01 Hero")} > ${N("Hero portrait")} { position: relative !important; inset: auto !important; order: -1; flex: 1 1 0 !important;
    width: 100vw !important; max-width: none !important; align-self: flex-start !important; margin-left: calc(50% - 50vw) !important;
    height: auto !important; min-height: 96px !important; margin-bottom: 8px; } /* edge to edge, straight under the nav; takes whatever height is left */
  ${N("01 Hero")} > ${N("Hero portrait")} > * { position: absolute !important; inset: 0 !important; width: 100% !important; height: 100% !important; }
}
/* Desktop: the photo spans the full screen width, from the top of the screen down to just above the status tags (--g-photo-h, set by sizeHeroPhoto) */
@media (min-width: 1200px) {
  ${N("01 Hero")} > ${N("Hero portrait")} { left: 0 !important; right: 0 !important; width: 100% !important; transform: none !important;
    top: calc(-1 * var(--g-nav-h, 106px)) !important; height: calc(var(--g-photo-h, 480px) + var(--g-nav-h, 106px)) !important; bottom: auto !important; }
}


/* ---------- Phone (up to 809) ---------- */
@media (max-width: 809px) {
  #main * { max-width: 100%; }
  html[data-g-scrolled] ${N("Nav (fixed)")} { top: 10px !important; max-width: var(--g-pill-w, calc(100% - 56px)) !important; padding: 8px 8px 8px 16px !important; margin-bottom: calc(var(--g-nav-pad, 32px) - 16px) !important; } /* 8px inside the 20px phone margins */
  ${ROW} { padding-top: 22px !important; padding-bottom: 22px !important; gap: 14px !important;
    margin-left: -12px !important; margin-right: -12px !important; padding-left: 12px !important; padding-right: 12px !important; width: calc(100% + 24px) !important; }
  ${ROW}::after { left: 12px; right: 12px; }
  ${ROW} ${N("Name")} { flex: 1 1 auto !important; min-width: 0 !important; }
  ${ROW} ${N("Meta")} { display: none !important; }
  ${ROW} ${N("Num")} { width: 24px !important; flex: 0 0 24px !important; }
  ${N("More work")} { padding-top: 32px !important; }
  ${S("Exp / ")} { flex-wrap: wrap !important; row-gap: 4px !important; }
  ${S("Exp / ")} > :first-child { width: 100% !important; flex: 0 0 100% !important; }
  ${N("05 Contact")} > :first-child, ${N("05 Contact")} > :first-child * { white-space: normal !important; width: 100% !important; }
  ${N("Steps")} { flex-direction: column !important; padding-top: 0 !important; padding-left: 52px !important; gap: 32px !important; }
  ${N("Steps")}::before { left: 15px; right: auto; top: 6px; bottom: 6px; width: 1px; height: auto; }
  ${N("Steps")} > * { width: 100% !important; min-width: 0 !important; }
  ${N("Steps")} > *::before { left: -52px; top: 16px; }
  ${NEXT} > :not(${N("Next accent swatch")}) { max-width: calc(100% - 76px) !important; }
  ${NEXT}::after { top: 80px; margin-top: 0; right: 20px; width: 56px; height: 56px; background-size: 22px; }
}

/* ---------- End of page: from the Contact heading down, the page eases into the colour behind the Contact heading
   (the shader's deep teal), so the bottom never goes black. Eased stops, no visible band. ---------- */
${N("05 Contact")} { background-image: linear-gradient(to bottom, rgba(20, 32, 31, 0) 0%, rgba(20, 32, 31, 0.04) 14%, rgba(20, 32, 31, 0.12) 26%,
  rgba(20, 32, 31, 0.25) 38%, rgba(20, 32, 31, 0.42) 50%, rgba(20, 32, 31, 0.6) 62%, rgba(20, 32, 31, 0.77) 74%, rgba(20, 32, 31, 0.9) 86%, #14201F 100%); }
${N("06 Footer")} { background-color: #14201F; position: relative; }
${N("05 Contact")} { padding-bottom: 192px !important; } /* 9 Dec: socials sit closer to the copyright line */
@media (max-width: 809px) { ${N("05 Contact")} { padding-bottom: 40px !important; } }
/* Footer: a hairline above the copyright and the back-to-top button, inside the content margins */
${N("06 Footer")}::before { content: ""; position: absolute; top: 0; left: var(--g-fl, 0); right: var(--g-fr, 0); height: 1px; background: rgba(244, 243, 238, 0.12); pointer-events: none; }

/* ---------- Contact email: dim until hovered, then lights up one letter at a time (setupEmailFill) ---------- */
.g-ch { opacity: 0.34; transition: opacity 0.3s ease; }
.g-ch.g-on { opacity: 1; }
@media (prefers-reduced-motion: reduce) { .g-ch { transition: none; } }

/* ---------- Texture: grain + vertical grid lines that grow with scroll ---------- */
#g-grain {
  position: fixed; inset: 0; z-index: 40; pointer-events: none; opacity: 0.035;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.62' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  background-size: 260px 260px;
}
/* Signature rails: four hairline tracks; lines 1 and 3 draw down from the top,
   2 and 4 draw up from the bottom, each led by a glowing point. Staggered. */
/* The grid sits behind the content, directly above the shader gradient (JS moves it into the page frame, after the
   shaders). Overlay blending takes each line's colour from what is under it: a lighter tint of the gradient on the dark
   theme, and (through the page-wide invert) a darker tint on the light theme. */
#g-grid { position: fixed !important; inset: 0; z-index: 0 !important; padding: 0 !important; margin: 0 !important; max-width: none !important;
  pointer-events: none; opacity: 1; mix-blend-mode: overlay; --g-ink: 255, 255, 255; }
html:has(${N("Case study page")}) #g-grid { opacity: 0.7; }
/* Each rail is a maze route of straight runs and right-angle turns (new on every visit), drawn in as the page scrolls. */
#g-grid svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
#g-grid path { fill: none; stroke-width: 1; vector-effect: non-scaling-stroke; stroke-linecap: square; stroke-linejoin: miter; }
#g-grid path.g-base { stroke: rgba(var(--g-ink), 0.20); }
#g-grid path.g-draw { stroke: rgba(var(--g-ink), 0.65); }
${LIGHT} #g-grid path.g-base { stroke: rgba(var(--g-ink), 0.22); }
#g-grid s {
  position: absolute; left: 0; top: 0; width: 5px; height: 5px; border-radius: 50%;
  background: rgba(var(--g-ink), 0.6);
  box-shadow: 0 0 6px 1px rgba(var(--g-ink), 0.4), 0 0 22px 5px rgba(var(--g-ink), 0.12);
  offset-anchor: 50% 50%; offset-rotate: 0deg; opacity: 0; /* rides the line's path (offset-path set in JS) */
}
@media (prefers-reduced-motion: no-preference) {
  #g-grid s { animation: g-pulse 2.8s ease-in-out infinite; }
  #g-grid s:nth-of-type(2) { animation-delay: -0.7s; }
  #g-grid s:nth-of-type(3) { animation-delay: -1.4s; }
  #g-grid s:nth-of-type(4) { animation-delay: -2.1s; }
}

/* ==================== 3 Dec redesign, phase 1 ==================== */
/* Nav: split into two glass pills (logo, actions); the middle stays open so the page can breathe */
${N("Nav (fixed)")} > :first-child > *, ${N("Nav (fixed)")} > :last-child { border: 1px solid transparent; border-radius: 32px; box-sizing: border-box;
  transition: background-color .45s ${EASE}, border-color .45s ${EASE}, box-shadow .45s ${EASE}, padding .45s ${EASE}; }
html[data-g-scrolled] ${N("Nav (fixed)")} { background-color: transparent !important; border-color: transparent !important; box-shadow: none !important;
  backdrop-filter: none !important; -webkit-backdrop-filter: none !important; padding: 0 !important; }
html[data-g-scrolled] ${N("Nav (fixed)")} > :first-child > *, html[data-g-scrolled] ${N("Nav (fixed)")} > :last-child {
  background-color: rgba(24, 24, 22, 0.38); border-color: rgba(244, 243, 238, 0.14);
  backdrop-filter: blur(20px) saturate(1.6); -webkit-backdrop-filter: blur(20px) saturate(1.6);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.06); }
html[data-g-scrolled] ${N("Nav (fixed)")} > :first-child > * { padding: 10px 20px !important; box-sizing: content-box !important; }
html[data-g-scrolled] ${N("Nav (fixed)")} > :last-child { padding: 6px !important; }
@media (max-width: 809px) { html[data-g-scrolled] ${N("Nav (fixed)")} > :first-child > * { padding: 8px 14px !important; } html[data-g-scrolled] ${N("Nav (fixed)")} > :last-child { padding: 4px !important; } }

/* Project rows: no numbers, lighter and a little larger, taller, running edge to edge */
${ROW} ${N("Num")} { display: none !important; }
${ROW} ${N("Arrow")} { opacity: 0; transition: opacity .35s ease, transform 0.4s ${EASE} !important; } /* 5 Dec: back, shown on hover */
${ROW}:hover ${N("Arrow")} { opacity: 1; }
@media not all and (hover: hover) and (pointer: fine) { ${ROW} ${N("Arrow")} { opacity: 1; } }
${ROW} ${N("Name")} p { font-weight: 300 !important; font-size: clamp(28px, 3.3vw, 50px) !important; letter-spacing: -0.012em !important; line-height: 1.15 !important; }
${ROW} { width: 100vw !important; max-width: none !important; margin-left: calc(50% - 50vw) !important; margin-right: 0 !important;
  padding-left: calc(50vw - 50% + 40px) !important; padding-right: calc(50vw - 50% + 40px) !important; padding-top: 44px !important; padding-bottom: 44px !important;
  border-radius: 0 !important; isolation: isolate; }
${ROW}::after { left: 0 !important; right: 0 !important; }
${ROW} > *:not(.g-row-px) { position: relative; z-index: 1; }
@media (max-width: 809px) { ${ROW} { padding-top: 24px !important; padding-bottom: 24px !important; padding-left: calc(50vw - 50%) !important; padding-right: calc(50vw - 50%) !important; } }
/* year · industry: appears beside the title on hover (always shown on touch screens) */
.g-row-meta { display: flex; flex-direction: row; flex-wrap: wrap; gap: 4px 14px; margin: 0 0 12px !important; font: 400 11px/1.2 "Geist Mono", ui-monospace, monospace !important;
  letter-spacing: .08em !important; text-transform: uppercase; color: #A3A29C !important;
  opacity: 0; transform: translateY(6px); transition: opacity .45s ${EASE}, transform .55s ${EASE}; }
.g-row-meta b { font-weight: 400; color: #F4F3EE !important; } /* the year first, then the industry */
@media not all and (hover: hover) and (pointer: fine) { .g-row-meta { opacity: 1; transform: none; margin-bottom: 8px !important; } }
/* pixel wash: cubes come in from the top-right corner and settle into a faint, blended surface */
.g-row-px { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 0; mix-blend-mode: screen; }
@media (hover: hover) and (pointer: fine) {
  ${ROW}, ${ROW} * { cursor: none !important; }
  ${ROW}:hover, ${ROW}:focus-visible { background-color: transparent !important; }
  ${ROW}:hover .g-row-meta { opacity: 1; transform: none; transition-delay: .1s; }
}
/* cursor: a rounded "See what we did" chip follows the pointer over projects */
#g-preview { position: fixed; left: 0; top: 0; z-index: 60; pointer-events: none; display: inline-flex; align-items: center; gap: 7px;
  padding: 8px 12px 8px 10px; background: #F4F3EE; color: #121211; white-space: nowrap;
  font: 500 12.5px/1 Outfit, sans-serif; letter-spacing: .01em; box-shadow: 0 14px 40px -12px rgba(0, 0, 0, .55); will-change: transform, opacity; }
#g-preview svg { width: 14px; height: 14px; flex: 0 0 14px; overflow: visible; }
#g-preview .g-lid { transform-box: fill-box; transform-origin: 50% 50%; animation: g-blink 3.6s ease-in-out infinite; }
@keyframes g-blink { 0%, 44%, 52%, 100% { transform: scaleY(1); } 48% { transform: scaleY(0.08); } } /* a quick blink every few seconds */
@media (prefers-reduced-motion: reduce) { #g-preview .g-lid { animation: none; } }
#g-preview b { font-weight: 500; font-size: 15px; line-height: 1; }

/* About becomes the studio: a panel with pixel-torn top and bottom edges; paragraphs alternate left and right; the hero
   behind softens while it is open. */
${N("04 About")} { position: relative !important; }
${N("04 About")} > canvas.g-panel { position: absolute; top: -40px; left: 50%; width: 100vw; height: calc(100% + 40px); /* starts a little above the section, so there is no hard line where it begins */ transform: translateX(-50%); z-index: 0; pointer-events: none; opacity: 0; transition: opacity .6s ease; }
html[data-g-about] ${N("04 About")} > canvas.g-panel { opacity: 1; }
${N("04 About")} > *:not(canvas) { position: relative; z-index: 1; }
html[data-g-about] ${N("04 About")} { padding-top: 224px !important; padding-bottom: 224px !important; } .g-studio { padding: 0 40px; box-sizing: border-box; }
[data-g-studio] { display: none !important; }
.g-studio { display: flex; flex-direction: column; gap: 36px; width: 100%; box-sizing: border-box; margin-top: 40px; }
.g-sp { margin: 0; max-width: 34ch; font: 400 clamp(22px, 2.1vw, 32px)/1.35 Outfit, sans-serif; letter-spacing: -0.01em; color: #F4F3EE; text-wrap: pretty; }
.g-sp-l { align-self: flex-start; text-align: left; }
.g-sp-r { align-self: flex-end; text-align: right; }
.g-sp-cta { font-size: clamp(16px, 1.3vw, 19px); color: #A3A29C; max-width: none; }
.g-sp-cta a { color: inherit; text-decoration: none; padding-bottom: 5px; background: linear-gradient(rgba(244, 243, 238, .3), rgba(244, 243, 238, .3)) 0 100% / 100% 1px no-repeat;
  transition: color .3s ease, background-size .3s ease; } /* one continuous line under the split words */
.g-sp-cta a:hover { color: #F4F3EE; background-image: linear-gradient(#F4F3EE, #F4F3EE); }
.g-aw { display: inline-block; }
@media (max-width: 809px) { .g-studio { gap: 26px; } .g-sp { max-width: 92%; } html[data-g-about] ${N("04 About")} { padding-top: 136px !important; padding-bottom: 136px !important; } .g-studio { padding: 0 4px; } }
${N("01 Hero")} > *:not(${N("About toggle")}) { transition: filter .7s ${EASE}, opacity .7s ${EASE}; }
html[data-g-about] ${N("01 Hero")} > *:not(${N("About toggle")}) { filter: blur(3px); opacity: .6; }
html[data-g-about] .g-gift-tag { opacity: 0 !important; animation: none; }

/* 4 Dec: sharp edges everywhere (buttons, nav pills, status tags, folders, chips) */
*, *::before, *::after { border-radius: 0 !important; }

/* 5 Dec: status tags right of the logo. At rest: side by side on the logo's baseline. Nav floating: stacked (music on top),
   as tall as the logo pill, each on a glass chip so they stay readable over the blur band. (placeStatus sets the variables) */
html[data-g-status] ${N("Status row")} { position: fixed !important; z-index: 21; left: var(--g-st-x, 0); top: var(--g-st-y, 0); transform: translateY(-100%);
  flex-direction: row !important; align-items: center !important; gap: 6px !important; width: auto !important; margin: 0 !important;
  transition: left .45s ${NAVEASE}, top .45s ${NAVEASE}; }
html[data-g-status] ${N("Status row")} > *, html[data-g-status] ${N("Status row")} .g-np { height: 23px !important; min-height: 0 !important; max-height: 23px !important; box-sizing: border-box !important; }
html[data-g-status] ${N("Status row")} { flex-direction: column-reverse !important; align-items: flex-start !important; gap: 4px !important; }
html[data-g-status] ${N("Status row")} > *, html[data-g-status] ${N("Status row")} .g-np {
  height: calc((var(--g-st-h, 52px) - 4px) / 2) !important; max-height: calc((var(--g-st-h, 52px) - 4px) / 2) !important; padding-top: 0 !important; padding-bottom: 0 !important; }
html[data-g-status] ${N("Status row")} > * { background-color: rgba(24, 24, 22, .62) !important; backdrop-filter: blur(16px) saturate(1.4); -webkit-backdrop-filter: blur(16px) saturate(1.4); }
html[data-ginci-theme="light"][data-g-status] ${N("Status row")} > * { background-color: rgba(0, 0, 0, .5) !important; }
html[data-g-status] ${N("Status row")} * { font-size: 10px !important; line-height: 1 !important; }
@media (max-width: 809px) {
  html[data-g-status] ${N("Status row")} > *, html[data-g-status] ${N("Status row")} .g-np { height: 19px !important; max-height: 19px !important; }
  html[data-g-status] ${N("Status row")} { gap: 4px !important; }
}
/* The nav's full-width box no longer swallows the pointer: only the logo and action pills take it (so the music tag hovers). */
${N("Nav (fixed)")} { pointer-events: none !important; }
${N("Nav (fixed)")} > :first-child > *, ${N("Nav (fixed)")} > :last-child { pointer-events: auto !important; }

/* Footer: black on every page, entered through a pixel edge (cubes dissolve the page into it); square button */
${N("06 Footer")} { overflow: visible !important; } /* 8 Dec: keeps the contact section's colour (#14201F), so there is no line where the footer starts */
${N("06 Footer")}::before, ${N("06 Footer")}::after { display: none !important; } /* Framer draws the footer's top border as ::after */
html[data-ginci-theme="light"][data-g-scrolled] ${N("Nav (fixed)")} { background-color: transparent !important; box-shadow: none !important; border-color: transparent !important; }
html[data-ginci-theme="light"][data-g-scrolled] ${N("Nav (fixed)")} > :first-child > *, html[data-ginci-theme="light"][data-g-scrolled] ${N("Nav (fixed)")} > :last-child {
  background-color: rgba(0, 0, 0, 0.42); box-shadow: 0 12px 40px rgba(255, 255, 255, 0.10); }
.g-edge { position: absolute; left: 0; width: 100%; pointer-events: none; display: block; }
.g-edge-up { bottom: calc(100% - 1px); }
${S("Back to top")}, ${S("Back to top")}:hover, ${S("Back to top")}:focus-visible { border-radius: 0 !important; }

/* 4 Dec, batch B: cube band at the top of the page, page-switch cubes, feed-off at the very bottom. */
#g-band { position: absolute; left: 0; top: 0; width: 100%; z-index: 0; pointer-events: none; }
#g-boot { position: fixed; inset: 0; z-index: 9998; pointer-events: none; width: 100vw; height: 100vh; transition: opacity .18s ease-out; }
${N("06 Footer")} > canvas.g-feed { position: absolute; left: 0; bottom: 0; width: 100%; pointer-events: none; }
/* 9 Dec: the interlude sits on the page background. Cube edges at its start and end switch on and off with the scroll;
   the "Shots" heading sits inside, right above the rows. The height follows the content. */
.g-inter { position: relative; flex: none; width: 100vw; margin-left: calc(50% - 50vw); display: flex; flex-direction: column; gap: 48px; box-sizing: border-box;
  padding: 168px 0; isolation: isolate; color: #F4F3EE; }
.g-inter > canvas.g-iedge { position: absolute; left: 0; width: 100%; z-index: 0; pointer-events: none; }
.g-inter > canvas.g-top { top: 0; } .g-inter > canvas.g-bot { bottom: 0; }
.g-inter-link { position: relative; z-index: 1; display: flex; flex-direction: column; gap: 20px;
  overflow: hidden; text-decoration: none; color: inherit; outline-offset: -4px; }
.g-inter-row { display: flex; gap: 16px; width: max-content; height: clamp(150px, 22vh, 230px); animation: g-marq 80s linear infinite; }
.g-inter-row.g-r2 { animation-direction: reverse; animation-duration: 100s; }
.g-inter-row img { height: 100%; width: auto; aspect-ratio: 16 / 10; object-fit: cover; display: block; opacity: .42; filter: saturate(.75);
  transition: opacity .6s ease, filter .6s ease; }
.g-inter-link:hover .g-inter-row img, .g-inter-link:focus-visible .g-inter-row img { opacity: .8; filter: none; }
.g-inter-link:hover .g-inter-row { animation-play-state: paused; }
@keyframes g-marq { from { transform: translateX(0); } to { transform: translateX(-50%); } }
.g-inter-cap { position: absolute; z-index: 3; left: var(--g-m, 24px); bottom: 0; display: flex; flex-direction: column; gap: 8px; padding: 18px 22px 20px; background: #0A0A09; }
.g-inter-cap span { font: 400 11px/1 'Geist Mono', monospace; letter-spacing: .1em; text-transform: uppercase; color: #A3A29C; }
.g-inter-cap p { margin: 0; font: 300 clamp(20px, 1.9vw, 28px)/1.2 Outfit, sans-serif; letter-spacing: -0.01em; color: #F4F3EE; }
.g-inter-cap em { font: 400 13px/1 Outfit, sans-serif; font-style: normal; color: #A3A29C; margin-top: 4px; }
.g-inter-px { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 2; pointer-events: none; } /* 7 Dec: no blend mode (it flipped in the light theme) */
@media (hover: hover) and (pointer: fine) { .g-inter-link, .g-inter-link * { cursor: none !important; } .g-inter-cap em { display: none; } }
@media (max-width: 809px) { .g-inter { padding: 96px 0; gap: 28px; } .g-inter-row { height: 124px; gap: 10px; } .g-inter-link { gap: 10px; } .g-inter-cap { left: 16px; padding: 14px 16px 16px; } }
@media (prefers-reduced-motion: reduce) { .g-inter-row { animation: none; } }
/* Cursor chip shared by the interlude and the folders (same look as the project chip). */
.g-chip { position: fixed; left: 0; top: 0; z-index: 60; pointer-events: none; display: inline-flex; align-items: center; gap: 7px;
  padding: 8px 12px 8px 10px; background: #F4F3EE; color: #121211; white-space: nowrap; font: 500 12.5px/1 Outfit, sans-serif; letter-spacing: .01em;
  box-shadow: 0 14px 40px -12px rgba(0, 0, 0, .55); opacity: 0; transform: translate3d(-200px, -200px, 0) translate(-50%, -50%) scale(.6);
  transition: opacity .3s ease, transform .38s cubic-bezier(.2, .7, .2, 1); will-change: transform, opacity; }
.g-chip.g-on { opacity: 1; }
.g-chip svg { width: 14px; height: 14px; flex: 0 0 14px; overflow: visible; }
.g-chip b { font-weight: 500; font-size: 13px; line-height: 1; }
/* 5 Dec: hero hierarchy: the pixel headline carries the hero (bigger, set on the component), the lede steps back */
${N("01 Hero")} ${N("Lede")} p { font-size: 17px !important; line-height: 1.65 !important; color: #8E8D87 !important; }
${N("01 Hero")} ${N("Lede")} { margin-top: 20px !important; }
@media (max-width: 809px) { ${N("01 Hero")} ${N("Lede")} { margin-top: 34px !important; } }
@media (max-width: 809px) { ${N("01 Hero")} ${N("Lede")} p { font-size: 14.5px !important; line-height: 1.6 !important; } }
/* ---------- 6 Dec ---------- */
/* The status tags are fixed inside the hero: keep the hero above later sections so they stay visible and hoverable. */
html[data-g-status] ${N("01 Hero")} { z-index: 5 !important; }
/* Now playing: a light chip when open or hovered, so the text reads over anything behind it */
.g-np.g-np-open, .g-np:hover { background-color: #F4F3EE !important; border-color: #F4F3EE !important; color: #121211 !important; }
.g-np.g-np-open .g-np-label, .g-np:hover .g-np-label { color: #5C5B57 !important; }
.g-np.g-np-open .g-np-bars i, .g-np:hover .g-np-bars i { background: #1E8A4A !important; }
/* The footer's cube edge passes under the next-project block on case studies */
${NEXT} { position: relative; z-index: 2 !important; } /* the footer is z-index 1 too, and comes later */
/* Section titles: a real heading, not a small label */
${N("Selected work")} p:first-child, ${N("Selected work")} p:first-child *, ${N("Shelf label")} p, ${N("Shelf label")} p *, .g-sec-title {
  font: 400 24px/1.2 Outfit, sans-serif !important; letter-spacing: -0.01em !important; color: #F4F3EE !important; text-transform: none !important; }
@media (max-width: 809px) { ${N("Selected work")} p:first-child, ${N("Selected work")} p:first-child *, ${N("Shelf label")} p, ${N("Shelf label")} p *, .g-sec-title { font-size: 20px !important; } }
${N("03 Shelf")} { padding-top: 120px !important; }
/* Interlude: introduced by a short title, more room around and between the rows, lighter shots */
.g-inter-intro { position: relative; z-index: 1; width: 100%; box-sizing: border-box; align-self: center; display: flex; flex-direction: column; gap: 10px; padding-top: 8px; padding-bottom: 8px; }
.g-inter-intro p { margin: 0; }
.g-inter-sub { font: 300 17px/1.5 Outfit, sans-serif; color: #8E8D87; max-width: 520px; }
.g-inter-all { width: max-content; margin-top: 6px; font: 400 11px/1 'Geist Mono', monospace; letter-spacing: .1em; text-transform: uppercase; color: #A3A29C; text-decoration: none; transition: color .2s ease; }
.g-inter-all:hover, .g-inter-all:focus-visible { color: #F4F3EE; }
@media (max-width: 809px) { .g-inter-sub { font-size: 15px; } }
/* Landing on the home page: cover the screen until the script takes over with the logo (gone after 3s regardless) */
@media (prefers-reduced-motion: no-preference) {
  html:has(${N("01 Hero")}):not([data-g-boot-done]) body::before { content: ""; position: fixed; inset: 0; z-index: 9998; background: #121211; animation: g-boot-safe 0s linear 3s forwards; }
}
@keyframes g-boot-safe { to { visibility: hidden; } }
/* ---------- 7 Dec ---------- */
/* 8 Dec: the background shaders were a fixed 3400px tall and ended partway down the longer page (a hard line above the
   footer). Pinned to the screen instead, so the drifting colours sit behind every section. */
${N("Background shader")}, ${N("Background shader (light)")} { position: absolute !important; top: 0 !important; left: 0 !important; width: 100% !important; height: 100% !important; } /* 11 Dec: scrolls with the page, full page height */
/* Top band: full width on every page (case studies were cut at the page margins) */
#g-band { left: 50% !important; transform: translateX(-50%); }
/* A soft blur behind the nav at all times, so the cubes behind the logo and buttons never fight them */
#g-topblur { opacity: 1 !important; backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); }
/* Case studies: lots of reading, so the moving lines behind are blurred and quieter */
html:has(${N("Case study page")}) #g-grid { filter: blur(2px); opacity: 0.4 !important; }
/* Status tags: shorter and bolder; stacked, they sit centred on the logo pill */
html[data-g-status] ${N("Status row")} > *, html[data-g-status] ${N("Status row")} .g-np { height: 20px !important; max-height: 20px !important; }
html[data-g-status] ${N("Status row")} * { font-weight: 600 !important; }
html[data-g-status] ${N("Status row")} { transform: translateY(calc(-100% - 4px)) !important; }
html[data-g-status] ${N("Status row")} > *, html[data-g-status] ${N("Status row")} .g-np {
  height: calc((var(--g-st-h, 52px) - 12px) / 2) !important; max-height: calc((var(--g-st-h, 52px) - 12px) / 2) !important; }
/* Project rows: the arrow sits in a square, like the next-project arrow at the end of each case study */
${ROW} ${N("Arrow")} { width: 56px !important; height: 56px !important; flex: 0 0 56px !important; display: flex !important; align-items: center !important; justify-content: center !important;
  border: 1.5px solid rgba(244, 243, 238, 0.55); box-sizing: border-box !important; }
${ROW}:hover ${N("Arrow")} { border-color: #F4F3EE; }
@media (max-width: 809px) { ${ROW} ${N("Arrow")} { width: 40px !important; height: 40px !important; flex-basis: 40px !important; } }
/* Studio: the panel runs edge to edge (the section's clipping cut it at the page margins) */
html[data-g-about] ${N("04 About")} { overflow: visible !important; clip-path: inset(-40px -100vw 0 -100vw); }
html[data-g-snap] ${N("04 About")}, html[data-g-snap] ${N("04 About")} *, html[data-g-snap] ${N("01 Hero")} * { transition: none !important; }
/* Contact email: larger, filling the column */
${N("05 Contact")} ${S("Email (")} p, ${N("05 Contact")} ${S("Email (")} p * { font-size: clamp(40px, 10.2vw, 160px) !important; line-height: 1 !important; letter-spacing: -0.04em !important; white-space: nowrap !important; }
/* The same contact block on every other page */
.g-contact { position: relative; z-index: 1; width: 100%; box-sizing: border-box; display: flex; flex-direction: column; padding: 160px var(--g-m, 120px) 152px; color: #F4F3EE;
  background-image: linear-gradient(to bottom, rgba(20, 32, 31, 0) 0%, rgba(20, 32, 31, 0.12) 26%, rgba(20, 32, 31, 0.42) 50%, rgba(20, 32, 31, 0.77) 74%, #14201F 100%); }
.g-contact p { margin: 0; }
.g-contact-label { font: 400 12px/1.3 'Geist Mono', monospace; letter-spacing: .02em; color: #85847E; margin-bottom: 104px !important; }
.g-contact-line { font: 400 24px/1.5 'Nunito', 'Nunito Sans', sans-serif; color: #85847E; margin-bottom: 16px !important; }
.g-contact-email { width: max-content; max-width: 100%; font: 400 clamp(40px, 10.2vw, 160px)/1 Outfit, sans-serif; letter-spacing: -0.04em; color: #F4F3EE; text-decoration: none; white-space: nowrap;
  padding-bottom: 10px; background: linear-gradient(#F4F3EE, #F4F3EE) left bottom / 0 2px no-repeat; transition: background-size .6s ${EASE}; }
.g-contact-email:hover, .g-contact-email:focus-visible { background-size: 100% 2px; outline: none; }
.g-contact-soc { display: flex; flex-wrap: wrap; gap: 12px 32px; margin-top: 104px; font: 400 12px/1.3 'Geist Mono', monospace; letter-spacing: .02em; color: #F4F3EE; }
@media (max-width: 809px) { .g-contact { padding: 72px 20px 40px; } .g-contact-label { margin-bottom: 32px !important; } .g-contact-line { font-size: 17px; } .g-contact-soc { margin-top: 32px; gap: 12px 24px; } }
/* Interlude: shots at full strength under a dim veil; on hover a soft light follows the pointer. No blend modes. */
.g-inter-veil { background: rgba(8, 9, 12, .5) !important; }
.g-inter-row img, .g-inter-link:hover .g-inter-row img, .g-inter-link:focus-visible .g-inter-row img { opacity: 1 !important; filter: none !important; }
${LIGHT} .g-inter-row img, ${LIGHT} .g-inter-link:hover .g-inter-row img, ${LIGHT} .g-inter-link:focus-visible .g-inter-row img { filter: invert(1) hue-rotate(180deg) !important; }
@property --g-r { syntax: "<length>"; inherits: true; initial-value: 0px; }
.g-inter-link { --g-r: 0px; transition: --g-r .6s ${EASE}; }
.g-inter-link:hover, .g-inter-link:focus-visible { --g-r: 820px; } /* 19 Dec: a wider light on hover (was 420px) */
.g-inter-veil { position: absolute; inset: 0; z-index: 2; pointer-events: none; background: rgba(14, 20, 38, .55);
  -webkit-mask-image: radial-gradient(circle var(--g-r) at var(--g-mx, 50%) var(--g-my, 50%), transparent 0%, transparent 38%, #000 100%);
  mask-image: radial-gradient(circle var(--g-r) at var(--g-mx, 50%) var(--g-my, 50%), transparent 0%, transparent 38%, #000 100%); }
@media not all and (hover: hover) and (pointer: fine) { .g-inter-veil { background: rgba(14, 20, 38, .3); } }
/* 19 Dec: the veil stays dark in the light theme (the page inversion was turning it into a white wash) */
${LIGHT} .g-inter-veil { filter: invert(1) hue-rotate(180deg); }
/* ---------- 10 Dec ---------- */
/* Top blur: a soft drip 56px deep (48px on phones) that fades out, no hard bottom edge */
#g-topblur { height: 56px !important; -webkit-mask-image: linear-gradient(to bottom, #000 0%, rgba(0,0,0,.8) 35%, rgba(0,0,0,.35) 70%, transparent 100%) !important;
  mask-image: linear-gradient(to bottom, #000 0%, rgba(0,0,0,.8) 35%, rgba(0,0,0,.35) 70%, transparent 100%) !important; }
html[data-g-status] #g-topblur {
  -webkit-mask: linear-gradient(#000, #000) var(--g-hole-x, -999px) var(--g-hole-y, 0) / var(--g-hole-w, 480px) var(--g-hole-h, 0) no-repeat, linear-gradient(to bottom, #000 0%, rgba(0,0,0,.8) 35%, rgba(0,0,0,.35) 70%, transparent 100%) !important;
  -webkit-mask-composite: xor !important;
  mask: linear-gradient(#000, #000) var(--g-hole-x, -999px) var(--g-hole-y, 0) / var(--g-hole-w, 480px) var(--g-hole-h, 0) no-repeat, linear-gradient(to bottom, #000 0%, rgba(0,0,0,.8) 35%, rgba(0,0,0,.35) 70%, transparent 100%) !important;
  mask-composite: exclude !important; }
@media (max-width: 809px) { #g-topblur { height: 48px !important; } }
/* Depth layer shared by the studio and the interlude: the page shader shows through, darker toward the edges, so the
   section reads as a space you look into rather than a flat fill. The grid lines fade while you are inside one. */
.g-depth { position: absolute; top: 0; bottom: 0; left: 0; width: 100%; z-index: 0; pointer-events: none; display: block;
  background: radial-gradient(60% 50% at 50% 48%, rgba(31, 96, 84, .16), transparent 70%), radial-gradient(130% 100% at 50% 50%, transparent 40%, rgba(5, 7, 8, .62) 100%);
  -webkit-mask-image: linear-gradient(transparent, #000 16%, #000 84%, transparent); mask-image: linear-gradient(transparent, #000 16%, #000 84%, transparent); }
#g-grid { transition: opacity .7s ease; }
html[data-g-deep] #g-grid { opacity: .1 !important; }
html:not([data-g-scrolled]) #g-topblur { opacity: 0 !important; } /* 13 Dec: nothing sits under the nav at the very top */
/* Studio: page shader + depth instead of the navy fill, scroll-stepped cube edges like the interlude */
${N("04 About")} > i.g-depth, ${N("04 About")} > canvas.g-iedge { position: absolute !important; z-index: 0 !important; left: 50% !important; width: 100vw !important; transform: translateX(-50%); pointer-events: none;
  opacity: 0; transition: opacity .6s ease; }
${N("04 About")} > canvas.g-top { top: 0; } ${N("04 About")} > canvas.g-bot { bottom: 0; top: auto; }
html[data-g-about] ${N("04 About")} > i.g-depth, html[data-g-about] ${N("04 About")} > canvas.g-iedge { opacity: 1; }
${N("04 About")} > canvas.g-panel { display: none !important; }
html[data-g-about] ${N("04 About")} { padding-top: 288px !important; padding-bottom: 288px !important; }
.g-studio { gap: 56px; }
.g-sp { font-weight: 300 !important; }
.g-cta { align-self: flex-end; display: flex; flex-direction: column; align-items: flex-end; gap: 14px; text-align: right; margin-top: 24px; }
.g-cta .g-sp { max-width: 26ch; }
.g-cta-sub { margin: 0; max-width: 40ch; font: 300 17px/1.55 Outfit, sans-serif; color: #A3A29C; }
.g-cta-btn { display: inline-flex; align-items: center; gap: 16px; margin-top: 14px; padding: 18px 22px 18px 24px; background: #F4F3EE; color: #121211 !important; text-decoration: none;
  font: 500 15px/1 Outfit, sans-serif; letter-spacing: .01em; transition: background-color .3s ease, gap .35s ${EASE}; }
.g-cta-btn i { font-style: normal; display: inline-grid; place-items: center; width: 28px; height: 28px; background: #121211; color: #F4F3EE; font-size: 14px; transition: transform .35s ${EASE}; }
.g-cta-btn:hover, .g-cta-btn:focus-visible { background: #FFFFFF; gap: 22px; outline: none; }
.g-cta-btn:hover i { transform: translateX(2px); }
@media (max-width: 809px) { html[data-g-about] ${N("04 About")} { padding-top: 168px !important; padding-bottom: 168px !important; } .g-studio { gap: 36px; } .g-cta-sub { font-size: 15px; } .g-cta-btn { padding: 16px 18px 16px 20px; } }
/* Closing the studio: its content fades first, then it folds away without moving what is on screen */
html[data-g-closing] .g-studio, html[data-g-closing] ${N("04 About")} > i.g-depth, html[data-g-closing] ${N("04 About")} > canvas.g-iedge { opacity: 0 !important; transition: opacity .38s ease !important; }
/* Work list: centred titles and year / industry, taller rows; the arrow box is balanced on the left so the centre is true */
${ROW} { padding-top: 72px !important; padding-bottom: 72px !important; }
${ROW} ${N("Arrow")} { display: none !important; } /* 11 Dec: no arrows on the list */
${ROW} ${N("Name")} p { font-weight: 200 !important; } /* 11 Dec: lighter titles */
${ROW} ${N("Name")} p { text-align: center !important; }
.g-row-meta { justify-content: center; }
@media (max-width: 809px) { ${ROW} { padding-top: 34px !important; padding-bottom: 34px !important; }  }
/* Two small shots pop out beside the title on hover */
${ROW} > .g-pops { position: absolute !important; inset: 0; z-index: 2 !important; pointer-events: none; }
.g-pop { position: absolute; left: 0; top: var(--g-py, 50%); width: 232px; aspect-ratio: 16 / 10; object-fit: cover; display: block; border: 1px solid rgba(244, 243, 238, .22);
  box-shadow: 0 18px 36px -12px rgba(0, 0, 0, .65); opacity: 0; transition: opacity .25s ease, transform .5s cubic-bezier(.34, 1.4, .64, 1); }
.g-pop-l { transform: translate(calc(var(--g-pl, 0px) + 48px), -50%) scale(.55) rotate(0deg); }
.g-pop-r { transform: translate(calc(var(--g-pr, 0px) - 48px), -50%) scale(.55) rotate(0deg); }
.g-pops.g-on .g-pop-l { opacity: 1; transform: translate(var(--g-pl, 0px), -64%) scale(1) rotate(-5deg); }
.g-pops.g-on .g-pop-r { opacity: 1; transform: translate(var(--g-pr, 0px), -36%) scale(1) rotate(4deg); transition-delay: .07s; }
${LIGHT} .g-pop { filter: invert(1) hue-rotate(180deg); }
/* The project cursor is just the eye, in a 40px circle */
#g-preview { width: 40px; height: 40px; padding: 0 !important; gap: 0 !important; border-radius: 50% !important; justify-content: center; }
#g-preview svg { width: 18px !important; height: 18px !important; flex: 0 0 18px !important; }
/* Interlude: more air between and along the rows, rows run edge to edge, heading lines up with "Featured work" */
.g-inter { gap: 56px; padding: 168px 0 !important; } /* a page-wide side padding was narrowing the rows */
.g-inter-link { gap: 40px !important; width: 100% !important; max-width: none !important; margin: 0 !important; align-self: stretch !important; padding: 0 !important; }
.g-inter-row { gap: 32px; }
.g-inter-intro { max-width: none !important; align-self: stretch !important; }
@media (max-width: 809px) { .g-inter { gap: 32px; padding: 96px 0 !important; } .g-inter-link { gap: 20px !important; } .g-inter-row { gap: 16px; } }
${N("03 Shelf")} { padding-top: 200px !important; }
@media (max-width: 809px) { ${N("03 Shelf")} { padding-top: 112px !important; } }
/* Contact: a bigger line, with more room above the email */
.g-cl, .g-cl * { font-size: clamp(22px, 2.2vw, 34px) !important; line-height: 1.35 !important; }
.g-cl-last { padding-bottom: 32px !important; }
.g-contact-line { font-size: clamp(22px, 2.2vw, 34px); line-height: 1.35; margin-bottom: 48px !important; }
@media (max-width: 809px) { .g-cl, .g-cl *, .g-contact-line { font-size: 21px !important; } .g-cl-last { padding-bottom: 20px !important; } .g-contact-line { margin-bottom: 28px !important; } }
/* ---------- 13 Dec ---------- */
/* Status tags (Creating, music): filled light on the dark page; the light theme's inversion makes them dark on white */
html[data-g-tags] ${N("Status row")} > *, html[data-g-tags][data-g-scrolled] ${N("Status row")} > *, html[data-ginci-theme="light"][data-g-tags] ${N("Status row")} > *,
html[data-g-tags] ${N("Status row")} .g-np { background-color: #F4F3EE !important; border-color: #F4F3EE !important; backdrop-filter: none !important; -webkit-backdrop-filter: none !important; } /* opaque now: no glass blur */
/* ---------- 14 Dec ---------- */
html[data-g-lock], html[data-g-lock] body { overflow: hidden !important; overscroll-behavior: none !important; }
@media (prefers-reduced-motion: no-preference) { html:has(${N("01 Hero")}):not([data-g-boot-done]) { overflow: hidden !important; } }
#g-band { z-index: 0 !important; } /* case studies too: under the shader, as on the home page */
html ${N("03 Shelf")} { padding-top: 24px !important; gap: 72px !important; }
@media (max-width: 809px) { html ${N("03 Shelf")} { padding-top: 16px !important; gap: 40px !important; } }
.g-top-all { display: none !important; }
html[data-g-tab] .g-all-cta { display: none !important; } /* 19 Dec: not on the Shots tab itself */
.g-all-cta { align-self: center; display: inline-flex; align-items: center; gap: 14px; margin: 56px auto 0; padding: 18px 28px; background: #F4F3EE; color: #121211 !important;
  font: 400 14px/1 'Geist Mono', monospace; letter-spacing: .08em; text-transform: uppercase; text-decoration: none; transition: background-color .25s ease, color .25s ease; }
.g-all-cta i { font-style: normal; transition: transform .3s ${EASE}; }
.g-all-cta:hover, .g-all-cta:focus-visible { background: transparent; color: #F4F3EE !important; outline: 1px solid #F4F3EE; outline-offset: -1px; }
.g-all-cta:hover i { transform: translateX(4px); }
/* Back to top: filled, so it reads on the cubes */
${S("Back to top")} { background-color: #F4F3EE !important; border-color: #F4F3EE !important; }
${S("Back to top")}::after { background-color: #121211 !important; }
${S("Back to top")}:hover, ${S("Back to top")}:focus-visible { background-color: transparent !important; }
${S("Back to top")}:hover::after, ${S("Back to top")}:focus-visible::after { background-color: #F4F3EE !important; }
/* Case studies end at "Next project": no contact block or footer */
${N("Case study page")} > .g-contact, ${N("Case study page")} > ${N("contact")}, ${N("Case study page")} > ${N("06 Footer")}, ${N("Case study page")} > canvas.g-feed { display: none !important; }
/* Back / live-site links: bigger, real buttons */
${N("Crumb title")} a, ${N("Live link")} a, a${N("Crumb title")}, a${N("Live link")} { display: inline-flex !important; align-items: center; padding: 12px 18px !important; border: 1px solid rgba(244, 243, 238, .3) !important; transition: background-color .2s ease; }
${N("Crumb title")} a:hover, ${N("Live link")} a:hover, a${N("Crumb title")}:hover, a${N("Live link")}:hover { background-color: rgba(244, 243, 238, .08); }
${N("Crumb title")} p, ${N("Crumb title")} p *, ${N("Live link")} p, ${N("Live link")} p * { font-size: 14px !important; }
/* Menu button: takes the tags' place once the page scrolls */
/* 15 Dec: the menu. A glass button (the shader shows through) beside the logo: the page you are on, a row of pixels
   that fills as you read down the page, and a 2x2 pixel glyph that folds into an x. It opens a 3x2 grid of tiles that
   build in pixel by pixel; the current page is the filled tile. Same layout on phones, full width. */
#g-fab { all: unset; position: fixed; z-index: 71; left: 50%; bottom: 24px; box-sizing: border-box; display: flex; align-items: center; gap: 12px; padding: 0 0 0 16px; height: 48px;
  background: #F4F3EE; border: 1px solid #F4F3EE; box-shadow: 0 8px 28px rgba(0, 0, 0, .35); /* 19 Dec: solid like the nav's CTA buttons (the light theme inverts it) */
  color: #121211; font: 400 12px/1 'Geist Mono', monospace; letter-spacing: .06em; text-transform: uppercase; cursor: pointer; white-space: nowrap;
  opacity: 0; transform: translate(-50%, 140%); pointer-events: none; transition: opacity .25s ease, transform .5s ${EASE}, background-color .2s ease, border-color .2s ease; }
html[data-g-fab] #g-fab, html[data-g-menu] #g-fab { opacity: 1; transform: translate(-50%, 0); pointer-events: auto; } /* 16 Dec: pops up from the bottom when you scroll back up */
#g-fab:hover, html[data-g-menu] #g-fab { background: #FFFFFF; border-color: #FFFFFF; }
#g-fab:focus-visible { outline: 2px solid #6FD08C; outline-offset: 2px; }
#g-fab i { display: flex; font-style: normal; }
#g-fab svg, #g-fmenu svg { width: 12px; height: 12px; flex: none; shape-rendering: crispEdges; display: block; }
.g-fab-prog { display: flex; gap: 2px; }
.g-fab-prog b { width: 3px; height: 3px; background: rgba(18, 18, 17, .2); transition: background-color .25s ease; }
.g-fab-prog b.g-on { background: #1E8A4A; }
.g-fab-tg { align-self: stretch; align-items: center; justify-content: center; width: 48px; border-left: 1px solid rgba(18, 18, 17, .22); }
.g-fab-tg span { display: grid; grid-template-columns: repeat(3, 3px); gap: 2px; }
#g-fab .g-fab-tg span i { display: block; width: 3px; height: 3px; background: currentColor; transition: opacity .2s ease, transform .35s ${EASE}; }
html[data-g-menu] .g-fab-tg span i:nth-child(2n) { opacity: 0; transform: scale(.2); } /* the 3x3 grid folds down to an x */
#g-fmenu { position: fixed; z-index: 71; box-sizing: border-box; display: grid; grid-template-columns: repeat(3, 116px); overflow: hidden;
  background: rgba(18, 18, 17, .5); -webkit-backdrop-filter: blur(22px) saturate(1.5); backdrop-filter: blur(22px) saturate(1.5); border: 1px solid rgba(244, 243, 238, .16);
  box-shadow: 0 24px 60px rgba(0, 0, 0, .35); opacity: 0; transform: translateY(8px); pointer-events: none; transition: opacity .2s ease, transform .35s ${EASE}; }
#g-fmenu.g-on { opacity: 1; transform: none; pointer-events: auto; }
#g-fmenu .g-fi { all: unset; box-sizing: border-box; position: relative; display: flex; flex-direction: column; justify-content: space-between; height: 96px; padding: 14px; cursor: pointer;
  box-shadow: inset -1px 0 rgba(244, 243, 238, .3), inset 0 -1px rgba(244, 243, 238, .3); color: #F4F3EE; transition: background-color .2s ease, color .2s ease;
  clip-path: inset(0 100% 100% 0); }
#g-fmenu.g-on .g-fi { clip-path: inset(0 0 0 0); transition: clip-path .32s steps(6, end), background-color .2s ease, color .2s ease; transition-delay: calc(var(--i) * 40ms), 0s, 0s; }
#g-fmenu .g-fi span { font: 400 15px/1.1 Outfit, sans-serif; }
#g-fmenu .g-fi kbd { position: absolute; right: 14px; top: 14px; font: 400 10px/1 'Geist Mono', monospace; color: rgba(244, 243, 238, .45); }
#g-fmenu .g-fi svg { width: 16px; height: 16px; transition: transform .3s ${EASE}; }
#g-fmenu .g-fi:hover, #g-fmenu .g-fi:focus-visible { background: rgba(244, 243, 238, .08); }
#g-fmenu .g-fi:hover svg { transform: translateY(-2px); }
#g-fmenu .g-fi[aria-current] { background: #F4F3EE; color: #121211; } #g-fmenu .g-fi[aria-current] kbd { color: rgba(18, 18, 17, .5); }
@media (hover: none) { #g-fmenu .g-fi kbd { display: none; } }
@media (max-width: 809px) {
  #g-fab { font-size: 11px; gap: 10px; padding-left: 12px; } .g-fab-prog { display: none; }
  #g-fab { bottom: 68px; height: 44px; transform: translate(-50%, 260%); } #g-fab .g-fab-tg { width: 44px; } /* 17 Dec: centred, just above the Framer badge */
  html[data-g-fab] #g-fab, html[data-g-menu] #g-fab { transform: translate(-50%, 0); }
  html body #g-topblur, html[data-g-status] body #g-topblur { left: 0 !important; z-index: 4 !important; height: 104px !important; background: rgba(18, 18, 17, .55); backdrop-filter: blur(14px) !important; -webkit-backdrop-filter: blur(14px) !important; -webkit-mask: linear-gradient(#000 0 72%, transparent) !important; mask: linear-gradient(#000 0 72%, transparent) !important; } /* 17 Dec: full-width blur under the floating nav; z 4 keeps it below the hero layer (z 5) that holds the tags */
  #g-fmenu { left: 12px !important; right: 12px; grid-template-columns: repeat(3, 1fr); } #g-fmenu .g-fi { height: 84px; padding: 12px; }
}
@media (prefers-reduced-motion: reduce) { #g-fmenu .g-fi, #g-fmenu.g-on .g-fi { clip-path: none; transition: background-color .2s ease; } }
/* 15 Dec: the logo mark ("gi") in place of the wordmark, sized up to sit with the buttons on the right */
${N("Nav (fixed)")} ${N("Logo art")} { width: 15.6px !important; height: 22px !important; background: #121211; -webkit-mask: url("https://framerusercontent.com/images/I88AT8eURjYMFIBofIok9X11a8s.png") no-repeat -30.5px -17.2px / 77.6px 55.5px; mask: url("https://framerusercontent.com/images/I88AT8eURjYMFIBofIok9X11a8s.png") no-repeat -30.5px -17.2px / 77.6px 55.5px; } /* 19 Dec: dark mark on the light box */
${N("Nav (fixed)")} ${N("Logo art")} > * { opacity: 0 !important; }
${N("Nav (fixed)")} ${N("Logo art")}, ${N("Nav (fixed)")} ${N("Logo art")} * { max-width: none !important; }
html[data-g-scrolled] ${N("Nav (fixed)")} ${N("Logo art")} { width: 14.2px !important; height: 20px !important; -webkit-mask-position: -27.8px -15.7px; -webkit-mask-size: 70.6px 50.4px; mask-position: -27.8px -15.7px; mask-size: 70.6px 50.4px; }
/* 19 Dec: the logo sits on a light box like the CTA buttons on the right (dark box, light mark in the light theme) */
html body ${N("Nav (fixed)")} > :first-child > *, html[data-g-scrolled] body ${N("Nav (fixed)")} > :first-child > * { background-color: #F4F3EE !important; border: 1px solid #F4F3EE !important; border-radius: 0 !important;
  padding: 8px 12px !important; box-sizing: content-box !important; backdrop-filter: none !important; -webkit-backdrop-filter: none !important; box-shadow: none !important; }
html[data-g-scrolled] body ${N("Nav (fixed)")} > :first-child > * { padding: 7px 11px !important; }
@media (max-width: 809px) { html body ${N("Nav (fixed)")} > :first-child > * { padding: 7px 10px !important; } html[data-g-scrolled] body ${N("Nav (fixed)")} > :first-child > * { padding: 6px 9px !important; } }
/* 15 Dec: the next-project cube hover spans the whole block, under the arrow too */
${NEXT} > canvas.g-inter-px { left: 0 !important; right: 0 !important; width: 100% !important; max-width: none !important; margin: 0 !important; }
/* ---------- 18 Dec: phones ---------- */
@media (max-width: 809px) {
  /* 20 Dec: the mark on phones too, a touch smaller than desktop */
  html ${N("Nav (fixed)")} ${N("Logo art")} { width: 14.2px !important; height: 20px !important; -webkit-mask-position: -27.8px -15.7px; -webkit-mask-size: 70.6px 50.4px; mask-position: -27.8px -15.7px; mask-size: 70.6px 50.4px; }
  html[data-g-scrolled] ${N("Nav (fixed)")} ${N("Logo art")} { width: 12.8px !important; height: 18px !important; -webkit-mask-position: -25px -14.1px; -webkit-mask-size: 63.5px 45.4px; mask-position: -25px -14.1px; mask-size: 63.5px 45.4px; }
  /* pixel icons: the same 12x12 grid as the menu */
  /* 22 Dec: phones use the same icons as the web (no pixel versions) */
}
.g-pxi { display: none; }
@media (hover: none) {
  /* cards: rise into place as they come on screen, press in on tap */
  .g-fcard { opacity: 0; transform: translateY(36px) rotate(-1.5deg) scale(.97); transition: opacity .6s ease, transform .9s ${EASE}; }
  .g-fcard:nth-child(even) { transform: translateY(36px) rotate(1.5deg) scale(.97); }
  .g-fcard.g-tin { opacity: 1; transform: none; }
  .g-fcard:active, .g-shot:active, ${ROW}:active, .g-all-cta:active, #g-fmenu .g-fi:active { transform: scale(.96) !important; transition: transform .12s ease !important; }
  /* project rows: the one in the middle of the screen lights up and shows its cover; the others step back */
  ${ROW} { transition: opacity .4s ease; }
  html[data-g-rowfocus] ${ROW}:not(.g-focus) { opacity: .38; }
  ${ROW} { flex-wrap: wrap !important; }
  ${ROW} .g-pm { flex: 0 0 100%; order: 99; display: flex; justify-content: center; height: 0; overflow: hidden; pointer-events: none; transition: height .55s ${EASE}; }
  ${ROW} .g-pm img { width: 208px; aspect-ratio: 16 / 10; object-fit: cover; margin-top: 18px; border: 1px solid rgba(244, 243, 238, .22);
    opacity: 0; transform: translateY(-14px) rotate(-3deg) scale(.92); transition: opacity .35s ease, transform .6s ${EASE}; }
  ${ROW}.g-focus .g-pm { height: 158px; }
  ${ROW}.g-focus .g-pm img { opacity: 1; transform: rotate(-2deg); }
  ${LIGHT} ${ROW} .g-pm img { filter: invert(1) hue-rotate(180deg); }
}
@media (hover: none) and (prefers-reduced-motion: reduce) { .g-fcard, .g-fcard:nth-child(even) { opacity: 1; transform: none; transition: none; } ${ROW} .g-pm, ${ROW} .g-pm img { transition: none; } }
/* 15 Dec: case-study links: no box, just a bigger label */
${N("Crumb title")} a, ${N("Live link")} a, a${N("Crumb title")}, a${N("Live link")} { padding: 6px 0 !important; border: 0 !important; background: none !important; gap: 0; }
${N("Crumb title")} a:hover, ${N("Live link")} a:hover { background: none !important; }
${N("Crumb title")} p, ${N("Crumb title")} p *, ${N("Live link")} p, ${N("Live link")} p * { font-size: 14px !important; text-decoration: none !important; letter-spacing: .02em !important; }
/* 13 Dec: Chromium ignores the cut-out mask under backdrop-filter, so the blur strip simply starts right of the logo + tags */
html[data-g-status] #g-topblur { left: var(--g-hole-w, 0px) !important; right: 0 !important; width: auto !important;
  -webkit-mask: linear-gradient(to bottom, #000 0%, rgba(0,0,0,.8) 35%, rgba(0,0,0,.35) 70%, transparent 100%) !important; mask: linear-gradient(to bottom, #000 0%, rgba(0,0,0,.8) 35%, rgba(0,0,0,.35) 70%, transparent 100%) !important; -webkit-mask-composite: source-over !important; mask-composite: add !important; }
html[data-g-tags] ${N("Status row")} > * p, html[data-g-tags] ${N("Status row")} > * p *, html[data-g-tags] ${N("Status row")} .g-np, html[data-g-tags] ${N("Status row")} .g-np-text { color: #121211 !important; }
html[data-g-tags] ${N("Status row")} .g-np-label { color: #5C5B57 !important; }
html[data-g-tags] ${N("Status row")} .g-np-bars i { background: #1E8A4A !important; }
/* Menu: the logo opens it; a small "+" on the logo's corner says so */
.g-logo-menu { position: relative; cursor: pointer; }
.g-menu-mark { position: absolute; right: -5px; bottom: -5px; width: 11px; height: 11px; background: #F4F3EE; pointer-events: none; z-index: 2; }
.g-menu-mark::before, .g-menu-mark::after { content: ""; position: absolute; left: 50%; top: 50%; width: 7px; height: 1.5px; background: #121211; transform: translate(-50%, -50%); transition: transform .3s ${EASE}; }
.g-menu-mark::after { transform: translate(-50%, -50%) rotate(90deg); }
html[data-g-menu] .g-menu-mark::before { transform: translate(-50%, -50%) rotate(45deg); } html[data-g-menu] .g-menu-mark::after { transform: translate(-50%, -50%) rotate(135deg); }
#g-menu { position: fixed; z-index: 70; min-width: 248px; padding: 6px; box-sizing: border-box; background: rgba(18, 18, 17, .94); border: 1px solid rgba(244, 243, 238, .18);
  backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); box-shadow: 0 24px 48px -16px rgba(0, 0, 0, .6);
  opacity: 0; transform: translateY(-6px); pointer-events: none; transition: opacity .22s ease, transform .3s ${EASE}; }
#g-menu.g-on { opacity: 1; transform: none; pointer-events: auto; }
.g-menu-head { margin: 0; padding: 10px 12px 6px; font: 400 10px/1 'Geist Mono', monospace; letter-spacing: .12em; text-transform: uppercase; color: #85847E; }
.g-mi { all: unset; box-sizing: border-box; display: flex; width: 100%; align-items: center; justify-content: space-between; gap: 24px; padding: 12px; cursor: pointer; font: 400 18px/1 Outfit, sans-serif; color: #F4F3EE; transition: background-color .2s ease; }
.g-mi kbd { font: 400 11px/1 'Geist Mono', monospace; color: #85847E; border: 1px solid rgba(244, 243, 238, .18); padding: 4px 6px; transition: color .2s ease; }
.g-mi:hover, .g-mi:focus-visible { background: rgba(244, 243, 238, .08); } .g-mi:hover kbd, .g-mi:focus-visible kbd { color: #F4F3EE; }
@media (hover: none) { .g-mi kbd { display: none; } }
/* ---------- 11 Dec ---------- */
#g-grid { position: absolute !important; inset: 0 !important; } /* scrolls with the page */
canvas.g-break { position: absolute !important; top: 0 !important; left: 50% !important; width: 100vw !important; height: 100% !important; transform: translateX(-50%); z-index: 0 !important; pointer-events: none; }
${N("04 About")} > canvas.g-break { opacity: 0; transition: opacity .6s ease; }
html[data-g-about] ${N("04 About")} > canvas.g-break { opacity: 1; }
html[data-g-closing] ${N("04 About")} > canvas.g-break { opacity: 0 !important; transition: opacity .38s ease !important; }
.g-inter { padding: 416px 0 !important; } /* 13 Dec: more room between the cube edges and the content */
@media (max-width: 809px) { .g-inter { padding: 224px 0 !important; } }
html[data-g-about] ${N("04 About")} { padding-top: 392px !important; padding-bottom: 360px !important; } /* 13 Dec: more room above the first paragraph */
@media (max-width: 809px) { html[data-g-about] ${N("04 About")} { padding-top: 216px !important; padding-bottom: 200px !important; } }
/* ---------- 21 Dec ---------- */
/* Accent shimmer follows the colourway too */
html[data-g-pal="1"] [data-g-photo="on"] { background-image: linear-gradient(100deg, #F4F3EE 42%, #BEB4FC 50%, #F4F3EE 58%); }
html[data-g-pal="2"] [data-g-photo="on"] { background-image: linear-gradient(100deg, #F4F3EE 42%, #ACECA8 50%, #F4F3EE 58%); }
html[data-g-pal="3"] [data-g-photo="on"] { background-image: linear-gradient(100deg, #F4F3EE 42%, #FCBE9E 50%, #F4F3EE 58%); }
/* A wider mark (x1.35 across) */
html body ${N("Nav (fixed)")} ${N("Logo art")} { width: 21px !important; height: 22px !important; -webkit-mask-position: -41.2px -17.2px; -webkit-mask-size: 104.8px 55.5px; mask-position: -41.2px -17.2px; mask-size: 104.8px 55.5px; }
html[data-g-scrolled] body ${N("Nav (fixed)")} ${N("Logo art")} { width: 19.2px !important; height: 20px !important; -webkit-mask-position: -37.5px -15.7px; -webkit-mask-size: 95.3px 50.4px; mask-position: -37.5px -15.7px; mask-size: 95.3px 50.4px; }
html body ${N("Nav (fixed)")} > :first-child > * { padding: 8px 10px !important; } html[data-g-scrolled] body ${N("Nav (fixed)")} > :first-child > * { padding: 7px 9px !important; }
@media (max-width: 809px) {
  html body ${N("Nav (fixed)")} ${N("Logo art")} { width: 19.2px !important; height: 20px !important; -webkit-mask-position: -37.5px -15.7px; -webkit-mask-size: 95.3px 50.4px; mask-position: -37.5px -15.7px; mask-size: 95.3px 50.4px; }
  html[data-g-scrolled] body ${N("Nav (fixed)")} ${N("Logo art")} { width: 17.3px !important; height: 18px !important; -webkit-mask-position: -33.75px -14.1px; -webkit-mask-size: 85.7px 45.4px; mask-position: -33.75px -14.1px; mask-size: 85.7px 45.4px; }
  html body ${N("Nav (fixed)")} > :first-child > * { padding: 7px 8px !important; } html[data-g-scrolled] body ${N("Nav (fixed)")} > :first-child > * { padding: 6px 7px !important; }
}
/* No "Creating" tag: the music tag sits beside the logo box, exactly as tall, top and bottom aligned */
html[data-g-status] ${N("Status row")} > ${N("Status")} { display: none !important; }
html[data-g-status] ${N("Status row")} { flex-direction: row !important; align-items: stretch !important; transform: translateY(-100%) !important;
  transition: left .45s ${NAVEASE}, top .45s ${NAVEASE}, opacity .35s ease !important; }
html[data-g-status] ${N("Status row")} > *, html[data-g-status][data-g-tags] ${N("Status row")} > * { height: var(--g-st-h, 40px) !important; max-height: var(--g-st-h, 40px) !important; min-height: 0 !important;
  padding: 0 !important; background: transparent !important; border-color: transparent !important; }
html[data-g-status] ${N("Status row")} .g-np, html[data-g-tags][data-g-status] ${N("Status row")} .g-np { height: var(--g-st-h, 40px) !important; max-height: var(--g-st-h, 40px) !important; min-height: 0 !important;
  min-width: var(--g-st-h, 40px); padding: 0 calc(var(--g-st-h, 40px) / 2 - 5px) !important; gap: 10px; border-radius: 0;
  background-color: rgba(244, 243, 238, .08) !important; border: 1px solid rgba(244, 243, 238, .22) !important; color: #F4F3EE !important;
  backdrop-filter: blur(12px) !important; -webkit-backdrop-filter: blur(12px) !important; opacity: .7;
  transition: max-width .4s ${EASE}, padding .4s ${EASE}, background-color .25s ease, border-color .25s ease, color .25s ease, opacity .25s ease !important; }
html[data-g-status] ${N("Status row")} .g-np:not(.g-np-open) { max-width: var(--g-st-h, 40px) !important; }
html[data-g-status] ${N("Status row")} .g-np * { font-size: 12px !important; color: inherit; }
html[data-g-status] ${N("Status row")} .g-np .g-np-label { color: #85847E !important; }
html[data-g-status] ${N("Status row")} .g-np-bars { width: 10px; flex-basis: 10px; height: 13px; gap: 2px; }
html[data-g-status] ${N("Status row")} .g-np:hover, html[data-g-status] ${N("Status row")} .g-np.g-np-open, html[data-g-status] ${N("Status row")} .g-np:focus-visible {
  background-color: #F4F3EE !important; border-color: #F4F3EE !important; color: #121211 !important; opacity: 1; }
/* Scrolled: the music stays, a little quieter */
html[data-g-scrolled][data-g-status] ${N("Status row")} { opacity: .75; }
html[data-g-scrolled][data-g-status] ${N("Status row")}:hover, html[data-g-scrolled][data-g-status] ${N("Status row")}:has(.g-np-open) { opacity: 1; }
/* Theme switch: a secondary action. Faded at rest, the active theme on light; hovering fills the outline and background */
.g-pill { background: rgba(244, 243, 238, .05); border: 1px solid rgba(244, 243, 238, .16); opacity: .74; backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
  transition: background-color .25s ease, border-color .25s ease, opacity .25s ease; }
.g-pill:hover, .g-pill:focus-within { background: rgba(244, 243, 238, .16); border-color: rgba(244, 243, 238, .6); opacity: 1; }
html body .g-pill .g-pill-btn[aria-checked="true"] { background: #F4F3EE !important; color: #121211 !important; }
html body .g-pill .g-pill-btn[aria-checked="false"] { background: transparent !important; color: rgba(244, 243, 238, .8) !important; }
html body .g-pill .g-pill-btn[aria-checked="false"]:hover { color: #F4F3EE !important; }
.g-pill .g-pill-btn:focus-visible { outline-color: #F4F3EE; }
/* Studio: the page breaks into space (21 Dec). More room under the button, a little narrower, the music tag stays put */
${N("04 About")} > canvas.g-space, html[data-g-closing] ${N("04 About")} > canvas.g-space { opacity: 1 !important; transition: none !important; }
html[data-g-about] ${N("04 About")} { margin-top: 120px !important; }
@media (max-width: 809px) { html[data-g-about] ${N("04 About")} { margin-top: 72px !important; } }
@media (prefers-reduced-motion: no-preference) {
  ${N("04 About")} { transition: max-height 0.6s ${EASE}, opacity 0.45s ease, padding 0.6s ${EASE}, margin 0.6s ${EASE}, visibility 0s linear 0s !important; }
  html:not([data-g-about]) ${N("04 About")} { transition: max-height 0.5s ${EASE}, opacity 0.25s ease, padding 0.5s ${EASE}, margin 0.5s ${EASE}, visibility 0s linear 0.5s !important; }
}
html body .g-studio { padding: 0 80px; } @media (max-width: 809px) { html body .g-studio { padding: 0 28px; } }
html[data-g-about] ${N("01 Hero")} > *:has(${N("Status row")}) { filter: none !important; opacity: 1 !important; }
html[data-g-about] ${N("01 Hero")} > *:has(${N("Status row")}) > *:not(:has(${N("Status row")})),
html[data-g-about] ${N("01 Hero")} *:has(> ${N("Status row")}) > *:not(${N("Status row")}) { filter: blur(3px); opacity: .6; }
html[data-g-about][data-g-fab]:not([data-g-menu]) #g-fab { opacity: .28 !important; transition: opacity .35s ease, transform .45s ${EASE} !important; }
html[data-g-about][data-g-fab]:not([data-g-menu]) #g-fab:hover, html[data-g-about][data-g-fab] #g-fab:focus-visible { opacity: 1 !important; }
/* 21 Dec: home Shots stage + preview (same look as the Shots canvas on /work) */
.g-modal { position: fixed; inset: 0; z-index: 9990; display: flex; align-items: center; justify-content: center; padding: 80px 20px 96px; box-sizing: border-box;
  background: rgba(10,10,9,.82); -webkit-backdrop-filter: blur(14px); backdrop-filter: blur(14px); animation: g-mfade .25s ease; }
@keyframes g-mfade { from { opacity: 0; } }
.g-modal figure { margin: 0; max-width: min(1200px, 100%); max-height: 100%; display: flex; flex-direction: column; gap: 14px; animation: g-mrise .45s cubic-bezier(.2,.7,.2,1); }
@keyframes g-mrise { from { opacity: 0; transform: translateY(16px) scale(.98); } }
.g-modal img { display: block; max-width: 100%; max-height: calc(100svh - 240px); object-fit: contain; margin: 0 auto; background: #fff; }
.g-modal figcaption { display: flex; justify-content: space-between; align-items: center; gap: 16px; font: 400 12px/1.3 "Geist Mono", ui-monospace, monospace; letter-spacing: .04em; text-transform: uppercase; color: #A3A29C; }
.g-modal figcaption b { font-weight: 400; color: #F4F3EE; margin-right: 12px; }
.g-modal figcaption a { color: #121211; background: #F4F3EE; padding: 12px 16px; text-decoration: none; white-space: nowrap; }
.g-mbtn { all: unset; position: fixed; top: 20px; width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; cursor: pointer; color: #F4F3EE; border: 1px solid rgba(244,243,238,.25); font: 400 18px/1 "Geist Mono", monospace; }
.g-mbtn:hover, .g-mbtn:focus-visible { background: #F4F3EE; color: #121211; }
.g-mx { right: 20px; } /* 19 Dec: close at the top, previous and next at the bottom */
.g-cv { position: relative; width: 100vw; margin-left: calc(50% - 50vw); overflow: hidden; touch-action: none; cursor: grab; user-select: none; -webkit-user-select: none; outline: none; -webkit-tap-highlight-color: transparent; }
.g-cv.g-drag { cursor: grabbing; }
.g-cv:focus-visible { box-shadow: inset 0 0 0 2px rgba(244,243,238,.5); }
.g-ct { position: absolute; left: 0; top: 0; width: var(--tw); height: var(--th); will-change: transform; }
.g-ct-b { position: absolute; inset: 0; border-radius: 10px; overflow: hidden; background: rgba(244,243,238,.05); border: 1px solid rgba(244,243,238,.08); box-sizing: border-box;
  transition: transform .45s cubic-bezier(.2,.7,.2,1), opacity .6s ease, border-color .3s ease, box-shadow .45s ease; }
.g-ct img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; object-position: var(--p, 50% 20%); transform-origin: var(--p, 50% 20%);
  transform: scale(var(--z, 1)); transition: transform .9s cubic-bezier(.2,.7,.2,1), opacity .4s ease; pointer-events: none; -webkit-user-drag: none; }
.g-ct img:not([data-ok]) { opacity: 0; }
.g-ct-cap { position: absolute; left: 0; right: 0; bottom: 0; display: flex; justify-content: space-between; align-items: flex-end; gap: 8px; padding: 32px 12px 12px;
  background: linear-gradient(rgba(10,10,9,0), rgba(10,10,9,.85)); font: 400 10px/1.35 "Geist Mono", ui-monospace, monospace; letter-spacing: .06em; text-transform: uppercase; color: #C9C8C2;
  opacity: 0; transform: translateY(10px); transition: opacity .3s ease, transform .45s cubic-bezier(.2,.7,.2,1); }
.g-ct-cap b { display: block; font-weight: 400; color: #F4F3EE; }
.g-ct-cap i { font-style: normal; width: 26px; height: 26px; flex: none; display: grid; place-items: center; background: #F4F3EE; color: #121211; font-size: 13px; }
@media (hover: hover) and (pointer: fine) {
  .g-cv:not(.g-drag) .g-ct:hover .g-ct-b { transform: translateY(-4px) scale(1.02); border-color: rgba(244,243,238,.24); box-shadow: 0 24px 48px -20px rgba(0,0,0,.6); }
  .g-cv:not(.g-drag) .g-ct:hover img { transform: scale(calc(var(--z, 1) * 1.06)); }
  .g-cv:not(.g-drag) .g-ct:hover .g-ct-cap { opacity: 1; transform: none; }
}
@media (hover: none) { .g-ct-cap { opacity: 1; transform: none; padding: 22px 8px 8px; font-size: 9px; } .g-ct-cap i { display: none; } }
.g-ct.g-press .g-ct-b { transform: scale(.96); transition-duration: .14s; }
.g-ct.g-new .g-ct-b { opacity: 0; transform: translateY(14px) scale(.94); }
.g-cv-hint { position: absolute; z-index: 2; top: 16px; left: 50%; transform: translateX(-50%); display: flex; align-items: center; gap: 10px; padding: 9px 14px; pointer-events: none;
  background: rgba(18,18,17,.72); -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px); border: 1px solid rgba(244,243,238,.16); color: #F4F3EE;
  font: 400 10px/1 "Geist Mono", ui-monospace, monospace; letter-spacing: .08em; text-transform: uppercase; white-space: nowrap; transition: opacity .5s ease, transform .5s cubic-bezier(.2,.7,.2,1); }
.g-cv-hint svg { width: 12px; height: 12px; shape-rendering: crispEdges; animation: g-nudge 1.6s ease-in-out infinite; }
@keyframes g-nudge { 0%, 100% { transform: translateX(-2px); } 50% { transform: translateX(2px); } }
.g-cv.g-moved .g-cv-hint { opacity: 0; transform: translate(-50%, -8px); }
html[data-ginci-theme="light"] .g-ct-b { background: rgba(244,243,238,.1); border-color: rgba(244,243,238,.14); }
/* the preview */
.g-modal { padding: 64px 16px 100px; background: rgba(10,10,9,.86); }
.g-modal.g-out { animation: g-mout .22s ease forwards; }
@keyframes g-mout { to { opacity: 0; } }
.g-modal figure { width: min(1100px, 100%); max-height: none; animation: none; gap: 16px; touch-action: pan-y; }
.g-mimg { position: relative; width: 100%; height: min(72vh, calc(100svh - 240px)); }
.g-mimg img { position: absolute; inset: 0; width: 100%; height: 100%; max-height: none; object-fit: contain; background: none; transition: opacity .35s ease; }
.g-mimg img.g-hi:not([data-ok]) { opacity: 0; }
.g-mimg.g-l { animation: g-ml .4s cubic-bezier(.2,.7,.2,1); } .g-mimg.g-r { animation: g-mr .4s cubic-bezier(.2,.7,.2,1); }
@keyframes g-ml { from { opacity: 0; transform: translateX(-36px); } } @keyframes g-mr { from { opacity: 0; transform: translateX(36px); } }
.g-mbar { position: fixed; left: 50%; bottom: 28px; transform: translateX(-50%); display: flex; align-items: center; gap: 4px; padding: 4px; background: rgba(18,18,17,.8); border: 1px solid rgba(244,243,238,.18); }
.g-mbar .g-mbtn { position: static; border: 0; background: none; }
.g-mbar .g-mbtn:active, .g-mx:active { transform: scale(.92); }
.g-mcount { min-width: 64px; text-align: center; font: 400 11px/1 "Geist Mono", ui-monospace, monospace; letter-spacing: .08em; color: #A3A29C; }
.g-mbtn { transition: background-color .2s ease, color .2s ease, transform .15s ease; }
@media (max-width: 809px) { .g-modal { padding: 64px 12px 96px; } .g-modal figcaption { flex-direction: column; align-items: flex-start; } .g-mimg { height: min(62vh, calc(100svh - 280px)); } }
@media (prefers-reduced-motion: reduce) { .g-ct-b, .g-ct img, .g-ct-cap { transition: none; } .g-mimg.g-l, .g-mimg.g-r { animation: none; } .g-cv-hint svg { animation: none; } }
.g-inter-intro { align-items: center !important; text-align: center; }
.g-inter-intro .g-sec-title { text-align: center; } .g-inter-all { display: none !important; }
.g-inter { padding: calc(var(--g-e, 216px) + 64px) 0 calc(var(--g-e, 216px) + 24px) !important; gap: 40px !important; }
@media (max-width: 809px) { .g-inter { padding: calc(var(--g-e, 200px) + 40px) 0 calc(var(--g-e, 200px) + 16px) !important; gap: 28px !important; } }
.g-sv { position: relative; z-index: 1; width: 100% !important; margin-left: 0 !important; }
.g-sv-blur { position: absolute; z-index: 2; left: 0; right: 0; top: 0; height: 26%; pointer-events: none; -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px);
  -webkit-mask: linear-gradient(#000 20%, transparent); mask: linear-gradient(#000 20%, transparent); }
.g-sv-blur.g-b { top: auto; bottom: 0; height: 14%; -webkit-mask: linear-gradient(transparent, #000 80%); mask: linear-gradient(transparent, #000 80%); }
.g-sv .g-cv-hint { top: auto; bottom: 20px; z-index: 3; }
.g-all-cta { margin-top: 120px !important; } @media (max-width: 809px) { .g-all-cta { margin-top: 80px !important; } }
/* 21 Dec: project rows. The title steps back a little while its shots pop out beside it (scroll on phones, hover on desktop);
   the other rows fade while one is hovered */
${ROW} ${N("Name")} p { transition: transform .5s ${EASE}, opacity .4s ease; transform-origin: 50% 50%; }
@media (hover: hover) and (pointer: fine) {
  ${ROW} { transition: opacity .35s ease !important; }
  ${N("Work list")}:has(${ROW}:hover) ${ROW}:not(:hover) { opacity: .4; }
  ${ROW}:hover ${N("Name")} p { transform: scale(.93); }
}
@media (hover: none) {
  ${ROW} ${N("Name")} p { font-size: 24px !important; font-weight: 400 !important; letter-spacing: -0.01em !important; }
  ${ROW}.g-focus ${N("Name")} p { transform: scale(.9); }
  ${ROW} { position: relative !important; overflow: visible !important; }
  ${ROW} ${N("Name")} { position: relative; z-index: 3; }
  html body ${ROW} .g-pm { position: absolute; inset: 0; z-index: 2; height: auto !important; overflow: visible; display: block; flex: none; order: 0; }
  html body ${ROW} .g-pm img { position: absolute; top: 50%; width: 116px; margin: 0; aspect-ratio: 16 / 10; object-fit: cover; border: 1px solid rgba(244, 243, 238, .22);
    box-shadow: 0 18px 36px -16px rgba(0, 0, 0, .7); opacity: 0; transition: opacity .35s ease, transform .6s ${EASE}; }
  html body ${ROW} .g-pm .g-pm-l { left: 8px; transform: translate(-10px, -50%) rotate(0deg) scale(.6); }
  html body ${ROW} .g-pm .g-pm-r { right: 8px; transform: translate(10px, -50%) rotate(0deg) scale(.6); }
  html body ${ROW}.g-focus .g-pm img { opacity: 1; }
  html body ${ROW}.g-focus .g-pm .g-pm-l { transform: translate(0, -78%) rotate(-7deg) scale(1); }
  html body ${ROW}.g-focus .g-pm .g-pm-r { transform: translate(0, -22%) rotate(6deg) scale(1); transition-delay: .08s; }
}
@media (hover: none) and (prefers-reduced-motion: reduce) { ${ROW} ${N("Name")} p { transform: none !important; } }
/* 22 Dec: the home Shots view pins; cubes over a blur cover its top and bottom, the shots run on beneath (no fill) */
.g-inter.g-sx { padding: 0 !important; display: block !important; gap: 0 !important; height: 250vh; height: 250svh; }
.g-sx-pin { position: sticky; top: 0; height: 100vh; height: 100svh; overflow: hidden; --g-r: 0px; transition: --g-r .6s ${EASE}; }
@media (hover: hover) and (pointer: fine) { .g-sx-pin:hover { --g-r: 820px; } }
.g-sx .g-sv { position: absolute !important; inset: 0; height: auto !important; width: 100% !important; margin: 0 !important; touch-action: pan-y; }
.g-sx .g-inter-veil { z-index: 2; }
.g-sx-cover { position: absolute; left: 0; right: 0; z-index: 3; height: calc(var(--g-e, 216px) * 1.4); pointer-events: none; }
.g-sx-cover::before { content: ""; position: absolute; inset: 0; background: rgba(18, 18, 17, .32); -webkit-backdrop-filter: blur(16px); backdrop-filter: blur(16px);
  -webkit-mask: linear-gradient(#000 40%, transparent); mask: linear-gradient(#000 40%, transparent); }
.g-sx-cover.g-t { top: 0; } .g-sx-cover.g-b { bottom: 0; }
.g-sx-cover.g-b::before { -webkit-mask: linear-gradient(transparent, #000 60%); mask: linear-gradient(transparent, #000 60%); }
.g-sx-band { position: absolute; left: 0; width: 100%; } .g-sx-cover.g-t .g-sx-band { top: 0; } .g-sx-cover.g-b .g-sx-band { bottom: 0; }
html body .g-sx .g-inter-intro { position: absolute; z-index: 4; left: 0; right: 0; top: calc(var(--g-e, 216px) * 0.5); padding: 0 24px !important; max-width: none !important; pointer-events: none; }
.g-sx .g-cv-hint { position: absolute; z-index: 4; top: auto; bottom: calc(var(--g-e, 216px) * 0.4); }
.g-sx .g-ct-b { border-radius: 16px; padding: 8px; background: rgba(244, 243, 238, .06); border: 1px solid rgba(244, 243, 238, .1); }
.g-sx .g-ct img { inset: 8px; width: calc(100% - 16px); height: calc(100% - 16px); border-radius: 10px; object-fit: cover; }
.g-sx .g-ct-cap { left: 8px; right: 8px; bottom: 8px; border-radius: 0 0 10px 10px; }
@media (max-width: 809px) { .g-sx .g-ct-b { border-radius: 12px; padding: 6px; } .g-sx .g-ct img { inset: 6px; width: calc(100% - 12px); height: calc(100% - 12px); border-radius: 8px; } .g-sx .g-ct-cap { left: 6px; right: 6px; bottom: 6px; } }
/* More from me: room to breathe after the shots */
html body ${N("03 Shelf")} { padding-top: 144px !important; } @media (max-width: 809px) { html body ${N("03 Shelf")} { padding-top: 96px !important; } }
/* 22 Dec: page-wide side padding must never reach the pixel canvases (it squeezed the top band in from the edges on case studies) */
html body #g-band, html body canvas.g-break, html body canvas.g-feed, html body canvas.g-inter-px, html body canvas.g-row-px, html body canvas.g-sx-band, html body #g-boot { padding: 0 !important; border: 0 !important; }
/* ---------- 22 Dec: nav ---------- */
/* The mark, bolder: the same shape drawn five times a fraction of a pixel apart */
html body ${N("Nav (fixed)")} ${N("Logo art")} { width: 21px !important; height: 22px !important; -webkit-mask-image: url("https://framerusercontent.com/images/I88AT8eURjYMFIBofIok9X11a8s.png"), url("https://framerusercontent.com/images/I88AT8eURjYMFIBofIok9X11a8s.png"), url("https://framerusercontent.com/images/I88AT8eURjYMFIBofIok9X11a8s.png"), url("https://framerusercontent.com/images/I88AT8eURjYMFIBofIok9X11a8s.png"), url("https://framerusercontent.com/images/I88AT8eURjYMFIBofIok9X11a8s.png"); mask-image: url("https://framerusercontent.com/images/I88AT8eURjYMFIBofIok9X11a8s.png"), url("https://framerusercontent.com/images/I88AT8eURjYMFIBofIok9X11a8s.png"), url("https://framerusercontent.com/images/I88AT8eURjYMFIBofIok9X11a8s.png"), url("https://framerusercontent.com/images/I88AT8eURjYMFIBofIok9X11a8s.png"), url("https://framerusercontent.com/images/I88AT8eURjYMFIBofIok9X11a8s.png"); -webkit-mask-repeat: no-repeat; mask-repeat: no-repeat; -webkit-mask-position: -41.20px -17.20px, -41.95px -17.20px, -40.45px -17.20px, -41.20px -17.95px, -41.20px -16.45px; mask-position: -41.20px -17.20px, -41.95px -17.20px, -40.45px -17.20px, -41.20px -17.95px, -41.20px -16.45px; -webkit-mask-size: 104.8px 55.5px; mask-size: 104.8px 55.5px; }
html[data-g-scrolled] body ${N("Nav (fixed)")} ${N("Logo art")} { width: 19.2px !important; height: 20px !important; -webkit-mask-image: url("https://framerusercontent.com/images/I88AT8eURjYMFIBofIok9X11a8s.png"), url("https://framerusercontent.com/images/I88AT8eURjYMFIBofIok9X11a8s.png"), url("https://framerusercontent.com/images/I88AT8eURjYMFIBofIok9X11a8s.png"), url("https://framerusercontent.com/images/I88AT8eURjYMFIBofIok9X11a8s.png"), url("https://framerusercontent.com/images/I88AT8eURjYMFIBofIok9X11a8s.png"); mask-image: url("https://framerusercontent.com/images/I88AT8eURjYMFIBofIok9X11a8s.png"), url("https://framerusercontent.com/images/I88AT8eURjYMFIBofIok9X11a8s.png"), url("https://framerusercontent.com/images/I88AT8eURjYMFIBofIok9X11a8s.png"), url("https://framerusercontent.com/images/I88AT8eURjYMFIBofIok9X11a8s.png"), url("https://framerusercontent.com/images/I88AT8eURjYMFIBofIok9X11a8s.png"); -webkit-mask-repeat: no-repeat; mask-repeat: no-repeat; -webkit-mask-position: -37.50px -15.70px, -38.20px -15.70px, -36.80px -15.70px, -37.50px -16.40px, -37.50px -15.00px; mask-position: -37.50px -15.70px, -38.20px -15.70px, -36.80px -15.70px, -37.50px -16.40px, -37.50px -15.00px; -webkit-mask-size: 95.3px 50.4px; mask-size: 95.3px 50.4px; }
html body ${N("Nav (fixed)")} > :first-child > * { width: auto !important; min-width: 0 !important; max-width: none !important; }
html body ${N("Nav (fixed)")} > :first-child > * > * { flex: none !important; }
/* Smaller top buttons: 36px on desktop, 32px on phones */
html body ${N("Nav (fixed)")} > :first-child > * { padding: 6px 10px !important; } html[data-g-scrolled] body ${N("Nav (fixed)")} > :first-child > * { padding: 7px 9px !important; }
html body .g-pill.g-pill-one { width: 36px !important; height: 36px !important; padding: 0 !important; color: #F4F3EE !important; }
.g-pill-one .g-pill-ic { display: grid; place-items: center; animation: g-pill-in .32s cubic-bezier(.2,.7,.2,1); }
@keyframes g-pill-in { from { transform: rotate(-90deg) scale(.4); opacity: 0 } to { transform: none; opacity: 1 } }
.g-pill-one:focus-visible { outline: 2px solid #F4F3EE; outline-offset: 2px; }
/* 23 Dec: the theme button is a solid chip like the other nav buttons; a tap presses it and a ring pulses out so the switch is felt */
html body .g-pill.g-pill-one { background: #F4F3EE !important; border-color: #F4F3EE !important; color: #121211 !important; opacity: 1 !important; backdrop-filter: none !important; -webkit-backdrop-filter: none !important;
  position: relative; transition: transform .2s ${EASE}, background-color .25s ease !important; }
html body .g-pill.g-pill-one:hover { background: #FFFFFF !important; }
html body .g-pill.g-pill-one:active { transform: scale(.9); }
.g-pill-one .g-pill-ic::after { content: ""; position: absolute; inset: -1px; border-radius: inherit; border: 2px solid #F4F3EE; pointer-events: none; animation: g-pill-ring .6s ${EASE} forwards; }
@keyframes g-pill-ring { from { transform: scale(1); opacity: .9 } to { transform: scale(1.5); opacity: 0 } }
@media (prefers-reduced-motion: reduce) { .g-pill-one .g-pill-ic, .g-pill-one .g-pill-ic::after { animation: none; } }
html body ${N("Nav (fixed)")} ${S("CTA")} { height: 36px !important; min-height: 0 !important; box-sizing: border-box !important; }
@media (max-width: 809px) {
  html body ${N("Nav (fixed)")} ${N("Logo art")} { width: 19.2px !important; height: 20px !important; -webkit-mask-image: url("https://framerusercontent.com/images/I88AT8eURjYMFIBofIok9X11a8s.png"), url("https://framerusercontent.com/images/I88AT8eURjYMFIBofIok9X11a8s.png"), url("https://framerusercontent.com/images/I88AT8eURjYMFIBofIok9X11a8s.png"), url("https://framerusercontent.com/images/I88AT8eURjYMFIBofIok9X11a8s.png"), url("https://framerusercontent.com/images/I88AT8eURjYMFIBofIok9X11a8s.png"); mask-image: url("https://framerusercontent.com/images/I88AT8eURjYMFIBofIok9X11a8s.png"), url("https://framerusercontent.com/images/I88AT8eURjYMFIBofIok9X11a8s.png"), url("https://framerusercontent.com/images/I88AT8eURjYMFIBofIok9X11a8s.png"), url("https://framerusercontent.com/images/I88AT8eURjYMFIBofIok9X11a8s.png"), url("https://framerusercontent.com/images/I88AT8eURjYMFIBofIok9X11a8s.png"); -webkit-mask-repeat: no-repeat; mask-repeat: no-repeat; -webkit-mask-position: -37.50px -15.70px, -38.15px -15.70px, -36.85px -15.70px, -37.50px -16.35px, -37.50px -15.05px; mask-position: -37.50px -15.70px, -38.15px -15.70px, -36.85px -15.70px, -37.50px -16.35px, -37.50px -15.05px; -webkit-mask-size: 95.3px 50.4px; mask-size: 95.3px 50.4px; }
  html[data-g-scrolled] body ${N("Nav (fixed)")} ${N("Logo art")} { width: 17.3px !important; height: 18px !important; -webkit-mask-image: url("https://framerusercontent.com/images/I88AT8eURjYMFIBofIok9X11a8s.png"), url("https://framerusercontent.com/images/I88AT8eURjYMFIBofIok9X11a8s.png"), url("https://framerusercontent.com/images/I88AT8eURjYMFIBofIok9X11a8s.png"), url("https://framerusercontent.com/images/I88AT8eURjYMFIBofIok9X11a8s.png"), url("https://framerusercontent.com/images/I88AT8eURjYMFIBofIok9X11a8s.png"); mask-image: url("https://framerusercontent.com/images/I88AT8eURjYMFIBofIok9X11a8s.png"), url("https://framerusercontent.com/images/I88AT8eURjYMFIBofIok9X11a8s.png"), url("https://framerusercontent.com/images/I88AT8eURjYMFIBofIok9X11a8s.png"), url("https://framerusercontent.com/images/I88AT8eURjYMFIBofIok9X11a8s.png"), url("https://framerusercontent.com/images/I88AT8eURjYMFIBofIok9X11a8s.png"); -webkit-mask-repeat: no-repeat; mask-repeat: no-repeat; -webkit-mask-position: -33.75px -14.10px, -34.35px -14.10px, -33.15px -14.10px, -33.75px -14.70px, -33.75px -13.50px; mask-position: -33.75px -14.10px, -34.35px -14.10px, -33.15px -14.10px, -33.75px -14.70px, -33.75px -13.50px; -webkit-mask-size: 85.7px 45.4px; mask-size: 85.7px 45.4px; }
  html body ${N("Nav (fixed)")} > :first-child > * { padding: 5px 8px !important; } html[data-g-scrolled] body ${N("Nav (fixed)")} > :first-child > * { padding: 6px 8px !important; }
  html body .g-pill.g-pill-one { width: 32px !important; height: 32px !important; }
  html body .g-pill svg { width: 14px !important; height: 14px !important; }
  html body ${N("Nav (fixed)")} ${S("CTA")} { width: 32px !important; height: 32px !important; padding: 0 !important; justify-content: center !important; align-items: center !important; }
}
/* The menu button: the label, then the 3x3 grid, which now tracks how far down the page you are (green as you go) */
.g-fab-prog { display: none !important; }
#g-fab .g-fab-tg span i { background: rgba(18, 18, 17, .22) !important; transition: background-color .25s ease, opacity .2s ease, transform .35s ${EASE} !important; }
#g-fab .g-fab-tg span i.g-on { background: #1E8A4A !important; }
html[data-g-menu] #g-fab .g-fab-tg span i { background: #121211 !important; }
/* 22 Dec: menu button = progress grid + section label. The grid leads (it is the trigger and the scroll tracker), no divider, no icon */
html body #g-fab { height: 40px; gap: 10px; padding: 0 16px 0 12px; } html body #g-fab .g-fab-ic { display: none !important; }
html body #g-fab .g-fab-tg { order: -1; width: auto; border-left: 0; }
html body #g-fab .g-fab-tg span { grid-template-columns: repeat(3, 4px); gap: 2px; }
html body #g-fab .g-fab-tg span i { width: 4px; height: 4px; }
html body #g-fab .g-fab-l { white-space: nowrap; overflow: visible; }
@media (max-width: 809px) { html body #g-fab { height: 36px; padding: 0 14px 0 11px; gap: 9px; } }
/* 22 Dec: the music tag on pages without the home Status row (built by placeSolo) */
#g-np-solo { position: fixed; z-index: 70; display: inline-flex; align-items: center; gap: 10px; box-sizing: border-box; height: var(--g-solo-h, 36px); min-width: var(--g-solo-h, 36px);
  max-width: var(--g-solo-h, 36px); padding: 0 calc(var(--g-solo-h, 36px) / 2 - 6px); overflow: hidden; white-space: nowrap; cursor: pointer; -webkit-tap-highlight-color: transparent;
  font: 400 12px/1.3 "Geist Mono", ui-monospace, monospace; letter-spacing: .02em; color: #F4F3EE; background: rgba(244, 243, 238, .08); border: 1px solid rgba(244, 243, 238, .22);
  backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); opacity: .7; transition: max-width .4s ${EASE}, top .3s ${EASE}, left .3s ${EASE}, height .3s ${EASE}, background-color .25s ease, border-color .25s ease, color .25s ease, opacity .25s ease; }
#g-np-solo.g-np-open { max-width: min(320px, calc(100vw - 120px)); }
#g-np-solo:hover, #g-np-solo.g-np-open, #g-np-solo:focus-visible { background: #F4F3EE; border-color: #F4F3EE; color: #121211; opacity: 1; outline: none; }
#g-np-solo .g-np-bars { display: inline-flex; gap: 2px; align-items: flex-end; justify-content: center; width: 10px; height: 13px; flex: 0 0 10px; }
#g-np-solo .g-np-bars i { width: 2px; height: 40%; background: #1E8A4A; animation: g-np-bar 1s ease-in-out infinite; }
#g-np-solo .g-np-bars i:nth-child(2) { animation-delay: -.3s; } #g-np-solo .g-np-bars i:nth-child(3) { animation-delay: -.6s; }
@keyframes g-np-bar { 0%,100% { height: 30%; } 50% { height: 100%; } }
#g-np-solo .g-np-more { opacity: 0; transition: opacity .2s ease; } #g-np-solo.g-np-open .g-np-more { opacity: 1; transition-delay: .12s; }
@media (prefers-reduced-motion: reduce) { #g-np-solo .g-np-bars i { animation: none; } }
/* 23 Dec: on the see-through music tag the bars are white; they turn green when it is opened (tap or hover) */
html body .g-np:not(.g-np-open):not(:hover):not(:focus-visible) .g-np-bars i { background: #F4F3EE !important; }
html body .g-np.g-np-open .g-np-bars i, html body .g-np:hover .g-np-bars i, html body .g-np:focus-visible .g-np-bars i { background: #1E8A4A !important; }
/* 23 Dec: Work page Shots run edge to edge, no fades; cards get a frame and room to breathe */
html body .g-shots-cv .g-cv { width: 100vw !important; max-width: none !important; margin-left: calc(50% - 50vw) !important; } /* 24 Dec: a page-wide max-width cut the canvas short on the right */
.g-shots-cv .g-ct-b { border-radius: 14px; padding: 7px; background: rgba(244, 243, 238, .06); border: 1px solid rgba(244, 243, 238, .1); }
.g-shots-cv .g-ct img { inset: 7px; width: calc(100% - 14px); height: calc(100% - 14px); border-radius: 9px; }
.g-shots-cv .g-ct-cap { left: 7px; right: 7px; bottom: 7px; border-radius: 0 0 9px 9px; }
/* 23 Dec: home Shots on phones: no blur over the shots, shallower edges, just a soft shade behind the heading */
@media (max-width: 809px) {
  .g-sx-cover { height: calc(var(--g-e, 216px) * .75); }
  .g-sx-cover::before { -webkit-backdrop-filter: none !important; backdrop-filter: none !important; background: linear-gradient(rgba(18, 18, 17, .55), rgba(18, 18, 17, 0)) !important; }
  .g-sx-cover.g-b::before { background: none !important; }
}
/* 24 Dec: no vignette over the Shots section: the pointer veil and the dark edge depth are off */
.g-sx .g-inter-veil, .g-sx .g-depth { display: none !important; }
/* 24 Dec: the nav logo is the "ginci designs" wordmark again (the mark masks are switched off) */
html body ${N("Nav (fixed)")} ${N("Logo art")}, html[data-g-scrolled] body ${N("Nav (fixed)")} ${N("Logo art")} { -webkit-mask: none !important; mask: none !important; background: none !important; width: 52px !important; height: 26px !important; }
html body ${N("Nav (fixed)")} ${N("Logo art")} > * { opacity: 1 !important; }
html body ${N("Nav (fixed)")} ${N("Logo art")} img { object-fit: contain !important; filter: brightness(0) !important; } /* dark on the light logo box (the light theme flips both) */
@media (max-width: 809px) {
  html body ${N("Nav (fixed)")} ${N("Logo art")} { width: 44px !important; height: 22px !important; }
  html[data-g-scrolled] body ${N("Nav (fixed)")} ${N("Logo art")} { width: 44px !important; height: 22px !important; } /* 20 Dec: no shrink on scroll */
}
/* 24 Dec: music tag hovered or open: a glass background, white bars and text */
html body .g-np:hover, html body .g-np.g-np-open, html body .g-np:focus-visible,
html[data-g-status] ${N("Status row")} .g-np:hover, html[data-g-status] ${N("Status row")} .g-np.g-np-open, html[data-g-status] ${N("Status row")} .g-np:focus-visible {
  background-color: rgba(244, 243, 238, .16) !important; border-color: rgba(244, 243, 238, .5) !important; color: #F4F3EE !important; opacity: 1 !important; }
html body .g-np.g-np-open .g-np-bars i, html body .g-np:hover .g-np-bars i, html body .g-np:focus-visible .g-np-bars i { background: #F4F3EE !important; }
html body .g-np.g-np-open .g-np-label, html body .g-np:hover .g-np-label { color: #B5B4AE !important; }
/* 25 Dec: phone Shots (home): heading, two swipe rails, footer link */
.g-sxm { display: block !important; padding: 96px 0 72px !important; height: auto !important; }
.g-sxm-head { padding: 0 20px 24px; } .g-sxm-head .g-inter-sub { margin-top: 8px; font-size: 14px; line-height: 1.5; color: #A3A29C; }
.g-sxm-rail { display: flex; gap: 12px; overflow-x: auto; overflow-y: hidden; padding: 0 20px; scroll-padding: 0 20px; scroll-snap-type: x mandatory; -webkit-overflow-scrolling: touch;
  scrollbar-width: none; overscroll-behavior-x: contain; touch-action: pan-x pan-y; }
.g-sxm-rail::-webkit-scrollbar { display: none; }
.g-sxm-rail + .g-sxm-rail { margin-top: 12px; }
.g-sxm-card { all: unset; position: relative; flex: none; box-sizing: border-box; scroll-snap-align: start; padding: 6px; border-radius: 12px; overflow: hidden; cursor: pointer;
  background: rgba(244, 243, 238, .06); border: 1px solid rgba(244, 243, 238, .1); -webkit-tap-highlight-color: transparent; transition: transform .25s ${EASE}; }
.g-sxm-card:active { transform: scale(.97); }
.g-sxm-card:focus-visible { outline: 2px solid #F4F3EE; outline-offset: 2px; }
.g-sxm-card img { display: block; width: 100%; height: 100%; object-fit: cover; border-radius: 8px; opacity: 0; transition: opacity .4s ease; }
.g-sxm-card img[data-ok] { opacity: 1; }
.g-sxm-cap { position: absolute; left: 6px; right: 6px; bottom: 6px; padding: 24px 10px 9px; border-radius: 0 0 8px 8px; background: linear-gradient(rgba(10, 10, 9, 0), rgba(10, 10, 9, .8));
  font: 400 10px/1.35 "Geist Mono", ui-monospace, monospace; letter-spacing: .06em; text-transform: uppercase; color: #C9C8C2; text-align: left; }
.g-sxm-cap b { display: block; font-weight: 400; color: #F4F3EE; }
.g-sxm-foot { display: flex; justify-content: space-between; align-items: center; padding: 20px 20px 0; font: 400 11px/1.3 "Geist Mono", ui-monospace, monospace; letter-spacing: .06em; text-transform: uppercase; color: #85847E; }
html body .g-sgrid-cap, html body .g-sgrid-cap *, html body .g-sxm-cap, html body .g-sxm-cap * { font-size: 9px !important; line-height: 1.35 !important; letter-spacing: .06em !important; font-family: "Geist Mono", ui-monospace, monospace !important; }
html body .g-sxm-foot, html body .g-sxm-foot * { font-size: 11px !important; }
html body .g-sxm-foot .g-inter-all { display: inline-block !important; position: static !important; color: #F4F3EE !important; margin: 0 !important; }
/* 26 Dec: the phone Shots grid runs the full width of the screen, edge to edge */
html body .g-shots-cv .g-sgrid { width: 100vw !important; max-width: none !important; margin-left: calc(50% - 50vw) !important; box-sizing: border-box; padding: 8px 8px 24px !important; gap: 8px !important; }
html body .g-shots-cv .g-sgrid-col { gap: 8px !important; }
/* 26 Dec: project rows pop a single mockup, on alternating sides */
html body ${ROW} .g-pm .g-pm-r { display: none !important; }
html body ${ROW}.g-pm-alt .g-pm .g-pm-l { display: none !important; } html body ${ROW}.g-pm-alt .g-pm .g-pm-r { display: block !important; }
@media (max-width: 809px) {
  html body ${ROW} .g-pm img { width: 88px !important; } html body ${ROW} .g-pm .g-pm-l { left: 36px !important; } html body ${ROW} .g-pm .g-pm-r { right: 36px !important; } /* 21 Dec: in from the page margin, inside the screen edge (was cut off once tilted) */
  html body ${ROW}.g-focus .g-pm .g-pm-l { transform: translate(0, -50%) rotate(-6deg) scale(1); }
  html body ${ROW}.g-focus .g-pm .g-pm-r { transform: translate(0, -50%) rotate(6deg) scale(1); transition-delay: 0s; }
}
/* 20 Dec: the studio as "How we work": centred, one screen tall, cube glyphs that build as it opens */
html[data-g-about] body ${N("04 About")} { padding-top: 104px !important; padding-bottom: 72px !important; }
html body .g-studio.g-st2 { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 0; margin: 0 auto; padding: 0 40px; max-width: 1040px; }
.g-st2 .g-st-h { margin: 0; font: 400 clamp(26px, 2.6vw, 36px)/1.15 Outfit, sans-serif; letter-spacing: -0.02em; color: #F4F3EE; }
.g-st-line { display: flex; justify-content: center; gap: 3px; margin: 28px 0 32px; }
.g-st-line i { width: 6px; height: 6px; background: rgba(244, 243, 238, .16); }
.g-st-run .g-st-line i { animation: g-st-fill .3s var(--d) both; }
@keyframes g-st-fill { from { background: rgba(244, 243, 238, .16); } to { background: #6FD08C; } }
.g-st-steps { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 32px; width: 100%; }
.g-st-step { display: flex; flex-direction: column; align-items: center; gap: 10px; }
.g-st-gl { display: grid; grid-template-columns: repeat(5, 7px); gap: 2px; margin-bottom: 6px; }
.g-st-gl i { width: 7px; height: 7px; }
.g-st-gl i.on { background: rgba(244, 243, 238, .88); }
.g-st-run .g-st-gl i.on { animation: g-st-cube .34s var(--d) both; }
@keyframes g-st-cube { 0% { opacity: 0; transform: scale(.3); } 60% { opacity: 1; transform: scale(1.15); } 100% { opacity: 1; transform: none; } }
.g-st-step b { font: 400 12px/1.3 "Geist Mono", ui-monospace, monospace; letter-spacing: .1em; text-transform: uppercase; color: #F4F3EE; }
.g-st-d { max-width: 24ch; font: 400 15px/1.5 Outfit, sans-serif; color: #A3A29C; text-wrap: pretty; }
html body .g-st2 .g-cta { align-self: center !important; margin-top: 48px !important; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 0; }
html body .g-st2 .g-cta .g-sp { max-width: 30ch; font-size: clamp(20px, 1.8vw, 26px) !important; text-align: center; }
html body .g-st2 .g-cta-sub { margin: 10px 0 20px !important; max-width: 46ch; font-size: 14px !important; text-align: center; }
@media (max-width: 809px) {
  html[data-g-about] body ${N("04 About")} { padding-top: 84px !important; padding-bottom: 40px !important; }
  html body .g-studio.g-st2 { padding: 0 20px; }
  .g-st-line { margin: 18px 0 22px; } .g-st-line i { width: 5px; height: 5px; }
  .g-st-steps { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 22px 14px; }
  .g-st-step { gap: 6px; } .g-st-gl { grid-template-columns: repeat(5, 5px); margin-bottom: 4px; } .g-st-gl i { width: 5px; height: 5px; }
  .g-st-step b { font-size: 11px; } .g-st-d { font-size: 13px; line-height: 1.4; }
  html body .g-st2 .g-cta { margin-top: 28px !important; }
  html body .g-st2 .g-cta .g-sp { font-size: 19px !important; } html body .g-st2 .g-cta-sub { font-size: 13px !important; margin: 8px 0 14px !important; }
  html body .g-st2 .g-cta-btn { padding: 13px 16px 13px 18px !important; margin-top: 0 !important; }
}
/* short phones (375x667 and the like): tighter, and the CTA's sub line steps aside so the button clears the menu */
@media (max-width: 809px) and (max-height: 760px) {
  html[data-g-about] body ${N("04 About")} { padding-top: 72px !important; padding-bottom: 96px !important; }
  .g-st2 .g-st-h { font-size: 24px; } .g-st-line { margin: 12px 0 16px; } .g-st-steps { gap: 14px 12px; }
  .g-st-d { font-size: 12.5px; } html body .g-st2 .g-cta { margin-top: 18px !important; } html body .g-st2 .g-cta-sub { display: none !important; }
  html body .g-st2 .g-cta .g-sp { font-size: 18px !important; margin-bottom: 12px !important; }
}
@media (prefers-reduced-motion: reduce) { .g-st-run .g-st-gl i.on, .g-st-run .g-st-line i { animation: none; } .g-st-line i { background: #6FD08C; } }
/* 20 Dec: the logo morph. Word: the wordmark (above). Morph: the box narrows to the symbol's width while the cells move.
   Mark: the symbol, the exact MARK_PNG crop (aspect 423:595, not stretched), as tall as the wordmark */
html body ${N("Nav (fixed)")} ${N("Logo art")} { position: relative !important; overflow: visible !important; transition: width .85s cubic-bezier(.65, 0, .35, 1) .22s, height .3s ease, background-color .22s ease !important; }
html[data-g-logo="morph"] body ${N("Nav (fixed)")} ${N("Logo art")} img, html[data-g-logo="unmorph"] body ${N("Nav (fixed)")} ${N("Logo art")} img, html[data-g-logo="mark"] body ${N("Nav (fixed)")} ${N("Logo art")} img { opacity: 0 !important; } /* unmorph: back to the wordmark, box at the wordmark width */
html[data-g-logo="morph"] body ${N("Nav (fixed)")} ${N("Logo art")} { width: 18.48px !important; }
.g-lmorph { position: absolute !important; left: 0; top: 0; pointer-events: none; z-index: 2; max-width: none !important; }
html[data-g-logo="mark"] body ${N("Nav (fixed)")} ${N("Logo art")} { width: 18.48px !important; height: 26px !important; background: #121211 !important; -webkit-mask: url("${MARK_BOLD}") no-repeat center / 100% 100% !important; mask: url("${MARK_BOLD}") no-repeat center / 100% 100% !important; }
@media (max-width: 809px) {
  html[data-g-logo="morph"] body ${N("Nav (fixed)")} ${N("Logo art")} { width: 15.64px !important; }
  html[data-g-logo="mark"] body ${N("Nav (fixed)")} ${N("Logo art")} { width: 15.64px !important; height: 22px !important; background: #121211 !important; -webkit-mask: url("${MARK_BOLD}") no-repeat center / 100% 100% !important; mask: url("${MARK_BOLD}") no-repeat center / 100% 100% !important; }
}
/* 20 Dec (round): studio steps as cards. Bigger titles, the same one-after-another reveal, and a pixel icon that re-forms on hover */
html body .g-studio.g-st2 { max-width: 1200px; }
.g-st-steps { gap: 16px; }
.g-st-step { position: relative; align-items: flex-start; text-align: left; gap: 0; padding: 26px 24px 28px; box-sizing: border-box; background: rgba(244, 243, 238, .035); border: 1px solid rgba(244, 243, 238, .12);
  transition: border-color .35s ease, background-color .35s ease, transform .45s cubic-bezier(.2, .7, .2, 1); }
.g-st-n { position: absolute; top: 24px; right: 22px; font: 400 11px/1 "Geist Mono", ui-monospace, monospace; font-style: normal; letter-spacing: .08em; color: #75746F; transition: color .3s ease; }
.g-st-gl { grid-template-columns: repeat(5, 9px); gap: 3px; margin: 0 0 28px; }
.g-st-gl i { width: 9px; height: 9px; transition: background-color .3s ease; }
.g-st-step b { font: 400 22px/1.2 Outfit, sans-serif; letter-spacing: -0.01em; text-transform: none; color: #F4F3EE; margin-bottom: 10px; }
.g-st-d { max-width: none; font-size: 15px; line-height: 1.5; color: #B3B2AC; }
.g-st-run .g-st-step { animation: g-st-card .6s cubic-bezier(.2, .7, .2, 1) calc(var(--k) * 220ms) both; }
@keyframes g-st-card { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
.g-st-done .g-st-step, .g-st-done .g-st-gl i.on { animation: none !important; }
@keyframes g-st-wave { 0% { transform: none; } 35% { transform: scale(.35); opacity: .35; } 70% { transform: scale(1.12); opacity: 1; } 100% { transform: none; opacity: 1; } }
@media (hover: hover) and (pointer: fine) {
  .g-st-step:hover { border-color: rgba(244, 243, 238, .3); background: rgba(244, 243, 238, .06); transform: translateY(-3px); }
  .g-st-step:hover .g-st-gl i:not(.on) { background: rgba(244, 243, 238, .07); }
  .g-st-step:hover .g-st-n { color: #F4F3EE; }
  .g-st-done .g-st-step:hover .g-st-gl i.on { animation: g-st-wave .6s cubic-bezier(.2, .7, .2, 1) var(--h) both !important; }
}
@media (min-width: 810px) and (max-height: 820px) {
  html[data-g-about] body ${N("04 About")} { padding-top: 64px !important; padding-bottom: 48px !important; }
  .g-st-line { margin: 18px 0 22px; } .g-st-step { padding: 20px 20px 22px; } .g-st-n { top: 20px; } .g-st-gl { margin-bottom: 18px; }
  html body .g-st2 .g-cta { margin-top: 28px !important; } html body .g-st2 .g-cta-sub { margin: 8px 0 14px !important; }
}
@media (max-width: 809px) {
  .g-st-steps { gap: 10px; }
  .g-st-step { padding: 14px 14px 16px; }
  .g-st-n { top: 14px; right: 12px; font-size: 10px; }
  .g-st-gl { grid-template-columns: repeat(5, 6px); gap: 2px; margin-bottom: 14px; } .g-st-gl i { width: 6px; height: 6px; }
  .g-st-step b { font-size: 18px; margin-bottom: 6px; } .g-st-d { font-size: 13px; line-height: 1.4; }
}
@media (max-width: 809px) and (max-height: 760px) { .g-st-step { padding: 12px 12px 12px; } .g-st-gl { margin-bottom: 10px; } .g-st-step b { font-size: 16px; } .g-st-d { font-size: 12px; } }
@media (prefers-reduced-motion: reduce) { .g-st-run .g-st-step { animation: none; } .g-st-step { transition: none; } }
/* 20 Dec (round): Shots. A lighter blur, light mats under the shots, a clearer title chip and button, and an eye that opens on hover */
.g-sx-cover::before { background: rgba(18, 18, 17, .12) !important; -webkit-backdrop-filter: blur(6px) !important; backdrop-filter: blur(6px) !important; }
.g-sx-band { transition: opacity .2s linear; }
html body .g-sx .g-ct-b, html body .g-shots-cv .g-ct-b { background: #ECEBE6; border-color: rgba(244, 243, 238, .6); }
html[data-ginci-theme="light"] body .g-sx .g-ct-b, html[data-ginci-theme="light"] body .g-shots-cv .g-ct-b { background: #0B0B0A; border-color: rgba(244, 243, 238, .22); }
html body .g-sxm-card, html body .g-sgrid-card { background: #ECEBE6 !important; }
html[data-ginci-theme="light"] body .g-sxm-card, html[data-ginci-theme="light"] body .g-sgrid-card { background: #0B0B0A !important; }
html body .g-ct-cap { background: linear-gradient(rgba(10, 10, 9, 0), rgba(10, 10, 9, .5)); padding: 28px 10px 10px; font-size: 11px; color: #E4E3DD; }
/* light theme: the same dark chip and light button as the dark theme (values written pre-inversion), so they hold on white shots */
html[data-ginci-theme="light"] body .g-ct-cap { background: linear-gradient(rgba(245, 245, 246, 0), rgba(245, 245, 246, .5)); color: #1B1C22; }
html[data-ginci-theme="light"] body .g-ct-cap > span { background: rgba(243, 243, 244, .92); box-shadow: 0 0 0 1px rgba(11, 12, 17, .14); }
html[data-ginci-theme="light"] body .g-ct-cap b { color: #000000; }
html[data-ginci-theme="light"] body .g-ct-cap i { background: #0B0C11; color: #EDEDEE; box-shadow: 0 0 0 1px rgba(237, 237, 238, .35); }
html body .g-ct-cap > span { background: rgba(12, 12, 11, .9); padding: 7px 9px; box-shadow: 0 0 0 1px rgba(244, 243, 238, .14); }
html body .g-ct-cap b { color: #FFFFFF; }
html body .g-ct-cap i { width: 30px; height: 30px; background: #F4F3EE; color: #121211; box-shadow: 0 0 0 1px rgba(18, 18, 17, .35); }
.g-eye svg { width: 18px; height: 18px; overflow: visible; }
.g-eye .g-eye-l, .g-eye .g-eye-p { transform-box: fill-box; transform-origin: center; }
.g-eye .g-eye-l { transform: scaleY(.1); transition: transform .4s cubic-bezier(.2, .7, .2, 1) .05s; }
.g-eye .g-eye-p { transform: scale(0); transition: transform .3s cubic-bezier(.2, .7, .2, 1) .28s; }
.g-cv:not(.g-drag) .g-ct:hover .g-eye-l, .g-cv:not(.g-drag) .g-ct:hover .g-eye-p { transform: none; }
@media (hover: none) { html body .g-ct-cap { padding: 6px; font-size: 9.5px; } html body .g-ct-cap > span { padding: 5px 7px; } }
html body .g-cv-hint { background: #F4F3EE; color: #121211; border-color: #F4F3EE; -webkit-backdrop-filter: none; backdrop-filter: none; }
.g-modal figcaption { color: #D6D5CF; } .g-modal figcaption b { color: #FFFFFF; }
.g-mimg { margin: 0 auto; transition: width .35s cubic-bezier(.2, .7, .2, 1), height .35s cubic-bezier(.2, .7, .2, 1); }
/* 20 Dec (round): section headers sit closer to their line */
html body ${N("Frame")}:has(+ ${N("Hairline")}) { padding-bottom: 14px !important; }
/* 20 Dec (headers): glyph + short uppercase label + a dotted cube line tight under it, the same everywhere */
html body p.g-hd.g-hd { display: inline-grid !important; grid-template-columns: auto auto; justify-content: start; align-items: center; column-gap: 10px; row-gap: 9px; margin: 0;
  font: 400 12px/1.2 "Geist Mono", ui-monospace, monospace !important; letter-spacing: .16em !important; text-transform: uppercase !important; color: #F4F3EE !important; text-align: left; }
html body .g-hd.g-hd .g-hd-t { font: inherit !important; letter-spacing: inherit !important; text-transform: inherit !important; color: inherit !important; white-space: nowrap; }
.g-hd-gl { display: grid; grid-template-columns: repeat(5, 3px); gap: 1px; }
.g-hd-gl i { width: 3px; height: 3px; } .g-hd-gl i.on { background: #F4F3EE; }
.g-hd-line { grid-column: 1 / -1; display: block; width: 100%; min-width: 112px; height: 4px;
  background: repeating-linear-gradient(90deg, rgba(244, 243, 238, .5) 0 4px, transparent 4px 7px); }
html.g-hd-js .g-hd-line:not(.g-hd-in) { clip-path: inset(0 100% 0 0); }
.g-hd-line.g-hd-in { animation: g-hd-draw var(--t, 600ms) steps(var(--n, 30), jump-end) both; }
@keyframes g-hd-draw { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
@media (prefers-reduced-motion: reduce) { .g-hd-line { animation: none !important; clip-path: none !important; } }
html body [data-framer-name="Hairline"].g-hd-off { visibility: hidden !important; }
html body [data-framer-name="Hairline"].g-hd-off ~ [data-framer-name="Work list"] { border-top-color: transparent !important; } /* phones: the list's own top rule, under the new header line */
.g-inter-intro p.g-hd.g-hd { justify-self: center; align-self: center; }
html body .g-st2 p.g-st-lab { align-self: center; margin-bottom: 22px; }
@media (max-width: 809px) { html body p.g-hd.g-hd { font-size: 11px !important; column-gap: 8px; row-gap: 8px; } html body .g-st2 p.g-st-lab { margin-bottom: 12px; } .g-st2 .g-st-line { margin: 14px 0 16px; } }
@media (max-width: 809px) and (max-height: 760px) { html body .g-st2 p.g-st-lab { display: none !important; } }
/* 21 Dec: the social links have no addresses yet, so they are hidden until they do */
html body ${N("Socials")}, html body .g-contact-soc { display: none !important; }
/* 21 Dec: the shot preview stays dark in the light theme (values are pre-inverted, the page inversion flips them back) */
${LIGHT} .g-modal { background: rgba(245,245,246,.86); }
${LIGHT} .g-modal figcaption { color: #292A30; } ${LIGHT} .g-modal figcaption b { color: #000; }
${LIGHT} .g-modal figcaption a { color: #EDEDEE; background: #0B0C11; }
${LIGHT} .g-mbtn { color: #0B0C11; border-color: rgba(11,12,17,.25); }
${LIGHT} .g-mbtn:hover, ${LIGHT} .g-mbtn:focus-visible { background: #0B0C11; color: #EDEDEE; }
${LIGHT} .g-mbar { background: rgba(237,237,238,.8); border-color: rgba(11,12,17,.18); } ${LIGHT} .g-mcount { color: #5C5D63; }
/* 21 Dec (2): section labels sit on a solid chip with pixel-cut corners */
html body p.g-hd.g-hd { font-size: 13px !important; column-gap: 12px; }
html body .g-hd.g-hd .g-hd-t { background: #F4F3EE; color: #121211 !important; padding: 7px 10px 6px; line-height: 1 !important;
  clip-path: polygon(0 3px, 3px 3px, 3px 0, calc(100% - 3px) 0, calc(100% - 3px) 3px, 100% 3px, 100% calc(100% - 3px), calc(100% - 3px) calc(100% - 3px), calc(100% - 3px) 100%, 3px 100%, 3px calc(100% - 3px), 0 calc(100% - 3px)); }
.g-hd-gl { grid-template-columns: repeat(5, 4px); } .g-hd-gl i { width: 4px; height: 4px; }
@media (max-width: 809px) { html body p.g-hd.g-hd { font-size: 12px !important; column-gap: 10px; } html body .g-hd.g-hd .g-hd-t { padding: 6px 8px 5px; } }
/* 21 Dec (2): shot cards on their project's accent colour (light theme: the inversion shows a light tint of the same hue) */
html body .g-sx .g-ct-b, html body .g-shots-cv .g-ct-b, html[data-ginci-theme="light"] body .g-sx .g-ct-b, html[data-ginci-theme="light"] body .g-shots-cv .g-ct-b {
  background: color-mix(in srgb, rgb(var(--acc, 244,243,238)) 62%, #121211) !important; border-color: rgba(var(--acc, 244,243,238), .7) !important; }
html body .g-sxm-card, html body .g-sgrid-card, html[data-ginci-theme="light"] body .g-sxm-card, html[data-ginci-theme="light"] body .g-sgrid-card {
  background: color-mix(in srgb, rgb(var(--acc, 244,243,238)) 62%, #121211) !important; }
.g-sx .g-ct-b { padding: 10px; } .g-sx .g-ct img { inset: 10px; width: calc(100% - 20px); height: calc(100% - 20px); } .g-sx .g-ct-cap { left: 10px; right: 10px; bottom: 10px; }
/* 21 Dec (2): Shots header bigger and brighter */
html body .g-sx .g-inter-sub { margin: 18px auto 0; max-width: 24ch; font: 400 clamp(28px, 2.8vw, 40px)/1.15 Outfit, sans-serif; letter-spacing: -0.02em; color: #F4F3EE; text-shadow: 0 2px 24px rgba(10,10,9,.9), 0 0 2px rgba(10,10,9,.6); }
html body .g-sxm-head .g-inter-sub { margin-top: 14px; max-width: 22ch; font: 400 24px/1.2 Outfit, sans-serif; letter-spacing: -0.01em; color: #F4F3EE; }
/* 21 Dec (2): Studio cards noticeably bigger */
html body .g-studio.g-st2 { max-width: 1360px; }
.g-st2 .g-st-h { font-size: clamp(32px, 3.2vw, 46px); }
.g-st-steps { gap: 20px; }
.g-st-step { padding: 34px 30px 36px; }
.g-st-n { top: 30px; right: 28px; font-size: 12px; }
.g-st-gl { grid-template-columns: repeat(5, 11px); gap: 3px; margin-bottom: 34px; } .g-st-gl i { width: 11px; height: 11px; }
.g-st-step b { font-size: 30px; margin-bottom: 12px; }
.g-st-d { font-size: 17px; line-height: 1.5; }
@media (min-width: 810px) and (max-height: 820px) {
  .g-st-step { padding: 24px 24px 26px; } .g-st-n { top: 22px; } .g-st-gl { margin-bottom: 20px; } .g-st-step b { font-size: 26px; } .g-st-d { font-size: 16px; }
}
@media (max-width: 809px) {
  html body .g-studio.g-st2 { padding: 0 16px; }
  .g-st2 .g-st-h { font-size: 28px; }
  .g-st-steps { gap: 10px; }
  .g-st-step { padding: 16px 14px 18px; }
  .g-st-n { top: 16px; right: 12px; font-size: 11px; }
  .g-st-gl { grid-template-columns: repeat(5, 7px); gap: 2px; margin-bottom: 14px; } .g-st-gl i { width: 7px; height: 7px; }
  .g-st-step b { font-size: 22px; margin-bottom: 6px; } .g-st-d { font-size: 14.5px; line-height: 1.4; }
}
@media (max-width: 809px) and (max-height: 760px) { .g-st-step { padding: 12px 12px 13px; } .g-st-gl { margin-bottom: 10px; } .g-st-step b { font-size: 19px; padding-right: 30px; } .g-st-d { font-size: 13px; } .g-st2 .g-st-h { font-size: 24px; }
  .g-st-n { display: none; } .g-st-gl { position: absolute; top: 13px; right: 12px; grid-template-columns: repeat(5, 4px); gap: 1px; margin: 0; } .g-st-gl i { width: 4px; height: 4px; } } /* short phones: the icon moves into the corner */
@media (max-width: 809px) { html body .g-st2 .g-cta-sub { display: none !important; } html body .g-st2 .g-cta .g-sp { margin-bottom: 16px !important; } } /* phones: room for the bigger cards above the menu button */
@media (max-width: 809px) { html body ${N("01 Hero")}:has(> ${N("Hero portrait")}) { padding-bottom: 72px !important; } } /* 21 Dec: phones: the hero text and "The studio" sit above the Made in Framer badge (they overlapped it) */
/* 22 Dec: menu button: a soft blur behind it, like the nav's, so it stands off the page */
#g-fab-blur { position: fixed; z-index: 70; left: 50%; bottom: -4px; width: 340px; height: 96px; transform: translateX(-50%); pointer-events: none; opacity: 0; transition: opacity .35s ease;
  background: rgba(18, 18, 17, .34); -webkit-backdrop-filter: blur(14px); backdrop-filter: blur(14px);
  -webkit-mask: radial-gradient(50% 50% at 50% 50%, #000 40%, transparent 100%); mask: radial-gradient(50% 50% at 50% 50%, #000 40%, transparent 100%); }
html[data-g-fab]:not([data-g-menu]) #g-fab-blur { opacity: 1; }
@media (max-width: 809px) { #g-fab-blur { bottom: 48px; width: 260px; height: 84px; } } /* centred on the phone button (68px up, 44 tall) */
/* 22 Dec: section headers: the dotted line is 10 cubes */
html body .g-hd .g-hd-line { width: 67px !important; min-width: 0 !important; justify-self: start; }
/* 22 Dec: music tag: just the moving bars, white, at rest; a white chip with what's playing on hover */
html ${N("Status row")} .g-np.g-np:not(.g-np-open):not(:hover) { background-color: transparent !important; border-color: transparent !important; -webkit-backdrop-filter: none !important; backdrop-filter: none !important; box-shadow: none !important; opacity: 1 !important; }
html ${N("Status row")} .g-np.g-np:not(.g-np-open):not(:hover) .g-np-bars i { background: #F4F3EE !important; }
html ${N("Status row")} .g-np .g-np-bars { width: 12px; height: 14px; flex-basis: 12px; gap: 3px; } html ${N("Status row")} .g-np .g-np-bars i { width: 2px; }
@media (hover: hover) and (pointer: fine) {
  html ${N("Status row")} .g-np.g-np:hover { max-width: 360px !important; background-color: #FFFFFF !important; border-color: #FFFFFF !important; color: #121211 !important; opacity: 1 !important; }
  html ${N("Status row")} .g-np:hover .g-np-more { opacity: 1 !important; } html ${N("Status row")} .g-np:hover .g-np-bars i { background: #121211 !important; opacity: 1 !important; }
}
/* 23 Dec: the studio as a bigger pixel stage: heading and intro, then the stage (the looping icon on a light tile, the
   step's copy beside it, both from the top), the tabs/tracker, and the call to action across the full width at the foot */
html body .g-studio.g-st2.g-s3 { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 520px); grid-template-areas: "lab lab" "h intro" "stage stage" "tabs tabs" "cta cta";
  column-gap: 48px; align-items: end; max-width: 1440px; width: 100%; padding: 0 40px; box-sizing: border-box; text-align: left; }
html body .g-st2.g-s3 > p.g-st-lab { grid-area: lab; justify-self: start; align-self: start; margin: 0 0 22px !important; }
.g-s3 > .g-s3-h { grid-area: h; margin: 0; font: 400 clamp(44px, 4.6vw, 68px)/1 Outfit, sans-serif; letter-spacing: -0.035em; color: #F4F3EE; }
.g-s3 > .g-s3-intro { grid-area: intro; margin: 0 0 6px; justify-self: end; max-width: 40ch; font: 300 18px/1.5 Outfit, sans-serif; color: #B3B2AC; text-wrap: pretty; text-align: left; }
.g-s3-stage { grid-area: stage; position: relative; display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: start; gap: 64px; margin-top: 30px;
  padding: 48px 56px; min-height: clamp(330px, 40vh, 500px); box-sizing: border-box; border: 1px solid rgba(244, 243, 238, .14); background: rgba(12, 12, 11, .6); overflow: hidden; }
.g-s3-field { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.g-s3-tile { position: relative; display: block; padding: 22px; background: #F4F3EE; box-shadow: 0 30px 70px -30px rgba(0, 0, 0, .9); clip-path: polygon(0 6px, 6px 6px, 6px 0, calc(100% - 6px) 0, calc(100% - 6px) 6px, 100% 6px, 100% calc(100% - 6px), calc(100% - 6px) calc(100% - 6px), calc(100% - 6px) 100%, 6px 100%, 6px calc(100% - 6px), 0 calc(100% - 6px)); }
.g-s3-big { display: block; width: clamp(220px, 19vw, 300px); height: clamp(220px, 19vw, 300px); }
.g-s3-copy { position: relative; display: flex; flex-direction: column; align-items: flex-start; gap: 18px; padding-top: 4px; }
.g-s3-copy.g-in { animation: g-s3-in .5s steps(8, jump-end) both; }
@keyframes g-s3-in { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
.g-s3-n { font: 400 12px/1 "Geist Mono", ui-monospace, monospace; font-style: normal; letter-spacing: .14em; text-transform: uppercase; white-space: pre; color: #8E8D87; }
.g-s3-t { font: 400 clamp(60px, 6.4vw, 96px)/.95 Outfit, sans-serif; letter-spacing: -0.04em; color: #F4F3EE; }
.g-s3-d { max-width: 32ch; font: 300 clamp(19px, 1.6vw, 23px)/1.45 Outfit, sans-serif; color: #C4C3BD; text-wrap: pretty; }
.g-s3-tabs { grid-area: tabs; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); border: 1px solid rgba(244, 243, 238, .14); border-top: 0; }
.g-s3-tab { all: unset; position: relative; display: flex; align-items: center; gap: 16px; padding: 18px 22px 20px; box-sizing: border-box; cursor: pointer; color: #8E8D87;
  border-right: 1px solid rgba(244, 243, 238, .14); transition: background-color .3s ease, color .3s ease; }
.g-s3-tab:last-child { border-right: 0; }
.g-s3-ti { flex: none; display: block; padding: 6px; background: transparent; transition: background-color .3s ease; clip-path: polygon(0 3px, 3px 3px, 3px 0, calc(100% - 3px) 0, calc(100% - 3px) 3px, 100% 3px, 100% calc(100% - 3px), calc(100% - 3px) calc(100% - 3px), calc(100% - 3px) 100%, 3px 100%, 3px calc(100% - 3px), 0 calc(100% - 3px)); }
.g-s3-ti canvas { display: block; width: 34px; height: 34px; opacity: .55; transition: opacity .3s ease; }
.g-s3-tab.g-on .g-s3-ti { background: #F4F3EE; } .g-s3-tab.g-on .g-s3-ti canvas, .g-s3-tab:hover .g-s3-ti canvas { opacity: 1; }
.g-s3-tab em { font: 400 11px/1 "Geist Mono", ui-monospace, monospace; font-style: normal; letter-spacing: .1em; }
.g-s3-tab b { font: 400 21px/1.1 Outfit, sans-serif; color: inherit; }
.g-s3-tab:hover, .g-s3-tab.g-on { color: #F4F3EE; } .g-s3-tab.g-on { background: rgba(244, 243, 238, .05); }
.g-s3-tab:focus-visible { outline: 2px solid #6FD08C; outline-offset: -2px; }
.g-s3-bar { position: absolute; left: 0; right: 0; bottom: 0; height: 3px; background: repeating-linear-gradient(90deg, var(--g-s3-acc, #6FD08C) 0 6px, transparent 6px 9px); clip-path: inset(0 100% 0 0); }
.g-s3-tab.g-on .g-s3-bar { animation: g-s3-bar 5.2s steps(26, jump-end) both; }
.g-s3-hold .g-s3-tab.g-on .g-s3-bar { animation-play-state: paused; }
@keyframes g-s3-bar { to { clip-path: inset(0 0 0 0); } }
html body .g-st2.g-s3 > .g-cta { grid-area: cta; width: 100%; margin: 26px 0 0 !important; padding-top: 22px; border-top: 1px solid rgba(244, 243, 238, .14); align-self: stretch !important;
  display: grid !important; grid-template-columns: minmax(0, 1fr) auto; column-gap: 32px; row-gap: 6px; justify-content: space-between !important; align-items: center !important; text-align: left !important; }
html body .g-st2.g-s3 .g-cta .g-sp { grid-column: 1; grid-row: 1; margin: 0 !important; max-width: 26ch; font-size: clamp(22px, 1.9vw, 28px) !important; line-height: 1.2; text-align: left !important; color: #F4F3EE; }
html body .g-st2.g-s3 .g-cta-sub { grid-column: 1; grid-row: 2; display: block !important; margin: 0 !important; max-width: 52ch; font-size: 14px !important; line-height: 1.5; text-align: left !important; color: #8E8D87; }
html body .g-st2.g-s3 .g-cta-btn { grid-column: 2; grid-row: 1 / span 2; justify-self: end; margin: 0 !important; }
/* the intro reads first, then the stage and its icons arrive */
.g-s3.g-s3-on > .g-s3-intro { animation: g-s3-up .6s cubic-bezier(.2, .7, .2, 1) .1s both; }
.g-s3.g-s3-on > .g-s3-stage, .g-s3.g-s3-on > .g-s3-tabs { animation: g-s3-up .7s cubic-bezier(.2, .7, .2, 1) .55s both; }
@keyframes g-s3-up { from { opacity: 0; translate: 0 14px; } to { opacity: 1; translate: 0 0; } }
@media (prefers-reduced-motion: reduce) { .g-s3-copy.g-in, .g-s3-tab.g-on .g-s3-bar, .g-s3.g-s3-on > * { animation: none !important; clip-path: none; } }
@media (min-width: 810px) and (max-height: 940px) { html body .g-st2.g-s3 .g-cta-sub { display: none !important; } }
@media (min-width: 810px) and (max-height: 860px) { .g-s3-stage { min-height: 0; padding: 36px 44px; margin-top: 24px; } .g-s3-big { width: 210px; height: 210px; } .g-s3-tab { padding: 14px 20px 16px; }
  html body .g-st2.g-s3 > .g-cta { margin-top: 22px !important; padding-top: 20px; } html body .g-st2.g-s3 .g-cta-sub { display: none !important; } .g-s3-t { font-size: clamp(52px, 5.4vw, 80px); } }
/* phones: no big icon; the step's copy fills the stage and the four icons sit under it as the tracker */
@media (max-width: 809px) {
  html body .g-studio.g-st2.g-s3 { grid-template-columns: minmax(0, 1fr); grid-template-areas: "lab" "h" "intro" "stage" "tabs" "cta"; padding: 0 16px; }
  html body .g-st2.g-s3 > p.g-st-lab { margin-bottom: 14px !important; }
  .g-s3 > .g-s3-h { font-size: 36px; } .g-s3 > .g-s3-intro { justify-self: start; margin: 10px 0 0; font-size: 15px; }
  .g-s3-stage { display: block; margin-top: 20px; padding: 22px 20px 24px; min-height: 236px; }
  .g-s3-tile { display: none; }
  .g-s3-copy { gap: 12px; } .g-s3-t { font-size: 44px; } .g-s3-d { font-size: 16px; line-height: 1.45; }
  .g-s3-tab { flex-direction: column; align-items: center; gap: 8px; padding: 12px 6px 14px; text-align: center; }
  .g-s3-ti { padding: 5px; } .g-s3-ti canvas { width: 36px; height: 36px; } .g-s3-tab em { display: none; } .g-s3-tab b { font-size: 13px; }
  html body .g-st2.g-s3 > .g-cta { margin-top: 22px !important; padding-top: 0; border-top: 0; display: flex !important; flex-direction: column !important; align-items: stretch !important; gap: 14px; }
  html body .g-st2.g-s3 .g-cta .g-sp { font-size: 20px !important; max-width: none; } html body .g-st2.g-s3 .g-cta-sub { display: none !important; }
  html body .g-st2.g-s3 .g-cta-btn { width: 100%; box-sizing: border-box; justify-content: space-between; }
}
@media (max-width: 809px) and (max-height: 760px) { .g-s3 > .g-s3-h { font-size: 30px; } .g-s3 > .g-s3-intro { font-size: 14px; } .g-s3-stage { margin-top: 14px; padding: 16px; min-height: 0; }
  .g-s3-t { font-size: 32px; } .g-s3-d { font-size: 14.5px; } .g-s3-ti canvas { width: 26px; height: 26px; } .g-s3-tab { padding: 8px 4px 10px; gap: 6px; }
  .g-s3 > .g-s3-h { font-size: 28px; } .g-s3 > .g-s3-intro { margin-top: 8px; font-size: 13.5px; }
  html body .g-st2.g-s3 > .g-cta { margin-top: 12px !important; gap: 8px; } html body .g-st2.g-s3 .g-cta .g-sp { font-size: 16px !important; }
  html body .g-st2.g-s3 .g-cta-btn { padding-top: 11px !important; padding-bottom: 11px !important; } }
/* 23 Dec: section tags are just the label chip (no glyph, no dotted line), 3px shorter */
html body p.g-hd.g-hd .g-hd-gl, html body p.g-hd.g-hd .g-hd-line { display: none !important; }
html body p.g-hd.g-hd { column-gap: 0 !important; row-gap: 0 !important; }
html body .g-hd.g-hd .g-hd-t { padding: 5px 10px 5px !important; }
@media (max-width: 809px) { html body .g-hd.g-hd .g-hd-t { padding: 4px 8px 4px !important; } }
/* 23 Dec: the Shots header sits on its own solid plate, so it reads over any shot */
html body .g-sx .g-inter-intro::before { display: none !important; }
html body .g-sx .g-inter-intro { left: 50% !important; right: auto !important; width: max-content; max-width: calc(100% - 48px) !important; translate: -50% 0; padding: 22px 40px 26px !important;
  background: #121211; border: 1px solid rgba(244, 243, 238, .16); box-shadow: 0 24px 60px -20px rgba(0, 0, 0, .8); clip-path: polygon(0 6px, 6px 6px, 6px 0, calc(100% - 6px) 0, calc(100% - 6px) 6px, 100% 6px, 100% calc(100% - 6px), calc(100% - 6px) calc(100% - 6px), calc(100% - 6px) 100%, 6px 100%, 6px calc(100% - 6px), 0 calc(100% - 6px)); }
html body .g-sx .g-inter-intro .g-inter-sub { text-shadow: none !important; }
/* 23 Dec (try-out): the current section's tag holds level with the middle of the logo, beside the logo and music tag */
#g-stag { position: fixed; z-index: 75; top: 0; left: 0; margin: 0; pointer-events: none; opacity: 0; transition: opacity .2s ease;
  font: 400 12px/1 "Geist Mono", ui-monospace, monospace; letter-spacing: .16em; text-transform: uppercase; white-space: nowrap; }
#g-stag span { display: block; background: #F4F3EE; color: #121211; padding: 5px 10px; clip-path: polygon(0 3px, 3px 3px, 3px 0, calc(100% - 3px) 0, calc(100% - 3px) 3px, 100% 3px, 100% calc(100% - 3px), calc(100% - 3px) calc(100% - 3px), calc(100% - 3px) 100%, 3px 100%, 3px calc(100% - 3px), 0 calc(100% - 3px)); }
#g-stag.g-on { opacity: 1; }
#g-stag.g-swap { animation: g-stag-in .3s steps(6, jump-end) both; }
@keyframes g-stag-in { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
html[data-g-menu] #g-stag, html:has(.g-np:hover) #g-stag { opacity: 0 !important; }
html body p.g-hd.g-hd { transition: opacity .18s ease; } html body p.g-hd.g-hd.g-hd-gone { opacity: 0 !important; }
@media (max-width: 809px) { #g-stag span { padding: 4px 8px; } }
/* 22 Dec: /work Shots cards framed like the home page */
html body .g-shots-cv .g-ct-b { border-radius: 16px !important; padding: 10px !important; }
html body .g-shots-cv .g-ct img { inset: 10px !important; width: calc(100% - 20px) !important; height: calc(100% - 20px) !important; border-radius: 10px !important; }
html body .g-shots-cv .g-ct-cap { left: 10px !important; right: 10px !important; bottom: 10px !important; border-radius: 0 0 10px 10px !important; }
@media (max-width: 809px) { html body .g-shots-cv .g-ct-b { border-radius: 12px !important; padding: 6px !important; } html body .g-shots-cv .g-ct img { inset: 6px !important; width: calc(100% - 12px) !important; height: calc(100% - 12px) !important; border-radius: 8px !important; } html body .g-shots-cv .g-ct-cap { left: 6px !important; right: 6px !important; bottom: 6px !important; } }
/* 22 Dec: quiet page headers (Work and case studies): lighter, smaller type, more air, mockups beside the Work header */
html body ${N("Work title")} p { font-size: 34px !important; line-height: 1.22 !important; font-weight: 300 !important; letter-spacing: -0.015em !important; color: #E9E8E3 !important; max-width: 21ch; }
html body ${N("Work intro")} p { font-size: 15px !important; line-height: 1.65 !important; color: #8E8D87 !important; max-width: 40ch; }
${N("Work header")} { position: relative !important; }
.g-wh { position: absolute; right: 0; top: 50%; width: 46%; max-width: 640px; height: 330px; transform: translateY(-40%); pointer-events: none; }
.g-wh img { position: absolute; width: 300px; aspect-ratio: 16 / 10; object-fit: cover; border-radius: 10px; border: 1px solid rgba(244, 243, 238, .14); box-shadow: 0 30px 60px -30px rgba(0, 0, 0, .85);
  animation: g-wh-in .9s cubic-bezier(.2, .7, .2, 1) both; }
.g-wh-0 { right: 230px; top: 28px; rotate: -4deg; animation-delay: .1s !important; }
.g-wh-1 { right: 24px; top: 0; rotate: 3deg; z-index: 1; animation-delay: .22s !important; }
.g-wh-2 { right: 120px; top: 150px; rotate: -1deg; z-index: 2; animation-delay: .34s !important; }
@keyframes g-wh-in { from { opacity: 0; translate: 0 24px; } to { opacity: .94; translate: 0 0; } }
${LIGHT} .g-wh img { filter: invert(1) hue-rotate(180deg); }
@media (max-width: 1199px) { .g-wh { display: none; } }
@media (prefers-reduced-motion: reduce) { .g-wh img { animation: none; opacity: .94; } }
html body ${N("Case study page")} ${N("Title")} p { font-size: 40px !important; line-height: 1.1 !important; font-weight: 300 !important; letter-spacing: -0.02em !important; }
html body ${N("Case study page")} ${N("Lede")} p { font-size: 17px !important; line-height: 1.65 !important; color: #A3A29C !important; max-width: 56ch; }
.g-cs-kick { margin: 0 0 14px !important; font: 400 11px/1 "Geist Mono", ui-monospace, monospace; letter-spacing: .14em; text-transform: uppercase; color: #8E8D87; }
@media (max-width: 809px) {
  html body ${N("Work title")} p { font-size: 26px !important; } html body ${N("Work intro")} p { font-size: 14px !important; }
  html body ${N("Case study page")} ${N("Title")} p { font-size: 30px !important; } html body ${N("Case study page")} ${N("Lede")} p { font-size: 15px !important; }
  .g-cs-kick { font-size: 10px; margin-bottom: 10px !important; }
}
/* 23 Dec: Work header type in the site's scale: tighter title, quieter intro */
${N("Work title")} p { font-size: 48px !important; line-height: 1.08 !important; letter-spacing: -.02em !important; }
${N("Work intro")} p { font-size: 16px !important; line-height: 1.55 !important; color: #A3A29C !important; max-width: 46ch; }
@media (max-width: 809px) {
  ${N("Work title")} p { font-size: 28px !important; line-height: 1.12 !important; }
  ${N("Work intro")} p { font-size: 14px !important; line-height: 1.55 !important; }
}
/* 23 Dec: the menu's progress grid sits on a dark chip so the tracker reads at a glance */
html body #g-fab { padding-left: 4px !important; }
html body #g-fab .g-fab-tg { background: #121211; width: 32px !important; height: 32px; align-self: center; display: flex; }
#g-fab .g-fab-tg span i { background: rgba(244, 243, 238, .26) !important; }
#g-fab .g-fab-tg span i.g-on { background: #6FD08C !important; }
html[data-g-menu] #g-fab .g-fab-tg span i { background: #F4F3EE !important; }
@media (max-width: 809px) { html body #g-fab .g-fab-tg { width: 28px !important; height: 28px; } }
/* 21 Dec (studio v3): split header, big cards with living pixel icons and the pixel hover, split close */
html[data-g-about] body ${N("04 About")} { padding-top: 112px !important; padding-bottom: 112px !important; }
html body .g-studio.g-st3 { display: flex; flex-direction: column; align-items: stretch; gap: 0; width: 100%; max-width: 1400px; margin: 0 auto; padding: 0 40px; box-sizing: border-box; text-align: left; }
.g-st3-head { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 460px); align-items: end; column-gap: 48px; row-gap: 28px; margin-bottom: 48px; }
.g-st3-hl { display: flex; flex-direction: column; align-items: flex-start; gap: 28px; }
html body .g-st3 p.g-st-lab { margin: 0; align-self: flex-start; }
.g-st3 .g-st-h { margin: 0; font: 400 clamp(48px, 5.6vw, 84px)/0.98 Outfit, sans-serif; letter-spacing: -0.04em; color: #F4F3EE; }
.g-st3-hr { display: flex; flex-direction: column; gap: 24px; padding-bottom: 10px; }
.g-st3-intro { margin: 0; max-width: 40ch; font: 300 17px/1.5 Outfit, sans-serif; color: #B3B2AC; text-wrap: pretty; }
.g-st3-track { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; }
.g-st3-seg { display: flex; flex-direction: column; gap: 9px; }
.g-st3-seg em { font: 400 11px/1 "Geist Mono", ui-monospace, monospace; font-style: normal; letter-spacing: .1em; color: #75746F; transition: color .3s ease; }
.g-st3-seg > span { display: flex; gap: 3px; }
.g-st3-seg i { flex: 1 1 0; height: 6px; background: rgba(244, 243, 238, .14); transition: background-color .3s ease; }
.g-st-run .g-st3-seg i { animation: g-st-fill .3s var(--d) both; }
.g-st-done .g-st3-seg i { animation: none; background: #6FD08C; }
.g-st-done.g-st3-hov .g-st3-seg:not(.g-hot) i { background: rgba(244, 243, 238, .18); }
.g-st3-seg.g-hot em { color: #F4F3EE; }
.g-st3-cards { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
.g-st3-card { position: relative; isolation: isolate; display: flex; flex-direction: column; min-height: 460px; padding: 24px 24px 28px; box-sizing: border-box; overflow: hidden;
  background: rgba(244, 243, 238, .028); border: 1px solid rgba(244, 243, 238, .1); transition: border-color .35s ease, background-color .35s ease; }
.g-st3-card > canvas.g-inter-px { z-index: 0; }
.g-st3-top { position: relative; z-index: 1; display: flex; justify-content: space-between; align-items: center; font: 400 11px/1 "Geist Mono", ui-monospace, monospace; letter-spacing: .1em; text-transform: uppercase; color: #75746F; }
.g-st3-top em { font-style: normal; color: #A3A29C; transition: color .3s ease; }
.g-st3-top span { transition: color .3s ease; }
.g-st3-ic { position: relative; z-index: 1; display: block; width: 100%; flex: 1 1 auto; min-height: 170px; margin: 24px 0 28px; }
.g-st3-txt { position: relative; z-index: 1; display: flex; flex-direction: column; gap: 10px; }
.g-st3-txt b { font: 400 30px/1.1 Outfit, sans-serif; letter-spacing: -0.02em; color: #F4F3EE; }
.g-st3-txt span { font: 300 15px/1.5 Outfit, sans-serif; color: #A3A29C; text-wrap: pretty; min-height: 4.5em; }
.g-st-run .g-st3-card { animation: g-st-card .7s cubic-bezier(.2, .7, .2, 1) calc(120ms + var(--k) * 140ms) both; }
.g-st-done .g-st3-card { animation: none !important; }
@media (hover: hover) and (pointer: fine) {
  .g-st3-card:hover { border-color: rgba(244, 243, 238, .3); background: rgba(244, 243, 238, .045); }
  .g-st3-card:hover .g-st3-top em, .g-st3-card:hover .g-st3-top span { color: #F4F3EE; }
}
html body .g-st3 .g-st3-cta { align-self: stretch !important; display: flex !important; flex-direction: row !important; align-items: flex-end !important; justify-content: space-between !important; gap: 48px;
  margin: 72px 0 0 !important; padding-top: 44px; text-align: left !important;
  background: repeating-linear-gradient(90deg, rgba(244, 243, 238, .3) 0 4px, transparent 4px 7px) 0 0 / 100% 4px no-repeat; }
.g-st3-cl { display: flex; flex-direction: column; align-items: flex-start; gap: 16px; min-width: 0; }
html body .g-st3 .g-st3-cta .g-sp { max-width: 20ch; margin: 0; font-size: clamp(30px, 3.2vw, 48px) !important; line-height: 1.08; letter-spacing: -0.03em; text-align: left; }
html body .g-st3 .g-st3-cta .g-cta-sub { margin: 0 !important; max-width: 50ch; font-size: 16px !important; text-align: left; }
html body .g-st3 .g-st3-cta .g-cta-btn { flex: none; margin: 0 0 4px !important; }
@media (min-width: 810px) and (max-width: 1199px) {
  .g-st3-cards { grid-template-columns: repeat(2, minmax(0, 1fr)); } .g-st3-card { min-height: 400px; }
  .g-st3-head { grid-template-columns: 1fr; }
}
@media (min-width: 1200px) and (max-height: 820px) {
  html[data-g-about] body ${N("04 About")} { padding-top: 80px !important; padding-bottom: 80px !important; }
  .g-st3 .g-st-h { font-size: clamp(44px, 4.6vw, 64px); } .g-st3-head { margin-bottom: 36px; } .g-st3-card { min-height: 400px; } .g-st3-ic { min-height: 140px; margin: 16px 0 20px; }
}
@media (max-width: 809px) {
  html[data-g-about] body ${N("04 About")} { padding-top: 88px !important; padding-bottom: 72px !important; }
  html body .g-studio.g-st3 { padding: 0 20px; }
  .g-st3-head { grid-template-columns: 1fr; row-gap: 20px; margin-bottom: 28px; } .g-st3-hl { gap: 20px; }
  .g-st3 .g-st-h { font-size: 44px; } .g-st3-intro { font-size: 15px; } .g-st3-hr { gap: 18px; padding-bottom: 0; }
  .g-st3-cards { display: flex; gap: 10px; margin: 0 -20px; padding: 0 20px 4px; overflow-x: auto; overscroll-behavior-x: contain; scroll-snap-type: x mandatory; scroll-padding: 0 20px; scrollbar-width: none; }
  .g-st3-cards::-webkit-scrollbar { display: none; }
  .g-st3-card { flex: 0 0 78vw; max-width: 340px; min-height: 400px; padding: 20px 20px 24px; scroll-snap-align: start; }
  .g-st3-ic { min-height: 150px; margin: 18px 0 22px; }
  .g-st3-txt b { font-size: 26px; } .g-st3-txt span { font-size: 14px; }
  html body .g-st3 .g-st3-cta { flex-direction: column !important; align-items: flex-start !important; gap: 24px; margin-top: 40px !important; padding-top: 28px; }
  html body .g-st3 .g-st3-cta .g-sp { font-size: 30px !important; } html body .g-st3 .g-st3-cta .g-cta-sub { font-size: 14px !important; }
}
@media (prefers-reduced-motion: reduce) { .g-st-run .g-st3-card, .g-st-run .g-st3-seg i { animation: none; } .g-st3-seg i { background: #6FD08C; } }
/* 21 Dec (cutoff): the Shots stage breaks up into the page (pixEdge). The mask is scaled up, so it stays square; the shots keep smooth scaling */
/* the off-screen close collapses the studio in one frame (beats the closing transition above) */
html[data-g-snap]:not([data-g-about]) body ${N("04 About")}, html[data-g-snap]:not([data-g-about]) body ${N("04 About")} * { transition: none !important; animation: none !important; }
.g-pxm { image-rendering: pixelated; } .g-pxm * { image-rendering: auto; }
canvas.g-pxe { position: absolute; left: 0; top: 0; z-index: 3; pointer-events: none; padding: 0 !important; border: 0 !important; max-width: none !important; }
.g-shots-cv .g-cv-in { position: absolute; inset: 0; }
/* the blur covers wait for the pin (top) and leave before the end (bottom); a colour field (the page tone, a hint of the colourway) under the blur */
html body .g-sx-cover.g-t::before { opacity: var(--g-ct, 0); background: linear-gradient(rgba(13, 14, 13, .78), rgba(13, 14, 13, .42) 60%, rgba(13, 14, 13, 0)),
  radial-gradient(70% 110% at 50% 0%, rgba(var(--g-acc, 168, 230, 217), .16), rgba(var(--g-acc, 168, 230, 217), 0) 70%) !important;
  -webkit-backdrop-filter: blur(14px) saturate(1.15) !important; backdrop-filter: blur(14px) saturate(1.15) !important;
  -webkit-mask: linear-gradient(#000 50%, transparent) !important; mask: linear-gradient(#000 50%, transparent) !important; }
html body .g-sx-cover.g-b::before { opacity: var(--g-cb, 1); background: linear-gradient(rgba(13, 14, 13, 0), rgba(13, 14, 13, .55) 60%, rgba(13, 14, 13, .78)),
  radial-gradient(70% 110% at 50% 100%, rgba(var(--g-acc, 168, 230, 217), .12), rgba(var(--g-acc, 168, 230, 217), 0) 70%) !important;
  -webkit-backdrop-filter: blur(14px) saturate(1.15) !important; backdrop-filter: blur(14px) saturate(1.15) !important; }
html body .g-sx-cover .g-sx-band { z-index: 1; }
/* the Shots header reads on any shot: white label, bright sub, and its own soft field (centred, no edges) */
html body .g-sx .g-inter-intro { isolation: isolate; gap: 14px; }
html body .g-sx .g-inter-intro::before { content: ""; position: absolute; z-index: -1; left: 50%; top: 50%; width: min(900px, 96vw); height: 300%; transform: translate(-50%, -50%); pointer-events: none;
  background: radial-gradient(closest-side, rgba(var(--g-acc, 168, 230, 217), .1), rgba(var(--g-acc, 168, 230, 217), 0)), rgba(12, 13, 12, .74);
  -webkit-backdrop-filter: blur(12px) saturate(1.2); backdrop-filter: blur(12px) saturate(1.2);
  -webkit-mask: radial-gradient(closest-side, #000 45%, transparent); mask: radial-gradient(closest-side, #000 45%, transparent); }
html body .g-sx .g-inter-sub { color: #ECEBE5 !important; font-weight: 400 !important; text-shadow: 0 1px 12px rgba(0, 0, 0, .5); }
html body .g-sx .g-inter-intro p.g-hd.g-hd { color: #FFFFFF !important; }
html body .g-sx .g-inter-intro .g-hd-line { background: repeating-linear-gradient(90deg, rgba(244, 243, 238, .85) 0 4px, transparent 4px 7px); }
/* 21 Dec: the Work page's Shots match the home Shots: the same card (8px light mat), the hint at the foot */
html body .g-shots-cv .g-ct-b { padding: 8px; }
html body .g-shots-cv .g-ct img { inset: 8px; width: calc(100% - 16px); height: calc(100% - 16px); }
html body .g-shots-cv .g-ct-cap { left: 8px; right: 8px; bottom: 8px; }
html body .g-shots-cv .g-cv-hint { top: auto; bottom: 88px; z-index: 4; }
@keyframes g-pulse {
  0%, 100% { box-shadow: 0 0 6px 1px rgba(var(--g-ink), 0.4), 0 0 22px 5px rgba(var(--g-ink), 0.12); }
  50% { box-shadow: 0 0 9px 2px rgba(var(--g-ink), 0.55), 0 0 34px 9px rgba(var(--g-ink), 0.18); }
}
`

function ensureStyle() {
    if (typeof document === "undefined") return
    let s = document.getElementById("ginci-site-css")
    if (!s) {
        s = document.createElement("style")
        s.id = "ginci-site-css"
        document.head.appendChild(s)
    }
    if (s.textContent !== CSS) s.textContent = CSS
}

// ---------- Theme ----------
function readTheme() {
    try {
        return localStorage.getItem(KEY) === "light" ? "light" : "dark"
    } catch (e) {
        return "dark"
    }
}

function applyTheme(theme: string) {
    if (typeof document === "undefined") return
    document.documentElement.dataset.ginciTheme = theme
    // Browser chrome (iOS Safari status/tool bars, Android address bar) takes the page colour: keep it in step.
    let tc = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
    if (!tc) { tc = document.createElement("meta"); tc.name = "theme-color"; document.head.appendChild(tc) }
    tc.content = theme === "light" ? "#EDEDEE" : "#121211"
    window.dispatchEvent(new CustomEvent("ginci-theme", { detail: theme }))
}

function setTheme(theme: string) {
    applyTheme(theme)
    try {
        localStorage.setItem(KEY, theme)
    } catch (e) {}
}

const SUN = (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="4.5" fill="currentColor" stroke="currentColor" strokeWidth="1.5" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
)
const MOON = (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    </svg>
)

// 22 Dec: one button. Shows the current theme's icon; a click switches to the other theme.
function ThemePill({ style, forwardedRef }: { style?: any; forwardedRef?: any }) {
    const [theme, setT] = useState("dark")
    useEffect(() => {
        setT(document.documentElement.dataset.ginciTheme === "light" ? "light" : "dark")
        const on = (e: any) => setT(e.detail)
        window.addEventListener("ginci-theme", on)
        return () => window.removeEventListener("ginci-theme", on)
    }, [])
    const next = theme === "light" ? "dark" : "light"
    return (
        <button ref={forwardedRef} type="button" data-framer-name="Theme toggle" className="g-pill g-pill-one"
            aria-label={`Switch to ${next} theme`} title={`Switch to ${next} theme`}
            onClick={() => { setTheme(next); setT(next) }}
            style={{ ...style, width: 36, height: 36, padding: 0, display: "grid", placeItems: "center", borderRadius: 999, boxSizing: "border-box", cursor: "pointer", color: "#F4F3EE" }}>
            <span key={theme} className="g-pill-ic">{theme === "light" ? SUN : MOON}</span>
        </button>
    )
}

// Apply to the Theme toggle in the nav (on every page). Renders the sun/moon
// switch in its place and starts the site FX.
export function withThemeToggle(Component: any): ComponentType {
    return forwardRef((props: any, ref) => {
        useEffect(() => {
            ensureStyle()
            applyTheme(readTheme())
            setupFX()
            const t1 = setTimeout(setupFX, 700)
            const t2 = setTimeout(setupFX, 2000)
            return () => {
                clearTimeout(t1)
                clearTimeout(t2)
            }
        }, [])
        const { style } = props
        return <ThemePill forwardedRef={ref} style={{ position: style?.position, top: style?.top, left: style?.left, right: style?.right, bottom: style?.bottom, transform: style?.transform, flexShrink: 0 }} />
    })
}

// ---------- Case study: "Read the full story" ----------
// Apply to the "Read the full story" button. Unfolds the case study's Body.
export function withStoryToggle(Component: any): ComponentType {
    return forwardRef((props: any, ref) => {
        const local = useRef<HTMLElement | null>(null)
        const [open, setOpen] = useState(false)
        useEffect(() => {
            ensureStyle()
            document.documentElement.toggleAttribute("data-g-story", open)
            const el = local.current
            if (el) {
                const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
                let n = walker.nextNode()
                while (n) {
                    const v = n.nodeValue || ""
                    if (/read the full story|read more|show less|short version/i.test(v)) {
                        const to = open ? "Short version" : "Read more"
                        n.nodeValue = v === v.toUpperCase() ? to.toUpperCase() : to
                    }
                    n = walker.nextNode()
                }
            }
            if (open) {
                const body = document.querySelector('[data-framer-name="Body"]')
                body && body.querySelectorAll("[data-g-rv]").forEach((k) => k.setAttribute("data-g-in", ""))
            }
            requestAnimationFrame(() => tocUpdate && tocUpdate())
        }, [open])
        useEffect(() => () => document.documentElement.removeAttribute("data-g-story"), [])
        const setRef = (node: HTMLElement | null) => {
            local.current = node
            if (typeof ref === "function") ref(node)
            else if (ref) (ref as any).current = node
        }
        return (
            <Component {...props} ref={setRef} role="button" tabIndex={0} aria-expanded={open}
                onClick={(e: any) => { e.preventDefault(); setOpen((o) => !o) }}
                onKeyDown={(e: any) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpen((o) => !o) } }}
                style={{ ...props.style, cursor: "pointer" }} />
        )
    })
}

// About statement: the words blur up into place every time "More about me" opens (Framer's own reveal runs once on
// load, while the section is still closed). Closing clears it so the next open plays it again.
let aboutAnims: Animation[] = []
let stDoneT = 0
// 3 Dec: the About becomes the studio. The same copy is in the Framer text (for search and no-JS); this renders the
// designed version: paragraphs alternate left and right, and the words arrive one after another.
const STUDIO_COPY = [
    "Ginci Designs is a product design studio for teams building products people trust with their money, their food and their work. We make complex products feel simple from the very first tap.",
    "Every project starts with your users. We ask the sharp questions early, prototype fast and test with real people, so every screen earns its place and every decision has a reason.",
    "We bring a stylist’s eye and an engineer’s patience to the details others skip, because that is where trust is won. If it doesn’t feel right, it isn’t done.",
]
// 20 Dec: the studio is "How we work": a heading, four steps with cube glyphs, then the CTA. Steps and glyphs live here
// together so the whole section can be swapped for another idea. Glyph rows: "x" = a cube, "*" = a colourway glint.
const STUDIO_HEAD = "How we work"
// 21 Dec (studio v3): bigger cards, each with a living pixel icon, the site's pixel hover,
// a split header (section label + title on the left, intro + a four-step track on the right) and a split close
// (headline + supporting copy on the left, the button on the right). t = title, d = line, v = the mono tag over the title.
const STUDIO_STEPS = [
    { t: "Listen", v: "Discovery", d: "We begin with the people who will use the product, and ask the hard questions before a single screen exists." },
    { t: "Shape", v: "Prototype", d: "Ideas become working prototypes within days, so decisions are made on real screens, not slides." },
    { t: "Test", v: "Validate", d: "Real users try every key flow before launch. Whatever confuses them is fixed, not explained." },
    { t: "Ship", v: "Deliver", d: "We finish the details others leave for later, and stay close through launch. That is where trust is earned." },
]
const STUDIO_INTRO = "Every product we take on moves through the same four steps, from the first conversation to launch day."
const STUDIO_CTA = "Have a product that deserves this kind of care?" // 10 Dec: reworked
const STUDIO_CTA_SUB = "Bring it to us at any stage, from a first idea on a napkin to a live product that needs fixing. We reply within two working days."
function renderStudio(): HTMLElement | null {
    const st = document.querySelector<HTMLElement>('[data-framer-name^="Statement"]')
    if (!st) return null
    const sec = st.closest<HTMLElement>('[data-framer-name="04 About"]')
    if (!sec) return null
    if (sec.querySelector(".g-studio")) return sec
    const box = document.createElement("div"); box.className = "g-studio g-st2"
    const words = (t: string) => t.split(/\s+/).map((w) => `<span class="g-aw">${w}</span>`).join(" ")
    const glyph = (g: string[], k: number) => g.join("").split("").map((c, j) => {
        const x = j % 5, y = Math.floor(j / 5), d = Math.round(k * 220 + (4 - y) * 70 + x * 24 + hash2(x, y, 91 + k) * 60)
        return `<i class="${c === "x" ? "on" : c === "*" ? "on g-gl" : ""}" style="--d:${d}ms;--h:${(x + y) * 40}ms"></i>`
    }).join("")
    box.classList.add("g-s3") // 22 Dec: a pixel stage (see setupStudio3)
    box.innerHTML = `<p class="g-st-lab">Studio</p><p class="g-s3-h">${STUDIO_HEAD}</p><p class="g-s3-intro">${STUDIO_INTRO}</p>` +
        `<div class="g-s3-stage"><canvas class="g-s3-field" aria-hidden="true"></canvas><span class="g-s3-tile"><canvas class="g-s3-big" aria-hidden="true"></canvas></span>` +
        `<div class="g-s3-copy" aria-live="polite"><em class="g-s3-n"></em><b class="g-s3-t"></b><span class="g-s3-d"></span></div></div>` +
        `<div class="g-s3-tabs" role="tablist">${STUDIO_STEPS.map((x, k) => `<button type="button" class="g-s3-tab" role="tab" aria-selected="false"><span class="g-s3-ti"><canvas aria-hidden="true"></canvas></span><em>0${k + 1}</em><b>${x.t}</b><i class="g-s3-bar" aria-hidden="true"></i></button>`).join("")}</div>`
    const cta = document.createElement("div"); cta.className = "g-cta" // 10 Dec: a question, one line, and a real button
    cta.innerHTML = `<p class="g-sp">${words(STUDIO_CTA)}</p><p class="g-cta-sub">${STUDIO_CTA_SUB}</p><a class="g-cta-btn" href="#contact"><span>Start a project</span><i aria-hidden="true">→</i></a>`
    cta.querySelector("a")!.addEventListener("click", (e) => {
        const c = document.querySelector<HTMLElement>('[data-framer-name="05 Contact"]'); if (!c) return
        e.preventDefault(); c.scrollIntoView({ behavior: "smooth", block: "start" })
    })
    box.appendChild(cta)
    setupStudio3(box)
    let hide: HTMLElement = st // the outermost wrapper inside the section that holds only the statement
    for (let e = st.parentElement; e && e !== sec; e = e.parentElement) if ((e.textContent || "").trim() === (st.textContent || "").trim()) hide = e
    hide.setAttribute("data-g-studio", ""); sec.appendChild(box) // the Framer text stays in the page for search; this is what people see
    sec.querySelectorAll(":scope > canvas.g-panel").forEach((e) => e.remove())
    sec.querySelectorAll(":scope > i.g-depth, :scope > canvas.g-iedge").forEach((e) => e.remove())
    sec.querySelectorAll(":scope > canvas.g-break").forEach((e) => e.remove()) // 20 Dec: no break cubes or dark fill; the page background stays
    const lab = sec.querySelector('[data-framer-name="About"] p'); if (lab && lab.textContent === "About") lab.textContent = "The studio"
    return sec
}
// 22 Dec (2): the studio as a pixel stage. The four steps play in turn (hover or tap picks one). Each step has a looping
// 13x13 cube icon, drawn smoothly (cells fade in and out, so motion runs between cells), on a light tile so it stands
// out. The stage behind is a soft field of cubes that acts out the step: sound rings (Listen), screens being drawn
// (Shape), a scan line with passes (Test) and streaks heading out (Ship). The tabs below double as the tracker.
const S3_N = 13
const s3cl = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
const s3ease = (v: number) => { v = s3cl(v); return v * v * (3 - 2 * v) }
const S3_SDF: ((dx: number, dy: number) => number)[] = [
    (dx, dy) => Math.max(Math.abs(dx), Math.abs(dy)) - 4.4,
    (dx, dy) => (Math.abs(dx) + Math.abs(dy)) / 1.3 - 4.4,
    (dx, dy) => Math.hypot(dx, dy) - 4.8,
    (dx, dy) => Math.min(Math.max(Math.abs(dx) - 1.4, Math.abs(dy) - 5), Math.max(Math.abs(dy) - 1.4, Math.abs(dx) - 5)),
]
const S3_CHECK = [[3, 7], [4, 8], [5, 9], [6, 8], [7, 7], [8, 6], [9, 5], [10, 4]]
const S3_ARROW = new Set(["0,0", "-1,0", "-2,0", "-3,0", "-4,0", "-5,0", "-1,-1", "-2,-2", "-1,1", "-2,2", "-3,-3", "-3,3"])
// each returns [how lit 0..1, colourway accent?]
const S3_ICONS: ((t: number, x: number, y: number) => [number, boolean])[] = [
    (t, x, y) => { // Listen: an equaliser, the bars rise and fall smoothly
        if (x % 2) return [0, false]
        const H = 2 + 9 * (0.5 + 0.5 * Math.sin(t * 2.3 + x * 0.85)) * (0.65 + 0.35 * Math.sin(t * 1.15 + x * 0.41)), lv = S3_N - y
        const v = s3cl(H - (lv - 1)); return [v, v > 0 && lv === Math.ceil(H)]
    },
    (t, x, y) => { // Shape: a square becomes a diamond, a circle, a plus
        const P = 2.2, i = Math.floor(t / P) % 4, e = s3ease(((t % P) / P - 0.5) / 0.45), dx = x - 6, dy = y - 6
        if (!dx && !dy) return [0.55 + 0.45 * Math.sin(t * 3), true]
        const d = S3_SDF[i](dx, dy) * (1 - e) + S3_SDF[(i + 1) % 4](dx, dy) * e
        return [s3cl(1 - Math.abs(d) / 0.8), false]
    },
    (t, x, y) => { // Test: a viewfinder scans the screen, then a check draws itself
        if ((x === 0 || x === 12) && (y <= 1 || y >= 11) || (y === 0 || y === 12) && (x <= 1 || x >= 11)) return [0.95, false]
        if (x < 2 || x > 10 || y < 2 || y > 10) return [0, false]
        const s = t % 4.2
        if (s < 1.7) { const p = 1.6 + (s / 1.7) * 9.6, d = y - p; return d > 0.6 ? [0, false] : d > -0.6 ? [1 - Math.abs(d) / 0.6, true] : [s3cl(0.32 + d * 0.08), false] }
        const out = s3cl((s - 3.6) / 0.6)
        for (let i = 0; i < S3_CHECK.length; i++) if (S3_CHECK[i][0] === x && S3_CHECK[i][1] === y) return [s3cl((s - 1.75 - i * 0.09) / 0.14) * (1 - out), true]
        return [0, false]
    },
    (t, x, y) => { // Ship: an arrow flies out to the right, its trail behind it
        const h = -1 + ((t * 5.2) % 20), dx = x - h, i0 = Math.floor(dx), f = dx - i0, dy = y - 6
        const at = (i: number) => (S3_ARROW.has(i + "," + dy) ? 1 : 0)
        let v = at(i0) * (1 - f) + at(i0 + 1) * f
        if (!v && (dy === -2 || dy === 2) && dx < -6 && dx > -10) v = 0.28 * (1 + (dx + 6) / 4)
        if (!v && dy === 0 && dx < -7 && dx > -12) v = 0.32 * (1 + (dx + 7) / 5)
        return [s3cl(v), Math.abs(dx) < 1 && dy === 0]
    },
]
const s3Tone = () => { const a = GPAL[gPalIx()], d = GPAL_D[gPalIx()]; return a.map((c, i) => Math.round(c * 0.45 + d[i] * 0.55)).join(", ") }
function s3Icon(cv: HTMLCanvasElement, k: number, t: number, tile: boolean) {
    const ctx = cv.getContext("2d"); if (!ctx || !cv.width) return
    const W = cv.width, gap = Math.max(1, Math.round(W / 70)), c = (W - gap * (S3_N - 1)) / S3_N
    const on = tile ? "18, 18, 17" : "244, 243, 238", acc = tile ? s3Tone() : GPAL[gPalIx()].join(", "), off = tile ? "rgba(18, 18, 17, .07)" : "rgba(244, 243, 238, .08)"
    ctx.clearRect(0, 0, W, W)
    for (let y = 0; y < S3_N; y++) for (let x = 0; x < S3_N; x++) {
        const [v, a] = S3_ICONS[k](t, x, y), px = Math.round(x * (c + gap)), py = Math.round(y * (c + gap)), sz = Math.round(c)
        ctx.fillStyle = off; ctx.fillRect(px, py, sz, sz)
        if (v > 0.01) { ctx.fillStyle = `rgba(${a ? acc : on}, ${v.toFixed(3)})`; ctx.fillRect(px, py, sz, sz) }
    }
}
const S3_RECTS = [[0.06, 0.1, 0.2, 0.42], [0.3, 0.16, 0.22, 0.5], [0.58, 0.08, 0.16, 0.34], [0.78, 0.22, 0.17, 0.6], [0.1, 0.62, 0.3, 0.28], [0.5, 0.72, 0.24, 0.2]]
// how lit a cell of the stage field is for step k (0..1, before the soft cap)
function s3Mode(k: number, t: number, cx: number, cy: number, w: number, h: number, ox: number, oy: number, gx: number, gy: number): number {
    if (k === 0) { const r = Math.hypot(cx - ox, cy - oy), wv = Math.sin(r / 34 - t * 2.4); return Math.pow(Math.max(0, wv), 5) * Math.max(0, 1 - r / (w * 0.9)) } // sound rings
    if (k === 1) { // screens drawing themselves, one after another
        let v = 0
        for (let i = 0; i < S3_RECTS.length; i++) {
            const [rx, ry, rw, rh] = S3_RECTS[i], x0 = rx * w, y0 = ry * h, x1 = x0 + rw * w, y1 = y0 + rh * h
            if (cx < x0 - 6 || cx > x1 + 6 || cy < y0 - 6 || cy > y1 + 6) continue
            const ph = (t * 0.22 + i * 0.17) % 1, grow = s3ease(ph / 0.55), fade = 1 - s3ease((ph - 0.8) / 0.2)
            const edge = Math.min(Math.abs(cx - x0), Math.abs(cx - x1), Math.abs(cy - y0), Math.abs(cy - y1)) < 7
            if (edge) { const per = 2 * (x1 - x0 + y1 - y0), pos = cy <= y0 + 7 ? cx - x0 : cx >= x1 - 7 ? (x1 - x0) + (cy - y0) : cy >= y1 - 7 ? (x1 - x0) + (y1 - y0) + (x1 - cx) : per - (cy - y0); if (pos / per < grow) v = Math.max(v, 0.8 * fade) }
            else if (grow >= 1) v = Math.max(v, 0.16 * fade)
        }
        return v
    }
    if (k === 2) { // a scan band sweeps down; a few cells it passes light up as checks
        const ys = (((t * 0.32) % 1.3) - 0.15) * h, d = cy - ys
        let v = Math.exp(-(d / 18) * (d / 18)) * 0.75
        if (d < 0 && d > -140 && hash2(gx, gy, 5) > 0.975) v = Math.max(v, 0.9 * (1 + d / 140))
        return v
    }
    // streaks heading out to the right on some rows
    if (hash2(0, gy, 9) < 0.55) return 0
    const sp = 90 + 160 * hash2(1, gy, 9), L = 60 + 90 * hash2(2, gy, 9), xp = ((t * sp + hash2(3, gy, 9) * (w + 300)) % (w + 300)) - 150, d = xp - cx
    return d >= 0 && d < L ? 0.85 * (1 - d / L) : 0
}
function s3Field(cv: HTMLCanvasElement, t: number, k: number, pk: number, mix: number, px: number, py: number, ox: number, oy: number) {
    const ctx = cv.getContext("2d"); if (!ctx || !cv.width) return
    const dpr = cv.width / Math.max(1, cv.clientWidth), w = cv.clientWidth, h = cv.clientHeight, cell = window.innerWidth < 810 ? 11 : 14, acc = GPAL[gPalIx()].join(", ")
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h)
    for (let gy = 0; gy * cell < h; gy++) for (let gx = 0; gx * cell < w; gx++) {
        const cx = gx * cell + cell / 2, cy = gy * cell + cell / 2
        let m = s3Mode(k, t, cx, cy, w, h, ox, oy, gx, gy) * mix
        if (mix < 1) m += s3Mode(pk, t, cx, cy, w, h, ox, oy, gx, gy) * (1 - mix)
        let a = 0.028 + 0.2 * m
        if (px >= 0) { const d = Math.hypot(cx - px, cy - py); if (d < 180) a += 0.14 * (1 - d / 180) * (1 - d / 180) }
        ctx.fillStyle = m > 0.55 && hash2(gx, gy, k + 11) > 0.7 ? `rgba(${acc}, ${(a * 1.6).toFixed(3)})` : `rgba(244, 243, 238, ${a.toFixed(3)})`
        ctx.fillRect(gx * cell + 1.5, gy * cell + 1.5, cell - 3, cell - 3)
    }
}
function setupStudio3(box: HTMLElement) {
    const tabs = Array.from(box.querySelectorAll<HTMLElement>(".g-s3-tab")), icons = tabs.map((b) => b.querySelector("canvas")!)
    const big = box.querySelector<HTMLCanvasElement>(".g-s3-big")!, field = box.querySelector<HTMLCanvasElement>(".g-s3-field")!, stage = field.parentElement!
    const copy = box.querySelector<HTMLElement>(".g-s3-copy")!, nEl = copy.querySelector("em")!, tEl = copy.querySelector("b")!, dEl = copy.querySelector("span")!
    const still = reduceMotion(), DUR = 5200
    let cur = 0, prev = 0, sel = 0, on = false, raf = 0, last = 0, nextT = 0, hold = false, px = -1, py = -1
    const now = () => performance.now() / 1000
    const size = () => {
        const dpr = Math.min(2, window.devicePixelRatio || 1)
        for (const c of [big, ...icons]) { const v = Math.round(c.clientWidth * dpr); if (v && c.width !== v) { c.width = v; c.height = v } }
        const w = Math.round(field.clientWidth * dpr), h = Math.round(field.clientHeight * dpr); if (w && (field.width !== w || field.height !== h)) { field.width = w; field.height = h }
    }
    const origin = (): [number, number] => {
        const s = stage.getBoundingClientRect(), r = (big.offsetWidth ? big : icons[cur]).getBoundingClientRect()
        return [r.left + r.width / 2 - s.left, r.top + r.height / 2 - s.top]
    }
    const frame = (t: number) => {
        const lt = t - sel, mix = s3ease(lt / 0.7), [ox, oy] = origin()
        if (big.offsetWidth) s3Icon(big, cur, lt, true)
        icons.forEach((c, k) => s3Icon(c, k, k === cur ? lt : t, k === cur))
        s3Field(field, t, cur, prev, mix, px, py, ox, oy)
    }
    const select = (k: number) => {
        prev = cur; cur = (k + 4) % 4; sel = now()
        box.style.setProperty("--g-s3-acc", gAcc())
        tabs.forEach((b, i) => { b.setAttribute("aria-selected", String(i === cur)); b.classList.remove("g-on") })
        void box.offsetWidth; tabs[cur].classList.add("g-on")
        const st = STUDIO_STEPS[cur]; nEl.textContent = `0${cur + 1} / 0${tabs.length}  ·  ${st.v}`; tEl.textContent = st.t; dEl.textContent = st.d
        copy.classList.remove("g-in"); void copy.offsetWidth; copy.classList.add("g-in")
        clearTimeout(nextT); if (on && !still && !hold) nextT = window.setTimeout(() => select(cur + 1), DUR)
        size(); frame(still ? sel + 1.9 : sel)
    }
    const loop = (ms: number) => {
        raf = 0; if (!on || still) return
        const r = box.getBoundingClientRect()
        if (!document.hidden && r.bottom > 0 && r.top < window.innerHeight && ms - last > 30) { last = ms; frame(now()) }
        raf = requestAnimationFrame(loop)
    }
    tabs.forEach((b, k) => {
        b.addEventListener("click", () => { if (k !== cur) select(k) })
        b.addEventListener("pointerenter", (e) => { if ((e as PointerEvent).pointerType === "mouse" && k !== cur) select(k) })
    })
    box.addEventListener("pointerenter", (e) => { if ((e as PointerEvent).pointerType !== "mouse") return; hold = true; box.classList.add("g-s3-hold"); clearTimeout(nextT) })
    box.addEventListener("pointerleave", () => { if (!hold) return; hold = false; box.classList.remove("g-s3-hold"); select(cur) })
    stage.addEventListener("pointermove", (e) => { const r = field.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top })
    stage.addEventListener("pointerleave", () => { px = py = -1 })
    ;(box as any).__s3 = (open: boolean) => {
        on = open; clearTimeout(nextT); cancelAnimationFrame(raf); raf = 0
        box.classList.remove("g-s3-on")
        if (open) { void box.offsetWidth; box.classList.add("g-s3-on"); select(0); if (!still) raf = requestAnimationFrame(loop) }
    }
    window.addEventListener("resize", () => { if (on) { size(); frame(now()) } })
    select(0)
}
function playAboutWords(open: boolean) {
    if (typeof document === "undefined") return
    aboutAnims.forEach((a) => a.cancel()); aboutAnims = []
    const st = renderStudio()
    setupHeads()
    const wash = st && (st as any).__gWash
    wash && wash(open ? 1 : 0)
    const box = st && st.querySelector<HTMLElement>(".g-st2")
    if (box) { clearTimeout(stDoneT); box.classList.remove("g-st-run", "g-st-done"); box.querySelectorAll<HTMLElement>(".g-gl").forEach((e) => (e.style.background = gAcc())); if (open) { void box.offsetWidth; box.classList.add("g-st-run"); stDoneT = window.setTimeout(() => box.classList.add("g-st-done"), 2000) } }
    if (box && (box as any).__s3) (box as any).__s3(open)
    if (!open || !st || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let k = 0
    for (const p of Array.from(st.querySelectorAll<HTMLElement>(".g-sp"))) {
        for (const w of Array.from(p.querySelectorAll<HTMLElement>(".g-aw")))
            aboutAnims.push(w.animate(
                [{ opacity: 0, filter: "blur(8px)", transform: "translateY(0.4em)" }, { opacity: 1, filter: "blur(0px)", transform: "none" }],
                { duration: 760, delay: 260 + k++ * 42, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "both" }))
        k += 6 // a short breath between paragraphs
    }
    for (const e of Array.from(st.querySelectorAll<HTMLElement>(".g-cta-sub, .g-cta-btn")))
        aboutAnims.push(e.animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }],
            { duration: 700, delay: 260 + k++ * 42, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "both" }))
}

// 20 Dec (round): where the studio and Featured work should land, under the nav (and above the phone menu button)
const navBottom = () => { const nv = Array.from(document.querySelectorAll<HTMLElement>('[data-framer-name="Nav (fixed)"]')).find((e) => e.offsetWidth); return nv ? Math.max(0, Math.min(140, nv.getBoundingClientRect().bottom)) : 72 }
function studioTop(sec: HTMLElement) { // the scroll position that centres the open studio in the free space (its top if it can't fit)
    const box = sec.querySelector<HTMLElement>(".g-st2") || sec, rb = box.getBoundingClientRect(), nb = navBottom()
    const room = window.innerHeight - nb - (window.innerWidth < 810 ? 76 : 0)
    return Math.round(window.scrollY + rb.top - nb - Math.max(12, (room - rb.height) / 2))
}
// ---------- About: collapsed under the hero, opened by "More about me" ----------
// Apply to the "More about me" chip. Toggles the "04 About" section and swaps
// the chip's word More/Less.
export function withAboutToggle(Component: any): ComponentType {
    return forwardRef((props: any, ref) => {
        const local = useRef<HTMLElement | null>(null)
        const [open, setOpen] = useState(false)
        const clicked = useRef(false)
        useEffect(() => {
            ensureStyle()
            document.documentElement.toggleAttribute("data-g-about", open)
            const el = local.current
            if (!el) return
            const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
            let n = walker.nextNode()
            while (n) {
                const v = n.nodeValue || ""
                if (/\b(more|less)\b/i.test(v))
                    n.nodeValue = v.replace(/\b(more|less)\b/i, (w) => {
                        const to = open ? "less" : "more"
                        return w === w.toUpperCase() ? to.toUpperCase() : w[0] === w[0].toUpperCase() ? to[0].toUpperCase() + to.slice(1) : to
                    }).replace(/[↓↑]/, open ? "↑" : "↓")
                n = walker.nextNode()
            }
            playAboutWords(open)
            if (open) {
                // 20 Dec: the visible one (each breakpoint has its own copy; the first in the page can be a hidden one)
                const sec = Array.from(document.querySelectorAll<HTMLElement>('[data-framer-name="04 About"]')).find((e) => e.offsetWidth) || null
                sec && sec.querySelectorAll("[data-g-rv]").forEach((k) => k.setAttribute("data-g-in", ""))
                // 20 Dec: a short, smooth scroll so the opened studio sits centred under the nav, all of it on screen
                if (sec && clicked.current) {
                    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
                    // wait for the section to finish opening, then glide its top to the top of the screen (and settle there)
                    const go = (b: ScrollBehavior, max = 1e9) => { const y = studioTop(sec), d = Math.abs(y - window.scrollY); if (d > 4 && d < max) window.scrollTo({ top: y, behavior: b }) }
                    // 20 Dec: the section stays 0 tall for a moment and gains its top margin as it expands: wait until its
                    // height and position hold still, then scroll (a small settle afterwards, never a yank if they scrolled on)
                    let n = 0, lastTop = NaN
                    const wait = () => {
                        const top = Math.round(sec.getBoundingClientRect().top + window.scrollY)
                        if ((sec.offsetHeight < 120 || top !== lastTop) && n++ < 60) { lastTop = top; setTimeout(wait, 50); return }
                        go(reduce ? "auto" : "smooth")
                        setTimeout(() => go(reduce ? "auto" : "smooth", 160), 1100)
                    }
                    setTimeout(wait, 60)
                }
            }
            clicked.current = false
        }, [open])
        // 21 Dec (k): the studio no longer closes the moment it leaves the screen. It waits until the reader is well into
        // Work (studio bottom at least a full screen above, Work's top above the screen), and only then, once scrolling has
        // come to rest (no scroll for 260ms, no finger on the glass), collapses it in one frame and puts the page back by
        // exactly the height lost. Doing it at rest means it never fights a wheel or momentum scroll (Safari/iOS included).
        useEffect(() => {
            if (!open) return
            const sec = Array.from(document.querySelectorAll<HTMLElement>('[data-framer-name="04 About"]')).find((e) => e.offsetWidth)
            if (!sec) return
            const work = () => Array.from(document.querySelectorAll<HTMLElement>('[data-framer-name="03 Work (index)"]')).find((e) => e.offsetWidth) || null
            let idle: any = 0, touching = false, done = false
            const deepInWork = () => {
                const r = sec.getBoundingClientRect(), w = work()
                if (r.height < 200 || r.bottom > -window.innerHeight) return false
                return !w || w.getBoundingClientRect().top < 0
            }
            const close = () => {
                if (done || touching || !deepInWork() || document.documentElement.hasAttribute("data-g-closing")) return
                done = true; detach()
                const root = document.documentElement
                const anchor = () => { // the first thing below the studio that is on screen (falls back to Featured work)
                    const els = Array.from(document.querySelectorAll<HTMLElement>('[data-framer-name="03 Work (index)"] [data-framer-name], .g-inter, [data-framer-name="03 Shelf"]'))
                    return els.find((e) => { const q = e.getBoundingClientRect(); return e.offsetWidth && q.bottom > 0 && q.top < window.innerHeight }) || work()
                }
                const a = anchor(), before = a ? a.getBoundingClientRect().top : 0
                const fix = () => { if (a) { const d = a.getBoundingClientRect().top - before; if (Math.abs(d) > 0.5) window.scrollBy({ top: d, behavior: "instant" as ScrollBehavior }) } }
                root.setAttribute("data-g-snap", ""); root.style.setProperty("overflow-anchor", "none")
                root.removeAttribute("data-g-about") // collapse now, in this frame, and put the page back before it paints
                fix()
                setOpen(false)
                let n = 0
                const place = () => { // keep the anchor still on every frame until the section has collapsed for good
                    fix()
                    if (n++ < 40 && (n < 6 || sec.offsetHeight > 0)) requestAnimationFrame(place)
                    else { root.removeAttribute("data-g-snap"); root.style.removeProperty("overflow-anchor") }
                }
                place()
            }
            const arm = () => { clearTimeout(idle); if (!done && deepInWork()) idle = setTimeout(close, 260) }
            const onScroll = () => arm()
            const onTouchStart = () => { touching = true; clearTimeout(idle) }
            const onTouchEnd = () => { touching = false; arm() }
            const detach = () => {
                clearTimeout(idle)
                window.removeEventListener("scroll", onScroll)
                window.removeEventListener("touchstart", onTouchStart)
                window.removeEventListener("touchend", onTouchEnd)
                window.removeEventListener("touchcancel", onTouchEnd)
            }
            window.addEventListener("touchstart", onTouchStart, { passive: true })
            window.addEventListener("touchend", onTouchEnd, { passive: true })
            window.addEventListener("touchcancel", onTouchEnd, { passive: true })
            window.addEventListener("scroll", onScroll, { passive: true })
            return detach
        }, [open])
        // 21 Dec: closing runs the pixels in reverse (the page builds itself back), then the section folds away
        const toggle = () => {
            if (!open) { setOpen(true); return }
            const root = document.documentElement
            if (root.hasAttribute("data-g-closing")) return
            const sec = Array.from(document.querySelectorAll<HTMLElement>('[data-framer-name="04 About"]')).find((e) => e.offsetWidth) as any
            const ms = (sec && sec.__gSpace && sec.__gSpace(false)) || 0
            root.setAttribute("data-g-closing", "")
            setTimeout(() => { setOpen(false); setTimeout(() => root.removeAttribute("data-g-closing"), 520) }, ms)
        }
        const setRef = (node: HTMLElement | null) => {
            local.current = node
            if (typeof ref === "function") ref(node)
            else if (ref) (ref as any).current = node
        }
        return (
            <Component {...props} ref={setRef} role="button" tabIndex={0} aria-expanded={open} aria-controls="about"
                onClick={(e: any) => { e.preventDefault(); clicked.current = true; toggle() }}
                onKeyDown={(e: any) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); clicked.current = true; toggle() } }}
                style={{ ...props.style, cursor: "pointer" }} />
        )
    })
}

// ---------- Playground rows: open /playground/<slug> ----------
// Apply to the repeated row in the "Playground list". The row holds a hidden text layer named "Link slug"
// bound to the item's Link slug field. Clicking (or Enter) opens the item's page; Cmd/Ctrl-click opens a new tab.
export function withPlaygroundLink(Component: any): ComponentType {
    return forwardRef((props: any, ref) => {
        const local = useRef<HTMLElement | null>(null)
        const href = () => {
            const t = local.current && local.current.querySelector('[data-framer-name="Link slug"]')
            const slug = ((t && t.textContent) || "").trim()
            return slug ? "/playground/" + slug : ""
        }
        const go = (e: any) => {
            const h = href(); if (!h) return
            if (e.metaKey || e.ctrlKey) { window.open(h, "_blank"); return }
            window.location.href = h
        }
        const setRef = (node: HTMLElement | null) => {
            local.current = node
            if (typeof ref === "function") ref(node)
            else if (ref) (ref as any).current = node
        }
        return (
            <Component {...props} ref={setRef} role="link" tabIndex={0} onClick={go}
                onKeyDown={(e: any) => { if (e.key === "Enter") go(e) }}
                style={{ ...props.style, cursor: "pointer" }} />
        )
    })
}

// ---------- Mobile menu (Phone breakpoint) ----------
// Apply to the "Menu button" layer in the nav. Opens a sidebar with the page
// links, the theme switch and the contact button. Rendered into <body>.
const MENU_LINKS = [
    { label: "Work", href: "/#work" },
    { label: "About", href: "/#about" },
    { label: "Contact", href: "/#contact" },
]
const MENU_EMAIL = "ginciDesign@outlook.com"

function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
    const [theme, setTheme] = useState("dark")
    const panel = useRef<HTMLDivElement | null>(null)
    useEffect(() => {
        if (!open) return
        setTheme(document.documentElement.dataset.ginciTheme === "light" ? "light" : "dark")
        const prev = document.body.style.overflow
        document.body.style.overflow = "hidden"
        const key = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose()
            if (e.key === "Tab" && panel.current) {
                const f = Array.from(panel.current.querySelectorAll<HTMLElement>("a,button"))
                if (!f.length) return
                const first = f[0], last = f[f.length - 1]
                if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
                else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
            }
        }
        document.addEventListener("keydown", key)
        setTimeout(() => panel.current?.querySelector<HTMLElement>("button")?.focus(), 50)
        return () => { document.body.style.overflow = prev; document.removeEventListener("keydown", key) }
    }, [open])
    const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const ease = "cubic-bezier(0.16, 1, 0.3, 1)"
    const mono = "500 11px/1 'Geist Mono', ui-monospace, monospace"
    const setT = (t: string) => {
        applyTheme(t)
        try { localStorage.setItem(KEY, t) } catch (e) {}
        setTheme(t)
    }
    const pill = (active: boolean) => ({
        flex: 1, height: 40, borderRadius: 999, cursor: "pointer",
        border: "1px solid " + (active ? "#F4F3EE" : "rgba(244,243,238,0.16)"),
        background: active ? "#F4F3EE" : "transparent", color: active ? "#121211" : "#F4F3EE",
        font: "500 14px/1 Outfit, sans-serif",
    })
    return (
        <div id="g-menu" aria-hidden={!open} style={{ position: "fixed", inset: 0, zIndex: 60, pointerEvents: open ? "auto" : "none" }}>
            <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.55)", opacity: open ? 1 : 0, transition: reduce ? "none" : "opacity 0.3s ease" }} />
            <div ref={panel} role="dialog" aria-modal="true" aria-label="Menu"
                style={{
                    position: "absolute", top: 0, right: 0, bottom: 0, width: "min(86vw, 360px)", boxSizing: "border-box",
                    background: "#0B0B0A", borderLeft: "1px solid rgba(244,243,238,0.1)", padding: "18px 24px 28px",
                    display: "flex", flexDirection: "column", color: "#F4F3EE",
                    transform: open ? "translateX(0)" : "translateX(100%)", transition: reduce ? "none" : `transform 0.45s ${ease}`,
                }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", height: 44 }}>
                    <span style={{ font: mono, letterSpacing: "0.08em", textTransform: "uppercase", color: "#85847E" }}>Menu</span>
                    <button onClick={onClose} aria-label="Close menu"
                        style={{ width: 44, height: 44, borderRadius: 999, border: "1px solid rgba(244,243,238,0.16)", background: "transparent", color: "#F4F3EE", fontSize: 18, cursor: "pointer" }}>✕</button>
                </div>
                <nav style={{ display: "flex", flexDirection: "column", marginTop: 32 }}>
                    {MENU_LINKS.map((l) => (
                        <a key={l.href} href={l.href} onClick={onClose}
                            style={{ font: "500 34px/1.1 Outfit, sans-serif", letterSpacing: "-0.02em", color: "#F4F3EE", textDecoration: "none", padding: "14px 0", borderBottom: "1px solid rgba(244,243,238,0.08)" }}>
                            {l.label}
                        </a>
                    ))}
                </nav>
                <div style={{ marginTop: 32 }}>
                    <div style={{ font: mono, letterSpacing: "0.08em", textTransform: "uppercase", color: "#85847E", marginBottom: 12 }}>Theme</div>
                    <div role="group" aria-label="Theme" style={{ display: "flex", gap: 8 }}>
                        <button aria-pressed={theme === "dark"} onClick={() => setT("dark")} style={pill(theme === "dark")}>Dark</button>
                        <button aria-pressed={theme === "light"} onClick={() => setT("light")} style={pill(theme === "light")}>Light</button>
                    </div>
                </div>
                <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: 14 }}>
                    <a href={`mailto:${MENU_EMAIL}`} onClick={onClose}
                        style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 52, borderRadius: 999, background: "#F4F3EE", color: "#121211", font: "500 16px/1 Outfit, sans-serif", textDecoration: "none" }}>
                        Get in touch
                    </a>
                    <span style={{ font: mono, color: "#85847E", textAlign: "center" }}>hi@ginciDesign.com</span>
                </div>
            </div>
        </div>
    )
}

export function withMobileMenu(Component: any): ComponentType {
    return forwardRef((props: any, ref) => {
        const [open, setOpen] = useState(false)
        const [mounted, setMounted] = useState(false)
        useEffect(() => { ensureStyle(); setMounted(true) }, [])
        return (
            <>
                <Component ref={ref} {...props} role="button" tabIndex={0} aria-label="Open menu" aria-expanded={open}
                    onClick={() => setOpen(true)}
                    onKeyDown={(e: any) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpen(true) } }}
                    style={{ ...props.style, cursor: "pointer" }} />
                {mounted ? createPortal(<MobileMenu open={open} onClose={() => setOpen(false)} />, document.body) : null}
            </>
        )
    })
}

// ---------- Project preview that follows the cursor (Home) ----------
// Apply to the "Hover preview" layer. Reads everything from the hovered row:
// its accent (Accent swatch), its name, and its Preview image (Preview swatch).
// Rows without a Preview image show a placeholder card in the project colour.
// Rendered into <body>, so it isn't clipped by the Work section.
type PreviewData = { color: string; label: string; src: string | null; phrase?: string }

const CHIP_PHRASES = ["See what we did", "Take a closer look", "Read the case study", "See how we did it"] // one per project, in turn
function rowData(row: Element): PreviewData {
    const color =
        getComputedStyle(row as HTMLElement).getPropertyValue("--g-accent").trim() ||
        "#F4F3EE"
    const name = row.querySelector('[data-framer-name="Name"]')
    const img = row.querySelector(
        '[data-framer-name="Preview swatch"] img'
    ) as HTMLImageElement | null
    return {
        color,
        label: (name && name.textContent ? name.textContent : "").trim(),
        phrase: CHIP_PHRASES[Math.max(0, Array.from(document.querySelectorAll('[data-framer-name^="Row / "]')).filter((r) => (r as HTMLElement).offsetWidth).indexOf(row)) % CHIP_PHRASES.length],
        src: img ? img.currentSrc || img.src : null,
    }
}

function PreviewPlaceholder({ color, label }: { color: string; label: string }) {
    const bar = (w: string) => (
        <div
            style={{
                height: 8,
                width: w,
                borderRadius: 4,
                background: "rgba(244,243,238,0.16)",
            }}
        />
    )
    return (
        <div
            style={{
                position: "absolute",
                inset: 0,
                background: color,
                display: "flex",
                alignItems: "flex-end",
                justifyContent: "center",
            }}
        >
            <span
                style={{
                    position: "absolute",
                    left: 18,
                    top: 16,
                    font: "500 12px/1 'Geist Mono', ui-monospace, monospace",
                    color: "#121211",
                }}
            >
                {label}
            </span>
            <div
                style={{
                    width: "58%",
                    height: "76%",
                    background: "#121211",
                    borderRadius: "18px 18px 0 0",
                    padding: 16,
                    boxSizing: "border-box",
                    display: "flex",
                    flexDirection: "column",
                    gap: 10,
                }}
            >
                <div
                    style={{
                        height: 10,
                        width: "42%",
                        borderRadius: 4,
                        background: "rgba(244,243,238,0.5)",
                    }}
                />
                <div style={{ height: 64, borderRadius: 10, background: color }} />
                {bar("86%")}
                {bar("64%")}
                {bar("74%")}
                {bar("52%")}
            </div>
        </div>
    )
}

export function withFollowPreview(Component: any): ComponentType {
    return forwardRef((props: any, ref) => {
        const [pos, setPos] = useState({ x: -1000, y: -1000 })
        const [on, setOn] = useState(false)
        const [data, setData] = useState<PreviewData | null>(null)
        const [reduce, setReduce] = useState(false)
        const [mounted, setMounted] = useState(false)

        useEffect(() => {
            ensureStyle()
            if (typeof window === "undefined") return
            setMounted(true)
            setReduce(window.matchMedia("(prefers-reduced-motion: reduce)").matches)
            const fine = window.matchMedia("(hover: hover) and (pointer: fine)")
            if (!fine.matches) return
            let last = { x: -1, y: -1 }
            const check = (el: Element | null) => {
                const row = el && el.closest ? el.closest('[data-framer-name^="Row / "]') : null
                setOn(!!row)
                if (row) setData(rowData(row))
            }
            const move = (e: MouseEvent) => {
                last = { x: e.clientX, y: e.clientY }
                setPos(last)
                check(e.target as Element | null)
            }
            // Re-check on scroll, so a preview doesn't linger after its row scrolls away.
            const onScroll = () => {
                if (last.x < 0) return
                check(document.elementFromPoint(last.x, last.y))
            }
            window.addEventListener("mousemove", move, { passive: true })
            window.addEventListener("scroll", onScroll, { passive: true })
            return () => {
                window.removeEventListener("mousemove", move)
                window.removeEventListener("scroll", onScroll)
            }
        }, [])

        if (!mounted) return null
        // 3 Dec: the preview image is replaced by a rounded "See what we did" chip that stands in for the cursor.
        return createPortal(
            <div id="g-preview" aria-hidden="true"
                style={{
                    opacity: on ? 1 : 0,
                    transform: `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%) scale(${on ? 1 : 0.6})`,
                    transition: reduce ? "opacity .2s ease" : `opacity .3s ease, transform .38s cubic-bezier(0.16, 1, 0.3, 1)`,
                }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" aria-hidden="true">
                    <g className="g-lid"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z" /><rect x="9.5" y="9.5" width="5" height="5" fill="currentColor" stroke="none" /></g>
                </svg>
            </div>,
            document.body
        )
    })
}

// ---------- v3: grain, rails, floating nav, section reveal, CMS accents, TOC ----------
// Runs from the nav's Theme toggle on every page. Sections are found by
// layer name: any layer named like "03 Work (index)" or "04 Section"
// (two digits + space), except "01 Hero", which has its own Framer text effect.
const REVEAL_SKIP = ["Row / ", "Hover preview", "Email underline", "Hairline", "Accent swatch", "Next accent swatch"]
let gridUpdate: null | (() => void) = null
let tocUpdate: null | (() => void) = null
let revealIO: IntersectionObserver | null = null
let watcher: MutationObserver | null = null

function swatchColor(el: Element | null) {
    if (!el) return null
    const c = getComputedStyle(el as HTMLElement).backgroundColor
    return c && c !== "rgba(0, 0, 0, 0)" && c !== "transparent" ? c : null
}

// Copy CMS colours from the hidden swatches into CSS variables.
function applyAccents() {
    document.querySelectorAll('[data-framer-name^="Row / "]').forEach((row) => {
        const c = swatchColor(row.querySelector('[data-framer-name="Accent swatch"]'))
        if (c) (row as HTMLElement).style.setProperty("--g-accent", c)
        row.setAttribute("tabindex", row.getAttribute("tabindex") || "0")
    })
    const page = swatchColor(
        document.querySelector('[data-framer-name="Header"] [data-framer-name="Accent swatch"]')
    )
    if (page) document.documentElement.style.setProperty("--g-page-accent", page)
    else document.documentElement.style.removeProperty("--g-page-accent")
    document.querySelectorAll('[data-framer-name^="Next project ("]').forEach((n) => {
        const c = swatchColor(n.querySelector('[data-framer-name="Next accent swatch"]'))
        if (c) (n as HTMLElement).style.setProperty("--g-next-accent", c)
    })
}

// Case study TOC: click to jump, and mark the section in view.
// ---------- Hero: hovering "Gift" in the lede shows Gift's photo (as uploaded, no effects) following the cursor ----------
// The photo comes from the layer "Hover photo (set fill to your photo)" in the hero (kept off screen); without one,
// a halftone silhouette is shown. The halftone is drawn on a canvas at runtime. Touch: tap "Gift" to show it briefly.
let photoCard: HTMLDivElement | null = null
function photoSource(): string {
    const holder = document.querySelector('[data-framer-name^="Hover photo"]') as HTMLElement | null
    const im = holder?.querySelector("img") as HTMLImageElement | null
    if (im?.src) return im.src
    const bg = holder ? getComputedStyle(holder).backgroundImage : ""
    const m = bg && bg.match(/url\("?(.*?)"?\)/)
    return m ? m[1] : ""
}
let giftTag: HTMLElement | null = null, giftTarget: HTMLElement | null = null
// Desktop hero photo: from the top of the screen down to just above the "Creating" / listening tags (only its torn edge reaches them).
function sizeHeroPhoto() {
    const hero = [...document.querySelectorAll('[data-framer-name="01 Hero"]')].find((e) => e.getBoundingClientRect().width) as HTMLElement | undefined
    const row = hero?.querySelector('[data-framer-name^="Headline"]') // the status row moved to the nav; the photo stops above the headline
    if (!hero || !row || !hero.querySelector('[data-framer-name="Hero portrait"]')) return
    const h = row.getBoundingClientRect().top - hero.getBoundingClientRect().top + 16 // + nav height is added in CSS
    if (h > 0) document.documentElement.style.setProperty("--g-photo-h", Math.round(h) + "px")
}
function placeGiftTag() {
    sizeHeroPhoto()
    if (!giftTag) return
    const r = giftTarget && giftTarget.isConnected ? giftTarget.getBoundingClientRect() : null
    giftTag.classList.toggle("g-gone", !r || !r.width)
    if (r) { giftTag.style.left = r.left + r.width / 2 + "px"; giftTag.style.top = r.top + "px" }
}

// ---------- 3 Dec redesign, phase 1: project rows (year · industry, pixel wash) and the footer's pixel edge ----------
const ROW_META: Record<string, [string, string]> = { // [year, industry]: industry from the Projects CMS, years from Gift
    tranzakt: ["2026", "B2B fintech"], dado: ["2023", "Food delivery"], "9mobile": ["2024", "Telecoms"],
    nsia: ["2023", "Agriculture supply chain"], contentscribe: ["2024", "AI creator tools"], mobile: ["", "Mobile product design"],
}
const ROW_POPS: Record<string, [string, string]> = { // cover + one screen from each case study (Projects CMS)
    tranzakt: ["9j0snVcJLpNkRWUs5Zdp74oKLU.jpg", "LiTD79BsziN2922axPbvJlrm9hg.png"], dado: ["2UcPJ3ZqvvPojvIq44GYcQE20r4.png", "90RdKRi8w1YxqxkIOyopt2fHVnY.png"],
    "9mobile": ["bDOIghUkkn7ENkVLF6Cg3a6SWQk.jpg", "2AW5XUceZ4cW03jczLHSyjz8O8.jpg"], nsia: ["Vm4eSdbTNyIA61m4kxujWR3bi6w.jpg", "WmWqEoyaSYOXAFNLYtLRqjSWk.jpg"],
    contentscribe: ["nLpgI2OzLSfll9jHtESn8oh4GD8.jpg", "KanrAJCZ7ZGu75PZ4QgR1XhUZQ4.jpg"], mobile: ["IEVLWIBNw0lZAyETdxixXFdNc4A.png", "o7ZxVGCh9YMujU1DGRudt2CA.png"],
}
// 21 Dec: the accent pixels follow the current colourway (data-g-pal), not always the first (mint) one.
const GPAL = [[168, 230, 217], [190, 180, 252], [172, 236, 168], [252, 190, 158]]
const GPAL_D = [[24, 70, 60], [44, 34, 104], [28, 76, 30], [104, 42, 20]]
const GPAL_M = [[31, 60, 56], [44, 40, 76], [36, 62, 38], [72, 42, 32]]
const gPalIx = () => { const h = document.documentElement; if (!h.hasAttribute("data-g-pal")) h.setAttribute("data-g-pal", String(Math.floor(Math.random() * 4))); return (+(h.getAttribute("data-g-pal") || 0) || 0) % 4 }
const gAcc = (a?: number | string, dark?: boolean) => { const c = (dark ? GPAL_D : GPAL)[gPalIx()]; return a === undefined ? `rgb(${c.join(", ")})` : `rgba(${c.join(", ")}, ${a})` }
const hash2 = (x: number, y: number, k: number) => { let h = Math.imul(x * 374761393 + y * 668265263 + k * 2246822519, 3266489917); h ^= h >>> 15; h = Math.imul(h, 668265263); return ((h ^ (h >>> 13)) >>> 0) / 4294967296 }
function setupRows() {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    for (const row of Array.from(document.querySelectorAll<HTMLElement>('[data-framer-name^="Row / "]'))) {
        const slug = ((row.getAttribute("href") || "").split(/[?#]/)[0].split("/").filter(Boolean).pop() || "").toLowerCase()
        const p = row.querySelector('[data-framer-name="Name"] p')
        if (p && ROW_META[slug] && !p.querySelector(".g-row-meta")) {
            const [yr, ind] = ROW_META[slug]
            const m = document.createElement("span"); m.className = "g-row-meta"
            if (yr) { const b = document.createElement("b"); b.textContent = yr; m.appendChild(b) }
            const i = document.createElement("span"); i.textContent = ind; m.appendChild(i)
            p.prepend(m) // 5 Dec: year and industry sit above the title
        }
        if (!fine || reduce || (row as any).__gPx) continue
        ;(row as any).__gPx = true
        // 10 Dec: two small shots pop out beside the title on hover, a quick look before opening the case study
        const pics = ROW_POPS[slug]
        if (pics) {
            const pops = document.createElement("span"); pops.className = "g-pops"; pops.setAttribute("aria-hidden", "true")
            pops.innerHTML = `<img class="g-pop g-pop-l" alt="" decoding="async"><img class="g-pop g-pop-r" alt="" decoding="async">`
            row.appendChild(pops)
            const ims = Array.from(pops.querySelectorAll("img"))
            row.addEventListener("pointerenter", () => {
                ims.forEach((im, k) => { if (!im.getAttribute("src")) im.src = "https://framerusercontent.com/images/" + pics[k] + "?scale-down-to=512" })
                const nm = row.querySelector('[data-framer-name="Name"] p') as HTMLElement | null, rr = row.getBoundingClientRect()
                if (nm) {
                    const rg = document.createRange(); rg.selectNodeContents(nm); const meta = nm.querySelector(".g-row-meta"); if (meta) rg.setStartAfter(meta)
                    const tb = rg.getBoundingClientRect(), W = ims[0].offsetWidth || 168
                    // 21 Dec: keep clear of the screen edges: at least the page margin plus 24px
                    const m = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--g-m")) || 40) + 24
                    pops.style.setProperty("--g-pl", Math.round(Math.max(tb.left - W - 44, m) - rr.left) + "px")
                    pops.style.setProperty("--g-pr", Math.round(Math.min(tb.right + 44, window.innerWidth - m - W) - rr.left) + "px")
                    pops.style.setProperty("--g-py", Math.round(tb.top + tb.height / 2 - rr.top) + "px")
                }
                pops.classList.add("g-on")
            })
            row.addEventListener("pointerleave", () => pops.classList.remove("g-on"))
        }
        const cv = document.createElement("canvas"); cv.className = "g-row-px"; cv.setAttribute("aria-hidden", "true"); row.prepend(cv)
        const ctx = cv.getContext("2d")!
        let P = 0, to = 0, raf = 0, last = 0
        const CELL = 14
        const draw = () => {
            const w = row.clientWidth, h = row.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1)
            if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr) }
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h)
            if (P <= 0.001) return
            const cols = Math.ceil(w / CELL), rows = Math.ceil(h / CELL), maxD = Math.hypot(cols / 2, rows * 2.2)
            // the title (and its year / industry) stays clear: cubes thin out to nothing inside its box
            const nm = row.querySelector('[data-framer-name="Name"] p') as HTMLElement | null, rr = row.getBoundingClientRect()
            let tb: DOMRect | null = null
            if (nm) { const rg = document.createRange(); rg.selectNodeContents(nm); const meta = nm.querySelector(".g-row-meta"); if (meta) rg.setEndBefore(meta); tb = rg.getBoundingClientRect() }
            const tx0 = tb ? (tb.left - rr.left) / CELL - 2 : -1, tx1 = tb ? (tb.right - rr.left) / CELL + 3 : -1
            for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
                const d = Math.min(Math.hypot(cols - 1 - x, y * 2.2), Math.hypot(x, y * 2.2)) / maxD // 0 at both top corners
                let keep = Math.pow(Math.max(0, 1 - d * 1.15), 1.8) * 1.3 - hash2(x, y, 7) * 0.55
                if (x > tx0 && x < tx1) keep -= 0.2 // 5 Dec: the cubes run behind the title too, just a little thinner
                if (keep <= 0) continue
                const local = Math.min(1, Math.max(0, (P * 1.35 - d * 0.85 - hash2(x, y, 3) * 0.15) / 0.3)) // the wave travels from the corner
                if (local <= 0) continue
                const glint = hash2(x, y, 11) < 0.06
                ctx.fillStyle = glint ? gAcc(0.1 * local) : `rgba(244, 243, 238, ${(0.02 + Math.min(keep, 1) * 0.05) * local})`
                ctx.fillRect(x * CELL, y * CELL, CELL - 1, CELL - 1) // 1px seam between cubes
            }
        }
        const step = (now: number) => {
            const dt = Math.min(64, now - (last || now)); last = now
            P += (to - P) * (1 - Math.exp(-dt / (to ? 130 : 110)))
            if (Math.abs(to - P) < 0.002) P = to
            draw()
            raf = P === to ? 0 : requestAnimationFrame(step)
            if (!raf) last = 0
        }
        const go = (v: number) => { to = v; if (!raf) raf = requestAnimationFrame(step) }
        row.addEventListener("pointerenter", () => go(1))
        row.addEventListener("pointerleave", () => go(0))
    }
}
// A strip of cubes that dissolves the page into a solid colour (solid at the end facing the colour).
function pixelEdge(host: HTMLElement, rgb: [number, number, number], height: number, cell: number) {
    let cv = host.querySelector<HTMLCanvasElement>(":scope > canvas.g-edge")
    if (!cv) { cv = document.createElement("canvas"); cv.className = "g-edge g-edge-up"; cv.setAttribute("aria-hidden", "true"); host.appendChild(cv) }
    const c = cv, C = c as any
    if (C.__gInit) return
    C.__gInit = true
    // 5 Dec: the same live flicker as the feed-off at the very bottom, so the page flows into the dark footer the way the
    // footer flows out: solid next to the footer, sparser and flickering further up.
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let frame = 0, raf = 0, last = 0, seen = false
    const paint = () => {
        const w = host.clientWidth, dpr = Math.min(2, window.devicePixelRatio || 1)
        if (!w) return
        if (c.width !== Math.round(w * dpr) || c.height !== Math.round(height * dpr)) { c.style.height = height + "px"; c.width = Math.round(w * dpr); c.height = Math.round(height * dpr) }
        const ctx = c.getContext("2d")!; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, height)
        const g = ctx.createLinearGradient(0, 0, 0, height) // soft start under the cubes
        g.addColorStop(0, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0)`); g.addColorStop(0.6, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.3)`); g.addColorStop(1, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 1)`)
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, height)
        flickerCubes(ctx, w, height, cell, frame, false, 1.2) // 6 Dec: light cubes, the same motion as the feed-off
    }
    const loop = (now: number) => {
        raf = 0
        if (!seen || !c.isConnected) return
        if (now - last > 80) { last = now; frame++; paint() } // ~12fps, like the feed-off
        raf = requestAnimationFrame(loop)
    }
    paint()
    if (!still) new IntersectionObserver((es) => { seen = es[0].isIntersecting; if (seen && !raf) raf = requestAnimationFrame(loop) }).observe(c)
    new ResizeObserver(paint).observe(host)
}
// A panel whose top and bottom edges break into cubes: solid in the middle, dissolving into the page at both ends.
function pixelPanel(host: HTMLElement, rgb: [number, number, number], edge: number, cell: number) {
    let cv = host.querySelector<HTMLCanvasElement>(":scope > canvas.g-panel")
    if (!cv) { cv = document.createElement("canvas"); cv.className = "g-panel"; cv.setAttribute("aria-hidden", "true"); host.prepend(cv) }
    const c = cv
    const paint = () => {
        const w = c.clientWidth || host.clientWidth, h = c.clientHeight || host.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1) // the canvas may be wider than the host (full-bleed)
        if (!w || !h) return
        c.width = Math.round(w * dpr); c.height = Math.round(h * dpr)
        const ctx = c.getContext("2d")!; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h)
        const col = `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`, rgba = (a: number) => `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${a})`
        ctx.fillStyle = col; ctx.fillRect(0, edge, w, Math.max(0, h - edge * 2))
        // 5 Dec: a soft gradient under the cubes, so each end starts gently instead of with a hard line
        for (const side of [0, 1]) {
            const g = ctx.createLinearGradient(0, side ? h : 0, 0, side ? h - edge : edge)
            g.addColorStop(0, rgba(0)); g.addColorStop(0.55, rgba(0.35)); g.addColorStop(1, rgba(1))
            ctx.fillStyle = g; ctx.fillRect(0, side ? h - edge : 0, w, edge)
        }
        const cols = Math.ceil(w / cell), rows = Math.ceil(edge / cell)
        for (const side of [0, 1]) for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
            const t = (y + 1) / rows // 1 next to the solid middle
            if (hash2(x, y, 13 + side) > Math.pow(t, 1.5)) continue
            const glint = hash2(x, y, 17 + side) < 0.05 && t < 0.8
            ctx.fillStyle = glint ? `rgba(${GPAL_M[gPalIx()].join(", ")}, 0.5)` : col
            ctx.globalAlpha = (glint ? 1 : 0.6 + hash2(x, y, 19 + side) * 0.4) * (0.35 + 0.65 * t) // fainter where the panel begins
            const yy = side ? h - edge + (rows - 1 - y) * cell : edge - (rows - y) * cell // 5 Dec fix: the top edge was flipped (densest at the very top)
            ctx.fillRect(x * cell, yy, cell, cell)
            ctx.globalAlpha = 1
        }
    }
    paint()
    if (!(c as any).__gRO) { const ro = new ResizeObserver(paint); ro.observe(host); (c as any).__gRO = ro }
}
// 4 Dec: the status tags move up next to the logo pill (stacked, bottom-aligned with it).
// 22 Dec: pages without the home Status row still get the music tag, right of the logo
function placeSolo(nav: HTMLElement | undefined, hasRow: boolean) {
    let el = document.getElementById("g-np-solo")
    const logo = nav?.firstElementChild?.firstElementChild as HTMLElement | null
    if (hasRow || !logo) { if (el) el.remove(); return }
    if (!el) {
        el = document.createElement("span"); el.id = "g-np-solo"; el.className = "g-np"; el.tabIndex = 0; el.setAttribute("role", "button")
        el.setAttribute("aria-label", "Not playing right now"); el.setAttribute("aria-expanded", "false")
        el.innerHTML = `<span class="g-np-bars" aria-hidden="true"><i></i><i></i><i></i></span><span class="g-np-more"><span class="g-np-text">Not playing right now</span></span>`
        const t = el, set = (o: boolean) => { t.classList.toggle("g-np-open", o); t.setAttribute("aria-expanded", String(o)) }
        const fine = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches
        el.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") set(true) })
        el.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") set(false) })
        el.addEventListener("click", () => { if (!fine()) set(!t.classList.contains("g-np-open")) })
        el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); set(!t.classList.contains("g-np-open")) } if (e.key === "Escape") set(false) })
        el.addEventListener("blur", () => set(false))
        document.addEventListener("pointerdown", (e) => { if (!t.contains(e.target as Node)) set(false) })
        document.body.appendChild(el)
    }
    const r = logo.getBoundingClientRect()
    el.style.left = Math.round(r.right + 8) + "px"; el.style.top = Math.round(r.top) + "px"; el.style.setProperty("--g-solo-h", Math.round(r.height) + "px")
}
function placeStatus() {
    document.documentElement.setAttribute("data-g-tags", "") // 16 Dec: the tags stay beside the logo again (the menu is a bottom button)
    const nav = Array.from(document.querySelectorAll<HTMLElement>('[data-framer-name="Nav (fixed)"]')).find((e) => e.offsetWidth)
    const row = Array.from(document.querySelectorAll<HTMLElement>('[data-framer-name="Status row"]')).find((e) => e.offsetParent || e.getClientRects().length)
    const logo = nav?.firstElementChild?.firstElementChild as HTMLElement | null
    placeSolo(nav, !!row)
    if (!nav || !row || !logo) return
    // 5 Dec: at rest the tags sit side by side on the logo's baseline; once the nav floats they stack (music on top),
    // exactly as tall as the logo pill and sharing its bottom edge.
    const r = logo.getBoundingClientRect(), html = document.documentElement, cs = getComputedStyle(logo)
    const pb = parseFloat(cs.paddingBottom) + parseFloat(cs.borderBottomWidth)
    const floating = true // 19 Dec: stacked at rest too, so the tags always share the logo box's bottom edge
    html.style.setProperty("--g-st-x", Math.round(r.right + 10) + "px"); html.style.setProperty("--g-st-y", Math.round(floating ? r.bottom : r.bottom - pb) + "px")
    html.style.setProperty("--g-st-h", Math.max(30, Math.round(r.height)) + "px")
    const top = Math.round((floating ? r.bottom : r.bottom - pb) - Math.max(30, r.height)) - 4
    // 13 Dec: a roomier hole, so the filled tags never pick up the blur at their edges
    // 13 Dec: no blur anywhere around the logo and the filled tags: the hole covers the whole top-left corner
    html.style.setProperty("--g-hole-x", "0px"); html.style.setProperty("--g-hole-y", "0px"); html.style.setProperty("--g-hole-h", "160px")
    html.style.setProperty("--g-hole-w", Math.round(Math.max(r.right + 260, row.getBoundingClientRect().right + 32)) + "px") // wide enough for the open music tag
    html.setAttribute("data-g-status", "")
}
let statusRun = false
// 20 Dec (scroll): the nav logo is the "ginci designs" wordmark at the top of the page and morphs into the symbol
// when the visitor scrolls (data-g-scrolled), and back into the wordmark at the top. Earlier: once on load. Both are sampled
// into fine cells; each wordmark cell travels on a slight curve to a symbol cell (paired by position, staggered left to
// right), then the crisp symbol (MARK_BOLD, the MARK_PNG crop with heavier strokes) fades in under them. The logo box narrows
// with it. Reduced motion: the symbol straight away.
const MARK_CROP = [826, 466, 423, 595] // x, y, w, h of the symbol in MARK_PNG
let logoMorphRun = false
function setupLogoMorph() {
    if (logoMorphRun) return
    const html = document.documentElement
    const getArt = () => Array.from(document.querySelectorAll<HTMLElement>('[data-framer-name="Nav (fixed)"] [data-framer-name="Logo art"]')).find((e) => e.offsetWidth)
    const art0 = getArt(), img = art0?.querySelector("img") as HTMLImageElement | null
    if (!art0 || !img) return
    logoMorphRun = true
    const want = () => html.hasAttribute("data-g-scrolled") && !document.getElementById("g-boot")
    const snap = () => { if (want()) html.setAttribute("data-g-logo", "mark"); else html.removeAttribute("data-g-logo"); placeStatus() }
    const listen = (fn: () => void) => { let q = 0; const on = () => { if (!q) q = requestAnimationFrame(() => requestAnimationFrame(() => { q = 0; fn() })) }; window.addEventListener("scroll", on, { passive: true }); window.addEventListener("resize", on); on() } // a frame late: the nav sets data-g-scrolled in its own frame callback
    if (reduceMotion()) { listen(snap); return } // reduced motion: the two states swap without the cells
    const sample = (im: HTMLImageElement, sx: number, sy: number, sw: number, sh: number, gw: number, gh: number) => {
        const S = 4, o = document.createElement("canvas"); o.width = gw * S; o.height = gh * S
        const x = o.getContext("2d", { willReadFrequently: true } as any) as CanvasRenderingContext2D
        x.drawImage(im, sx, sy, sw, sh, 0, 0, o.width, o.height)
        const d = x.getImageData(0, 0, o.width, o.height).data, out: [number, number][] = []
        for (let gy = 0; gy < gh; gy++) for (let gx = 0; gx < gw; gx++) {
            let a = 0
            for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) a += d[((gy * S + j) * o.width + gx * S + i) * 4 + 3]
            if (a / (S * S) > 110) out.push([gx, gy])
        }
        return out
    }
    Promise.all([loadImg(img.currentSrc || img.src), loadImg(MARK_BOLD)]).then(([wd, mk]) => {
        if (!wd || !mk) { listen(snap); return }
        const R = 40 // cells per logo height
        let A: [number, number][], B: [number, number][]
        try {
            A = sample(wd, 0, 0, wd.naturalWidth, wd.naturalHeight, R * 2, R)
            const bw = Math.round(R * MARK_CROP[2] / MARK_CROP[3])
            B = sample(mk, 0, 0, mk.naturalWidth, mk.naturalHeight, bw, R) // the bold symbol, so the cells land on what stays
        } catch { listen(snap); return }
        if (!A.length || !B.length) { listen(snap); return }
        // pair by position: both sorted left to right (then top to bottom), matched by rank
        const key = (p: [number, number], w: number) => p[0] / w + p[1] / R * 0.02
        A.sort((p, q) => key(p, R * 2) - key(q, R * 2)); B.sort((p, q) => key(p, R * 0.711) - key(q, R * 0.711))
        const n = Math.max(A.length, B.length)
        const P = Array.from({ length: n }, (_, i) => {
            const a = A[Math.floor(i * A.length / n)], b = B[Math.floor(i * B.length / n)]
            return { a, b, t: (a[0] / (R * 2)) * 0.32 + hash2(a[0], a[1], 5) * 0.08, c: (hash2(a[0], a[1], 7) - 0.5) * 0.5 }
        })
        // g is the morph clock: 0 = wordmark, END = symbol. Scrolling down runs it forward, back to the top runs it
        // backward (the same motion in reverse), and a change of mind mid-way just turns it around.
        const D = 0.72, END = 1.1, ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2)
        const cv = document.createElement("canvas"); cv.className = "g-lmorph"; cv.setAttribute("aria-hidden", "true")
        const ctx = cv.getContext("2d")!
        let g = html.getAttribute("data-g-logo") === "mark" ? END : 0, raf = 0, last = 0, fadeT = 0
        const draw = (art: HTMLElement) => {
            const H = art.getBoundingClientRect().height || 22, u = H / R, dpr = Math.min(2, window.devicePixelRatio || 1), W = Math.ceil(H * 2) + 2
            if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round((H + 2) * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round((H + 2) * dpr); cv.style.width = W + "px"; cv.style.height = H + 2 + "px" }
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H + 2); ctx.fillStyle = "#121211"
            for (const q of P) {
                const k = ease(clamp01((g - q.t) / D)), x0 = q.a[0], y0 = q.a[1], x1 = q.b[0], y1 = q.b[1]
                const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + q.c * Math.abs(x0 - x1) // a slight curve
                const x = (1 - k) * (1 - k) * x0 + 2 * (1 - k) * k * mx + k * k * x1, y = (1 - k) * (1 - k) * y0 + 2 * (1 - k) * k * my + k * k * y1
                ctx.fillRect(x * u, y * u, u * 1.05, u * 1.05)
            }
        }
        const tick = (now: number) => {
            const art = getArt(), to = want() ? END : 0
            if (!art) { raf = 0; snap(); return }
            if (cv.parentElement !== art) art.appendChild(cv) // a page switch can bring a new nav
            const dt = Math.min(0.1, Math.max(0, (now - last) / 1000)); last = now
            g = to > g ? Math.min(to, g + dt) : Math.max(to, g - dt)
            html.setAttribute("data-g-logo", to ? "morph" : "unmorph")
            // the box width follows the same clock (a CSS transition is lost when the desktop nav re-renders on scroll)
            const H = art.getBoundingClientRect().height || 22, kw = ease(clamp01((g - 0.22) / 0.85))
            art.style.setProperty("transition", "background-color .22s ease", "important")
            art.style.setProperty("width", (2 * H + (H * MARK_CROP[2] / MARK_CROP[3] - 2 * H) * kw).toFixed(2) + "px", "important")
            draw(art); placeStatus()
            if (g !== to) { raf = requestAnimationFrame(tick); return }
            raf = 0
            art.style.removeProperty("width"); art.style.removeProperty("transition")
            snap() // the crisp wordmark or symbol takes over under the cells, then the cells fade
            cv.style.transition = "opacity .22s ease"; cv.style.opacity = "0"
            clearTimeout(fadeT); fadeT = window.setTimeout(() => { cv.remove(); placeStatus() }, 260)
        }
        listen(() => {
            const to = want() ? END : 0
            if (raf || (g === to && (html.getAttribute("data-g-logo") === "mark") === (to === END))) return
            clearTimeout(fadeT); cv.style.transition = "none"; cv.style.opacity = "1"
            last = performance.now(); raf = requestAnimationFrame(tick)
        })
    })
}
function setupStatus() {
    placeStatus()
    if (statusRun) return
    statusRun = true
    let until = 0, q = 0
    const follow = () => { placeStatus(); q = performance.now() < until ? requestAnimationFrame(follow) : 0 }
    const kick = () => { until = performance.now() + 700; if (!q) q = requestAnimationFrame(follow) } // follows the nav while it changes shape
    window.addEventListener("scroll", kick, { passive: true }); window.addEventListener("resize", kick)
}
function setupFooterEdge() {
    // 7 Dec: no cube edge above the footer any more; the one at the very bottom of the page is the only footer effect
    document.querySelectorAll('[data-framer-name="06 Footer"] > canvas.g-edge').forEach((e) => e.remove())
}
// 20 Dec (headers): one pattern for every section header: a small pixel glyph (the studio cards' cubes), a short
// uppercase label, and a dotted line of cubes tight under it that draws in once, cube by cube, as it scrolls into view.
// Reduced motion: the line is there whole. The Framer hairline under "Featured work" steps aside for it.
const HEAD_GL: Record<string, string[]> = {
    work: ["xx.xx", "xx.xx", ".....", "xx.xx", "xx.x*"],
    shots: ["xxxxx", "x...x", "x.*.x", "x...x", "xxxxx"],
    studio: ["..x..", ".xxx.", "xx*xx", ".xxx.", "..x.."],
    contact: ["xxxxx", "xx.xx", "x.*.x", "x...x", "xxxxx"],
    more: ["x.x.x", ".....", "x.*.x", ".....", "x.x.x"],
    outcomes: ["....*", "...xx", "..xxx", ".xxxx", "xxxxx"],
    section: ["..x..", "...x.", "xxxx*", "...x.", "..x.."],
}
let headIO: IntersectionObserver | null = null
function setupHeads() {
    const html = document.documentElement, still = reduceMotion()
    html.classList.add("g-hd-js")
    if (!headIO && "IntersectionObserver" in window) headIO = new IntersectionObserver((es) => {
        for (const e of es) {
            if (!e.isIntersecting) continue
            const el = e.target as HTMLElement, n = Math.max(8, Math.round(el.getBoundingClientRect().width / 7))
            el.style.setProperty("--n", String(n)); el.style.setProperty("--t", Math.min(900, n * 22) + "ms")
            el.classList.add("g-hd-in"); headIO!.unobserve(el)
        }
    }, { rootMargin: "0px 0px -10% 0px" })
    const glyph = (k: string) => `<span class="g-hd-gl" aria-hidden="true">${HEAD_GL[k].join("").split("").map((c) =>
        `<i class="${c === "x" ? "on" : c === "*" ? "on g-gl" : ""}"${c === "*" ? ` style="background:${gAcc()}"` : ""}></i>`).join("")}</span>`
    const mark = (p: HTMLElement | null | undefined, key: string, text?: string) => {
        if (!p || p.classList.contains("g-hd")) return
        const t = (text || p.textContent || "").trim()
        if (!t) return
        p.classList.add("g-hd")
        p.innerHTML = glyph(key) + `<span class="g-hd-t"></span><span class="g-hd-line" aria-hidden="true"></span>`
        p.querySelector(".g-hd-t")!.textContent = t
        const line = p.querySelector<HTMLElement>(".g-hd-line")!
        if (still || !headIO) line.classList.add("g-hd-in"); else headIO.observe(line)
        for (let e: HTMLElement | null = p, n = 0; e && n < 4; e = e.parentElement, n++) { // the hairline that used to sit under it
            const sib = e.nextElementSibling as HTMLElement | null
            if (sib && sib.getAttribute("data-framer-name") === "Hairline") { sib.classList.add("g-hd-off"); break }
        }
    }
    const each = (sel: string, key: string | ((p: HTMLElement) => string), text?: string) =>
        document.querySelectorAll<HTMLElement>(sel).forEach((p) => mark(p, typeof key === "string" ? key : key(p), text))
    each('[data-framer-name="Selected work"] p:first-child', "work", "Work")
    each('[data-framer-name="Work label"] p:first-child', "work")
    each("p.g-sec-title", "shots")
    each("p.g-st-lab", "studio")
    each('[data-framer-name="Shelf label"] p:first-child', "more")
    each('[data-framer-name="Chapter label"] p:first-child', (p) => (/contact/i.test(p.textContent || "") ? "contact" : "section"))
    each("p.g-contact-label", "contact")
    each('[data-framer-name="Outcomes label"] p:first-child', "outcomes")
    each('[data-framer-name="Section label"] p:first-child', "section")
}
// 23 Dec (try-out): sticky section tags. Once a section's tag scrolls up to the logo's middle, a copy holds there
// (beside the logo and the music tag) until the section ends and pushes it out; the next section's tag then takes over.
function setupStickyTag() {
    if (document.getElementById("g-stag")) return
    const el = document.createElement("p"); el.id = "g-stag"; el.setAttribute("aria-hidden", "true"); el.innerHTML = "<span></span>"; document.body.appendChild(el)
    const sp = el.firstElementChild as HTMLElement, regions = new WeakMap<HTMLElement, HTMLElement>()
    let raf = 0, cur = ""
    const regionOf = (t: HTMLElement) => {
        let r = regions.get(t); if (r && r.isConnected) return r
        r = t; for (let e = t.parentElement; e && e !== document.body; e = e.parentElement) { if (e.querySelectorAll("p.g-hd").length > 1) break; r = e }
        regions.set(t, r); return r
    }
    const run = () => {
        raf = 0
        const nav = Array.from(document.querySelectorAll<HTMLElement>('[data-framer-name="Nav (fixed)"]')).find((e) => e.offsetWidth)
        const art = nav && Array.from(nav.querySelectorAll<HTMLElement>('[data-framer-name="Logo art"]')).find((e) => e.offsetWidth)
        if (!art) { el.classList.remove("g-on"); document.querySelectorAll(".g-hd-gone").forEach((t) => t.classList.remove("g-hd-gone")); return }
        let chip: HTMLElement = art; for (let e = art.parentElement, n = 0; e && n < 3; e = e.parentElement, n++) if (e.getAttribute("data-framer-name")) { chip = e; break }
        const lr = art.getBoundingClientRect(), mid = lr.top + lr.height / 2
        const np = Array.from(document.querySelectorAll<HTMLElement>(".g-np")).find((e) => e.offsetWidth && e.getBoundingClientRect().top < mid + 30)
        const left = Math.max(chip.getBoundingClientRect().right, np ? np.getBoundingClientRect().right : 0) + 14
        let pick: HTMLElement | null = null, end = 0
        document.querySelectorAll<HTMLElement>("p.g-hd").forEach((t) => {
            if (!t.offsetWidth) return
            const r = t.getBoundingClientRect()
            t.classList.toggle("g-hd-gone", r.top < mid + r.height * 1.5 && r.bottom > -40) // the page's own tag fades as it reaches the nav
            if (r.top + r.height / 2 > mid) return
            const g = regionOf(t).getBoundingClientRect(); if (g.height < 80 || g.bottom < mid) return
            pick = t; end = g.bottom
        })
        if (!pick) { el.classList.remove("g-on"); cur = ""; return }
        const text = ((pick as HTMLElement).querySelector(".g-hd-t")?.textContent || (pick as HTMLElement).textContent || "").trim()
        if (text !== cur) { sp.textContent = text; el.classList.remove("g-swap"); void el.offsetWidth; el.classList.add("g-swap"); cur = text }
        const h = el.offsetHeight || 22, y = Math.min(mid - h / 2, end - h - 4)
        el.style.transform = `translate(${Math.round(left)}px, ${Math.round(y)}px)`; el.classList.add("g-on")
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(run) }
    window.addEventListener("scroll", kick, { passive: true }); window.addEventListener("resize", kick)
    setInterval(kick, 600) // page changes, the studio opening, the music tag growing
    kick()
}
// 22 Dec: quiet page headers. /work: three project mockups beside the header (desktop). Case studies: a small
// year and industry line above the title.
function setupPageHeads() {
    const head = Array.from(document.querySelectorAll<HTMLElement>('[data-framer-name="Work header"]')).find((e) => e.offsetWidth)
    if (head && !head.querySelector(".g-wh")) {
        const m = document.createElement("div"); m.className = "g-wh"; m.setAttribute("aria-hidden", "true")
        m.innerHTML = ["tranzakt", "dado", "9mobile"].map((k, i) => `<img class="g-wh-${i}" alt="" decoding="async" src="https://framerusercontent.com/images/${ROW_POPS[k][0]}?scale-down-to=512">`).join("")
        head.appendChild(m)
    }
    const slug = (location.pathname.match(/^\/work\/([^/]+)/) || [])[1], meta = slug && ROW_META[slug]
    const title = Array.from(document.querySelectorAll<HTMLElement>('[data-framer-name="Case study page"] [data-framer-name="Title"]')).find((e) => e.offsetWidth)
    if (meta && title && !(title.previousElementSibling && title.previousElementSibling.classList.contains("g-cs-kick"))) {
        const k = document.createElement("p"); k.className = "g-cs-kick"; k.textContent = meta.filter(Boolean).join(" · ")
        title.parentElement!.insertBefore(k, title)
    }
}
// 7 Dec: every page ends like the home page: the contact block (line, big email, socials) above the footer.
function setupContact() {
    if (document.querySelector('[data-framer-name="05 Contact"]')) return
    const f = Array.from(document.querySelectorAll<HTMLElement>('[data-framer-name="06 Footer"]')).find((e) => e.offsetWidth)
    if (!f || (f.previousElementSibling && f.previousElementSibling.classList.contains("g-contact"))) return
    const sec = document.createElement("section"); sec.className = "g-contact"; sec.id = "contact"
    sec.innerHTML = `<p class="g-contact-label">Contact</p><p class="g-contact-line">Got a big idea? Let’s turn it into real impact.</p>` +
        `<a class="g-contact-email" href="mailto:ginciDesign@outlook.com">hi@ginciDesign.com</a>` +
        `<div class="g-contact-soc"><span>LinkedIn ↗</span><span>Dribbble ↗</span><span>Behance ↗</span><span>Experience ↗</span></div>`
    f.before(sec)
}
// 7 Dec: the next-project block gets the same soft cube hover as the project rows (and nothing else).
function setupNextWash() {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches || reduceMotion()) return
    for (const n of Array.from(document.querySelectorAll<HTMLElement>('[data-framer-name^="Next project ("]'))) {
        if ((n as any).__gWash || !n.offsetWidth) continue
        const t = n.querySelector<HTMLElement>('[data-framer-name="Next title"]')
        const sw = n.querySelector<HTMLElement>('[data-framer-name="Next accent swatch"]')
        const tint = () => { const m = sw && getComputedStyle(sw).backgroundColor.match(/[\d.]+/g); return m && m.length >= 3 ? m.slice(0, 3).map(Number) : null }
        const wash = cubeWash(n, 14, () => [t ? t.getBoundingClientRect() : undefined], 0.8, tint)
        ;(n as any).__gWash = wash
        n.addEventListener("pointerenter", () => wash(1)); n.addEventListener("pointerleave", () => wash(0))
    }
}
// ---------- 4 Dec, batch B + C: cube band, page-switch cubes, feed-off, interlude ----------
// One cube size everywhere (band, page switch, grid rails), so the moving lines run along the seams between cubes.
const CUBE = () => (window.innerWidth < 810 ? 16 : 24)
const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
// 6 Dec: one flicker for every cube edge (top band, footer edge, feed-off): light cubes on the dark page, thinning out
// away from the dense side, each switching on and off at its own slow pace. Drawn at ~12fps.
function flickerCubes(ctx: CanvasRenderingContext2D, w: number, H: number, cell: number, frame: number, denseTop: boolean, gain = 1, appear?: (x: number, y: number, rows: number) => number, inv = false, dens = 1) {
    const cols = Math.ceil(w / cell), rows = Math.ceil(H / cell), off = denseTop ? 0 : H - rows * cell
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const t = denseTop ? 1 - y / rows : (y + 1) / rows // 1 on the dense side
        const slot = Math.floor((frame + hash2(x, y, 53) * 24) / (3 + hash2(x, y, 55) * 6))
        if (hash2(x + slot * 131, y, 51) > Math.pow(t, 1.8) * 0.85 * dens) continue
        const k = appear ? appear(x, y, rows) : 1
        if (k <= 0) continue
        const glint = hash2(x + slot * 17, y, 57) < 0.05 || k < 1 // a mint flash as each cube lands
        const a = Math.min(glint ? 0.42 : 0.5, (glint ? 0.28 : 0.03 + t * 0.08 * (0.5 + hash2(x, y + slot, 59))) * gain * k)
        // inv: drawn dark so the light theme's page inversion shows them light (19 Dec: the top band)
        ctx.fillStyle = inv ? (glint ? gAcc(Math.min(1, a * 2.6).toFixed(3), true) : `rgba(0, 0, 0, ${Math.min(1, a * 5).toFixed(3)})`)
            : glint ? gAcc(a.toFixed(3)) : `rgba(244, 243, 238, ${a.toFixed(3)})`
        ctx.fillRect(x * cell, off + y * cell, cell - 1, cell - 1)
    }
}
// 9 Dec: cube edges tied to the scroll, like a page breaking into blocks. Each cube has its own threshold, so as the
// edge moves through the screen the cubes switch on or off one at a time (no fades): the thin side first, a few
// stragglers last. out = the edge breaks up as it rises; in = it builds up from the dense side.
const gateTh = (x: number, y: number, t: number) => { const q = hash2(x, y, 83); return t * 0.72 + q * q * 0.28 }
const gateOn = (x: number, y: number, t: number, p: number, out: boolean) => (out ? p < gateTh(x, y, t) : p >= 1 - gateTh(x, y, t))
const SCROLLERS = new Set<() => void>()
let scrollHooked = false
function onScrollFrame(fn: () => void) {
    if (!scrollHooked) {
        scrollHooked = true
        let q = 0
        const kick = () => { if (!q) q = requestAnimationFrame(() => { q = 0; SCROLLERS.forEach((f) => f()) }) }
        window.addEventListener("scroll", kick, { passive: true }); window.addEventListener("resize", kick)
    }
    SCROLLERS.add(fn); fn()
}
// The interlude's start and end: solid cubes in the page's own colours (near black, deep teal, navy) with a few light
// and mint ones, butting up against each other like the blocks of a breaking edge.
const IPAL = (x: number, y: number) => {
    const h = hash2(x, y, 87)
    return h < 0.3 ? "rgba(8, 9, 11, 0.92)" : h < 0.52 ? `rgba(${GPAL_D[gPalIx()].map((v) => Math.round(v * 0.6)).join(", ")}, 0.95)` : h < 0.72 ? "rgba(17, 24, 42, 0.95)" : h < 0.84 ? `rgba(${GPAL_M[gPalIx()].join(", ")}, 0.75)` : h < 0.93 ? "rgba(244, 243, 238, 0.1)" : gAcc(0.22)
}
// 11 Dec: the page breaks up into a dark green fill. Solid in the middle (with a faint cube texture so it reads as a
// fill, not a hole); at its start the fill eats up into the page block by block as you scroll in, and at its end the
// cubes drop away so the page builds itself back. Full width, the same in both themes (the light theme inverts it).
const FILL = "rgba(18, 18, 17, 0.5)" // 13 Dec: close to the page background, a hint of green, a little of the shader through it
type Pal = [string, string, string] // fill, lighter cube, darker cube
const SOFT: Pal = [FILL, "rgba(34, 34, 32, 0.55)", "rgba(9, 9, 8, 0.6)"] // 14 Dec: thinner, so the shader gradient mixes into the studio
const DEEP: Pal = ["rgba(14, 14, 13, 0.62)", "rgba(34, 34, 32, 0.6)", "rgba(6, 6, 6, 0.66)"] // 14 Dec: deep green, not black // 13 Dec: the interlude: clearly a different, darker space
// 19 Dec: the cubes at the start and end of the studio and the interlude read light in both themes. The light theme inverts
// the whole page, so its cubes are drawn dark here and come out light on screen.
const EDGE_D: Pal = ["rgba(64, 64, 60, 0.62)", "rgba(244, 243, 238, 0.2)", "rgba(244, 243, 238, 0.11)"]
const EDGE_L: Pal = ["rgba(0, 0, 0, 0.55)", "rgba(0, 0, 0, 0.8)", "rgba(0, 0, 0, 0.38)"]
const isLight = () => document.documentElement.getAttribute("data-ginci-theme") === "light"
const fillCube = (x: number, y: number, pal: Pal = SOFT) => { const h = hash2(x, y, 91); return h < 0.1 ? pal[1] : h < 0.16 ? pal[2] : pal[0] }
function breakPanel(host: HTMLElement, pal: Pal = SOFT) {
    if (host.querySelector(":scope > canvas.g-break")) return
    const c = document.createElement("canvas"); c.className = "g-break"; c.setAttribute("aria-hidden", "true"); host.prepend(c)
    const ctx = c.getContext("2d")!, still = reduceMotion()
    let w = 0, h = 0, dpr = 1, cell = 24, rows = 12, E = 288, last = ""
    const size = () => {
        w = Math.round(c.getBoundingClientRect().width) || host.clientWidth; h = host.offsetHeight
        const phone = window.innerWidth < 810; cell = phone ? 8 : 12; rows = phone ? 10 : 14; E = Math.min(rows * cell, Math.floor(h / 2 / cell) * cell)
        dpr = Math.min(2, window.devicePixelRatio || 1); if (h * dpr > 9000) dpr = Math.max(0.75, 9000 / h)
        c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); last = ""
    }
    const draw = () => {
        if (!c.isConnected) { SCROLLERS.delete(draw); return }
        if (!w || !h) return
        const vh = window.innerHeight, r = host.getBoundingClientRect()
        const pt = still ? 1 : Math.round(clamp01((vh - r.top) / (vh * 0.75)) * 120) / 120
        const pb = still ? 0 : Math.round(clamp01((vh * 0.95 - (r.bottom - E)) / (vh * 0.75)) * 120) / 120
        const lt = isLight(), ep = lt ? EDGE_L : EDGE_D
        const key = pt + "," + pb + "," + w + "," + h + "," + lt
        if (key === last) return
        last = key
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h)
        ctx.fillStyle = pal[0]; ctx.fillRect(0, E, w, h - 2 * E)
        const cols = Math.ceil(w / cell)
        const zr = Math.round(E / cell)
        for (let y = 0; y < zr; y++) for (let x = 0; x < cols; x++) {
            const t = (y + 1) / zr, q = hash2(x, y, 83) // t: 1 next to the solid middle
            if (hash2(x, y, 81) > Math.pow(t, 1.1) * 0.98) continue
            if (1 - t + q * 0.35 < 0.22 + 0.9 * pt) { ctx.fillStyle = fillCube(x, y, ep); ctx.fillRect(x * cell, E - (zr - y) * cell, cell, cell) } // start: grows into the page
            const yb = zr - 1 - y, tb = t // mirrored at the end
            if (hash2(x, yb + 500, 81) > Math.pow(tb, 1.1) * 0.98) continue
            if (1 - tb + hash2(x, yb + 500, 83) * 0.35 < 1.12 - 0.9 * pb) { ctx.fillStyle = fillCube(x, yb + 500, ep); ctx.fillRect(x * cell, h - E + (zr - 1 - y) * cell, cell, cell) } // end: drops away
        }
    }
    new MutationObserver(() => draw()).observe(document.documentElement, { attributes: true, attributeFilter: ["data-ginci-theme"] }) // redraw on a theme switch
    size(); onScrollFrame(draw)
    new ResizeObserver(() => { size(); draw() }).observe(host)
}
// 22 Dec: one pixel edge for every section break, the top band's own cubes (light, a colourway glint, flickering): densest on
// the page side, thinning into the section. They land row by row from the page side on open (the page breaking up) and
// leave in reverse on close. ctx is set to the zone; dense = which side is the page (true = top).
const bandDepth = (cell: number) => Math.max(cell * 6, Math.round((window.innerHeight * 0.24) / cell) * cell)
const bandCell = () => (window.innerWidth < 810 ? 8 : 12)
function breakCubes(ctx: CanvasRenderingContext2D, w: number, E: number, cell: number, frame: number, pageTop: boolean, el: number, k: number, dens = 1) {
    flickerCubes(ctx, w, E, cell, frame, pageTop, 3.6, (x, y, rows) => { // 24 Dec: light cubes (grey to white), no dark ones
        const yd = pageTop ? y : y // both ends land top to bottom, the way the page is read
        return clamp01((el - (0.05 + (yd / rows) * 0.45 + hash2(x, y + k, 35) * 0.55)) / 0.3)
    }, isLight(), dens)
}
// The studio: a darker space. Its fill fades in across each edge (no hard line) under the breaking cubes.
const SPACE_FILL = "rgba(5, 5, 6, 0.9)"
function spacePanel(host: HTMLElement) {
    if (host.querySelector(":scope > canvas.g-break")) return
    const c = document.createElement("canvas"); c.className = "g-break g-space"; c.setAttribute("aria-hidden", "true"); host.prepend(c)
    const ctx = c.getContext("2d")!, still = reduceMotion()
    let w = 0, h = 0, dpr = 1, cell = 12, E = 192, frame = 0, raf = 0, last = 0
    let T = [0, 0, 0, 1] // from, to, start, duration
    const size = () => {
        w = Math.round(c.getBoundingClientRect().width) || host.clientWidth; h = host.offsetHeight
        cell = bandCell(); const band = bandDepth(cell)
        E = Math.max(0, Math.min(band, Math.floor(h / 2 / cell) * cell)); host.style.setProperty("--g-e", band + "px")
        dpr = Math.min(2, window.devicePixelRatio || 1); if (h * dpr > 9000) dpr = Math.max(0.75, 9000 / h)
        c.width = Math.round(w * dpr); c.height = Math.round(h * dpr)
    }
    const prog = (now: number) => (still ? T[1] : T[0] + (T[1] - T[0]) * clamp01((now - T[2]) / T[3]))
    const draw = (now: number) => {
        if (!w || !h) return
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h)
        const p = prog(now)
        if (p <= 0) return
        const el = p * 1.35, a = clamp01(p * 2)
        // the fill: solid in the middle, fading out across both edges
        ctx.globalAlpha = a; ctx.fillStyle = SPACE_FILL; ctx.fillRect(0, E, w, Math.max(0, h - 2 * E))
        for (const end of [0, 1]) {
            const g = ctx.createLinearGradient(0, end ? h : 0, 0, end ? h - E : E)
            g.addColorStop(0, "rgba(5, 5, 6, 0)"); g.addColorStop(1, SPACE_FILL)
            ctx.fillStyle = g; ctx.fillRect(0, end ? h - E : 0, w, E)
        }
        ctx.globalAlpha = 1
        // 24 Dec: no twinkling pixels in the middle any more; only the two edges move
        breakCubes(ctx, w, E, cell, frame, true, el, 0)
        ctx.setTransform(dpr, 0, 0, dpr, 0, h - E); breakCubes(ctx, w, E, cell, frame, false, el, 700)
    }
    const onScreen = () => { const r = c.getBoundingClientRect(); return c.isConnected && r.bottom > 0 && r.top < window.innerHeight }
    const loop = (now: number) => {
        raf = 0
        if (!c.isConnected) return
        const moving = now - T[2] < T[3]
        if (now - last > 80 || moving) { if (now - last > 80) { last = now; frame++ } if (onScreen()) draw(now) }
        if (!still && (moving || (T[1] > 0 && onScreen()))) raf = requestAnimationFrame(loop)
    }
    const start = () => { if (!raf) raf = requestAnimationFrame(loop) }
    ;(host as any).__gSpace = (open: boolean) => {
        const now = performance.now(); size()
        if (T[1] === (open ? 1 : 0)) return 0
        T = [prog(now), open ? 1 : 0, now, open ? 1350 : 750]; start(); return still ? 0 : T[3]
    }
    onScrollFrame(() => { if (T[1] > 0 && onScreen()) start() })
    new MutationObserver(() => draw(performance.now())).observe(document.documentElement, { attributes: true, attributeFilter: ["data-ginci-theme"] })
    new ResizeObserver(() => { size(); draw(performance.now()) }).observe(host)
    size()
}
// The cubes for an edge that covers something (the Shots view): a canvas of one band, dense on the page side.
function edgeBand(pageTop: boolean) {
    const c = document.createElement("canvas"); c.className = "g-sx-band"; c.setAttribute("aria-hidden", "true")
    const ctx = c.getContext("2d")!, still = reduceMotion()
    let w = 0, E = 0, cell = 12, dpr = 1, frame = 0, raf = 0, last = 0, t0 = -1
    const size = () => { cell = bandCell(); E = bandDepth(cell); dpr = Math.min(2, window.devicePixelRatio || 1); w = c.parentElement?.clientWidth || window.innerWidth
        c.width = Math.round(w * dpr); c.height = Math.round(E * dpr); c.style.height = E + "px" }
    const draw = (now: number) => {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, E)
        if (t0 < 0) return
        breakCubes(ctx, w, E, cell, frame, pageTop, still ? 2 : (now - t0) / 1000, pageTop ? 0 : 700, 0.4) // 20 Dec: fewer cubes
    }
    const onScreen = () => { const r = c.getBoundingClientRect(); return c.isConnected && r.bottom > 0 && r.top < window.innerHeight }
    const loop = (now: number) => {
        raf = 0
        if (!c.isConnected) return
        if (now - last > 80) { last = now; frame++; draw(now) }
        if (!still && onScreen()) raf = requestAnimationFrame(loop)
    }
    return {
        el: c,
        size: () => { size(); draw(performance.now()) },
        play: () => { if (t0 < 0) t0 = performance.now(); if (!raf) raf = requestAnimationFrame(loop) },
        reset: () => { t0 = -1; draw(performance.now()) },
    }
}
function addDepth(host: HTMLElement) {
    if (host.querySelector(":scope > i.g-depth")) return
    const d = document.createElement("i"); d.className = "g-depth"; d.setAttribute("aria-hidden", "true"); host.prepend(d)
}
function edgeCubes(host: HTMLElement, cls: string, denseTop: boolean, out: boolean, prog: (r: DOMRect, vh: number) => number) {
    if (host.querySelector(`:scope > canvas.${cls}`)) return
    const c = document.createElement("canvas"); c.className = "g-iedge " + cls; c.setAttribute("aria-hidden", "true"); host.prepend(c)
    const ctx = c.getContext("2d")!, still = reduceMotion()
    let w = 0, H = 0, cell = 24, rows = 6, dpr = 1, last = -1
    const size = () => {
        dpr = Math.min(2, window.devicePixelRatio || 1); w = Math.round(c.getBoundingClientRect().width) || host.clientWidth; cell = CUBE(); rows = window.innerWidth < 810 ? 5 : 6; H = rows * cell
        c.width = Math.round(w * dpr); c.height = Math.round(H * dpr); c.style.height = H + "px"; last = -1
    }
    const draw = () => {
        if (!c.isConnected) { SCROLLERS.delete(draw); return }
        const vh = window.innerHeight, r = c.getBoundingClientRect()
        const p = still ? (out ? 0 : 1) : Math.round(clamp01(prog(r, vh)) * 200) / 200
        if (p === last) return
        last = p
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, H)
        const cols = Math.ceil(w / cell)
        for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
            const t = denseTop ? 1 - y / rows : (y + 1) / rows // 1 on the dense side
            if (hash2(x, y, 81) > Math.pow(t, 1.3) * 0.94 || !gateOn(x, y, t, p, out)) continue
            ctx.fillStyle = IPAL(x, y); ctx.fillRect(x * cell, y * cell, cell, cell)
        }
    }
    size(); onScrollFrame(draw)
    new ResizeObserver(() => { size(); draw() }).observe(host)
}
// Top of the page: a band of cubes over the first 24% of the screen. Light and dark cubes in overlay blend, so they
// pick up the shader's colours. It belongs to the page (scrolls away). Cubes pop in on load and on page switches,
// then a few keep twinkling while the band is on screen.
function setupBand() {
    const grid = document.getElementById("g-grid")
    if (!grid || !grid.parentElement) return
    const pf = grid.parentElement
    let c = document.getElementById("g-band") as HTMLCanvasElement | null
    if (!c) { c = document.createElement("canvas"); c.id = "g-band"; c.setAttribute("aria-hidden", "true") }
    // 6 Dec: first thing in the page frame, under the shader layers, so it is part of the page background and scrolls with it
    if (pf.firstElementChild !== c) pf.prepend(c)
    const b = c as any
    if (b.__gInit) return
    b.__gInit = true
    const cv = c, ctx = c.getContext("2d")!
    const still = reduceMotion()
    let w = 0, H = 0, cell = 12, dpr = 1, t0 = performance.now(), raf = 0
    const size = () => {
        dpr = Math.min(2, window.devicePixelRatio || 1); w = document.documentElement.clientWidth
        cell = window.innerWidth < 810 ? 8 : 12 // 7 Dec: the footer's cube size, easier on the eye
        H = Math.max(cell * 6, Math.round((window.innerHeight * 0.24) / cell) * cell)
        cv.width = Math.round(w * dpr); cv.height = Math.round(H * dpr); cv.style.height = H + "px"; cv.style.width = w + "px" // full width on every page
    }
    // 19 Dec: the same cubes as the very end of the home page (light, flickering like a signal, a mint glint now and
    // then), dense at the top edge. They land row by row on load and on page switches, and break up as you scroll.
    let frame = 0, last = 0
    const draw = (now: number) => {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, H)
        const el = (now - t0) / 1000
        let busy = false
        const p = still ? 0 : clamp01(window.scrollY / (window.innerHeight * 0.6))
        flickerCubes(ctx, w, H, cell, frame, true, 1.15, (x, y, rows) => {
            const t = 1 - y / rows
            if (!gateOn(x, y, t, p, true)) return 0
            const k = still ? 1 : clamp01((el - (0.05 + (y / rows) * 0.45 + hash2(x, y, 35) * 0.55)) / 0.3)
            if (k < 1) busy = true
            return k
        }, isLight()) // light cubes in both themes, like the studio and Shots edges
        return busy
    }
    const visible = () => cv.isConnected && window.scrollY < H + 40
    const loop = (now: number) => {
        raf = 0
        if (!visible()) return
        if (now - last > 80) { last = now; frame++; draw(now) } // ~12fps, as at the bottom of the page
        if (!still) raf = requestAnimationFrame(loop)
    }
    const start = () => { if (!raf) raf = requestAnimationFrame(loop) }
    size(); draw(performance.now()); start()
    b.__gReplay = () => { t0 = performance.now(); start() }
    let lastP = -1
    onScrollFrame(() => {
        const p = Math.round(clamp01(window.scrollY / (window.innerHeight * 0.6)) * 200)
        if (p !== lastP && cv.isConnected) { lastP = p; draw(performance.now()); start() }
    })
    document.addEventListener("click", (e) => {
        if ((e.target as Element)?.closest?.('[data-framer-name^="Back to top"]')) setTimeout(() => b.__gReplay(), 650)
    })
    let rt: any = 0
    window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { size(); draw(performance.now() + 1e5) }, 150) })
}
// Page switches: a click on a link to another page covers the screen in dark cubes at once; when the new page is in,
// the cubes break up and drop out (top first, a little loose), with a brief teal glint, and the band cubes pop back in.
function bootCover(instant = false) {
    let c = document.getElementById("g-boot") as HTMLCanvasElement | null
    if (!c) { c = document.createElement("canvas"); c.id = "g-boot"; c.setAttribute("aria-hidden", "true"); document.body.appendChild(c) }
    const w = window.innerWidth, h = window.innerHeight, dpr = Math.min(2, window.devicePixelRatio || 1)
    c.width = Math.round(w * dpr); c.height = Math.round(h * dpr)
    const ctx = c.getContext("2d")!; ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.fillStyle = "rgb(18, 18, 17)"; ctx.fillRect(0, 0, w, h)
    // 5 Dec: softer: the cover fades in (CSS) instead of snapping on
    if (instant) { c.style.transition = "none"; c.style.opacity = "1" } else { c.style.opacity = "0"; void c.offsetWidth; c.style.opacity = "1" }
    ;(c as any).__gT = 0; (c as any).__gLogo = null
}
// 6 Dec: on the way to the home page (and when landing on it) the ginci logo builds itself from cubes in the middle of
// the cover, "ginci" first, then "designs", holds a beat, then breaks up with the cover.
type LogoCell = { x: number; y: number; t: number; d: boolean }
function logoCells(w: number, h: number): Promise<{ cells: LogoCell[]; cell: number } | null> {
    return new Promise((res) => {
        let done = false
        const build = (paint: (x: CanvasRenderingContext2D, W: number, H: number) => void, ratio: number) => {
            if (done) return
            done = true
            const phone = w < 810, cell = phone ? 3 : 4 // fine enough for "designs" to read
            const W = Math.min(w * 0.62, phone ? 220 : 360), H = W / ratio
            const o = document.createElement("canvas"); o.width = Math.ceil(W); o.height = Math.ceil(H)
            const x = o.getContext("2d", { willReadFrequently: true } as any) as CanvasRenderingContext2D
            paint(x, W, H)
            let d: Uint8ClampedArray
            try { d = x.getImageData(0, 0, o.width, o.height).data } catch { return res(null) }
            const cells: LogoCell[] = [], ox = Math.round((w - W) / 2 / cell) * cell, oy = Math.round((h - H) / 2 / cell) * cell
            for (let yy = 0; yy + cell <= o.height; yy += cell) for (let xx = 0; xx + cell <= o.width; xx += cell) {
                let a = 0
                for (let j = 0; j < cell; j++) for (let i = 0; i < cell; i++) a += d[((yy + j) * o.width + xx + i) * 4 + 3]
                if (a / (cell * cell) < 90) continue
                cells.push({ x: ox + xx, y: oy + yy, d: yy > H * 0.7 && xx > W * 0.22, t: (xx / W) * 0.8 + hash2(xx, yy, 71) * 0.2 })
            }
            res({ cells, cell })
        }
        const text = () => build((x, W, H) => {
            x.fillStyle = "#000"; x.textBaseline = "alphabetic"
            x.font = `600 ${Math.round(H * 0.7)}px Outfit, sans-serif`; x.fillText("ginci", 0, H * 0.66)
            x.font = `500 ${Math.round(H * 0.17)}px 'Geist Mono', monospace`; (x as any).letterSpacing = "0.2em"; x.fillText("DESIGNS", W * 0.3, H * 0.97)
        }, 2)
        const el = document.querySelector('[data-framer-name="Logo art"] img') as HTMLImageElement | null
        if (!el || !el.src) return text()
        const im = new Image(); im.crossOrigin = "anonymous"
        im.onload = () => build((x, W, H) => x.drawImage(im, 0, 0, W, H), 2)
        im.onerror = text
        im.src = el.currentSrc || el.src
        setTimeout(text, 1200)
    })
}
// 19 Dec: the loading logo: the "gi" mark builds first, then the wordmark slides in from the left beside it
type BootCell = { x: number; y: number; t: number; m: boolean }
const MARK_PNG = "https://framerusercontent.com/images/I88AT8eURjYMFIBofIok9X11a8s.png"
function loadImg(src: string): Promise<HTMLImageElement | null> {
    return new Promise((res) => { const im = new Image(); im.crossOrigin = "anonymous"; im.onload = () => res(im); im.onerror = () => res(null); im.src = src; setTimeout(() => res(null), 1500) })
}
function bootCells(w: number, h: number): Promise<{ cells: BootCell[]; cell: number; dx: number } | null> {
    const wm = document.querySelector('[data-framer-name="Logo art"] img') as HTMLImageElement | null
    return Promise.all([Promise.resolve(null), wm && (wm.currentSrc || wm.src) ? loadImg(wm.currentSrc || wm.src) : Promise.resolve(null)]).then(([_mk, wd]) => {
        // 20 Dec: the loader is the wordmark alone (no "gi" mark); it builds cube by cube from left to right
        if (!wd) return null
        const phone = w < 810, cell = phone ? 3 : 4, WW = phone ? 200 : 300, WH = WW / 2
        const gx = Math.round((w - WW) / 2 / cell) * cell, gy = Math.round((h - WH) / 2 / cell) * cell
        const cells: BootCell[] = []
        const o = document.createElement("canvas"); o.width = Math.ceil(WW); o.height = Math.ceil(WH)
        const x = o.getContext("2d", { willReadFrequently: true } as any) as CanvasRenderingContext2D
        x.drawImage(wd, 0, 0, WW, WH)
        let d: Uint8ClampedArray
        try { d = x.getImageData(0, 0, o.width, o.height).data } catch { return null }
        for (let yy = 0; yy + cell <= o.height; yy += cell) for (let xx = 0; xx + cell <= o.width; xx += cell) {
            let a = 0
            for (let j = 0; j < cell; j++) for (let i = 0; i < cell; i++) a += d[((yy + j) * o.width + xx + i) * 4 + 3]
            if (a / (cell * cell) < 90) continue
            cells.push({ x: gx + xx, y: gy + yy, m: true, t: (xx / WW) * 0.7 + hash2(xx, yy, 71) * 0.3 })
        }
        if (!cells.length) return null
        return { cells, cell, dx: phone ? 36 : 56 }
    })
}
function bootLogo(): Promise<void> {
    const c = document.getElementById("g-boot") as HTMLCanvasElement | null
    if (!c) return Promise.resolve()
    const dpr = Math.min(2, window.devicePixelRatio || 1), w = c.width / dpr, h = c.height / dpr
    return bootCells(w, h).then((L) => new Promise<void>((res) => {
        if (!L) return bootLogoOld().then(res)
        if (!c.isConnected) return res()
        ;(c as any).__gLogo = L
        const ctx = c.getContext("2d")!, t0 = performance.now(), g = L.cell - 1
        const frame = (now: number) => {
            if (!c.isConnected || (c as any).__gRun) return res()
            const el = (now - t0) / 1000
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = "rgb(18, 18, 17)"; ctx.fillRect(0, 0, w, h)
            const s = clamp01((el - 0.6) / 0.55), e = 1 - Math.pow(1 - s, 3) // the wordmark's slide (ease out)
            for (const q of L.cells) {
                const k = q.m ? (el - q.t * 0.7) / 0.16 : (el - 0.6 - q.t * 0.25) / 0.2
                if (k <= 0) continue
                ctx.globalAlpha = Math.min(1, k)
                ctx.fillStyle = (q.m ? k < 1 : s < 1 && k < 1) || hash2(q.x, q.y, 73) < 0.04 ? gAcc() : "rgb(244, 243, 238)"
                ctx.fillRect(q.m ? q.x : q.x - (1 - e) * L.dx, q.y, g, g)
            }
            ctx.globalAlpha = 1
            if (el < 1.4) requestAnimationFrame(frame) // 20 Dec: wordmark built by ~0.9s, a short hold
            else res()
        }
        requestAnimationFrame(frame)
    }))
}
function bootLogoOld(): Promise<void> {
    const c = document.getElementById("g-boot") as HTMLCanvasElement | null
    if (!c) return Promise.resolve()
    const dpr = Math.min(2, window.devicePixelRatio || 1), w = c.width / dpr, h = c.height / dpr
    return logoCells(w, h).then((L) => new Promise<void>((res) => {
        if (!L || !c.isConnected) return res()
        ;(c as any).__gLogo = L
        const ctx = c.getContext("2d")!, t0 = performance.now(), g = L.cell - 1
        const frame = (now: number) => {
            if (!c.isConnected || (c as any).__gRun) return res()
            const el = (now - t0) / 1000
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = "rgb(18, 18, 17)"; ctx.fillRect(0, 0, w, h)
            for (const q of L.cells) {
                const k = (el - (q.d ? 0.62 + q.t * 0.36 : q.t * 0.55)) / 0.14 // "ginci" first, then "designs"
                if (k <= 0) continue
                ctx.globalAlpha = Math.min(1, k)
                ctx.fillStyle = k < 1 || hash2(q.x, q.y, 73) < 0.04 ? gAcc() : "rgb(244, 243, 238)"
                ctx.fillRect(q.x, q.y, g, g)
            }
            ctx.globalAlpha = 1
            if (el < 1.45) requestAnimationFrame(frame) // formed at about 1.1s, then a short hold
            else res()
        }
        requestAnimationFrame(frame)
    }))
}
// 14 Dec: no scrolling while the landing logo plays
const lockStop = (e: Event) => {
    if (!document.documentElement.hasAttribute("data-g-lock")) return
    if (e.type === "keydown" && !["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes((e as KeyboardEvent).key)) return
    e.preventDefault()
}
function scrollLock(on: boolean) {
    const html = document.documentElement
    html.toggleAttribute("data-g-lock", on)
    const d = document as any
    if (!d.__gLockHooked) { d.__gLockHooked = true; ["wheel", "touchmove", "keydown"].forEach((t) => window.addEventListener(t, lockStop, { passive: false })) }
    clearTimeout(d.__gLockT)
    if (on) d.__gLockT = setTimeout(() => html.removeAttribute("data-g-lock"), 6000) // never stuck
}
function bootDissolve() {
    const c = document.getElementById("g-boot") as HTMLCanvasElement | null
    if (!c || (c as any).__gRun) return
    ;(c as any).__gRun = true
    scrollLock(false)
    const ctx = c.getContext("2d")!, cell = CUBE()
    const w = c.width / Math.min(2, window.devicePixelRatio || 1), h = c.height / Math.min(2, window.devicePixelRatio || 1)
    const cols = Math.ceil(w / cell), rows = Math.ceil(h / cell), t0 = performance.now()
    const band = document.getElementById("g-band") as any
    band && band.__gReplay && band.__gReplay()
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const frame = (now: number) => {
        const el = (now - t0) / 1000
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h)
        let left = false
        for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
            const at = 0.02 + (y / rows) * 0.35 + hash2(x, y, 61) * 0.3
            const k = (el - at) / 0.42 // each cube fades out slowly and smoothly
            if (k >= 1) continue
            left = true
            if (k <= 0) { ctx.fillStyle = "rgb(18, 18, 17)"; ctx.fillRect(x * cell, y * cell, cell, cell); continue }
            const e = 1 - k * k * (3 - 2 * k) // smoothstep
            ctx.fillStyle = `rgba(18, 18, 17, ${e.toFixed(3)})`
            ctx.fillRect(x * cell, y * cell, cell, cell)
        }
        const L = (c as any).__gLogo as { cells: LogoCell[]; cell: number } | undefined
        if (L) for (const q of L.cells) { // the logo breaks up first
            const k = (el - hash2(q.x, q.y, 75) * 0.22) / 0.2
            if (k >= 1) continue
            left = true
            ctx.globalAlpha = 1 - Math.max(0, k); ctx.fillStyle = "rgb(244, 243, 238)"; ctx.fillRect(q.x, q.y, L.cell - 1, L.cell - 1); ctx.globalAlpha = 1
        }
        if (left && el < 2) requestAnimationFrame(frame)
        else c.remove()
    }
    requestAnimationFrame(frame)
}
function setupBoot() {
    const d = document as any
    if (d.__gBoot) return
    d.__gBoot = true
    // Framer's router handles the click first (window capture) and may already have changed the URL, so the path
    // is read at pointer-down and relative links are resolved against it.
    let downPath = location.pathname
    const mark = () => { downPath = location.pathname }
    document.addEventListener("pointerdown", mark, true)
    document.addEventListener("keydown", mark, true)
    document.addEventListener("click", (e) => {
        if (reduceMotion() || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        const a = (e.target as Element)?.closest?.("a[href]") as HTMLAnchorElement | null
        if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return
        if (a.closest(".g-shot")) return // 19 Dec: a shot opens its preview, not the page (its link is only a fallback)
        let u: URL
        try { u = new URL(a.getAttribute("href") || "", location.origin + downPath) } catch { return }
        if (u.origin !== location.origin || u.pathname === downPath) return
        bootCover(); scrollLock(true) // 19 Dec: no scrolling while the next page loads (bootDissolve unlocks)
        const logo = u.pathname === "/" ? bootLogo() : Promise.resolve()
        // Break up the cubes once the new page has painted: when the DOM has been quiet for 150ms (at most 1.8s).
        let quiet: any = 0, done = false
        const finish = () => { if (done) return; done = true; mo.disconnect(); logo.then(bootDissolve) }
        const mo = new MutationObserver(() => { clearTimeout(quiet); quiet = setTimeout(finish, 150) })
        mo.observe(document.body, { childList: true, subtree: true })
        quiet = setTimeout(finish, 450)
        setTimeout(finish, 1800)
    }, true)
    window.addEventListener("pageshow", (e) => { if ((e as PageTransitionEvent).persisted) document.getElementById("g-boot")?.remove() })
    // Landing on the home page: the head CSS already covers the screen; take over with the logo, then break up.
    if (location.pathname === "/" && !reduceMotion()) { scrollLock(true); scrollTo(0, 0); bootCover(true); bootLogo().then(bootDissolve) }
    document.documentElement.setAttribute("data-g-boot-done", "")
}
// The very end of the page: cubes thin out and flicker like a signal cutting out ("transmission ended").
function setupFeedOff() {
    const f = Array.from(document.querySelectorAll<HTMLElement>('[data-framer-name="06 Footer"]')).find((e) => e.offsetWidth)
    if (!f || f.querySelector(":scope > canvas.g-feed")) return
    const c = document.createElement("canvas")
    c.className = "g-feed"; c.setAttribute("aria-hidden", "true"); f.prepend(c)
    const ctx = c.getContext("2d")!, still = reduceMotion()
    let frame = 0, raf = 0, last = 0, seen = false, w = 0, H = 0, cell = 12, dpr = 1, p = 1, lastP = -1
    const size = () => {
        dpr = Math.min(2, window.devicePixelRatio || 1); w = f.clientWidth; const phone = window.innerWidth < 810
        cell = phone ? 8 : 12; H = Math.max(cell * 6, Math.round((window.innerHeight * 0.24) / cell) * cell) // 10 Dec: as tall as the top band
        c.width = Math.round(w * dpr); c.height = Math.round(H * dpr); c.style.height = H + "px"
    }
    const draw = () => {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, H)
        flickerCubes(ctx, w, H, cell, frame, false, 1.15, still ? undefined : (x, y, rows) => (gateOn(x, y, (y + 1) / rows, p, false) ? 1 : 0))
    }
    // 9 Dec: 0 while the page end is more than half a screen away, 1 at the very bottom
    const prog = () => { const r = c.getBoundingClientRect(), vh = window.innerHeight; return Math.round(clamp01(1 - (r.bottom - vh) / (vh * 0.5)) * 200) / 200 }
    const loop = (now: number) => {
        raf = 0
        if (!seen || !c.isConnected) return
        if (now - last > 80) { last = now; frame++; draw() } // ~12fps reads as static
        raf = requestAnimationFrame(loop)
    }
    size(); p = prog(); draw()
    if (!still) {
        new IntersectionObserver((es) => { seen = es[0].isIntersecting; if (seen && !raf) raf = requestAnimationFrame(loop) }).observe(c)
        onScrollFrame(() => { if (!c.isConnected) return; p = prog(); if (p !== lastP) { lastP = p; draw() } })
    }
    new ResizeObserver(() => { size(); draw() }).observe(f)
}
// Cursor chip used by the interlude (same look as the project chip).
function chipEl(id: string, html: string) {
    let el = document.getElementById(id)
    if (!el) { el = document.createElement("div"); el.id = id; el.className = "g-chip"; el.setAttribute("aria-hidden", "true"); el.innerHTML = html; document.body.appendChild(el) }
    return el
}
function chipAt(el: HTMLElement, on: boolean, x: number, y: number) {
    el.classList.toggle("g-on", on)
    el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${on ? 1 : 0.6})`
}
// The hover style shared with the folders: light cubes coming in from all four edges, square cells of one size on every
// side, thinning toward the middle; the given areas stay clear. Returns a setter for the target (0 = off, 1 = on).
function cubeWash(host: HTMLElement, cell: number, clear: () => (DOMRect | undefined)[], depth = 1, tint?: () => number[] | null) {
    const cv = document.createElement("canvas"); cv.className = "g-inter-px"; cv.setAttribute("aria-hidden", "true"); host.appendChild(cv)
    const ctx = cv.getContext("2d")!
    let P = 0, T = 0, raf = 0
    const draw = () => {
        const w = host.clientWidth, h = host.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1)
        if (!w || !h) return
        if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr) }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h)
        if (P < 0.002) return
        const hr = host.getBoundingClientRect()
        const zones = clear().filter(Boolean).map((r) => [r!.left - hr.left - 6, r!.top - hr.top - 6, r!.right - hr.left + 6, r!.bottom - hr.top + 6])
        const cols = Math.floor(w / cell), rows = Math.floor(h / cell)
        const ox = (w - cols * cell) / 2, oy = (h - rows * cell) / 2, half = Math.min(w, h) / 2
        for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
            const cx = ox + x * cell + cell / 2, cy = oy + y * cell + cell / 2
            const d = Math.min(cx, w - cx, cy, h - cy) / half
            let keep = Math.pow(Math.max(0, 1 - (d * 1.5) / depth), 1.6) * 1.3 - hash2(x, y, 71) * 0.55 // depth < 1 keeps the cubes nearer the edges
            for (const z of zones) if (cx > z[0] && cx < z[2] && cy > z[1] && cy < z[3]) keep = -1
            if (keep <= 0) continue
            const local = clamp01((P * 1.35 - d * 1.1 - hash2(x, y, 73) * 0.15) / 0.3)
            if (local <= 0) continue
            const tc = tint && tint()
            if (tc) { // 21 Dec: the next-project hover in shades of that project's own colour
                const q = hash2(x, y, 75), m = q < 0.35 ? 0.45 * (1 - q / 0.35) : 0, dk = q > 0.75 ? 0.45 * ((q - 0.75) / 0.25) : 0
                const ch = tc.map((v) => Math.round(v + (255 - v) * m - v * dk)).join(", ")
                ctx.fillStyle = `rgba(${ch}, ${((0.08 + keep * 0.16) * local).toFixed(3)})`
            } else
            ctx.fillStyle = hash2(x, y, 75) < 0.07 ? gAcc((0.1 * local).toFixed(3)) : `rgba(244, 243, 238, ${((0.02 + keep * 0.05) * local).toFixed(3)})` // as soft as the project rows
            ctx.fillRect(ox + x * cell, oy + y * cell, cell - 1, cell - 1)
        }
    }
    const tick = () => {
        P += (T - P) * 0.1
        if (Math.abs(T - P) < 0.004) P = T
        draw()
        raf = P === T ? 0 : requestAnimationFrame(tick)
    }
    if (typeof ResizeObserver !== "undefined") new ResizeObserver(() => { if (!raf) draw() }).observe(host)
    return (t: number) => { T = t; if (!raf) raf = requestAnimationFrame(tick) }
}
// 21 Dec (cutoff): a section that starts or ends over moving content never stops on a straight line. The content's own
// edge breaks up into cubes: a cube mask cuts it so the real page (shader, grid, grain) shows through the gaps, not a
// flat black. The cut drifts slowly (each cube has its own pace) and opens up as the edge scrolls in (pt/pb: 0 = mostly
// page, 1 = mostly content). The page-side cubes nearest the break catch light: a light canvas (and a colourway glint)
// drawn over them on the host. edges() gives the top and bottom of the cut in the masked element's coordinates.
type PixEdges = { top: number; bottom: number; pt: number; pb: number }
function pixEdge(masked: HTMLElement, host: HTMLElement, edges: () => PixEdges | null, depth = 1) {
    const still = reduceMotion(), PX = 4 // mask pixels per cube (the mask is scaled up, pixelated)
    masked.classList.add("g-pxm")
    const mk = () => { const c = document.createElement("canvas"); return [c, c.getContext("2d")!] as const }
    const [mt, mtx] = mk(), [mb, mbx] = mk()
    const lights = [0, 1].map((k) => { const c = document.createElement("canvas"); c.className = "g-pxe " + (k ? "g-b" : "g-t"); c.setAttribute("aria-hidden", "true"); host.appendChild(c); return [c, c.getContext("2d")!] as const })
    let W = 0, cell = 12, rows = 18, cols = 0, E = 216, dpr = 1, raf = 0, last = 0, frame = 0, key = ""
    const size = () => {
        W = masked.clientWidth || host.clientWidth; cell = bandCell(); rows = Math.max(6, Math.round((bandDepth(cell) * depth) / cell)); E = rows * cell; cols = Math.ceil(W / cell)
        dpr = Math.min(2, window.devicePixelRatio || 1)
        for (const c of [mt, mb]) { c.width = cols * PX; c.height = rows * PX }
        for (const [c] of lights) { c.width = Math.round(cols * cell * dpr); c.height = Math.round(E * dpr); c.style.width = cols * cell + "px"; c.style.height = E + "px" }
        key = ""
    }
    // v > 0: the content shows; just under 0: a see-through cube; below that: page. y = rows from the page side.
    const vis = (x: number, y: number, p: number, salt: number) => {
        const t = (y + 0.5) / rows, q = hash2(x, y, 61 + salt)
        const f = still ? 0 : Math.sin(frame * 0.07 * (0.4 + hash2(x, y, 63 + salt)) + hash2(x, y, 65 + salt) * 6.283) * 0.08
        return t * 1.05 + (q - 0.5) * 0.7 + f + p * 0.34 - 0.66
    }
    const paint = (mctx: CanvasRenderingContext2D, lctx: CanvasRenderingContext2D, p: number, bottom: boolean) => {
        mctx.clearRect(0, 0, cols * PX, rows * PX)
        lctx.setTransform(dpr, 0, 0, dpr, 0, 0); lctx.clearRect(0, 0, cols * cell, E)
        const lt = isLight()
        for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
            const v = vis(x, y, p, bottom ? 500 : 0), ry = bottom ? rows - 1 - y : y // ry: the canvas row
            if (v > 0.06) {
                mctx.fillStyle = "#000"; mctx.fillRect(x * PX, ry * PX, PX, PX)
                // the content just inside the break is shaded in steps of the page tone, so bright shots don't glare at the edge
                // (in steps of a quarter, deeper into the section = lighter shade; the light theme inverts it to its own page tone)
                const t = (y + 0.5) / rows, sh = Math.round(clamp01((1 - t) * 1.05 + (hash2(x, y, 77) - 0.5) * 0.35 + (0.3 - v) * 0.8 - 0.1) * 4) / 4
                if (sh > 0) { lctx.fillStyle = `rgba(13, 14, 13, ${(sh * 0.88).toFixed(3)})`; lctx.fillRect(x * cell, ry * cell, cell, cell) }
                continue
            }
            if (v > -0.1) { mctx.fillStyle = "rgba(0, 0, 0, .34)"; mctx.fillRect(x * PX, ry * PX, PX, PX) }
            if (v < -0.3) continue
            // the page-side cubes at the break catch light, each at its own slow flicker; a few take the colourway
            const slot = Math.floor((frame + hash2(x, y, 67) * 40) / (6 + hash2(x, y, 69) * 10))
            const h = hash2(x + slot * 131, y, 71)
            if (h > 0.55) continue
            const near = 1 - Math.abs(v + 0.05) / 0.25
            const glint = h < 0.045
            const a = glint ? 0.34 * near + 0.08 : (0.03 + 0.1 * hash2(x, y + slot, 73)) * (0.4 + near)
            lctx.fillStyle = glint ? gAcc(a.toFixed(3), lt) : lt ? `rgba(0, 0, 0, ${Math.min(1, a * 2.4).toFixed(3)})` : `rgba(244, 243, 238, ${a.toFixed(3)})`
            lctx.fillRect(x * cell, ry * cell, cell - 1, cell - 1)
        }
    }
    const draw = () => {
        if (!masked.isConnected) return
        const e = edges(); if (!e || !W) return
        const H = masked.clientHeight, topOn = e.top + E > 0 && e.top < H, botOn = e.bottom > 0 && e.bottom - E < H
        const k = [Math.round(e.top), Math.round(e.bottom), e.pt.toFixed(2), e.pb.toFixed(2), frame, W, isLight()].join()
        if (k === key) return
        key = k
        lights[0][0].style.display = topOn ? "" : "none"; lights[1][0].style.display = botOn ? "" : "none"
        if (!topOn && !botOn && e.top <= 0 && e.bottom >= H) { masked.style.removeProperty("mask"); masked.style.removeProperty("-webkit-mask"); return }
        if (topOn) paint(mtx, lights[0][1], e.pt, false)
        if (botOn) paint(mbx, lights[1][1], e.pb, true)
        lights[0][0].style.transform = `translate3d(0, ${Math.round(e.top)}px, 0)`; lights[1][0].style.transform = `translate3d(0, ${Math.round(e.bottom - E)}px, 0)`
        const t0 = Math.round(e.top + E), b0 = Math.round(e.bottom - E), w = cols * cell
        const layers = [] as string[], sizes = [] as string[], pos = [] as string[]
        if (topOn) { layers.push(`url(${mt.toDataURL()})`); sizes.push(`${w}px ${E}px`); pos.push(`0 ${Math.round(e.top)}px`) }
        if (botOn) { layers.push(`url(${mb.toDataURL()})`); sizes.push(`${w}px ${E}px`); pos.push(`0 ${b0}px`) }
        layers.push(`linear-gradient(transparent ${t0}px, #000 ${t0}px, #000 ${b0}px, transparent ${b0}px)`); sizes.push("100% 100%"); pos.push("0 0")
        const m = `${layers.join(", ")}`
        for (const pre of ["-webkit-mask", "mask"]) {
            masked.style.setProperty(pre + "-image", m); masked.style.setProperty(pre + "-size", sizes.join(", "))
            masked.style.setProperty(pre + "-position", pos.join(", ")); masked.style.setProperty(pre + "-repeat", "no-repeat")
        }
    }
    const onScreen = () => { const r = host.getBoundingClientRect(); return host.isConnected && r.bottom > 0 && r.top < window.innerHeight }
    const loop = (now: number) => {
        raf = 0
        if (!masked.isConnected) return
        if (now - last > 90) { last = now; frame++; draw() }
        if (!still && onScreen()) raf = requestAnimationFrame(loop)
    }
    const kick = () => { draw(); if (!raf && !still) raf = requestAnimationFrame(loop) }
    onScrollFrame(() => { if (masked.isConnected && onScreen()) kick() })
    new MutationObserver(() => { key = ""; draw() }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-ginci-theme"] })
    new ResizeObserver(() => { size(); draw() }).observe(masked)
    size(); kick()
    return kick
}
// 21 Dec: the Work page's Shots canvas ends the same way as the home Shots: its top and bottom break up into the page.
function setupWorkShotEdges() {
    document.querySelectorAll<HTMLElement>(".g-shots-cv .g-cv").forEach((cv) => {
        const layer = cv.querySelector<HTMLElement>(".g-cv-in")
        if (!layer || (cv as any).__gPx || !cv.offsetWidth) return
        ;(cv as any).__gPx = pixEdge(layer, cv, () => ({ top: 0, bottom: layer.clientHeight || cv.clientHeight, pt: 0.5, pb: 0.5 }), 0.6) // a shallower break: the canvas is one screen tall
    })
}
// 21 Dec: the home page's Shots: a stage you can pan in every direction (drag, wheel, keys), staggered columns of shots
// repeating sideways, a few rows deep. Scrolling over it first brings the stage to the middle of the screen, then pans,
// and hands back to the page at the top and bottom. A tap opens the preview with previous/next and close.
const SVU = (f: string) => "https://framerusercontent.com/images/" + f + "?scale-down-to=1024"
const SV_LIST: any[] = [
    { kind: "full", title: "Tranzakt: Merchant dashboard", image: SVU("sUb0IXkxt96xuvzMDnzeltlvg.jpg"), link: "/work/tranzakt" },
    { kind: "full", title: "Dado: Customer app", image: SVU("90RdKRi8w1YxqxkIOyopt2fHVnY.png"), link: "/work/dado" },
    { kind: "full", title: "9mobile: 9tv streaming", image: SVU("2AW5XUceZ4cW03jczLHSyjz8O8.jpg"), link: "/work/9mobile" },
    { kind: "full", title: "CreatorScribe: Dashboard", image: SVU("nLpgI2OzLSfll9jHtESn8oh4GD8.jpg"), link: "/work/contentscribe" },
    { kind: "full", title: "Tranzakt: Account setup", image: SVU("LiTD79BsziN2922axPbvJlrm9hg.png"), link: "/work/tranzakt" },
    { kind: "full", title: "Dado: Rider app", image: SVU("Jgj6vLsxi3F816ePPrWEi1478.png"), link: "/work/dado" },
    { kind: "detail", title: "9mobile: Product cards detail", image: SVU("qaqYSA0v6rWrFm3whDM00ETYG60.jpg"), pos: "75% 75%", zoom: 2, link: "/work/9mobile" },
    { kind: "full", title: "NSIA: Agri supply portal", image: SVU("WmWqEoyaSYOXAFNLYtLRqjSWk.jpg"), link: "/work/nsia" },
    { kind: "full", title: "Dado: Vendor dashboard", image: SVU("ccuXK5INu4NS2xl7BQrORf37M.jpg"), link: "/work/dado" },
    { kind: "detail", title: "CreatorScribe: Analytics detail", image: SVU("nLpgI2OzLSfll9jHtESn8oh4GD8.jpg"), pos: "85% 35%", zoom: 2, link: "/work/contentscribe" },
    { kind: "full", title: "9mobile: eShop", image: SVU("qaqYSA0v6rWrFm3whDM00ETYG60.jpg"), link: "/work/9mobile" },
    { kind: "full", title: "Tranzakt: Payments, web and mobile", image: SVU("4iNP9xHEGRC4z7H1kygjKd9w4.png"), link: "/work/tranzakt" },
    { kind: "full", title: "Dado: Customer web", image: SVU("FL8Wf26qKtJTAKVrgmi1K5fjMI.jpg"), link: "/work/dado" },
    { kind: "full", title: "CreatorScribe: Script writer", image: SVU("KanrAJCZ7ZGu75PZ4QgR1XhUZQ4.jpg"), link: "/work/contentscribe" },
    { kind: "detail", title: "Tranzakt: Mobile payments detail", image: SVU("4iNP9xHEGRC4z7H1kygjKd9w4.png"), pos: "80% 50%", zoom: 1.8, link: "/work/tranzakt" },
    { kind: "full", title: "NSIA: Production reports", image: SVU("Sue7CYR1NyII8KwgHFlPdDU2hg.jpg"), link: "/work/nsia" },
    { kind: "full", title: "9mobile: Landing", image: SVU("8s5XfYmXbdxeOxZSGOfNU3nTcQ.jpg"), link: "/work/9mobile" },
    { kind: "detail", title: "Dado: Orders table detail", image: SVU("ccuXK5INu4NS2xl7BQrORf37M.jpg"), pos: "80% 70%", zoom: 2.2, link: "/work/dado" },
    { kind: "full", title: "Dado: Courier landing", image: SVU("1JUBHkRCIiTl1ExMlcCE2tKo.jpg"), link: "/work/dado" },
    { kind: "full", title: "Tranzakt: Onboarding", image: SVU("5CJ84FaxOwqV29K1y0idR1tYrc.png"), link: "/work/tranzakt" },
    { kind: "detail", title: "Dado: Customer web hero", image: SVU("FL8Wf26qKtJTAKVrgmi1K5fjMI.jpg"), pos: "35% 40%", zoom: 1.7, link: "/work/dado" },
    { kind: "full", title: "Dado: Vendor landing", image: SVU("3tEEh8dUGkAAW6llu2F2ljJa4I.jpg"), link: "/work/dado" },
    { kind: "full", title: "CreatorScribe: Script editor", image: SVU("H989IXkjxr2tnNZ57M39UGBEx4.jpg"), link: "/work/contentscribe" },
    { kind: "detail", title: "Dado: Menu template detail", image: SVU("JMHkgydHmU8iT23WNjNFNRRTM.jpg"), pos: "30% 45%", zoom: 2, link: "/work/dado" },
    { kind: "full", title: "Dado: App store screens", image: SVU("7KFhEjG6zs9asL53SlTvhhbPM0s.jpg"), link: "/work/dado" },
    { kind: "full", title: "NSIA: Supply dashboard", image: SVU("Vm4eSdbTNyIA61m4kxujWR3bi6w.jpg"), link: "/work/nsia" },
    { kind: "full", title: "CreatorScribe: Video uploads", image: SVU("xCpxKZxRYzRvPRjDhnNaho2vo4g.jpg"), link: "/work/contentscribe" },
    { kind: "full", title: "Dado: Menu templates", image: SVU("JMHkgydHmU8iT23WNjNFNRRTM.jpg"), link: "/work/dado" },
    { kind: "detail", title: "CreatorScribe: Landing headline", image: SVU("8GNsSU8ScTv3U0Na4Wbe4QDi1M.jpg"), pos: "50% 30%", zoom: 1.8, link: "/work/contentscribe" },
    { kind: "full", title: "Dado: Order flow", image: SVU("brGtWJzApZXVCSrwMr65LMHAmE.png"), link: "/work/dado" },
    { kind: "full", title: "CreatorScribe: Landing", image: SVU("8GNsSU8ScTv3U0Na4Wbe4QDi1M.jpg"), link: "/work/contentscribe" },
    // 19 Dec: more from the case studies
    { kind: "full", title: "Dado: Cart screens", image: SVU("zKZFmDS584nIXPPRQ7SO3G8EQ9A.jpg"), link: "/work/dado" },
    { kind: "detail", title: "NSIA: Portal detail", image: SVU("WmWqEoyaSYOXAFNLYtLRqjSWk.jpg"), pos: "30% 40%", zoom: 1.8, link: "/work/nsia" },
    { kind: "full", title: "NSIA: Flows overview", image: SVU("p6sJng9fO9n6Lc6llZ2jIAy3as.jpg"), link: "/work/nsia" },
    { kind: "detail", title: "9mobile: Landing detail", image: SVU("8s5XfYmXbdxeOxZSGOfNU3nTcQ.jpg"), pos: "50% 30%", zoom: 1.8, link: "/work/9mobile" },
    { kind: "detail", title: "Dado: Cart detail", image: SVU("zKZFmDS584nIXPPRQ7SO3G8EQ9A.jpg"), pos: "50% 55%", zoom: 2, link: "/work/dado" },
    { kind: "detail", title: "Tranzakt: Onboarding detail", image: SVU("5CJ84FaxOwqV29K1y0idR1tYrc.png"), pos: "40% 50%", zoom: 1.8, link: "/work/tranzakt" },
    { kind: "detail", title: "CreatorScribe: Editor detail", image: SVU("H989IXkjxr2tnNZ57M39UGBEx4.jpg"), pos: "60% 40%", zoom: 2, link: "/work/contentscribe" },
]
const svBuzz = (ms = 8) => { try { (navigator as any).vibrate?.(ms) } catch {} }
const svSrc = (s: any, px: number) => String(s.image || "").replace("scale-down-to=1024", "scale-down-to=" + px)
function shotModal(list: any[], start: number, from: DOMRect | null) {
    const html = document.documentElement, prev = html.style.overflow
    const m = document.createElement("div"); m.className = "g-modal"; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true")
    m.innerHTML = `<button class="g-mbtn g-mx" aria-label="Close">×</button><figure><div class="g-mimg"><img alt="" draggable="false"><img class="g-hi" alt="" draggable="false"></div>` +
        `<figcaption><span><b></b><span></span></span><a>View case study →</a></figcaption></figure>` +
        `<div class="g-mbar"><button class="g-mbtn" aria-label="Previous shot">←</button><span class="g-mcount" aria-live="polite"></span><button class="g-mbtn" aria-label="Next shot">→</button></div>`
    const fig = m.querySelector("figure")!, box = m.querySelector<HTMLElement>(".g-mimg")!, [lo, hi] = Array.from(box.querySelectorAll("img"))
    const cap = m.querySelector("figcaption")!, link = cap.querySelector("a")!, count = m.querySelector(".g-mcount")!
    let i = start
    // 20 Dec: the shot at its own pixel size, capped to the screen (a screen-filling guess until the full image loads)
    const fit = (nw: number, nh: number, real: boolean) => {
        if (!nw || !nh) return
        const ph = window.innerWidth < 810, mw = Math.min(window.innerWidth - (ph ? 24 : 80), 1600), mh = window.innerHeight - (ph ? 280 : 240)
        const k = Math.min(real ? 1 : 1e9, mw / nw, mh / nh), w = Math.round(nw * k), h = Math.round(nh * k)
        box.style.width = w + "px"; box.style.height = h + "px"; fig.style.width = Math.max(w, ph ? 0 : Math.min(mw, 440)) + "px"
    }
    const arOfShot = (s: any) => SV_AR[String(s.image || "").split("/").pop()!.split("?")[0]] || 1.6
    hi.onload = () => { hi.setAttribute("data-ok", ""); fit(hi.naturalWidth, hi.naturalHeight, true) }
    const set = (dir: string) => {
        const s = list[i], t = String(s.title || "")
        hi.removeAttribute("data-ok"); fit(arOfShot(s) * 1000, 1000, false); lo.src = svSrc(s, 512); hi.src = svSrc(s, 2048); hi.alt = t
        cap.querySelector("b")!.textContent = t.split(": ")[0]; (cap.querySelector("span > span") as HTMLElement).textContent = t.split(": ")[1] || ""
        if (s.link) { link.href = s.link; link.style.display = "" } else link.style.display = "none"
        count.textContent = String(i + 1).padStart(2, "0") + " / " + String(list.length).padStart(2, "0")
        m.setAttribute("aria-label", t || "Shot")
        box.classList.remove("g-l", "g-r"); if (dir) { void box.offsetWidth; box.classList.add("g-" + dir) }
    }
    const go = (d: number) => { svBuzz(6); i = (i + d + list.length) % list.length; set(d > 0 ? "r" : "l") }
    const close = () => {
        svBuzz(6); window.removeEventListener("keydown", key); m.classList.add("g-out")
        setTimeout(() => { m.remove(); html.style.overflow = prev }, 220)
    }
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") close(); else if (e.key === "ArrowRight") go(1); else if (e.key === "ArrowLeft") go(-1) }
    m.addEventListener("click", (e) => { if (e.target === m) close() })
    m.querySelector(".g-mx")!.addEventListener("click", close)
    const bs = m.querySelectorAll(".g-mbar .g-mbtn"); bs[0].addEventListener("click", () => go(-1)); bs[1].addEventListener("click", () => go(1))
    let sx: number | null = null
    fig.addEventListener("pointerdown", (e) => { sx = e.clientX })
    fig.addEventListener("pointerup", (e) => { const x = sx; sx = null; if (x !== null && Math.abs(e.clientX - x) > 50) go(e.clientX < x ? 1 : -1) })
    set(""); html.style.overflow = "hidden"; document.body.appendChild(m); window.addEventListener("keydown", key)
    ;(m.querySelector(".g-mx") as HTMLElement).focus({ preventScroll: true })
    if (from && (fig as any).animate && !reduceMotion()) {
        const b = box.getBoundingClientRect(), k = Math.min(from.width / b.width, from.height / b.height)
        fig.animate([{ transform: `translate(${from.left + from.width / 2 - (b.left + b.width / 2)}px, ${from.top + from.height / 2 - (b.top + b.height / 2)}px) scale(${k})`, opacity: 0.4 }, { transform: "none", opacity: 1 }],
            { duration: 460, easing: "cubic-bezier(.2,.7,.2,1)" })
    }
}
// 22 Dec: the home page's Shots view. The section pins for a while; scrolling the page moves the shots up, dragging (and
// sideways scrolling) moves them any way, and it never runs out: rows and columns repeat in every direction, odd rows
// drifting one way and even rows the other when left alone. Each shot sits in a card sized to its screen (wide for web,
// tall for phones). The top and bottom are covered by the page breaking into cubes over a soft blur, so the shots run
// on underneath. Hovering lifts a dim veil around the pointer. A tap opens the preview.
const SV_AR: Record<string, number> = {"2AW5XUceZ4cW03jczLHSyjz8O8.jpg": 1.91, "LiTD79BsziN2922axPbvJlrm9hg.png": 1.91, "sUb0IXkxt96xuvzMDnzeltlvg.jpg": 1.33, "nLpgI2OzLSfll9jHtESn8oh4GD8.jpg": 1.48, "Jgj6vLsxi3F816ePPrWEi1478.png": 1.76, "WmWqEoyaSYOXAFNLYtLRqjSWk.jpg": 1.91, "ccuXK5INu4NS2xl7BQrORf37M.jpg": 1.92, "4iNP9xHEGRC4z7H1kygjKd9w4.png": 1.91, "qaqYSA0v6rWrFm3whDM00ETYG60.jpg": 1.91, "FL8Wf26qKtJTAKVrgmi1K5fjMI.jpg": 1.52, "KanrAJCZ7ZGu75PZ4QgR1XhUZQ4.jpg": 1.92, "Sue7CYR1NyII8KwgHFlPdDU2hg.jpg": 1.92, "8s5XfYmXbdxeOxZSGOfNU3nTcQ.jpg": 1.91, "90RdKRi8w1YxqxkIOyopt2fHVnY.png": 0.9, "1JUBHkRCIiTl1ExMlcCE2tKo.jpg": 1.52, "5CJ84FaxOwqV29K1y0idR1tYrc.png": 1.91, "3tEEh8dUGkAAW6llu2F2ljJa4I.jpg": 1.52, "H989IXkjxr2tnNZ57M39UGBEx4.jpg": 1.92, "7KFhEjG6zs9asL53SlTvhhbPM0s.jpg": 1.51, "Vm4eSdbTNyIA61m4kxujWR3bi6w.jpg": 1.48, "xCpxKZxRYzRvPRjDhnNaho2vo4g.jpg": 1.92, "JMHkgydHmU8iT23WNjNFNRRTM.jpg": 1.52, "8GNsSU8ScTv3U0Na4Wbe4QDi1M.jpg": 1.52, "brGtWJzApZXVCSrwMr65LMHAmE.png": 1.33, "zKZFmDS584nIXPPRQ7SO3G8EQ9A.jpg": 1.92, "p6sJng9fO9n6Lc6llZ2jIAy3as.jpg": 1.91}
const svAr = (s: any) => { if (s.kind === "detail") return 0.8; const f = String(s.image || "").split("/").pop()!.split("?")[0]; const a = SV_AR[f] || 1.6; return a < 1.1 ? 0.8 : Math.min(a, 1.78) }
function shotStage(sec: HTMLElement) {
    const list = SV_LIST, N = list.length, still = reduceMotion()
    const pin = document.createElement("div"); pin.className = "g-sx-pin"
    pin.innerHTML = `<div class="g-cv g-sv" tabindex="0" role="region" aria-label="Shots. Drag, scroll or use the arrow keys to explore; select a shot to preview it."><div class="g-cv-in"></div></div>` +
        `<i class="g-inter-veil" aria-hidden="true"></i><div class="g-sx-cover g-t" aria-hidden="true"></div><div class="g-sx-cover g-b" aria-hidden="true"></div>` +
        `<span class="g-cv-hint" aria-hidden="true"><svg viewBox="0 0 12 12"><rect x="0" y="5" width="12" height="2" fill="currentColor"/><rect x="5" y="0" width="2" height="12" fill="currentColor"/></svg>Drag to explore</span>`
    const cv = pin.querySelector<HTMLElement>(".g-sv")!, layer = cv.querySelector<HTMLElement>(".g-cv-in")!
    const bt = edgeBand(true), bb = edgeBand(false)
    pin.querySelector(".g-sx-cover.g-t")!.appendChild(bt.el); pin.querySelector(".g-sx-cover.g-b")!.appendChild(bb.el)
    const tiles = new Map<string, HTMLElement>(), pool: HTMLElement[] = []
    const V = 7 // row variants
    let RH = 280, G = 18, W = 0, H = 0, ox = 0, dragY = 0, drift = 0, raf = 0, inert = 0, vx = 0, vy = 0, idle = 0, started = false
    let rows: { w: number[]; x: number[]; P: number; shift: number; order: number[] }[] = []
    const layout = () => {
        const phone = window.innerWidth < 810
        RH = phone ? 168 : window.innerWidth < 1200 ? 236 : 288; G = phone ? 20 : 32 // 23 Dec: more room between cards
        rows = []
        for (let v = 0; v < V; v++) {
            const order = Array.from({ length: N }, (_, k) => (k * 5 + v * 11) % N)
            const w = order.map((i) => Math.round((RH - 16) * svAr(list[i]) + 16)), x: number[] = []
            let acc = 0; for (const ww of w) { x.push(acc); acc += ww + G }
            rows.push({ w, x, P: acc, shift: (v * 337) % acc, order })
        }
    }
    const size = () => {
        W = pin.clientWidth || window.innerWidth; H = pin.clientHeight || window.innerHeight
        sec.style.setProperty("--g-e", bandDepth(bandCell()) + "px")
        layout(); bt.size(); bb.size()
    }
    const scrollY0 = () => { const r = sec.getBoundingClientRect(); return Math.max(0, -r.top) }
    const make = () => {
        const t = pool.pop(); if (t) return t
        const d = document.createElement("div"); d.className = "g-ct"
        d.innerHTML = `<div class="g-ct-b"><img alt="" decoding="async" draggable="false"><span class="g-ct-cap"><span><b></b><span></span></span><i class="g-eye" aria-hidden="true"><svg viewBox="0 0 24 24"><path class="g-eye-l" d="M2 12 7 7h10l5 5-5 5H7z" fill="none" stroke="currentColor" stroke-width="1.8"/><rect class="g-eye-p" x="9.5" y="9.5" width="5" height="5" fill="currentColor"/></svg></i></span></div>`
        const im = d.querySelector("img")!; im.onload = () => im.setAttribute("data-ok", ""); return d
    }
    const fill = (t: HTMLElement, i: number, w: number) => {
        t.style.width = w + "px"; t.style.height = RH + "px"
        if (t.dataset.i === String(i)) return
        t.dataset.i = String(i)
        const s = list[i], im = t.querySelector("img")!, title = String(s.title || "")
        im.removeAttribute("data-ok"); im.src = svSrc(s, window.innerWidth < 810 ? 512 : 1024)
        im.style.setProperty("--p", s.pos || (s.kind === "detail" ? "50% 50%" : "50% 0%"))
        im.style.setProperty("--z", String(s.kind === "detail" ? Math.max(1.2, (s.zoom || 2) * 0.75) : 1))
        t.querySelector("b")!.textContent = title.split(": ")[0]; (t.querySelector(".g-ct-cap > span > span") as HTMLElement).textContent = title.split(": ")[1] || ""
        t.style.setProperty("--acc", shotAcc(title))
    }
    const render = () => {
        raf = 0
        if (!pin.isConnected || !started) return
        const oy = scrollY0() * 0.85 + dragY, py = RH + G, seen = new Set<string>()
        const r0 = Math.floor((oy - py) / py), r1 = Math.ceil((oy + H) / py)
        for (let r = r0; r <= r1; r++) {
            const v = ((r % V) + V) % V, row = rows[v], dir = r % 2 ? 1 : -1
            const off = ox + dir * drift + row.shift, y = r * py - oy + Math.round(H * 0.12)
            const p0 = Math.floor((off - row.P) / row.P), p1 = Math.ceil((off + W) / row.P)
            for (let p = p0; p <= p1; p++) for (let k = 0; k < N; k++) {
                const x = p * row.P + row.x[k] - off
                if (x > W || x + row.w[k] < 0) continue
                const key = r + ":" + p + ":" + k
                seen.add(key)
                let t = tiles.get(key)
                if (!t) {
                    t = make(); tiles.set(key, t)
                    if (!still) { t.classList.add("g-new"); const tt = t; requestAnimationFrame(() => requestAnimationFrame(() => tt.classList.remove("g-new"))) }
                    layer.appendChild(t)
                }
                fill(t, row.order[k], row.w[k])
                t.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`
            }
        }
        tiles.forEach((t, k) => { if (!seen.has(k)) { tiles.delete(k); t.remove(); t.classList.remove("g-press"); pool.push(t) } })
    }
    const draw = () => { if (!raf) raf = requestAnimationFrame(render) }
    const moved = () => { if (!cv.classList.contains("g-moved")) cv.classList.add("g-moved") }
    const pan = (dx: number, dy: number) => { ox += dx; dragY += dy; idle = performance.now(); if (Math.abs(dx) + Math.abs(dy) > 0.5) moved(); draw() }
    // the rows drift on their own while nobody is touching them
    let dl = 0, ticking = false, spd = 1, hov = false
    pin.addEventListener("pointerover", (e) => { if (e.pointerType === "mouse") hov = !!(e.target as Element).closest(".g-ct") })
    pin.addEventListener("pointerleave", () => { hov = false })
    const tick = (now: number) => {
        const dt = dl ? Math.min(64, now - dl) : 16; dl = now
        spd += ((now - idle > 1600 && !hov ? 1 : 0) - spd) * Math.min(1, dt / 240) // eases to a stop on a hovered shot, and back
        if (spd > 0.003) { drift += dt * 0.018 * spd; draw() }
        if (started && !still && onScreen()) requestAnimationFrame(tick); else { dl = 0; ticking = false }
    }
    const onScreen = () => { const r = sec.getBoundingClientRect(); return r.bottom > 0 && r.top < window.innerHeight }
    const coast = () => {
        cancelAnimationFrame(inert)
        const step = () => { vx *= 0.94; vy *= 0.94; if (Math.abs(vx) < 0.15 && Math.abs(vy) < 0.15) return; pan(vx, vy); inert = requestAnimationFrame(step) }
        inert = requestAnimationFrame(step)
    }
    // sideways scrolling pans; up and down scrolling stays the page's (it moves the shots while the view is pinned)
    pin.addEventListener("wheel", (e) => {
        if (e.ctrlKey) return
        let dx = e.deltaX; if (e.deltaMode === 1) dx *= 16
        if (e.shiftKey && !dx) dx = e.deltaY
        if (Math.abs(dx) > Math.abs(e.deltaY) || e.shiftKey) { e.preventDefault(); cancelAnimationFrame(inert); pan(dx, 0) }
    }, { passive: false })
    let down: any = null, dragging = false
    pin.addEventListener("pointerdown", (e) => {
        if (e.button !== 0) return
        cancelAnimationFrame(inert); vx = vy = 0; dragging = false
        const tile = (e.target as Element).closest<HTMLElement>(".g-ct")
        down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, tile, touch: e.pointerType !== "mouse", hist: [] as number[][] }
        tile?.classList.add("g-press")
        if (!down.touch) try { pin.setPointerCapture(e.pointerId) } catch {}
    })
    pin.addEventListener("pointermove", (e) => {
        const r = pin.getBoundingClientRect(); pin.style.setProperty("--g-mx", e.clientX - r.left + "px"); pin.style.setProperty("--g-my", e.clientY - r.top + "px")
        if (!down) return
        const dx = e.clientX - down.lx, dy = e.clientY - down.ly
        down.lx = e.clientX; down.ly = e.clientY
        if (!dragging && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) { dragging = true; cv.classList.add("g-drag"); down.tile?.classList.remove("g-press") }
        if (!dragging) return
        const ddy = down.touch ? 0 : dy // on touch screens up and down is the page's own scroll
        pan(-dx, -ddy); down.hist.push([performance.now(), dx, ddy]); if (down.hist.length > 8) down.hist.shift()
    })
    const up = (e: PointerEvent) => {
        if (!down) return
        const d = down; down = null
        cv.classList.remove("g-drag"); d.tile?.classList.remove("g-press")
        if (!dragging) { if (d.tile && e.type === "pointerup") { svBuzz(8); shotModal(list, +d.tile.dataset.i!, d.tile.firstElementChild!.getBoundingClientRect()) } return }
        const now = performance.now(), h = d.hist.filter((q: number[]) => now - q[0] < 90)
        if (h.length > 1 && !still) {
            const dt = Math.max(16, now - h[0][0])
            vx = -h.reduce((a: number, q: number[]) => a + q[1], 0) / dt * 16; vy = -h.reduce((a: number, q: number[]) => a + q[2], 0) / dt * 16
            coast()
        }
    }
    pin.addEventListener("pointerup", up); pin.addEventListener("pointercancel", up)
    cv.addEventListener("keydown", (e) => {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); vx = (e.key === "ArrowLeft" ? -1 : 1) * 18; vy = 0; coast() }
        else if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); vy = (e.key === "ArrowUp" ? -1 : 1) * 18; vx = 0; coast() }
    })
    // 21 Dec (cutoff): the stage's top and bottom break up into the page (pixEdge) instead of stopping on a line; the
    // blur covers only come in once the section pins (top) and leave before its end arrives (bottom), so no flat band
    // ever meets the page. The colour field behind the heading carries the colourway.
    const acc = GPAL[gPalIx()]; sec.style.setProperty("--g-acc", acc.join(", "))
    pixEdge(cv, pin, () => {
        const r = sec.getBoundingClientRect(), pr = pin.getBoundingClientRect(), vh = window.innerHeight
        return { top: r.top - pr.top, bottom: r.bottom - pr.top, pt: clamp01((vh - r.top) / (vh * 0.9)), pb: 1 - clamp01((vh - r.bottom) / (vh * 0.8)) }
    })
    onScrollFrame(() => {
        if (!pin.isConnected) return
        const r = sec.getBoundingClientRect(), vh = window.innerHeight, e = bandDepth(bandCell())
        pin.style.setProperty("--g-ct", String(Math.round(clamp01(1 - r.top / e) * 100) / 100))
        pin.style.setProperty("--g-cb", String(Math.round(clamp01((r.bottom - vh) / e) * 100) / 100))
        if (r.top < vh * 0.9 && r.bottom > 0) {
            if (!started) { started = true; size() }
            if (!ticking && !still) { ticking = true; requestAnimationFrame(tick) }
        }
        // 21 Dec: the top edge breaks into cubes as soon as the section scrolls into view (no straight cut); the bottom
        // edge still waits for the pin. Both fade out as the section scrolls away.
        if (r.top < vh && r.bottom > 0) bt.play(); else if (r.top >= vh) bt.reset()
        if (r.top <= 1 && r.bottom > 0) bb.play(); else if (r.top > 1) bb.reset()
        const fo = String(Math.round(clamp01((r.bottom - vh * 0.4) / (vh * 0.6)) * 100) / 100)
        bt.el.style.opacity = fo; bb.el.style.opacity = fo
        draw()
    })
    new ResizeObserver(() => { size(); draw() }).observe(pin)
    return pin
}
// Batch C: the interlude before the folders ("03 Shelf"). 9 Dec: on the page background, between two cube edges that follow the scroll, and
// a slow gallery of website shots right under the "Shots" heading.
// 21 Dec: each shot card sits on its project's accent colour (the CMS Accent field)
const SHOT_ACC: Record<string, string> = { tranzakt: "111,208,140", dado: "232,114,31", "9mobile": "0,150,98", nsia: "42,148,95", creatorscribe: "240,72,120", contentscribe: "240,72,120" }
const shotAcc = (title: string) => SHOT_ACC[(title.split(":")[0].trim().split(" ")[0] || "").toLowerCase()] || "244,243,238"
const SHOTS = ["9j0snVcJLpNkRWUs5Zdp74oKLU.jpg", "bDOIghUkkn7ENkVLF6Cg3a6SWQk.jpg", "2UcPJ3ZqvvPojvIq44GYcQE20r4.png",
    "Vm4eSdbTNyIA61m4kxujWR3bi6w.jpg", "nLpgI2OzLSfll9jHtESn8oh4GD8.jpg"].map((f) => "https://framerusercontent.com/images/" + f + "?scale-down-to=1024")
const SHOTS_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="4" width="18" height="14"/><path d="M3 8h18"/><rect x="6" y="11" width="5" height="4" fill="currentColor" stroke="none"/></svg>`
// 14 Dec: "All projects" moves from the list header to a button right after the last project
function setupAllCta() {
    const work = Array.from(document.querySelectorAll<HTMLElement>('[data-framer-name="03 Work (index)"]')).find((e) => e.offsetWidth)
    const list = work?.querySelector<HTMLElement>('[data-framer-name="Work list"]')
    if (!work || !list) return
    work.querySelectorAll<HTMLElement>('[data-framer-name="Frame"] a').forEach((a) => { if (/all projects/i.test(a.textContent || "")) a.classList.add("g-top-all") })
    if (list.nextElementSibling?.classList.contains("g-all-cta")) return
    work.querySelectorAll(".g-all-cta").forEach((e) => e.remove())
    const a = document.createElement("a"); a.className = "g-all-cta"; a.href = "/work"
    const home = !!document.querySelector('[data-framer-name="01 Hero"]')
    if (home) a.innerHTML = `<span>View more</span><i aria-hidden="true">→</i>`
    else { a.href = "/work#shots"; a.innerHTML = `<span>View shots</span><i aria-hidden="true">→</i>`; a.addEventListener("click", (e) => { e.preventDefault(); location.hash = "shots"; window.scrollTo({ top: 0, behavior: "smooth" }) }) }
    list.after(a)
}
// 25 Dec: phone Shots for the home page: a heading, then two rails of cards in each shot's own shape.
// Swipe sideways (native scroll with snap), tap to preview. Nothing pins, nothing covers the shots.
function shotRails() {
    const list = SV_LIST, N = list.length
    const sec = document.createElement("section"); sec.className = "g-inter g-sxm"
    sec.innerHTML = `<div class="g-sxm-head"><p class="g-sec-title">Shots</p><p class="g-inter-sub">Screens we’ve designed and shipped, from dashboards to checkouts.</p></div>`
    const rows = [Array.from({ length: Math.ceil(N / 2) }, (_, k) => k * 2), Array.from({ length: Math.floor(N / 2) }, (_, k) => k * 2 + 1)]
    rows.forEach((idx, r) => {
        const rail = document.createElement("div"); rail.className = "g-sxm-rail"; rail.setAttribute("role", "list")
        const H = r ? 150 : 196
        for (const i of idx) {
            const s = list[i], title = String(s.title || ""), b = document.createElement("button")
            b.type = "button"; b.className = "g-sxm-card"; b.setAttribute("role", "listitem"); b.setAttribute("aria-label", "Preview " + title); b.style.setProperty("--acc", shotAcc(title))
            b.style.height = H + "px"; b.style.width = Math.round((H - 12) * svAr(s) + 12) + "px"
            b.innerHTML = `<img alt="" loading="lazy" decoding="async" draggable="false"><span class="g-sxm-cap"><b></b><span></span></span>`
            const im = b.querySelector("img")!; im.onload = () => im.setAttribute("data-ok", ""); im.src = svSrc(s, 512)
            im.style.objectPosition = s.pos || (s.kind === "detail" ? "50% 50%" : "50% 0%")
            b.querySelector("b")!.textContent = title.split(": ")[0]; (b.querySelector(".g-sxm-cap > span") as HTMLElement).textContent = title.split(": ")[1] || ""
            b.addEventListener("click", () => { svBuzz(8); shotModal(list, i, b.getBoundingClientRect()) })
            rail.appendChild(b)
        }
        if (r) rail.scrollLeft = 0
        sec.appendChild(rail)
    })
    const foot = document.createElement("div"); foot.className = "g-sxm-foot"
    foot.innerHTML = `<span aria-hidden="true">Swipe the rows →</span><a class="g-inter-all" href="/work#shots">View all shots →</a>`
    sec.appendChild(foot)
    return sec
}
function setupInterlude() {
    setupAllCta()
    setupWorkShotEdges()
    const shelf = Array.from(document.querySelectorAll<HTMLElement>('[data-framer-name="03 Shelf"]')).find((e) => e.offsetWidth)
    if (!shelf || !shelf.parentElement) return
    let sec = document.querySelector<HTMLElement>(".g-inter")
    // 25 Dec: phones get their own Shots: two swipe rails, the page scrolls as normal
    const phone = window.innerWidth < 810
    if (sec && sec.classList.contains("g-sxm") !== phone) { sec.remove(); sec = null; document.querySelectorAll(".g-inter-intro").forEach((e) => e.remove()) }
    if (phone) { if (!sec || sec.nextElementSibling !== shelf) { sec?.remove(); shelf.before(shotRails()) } return }
    let intro = document.querySelector<HTMLElement>(".g-inter-intro")
    const align = () => { // 10 Dec: the heading starts where "Featured work" starts
        const sw = Array.from(document.querySelectorAll<HTMLElement>('[data-framer-name="Selected work"]')).find((e) => e.offsetWidth)
        const it = document.querySelector<HTMLElement>(".g-inter-intro"), si = document.querySelector<HTMLElement>(".g-inter")
        if (si) { si.style.setProperty("padding-left", "0px", "important"); si.style.setProperty("padding-right", "0px", "important") } // a page-wide rule pads every section
        if (sw && it) { const x = Math.round(sw.getBoundingClientRect().left) + "px"; if (it.style.paddingLeft !== x) { it.style.paddingLeft = x; it.style.paddingRight = x } }
    }
    if (sec && intro && sec.nextElementSibling === shelf && intro.parentElement?.classList.contains("g-sx-pin")) { align(); return }
    if (!intro) { // 6 Dec: a short introduction before the interlude starts
        intro = document.createElement("div"); intro.className = "g-inter-intro"
        intro.innerHTML = `<p class="g-sec-title">Shots</p><p class="g-inter-sub">Screens we’ve designed and shipped, from dashboards to checkouts.</p><a class="g-inter-all" href="/work#shots">View all shots →</a>`
    }
    const cs = getComputedStyle(shelf)
    intro.style.paddingLeft = cs.paddingLeft; intro.style.paddingRight = cs.paddingRight; intro.style.maxWidth = shelf.offsetWidth + "px"
    if (!sec) {
        sec = document.createElement("section")
        sec.className = "g-inter g-sx"
        sec.appendChild(shotStage(sec))
    }
    shelf.before(sec); sec.querySelector(".g-sx-pin")!.appendChild(intro) // 9 Dec: the heading sits right above the rows
    sec.querySelectorAll(":scope > .g-inter-sh, :scope > canvas.g-panel").forEach((e) => e.remove())
    sec.querySelectorAll(":scope > i.g-depth, :scope > canvas.g-iedge").forEach((e) => e.remove()); align()
    // 9 Dec: the start breaks up as it rises through the screen; the end builds up as you reach it
}
// 10 Dec: the contact line is bigger and further from the email; the grid lines fade inside the studio and the interlude.
function setupExtras() {
    const c = Array.from(document.querySelectorAll<HTMLElement>('[data-framer-name="05 Contact"]')).find((e) => e.offsetWidth)
    if (c && !c.querySelector(".g-cl")) {
        const ps = Array.from(c.querySelectorAll<HTMLElement>("p")).filter((e) => /in mind|build it together|big idea|real impact/i.test(e.textContent || ""))
        ps.forEach((e) => e.classList.add("g-cl")); ps.length && ps[ps.length - 1].classList.add("g-cl-last")
    }
    if ((window as any).__gDeep) return
    ;(window as any).__gDeep = true
    onScrollFrame(() => {
        const vh = window.innerHeight, html = document.documentElement
        const inside = (e: Element | null | undefined) => { if (!e) return false; const r = e.getBoundingClientRect(); return r.height > 300 && r.top < vh * 0.35 && r.bottom > vh * 0.65 }
        const about = html.hasAttribute("data-g-about") ? Array.from(document.querySelectorAll('[data-framer-name="04 About"]')).find((e) => (e as HTMLElement).offsetWidth) : null
        html.toggleAttribute("data-g-deep", inside(document.querySelector(".g-inter")) || inside(about))
    })
}
// 14 Dec: the menu lives in a button that takes the place of the status tags once the page scrolls. It shows the
// page you are on (icon + name); hover (mouse) or click opens the list. Keys H W S A C P while it is open.
const MENU: [string, string, string][] = [["Home", "H", "home"], ["Work", "W", "work"], ["Shots", "S", "shots"], ["Studio", "A", "studio"], ["Contact", "C", "contact"], ["Projects", "P", "all"]]
const PIX: Record<string, number[][]> = {
    home: [[5, 1, 2, 2], [3, 3, 6, 2], [1, 5, 10, 2], [2, 7, 3, 4], [7, 7, 3, 4]],
    work: [[1, 1, 4, 4], [7, 1, 4, 4], [1, 7, 4, 4], [7, 7, 4, 4]],
    shots: [[1, 2, 10, 1], [1, 9, 10, 1], [1, 2, 1, 8], [10, 2, 1, 8], [3, 5, 4, 2]],
    studio: [[5, 1, 2, 2], [3, 3, 6, 2], [1, 5, 10, 2], [3, 7, 6, 2], [5, 9, 2, 2]],
    contact: [[1, 2, 10, 1], [1, 9, 10, 1], [1, 2, 1, 8], [10, 2, 1, 8], [3, 4, 2, 1], [5, 5, 2, 1], [7, 4, 2, 1]],
    all: [[1, 2, 2, 2], [4, 2, 7, 2], [1, 5, 2, 2], [4, 5, 7, 2], [1, 8, 2, 2], [4, 8, 7, 2]],
}
const pix = (k: string) => `<svg viewBox="0 0 12 12" aria-hidden="true">${(PIX[k] || []).map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="currentColor"/>`).join("")}</svg>`
function menuGo(k: string) {
    const sel = (s: string) => Array.from(document.querySelectorAll<HTMLElement>(s)).find((e) => e.offsetWidth)
    const home = !!sel('[data-framer-name="01 Hero"]')
    if (k === "home") { if (home) window.scrollTo({ top: 0, behavior: "smooth" }); else location.href = "/" }
    else if (k === "work") { const w = home && sel('[data-framer-name="03 Work (index)"]'); if (w) w.scrollIntoView({ behavior: "smooth" }); else location.href = "/#work" }
    else if (k === "shots") { if (location.pathname.replace(/\/$/, "") === "/work") location.hash = "shots"; else location.href = "/work#shots" }
    else if (k === "studio") {
        if (!home) { location.href = "/#studio"; return }
        if (document.documentElement.hasAttribute("data-g-about")) sel('[data-framer-name="04 About"]')?.scrollIntoView({ behavior: "smooth" })
        else sel('[data-framer-name^="CTA / More about me"], [data-framer-name="More about me"]')?.click()
    }
    else if (k === "contact") { const c = sel('[data-framer-name="05 Contact"]') || sel(".g-contact"); if (c) c.scrollIntoView({ behavior: "smooth" }); else location.href = "/#contact" }
    else if (k === "all") location.href = "/work"
}
function menuActive(): string {
    const path = location.pathname.replace(/\/$/, "") || "/"
    if (path === "/work") return location.hash === "#shots" ? "shots" : "all"
    if (path.startsWith("/work/")) return "work"
    if (path !== "/") return "home"
    const vh = window.innerHeight, on = (e: Element | null | undefined) => { if (!e || !(e as HTMLElement).offsetWidth) return false; const r = e.getBoundingClientRect(); return r.top < vh * 0.5 && r.bottom > vh * 0.5 }
    const q = (s: string) => Array.from(document.querySelectorAll(s)).find((e) => (e as HTMLElement).offsetWidth)
    if (on(q('[data-framer-name="05 Contact"]'))) return "contact"
    if (document.documentElement.hasAttribute("data-g-about") && on(q('[data-framer-name="04 About"]'))) return "studio"
    if (on(q(".g-inter"))) return "shots"
    if (on(q('[data-framer-name="03 Work (index)"]')) || on(q('[data-framer-name="03 Shelf"]'))) return "work"
    return "home"
}
// 18 Dec: phones get pixel icons in the nav and motion that does not need hover.
const PXI: Record<string, number[][]> = {
    sun: [[4, 4, 4, 4], [5, 0, 2, 2], [5, 10, 2, 2], [0, 5, 2, 2], [10, 5, 2, 2], [1, 1, 2, 2], [9, 1, 2, 2], [1, 9, 2, 2], [9, 9, 2, 2]],
    moon: [[3, 1, 2, 1], [2, 2, 2, 1], [1, 3, 3, 1], [1, 4, 3, 1], [1, 5, 4, 1], [1, 6, 4, 1], [1, 7, 6, 1], [10, 7, 1, 1], [1, 8, 10, 1], [2, 9, 8, 1], [3, 10, 6, 1]],
    cal: [[1, 2, 10, 1], [1, 2, 1, 10], [10, 2, 1, 10], [1, 11, 10, 1], [1, 4, 10, 2], [3, 0, 2, 3], [7, 0, 2, 3], [3, 7, 2, 2], [7, 7, 2, 2]],
}
const pxi = (k: string) => `<svg class="g-pxi" viewBox="0 0 12 12" aria-hidden="true">${PXI[k].map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="currentColor"/>`).join("")}</svg>`
function setupPhone() {
    document.querySelectorAll<HTMLElement>('[data-framer-name="Theme toggle"] svg:not(.g-pxi)').forEach((sv) => {
        if (sv.previousElementSibling?.classList.contains("g-pxi")) return
        sv.insertAdjacentHTML("beforebegin", pxi(sv.querySelector("circle") ? "sun" : "moon"))
    })
    document.querySelectorAll<HTMLElement>('[data-framer-name="Call icon"]').forEach((ic) => {
        const host = ic.parentElement
        if (host && !host.querySelector(":scope > .g-pxi")) ic.insertAdjacentHTML("beforebegin", pxi("cal"))
    })
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) return
    const w = window as any
    if (!w.__gTin) w.__gTin = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("g-tin"); w.__gTin.unobserve(e.target) } }), { rootMargin: "0px 0px -10% 0px" })
    document.querySelectorAll<HTMLElement>(".g-fcard:not([data-g-tin])").forEach((c) => { c.setAttribute("data-g-tin", ""); w.__gTin.observe(c) })
    if (!w.__gFocus) w.__gFocus = new IntersectionObserver((es) => {
        es.forEach((e) => e.target.classList.toggle("g-focus", e.isIntersecting))
        document.documentElement.toggleAttribute("data-g-rowfocus", !!document.querySelector('[data-framer-name^="Row / "].g-focus'))
    }, { rootMargin: "-46% 0px -50% 0px" }) // a thin band just above the middle: one row at a time
    document.querySelectorAll<HTMLElement>('[data-framer-name^="Row / "]:not([data-g-focus])').forEach((row) => {
        row.setAttribute("data-g-focus", "")
        const slug = ((row.getAttribute("href") || "").split(/[?#]/)[0].split("/").filter(Boolean).pop() || "").toLowerCase()
        if (ROW_POPS[slug] && !row.querySelector(".g-pm")) row.insertAdjacentHTML("beforeend", `<span class="g-pm" aria-hidden="true">${ROW_POPS[slug].map((f, k) => `<img class="g-pm-${k ? "r" : "l"}" alt="" decoding="async" loading="lazy" src="https://framerusercontent.com/images/${f}?scale-down-to=512">`).join("")}</span>`) // 21 Dec: two shots, one each side
        w.__gFocus.observe(row)
    })
    // 26 Dec: one mockup per row, alternating sides (left, right, left...) down the visible list
    Array.from(document.querySelectorAll<HTMLElement>('[data-framer-name^="Row / "]')).filter((r) => r.offsetWidth).forEach((r, i) => r.classList.toggle("g-pm-alt", i % 2 === 1))
}
function setupMenu() {
    setupPhone()
    if (document.getElementById("g-fab")) return
    if (!document.getElementById("g-fab-blur")) { const bl = document.createElement("i"); bl.id = "g-fab-blur"; bl.setAttribute("aria-hidden", "true"); document.body.appendChild(bl) } // 22 Dec: a soft blur behind the menu button
    const fab = document.createElement("button"); fab.id = "g-fab"; fab.type = "button"
    fab.setAttribute("aria-haspopup", "menu"); fab.setAttribute("aria-expanded", "false"); fab.setAttribute("aria-controls", "g-fmenu")
    fab.innerHTML = `<i class="g-fab-ic"></i><span class="g-fab-l"></span><i class="g-fab-tg" aria-hidden="true"><span>${"<i></i>".repeat(9)}</span></i>`
    const pn = document.createElement("div"); pn.id = "g-fmenu"; pn.setAttribute("role", "menu"); pn.setAttribute("aria-label", "Menu")
    pn.innerHTML = MENU.map(([l, key, k], i) => `<button class="g-fi" role="menuitem" data-go="${k}" style="--i:${i}">${pix(k)}<span>${l}</span><kbd>${key}</kbd></button>`).join("")
    document.body.append(fab, pn)
    let cur = ""
    const dots = Array.from(fab.querySelectorAll<HTMLElement>(".g-fab-tg span i")) // 22 Dec: the grid fills green as you read down the page
    let lit = -1
    const show = () => {
        const max = document.documentElement.scrollHeight - window.innerHeight
        const n = max > 0 ? Math.round((window.scrollY / max) * dots.length) : 0
        if (n !== lit) { lit = n; dots.forEach((d, i) => d.classList.toggle("g-on", i < n)) }
        const k = menuActive()
        if (k === cur) return
        cur = k
        const m = MENU.find((x) => x[2] === k)!
        ;(fab.querySelector(".g-fab-ic") as HTMLElement).innerHTML = pix(k)
        ;(fab.querySelector(".g-fab-l") as HTMLElement).textContent = m[0]
        fab.setAttribute("aria-label", "Menu, now on " + m[0])
        pn.querySelectorAll<HTMLElement>(".g-fi").forEach((b) => b.toggleAttribute("aria-current", b.dataset.go === k))
    }
    const place = () => { // 16 Dec: the panel opens upwards, centred on the button
        const f = fab.getBoundingClientRect(), w = pn.offsetWidth || 350
        pn.style.left = Math.round(Math.max(12, Math.min(window.innerWidth - w - 12, f.left + f.width / 2 - w / 2))) + "px"
        pn.style.top = "auto"; pn.style.bottom = Math.round(window.innerHeight - f.top + 8) + "px"
    }
    const isOn = () => pn.classList.contains("g-on")
    const set = (on: boolean) => { if (on) place(); pn.classList.toggle("g-on", on); fab.setAttribute("aria-expanded", String(on)); document.documentElement.toggleAttribute("data-g-menu", on) }
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches
    let leave: any = 0
    if (fine) {
        const enter = () => { clearTimeout(leave); if (document.documentElement.hasAttribute("data-g-fab")) set(true) }
        const out = () => { clearTimeout(leave); leave = setTimeout(() => set(false), 260) }
        fab.addEventListener("pointerenter", enter); pn.addEventListener("pointerenter", enter)
        fab.addEventListener("pointerleave", out); pn.addEventListener("pointerleave", out)
    }
    fab.addEventListener("click", (e) => { e.preventDefault(); clearTimeout(leave); set(fine ? true : !isOn()) })
    pn.addEventListener("click", (e) => { const b = (e.target as Element).closest<HTMLElement>(".g-fi"); if (!b) return; set(false); menuGo(b.dataset.go || "") })
    document.addEventListener("pointerdown", (e) => { const t = e.target as Element; if (isOn() && !pn.contains(t) && !fab.contains(t)) set(false) })
    document.addEventListener("keydown", (e) => {
        if (!isOn()) return
        if (e.key === "Escape") { set(false); fab.focus(); return }
        const m = MENU.find((x) => x[1].toLowerCase() === e.key.toLowerCase())
        if (m && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); set(false); menuGo(m[2]) }
    })
    let lastY = window.scrollY
    onScrollFrame(() => { // 16 Dec: hidden while you read down, up as soon as you scroll back up, gone at the very top
        const y = window.scrollY, html = document.documentElement
        if (y < 120) html.removeAttribute("data-g-fab")
        else html.setAttribute("data-g-fab", "") // 19 Dec: stays on screen while you scroll, both ways
        if (Math.abs(y - lastY) > 6) lastY = y
        show(); if (isOn() && y < 120) set(false)
    })
    window.addEventListener("resize", place); window.addEventListener("hashchange", () => { cur = ""; show() })
    setInterval(() => { if (location.pathname !== (fab as any).__p) { (fab as any).__p = location.pathname; cur = ""; show(); place() } }, 500)
    place(); show()
    if (location.hash === "#studio" || location.hash === "#work" || location.hash === "#contact") { const k = location.hash.slice(1); setTimeout(() => menuGo(k), 1400) }
}
let gPath = ""
function onRouteChange() {
    if (gPath === location.pathname) return
    const first = !gPath
    gPath = location.pathname
    if (first) return
    const band = document.getElementById("g-band") as any
    band && band.__gReplay && band.__gReplay()
}
function setupPhotoHover() {
    const lede = document.querySelector('[data-framer-name="Lede"]')
    if (!lede) return
    let target: HTMLElement | null = lede.querySelector("[data-g-photo]")
    if (!target) {
        const w = document.createTreeWalker(lede, NodeFilter.SHOW_TEXT); let n: Node | null
        while ((n = w.nextNode())) if ((n.nodeValue || "").trim() === "Gift" && n.parentElement && n.parentElement !== lede) { target = n.parentElement; break }
        if (!target) return
        target.setAttribute("data-g-photo", "")
    }
    if (target.getAttribute("data-g-photo") === "on") return
    target.setAttribute("data-g-photo", "on")
    // "Hover me" tag. It lives in <body>: the text frames clip anything drawn above "Gift". It follows the current "Gift" across page swaps.
    giftTarget = target
    if (!giftTag) {
        const tag = giftTag = document.createElement("span"); tag.className = "g-gift-tag"; tag.setAttribute("aria-hidden", "true")
        tag.textContent = window.matchMedia("(hover: hover) and (pointer: fine)").matches ? "Hover me" : "Tap me"
        document.body.appendChild(tag)
        let q = 0; const later = () => { if (!q) q = requestAnimationFrame(() => { q = 0; placeGiftTag() }) }
        window.addEventListener("scroll", later, { passive: true }); window.addEventListener("resize", later)
    }
    // the tag steps aside while the photo is showing and comes back afterwards
    let back: any = 0
    const away = () => { clearTimeout(back); giftTag?.classList.add("g-seen") }
    const ret = (ms: number) => { clearTimeout(back); back = setTimeout(() => giftTag?.classList.remove("g-seen"), ms) }
    target.addEventListener("pointerenter", away); target.addEventListener("pointerleave", () => ret(1600))
    target.addEventListener("click", (e) => { if ((e as PointerEvent).pointerType !== "mouse") { away(); ret(6000) } })
    placeGiftTag(); setTimeout(placeGiftTag, 800)
    if (!photoCard) {
        photoCard = document.createElement("div"); photoCard.id = "g-photo"; photoCard.setAttribute("aria-hidden", "true")
        const im = document.createElement("img"); im.alt = ""; im.decoding = "async"; photoCard.appendChild(im)
        document.body.appendChild(photoCard)
    }
    const card = photoCard, img = card.querySelector("img") as HTMLImageElement
    const render = () => {
        const url = photoSource()
        if (url && img.getAttribute("src") !== url) img.src = url.includes("framerusercontent.com") ? url.split("?")[0] + "?scale-down-to=1024" : url
        return !!url
    }
    const move = (e: PointerEvent) => { card.style.left = Math.min(e.clientX + 28, window.innerWidth - 230) + "px"; card.style.top = Math.max(12, e.clientY - 276) + "px" }
    const show = (e: PointerEvent) => { if (!render()) return; move(e); card.classList.add("g-on") }
    const hide = () => card.classList.remove("g-on")
    target.addEventListener("pointerenter", (e) => { if ((e as PointerEvent).pointerType === "mouse") show(e as PointerEvent) })
    target.addEventListener("pointermove", (e) => { if ((e as PointerEvent).pointerType === "mouse") move(e as PointerEvent) })
    target.addEventListener("pointerleave", (e) => { if ((e as PointerEvent).pointerType === "mouse") hide() })
    let t: any = null
    target.addEventListener("click", (e) => {
        if ((e as PointerEvent).pointerType === "mouse") return
        const r = target!.getBoundingClientRect()
        if (!render()) return
        card.style.left = Math.min(r.left, window.innerWidth - 220) + "px"; card.style.top = r.top - 270 + "px"
        card.classList.add("g-on"); clearTimeout(t); t = setTimeout(hide, 2600)
    })
    window.addEventListener("scroll", hide, { passive: true })
}

// Contact email: letters sit at low opacity; hovering lights them up one after another (whole address in under 4s);
// leaving turns them back down one after another from the last lit letter. Touch screens: lights up when in view.
function setupEmailFill() {
    if (typeof document === "undefined") return
    // 14 Dec: every visible address (each breakpoint's copy, and the contact block on other pages), not just the first in the DOM
    document.querySelectorAll<HTMLElement>('[data-framer-name^="Email ("], .g-contact-email').forEach((h) => { if (h.offsetWidth && !h.querySelector(".g-ch")) emailFill(h) })
}
function emailFill(host: HTMLElement) {
    // 20 Dec: show hi@ginciDesign.com; the link itself still opens ginciDesign@outlook.com
    const tw = document.createTreeWalker(host, NodeFilter.SHOW_TEXT)
    while (tw.nextNode()) { const t = tw.currentNode as Text; if (t.data.includes("ginciDesign@outlook.com")) t.data = t.data.replace("ginciDesign@outlook.com", "hi@ginciDesign.com") }
    const walker = document.createTreeWalker(host, NodeFilter.SHOW_TEXT)
    const texts: Text[] = []
    while (walker.nextNode()) { const t = walker.currentNode as Text; if (t.data.trim()) texts.push(t) }
    if (!texts.length) return
    const chars: HTMLElement[] = []
    texts.forEach((t) => {
        const frag = document.createDocumentFragment()
        for (const ch of Array.from(t.data)) { const sp = document.createElement("span"); sp.className = "g-ch"; sp.textContent = ch; frag.appendChild(sp); chars.push(sp) }
        t.replaceWith(frag)
    })
    // Brisk pace: the whole address in about 1s. One clock drives both the letters and the underline: the line's
    // edge glides along under the letters as they light up (and back as they dim), so the two always move together.
    const step = Math.min(75, 1050 / chars.length)
    const line = host.classList.contains("g-contact-email") ? null : (host.parentElement?.querySelector<HTMLElement>('[data-framer-name="Email underline"]') || document.querySelector<HTMLElement>('[data-framer-name="Email underline"]'))
    let pos = 0, target = 0, raf = 0, last = 0, lit = 0
    let edges: number[] = [], lineW = 0
    const measure = () => {
        if (!line) return
        const tw = Math.round(host.getBoundingClientRect().width)
        if (tw && Math.abs(line.offsetWidth - tw) > 1) line.style.setProperty("width", tw + "px", "important")
        line.style.setProperty("transition", "none", "important")
        const left = line.getBoundingClientRect().left
        lineW = line.offsetWidth
        edges = chars.map((c) => c.getBoundingClientRect().right - left)
    }
    const paint = () => {
        const n = Math.max(0, Math.min(chars.length, Math.ceil(pos - 0.0001)))
        while (lit < n) chars[lit++].classList.add("g-on")
        while (lit > n) chars[--lit].classList.remove("g-on")
        if (!line || !lineW) return
        const i = Math.floor(pos), f = pos - i
        const a = i <= 0 ? 0 : edges[Math.min(i, edges.length) - 1], z = i >= edges.length ? lineW : edges[i]
        const x = pos >= chars.length ? lineW : a + (z - a) * f
        line.style.setProperty("transform", `scaleX(${Math.max(0, Math.min(1, x / lineW)).toFixed(4)})`, "important")
    }
    const frame = (now: number) => {
        const dt = Math.min(120, now - last); last = now
        const d = dt / step
        pos = target > pos ? Math.min(target, pos + d) : Math.max(target, pos - d)
        paint()
        raf = pos !== target ? requestAnimationFrame(frame) : 0
    }
    const go = (to: number) => {
        target = to
        if (!raf) { if (pos === 0) measure(); last = performance.now(); raf = requestAnimationFrame(frame) }
    }
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches
    if (fine) {
        host.addEventListener("mouseenter", () => go(chars.length))
        host.addEventListener("mouseleave", () => go(0))
        host.addEventListener("focusin", () => go(chars.length))
        host.addEventListener("focusout", () => go(0))
    } else if (typeof IntersectionObserver !== "undefined") {
        new IntersectionObserver((es) => es.forEach((e) => go(e.isIntersecting ? chars.length : 0)), { threshold: 0.6 }).observe(host)
    } else chars.forEach((c) => c.classList.add("g-on"))
}

function setupTOC() {
    const items = Array.from(
        document.querySelectorAll<HTMLElement>('[data-framer-name^="TOC / "]')
    )
    if (!items.length) {
        tocUpdate = null
        return
    }
    const section = (nn: string) =>
        document.querySelector<HTMLElement>(
            `[data-framer-name="Main"] > [data-framer-name="${nn} Section"]`
        )
    items.forEach((it) => {
        if (it.hasAttribute("data-g-toc")) return
        it.setAttribute("data-g-toc", "")
        it.setAttribute("role", "link")
        it.setAttribute("tabindex", "0")
        const nn = (it.getAttribute("data-framer-name") || "").replace("TOC / ", "")
        const go = (e: Event) => {
            if (e instanceof KeyboardEvent && e.key !== "Enter") return
            const s = section(nn)
            if (!s) return
            e.preventDefault()
            const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
            window.scrollTo({
                top: s.getBoundingClientRect().top + window.scrollY - 110,
                behavior: reduce ? "auto" : "smooth",
            })
        }
        it.addEventListener("click", go)
        it.addEventListener("keydown", go)
    })
    tocUpdate = () => {
        const line = window.innerHeight * 0.35
        let current: HTMLElement | null = null
        items.forEach((it) => {
            const nn = (it.getAttribute("data-framer-name") || "").replace("TOC / ", "")
            const s = section(nn)
            if (s && s.getBoundingClientRect().top <= line) current = it
        })
        if (!current) current = items[0]
        items.forEach((it) => it.toggleAttribute("data-g-current", it === current))
    }
    tocUpdate()
}

function setupReveal() {
    return // Disabled: sections show as soon as the page paints (no hidden-until-scrolled content).
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    if (typeof IntersectionObserver === "undefined") return
    if (!revealIO) {
        revealIO = new IntersectionObserver(
            (entries) => {
                entries.forEach((e) => {
                    if (!e.isIntersecting) return
                    ;(e.target as HTMLElement).setAttribute("data-g-in", "")
                    revealIO && revealIO.unobserve(e.target)
                })
            },
            { rootMargin: "0px", threshold: 0.01 }
        )
    }
    if (!(window as any).__gRevealEnd) {
        ;(window as any).__gRevealEnd = true
        const atEnd = () => {
            if (window.innerHeight + window.scrollY < document.documentElement.scrollHeight - 4) return
            document.querySelectorAll("[data-g-rv]:not([data-g-in])").forEach((k) => k.setAttribute("data-g-in", ""))
        }
        window.addEventListener("scroll", atEnd, { passive: true })
        window.addEventListener("resize", atEnd)
    }
    const sections = Array.from(
        document.querySelectorAll<HTMLElement>("[data-framer-name]")
    ).filter((s) => {
        const n = s.getAttribute("data-framer-name") || ""
        return /^\d\d /.test(n) && !n.startsWith("01 Hero")
    })
    sections.forEach((sec, i) => {
        if (sec.hasAttribute("data-g-sec")) return
        sec.setAttribute("data-g-sec", "")
        Array.from(sec.children).forEach((child, j) => {
            const k = child as HTMLElement
            const name = k.getAttribute("data-framer-name") || ""
            if (REVEAL_SKIP.some((s) => name.startsWith(s))) return
            k.setAttribute("data-g-rv", j === 0 ? (i % 2 ? "r" : "l") : "u")
            k.style.setProperty("--g-d", Math.min(j, 6) * 80 + "ms")
            revealIO!.observe(k)
        })
    })
}

function setupFX() {
    if (typeof document === "undefined") return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    // 19 Dec: one of four background colourways, picked on each page load
    if (!document.documentElement.hasAttribute("data-g-pal")) document.documentElement.setAttribute("data-g-pal", String(Math.floor(Math.random() * 4)))

    if (!document.getElementById("g-grain")) {
        const g = document.createElement("div")
        g.id = "g-grain"
        g.setAttribute("aria-hidden", "true")
        document.body.appendChild(g)
    }
    let grid = document.getElementById("g-grid")
    if (!grid) {
        grid = document.createElement("div")
        grid.id = "g-grid"
        grid.setAttribute("aria-hidden", "true")
        document.body.appendChild(grid)
    }
    // Keep the grid in the page frame right after the background shaders: behind the content, above the gradient.
    const placeGrid = () => {
        const sh = document.querySelectorAll('[data-framer-name^="Background shader"]')
        const last = sh[sh.length - 1]
        if (last && last.parentElement && grid!.previousElementSibling !== last) last.after(grid!)
    }
    placeGrid()
    // Rails: four maze routes. Each line walks a grid of cells inside its own fifth of the screen in straight runs
    // with right-angle turns (down, left, right, sometimes back up), like a path through a maze, and never crosses
    // itself. A new route on every visit. Rails 1 and 3 travel from the top down, 2 and 4 from the bottom up;
    // scrolling draws them in, led by a glowing point.
    const NS = "http://www.w3.org/2000/svg"
    if (!grid.querySelector("svg")) {
        grid.innerHTML = ""
        const svg = document.createElementNS(NS, "svg")
        for (let i = 0; i < 4; i++) {
            const base = document.createElementNS(NS, "path"); base.setAttribute("class", "g-base")
            const draw = document.createElementNS(NS, "path"); draw.setAttribute("class", "g-draw")
            svg.appendChild(base); svg.appendChild(draw)
        }
        grid.appendChild(svg)
        for (let i = 0; i < 4; i++) grid.appendChild(document.createElement("s"))
    }
    const svgEl = grid.querySelector("svg") as SVGSVGElement
    const bases = Array.from(grid.querySelectorAll("path.g-base")) as SVGPathElement[]
    const draws = Array.from(grid.querySelectorAll("path.g-draw")) as SVGPathElement[]
    const dots = Array.from(grid.querySelectorAll("s")) as HTMLElement[]
    const seeds: number[] = (grid as any).__gSeeds || ((grid as any).__gSeeds = [0, 1, 2, 3].map(() => (Math.random() * 2 ** 31) | 0))
    const rng = (a: number) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
    const maze = (cols: number, rows: number, startCol: number, rand: () => number) => {
        // Alternates straight runs: a vertical run (mostly down 2–5 cells, now and then back up 1–2), then a sideways
        // run to another column. Every run ends in a right-angle turn and the route never crosses itself.
        const seen = new Uint8Array(cols * rows)
        const free = (c: number, r: number) => c >= 0 && c < cols && r >= 0 && r < rows && !seen[r * cols + c]
        let c = startCol, r = 0
        const pts: number[][] = [[c, r]]
        seen[c] = 1
        const go = (dc: number, dr: number, n: number) => { for (let k = 0; k < n; k++) { c += dc; r += dr; seen[r * cols + c] = 1 } pts.push([c, r]) }
        const runFree = (dc: number, dr: number, n: number) => { for (let k = 1; k <= n; k++) if (!free(c + dc * k, r + dr * k)) return false; return true }
        let guard = rows * 6
        while (r < rows - 1 && guard-- > 0) {
            // vertical run
            const up = r > 2 && rand() < 0.2 ? 1 + Math.floor(rand() * 2) : 0
            if (up && runFree(0, -1, up)) go(0, -1, up)
            else {
                const down = Math.min(rows - 1 - r, 1 + Math.floor(rand() * 3)) // 5 Dec: shorter straight runs, more turns
                let n = down; while (n > 0 && !runFree(0, 1, n)) n--
                if (n > 0) go(0, 1, n)
                else if (free(c, r + 1) || r + 1 <= rows - 1) { c = c; r = r + 1; seen[r * cols + c] = 1; pts.push([c, r]) } // rare: squeeze through
            }
            if (r >= rows - 1) break
            // sideways run to a column whose next step down is open
            const targets = Array.from({ length: cols }, (_, k) => k).filter((k) => k !== c && Math.abs(k - c) <= 2).sort((x, y) => Math.abs(x - c) + rand() * 1.2 - (Math.abs(y - c) + rand() * 1.2)) // 6 Dec: short sideways steps (1-2 cells), so it reads as a maze
            for (const t of targets) {
                const dc = t > c ? 1 : -1, n = Math.abs(t - c)
                if (runFree(dc, 0, n) && free(t, r + 1)) { go(dc, 0, n); break }
            }
        }
        return pts
    }
    // Motion: the lines travel on their own, independent of scrolling (one slow, steady pace, no per-scroll work).
    // Each rail draws its route, rests, fades, then starts a new random route. The leading point rides the path with
    // CSS offset-path, so the browser animates both without any per-frame script.
    const PAUSE = 2600, FADE = 1400
    const routeFor = (i: number, w: number, h: number) => {
        const phone = w < 810
        // Desktop: rails at 20/40/60/80%. Phone: two near the middle, two on the edges (half in, half off screen).
        const centre = phone ? [0, 0.36, 0.64, 1][i] : 0.2 + 0.2 * i
        const band = phone ? w * 0.3 : w * 0.2
        // 4 Dec: every turn sits on the cube grid (multiples of the cube size), so the lines run along cube seams.
        const C = CUBE()
        const cell = 2 * C // two cubes per maze step (48px desktop, 32px phone)
        const cols = Math.max(3, Math.round(band / cell))
        const rows = Math.max(4, Math.ceil(h / cell) + 1)
        const stepY = cell
        const x0 = Math.round((w * centre - ((cols - 1) * cell) / 2) / C) * C + 0.5
        let pts = maze(cols, rows, Math.floor(cols / 2), rng((Math.random() * 2 ** 31) | 0)).map(([c, r]) => [x0 + c * cell, r * stepY + 0.5])
        if (i % 2 === 1) pts = pts.map(([x, y]) => [x, (rows - 1) * stepY + 1 - y]) // rails 2 and 4 travel from the bottom up
        const keep = pts.filter((p, k) => k === 0 || k === pts.length - 1 ||
            !((pts[k - 1][0] === p[0] && p[0] === pts[k + 1][0]) || (pts[k - 1][1] === p[1] && p[1] === pts[k + 1][1])))
        return keep.map((p, k) => `${k ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ")
    }
    const g = grid as any
    if (!g.__gRun) {
        g.__gRun = true
        let size = ""
        const anims: Animation[] = []
        const timers: any[] = []
        const run = (i: number, delay: number) => {
            const w = window.innerWidth, h = Math.max(window.innerHeight, grid!.clientHeight) // 11 Dec: the whole page, so it scrolls with it
            const d = routeFor(i, w, h)
            const base = bases[i], draw = draws[i], dot = dots[i]
            base.setAttribute("d", d); draw.setAttribute("d", d)
            const len = draw.getTotalLength()
            draw.style.strokeDasharray = `${len} ${len}`
            dot.style.setProperty("offset-path", `path("${d}")`)
            base.style.opacity = draw.style.opacity = "1"
            if (reduce) { draw.style.strokeDashoffset = "0"; dot.style.opacity = "0"; return }
            const speed = w < 810 ? 28 : 42 // px per second: slow and calm
            const dur = Math.min(60000, Math.max(16000, (len / speed) * 1000))
            const opts: KeyframeAnimationOptions = { duration: dur, delay, easing: "linear", fill: "both" }
            const a1 = draw.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], opts)
            const a2 = dot.animate([{ offsetDistance: "0%", opacity: 0 }, { offsetDistance: "1%", opacity: 1, offset: 0.01 },
                { offsetDistance: "99%", opacity: 1, offset: 0.99 }, { offsetDistance: "100%", opacity: 0 }], opts)
            anims.push(a1, a2)
            a1.finished.then(() => {
                timers.push(setTimeout(() => {
                    const f1 = base.animate([{ opacity: 1 }, { opacity: 0 }], { duration: FADE, fill: "forwards" })
                    const f2 = draw.animate([{ opacity: 1 }, { opacity: 0 }], { duration: FADE, fill: "forwards" })
                    anims.push(f1, f2)
                    f1.finished.then(() => { if (g.__gSize === size) { a1.cancel(); a2.cancel(); f1.cancel(); f2.cancel(); run(i, 400) } }).catch(() => {})
                }, PAUSE))
            }).catch(() => {})
        }
        const start = () => {
            size = `${window.innerWidth}x${grid!.clientHeight}`
            g.__gSize = size
            anims.splice(0).forEach((a) => a.cancel())
            timers.splice(0).forEach((t) => clearTimeout(t))
            svgEl.setAttribute("viewBox", `0 0 ${window.innerWidth} ${Math.max(window.innerHeight, grid!.clientHeight)}`)
            svgEl.setAttribute("preserveAspectRatio", "none")
            for (let i = 0; i < 4; i++) run(i, 300 + i * 1800)
        }
        start()
        let rt: any = null
        window.addEventListener("resize", () => {
            clearTimeout(rt)
            rt = setTimeout(() => { if (Math.abs(window.innerWidth - parseInt(size)) > 40) start() }, 300)
        })
        let hh = grid!.clientHeight // the page grows when the studio opens: redraw the routes for the new length
        new ResizeObserver(() => { const n = grid!.clientHeight; if (Math.abs(n - hh) > 300) { hh = n; clearTimeout(rt); rt = setTimeout(start, 300) } }).observe(grid!)
    }
    gridUpdate = () => {
        placeGrid()
        const y = window.scrollY
        const top = document.querySelector<HTMLElement>(
            '[data-framer-name="01 Hero"], [data-framer-name="Header"], [data-framer-name="Shelf header"]'
        )
        // Lines begin 16px under the nav and run to the end of the page.
        const navBox = document.querySelector<HTMLElement>('[data-framer-name="Nav (fixed)"]')
        if (top && navBox) {
            const gg = grid as any // 11 Dec: the grid scrolls with the page now, so the gap under the nav is measured once, at the top
            if (y < 30 || !gg.__gClip) gg.__gClip = Math.max(0, navBox.getBoundingClientRect().bottom + y + 16)
            grid!.style.clipPath = `inset(${gg.__gClip.toFixed(0)}px 0 0 0)`
        } else grid!.style.clipPath = ""
        const foot = document.querySelector<HTMLElement>('[data-framer-name="06 Footer"]')
        if (foot) { const cs = getComputedStyle(foot); foot.style.setProperty("--g-fl", cs.paddingLeft); foot.style.setProperty("--g-fr", cs.paddingRight) }
        // Hysteresis: the nav gets shorter when it becomes a pill, which shifts the page a little.
        // Separate on/off points stop that shift from flipping the state back (the "stuck halfway" nav).
        const html = document.documentElement
        const navHost = document.querySelector<HTMLElement>('[data-framer-name="Nav (fixed)"]')?.parentElement
        let tb = document.getElementById("g-topblur")
        if (navHost && (!tb || tb.parentElement !== navHost)) { tb?.remove(); tb = document.createElement("div"); tb.id = "g-topblur"; tb.setAttribute("aria-hidden", "true"); navHost.appendChild(tb) }
        const navOn = html.hasAttribute("data-g-scrolled")
        const navEl = document.querySelector<HTMLElement>('[data-framer-name="Nav (fixed)"]')
        const wn = window as any
        if (navEl && !navOn && Date.now() - (wn.__gNavT || 0) > 900) {
            const cs = getComputedStyle(navEl)
            html.style.setProperty("--g-nav-pad", parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + "px")
            html.style.setProperty("--g-nav-h", navEl.offsetHeight + "px")
            // pill width as a plain px value, so the width animates both ways (a min() formula can't be interpolated)
            const pw = navEl.parentElement ? navEl.parentElement.clientWidth : window.innerWidth
            // 5 Dec: the pills start just inside where the logo and actions already sit, so they only travel ~10px on scroll
            const m = Math.max(6, (parseFloat(cs.paddingLeft) || 0) - 10)
            html.style.setProperty("--g-pill-w", pw - 2 * m + "px")
        }
        // switch back as soon as the visitor is near the top (the page no longer shifts, so little hysteresis is needed)
        const navNext = navOn ? y > 32 : y > 56
        if (navNext !== navOn) { wn.__gNavT = Date.now(); html.toggleAttribute("data-g-scrolled", navNext) }
    }

    const w = window as any
    if (!w.__gFX) {
        w.__gFX = true
        // Every page visit starts at the top: refresh, back/forward, the logo, or returning from another page.
        // Framer restores scroll itself after it loads, so for a moment after each visit we hold the page at the top,
        // unless the visitor starts scrolling. Links to a section (#hash) still land on their section.
        try { history.scrollRestoration = "manual" } catch (e) {}
        let lastPath = location.pathname, userMoved = false
        const moved = () => { userMoved = true }
        for (const ev of ["wheel", "touchstart", "keydown", "mousedown"]) window.addEventListener(ev, moved, { passive: true })
        const settleTop = () => {
            userMoved = false
            const t0 = performance.now()
            const tick = () => {
                if (location.hash || userMoved) return
                if (window.scrollY !== 0) window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior })
                if (performance.now() - t0 < 1200) requestAnimationFrame(tick)
            }
            tick()
        }
        settleTop()
        window.setInterval(() => {
            if (location.pathname === lastPath) return
            lastPath = location.pathname
            settleTop()
        }, 100)
        window.addEventListener("popstate", () => setTimeout(settleTop, 0))
        window.addEventListener("pageshow", () => settleTop())
        // At most one grid/TOC update per frame (scroll fires far more often than the screen repaints).
        let fxRaf = 0
        const onScroll = () => {
            if (fxRaf) return
            fxRaf = requestAnimationFrame(() => {
                fxRaf = 0
                gridUpdate && gridUpdate()
                tocUpdate && tocUpdate()
            })
        }
        window.addEventListener("scroll", onScroll, { passive: true })
        window.addEventListener("resize", onScroll)
        // Back to top (footer): a real button for mouse and keyboard.
        const toTop = (e: Event) => {
            const t = e.target as Element | null
            if (!t || !t.closest || !t.closest('[data-framer-name^="Back to top"]')) return
            if (e instanceof KeyboardEvent && e.key !== "Enter" && e.key !== " ") return
            e.preventDefault()
            window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" })
        }
        document.addEventListener("click", toTop)
        document.addEventListener("keydown", toTop)
        // Folder pages: Escape goes back home.
        document.addEventListener("keydown", (e) => {
            if (e.key !== "Escape" || document.getElementById("g-menu")?.getAttribute("aria-hidden") === "false") return
            if (document.querySelector('[data-framer-name="Shelf page"]')) window.location.href = "/"
        })
    }
    gridUpdate()
    document.querySelectorAll('[data-framer-name^="Back to top"]').forEach((el) => {
        el.setAttribute("role", "button")
        el.setAttribute("tabindex", "0")
    })

    applyAccents()
    setupTOC()
    setupReveal()
    setupPhotoHover()
    setupEmailFill()
    setupRows()
    setupFooterEdge()
    setupContact()
    setupPageHeads()
    setupStickyTag()
    setupHeads()
    setupNextWash()
    setupStatus()
    setupLogoMorph()
    setupBand()
    setupBoot()
    setupFeedOff()
    setupInterlude()
    setupExtras()
    setupMenu()
    onRouteChange()

    // CMS lists and page changes add layers after first paint: re-run (debounced).
    if (!watcher && typeof MutationObserver !== "undefined") {
        let t: any = null
        watcher = new MutationObserver(() => {
            clearTimeout(t)
            t = setTimeout(() => {
                applyAccents()
                setupTOC()
                setupReveal()
                setupPhotoHover()
                setupEmailFill()
                setupRows()
                setupFooterEdge()
                setupStatus()
                setupBand()
                setupFeedOff()
                setupInterlude()
                setupExtras()
                setupMenu()
                onRouteChange()
                gridUpdate && gridUpdate()
            }, 120)
        })
        watcher.observe(document.body, { childList: true, subtree: true })
    }
}

// Apply to the footer's "Now" text layer. Any "--:--" (or a previous time)
// in its text is replaced with the live time in Lagos (WAT, GMT+1). Everything else
// in the line stays editable on the canvas.
export function withNowTime(Component: any): ComponentType {
    return forwardRef((props: any, ref) => {
        const local = useRef<HTMLElement | null>(null)
        useEffect(() => {
            if (typeof window === "undefined") return
            const fmt = new Intl.DateTimeFormat("en-GB", {
                timeZone: "Africa/Lagos",
                hour: "2-digit",
                minute: "2-digit",
                hour12: false,
            })
            const tick = () => {
                const el = local.current
                if (!el) return
                const now = fmt.format(new Date())
                const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
                let n = walker.nextNode()
                while (n) {
                    const v = n.nodeValue || ""
                    if (/--:--|\d{2}:\d{2}/.test(v))
                        n.nodeValue = v.replace(/--:--|\d{2}:\d{2}/, now)
                    n = walker.nextNode()
                }
            }
            tick()
            const id = setInterval(tick, 15000)
            return () => clearInterval(id)
        }, [])
        const setRef = (node: HTMLElement | null) => {
            local.current = node
            if (typeof ref === "function") ref(node)
            else if (ref) (ref as any).current = node
        }
        return <Component {...props} ref={setRef} />
    })
}
