// 6 Dec: re-stage the green-backdrop case study images on a neutral graphite backdrop. The windows and phones are
// lifted from the published images (geometry from mock.cjs / case-mocks.cjs); single-window section images are scaled
// so the whole window sits inside the frame with even margins instead of running off the bottom.
// SRC=<folder with the downloaded originals> node neutral.cjs → out/neutral/*.png
const fs = require("fs"), path = require("path"), { chromium } = require("playwright")
const SRC = process.env.SRC, OUT = path.join(__dirname, "out", "neutral")
const STAGE = `*{box-sizing:border-box;margin:0}
.stage{position:relative;overflow:hidden;background:
 radial-gradient(60% 70% at 18% 8%, rgba(255,255,255,.08) 0%, transparent 60%),
 radial-gradient(70% 80% at 95% 100%, rgba(0,0,0,.28) 0%, transparent 60%),
 linear-gradient(160deg,#3B3B38 0%,#2D2D2B 55%,#242422 100%)}
.stage:before{content:"";position:absolute;inset:0;opacity:.5;background-image:radial-gradient(rgba(255,255,255,.08) 1px,transparent 1.2px);
 background-size:22px 22px;mask-image:radial-gradient(80% 80% at 50% 40%,#000 30%,transparent 80%)}
.p{position:absolute;background-repeat:no-repeat}
.win{box-shadow:0 50px 100px -20px rgba(0,0,0,.55),0 30px 60px -30px rgba(0,0,0,.45),0 0 0 1px rgba(255,255,255,.08)}
.ph{box-shadow:0 50px 90px -20px rgba(0,0,0,.6),0 0 0 1px rgba(255,255,255,.10)}`
// piece: [x, y, w, h, radius, kind] in the original 1x layout; place: { s, X, Y } (defaults keep it where it was)
const SEC = (file) => ({ file, w: 880, h: 460, dpr: 2, pieces: [[70, 46, 740, 414, 14, "win"]], place: (() => { const s = (460 - 80) / 414; return { s, X: (880 - 740 * s) / 2, Y: 40 } })() })
const COVER2 = (file, ch) => ({ file, w: 1120, h: 760, dpr: 2, pieces: [[470, 60, 600, ch, 14, "win"], [56, 150, 760, 560, 14, "win"]] })
const JOBS = {
  "tranzakt-Cover": { file: "tranzakt-Cover.jpg", w: 1120, h: 760, dpr: 2, pieces: [[64, 70, 860, 640, 14, "win"], [826, 168, 248, 537, 46, "ph"]] },
  "tranzakt-Preview": { file: "tranzakt-Preview.jpg", w: 380, h: 285, dpr: 3, pieces: [[30, 30, 350, 255, "14px 0 0 0", "win"]] },
  "9mobile-Cover": COVER2("9mobile-Cover.jpg", 420),
  "nsia-Cover": COVER2("nsia-Cover.jpg", 430),
  "9mobile-S06": SEC("9mobile-S06.jpg"), "9mobile-S07": SEC("9mobile-S07.jpg"), "9mobile-S08": SEC("9mobile-S08.jpg"), "nsia-S07": SEC("nsia-S07.jpg"),
}
;(async () => {
  fs.mkdirSync(OUT, { recursive: true })
  const b = await chromium.launch()
  for (const [name, j] of Object.entries(JOBS)) {
    const url = "data:image/" + (j.file.endsWith(".png") ? "png" : "jpeg") + ";base64," + fs.readFileSync(path.join(SRC, j.file)).toString("base64")
    const { s = 1, X, Y } = j.place || {}
    const html = j.pieces.map(([x, y, w, h, r, k]) => {
      const L = X === undefined ? x : X, T = Y === undefined ? y : Y
      const rad = typeof r === "number" ? r * s + "px" : r
      return `<div class="p ${k}" style="left:${L}px;top:${T}px;width:${w * s}px;height:${h * s}px;border-radius:${rad};background-image:url(${url});background-size:${j.w * s}px ${j.h * s}px;background-position:${-x * s}px ${-y * s}px"></div>`
    }).join("")
    const p = await b.newPage({ viewport: { width: j.w, height: j.h }, deviceScaleFactor: j.dpr })
    await p.setContent(`<!doctype html><style>${STAGE}</style><div class="stage" style="width:${j.w}px;height:${j.h}px">${html}</div>`)
    await p.waitForTimeout(300)
    await p.locator(".stage").screenshot({ path: path.join(OUT, name + ".png") })
    console.log(name)
  }
  await b.close()
})()
