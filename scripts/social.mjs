import { openSync } from "fontkit"
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import sharp from "sharp"
import profile from "../profile.json" with { type: "json" }

// Draw glyph outlines so CI needs neither system fonts nor a font service.
const dir = "node_modules/@fontsource/noto-sans-sc/files"
const files = readdirSync(dir)
  .filter((name) => name.includes("-700-normal"))
  .sort((a, b) => Number(b.endsWith("normal.woff2")) - Number(a.endsWith("normal.woff2")))
const fonts = new Map()
const cache = new Map()
function glyph(char) {
  if (cache.has(char)) return cache.get(char)
  const code = char.codePointAt(0)
  for (const file of files) {
    if (!fonts.has(file)) fonts.set(file, openSync(join(dir, file)))
    const font = fonts.get(file)
    if (!font.hasGlyphForCodePoint(code)) continue
    const g = font.glyphForCodePoint(code)
    const value = {
      path: g.path.toSVG(),
      width: g.advanceWidth / font.unitsPerEm,
      units: font.unitsPerEm,
    }
    cache.set(char, value)
    return value
  }
  console.warn("Missing preview glyph", char)
  return glyph("·")
}

const width = (text, size) => Array.from(text).reduce((w, c) => w + size * glyph(c).width, 0)
function label(text, x, y, size, color) {
  return Array.from(text, (c) => {
    const g = glyph(c)
    const scale = size / g.units
    const path = `<path fill="${color}" transform="translate(${x} ${y}) scale(${scale} -${scale})" d="${g.path}"/>`
    x += size * g.width
    return path
  }).join("")
}

function lines(text, size, max, limit) {
  if (limit > 1 && width(text, size) > max) {
    const pairs = Array.from(text.matchAll(/[？！：。，；]/g), (m) => [
      text.slice(0, m.index + 1),
      text.slice(m.index + 1).trim(),
    ]).filter((pair) => pair.every((line) => width(line, size) <= max))
    const longest = (pair) => Math.max(...pair.map((line) => width(line, size)))
    if (pairs.length) return pairs.sort((a, b) => longest(a) - longest(b))[0]
  }
  const rows = [""]
  for (const char of text) {
    let i = rows.length - 1
    if (width(rows[i] + char, size) > max) {
      if (rows.length === limit) {
        while (width(rows[i] + "…", size) > max) rows[i] = Array.from(rows[i]).slice(0, -1).join("")
        rows[i] += "…"
        break
      }
      const move = /[，。、？！：；）》]/.test(char) ? Array.from(rows[i]).pop() : ""
      if (move) rows[i] = rows[i].slice(0, -move.length)
      rows.push(move)
      i++
    }
    rows[i] += char
  }
  return rows
}

export async function generateSocial() {
  const root = new URL(process.env.BLOG_BASE_URL || "https://blog.taozeyu.com")
  root.pathname = root.pathname.replace(/\/?$/, "/")
  writeFileSync(
    "public/robots.txt",
    `User-agent: *\nAllow: /\n\nSitemap: ${root.href}sitemap.xml\n`,
  )
  const avatar = await sharp(join("quartz", profile.avatar)).resize(180, 180).png().toBuffer()
  const pages = Object.values(JSON.parse(readFileSync("public/static/contentIndex.json", "utf8")))
  const series = pages.filter((p) => p.slug.startsWith("series/") && p.slug !== "series/index")
  for (const { slug, title } of pages) {
    const home = slug === "index"
    const topic = series.find((s) => s.links.includes(slug))
    const heading = home ? "开源、AI 与创业，偶尔聊聊历史和科学。" : title
    const size = [76, 70, 64, 60].find((n) => lines(heading, n, 1040, 3).length <= 2) ?? 60
    const rows = lines(heading, size, 1040, 3)
    const sub = topic
      ? "系列  /  " + topic.title
      : home
        ? profile.role
        : slug.startsWith("series/")
          ? "写作系列"
          : "文章"
    const ink = "#292420",
      red = "#cf381c"
    const svg = `<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
      <rect width="1200" height="630" fill="#fffbf6"/>
      <circle cx="1120" cy="-48" r="184" fill="#ffe5d5"/>
      <circle cx="1120" cy="-48" r="133" fill="#ff5837"/>
      <clipPath id="avatar"><circle cx="120" cy="103" r="45"/></clipPath>
      <image x="75" y="58" width="90" height="90" clip-path="url(#avatar)" href="data:image/png;base64,${avatar.toString("base64")}"/>
      ${label(profile.name, 188, 119, 43, ink)}
      ${rows.map((line, i) => label(line, 72, 348 + (i - (rows.length - 1) / 2) * size * 1.32, size, ink)).join("")}
      <path d="M76 500H1124" stroke="#e4d7cb" stroke-width="2"/>
      ${label(lines(sub, 30, 680, 1)[0], 76, 569, 30, red)}
      ${label(root.hostname, 1124 - width(root.hostname, 28), 569, 28, "#776760")}
    </svg>`
    const target = join("public/social", slug + ".png")
    mkdirSync(dirname(target), { recursive: true })
    await sharp(Buffer.from(svg)).png().toFile(target)
  }
}
