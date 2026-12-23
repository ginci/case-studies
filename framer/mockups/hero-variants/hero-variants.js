// 23 Dec: four Home hero variations, as overlays on the live Home page (for review only; nothing here is uploaded).
// window.GV(n) replaces the hero's photo, copy and toggle with variation n (1..4); the nav, music tag and background stay.
(() => {
  const IMG = (f, s = 1024) => `https://framerusercontent.com/images/${f}?scale-down-to=${s}`
  const P = { tranzakt: ["9j0snVcJLpNkRWUs5Zdp74oKLU.jpg", "LiTD79BsziN2922axPbvJlrm9hg.png"], dado: ["2UcPJ3ZqvvPojvIq44GYcQE20r4.png", "90RdKRi8w1YxqxkIOyopt2fHVnY.png"],
    "9mobile": ["bDOIghUkkn7ENkVLF6Cg3a6SWQk.jpg", "2AW5XUceZ4cW03jczLHSyjz8O8.jpg"], nsia: ["Vm4eSdbTNyIA61m4kxujWR3bi6w.jpg", "WmWqEoyaSYOXAFNLYtLRqjSWk.jpg"],
    contentscribe: ["nLpgI2OzLSfll9jHtESn8oh4GD8.jpg", "KanrAJCZ7ZGu75PZ4QgR1XhUZQ4.jpg"] }
  const PHOTO = "https://framerusercontent.com/images/WdZdO386BLTzVBtQgoYDpSSrZ2s.jpg"
  const notch = (n) => `polygon(0 ${n}px,${n}px ${n}px,${n}px 0,calc(100% - ${n}px) 0,calc(100% - ${n}px) ${n}px,100% ${n}px,100% calc(100% - ${n}px),calc(100% - ${n}px) calc(100% - ${n}px),calc(100% - ${n}px) 100%,${n}px 100%,${n}px calc(100% - ${n}px),0 calc(100% - ${n}px))`
  const BASE = `
[data-framer-name="01 Hero"]{position:relative!important}
[data-framer-name="01 Hero"] > [data-framer-name="Hero portrait"],[data-framer-name="01 Hero"] [data-framer-name="COPY"],[data-framer-name="01 Hero"] [data-framer-name="About toggle"]{opacity:0!important;pointer-events:none!important}
.gv{position:absolute;inset:0;z-index:5;box-sizing:border-box;padding:56px 40px 64px;color:#F4F3EE;font-family:Outfit,sans-serif}
.gv *{box-sizing:border-box}
.gv-k{font:400 12px/1 "Geist Mono",ui-monospace,monospace;letter-spacing:.16em;text-transform:uppercase;color:#121211;background:#F4F3EE;padding:5px 10px;display:inline-block;clip-path:${notch(3)}}
.gv-h1{margin:0;font-weight:400;letter-spacing:-.035em;line-height:1.02;color:#F4F3EE}
.gv-lede{margin:0;font:300 18px/1.55 Outfit,sans-serif;color:#B3B2AC;max-width:44ch;text-wrap:pretty}
.gv-ctas{display:flex;gap:12px;flex-wrap:wrap}
.gv-b{display:inline-flex;align-items:center;gap:14px;padding:14px 16px 14px 20px;font:500 15px/1 Outfit,sans-serif;text-decoration:none;cursor:pointer;clip-path:${notch(3)}}
.gv-b1{background:#F4F3EE;color:#121211}.gv-b1 i{display:grid;place-items:center;width:24px;height:24px;background:#121211;color:#F4F3EE;font-style:normal}
.gv-b2{color:#F4F3EE;box-shadow:inset 0 0 0 1px rgba(244,243,238,.35)}
.gv-m{font:400 11px/1.4 "Geist Mono",ui-monospace,monospace;letter-spacing:.1em;text-transform:uppercase;color:#8E8D87}
.gv-hand{font-family:"Pacifico","Segoe Script","Brush Script MT",cursive}
@media (max-width:809px){.gv-wide{display:none}.gv{padding:28px 20px 40px}.gv-lede{font-size:15px}.gv-b{flex:1 1 auto;justify-content:space-between}}
`
  const CTAS = `<div class="gv-ctas"><a class="gv-b gv-b1">Start a project <i>→</i></a><a class="gv-b gv-b2">See the work</a></div>`
  const V = {
    // 1 · Ship log: the brand line, a clear offer, and the proof as a release log
    1: { css: `
.gv1{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,560px);gap:72px;align-items:center}
.gv1-l{display:flex;flex-direction:column;align-items:flex-start;gap:26px}
.gv1-hl{zoom:1.55;margin:-4px 0 -6px}.gv1-hl>*{position:static!important;transform:none!important;opacity:1!important}.gv1 .gv1-h{font:300 clamp(24px,2.1vw,30px)/1.3 Outfit,sans-serif;letter-spacing:-.01em;max-width:30ch;color:#D6D5CF}
.gv1-log{background:rgba(12,12,11,.86);border:1px solid rgba(244,243,238,.16);padding:22px 24px 18px;clip-path:${notch(6)};font:400 13px/1 "Geist Mono",ui-monospace,monospace;box-shadow:0 30px 80px -30px #000}
.gv1-top{display:flex;justify-content:space-between;align-items:center;padding-bottom:14px;border-bottom:1px dashed rgba(244,243,238,.2);letter-spacing:.14em;text-transform:uppercase;color:#8E8D87;font-size:11px}
.gv1-top b{font-weight:400;color:#F4F3EE}.gv1-cur{display:inline-block;width:8px;height:12px;background:var(--gv-acc);margin-left:8px;vertical-align:-1px;animation:gv-blink 1s steps(1) infinite}
@keyframes gv-blink{50%{opacity:0}}
.gv1-row{display:grid;grid-template-columns:48px 56px minmax(0,1fr) auto;gap:14px;align-items:center;padding:12px 0;border-bottom:1px solid rgba(244,243,238,.08);color:#B3B2AC}
.gv1-row img{width:56px;height:36px;object-fit:cover;object-position:50% 0;display:block;clip-path:${notch(2)}}
.gv1-row b{font:400 16px/1.2 Outfit,sans-serif;color:#F4F3EE;display:block}.gv1-row small{font-size:11px;letter-spacing:.06em;color:#8E8D87}
.gv1-ok{font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:var(--gv-acc);white-space:nowrap}.gv1-ok::before{content:"";display:inline-block;width:6px;height:6px;background:var(--gv-acc);margin-right:7px;vertical-align:1px}
.gv1-foot{padding-top:12px;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:#8E8D87}
@media (max-width:809px){.gv1{display:flex;flex-direction:column;align-items:stretch;gap:26px;justify-content:center}.gv1-hl{zoom:1}.gv1 .gv1-h{font-size:21px}.gv1-l{gap:18px}.gv1-log{padding:14px 16px 12px}.gv1-row{grid-template-columns:40px minmax(0,1fr) auto;padding:9px 0}.gv1-row img{display:none}.gv1-row:nth-of-type(n+5){display:none}}`,
      html: () => `<div class="gv gv1"><div class="gv1-l"><span class="gv-k"><span class="gv-wide">Ginci Designs · </span>Product design studio</span>
<div class="gv1-hl" role="img" aria-label="Design that ships."></div>
<h1 class="gv-h1 gv1-h">We design products people trust with their money, their food and their work, and stay until they are live.</h1>${CTAS}</div>
<div class="gv1-log"><div class="gv1-top"><b>Ship log<span class="gv1-cur"></span></b><span>2023 to now</span></div>
${[["2026", "tranzakt", "Tranzakt Finance", "B2B payments suite"], ["2024", "9mobile", "9mobile (now T2)", "Telecom self-service"], ["2024", "contentscribe", "CreatorScribe", "AI tools for creators"], ["2023", "dado", "Dado Foods", "Food delivery, 3 cities"], ["2023", "nsia", "NSIA", "Agriculture supply chain"]]
  .map(([y, k, t, d]) => `<div class="gv1-row"><span>${y}</span><img alt="" src="${IMG(P[k][0], 256)}"><span><b>${t}</b><small>${d}</small></span><span class="gv1-ok">Shipped</span></div>`).join("")}
<div class="gv1-foot">5 products · 6+ years · every one shipped</div></div></div>` },
    // 2 · Product stage: the work is the hero; one product at a time on a stage of cubes
    2: { css: `
.gv2{display:grid;grid-template-columns:minmax(0,520px) minmax(0,1fr);gap:56px;align-items:center}
.gv2-l{display:flex;flex-direction:column;align-items:flex-start;gap:24px}
.gv2 .gv-h1{font-size:clamp(48px,4.6vw,70px)}
.gv2-st{position:relative;height:min(600px,74vh)}
.gv2-c{position:absolute;width:78%;aspect-ratio:16/10;padding:10px;background:#1B1B19;border:1px solid rgba(244,243,238,.18);clip-path:${notch(6)};box-shadow:0 40px 90px -40px #000}
.gv2-c img{width:100%;height:100%;object-fit:cover;display:block}
.gv2-c0{left:0;top:8%;z-index:3}.gv2-c1{left:14%;top:2%;z-index:2;opacity:.55;scale:.92}.gv2-c2{left:24%;top:-3%;z-index:1;opacity:.28;scale:.84}
.gv2-ped{position:absolute;left:0;right:6%;bottom:8%;height:18%;background-image:linear-gradient(rgba(244,243,238,.10) 1px,transparent 1px),linear-gradient(90deg,rgba(244,243,238,.10) 1px,transparent 1px);background-size:16px 16px;-webkit-mask:linear-gradient(#000,transparent);mask:linear-gradient(#000,transparent);transform:perspective(500px) rotateX(55deg);transform-origin:50% 0}
.gv2-cap{position:absolute;left:0;bottom:2%;display:flex;align-items:center;gap:16px}
.gv2-cap b{font:400 18px/1 Outfit,sans-serif}.gv2-dots{display:flex;gap:6px}.gv2-dots i{width:18px;height:4px;background:rgba(244,243,238,.25)}.gv2-dots i.on{background:var(--gv-acc)}
@media (max-width:809px){.gv2{display:flex;flex-direction:column;align-items:stretch;gap:22px}.gv2 .gv-h1{font-size:40px}.gv2-l{gap:16px}.gv2-st{height:300px}.gv2-c{width:86%;padding:6px}.gv2-cap{flex-wrap:wrap;gap:8px 12px}.gv2-cap b{font-size:15px}}`,
      html: () => `<div class="gv gv2"><div class="gv2-l"><span class="gv-k">Product design studio</span>
<h1 class="gv-h1">Products people trust, designed and shipped.</h1>
<p class="gv-lede">Fintech, food delivery, telecoms and AI tools. We take products from the first question to launch day.</p>${CTAS}</div>
<div class="gv2-st"><div class="gv2-ped"></div><div class="gv2-c gv2-c2"><img alt="" src="${IMG(P["9mobile"][0], 512)}"></div><div class="gv2-c gv2-c1"><img alt="" src="${IMG(P.dado[0], 512)}"></div><div class="gv2-c gv2-c0"><img alt="" src="${IMG(P.tranzakt[0])}"></div>
<div class="gv2-cap"><span class="gv-m">01 / 05</span><b>Tranzakt Finance</b><span class="gv-m">B2B payments · 2026</span><span class="gv2-dots"><i class="on"></i><i></i><i></i><i></i><i></i></span></div></div></div>` },
    // 3 · Portrait: a real photo of Gift, and the studio in his own words
    3: { css: `
.gv3{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,520px);gap:72px;align-items:center}
.gv3-l{display:flex;flex-direction:column;align-items:flex-start;gap:24px}
.gv3-hi{font-size:40px;line-height:1;color:var(--gv-acc)}
.gv3 .gv-h1{font-size:clamp(48px,4.8vw,74px);max-width:15ch}
.gv3-ph{position:relative;height:min(640px,76vh);clip-path:${notch(10)}}
.gv3-ph img{width:100%;height:100%;object-fit:cover;object-position:50% 25%;display:block;filter:grayscale(.15) contrast(1.05)}
.gv3-ph::after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 55%,rgba(10,10,9,.85))}
.gv3-cap{position:absolute;left:22px;right:22px;bottom:20px;z-index:1;display:flex;justify-content:space-between;align-items:flex-end}
.gv3-cap b{font:400 20px/1.1 Outfit,sans-serif}.gv3-px{position:absolute;right:-1px;top:-1px;width:84px;height:84px;background:conic-gradient(from 90deg at 50% 50%,#121211 0 25%,transparent 0 50%,#121211 0 75%,transparent 0) 0 0/28px 28px;opacity:.95}
.gv3-facts{display:flex;gap:28px;flex-wrap:wrap}.gv3-facts div{display:flex;flex-direction:column;gap:6px}.gv3-facts b{font:400 26px/1 Outfit,sans-serif}
@media (max-width:809px){.gv3{display:flex;flex-direction:column-reverse;align-items:stretch;gap:22px;justify-content:flex-end}.gv3-ph{height:300px}.gv3-hi{font-size:30px}.gv3 .gv-h1{font-size:36px}.gv3-l{gap:14px}.gv3-facts{gap:20px}.gv3-facts b{font-size:20px}}`,
      html: () => `<div class="gv gv3"><div class="gv3-l"><span class="gv-k">Hi, I'm Gift</span>
<h1 class="gv-h1">I design products people trust with their money.</h1>
<p class="gv-lede">Senior product designer, six years in. By day I design payments at Tranzakt; through Ginci Designs I help teams take an idea to a product that ships.</p>
<div class="gv3-facts"><div><b>6+</b><span class="gv-m">Years designing</span></div><div><b>5</b><span class="gv-m">Products shipped</span></div><div><b>Web + mobile</b><span class="gv-m">Every platform</span></div></div>${CTAS}</div>
<div class="gv3-ph"><img alt="Gift" src="${PHOTO}"><span class="gv3-px"></span><div class="gv3-cap"><b>Gift</b><span class="gv-m">Lead designer, Ginci Designs</span></div></div></div>` },
    // 4 · Money. Food. Work.: the promise in three words, each one opening onto the product behind it
    4: { css: `
.gv4{display:flex;flex-direction:column;justify-content:space-between;gap:28px}
.gv4-top{display:flex;justify-content:space-between;align-items:center}
.gv4-words{display:flex;flex-direction:column;gap:0;position:relative}
.gv4-w{display:grid;grid-template-columns:auto 1fr;align-items:center;gap:36px;padding:2px 0;border-bottom:1px solid rgba(244,243,238,.1)}
.gv4-w b{font:400 clamp(84px,10vw,150px)/.95 Outfit,sans-serif;letter-spacing:-.05em;color:rgba(244,243,238,.18);transition:color .3s}
.gv4-w.on b{color:#F4F3EE}.gv4-w .gv-m{justify-self:start;max-width:28ch}.gv4-w.on .gv-m{color:#F4F3EE}
.gv4-shot{position:absolute;right:0;top:50%;width:min(520px,38vw);aspect-ratio:16/10;translate:0 -50%;padding:10px;background:#1B1B19;border:1px solid rgba(244,243,238,.18);clip-path:${notch(6)};box-shadow:0 40px 80px -30px #000}
.gv4-shot img{width:100%;height:100%;object-fit:cover;object-position:50% 0;display:block}
.gv4-bot{display:flex;justify-content:space-between;align-items:flex-end;gap:32px}
@media (max-width:809px){.gv4{justify-content:center;gap:22px}.gv4-w{grid-template-columns:1fr;gap:4px;padding:6px 0}.gv4-w b{font-size:64px}.gv4-shot{position:relative;width:100%;top:auto;translate:none;margin-top:8px}.gv4-bot{flex-direction:column;align-items:stretch;gap:16px}.gv4-top .gv-m{display:none}}`,
      html: () => `<div class="gv gv4"><div class="gv4-top"><span class="gv-k"><span class="gv-wide">Ginci Designs · </span>Product design studio</span><span class="gv-m">Design that ships</span></div>
<div class="gv4-words"><div class="gv4-w on"><b>Money.</b><span class="gv-m">Tranzakt Finance · B2B payments, 2026</span></div>
<div class="gv4-w"><b>Food.</b><span class="gv-m">Dado Foods · Food delivery in 3 cities, 2023</span></div>
<div class="gv4-w"><b>Work.</b><span class="gv-m">CreatorScribe, 9mobile · AI tools and telecoms, 2024</span></div>
<div class="gv4-shot"><img alt="" src="${IMG(P.tranzakt[0])}"></div></div>
<div class="gv4-bot"><p class="gv-lede">People trust products with their money, their food and their work. We design those products, and we see them all the way to launch.</p>${CTAS}</div></div>` },
  }
  const cloneHand = (box) => { const h = [...document.querySelectorAll('[data-framer-name="Headline (hand-written)"]')].find((e) => e.offsetWidth); if (h && box) { const c = h.cloneNode(true); c.style.width = h.offsetWidth + "px"; c.style.height = h.offsetHeight + "px"; box.appendChild(c) } }
  window.GV = (n) => {
    document.querySelectorAll(".gv, #gv-css").forEach((e) => e.remove())
    const hero = [...document.querySelectorAll('[data-framer-name="01 Hero"]')].find((e) => e.offsetWidth); if (!hero) return
    const acc = getComputedStyle(document.documentElement).getPropertyValue("--g-acc").trim()
    const st = document.createElement("style"); st.id = "gv-css"; st.textContent = BASE + V[n].css + `.gv{--gv-acc:${acc ? `rgb(${acc})` : "#A8E6D9"}}`; document.head.appendChild(st)
    document.querySelectorAll("body *").forEach((e) => { if (e.children.length === 0 && /^(hover|tap) me$/i.test((e.textContent || "").trim())) { let t = e; for (let i = 0; i < 2 && t.parentElement && t.parentElement.children.length === 1; i++) t = t.parentElement; t.style.display = "none" } })
    hero.insertAdjacentHTML("beforeend", V[n].html()); cloneHand(hero.querySelector(".gv1-hl"))
  }
})()
