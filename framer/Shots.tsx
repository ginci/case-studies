import { useEffect, useRef, useState, type CSSProperties } from "react"
import { createPortal } from "react-dom"
import { addPropertyControls, ControlType } from "framer"

// Shots: a masonry grid of rounded containers, each holding a phone or browser mockup of a screen.
// Each shot takes a screenshot or a looping video (mp4/webm) and an optional link. Shots without media
// show an animated placeholder screen. Motion: tiles rise in on scroll, devices float gently, placeholders shimmer.
// Respects prefers-reduced-motion.

type Shot = { kind?: "phone" | "browser"; pos?: string; zoom?: number; title?: string; image?: { src: string; alt?: string } | string; video?: string; link?: string }

// 11 Dec: with no shots set, the tab shows the same five shots as the home page's Shots section
const HOME_SHOTS = ["9j0snVcJLpNkRWUs5Zdp74oKLU.jpg", "bDOIghUkkn7ENkVLF6Cg3a6SWQk.jpg", "2UcPJ3ZqvvPojvIq44GYcQE20r4.png", "Vm4eSdbTNyIA61m4kxujWR3bi6w.jpg", "nLpgI2OzLSfll9jHtESn8oh4GD8.jpg"]
    .map((f) => "https://framerusercontent.com/images/" + f + "?scale-down-to=1024")
