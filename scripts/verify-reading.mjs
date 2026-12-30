import { readFileSync } from "node:fs"
import assert from "node:assert/strict"
import test from "node:test"
import { unified } from "unified"
import raw from "rehype-raw"
import { visit } from "unist-util-visit"
import { toString } from "hast-util-to-string"

test("article links, figure captions and footnotes", () => {
  const index = JSON.parse(readFileSync("public/static/contentIndex.json", "utf8"))
  const processor = unified().use(raw)
  const site = new URL(process.env.BLOG_BASE_URL || "https://blog.taozeyu.com")
  for (const { slug } of Object.values(index)) {
    const value = readFileSync("public/" + slug + ".html", "utf8")
    const tree = processor.runSync({ type: "root", children: [{ type: "raw", value }] })
    const ids = new Set()
    const anchors = []
    visit(tree, "element", (el) => {
      if (el.properties.id) ids.add(el.properties.id)
      if (el.tagName !== "article") return
      visit(el, "element", (node) => {
        const p = node.properties
        if (node.tagName === "figure" && p.className?.includes("reading-figure")) {
          const img = node.children[0].children[0]
          assert.equal(img.tagName, "img")
          if (img.properties.alt) {
            const caption = node.children[1]
            assert.equal(caption?.tagName, "figcaption")
            assert.ok(toString(caption).startsWith(img.properties.alt))
          }
        }
        if (node.tagName !== "a" || !p.href) return
        const url = new URL(p.href, site)
        if (/^https?:$/.test(url.protocol) && url.hostname !== site.hostname) {
          assert.equal(p.target, "_blank", slug)
          assert.ok(p.rel?.includes("noopener"), slug)
        }
        if (p.dataFootnoteBackref != null || p.dataFootnoteRef != null) {
          anchors.push(decodeURIComponent(url.hash.slice(1)))
          assert.notEqual(p.target, "_blank")
          if (p.dataFootnoteBackref != null) assert.equal(node.children[0].tagName, "svg")
        }
      })
    })
    for (const id of anchors) assert.ok(ids.has(id), slug + " missing " + id)
  }
})
