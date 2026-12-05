import { go } from "./fx.mjs"
import fs from "fs"
const DIR = "../../mockups/out/neutral/"
const MAP = { tranzakt: { Cover: "tranzakt-Cover", Preview: "tranzakt-Preview" }, "9mobile": { Cover: "9mobile-Cover", Preview: "9mobile-Cover", "S06 image": "9mobile-S06", "S07 image": "9mobile-S07", "S08 image": "9mobile-S08" }, nsia: { Cover: "nsia-Cover", Preview: "nsia-Cover", "S07 image": "nsia-S07" } }
go(async (f) => { try {
  const col = (await f.getCollections()).find((c) => c.name === "Projects")
  const fields = await col.getFields(), id = Object.fromEntries(fields.map((x) => [x.name, x.id]))
  const items = await col.getItems(), assets = {}
  for (const [slug, m] of Object.entries(MAP)) {
    const it = items.find((i) => i.slug === slug), fd = {}
    for (const [field, name] of Object.entries(m)) {
      assets[name] ||= await f.uploadImage({ image: { bytes: new Uint8Array(fs.readFileSync(DIR + name + ".jpg")), mimeType: "image/jpeg" }, name: name + "-neutral.jpg" })
      fd[id[field]] = { type: "image", value: assets[name].url }
    }
    await it.setAttributes({ fieldData: fd })
    console.log(slug, Object.keys(m).join(", "))
  }
  console.log(Object.fromEntries(Object.entries(assets).map(([k, a]) => [k, a.url])))
} catch (e) { console.log("ERR", e && (e.stack || e.message || e)) } })