// 21 Dec: each card sits on its project's accent colour (the CMS Accent field), as on the home page
const SHOT_ACC: Record<string, string> = { tranzakt: "111,208,140", dado: "232,114,31", "9mobile": "0,150,98", nsia: "42,148,95", creatorscribe: "240,72,120", contentscribe: "240,72,120" }
const shotAcc = (title: string) => SHOT_ACC[(title.split(":")[0].trim().split(" ")[0] || "").toLowerCase()] || "244,243,238"
const U = (f: string) => "https://framerusercontent.com/images/" + f + "?scale-down-to=1024"
// 14 Dec: real screens from the case studies, shown whole (no device frame, no cropping), each linking to its study
const REAL: Shot[] = [
    { kind: "full" as any, title: "Tranzakt: Merchant dashboard", image: U("sUb0IXkxt96xuvzMDnzeltlvg.jpg"), link: "/work/tranzakt" },
    { kind: "full" as any, title: "Dado: Customer app", image: U("90RdKRi8w1YxqxkIOyopt2fHVnY.png"), link: "/work/dado" },
    { kind: "full" as any, title: "9mobile: 9tv streaming", image: U("2AW5XUceZ4cW03jczLHSyjz8O8.jpg"), link: "/work/9mobile" },
    { kind: "full" as any, title: "CreatorScribe: Dashboard", image: U("nLpgI2OzLSfll9jHtESn8oh4GD8.jpg"), link: "/work/contentscribe" },
    { kind: "full" as any, title: "Tranzakt: Account setup", image: U("LiTD79BsziN2922axPbvJlrm9hg.png"), link: "/work/tranzakt" },
    { kind: "full" as any, title: "Dado: Rider app", image: U("Jgj6vLsxi3F816ePPrWEi1478.png"), link: "/work/dado" },
    { kind: "detail" as any, title: "9mobile: Product cards detail", image: U("qaqYSA0v6rWrFm3whDM00ETYG60.jpg"), pos: "75% 75%", zoom: 2, link: "/work/9mobile" },
    { kind: "full" as any, title: "NSIA: Agri supply portal", image: U("WmWqEoyaSYOXAFNLYtLRqjSWk.jpg"), link: "/work/nsia" },
    { kind: "full" as any, title: "Dado: Vendor dashboard", image: U("ccuXK5INu4NS2xl7BQrORf37M.jpg"), link: "/work/dado" },
    { kind: "detail" as any, title: "CreatorScribe: Analytics detail", image: U("nLpgI2OzLSfll9jHtESn8oh4GD8.jpg"), pos: "85% 35%", zoom: 2, link: "/work/contentscribe" },
    { kind: "full" as any, title: "9mobile: eShop", image: U("qaqYSA0v6rWrFm3whDM00ETYG60.jpg"), link: "/work/9mobile" },
    { kind: "full" as any, title: "Tranzakt: Payments, web and mobile", image: U("4iNP9xHEGRC4z7H1kygjKd9w4.png"), link: "/work/tranzakt" },
    { kind: "full" as any, title: "Dado: Customer web", image: U("FL8Wf26qKtJTAKVrgmi1K5fjMI.jpg"), link: "/work/dado" },
    { kind: "full" as any, title: "CreatorScribe: Script writer", image: U("KanrAJCZ7ZGu75PZ4QgR1XhUZQ4.jpg"), link: "/work/contentscribe" },
    { kind: "detail" as any, title: "Tranzakt: Mobile payments detail", image: U("4iNP9xHEGRC4z7H1kygjKd9w4.png"), pos: "80% 50%", zoom: 1.8, link: "/work/tranzakt" },
    { kind: "full" as any, title: "NSIA: Production reports", image: U("Sue7CYR1NyII8KwgHFlPdDU2hg.jpg"), link: "/work/nsia" },
    { kind: "full" as any, title: "9mobile: Landing", image: U("8s5XfYmXbdxeOxZSGOfNU3nTcQ.jpg"), link: "/work/9mobile" },
    { kind: "detail" as any, title: "Dado: Orders table detail", image: U("ccuXK5INu4NS2xl7BQrORf37M.jpg"), pos: "80% 70%", zoom: 2.2, link: "/work/dado" },
    { kind: "full" as any, title: "Dado: Courier landing", image: U("1JUBHkRCIiTl1ExMlcCE2tKo.jpg"), link: "/work/dado" },
    { kind: "full" as any, title: "Tranzakt: Onboarding", image: U("5CJ84FaxOwqV29K1y0idR1tYrc.png"), link: "/work/tranzakt" },
    { kind: "detail" as any, title: "Dado: Customer web hero", image: U("FL8Wf26qKtJTAKVrgmi1K5fjMI.jpg"), pos: "35% 40%", zoom: 1.7, link: "/work/dado" },
    { kind: "full" as any, title: "Dado: Vendor landing", image: U("3tEEh8dUGkAAW6llu2F2ljJa4I.jpg"), link: "/work/dado" },
    { kind: "full" as any, title: "CreatorScribe: Script editor", image: U("H989IXkjxr2tnNZ57M39UGBEx4.jpg"), link: "/work/contentscribe" },
    { kind: "detail" as any, title: "Dado: Menu template detail", image: U("JMHkgydHmU8iT23WNjNFNRRTM.jpg"), pos: "30% 45%", zoom: 2, link: "/work/dado" },
    { kind: "full" as any, title: "Dado: App store screens", image: U("7KFhEjG6zs9asL53SlTvhhbPM0s.jpg"), link: "/work/dado" },
    { kind: "full" as any, title: "NSIA: Supply dashboard", image: U("Vm4eSdbTNyIA61m4kxujWR3bi6w.jpg"), link: "/work/nsia" },
    { kind: "full" as any, title: "CreatorScribe: Video uploads", image: U("xCpxKZxRYzRvPRjDhnNaho2vo4g.jpg"), link: "/work/contentscribe" },
    { kind: "full" as any, title: "Dado: Menu templates", image: U("JMHkgydHmU8iT23WNjNFNRRTM.jpg"), link: "/work/dado" },
    { kind: "detail" as any, title: "CreatorScribe: Landing headline", image: U("8GNsSU8ScTv3U0Na4Wbe4QDi1M.jpg"), pos: "50% 30%", zoom: 1.8, link: "/work/contentscribe" },
    { kind: "full" as any, title: "Dado: Order flow", image: U("brGtWJzApZXVCSrwMr65LMHAmE.png"), link: "/work/dado" },
    { kind: "full" as any, title: "CreatorScribe: Landing", image: U("8GNsSU8ScTv3U0Na4Wbe4QDi1M.jpg"), link: "/work/contentscribe" },
    // 19 Dec: more from the case studies
    { kind: "full" as any, title: "Dado: Cart screens", image: U("zKZFmDS584nIXPPRQ7SO3G8EQ9A.jpg"), link: "/work/dado" },
    { kind: "detail" as any, title: "NSIA: Portal detail", image: U("WmWqEoyaSYOXAFNLYtLRqjSWk.jpg"), pos: "30% 40%", zoom: 1.8, link: "/work/nsia" },
    { kind: "full" as any, title: "NSIA: Flows overview", image: U("p6sJng9fO9n6Lc6llZ2jIAy3as.jpg"), link: "/work/nsia" },
    { kind: "detail" as any, title: "9mobile: Landing detail", image: U("8s5XfYmXbdxeOxZSGOfNU3nTcQ.jpg"), pos: "50% 30%", zoom: 1.8, link: "/work/9mobile" },
    { kind: "detail" as any, title: "Dado: Cart detail", image: U("zKZFmDS584nIXPPRQ7SO3G8EQ9A.jpg"), pos: "50% 55%", zoom: 2, link: "/work/dado" },
    { kind: "detail" as any, title: "Tranzakt: Onboarding detail", image: U("5CJ84FaxOwqV29K1y0idR1tYrc.png"), pos: "40% 50%", zoom: 1.8, link: "/work/tranzakt" },
    { kind: "detail" as any, title: "CreatorScribe: Editor detail", image: U("H989IXkjxr2tnNZ57M39UGBEx4.jpg"), pos: "60% 40%", zoom: 2, link: "/work/contentscribe" },
]
const PLACEHOLDERS: Shot[] = [
    { kind: "phone", title: "Shot 01" },
    { kind: "phone", title: "Shot 02" },
    { kind: "browser", title: "Shot 03" },
    { kind: "browser", title: "Shot 04" },
    { kind: "phone", title: "Shot 05" },
    { kind: "browser", title: "Shot 06" },
]

