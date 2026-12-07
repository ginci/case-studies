import { useEffect, useRef, useState, type CSSProperties } from "react"
import { addPropertyControls, ControlType } from "framer"

// Folders: a row of sharp folder containers (4 in a row on desktop). Title and a plain-words line sit at the top, level
// with the arrow that opens the folder; the folder sits at the bottom. On hover the folder lifts, three cards fan out of its pocket, cubes wash in from the edges
// (square cells, an even ring around the text and the folder), and the cursor becomes a chip.
// Click, tap or the shortcut key opens the folder's page. Hover motion only on mouse devices.

type Folder = {
    title: string
    meta: string
    shortcut: string
    link: string
    kind: "cards" | "photos"
    cards: string[]
    photos: { src?: string; alt?: string }[]
    captions: string[]
    description?: string
}

// A plain-words line under each title (used when the folder has no "About" text of its own).
const DESC: Record<string, string> = {
    resources: "Kits, templates and freebies to help you design faster.",
    writing: "Notes on design, product and the way we work.",
    photography: "Moments caught behind the lens.",
    "other outlets": "Fashion, modelling and the studio.",
    outlets: "Fashion, modelling and the studio.",
}
const hash = (x: number, y: number, k: number) => {
    let h = (x * 374761393 + y * 668265263 + k * 2147483647) | 0
    h = Math.imul(h ^ (h >>> 13), 1274126177)
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}
// Cubes coming in from all four edges on hover. Square cells, the same size on every side; the given areas stay clear.
function useWash(host: HTMLElement | null, on: boolean, clear: () => (DOMRect | null | undefined)[]) {
    const st = useRef({ P: 0, raf: 0, cv: null as HTMLCanvasElement | null })
    useEffect(() => {
        if (!host || typeof window === "undefined") return
        const s = st.current
        if (!s.cv) {
            const cv = document.createElement("canvas")
            cv.setAttribute("aria-hidden", "true")
            Object.assign(cv.style, { position: "absolute", inset: "0", width: "100%", height: "100%", pointerEvents: "none", mixBlendMode: "screen", zIndex: "0" })
            host.prepend(cv); s.cv = cv
        }
        const cv = s.cv, ctx = cv.getContext("2d")!, T = on ? 1 : 0, CELL = 12
        const draw = () => {
            const w = host.clientWidth, h = host.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1)
            if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr) }
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h)
            if (s.P < 0.002) return
            const hr = host.getBoundingClientRect()
            const zones = clear().filter(Boolean).map((r) => [r!.left - hr.left, r!.top - hr.top, r!.right - hr.left, r!.bottom - hr.top])
            const cols = Math.floor(w / CELL), rows = Math.floor(h / CELL)
            const ox = (w - cols * CELL) / 2, oy = (h - rows * CELL) / 2, half = Math.min(w, h) / 2
            for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
                const cx = ox + x * CELL + CELL / 2, cy = oy + y * CELL + CELL / 2
                const d = Math.min(cx, w - cx, cy, h - cy) / half
                let keep = Math.pow(Math.max(0, 1 - d * 1.5), 1.6) * 1.3 - hash(x, y, 3) * 0.55
                for (const z of zones) if (cx > z[0] && cx < z[2] && cy > z[1] && cy < z[3]) keep = -1
                if (keep <= 0) continue
                const local = Math.min(1, Math.max(0, (s.P * 1.35 - d * 1.1 - hash(x, y, 5) * 0.15) / 0.3))
                if (local <= 0) continue
                ctx.fillStyle = hash(x, y, 7) < 0.07 ? `rgba(168, 230, 217, ${(0.1 * local).toFixed(3)})` : `rgba(244, 243, 238, ${((0.02 + keep * 0.05) * local).toFixed(3)})`
                ctx.fillRect(ox + x * CELL, oy + y * CELL, CELL - 1, CELL - 1)
            }
        }
        const tick = () => {
            s.P += (T - s.P) * 0.11
            if (Math.abs(T - s.P) < 0.004) s.P = T
            draw()
            s.raf = s.P === T ? 0 : requestAnimationFrame(tick)
        }
        cancelAnimationFrame(s.raf); s.raf = requestAnimationFrame(tick)
        return () => cancelAnimationFrame(s.raf)
    }, [host, on])
}
const FOLDER_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 5h7l2 2.5h9V19H3z"/><path d="M3 10h18"/></svg>`
// The cursor chip: a folder icon plus "Open <folder>", following the mouse (same look as the project chip).
function chipMove(on: boolean, x: number, y: number, title: string, soon?: boolean) {
    let el = document.getElementById("g-fchip")
    if (!el) {
        el = document.createElement("div"); el.id = "g-fchip"; el.className = "g-chip"; el.setAttribute("aria-hidden", "true")
        document.body.appendChild(el)
    }
    const html = soon ? `${FOLDER_ICON}${title.replace(/[<&]/g, "")}: coming soon` : `${FOLDER_ICON}Open ${title.replace(/[<&]/g, "")}<b>↗</b>`
    if (on && el.innerHTML !== html) el.innerHTML = html
    el.classList.toggle("g-on", on)
    el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${on ? 1 : 0.6})`
}

function Card(props: { f: Folder; i: number; fine: boolean; reduce: boolean; compact: boolean; s: number; accent: string; comingSoon?: boolean; hover: boolean; peek?: boolean; row?: boolean; setHover: (i: number) => void }) {
    const { f, i, fine, reduce, compact, s, accent, comingSoon, hover, peek, row } = props
    const [el, setEl] = useState<HTMLAnchorElement | null>(null)
    const icon = useRef<HTMLDivElement | null>(null), text = useRef<HTMLDivElement | null>(null)
    const open = fine && hover
    const P = compact ? 14 : 22, E = compact ? 6 : 10 // card padding; the cubes keep to an even ring of E px around the content
    useWash(fine && !reduce ? el : null, open, () => {
        if (!el) return []
        const c = el.getBoundingClientRect(), t = text.current?.getBoundingClientRect(), ic = icon.current?.getBoundingClientRect()
        return [t && new DOMRect(c.left + E, c.top + E, c.width - 2 * E, t.bottom + (P - E) - (c.top + E)),
            ic && new DOMRect(ic.left - (P - E), ic.top - (P - E), ic.width + 2 * (P - E), ic.height + 2 * (P - E))]
    })
    const desc = f.description || DESC[(f.title || "").trim().toLowerCase()] || (f.meta && !/\[/.test(f.meta) ? f.meta : "")
    // 5 Dec layout: title and plain-words line at the top, level with the arrow; the folder sits large in the middle;
    // the folder sits at the bottom.
    return (
        <a ref={setEl} href={comingSoon ? undefined : f.link} aria-label={comingSoon ? `${f.title}, coming soon` : `${f.title}. ${desc}`}
            aria-disabled={comingSoon || undefined} tabIndex={comingSoon ? -1 : undefined}
            onMouseEnter={(e) => { props.setHover(i); chipMove(true, e.clientX, e.clientY, f.title, comingSoon) }}
            onMouseMove={(e) => chipMove(true, e.clientX, e.clientY, f.title, comingSoon)}
            onMouseLeave={(e) => { props.setHover(-1); chipMove(false, e.clientX, e.clientY, f.title) }}
            onFocus={() => props.setHover(i)} onBlur={() => props.setHover(-1)}
            className="g-fcard"
            style={{ position: "relative", isolation: "isolate", display: "flex", flexDirection: row ? "row" : "column", alignItems: row ? "flex-end" : "stretch", gap: row ? 12 : 0, // 10 Dec: phones, one per row, folder beside the text minWidth: 0, textAlign: "left",
                padding: `${P}px ${P}px ${P + 10}px`, borderRadius: 0,
                border: "1px solid rgba(244,243,238," + (open ? "0.42" : "0.1") + ")", textDecoration: "none", color: "inherit",
                // 7 Dec: lighter frosted glass; on hover the card lifts: brighter outline, a drop shadow and a small rise
                background: open ? "rgba(40,40,37,0.55)" : "rgba(30,30,28,0.38)", backdropFilter: "blur(4px) saturate(1.2)", WebkitBackdropFilter: "blur(4px) saturate(1.2)",
                boxShadow: open ? "inset 0 1px 0 rgba(244,243,238,0.08), 0 22px 40px -14px rgba(0,0,0,0.6), 0 8px 16px -8px rgba(0,0,0,0.45)" : "inset 0 1px 0 rgba(244,243,238,0.06), 0 0 0 rgba(0,0,0,0)",
                transform: open && !reduce ? "translateY(-4px)" : "none", cursor: fine ? "none" : comingSoon ? "default" : "pointer",
                transition: "background-color .3s ease, border-color .3s ease, box-shadow .35s ease, transform .35s cubic-bezier(.2,.7,.2,1)", outlineOffset: 2 }}>
            <div ref={text} style={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column", alignSelf: row ? "flex-start" : undefined, flex: row ? "1 1 auto" : undefined, gap: compact ? 4 : 6, paddingRight: compact ? 26 : 40, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
                    <span style={{ font: `${open ? 600 : 500} ${compact ? 15 : 20}px/1.15 Outfit, sans-serif`, letterSpacing: "-0.01em", color: "#F4F3EE", transition: "font-weight .2s ease", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{f.title}</span>
                    {fine && f.shortcut && !comingSoon ? (
                        <kbd style={{ font: "500 8.5px/1 'Geist Mono', monospace", color: "#85847E", border: "1px solid rgba(244,243,238,0.16)",
                            borderRadius: 0, padding: "2px 3px", textTransform: "uppercase" }}>{f.shortcut}</kbd>
                    ) : null}
                </div>
                {desc ? <span style={{ font: `400 ${compact ? 12 : 14}px/1.4 Outfit, sans-serif`, color: "#B9B8B2" }}>{desc}</span> : null}
                {comingSoon ? (
                    <span style={{ alignSelf: "flex-start", font: `500 ${compact ? 9 : 10}px/1 'Geist Mono', monospace`, letterSpacing: ".1em", textTransform: "uppercase", color: "#A3A29C",
                        border: "1px solid rgba(244,243,238,0.18)", borderRadius: 0, padding: compact ? "4px 8px" : "5px 10px", marginTop: 4 }}>Coming soon</span>
                ) : null}
            </div>
            <span aria-hidden="true" style={{ position: "absolute", top: P - 2, right: P, zIndex: 1, font: `${open ? 500 : 300} ${compact ? 15 : 19}px/1 Outfit, sans-serif`, // 7 Dec: smaller, bolder on hover
                color: open ? "#F4F3EE" : "#85847E", transform: open && !reduce ? "translate(3px,-3px)" : "none",
                transition: reduce ? "none" : "transform .35s cubic-bezier(.2,.7,.2,1), color .3s ease" }}>↗</span>
            {/* the folder sits at the bottom (same padding as the sides); the space above leaves its cards room to fan out */}
            <div style={{ flex: row ? "0 0 auto" : 1, display: "flex", alignItems: "flex-end", justifyContent: "center", paddingTop: row ? 36 : compact ? 48 : 72 }}>
                <div ref={icon} className="g-fi" style={{ zoom: s, position: "relative", zIndex: 1 }}><FolderIcon f={f} open={open} peek={!!peek && !open} accent={accent} reduce={reduce} /></div>
            </div>
        </a>
    )
}

const SPRING = "cubic-bezier(.34,1.4,.64,1)"

// Rest and hover poses for the three cards (back → front).
const POSE = [
    { inset: 14, rest: "translateY(0) rotate(2deg) scale(.92)", hover: "translateY(-30px) rotate(7deg) scale(.95)", z: 1, o: 0.7 },
    { inset: 8, rest: "translateY(0) rotate(-1.5deg) scale(.96)", hover: "translateY(-22px) rotate(-5deg) scale(.98)", z: 2, o: 0.9 },
    { inset: 4, rest: "translateY(0) rotate(0deg) scale(1)", hover: "translateY(-14px) rotate(1.5deg) scale(1)", z: 3, o: 1 },
]

function useHover() {
    const [fine, setFine] = useState(false)
    useEffect(() => {
        if (typeof window === "undefined") return
        setFine(window.matchMedia("(hover: hover) and (pointer: fine)").matches)
    }, [])
    return fine
}

// 10 Dec: at rest the cards take turns peeking out of their folder, one folder at a time.
const PEEK = ["translateY(-14px) rotate(4deg) scale(.93)", "translateY(-9px) rotate(-3deg) scale(.97)", "translateY(-5px) rotate(1deg) scale(1)"]
function FolderIcon({ f, open, peek, accent, reduce }: { f: Folder; open: boolean; peek?: boolean; accent: string; reduce: boolean }) {
    const W = 168, H = 120
    const t = (d: number) => (reduce ? "none" : `transform ${d}s ${SPRING}`)
    return (
        <div aria-hidden="true" style={{ position: "relative", width: W, height: H, margin: 0,
            transform: open && !reduce ? "translateY(-4px) scale(1.03)" : "none", transition: reduce ? "none" : "transform .3s ease-out" }}>
            {/* back plate + tab */}
            <div style={{ position: "absolute", inset: 0, borderRadius: 18, background: "#232321", border: "1px solid rgba(244,243,238,0.14)",
                overflow: "hidden", boxShadow: open ? "0 14px 30px rgba(0,0,0,.45)" : "none", transition: "box-shadow .3s ease" }}>
                <div style={{ position: "absolute", left: 0, top: 0, width: 64, height: 22, borderBottomRightRadius: 12,
                    background: "#1A1A18", borderRight: "1px solid rgba(244,243,238,0.14)", borderBottom: "1px solid rgba(244,243,238,0.14)" }} />
            </div>
            {/* cards */}
            <div style={{ position: "absolute", left: 16, right: 16, bottom: 28, height: 76 }}>
                {POSE.map((p, i) => {
                    const label = f.kind === "cards" ? f.cards[i] || "" : f.captions[i] || ""
                    const photo = f.kind === "photos" ? f.photos[i] : undefined
                    const common: CSSProperties = { position: "absolute", top: 0, left: p.inset, right: p.inset, height: 76, borderRadius: 5, zIndex: p.z,
                        opacity: p.o, transform: open ? p.hover : peek ? PEEK[i] : p.rest, transition: peek || open ? t(0.5) : reduce ? "none" : "transform .7s cubic-bezier(.22,1,.36,1)", boxShadow: "0 2px 8px rgba(0,0,0,.35)" }
                    return f.kind === "photos" ? (
                        <div key={i} style={{ ...common, background: "#F4F3EE", padding: 4, display: "flex", flexDirection: "column", gap: 3 }}>
                            <div style={{ flex: 1, borderRadius: 3, overflow: "hidden",
                                background: photo?.src ? `center / cover no-repeat url("${photo.src}")` : "linear-gradient(135deg,#B9C4CC,#7E8C97)" }} />
                            <span style={{ font: "500 7px/1 'Geist Mono', monospace", letterSpacing: ".08em", textTransform: "uppercase", color: "#5C5C59",
                                whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{label}</span>
                        </div>
                    ) : (
                        <div key={i} style={{ ...common, background: "#3A3A36", border: "1px solid rgba(244,243,238,0.1)", padding: "12px 12px",
                            display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 6 }}>
                            <span style={{ font: "500 9px/1.2 'Geist Mono', monospace", letterSpacing: ".08em", textTransform: "uppercase", color: "#E7E6E1",
                                whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{label}</span>
                            <span style={{ width: 6, height: 6, borderRadius: 9, background: accent, flex: "0 0 6px", marginTop: 1 }} />
                        </div>
                    )
                })}
            </div>
            {/* front pocket */}
            <div style={{ position: "absolute", left: -4, right: -4, bottom: 0, height: 74, borderRadius: "16px 16px 18px 18px",
                background: "linear-gradient(180deg,#3B3B37 0%,#2E2E2B 100%)", border: "1px solid rgba(244,243,238,0.16)", zIndex: 4,
                boxShadow: "inset 0 1px 0 rgba(244,243,238,0.08)" }} />
        </div>
    )
}

export default function Folders(props: { folders: Folder[]; accent: string; columns: number; comingSoon?: boolean; style?: CSSProperties }) {
    const { folders = [], accent = "#E8501A" } = props
    const fine = useHover()
    const [hover, setHover] = useState(-1)
    const [reduce, setReduce] = useState(false)
    const [peek, setPeek] = useState(-1)
    useEffect(() => { // one folder peeks for 1.3s, then a pause, then the next one
        if (typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !folders.length) return
        let k = 0, t: any = 0
        const on = () => { setPeek(k % folders.length); t = setTimeout(off, 1300) }
        const off = () => { setPeek(-1); k++; t = setTimeout(on, 1500) }
        t = setTimeout(on, 1800)
        return () => clearTimeout(t)
    }, [folders.length])
    const grid = useRef<HTMLDivElement | null>(null)
    const [gridW, setGridW] = useState(0)
    useEffect(() => {
        const el = grid.current
        if (!el || typeof ResizeObserver === "undefined") return
        // Measure the space the component is given (its parent), not the grid, whose width depends on the column count.
        const box = el.parentElement || el
        const ro = new ResizeObserver((e) => setGridW(e[0].contentRect.width))
        ro.observe(box)
        return () => ro.disconnect()
    }, [])
    useEffect(() => {
        if (typeof window === "undefined") return
        setReduce(window.matchMedia("(prefers-reduced-motion: reduce)").matches)
        const key = (e: KeyboardEvent) => {
            if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return
            const t = e.target as HTMLElement | null
            if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return
            if (props.comingSoon) return
            const f = folders.find((x) => x.shortcut && x.shortcut.toLowerCase() === e.key.toLowerCase())
            if (f && f.link) window.location.href = f.link
        }
        window.addEventListener("keydown", key)
        return () => window.removeEventListener("keydown", key)
    }, [folders, props.comingSoon])
    // Desktop: all four on one row (each gets at least 180px). Narrower: two per row (never a lone folder on a row).
    const max = Math.max(props.columns || 4, folders.length <= 4 ? folders.length : 4)
    const gap = gridW && gridW < 520 ? 8 : 16
    const fits = (n: number) => !gridW || (gridW - gap * (n - 1)) / n >= 180
    const cols = fits(max) ? max : gridW && gridW < 520 ? 1 : Math.min(max, 2) // 10 Dec: phones stack them
    const colW = gridW ? (gridW - gap * (cols - 1)) / cols : 9999
    const s = cols === 1 ? 0.62 : Math.max(0.5, Math.min(1.3, (colW - 60) / 176)) // the folder fills more of the card
    const compact = colW < 230
    return (
        <div ref={grid} className="g-folders" style={{ ...props.style, display: "grid", gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gap, width: "100%", maxWidth: "none", margin: 0 }}>
            
            {folders.map((f, i) => (
                <Card key={i} f={f} i={i} fine={fine} reduce={reduce} compact={compact} s={s} accent={accent} comingSoon={props.comingSoon} hover={hover === i} peek={peek === i && hover < 0} row={cols === 1} setHover={setHover} />
            ))}
        </div>
    )
}

const DEFAULTS: Folder[] = [
    { title: "Resources", meta: "[X] kits", shortcut: "R", link: "/resources", kind: "cards", cards: ["[Kit name]", "[Template]", "[Checklist]"], photos: [], captions: [] },
    { title: "Writing", meta: "[X] articles", shortcut: "W", link: "/writing", kind: "cards", cards: ["[Publication]", "[Publication]", "[Publication]"], photos: [], captions: [] },
    { title: "Photography", meta: "[Camera]", shortcut: "P", link: "/photography", kind: "photos", cards: [], photos: [{}, {}, {}], captions: ["[Place]", "[Place]", "[Place]"] },
    { title: "Other outlets", meta: "3 outlets", shortcut: "O", link: "/outlets", kind: "cards", cards: ["GNC Merch", "GNC Scenes", "Ginci Designs"], photos: [], captions: [] },
]
Folders.defaultProps = { folders: DEFAULTS, accent: "#E8501A", columns: 4, comingSoon: false }

addPropertyControls(Folders, {
    comingSoon: { type: ControlType.Boolean, title: "Coming soon", enabledTitle: "Yes", disabledTitle: "No" },
    accent: { type: ControlType.Color, title: "Card dot" },
    columns: { type: ControlType.Number, title: "Max per row", min: 1, max: 4, step: 1, displayStepper: true },
    folders: {
        type: ControlType.Array,
        title: "Folders",
        maxCount: 6,
        control: {
            type: ControlType.Object,
            controls: {
                title: { type: ControlType.String, title: "Title" },
                meta: { type: ControlType.String, title: "Count line" },
                shortcut: { type: ControlType.String, title: "Key" },
                link: { type: ControlType.Link, title: "Link" },
                kind: { type: ControlType.Enum, title: "Cards", options: ["cards", "photos"], optionTitles: ["Labels", "Photos"] },
                cards: { type: ControlType.Array, title: "Labels", maxCount: 3, control: { type: ControlType.String }, hidden: (p: any) => p.kind === "photos" },
                photos: { type: ControlType.Array, title: "Photos", maxCount: 3, control: { type: ControlType.ResponsiveImage }, hidden: (p: any) => p.kind !== "photos" },
                captions: { type: ControlType.Array, title: "Captions", maxCount: 3, control: { type: ControlType.String }, hidden: (p: any) => p.kind !== "photos" },
                description: { type: ControlType.String, title: "About", placeholder: "Kits, templates and freebies…" },
            },
        },
        defaultValue: DEFAULTS,
    },
})
