import { go } from "./fx.mjs"
go(async (f) => {
  const cols = await f.getCollections()
  const out = []
  for (const c of cols) {
    const fields = await c.getFields()
    const byId = Object.fromEntries(fields.map(x => [x.id, x]))
    for (const it of await c.getItems()) for (const [k, v] of Object.entries(it.fieldData || {})) {
      const u = v && (v.value?.url || v.url || (typeof v.value === "string" && v.value.includes("framerusercontent") ? v.value : null))
      if (v && v.type === "image" && u) out.push([c.name, it.slug, byId[k]?.name || k, u])
    }
  }
  console.log(JSON.stringify(out))
})