const CSS = `
.g-shots { columns: 3; column-gap: 16px; width: 100%; }
@media (max-width: 1199px) { .g-shots { columns: 2; } }
@media (max-width: 809px) { .g-shots { columns: 1; } }
.g-shot { break-inside: avoid; margin: 0 0 16px; display: block; position: relative; border-radius: 32px; overflow: hidden; text-decoration: none;
  background: rgba(244,243,238,.035); border: 1px solid rgba(244,243,238,.06);
  opacity: 0; transform: translateY(24px); transition: opacity .8s cubic-bezier(.2,.7,.2,1), transform .8s cubic-bezier(.2,.7,.2,1), background-color .3s ease; }
.g-shot.g-in { opacity: 1; transform: none; }
.g-shot:hover { background: rgba(244,243,238,.06); }
.g-shot[data-kind="phone"] { aspect-ratio: 4 / 5; }
.g-shot.g-full { aspect-ratio: auto; border-radius: 0; padding: 12px 12px 0; }
.g-shot.g-full img { display: block; width: 100%; height: auto; }
.g-shot.g-full.g-tall .g-fr, .g-shot.g-detail .g-fr { position: relative; aspect-ratio: 4 / 3; overflow: hidden; background: rgba(244,243,238,.04); }
.g-shot.g-full.g-tall .g-fr img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; padding: 12px; box-sizing: border-box; }
.g-shot.g-detail { padding: 12px 12px 0; border-radius: 0; }
.g-shot.g-detail .g-fr img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; transform: scale(var(--z, 2)); transition: transform 1.2s cubic-bezier(.2,.7,.2,1); }
.g-shot.g-detail:hover .g-fr img { transform: scale(calc(var(--z, 2) * 1.06)); }
html[data-ginci-theme="light"] .g-shot { background: rgba(244,243,238,.1); border-color: rgba(244,243,238,.14); }
html[data-ginci-theme="light"] .g-shot:hover { background: rgba(244,243,238,.14); }
.g-shot { cursor: zoom-in; }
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
.g-mp, .g-mn { top: auto; bottom: 28px; background: rgba(18,18,17,.6); }
.g-mp { left: calc(50% - 52px); } .g-mn { left: calc(50% + 8px); }
/* 19 Dec: phones: every shot shown whole inside its card (the zoomed close-ups are desktop only) */
@media (max-width: 809px) {
  .g-shot.g-detail { display: none; }
  .g-shot.g-full, .g-shot.g-detail { padding: 10px 10px 0; }
  .g-shot .g-fr, .g-shot.g-full img { max-width: 100%; }
  .g-shot.g-full .g-fr { aspect-ratio: 4 / 3; position: relative; overflow: hidden; }
  .g-shot.g-full .g-fr img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; }
  .g-cap { font-size: 10px; padding: 12px 2px; }
}
.g-cap { display: flex; justify-content: space-between; gap: 12px; padding: 14px 2px 14px; font: 400 11px/1.2 "Geist Mono", ui-monospace, monospace; letter-spacing: .04em; text-transform: uppercase; color: #85847E; transition: color .2s ease; }
.g-cap b { font-weight: 400; color: #F4F3EE; }
.g-shot.g-full:hover .g-cap { color: #C9C8C2; }
html[data-ginci-theme="light"] .g-shot.g-full img { filter: invert(1) hue-rotate(180deg); }
.g-shot[data-kind="browser"] { aspect-ratio: 4 / 3; }
.g-shot .g-dev { position: absolute; left: 50%; top: 53%; transform: translate(-50%, -50%); transition: transform .5s cubic-bezier(.2,.7,.2,1); }
.g-shot[data-kind="phone"] .g-dev { width: 38%; }
.g-shot[data-kind="browser"] .g-dev { width: 74%; }
.g-shot:hover .g-dev { transform: translate(-50%, -50%) scale(1.03); }
.g-float { animation: g-float 7s ease-in-out infinite; }
@keyframes g-float { 0%, 100% { translate: 0 0; } 50% { translate: 0 -8px; } }
.g-phone { position: relative; width: 100%; aspect-ratio: 390 / 844; border-radius: 36px; background: #0b0c0c; padding: 7px;
  box-shadow: 0 40px 80px -24px rgba(0,0,0,.6), 0 0 0 1px rgba(255,255,255,.08), inset 0 0 0 1.5px #2b2d2c; }
.g-phone .g-scr { border-radius: 30px; }
.g-phone .g-island { position: absolute; top: 14px; left: 50%; transform: translateX(-50%); width: 30%; height: 18px; border-radius: 12px; background: #0b0c0c; z-index: 2; }
.g-browser { width: 100%; aspect-ratio: 16 / 10.5; border-radius: 12px; background: #F3F4F2; display: flex; flex-direction: column;
  box-shadow: 0 40px 80px -24px rgba(0,0,0,.6), 0 0 0 1px rgba(255,255,255,.08); }
.g-bar { height: 22px; flex: 0 0 22px; display: flex; align-items: center; gap: 5px; padding: 0 10px; border-bottom: 1px solid rgba(17,19,18,.08); }
.g-bar i { width: 7px; height: 7px; border-radius: 50%; background: #D9DBD8; }
.g-bar b { margin: 0 auto; width: 36%; height: 11px; border-radius: 4px; background: #fff; border: 1px solid rgba(17,19,18,.08); }
.g-browser .g-scr { border-radius: 0 0 12px 12px; flex: 1; }
.g-scr { position: relative; overflow: hidden; background: #fff; height: 100%; }
.g-scr img, .g-scr video { display: block; width: 100%; height: 100%; object-fit: cover; object-position: top; }
.g-sk { position: absolute; inset: 0; padding: 14% 9% 0; display: flex; flex-direction: column; gap: 6%; }
.g-browser .g-sk { padding: 7% 8% 0; gap: 8%; }
.g-sk span { display: block; border-radius: 6px; background: linear-gradient(90deg, #ECEDEA 0%, #F6F7F4 40%, #ECEDEA 80%); background-size: 250% 100%; animation: g-shimmer 2.4s ease-in-out infinite; }
@keyframes g-shimmer { from { background-position: 100% 0; } to { background-position: -150% 0; } }
.g-label { position: absolute; left: 18px; top: 16px; font: 400 11px/1 "Geist Mono", ui-monospace, monospace; letter-spacing: .04em; color: #85847E; text-transform: uppercase; }
@media (prefers-reduced-motion: reduce) {
  .g-shot { opacity: 1; transform: none; transition: none; }
  .g-float, .g-sk span { animation: none; }
}
`

