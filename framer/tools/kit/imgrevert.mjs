import { go } from "./fx.mjs"
import fs from "fs"
const OLD = JSON.parse(fs.readFileSync("../../drafts/cms-images-before-2026-12-06.json", "utf8"))
const WANT = { tranzakt: ["Cover", "Preview"], "9mobile": ["Cover", "Preview", "S06 image", "S07 image", "S08 image"], nsia: ["Cover", "Preview", "S07 image"] }
go(async (f) => { try {
  const col = (await f.getCollections()).find((c) => c.name === "Projects")
  const id = Object.fromEntries((await col.getFields()).map((x) => [x.name, x.id])), items = await col.getItems()
  for (const [slug, fields] of Object.entries(WANT)) {
    const fd = {}
    for (const fl of fields) { const r = OLD.find((o) => o[0] === "Projects" && o[1] === slug && o[2] === fl); if (r) fd[id[fl]] = { type: "image", value: r[3] } }
    await items.find((i) => i.slug === slug).setAttributes({ fieldData: fd }); console.log(slug, Object.keys(fd).length)
  }
} catch (e) { console.log("ERR", e.message) } })
