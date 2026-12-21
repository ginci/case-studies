import { useEffect, useRef, useState, type CSSProperties } from "react"
import { addPropertyControls, ControlType } from "framer"

// "Vibing to" / "Vibed to" pill. Sits beside the "Available" pill at the same height. Folded, it is a round button with
// music bars moving up and down; hover, focus or tap unfolds it to show the track; leaving folds it back. Click opens the track. Live data comes from ListenBrainz (free: link Spotify
// there and set "ListenBrainz user"), or Last.fm with a Pro key. Until then it shows the fallback track, or "Not playing right now".

type Track = { title: string; artist: string; url?: string; live: boolean }
type Props = { lbUser: string; lastfmUser: string; lastfmKey: string; title: string; artist: string; link: string; style?: CSSProperties }

// Latest track: ListenBrainz "playing now", then its last listen; Last.fm only if a (Pro) key is set. null = nothing.
async function fetchNowPlaying(lbUser: string, lfUser: string, lfKey: string): Promise<Track | null> {
    const get = async (u: string) => { const r = await fetch(u); if (!r.ok) throw new Error(String(r.status)); return r.json() }
    const lbTrack = (l: any, live: boolean): Track | null => {
        const m = l?.track_metadata; if (!m?.track_name) return null
        const raw = m.additional_info?.origin_url || m.additional_info?.spotify_id || ""
        const url = /^https:\/\//.test(raw) ? raw : undefined
        return { title: m.track_name, artist: m.artist_name || "", url, live }
    }
    if (lbUser) {
        const base = `https://api.listenbrainz.org/1/user/${encodeURIComponent(lbUser)}`
        try {
            const now = lbTrack((await get(`${base}/playing-now`))?.payload?.listens?.[0], true)
            if (now) return now
            const last = lbTrack((await get(`${base}/listens?count=1`))?.payload?.listens?.[0], false)
            if (last) return last
        } catch {}
    }
    if (lfUser && lfKey) {
        try {
            const j = await get(`https://ws.audioscrobbler.com/2.0/?method=user.getrecenttracks&user=${encodeURIComponent(lfUser)}&api_key=${encodeURIComponent(lfKey)}&format=json&limit=1`)
            const t = j?.recenttracks?.track?.[0]
            if (t) return { title: t.name, artist: t.artist?.["#text"] || "", url: t.url, live: t["@attr"]?.nowplaying === "true" }
        } catch {}
    }
    return null
}