const Skeleton = ({ kind }: { kind: "phone" | "browser" }) =>
    kind === "phone" ? (
        <div className="g-sk">
            <span style={{ height: "4%", width: "45%" }} />
            <span style={{ height: "24%" }} />
            <span style={{ height: "4%", width: "70%" }} />
            <span style={{ height: "14%" }} />
            <span style={{ height: "14%" }} />
        </div>
    ) : (
        <div className="g-sk">
            <span style={{ height: "8%", width: "30%" }} />
            <span style={{ height: "14%", width: "62%" }} />
            <span style={{ height: "40%" }} />
        </div>
    )

function Screen({ shot, kind }: { shot: Shot; kind: "phone" | "browser" }) {
    const img = typeof shot.image === "string" ? shot.image : shot.image?.src
    if (shot.video) return <video src={shot.video} autoPlay muted loop playsInline poster={img} />
    if (img) return <img src={img} alt={(typeof shot.image === "object" && shot.image?.alt) || shot.title || ""} loading="lazy" decoding="async" style={shot.pos ? { objectPosition: shot.pos } : undefined} />
    return <Skeleton kind={kind} />
}

// 20 Dec: the Shots tab is a canvas of uniform cards you pan in every direction (drag, wheel or trackpad, arrow keys),
// endless to the sides and downward, with a hard edge at the top under the sticky tabs. A tap opens the shot in a
// preview that grows out of its card, with previous / next (buttons, swipe, arrow keys) and close.
const CV_CSS = `
/* 25 Dec: phone grid */
.g-cv[hidden] { display: none !important; }
.g-sgrid { display: flex; gap: 12px; padding: 8px 0 24px; }
.g-sgrid-col { flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; gap: 12px; }
.g-sgrid-col:nth-child(2) { padding-top: 36px; }
.g-sgrid-card { all: unset; position: relative; display: block; box-sizing: border-box; width: 100%; padding: 5px; border-radius: 12px; overflow: hidden; cursor: pointer;
  background: rgba(244,243,238,.06); border: 1px solid rgba(244,243,238,.1); -webkit-tap-highlight-color: transparent; transition: transform .25s cubic-bezier(.2,.7,.2,1); }
.g-sgrid-card:active { transform: scale(.97); }
.g-sgrid-card:focus-visible { outline: 2px solid #F4F3EE; outline-offset: 2px; }
.g-sgrid-card img { display: block; width: 100%; height: 100%; object-fit: cover; border-radius: 8px; opacity: 0; transition: opacity .4s ease; }
.g-sgrid-card img[data-ok] { opacity: 1; }
.g-sgrid-cap { position: absolute; left: 5px; right: 5px; bottom: 5px; padding: 20px 8px 8px; border-radius: 0 0 8px 8px; background: linear-gradient(rgba(10,10,9,0), rgba(10,10,9,.8));
  font: 400 9px/1.35 "Geist Mono", ui-monospace, monospace; letter-spacing: .06em; text-transform: uppercase; color: #C9C8C2; }
.g-sgrid-cap b { display: block; font-weight: 400; color: #F4F3EE; }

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
`
const buzz = (ms = 8) => { try { (navigator as any).vibrate?.(ms) } catch {} } // haptics where the browser allows it
const srcOf = (s: Shot, px: number) => (typeof s.image === "string" ? s.image : s.image?.src || "").replace("scale-down-to=1024", "scale-down-to=" + px)

