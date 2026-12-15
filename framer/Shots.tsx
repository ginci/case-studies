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

export default function Shots(props: { shots?: Shot[]; style?: CSSProperties }) {
    const list: Shot[] = props.shots && props.shots.length ? props.shots : REAL // 13 Dec: the device listing, with real screens
    const root = useRef<HTMLDivElement | null>(null)
    useEffect(() => {
        const el = root.current
        if (!el) return
        const tiles = Array.from(el.querySelectorAll<HTMLElement>(".g-shot"))
        if (!("IntersectionObserver" in window)) { tiles.forEach((t) => t.classList.add("g-in")); return }
        const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("g-in"); io.unobserve(e.target) } }), { rootMargin: "0px 0px -8% 0px" })
        tiles.forEach((t, i) => { t.style.transitionDelay = `${(i % 3) * 90}ms`; io.observe(t) })
        return () => io.disconnect()
    }, [list.length])
    const [open, setOpen] = useState(-1)
    useEffect(() => {
        if (open < 0) return
        const html = document.documentElement, prev = html.style.overflow
        html.style.overflow = "hidden"
        const key = (e: KeyboardEvent) => {
            if (e.key === "Escape") setOpen(-1)
            else if (e.key === "ArrowRight") setOpen((i) => (i + 1) % list.length)
            else if (e.key === "ArrowLeft") setOpen((i) => (i - 1 + list.length) % list.length)
        }
        window.addEventListener("keydown", key)
        return () => { html.style.overflow = prev; window.removeEventListener("keydown", key) }
    }, [open, list.length])
    const pick = (i: number) => (e: any) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); setOpen(i) }
    const cur = open >= 0 ? list[open] : null
    const curImg = cur ? (typeof cur.image === "string" ? cur.image : cur.image?.src || "").replace("scale-down-to=1024", "scale-down-to=2048") : ""
    return (
        <div ref={root} className="g-shots" style={{ ...props.style, height: "auto" }}>
            {cur && typeof document !== "undefined" && createPortal( // 19 Dec: on the body, so no transformed parent traps it
                <div className="g-modal" role="dialog" aria-modal="true" aria-label={cur.title || "Shot"} onClick={(e) => { if (e.target === e.currentTarget) setOpen(-1) }}>
                    <button className="g-mbtn g-mp" aria-label="Previous shot" onClick={() => setOpen((open - 1 + list.length) % list.length)}>←</button>
                    <button className="g-mbtn g-mn" aria-label="Next shot" onClick={() => setOpen((open + 1) % list.length)}>→</button>
                    <button className="g-mbtn g-mx" aria-label="Close" autoFocus onClick={() => setOpen(-1)}>×</button>
                    <figure>
                        {curImg && <img src={curImg} alt={cur.title || ""} />}
                        <figcaption><span><b>{(cur.title || "").split(": ")[0]}</b>{(cur.title || "").split(": ")[1] || ""}</span>{cur.link && <a href={cur.link}>View case study →</a>}</figcaption>
                    </figure>
                </div>, document.body
            )}
            <style>{CSS}</style>
            {list.map((s, i) => {
                const full = (s.kind as any) === "full" // already a finished mockup: shown as it is, no device frame
                const detail = (s.kind as any) === "detail" // a close-up of part of a screen
                const cap = s.title && <span className="g-cap"><b>{s.title.split(": ")[0]}</b><span>{s.title.split(": ")[1] || ""}</span></span>
                const src = typeof s.image === "string" ? s.image : s.image?.src
                if (detail) return <a key={i} className="g-shot g-detail" href={s.link || "#"} onClick={pick(i)} aria-label={"Preview " + (s.title || "shot")}><div className="g-fr"><img src={src} alt="" loading="lazy" decoding="async" style={{ objectPosition: s.pos, transformOrigin: s.pos, ["--z" as any]: s.zoom || 2 }} /></div>{cap}</a>
                if (full) return <a key={i} className="g-shot g-full" href={s.link || "#"} onClick={pick(i)} aria-label={"Preview " + (s.title || "shot")}><div className="g-fr"><img src={src} alt="" loading="lazy" decoding="async" onLoad={(e) => { const im = e.currentTarget; if (im.naturalHeight / im.naturalWidth > 0.85) im.closest(".g-shot")?.classList.add("g-tall") }} /></div>{cap}</a>
                const kind = s.kind === "browser" ? "browser" : "phone"
                const placeholder = !s.video && !s.image
                const Tag: any = s.link ? "a" : "div"
                return (
                    full ? <Tag key={i} className="g-shot g-full" href={s.link || undefined} aria-label={s.title || undefined}><Screen shot={s} kind="browser" />{s.title && <span className="g-cap"><b>{s.title.split(": ")[0]}</b><span>{s.title.split(": ")[1] || ""}</span></span>}</Tag> :
                    <Tag key={i} className="g-shot" data-kind={kind} href={s.link || undefined} aria-label={s.title || undefined}>
                        {placeholder && <span className="g-label">{s.title || `Shot ${String(i + 1).padStart(2, "0")}`} · placeholder</span>}
                        <div className="g-dev"><div className="g-float" style={{ animationDelay: `${-i * 1.3}s` }}>
                            {kind === "phone" ? (
                                <div className="g-phone"><span className="g-island" /><div className="g-scr"><Screen shot={s} kind="phone" /></div></div>
                            ) : (
                                <div className="g-browser"><div className="g-bar"><i /><i /><i /><b /></div><div className="g-scr"><Screen shot={s} kind="browser" /></div></div>
                            )}
                        </div></div>
                    </Tag>
                )
            })}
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