export default function NowPlaying(props: Props) {
    const { lbUser = "", lastfmUser = "", lastfmKey = "", title = "", artist = "", link = "" } = props
    const fallback: Track | null = title ? { title, artist, url: link, live: false } : null
    const [track, setTrack] = useState<Track | null>(fallback)
    const [open, setOpen] = useState(false)
    const root = useRef<HTMLSpanElement | null>(null)
    // Never unfold past the screen edge: measure the room to the right when it opens (20px gutter).
    const [room, setRoom] = useState(360)
    useEffect(() => {
        if (!open || !root.current) return
        // Phones: the "Creating" pill steps aside while this is open, so the track gets the whole status row.
        const row = window.innerWidth < 810 ? (root.current.closest('[data-framer-name="Status row"]') as HTMLElement | null) : null
        // 10 Dec fix: measure from the row's left edge to the screen edge; the row's own width shrinks to 28px once the other tags hide
        if (row) { const left = row.getBoundingClientRect().left; row.setAttribute("data-g-np-open", ""); setRoom(Math.max(28, Math.floor(window.innerWidth - left - 20))); return () => row.removeAttribute("data-g-np-open") }
        const left = root.current.getBoundingClientRect().left
        setRoom(Math.max(28, Math.min(360, Math.floor(window.innerWidth - left - 20))))
    }, [open])
    // Touch: tapping anywhere else folds it again.
    useEffect(() => {
        if (!open) return
        const away = (e: PointerEvent) => { if (root.current && !root.current.contains(e.target as Node)) setOpen(false) }
        document.addEventListener("pointerdown", away)
        return () => document.removeEventListener("pointerdown", away)
    }, [open])
    // 21 Dec: Last.fm's read API needs a paid Pro plan since 1 Dec 2026 (every call answered 403 "Pro Required", so the
    // pill fell back to "Not playing right now"). ListenBrainz is free and keyless: link Spotify there and set the user.
    // Last.fm stays as a second source, for when a Pro key is set.
    useEffect(() => {
        if (!lbUser && !(lastfmUser && lastfmKey)) { setTrack(fallback); return }
        let stop = false
        const load = async () => {
            if (document.hidden) return
            const t = await fetchNowPlaying(lbUser, lastfmUser, lastfmKey)
            if (stop) return
            setTrack(t || fallback)
        }
        load()
        const id = window.setInterval(load, 30000)
        const vis = () => { if (!document.hidden) load() }
        document.addEventListener("visibilitychange", vis)
        return () => { stop = true; window.clearInterval(id); document.removeEventListener("visibilitychange", vis) }
    }, [lbUser, lastfmUser, lastfmKey, title, artist, link])

    // Framer passes the measured (folded, 28px) width/height in style; drop them so the pill can unfold.
    const { width: _w, height: _h, ...rest } = (props.style || {}) as any
    const label = track?.live ? "Vibing to" : track ? "Vibed to" : ""
    const text = track ? `${track.title}${track.artist ? " · " + track.artist : ""}` : "Not playing right now"
    const href = track?.url || link || undefined
    // Desktop (mouse): hover opens, leaving closes. Touch: tap toggles; while open, tapping the track opens it.
    return (
        <span ref={root} className={"g-np" + (open ? " g-np-open" : "")} role="button" tabIndex={0}
            aria-label={track ? `${label}: ${text}` : text} aria-expanded={open}
            onPointerEnter={(e) => { if (e.pointerType === "mouse") setOpen(true) }}
            onPointerLeave={(e) => { if (e.pointerType === "mouse") setOpen(false) }}
            onClick={(e: any) => {
                const onLink = (e.target as Element).closest && (e.target as Element).closest("a")
                if (onLink && open) return // follow the track link
                if (onLink) e.preventDefault()
                if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) setOpen((o) => !o)
            }}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpen((o) => !o) } if (e.key === "Escape") setOpen(false) }}
            onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false) }}
            style={{ ...rest, ...(open ? { maxWidth: room } : null) }}>
            <style>{`
.g-np { display: inline-flex; align-items: center; gap: 8px; height: 28px; min-height: 28px; max-height: 28px; box-sizing: border-box; padding: 0 9px; flex: 0 1 auto; min-width: 28px;
  border-radius: 999px; border: 1px solid rgba(244,243,238,.16); background: rgba(244,243,238,.04); color: #F4F3EE; text-decoration: none;
  font: 400 12px/1.3 "Geist Mono", ui-monospace, monospace; letter-spacing: .02em; white-space: nowrap; overflow: hidden;
  max-width: 28px; transition: max-width .45s cubic-bezier(.22,1,.36,1), border-color .25s ease, background-color .25s ease, padding .3s ease; }
.g-np.g-np-open { max-width: 360px; padding: 0 12px 0 9px; }
/* Folded stays a 28px circle even where a page-wide "max-width: 100%" rule applies (phones) */
.g-np:not(.g-np-open) { max-width: 28px !important; }
.g-np-more { display: inline-flex; gap: 8px; min-width: 0; overflow: hidden; opacity: 0; transition: opacity .2s ease; }
.g-np-open .g-np-more { opacity: 1; transition-delay: .12s; }
.g-np { cursor: pointer; -webkit-tap-highlight-color: transparent; }
.g-np:hover, .g-np:focus-visible { border-color: rgba(244,243,238,.36); background: rgba(244,243,238,.08); outline: none; }
a.g-np-text { color: inherit; text-decoration: none; } a.g-np-text:hover { text-decoration: underline; text-underline-offset: 3px; }
.g-np-bars { display: inline-flex; gap: 2px; align-items: flex-end; justify-content: center; width: 8px; height: 10px; flex: 0 0 8px; }
.g-np-bars i { width: 2px; height: 40%; border-radius: 2px; background: #6FD08C; }
@media (prefers-reduced-motion: no-preference) {
  .g-np-bars i { animation: g-np-bar 1s ease-in-out infinite; }
  .g-np-bars i:nth-child(2) { animation-delay: -.3s; } .g-np-bars i:nth-child(3) { animation-delay: -.6s; }
}
@keyframes g-np-bar { 0%,100% { height: 30%; } 50% { height: 100%; } }
.g-np-label { color: #85847E; }
.g-np-text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; flex: 1 1 auto; max-width: 240px; }
.g-np-label { flex: 0 0 auto; }
@media (max-width: 809px) { .g-np-text { max-width: none; }
  [data-g-np-open] > :not(:has(.g-np)) { display: none !important; } }
@media (prefers-reduced-motion: reduce) { .g-np, .g-np-more { transition: none; } }
`}</style>
            <span className="g-np-bars" aria-hidden="true"><i /><i /><i /></span>
            <span className="g-np-more">
                {label ? <span className="g-np-label">{label}</span> : null}
                {href ? <a className="g-np-text" href={href} target="_blank" rel="noopener noreferrer" tabIndex={open ? 0 : -1}>{text}</a> : <span className="g-np-text">{text}</span>}
            </span>
        </span>
    )
}

NowPlaying.defaultProps = { lbUser: "", lastfmUser: "", lastfmKey: "", title: "", artist: "", link: "" }
addPropertyControls(NowPlaying, {
    lbUser: { type: ControlType.String, title: "ListenBrainz user", description: "Free. Link Spotify at listenbrainz.org (Settings, Music services), then add your username." },
    lastfmUser: { type: ControlType.String, title: "Last.fm user", description: "Connect Spotify to Last.fm, then add your username." },
    lastfmKey: { type: ControlType.String, title: "Last.fm key", description: "Needs Last.fm Pro since Dec 2026. Leave empty if you use ListenBrainz." },
    title: { type: ControlType.String, title: "Track", description: "Shown until Last.fm is set up." },
    artist: { type: ControlType.String, title: "Artist" },
    link: { type: ControlType.Link, title: "Link" },
})