// 23 Dec: cards keep each shot's own shape (same sizes as the home Shots section)
const SV_AR: Record<string, number> = {"2AW5XUceZ4cW03jczLHSyjz8O8.jpg": 1.91, "LiTD79BsziN2922axPbvJlrm9hg.png": 1.91, "sUb0IXkxt96xuvzMDnzeltlvg.jpg": 1.33, "nLpgI2OzLSfll9jHtESn8oh4GD8.jpg": 1.48, "Jgj6vLsxi3F816ePPrWEi1478.png": 1.76, "WmWqEoyaSYOXAFNLYtLRqjSWk.jpg": 1.91, "ccuXK5INu4NS2xl7BQrORf37M.jpg": 1.92, "4iNP9xHEGRC4z7H1kygjKd9w4.png": 1.91, "qaqYSA0v6rWrFm3whDM00ETYG60.jpg": 1.91, "FL8Wf26qKtJTAKVrgmi1K5fjMI.jpg": 1.52, "KanrAJCZ7ZGu75PZ4QgR1XhUZQ4.jpg": 1.92, "Sue7CYR1NyII8KwgHFlPdDU2hg.jpg": 1.92, "8s5XfYmXbdxeOxZSGOfNU3nTcQ.jpg": 1.91, "90RdKRi8w1YxqxkIOyopt2fHVnY.png": 0.9, "1JUBHkRCIiTl1ExMlcCE2tKo.jpg": 1.52, "5CJ84FaxOwqV29K1y0idR1tYrc.png": 1.91, "3tEEh8dUGkAAW6llu2F2ljJa4I.jpg": 1.52, "H989IXkjxr2tnNZ57M39UGBEx4.jpg": 1.92, "7KFhEjG6zs9asL53SlTvhhbPM0s.jpg": 1.51, "Vm4eSdbTNyIA61m4kxujWR3bi6w.jpg": 1.48, "xCpxKZxRYzRvPRjDhnNaho2vo4g.jpg": 1.92, "JMHkgydHmU8iT23WNjNFNRRTM.jpg": 1.52, "8GNsSU8ScTv3U0Na4Wbe4QDi1M.jpg": 1.52, "brGtWJzApZXVCSrwMr65LMHAmE.png": 1.33, "zKZFmDS584nIXPPRQ7SO3G8EQ9A.jpg": 1.92, "p6sJng9fO9n6Lc6llZ2jIAy3as.jpg": 1.91}
const arOf = (s: any) => { if (s.kind === "detail") return 0.8; const f = String(typeof s.image === "string" ? s.image : s.image?.src || "").split("/").pop()!.split("?")[0]; const a = SV_AR[f] || 1.6; return a < 1.1 ? 0.8 : Math.min(a, 1.78) }

