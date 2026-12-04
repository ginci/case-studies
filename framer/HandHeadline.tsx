import { addPropertyControls, ControlType, RenderTarget } from "framer"
import { useEffect, useRef, useState, type CSSProperties } from "react"

// Pixel headline (4 Dec, batch B): cycles through phrases set in Space Grotesk. Each phrase forms from square
// pixels that appear left to right, resolves into crisp type, holds, then breaks back into pixels that drop out
// before the next phrase forms. Loops forever. Phrases: "Product designer.", "Design that ships.", "Idea to prototype.".
// The Framer canvas and reduced motion show the first phrase as plain text. Keeps the old HandHeadline props.

const PHRASES = ["Product designer.", "Design that ships.", "Idea to prototype."]
const LABEL = PHRASES.join(" ")
const FAMILY = "'Space Grotesk', 'Outfit', sans-serif"
const FONT_URL = "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600&display=swap"

type Cell = { x: number; y: number; t: number; g: boolean }

function hash(x: number, y: number, k: number) {
    let h = (x * 374761393 + y * 668265263 + k * 2147483647) | 0
    h = Math.imul(h ^ (h >>> 13), 1274126177)
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

// Waits for the Space Grotesk stylesheet, then for the face itself (fonts.load resolves at once, empty, while the
// @font-face rule isn't there yet). Gives up after 3s and runs with whatever is there.
function loadFont(px: number, w: number): Promise<void> {
    if (typeof document === "undefined") return Promise.resolve()
    let l = document.getElementById("g-space-grotesk") as HTMLLinkElement | null
    if (!l) {
        l = document.createElement("link")
        l.id = "g-space-grotesk"; l.rel = "stylesheet"; l.href = FONT_URL
        document.head.appendChild(l)
    }
    const link = l
    const sheet = new Promise<void>((r) => {
        if (link.sheet) return r()
        link.addEventListener("load", () => r(), { once: true }); link.addEventListener("error", () => r(), { once: true })
    })
    const f = (document as any).fonts
    const face = sheet.then(() => (f && f.load ? f.load(`${w} ${px}px "Space Grotesk"`) : null)).then(() => {}, () => {})
    return Promise.race([face, new Promise<void>((r) => setTimeout(r, 3000))])
}

export default function HandHeadline(props: { fontSize: number; color: string; weight: number; speed: number; hold: number; delay: number; style?: CSSProperties }) {
    const { fontSize = 48, color = "rgb(252, 247, 217)", speed = 1, hold = 1, delay = 0.1 } = props
    const W = 500
    const still = RenderTarget.current() === RenderTarget.canvas || RenderTarget.current() === RenderTarget.thumbnail
    const [reduce, setReduce] = useState(false)
    const [live, setLive] = useState(false)
    const box = useRef<HTMLDivElement | null>(null)
    const cv = useRef<HTMLCanvasElement | null>(null)

    useEffect(() => {
        if (typeof window === "undefined" || !window.matchMedia) return
        const m = window.matchMedia("(prefers-reduced-motion: reduce)")
        setReduce(m.matches)
        const on = () => setReduce(m.matches)
        m.addEventListener?.("change", on)
        return () => m.removeEventListener?.("change", on)
    }, [])

    useEffect(() => {
        if (still || reduce || typeof window === "undefined") return
        const host = box.current, c = cv.current
        if (!host || !c) return
        let dead = false, raf = 0, timer: any = 0
        const s = 1 / Math.max(0.1, speed)
        const FORM = 1.5 * s, RESOLVE = 0.32, BREAK = 0.18, DROP = 0.9 * s
        let fs = fontSize, cell = 3, cw = 0, ch = 0, dpr = 1
        const cache = new Map<string, { cells: Cell[]; w: number }>()
        const font = () => `${W} ${fs}px ${FAMILY}`

        // The headline's box fits its content, so the width comes from the phrases: the widest one at full size,
        // scaled down only when the hero is narrower. Each phrase is drawn centred in that width.
        const size = () => {
            dpr = Math.min(2, window.devicePixelRatio || 1)
            const m = document.createElement("canvas").getContext("2d")!
            m.font = `${W} ${fontSize}px ${FAMILY}`; (m as any).letterSpacing = "-0.02em"
            const widest = Math.max(...PHRASES.map((p) => m.measureText(p).width)) + 6
            const hero = host.closest('[data-framer-name="01 Hero"]') as HTMLElement | null
            const avail = Math.min(window.innerWidth - 32, hero && hero.clientWidth ? hero.clientWidth - 32 : Infinity)
            const k = Math.min(1, avail / widest)
            fs = Math.floor(fontSize * k); cw = Math.ceil(widest * k)
            cell = Math.max(2, Math.round(fs / 17))
            ch = Math.ceil(fs * 1.3)
            c.width = Math.round(cw * dpr); c.height = Math.round(ch * dpr)
            c.style.width = cw + "px"; c.style.height = ch + "px"
            cache.clear()
        }
        // Sample the phrase on a grid of square cells. Each cell gets its entry time: left to right, a little loose.
        const cellsFor = (p: string) => {
            const hit = cache.get(p)
            if (hit) return hit
            const o = document.createElement("canvas")
            o.width = Math.ceil(cw); o.height = ch
            const x = o.getContext("2d", { willReadFrequently: true } as any) as CanvasRenderingContext2D
            x.font = font(); x.textBaseline = "alphabetic"; (x as any).letterSpacing = "-0.02em"
            const w = x.measureText(p).width
            x.fillStyle = "#000"; x.fillText(p, Math.round((cw - w) / 2), Math.round(fs * 1.0))
            const d = x.getImageData(0, 0, o.width, o.height).data
            const cells: Cell[] = []
            for (let yy = 0; yy + cell <= ch; yy += cell) for (let xx = 0; xx + cell <= o.width; xx += cell) {
                let a = 0, n = 0
                for (let j = 0; j < cell; j++) for (let i = 0; i < cell; i++) { a += d[((yy + j) * o.width + xx + i) * 4 + 3]; n++ }
                if (a / n < 96) continue
                const cx = xx / cell, cy = yy / cell
                cells.push({ x: xx, y: yy, t: Math.min(1, Math.max(0, ((xx - (cw - w) / 2) / Math.max(1, w)) * 0.82 + hash(cx, cy, 3) * 0.18)), g: hash(cx, cy, 7) < 0.06 })
            }
            const r = { cells, w }
            cache.set(p, r)
            return r
        }
        const ctx = c.getContext("2d")!
        const drawText = (p: string, a: number) => {
            if (a <= 0) return
            ctx.globalAlpha = a; ctx.fillStyle = color; ctx.font = font(); ctx.textBaseline = "alphabetic"; (ctx as any).letterSpacing = "-0.02em"
            ctx.fillText(p, Math.round((cw - ctx.measureText(p).width) / 2), Math.round(fs * 1.0)); ctx.globalAlpha = 1
        }
        // mode "in": cells appear at t*FORM; "out": cells drop out at t*DROP. k = 0..1 progress of each cell's own fade.
        const drawCells = (cells: Cell[], el: number, mode: "in" | "out", gain: number) => {
            const g = Math.max(1, cell - 1)
            for (const q of cells) {
                const k = mode === "in" ? (el - q.t * FORM) / 0.16 : 1 - (el - q.t * DROP) / 0.14
                if (k <= 0) continue
                const a = Math.min(1, k) * gain
                const fresh = mode === "in" && k < 1
                ctx.globalAlpha = a
                ctx.fillStyle = q.g || fresh ? "rgb(168, 230, 217)" : color
                ctx.fillRect(q.x, q.y, g, g)
            }
            ctx.globalAlpha = 1
        }
        let i = 0, first = true
        const cycle = () => {
            if (dead) return
            const p = PHRASES[i], { cells } = cellsFor(p)
            const wait = first ? delay : 0
            first = false
            const t0 = performance.now() + wait * 1000
            const formEnd = FORM + 0.16, resEnd = formEnd + RESOLVE
            const frameIn = (now: number) => {
                if (dead) return
                const el = (now - t0) / 1000
                ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, cw, ch)
                if (el >= 0) {
                    const r = Math.min(1, Math.max(0, (el - formEnd) / RESOLVE))
                    drawCells(cells, el, "in", 1 - r)
                    drawText(p, r)
                }
                if (el < resEnd) raf = requestAnimationFrame(frameIn)
                else timer = setTimeout(out, (0.5 + hold) * 1000)
            }
            const out = () => {
                const t1 = performance.now()
                const frameOut = (now: number) => {
                    if (dead) return
                    const el = (now - t1) / 1000
                    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, cw, ch)
                    const b = Math.min(1, el / BREAK)
                    drawText(p, 1 - b)
                    drawCells(cells, Math.max(0, el - BREAK), "out", b)
                    if (el < BREAK + DROP + 0.16) raf = requestAnimationFrame(frameOut)
                    else { i = (i + 1) % PHRASES.length; timer = setTimeout(cycle, 220) }
                }
                raf = requestAnimationFrame(frameOut)
            }
            raf = requestAnimationFrame(frameIn)
        }
        loadFont(fontSize, W).then(() => {
            if (dead) return
            size(); setLive(true); cycle()
        })
        let rt: any = 0
        const onResize = () => { clearTimeout(rt); rt = setTimeout(() => { if (cw) size() }, 150) }
        window.addEventListener("resize", onResize)
        const fonts = (document as any).fonts
        const onFont = () => { if (cw) size() }
        fonts && fonts.addEventListener && fonts.addEventListener("loadingdone", onFont)
        return () => { dead = true; cancelAnimationFrame(raf); clearTimeout(timer); clearTimeout(rt); window.removeEventListener("resize", onResize); fonts && fonts.removeEventListener && fonts.removeEventListener("loadingdone", onFont) }
    }, [still, reduce, fontSize, color, speed, hold, delay])

    const anim = !still && !reduce
    return (
        <div ref={box} role="heading" aria-level={1} aria-label={LABEL} className="g-hand"
            style={{ ...props.style, position: "relative", color, width: "100%", minHeight: Math.ceil(fontSize * 1.3) } as CSSProperties}>
            {anim ? (
                <canvas ref={cv} aria-hidden="true" style={{ display: "block", margin: "0 auto", opacity: live ? 1 : 0 }} />
            ) : (
                <span aria-hidden="true" style={{ display: "block", textAlign: "center", font: `${W} ${fontSize}px/1.3 ${FAMILY}`, letterSpacing: "-0.02em", whiteSpace: "nowrap" }}>{PHRASES[0]}</span>
            )}
        </div>
    )
}

HandHeadline.defaultProps = { fontSize: 48, color: "rgb(252, 247, 217)", weight: 0.04, speed: 1, hold: 1, delay: 0.1 }

addPropertyControls(HandHeadline, {
    fontSize: { type: ControlType.Number, title: "Size", min: 16, max: 160, step: 1 },
    color: { type: ControlType.Color, title: "Color" },
    weight: { type: ControlType.Number, title: "Weight", min: 0.01, max: 0.1, step: 0.005, hidden: () => true },
    speed: { type: ControlType.Number, title: "Speed", min: 0.2, max: 4, step: 0.1 },
    hold: { type: ControlType.Number, title: "Hold (s)", min: 0, max: 6, step: 0.1 },
    delay: { type: ControlType.Number, title: "Delay (s)", min: 0, max: 4, step: 0.1 },
})