export default function Shots(props: { shots?: Shot[]; style?: CSSProperties }) {
    const list: Shot[] = props.shots && props.shots.length ? props.shots : REAL
    const host = useRef<HTMLDivElement | null>(null)
    const fig = useRef<HTMLElement | null>(null)
    const from = useRef<DOMRect | null>(null)
    const [open, setOpen] = useState(-1)
    const [dir, setDir] = useState<"" | "l" | "r">("")
    const [out, setOut] = useState(false)
    const openAt = useRef((i: number, r: DOMRect | null) => {})
    openAt.current = (i, r) => { from.current = r; setDir(""); setOut(false); setOpen(i) }
    // 25 Dec: phones get a two-column grid that scrolls with the page (the drag canvas is for desktop)
    const [phone, setPhone] = useState(false)
    useEffect(() => { const m = () => setPhone(window.innerWidth < 810); m(); window.addEventListener("resize", m); return () => window.removeEventListener("resize", m) }, [])

    // the canvas
    useEffect(() => {
        const cv = host.current
        if (!cv) return
        const N = list.length, layer = cv.querySelector<HTMLElement>(".g-cv-in")!
        const tiles = new Map<string, HTMLElement>(), pool: HTMLElement[] = []
        const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        let ox = 0, oy = 0, vx = 0, vy = 0, W = 0, H = 0, TW = 0, TH = 0, G = 0, raf = 0, inert = 0, first = true, alive = true
        const stickTop = () => (window.innerWidth < 810 ? 64 : 72)
        const bar = () => document.querySelector(".g-tabs")?.closest('[data-framer-name="Frame"]') as HTMLElement | null
        // 23 Dec: rows of one height, each card as wide as its shot; rows go on forever in every direction
        let RH = 0, P = 0, pre: number[] = [], wd: number[] = [], drift = 0, hold = 0, dr = 0 // 24 Dec: idle drift, rows slide opposite ways
        const size = () => {
            const phone = window.innerWidth < 810
            RH = phone ? 168 : window.innerWidth < 1200 ? 236 : 288; // 21 Dec: the home Shots' row height
            G = phone ? 20 : 32; TW = Math.round(RH * 1.4); TH = RH
            wd = list.map((x) => Math.round(RH * arOf(x))); pre = [0]
            for (let i = 0; i < 2 * N; i++) pre.push(pre[i] + wd[i % N] + G)
            P = pre[N]
            H = Math.max(380, window.innerHeight - (phone ? 64 : 72) - 70); W = cv.clientWidth
            cv.style.height = H + "px"
            if (first) { ox = -Math.round(W / 2); oy = 0 }
        }
        const make = () => {
            const t = pool.pop()
            if (t) return t
            const d = document.createElement("div"); d.className = "g-ct"
            d.innerHTML = `<div class="g-ct-b"><img alt="" decoding="async" draggable="false"><span class="g-ct-cap"><span><b></b><span></span></span><i class="g-eye" aria-hidden="true"><svg viewBox="0 0 24 24"><path class="g-eye-l" d="M2 12 7 7h10l5 5-5 5H7z" fill="none" stroke="currentColor" stroke-width="1.8"/><rect class="g-eye-p" x="9.5" y="9.5" width="5" height="5" fill="currentColor"/></svg></i></span></div>`
            const im = d.querySelector("img")!; im.onload = () => im.setAttribute("data-ok", "")
            return d
        }
        const fill = (t: HTMLElement, i: number) => {
            if (t.dataset.i === String(i)) return
            t.dataset.i = String(i)
            const s = list[i], im = t.querySelector("img")!, title = s.title || ""
            im.removeAttribute("data-ok"); im.src = srcOf(s, 512)
            im.style.setProperty("--p", s.pos || ((s.kind as any) === "detail" ? "50% 50%" : "50% 18%"))
            im.style.setProperty("--z", String((s.kind as any) === "detail" ? Math.max(1.2, (s.zoom || 2) * 0.75) : 1))
            t.querySelector("b")!.textContent = title.split(": ")[0]; (t.querySelector(".g-ct-cap > span > span") as HTMLElement).textContent = title.split(": ")[1] || ""
            t.style.setProperty("--acc", shotAcc(String(title)))
        }
        const render = () => {
            raf = 0
            if (!alive) return
            const PY = RH + G, seen = new Set<string>()
            const r0 = Math.floor((oy - G) / PY) - 1, r1 = Math.ceil((oy + H) / PY) + 1
            for (let r = r0; r <= r1; r++) {
                const st = (((r * 11) % N) + N) % N, sh = (((r * 173) % P) + P) % P + (r & 1 ? Math.round(TW / 2) : 0)
                const rx = ox + (r & 1 ? -drift : drift)
                let k = Math.floor((rx + sh) / P) * N - 1
                for (;;) {
                    const kk = ((k % N) + N) % N, x = Math.floor(k / N) * P + pre[st + kk] - pre[st] - sh, w = wd[(st + kk) % N]
                    if (x > rx + W) break
                    k++
                    if (x + w < rx) continue
                    const key = r + "," + (k - 1)
                    seen.add(key)
                    let t = tiles.get(key)
                    if (!t) {
                        t = make(); tiles.set(key, t)
                        if (!still) { t.classList.add("g-new"); const d = first ? Math.min(700, Math.hypot(x - rx + w / 2 - W / 2, r * PY - oy) * 0.9) : 0; (t.firstElementChild as HTMLElement).style.transitionDelay = d + "ms" }
                        layer.appendChild(t)
                        const tt = t; requestAnimationFrame(() => requestAnimationFrame(() => { tt.classList.remove("g-new"); setTimeout(() => ((tt.firstElementChild as HTMLElement).style.transitionDelay = ""), 900) }))
                    }
                    fill(t, (st + kk) % N)
                    t.style.width = w + "px"; t.style.height = RH + "px"
                    t.style.transform = `translate3d(${Math.round(x - rx)}px, ${Math.round(G + r * PY - oy)}px, 0)`
                }
            }
            tiles.forEach((t, k) => { if (!seen.has(k)) { tiles.delete(k); t.remove(); t.classList.remove("g-press"); pool.push(t) } })
            first = false
        }
        const draw = () => { if (!raf) raf = requestAnimationFrame(render) }
        // moving the view: down past the page first until the canvas sits under the tabs, back up to the page at the top edge
        const pan = (dx: number, dy: number) => {
            ox += dx; hold = performance.now()
            // 23 Dec: until the canvas sits under the tabs, up and down move the page; once docked, every direction moves the shots (forever)
            const b = bar(), gap = Math.max(0, b ? b.getBoundingClientRect().top - stickTop() : cv.getBoundingClientRect().top)
            if (dy > 0 && gap > 0.5) { const s = Math.min(gap, dy); window.scrollBy(0, s); dy -= s }
            else if (dy < 0 && gap > 0.5) { window.scrollBy(0, dy); dy = 0 }
            oy += dy
            if (!cv.classList.contains("g-moved") && Math.abs(ox + Math.round(W / 2)) + Math.abs(oy) > 40) cv.classList.add("g-moved")
            draw()
        }
        const coast = () => {
            cancelAnimationFrame(inert)
            const step = () => {
                vx *= 0.94; vy *= 0.94
                if (Math.abs(vx) < 0.15 && Math.abs(vy) < 0.15) return
                pan(vx, vy); inert = requestAnimationFrame(step)
            }
            inert = requestAnimationFrame(step)
        }
        const onWheel = (e: WheelEvent) => {
            if (e.ctrlKey) return // pinch zoom stays the browser's
            e.preventDefault(); cancelAnimationFrame(inert)
            let dx = e.deltaX, dy = e.deltaY
            if (e.deltaMode === 1) { dx *= 16; dy *= 16 }
            if (e.shiftKey && !dx) { dx = dy; dy = 0 }
            pan(dx, dy)
        }
        let down: { x: number; y: number; lx: number; ly: number; tile: HTMLElement | null; hist: [number, number, number][] } | null = null, moved = false
        const onDown = (e: PointerEvent) => {
            if (e.button !== 0) return
            cancelAnimationFrame(inert); vx = vy = 0; moved = false
            const tile = (e.target as Element).closest<HTMLElement>(".g-ct")
            down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, tile, hist: [] }
            tile?.classList.add("g-press")
            try { cv.setPointerCapture(e.pointerId) } catch {}
        }
        const onMove = (e: PointerEvent) => {
            if (!down) return
            const dx = e.clientX - down.lx, dy = e.clientY - down.ly
            down.lx = e.clientX; down.ly = e.clientY
            if (!moved && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) { moved = true; cv.classList.add("g-drag"); down.tile?.classList.remove("g-press") }
            if (!moved) return
            pan(-dx, -dy); down.hist.push([performance.now(), dx, dy]); if (down.hist.length > 8) down.hist.shift()
        }
        const onUp = (e: PointerEvent) => {
            if (!down) return
            const d = down; down = null
            cv.classList.remove("g-drag"); d.tile?.classList.remove("g-press")
            if (!moved) {
                if (d.tile && e.type === "pointerup") { buzz(8); openAt.current(+d.tile.dataset.i!, d.tile.firstElementChild!.getBoundingClientRect()) }
                return
            }
            const now = performance.now(), h = d.hist.filter((q) => now - q[0] < 90)
            if (h.length > 1 && !still) {
                const dt = Math.max(16, now - h[0][0])
                vx = -h.reduce((a, q) => a + q[1], 0) / dt * 16; vy = -h.reduce((a, q) => a + q[2], 0) / dt * 16
                coast()
            }
        }
        const onKey = (e: KeyboardEvent) => {
            const m: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }
            const k = m[e.key]
            if (!k) return
            e.preventDefault(); vx = k[0] * 18; vy = k[1] * 18; coast()
        }
        const onScroll = () => { const b = bar(); document.documentElement.toggleAttribute("data-g-barstuck", !!b && b.getBoundingClientRect().top <= stickTop() + 0.5) }
        size(); render(); onScroll()
        // 21 Dec: the same drift as the home Shots: time-based, and it eases to a stop over a hovered shot and back
        let dl = 0, spd = 1, hov = false
        const onOver = (e: PointerEvent) => { if (e.pointerType === "mouse") hov = !!(e.target as Element).closest(".g-ct") }
        const onLeave = () => { hov = false }
        cv.addEventListener("pointerover", onOver); cv.addEventListener("pointerleave", onLeave)
        const tick = (now: number) => {
            if (!alive) return
            dr = requestAnimationFrame(tick)
            const dt = dl ? Math.min(64, now - dl) : 16; dl = now
            const r = cv.getBoundingClientRect()
            if (still || r.bottom < 0 || r.top > window.innerHeight) return
            spd += ((cv.classList.contains("g-drag") || now - hold < 1500 || hov ? 0 : 1) - spd) * Math.min(1, dt / 240)
            if (spd > 0.003) { drift += dt * 0.018 * spd; render() }
        }
        dr = requestAnimationFrame(tick)
        cv.addEventListener("wheel", onWheel, { passive: false })
        cv.addEventListener("pointerdown", onDown); cv.addEventListener("pointermove", onMove)
        cv.addEventListener("pointerup", onUp); cv.addEventListener("pointercancel", onUp); cv.addEventListener("keydown", onKey)
        window.addEventListener("scroll", onScroll, { passive: true })
        const ro = new ResizeObserver(() => { size(); draw() }); ro.observe(cv)
        return () => {
            alive = false; ro.disconnect(); cancelAnimationFrame(dr); cancelAnimationFrame(inert); cancelAnimationFrame(raf)
            cv.removeEventListener("wheel", onWheel); window.removeEventListener("scroll", onScroll); cv.removeEventListener("pointerover", onOver); cv.removeEventListener("pointerleave", onLeave)
            document.documentElement.removeAttribute("data-g-barstuck")
        }
    }, [list.length, phone])

    // the preview: keys, scroll lock, and growing out of the card it was opened from
    const go = (d: 1 | -1) => { buzz(6); setDir(d > 0 ? "r" : "l"); setOpen((i) => (i + d + list.length) % list.length) }
    const close = () => { buzz(6); setOut(true); setTimeout(() => { setOut(false); setOpen(-1) }, 220) }
    useEffect(() => {
        if (open < 0) return
        const html = document.documentElement, prev = html.style.overflow
        html.style.overflow = "hidden"
        const key = (e: KeyboardEvent) => { if (e.key === "Escape") close(); else if (e.key === "ArrowRight") go(1); else if (e.key === "ArrowLeft") go(-1) }
        window.addEventListener("keydown", key)
        return () => { html.style.overflow = prev; window.removeEventListener("keydown", key) }
    }, [open >= 0, list.length])
    useEffect(() => {
        const r = from.current, f = fig.current
        if (open < 0 || !r || !f || !f.animate) return
        from.current = null
        const box = f.querySelector(".g-mimg")!.getBoundingClientRect()
        const s = Math.min(r.width / box.width, r.height / box.height)
        f.animate([{ transform: `translate(${r.left + r.width / 2 - (box.left + box.width / 2)}px, ${r.top + r.height / 2 - (box.top + box.height / 2)}px) scale(${s})`, opacity: 0.4 }, { transform: "none", opacity: 1 }],
            { duration: 460, easing: "cubic-bezier(.2,.7,.2,1)" })
    }, [open])
    const swipe = useRef<number | null>(null)
    const cur = open >= 0 ? list[open] : null
    return (
        <div className="g-shots-cv" style={{ ...props.style, height: "auto", width: "100%" }}>
            <style>{CSS + CV_CSS}</style>
            {phone ? (
                <div className="g-sgrid">
                    {[0, 1].map((col) => (
                        <div key={col} className="g-sgrid-col">
                            {list.map((x, i) => (i % 2 !== col ? null : (
                                <button key={i} type="button" className="g-sgrid-card" aria-label={"Preview " + (x.title || "shot")} style={{ aspectRatio: String(Math.min(arOf(x), 1.3)), ["--acc" as any]: shotAcc(String(x.title || "")) }}
                                    onClick={(e) => { buzz(8); openAt.current(i, e.currentTarget.getBoundingClientRect()) }}>
                                    <img src={srcOf(x, 512)} alt="" loading="lazy" decoding="async" draggable={false} style={{ objectPosition: x.pos || "50% 0%" }} onLoad={(e) => e.currentTarget.setAttribute("data-ok", "")} />
                                    <span className="g-sgrid-cap"><b>{(x.title || "").split(": ")[0]}</b><span>{(x.title || "").split(": ")[1] || ""}</span></span>
                                </button>
                            )))}
                        </div>
                    ))}
                </div>
            ) : null}
            <div ref={host} className="g-cv" hidden={phone} tabIndex={0} role="region" aria-label="Shots. Drag, scroll or use the arrow keys to explore; select a shot to preview it.">
                <div className="g-cv-in" />
                <span className="g-cv-hint" aria-hidden="true">
                    <svg viewBox="0 0 12 12"><rect x="0" y="5" width="12" height="2" fill="currentColor" /><rect x="5" y="0" width="2" height="12" fill="currentColor" /></svg>
                    Drag to explore
                </span>
            </div>
            {cur && typeof document !== "undefined" && createPortal(
                <div className={"g-modal" + (out ? " g-out" : "")} role="dialog" aria-modal="true" aria-label={cur.title || "Shot"} onClick={(e) => { if (e.target === e.currentTarget) close() }}>
                    <button className="g-mbtn g-mx" aria-label="Close" autoFocus onClick={close}>×</button>
                    <figure ref={fig as any}
                        onPointerDown={(e) => { swipe.current = e.clientX }}
                        onPointerUp={(e) => { const x = swipe.current; swipe.current = null; if (x !== null && Math.abs(e.clientX - x) > 50) go(e.clientX < x ? 1 : -1) }}>
                        <div key={open} className={"g-mimg" + (dir ? " g-" + dir : "")}>
                            <img src={srcOf(cur, 512)} alt="" draggable={false} />
                            <img className="g-hi" src={srcOf(cur, 2048)} alt={cur.title || ""} draggable={false} onLoad={(e) => e.currentTarget.setAttribute("data-ok", "")} />
                        </div>
                        <figcaption><span><b>{(cur.title || "").split(": ")[0]}</b>{(cur.title || "").split(": ")[1] || ""}</span>{cur.link && <a href={cur.link}>View case study →</a>}</figcaption>
                    </figure>
                    <div className="g-mbar">
                        <button className="g-mbtn" aria-label="Previous shot" onClick={() => go(-1)}>←</button>
                        <span className="g-mcount" aria-live="polite">{String(open + 1).padStart(2, "0")} / {String(list.length).padStart(2, "0")}</span>
                        <button className="g-mbtn" aria-label="Next shot" onClick={() => go(1)}>→</button>
                    </div>
                </div>, document.body
            )}
        </div>
    )
}

Shots.defaultProps = { shots: [] }
addPropertyControls(Shots, {
    shots: {
        type: ControlType.Array,
        title: "Shots",
        control: {
            type: ControlType.Object,
            controls: {
                title: { type: ControlType.String, title: "Title" },
                kind: { type: ControlType.Enum, title: "Device", options: ["phone", "browser"], optionTitles: ["Phone", "Browser"], defaultValue: "phone" },
                image: { type: ControlType.ResponsiveImage, title: "Screenshot" },
                video: { type: ControlType.File, title: "Video", allowedFileTypes: ["mp4", "webm"] },
                link: { type: ControlType.Link, title: "Link" },
            },
        },
    },
})
