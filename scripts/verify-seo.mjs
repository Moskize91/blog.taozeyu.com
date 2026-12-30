import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"
import sharp from "sharp"

const read = (path) => readFileSync("public/" + path, "utf8")
test("built pages agree with sitemap, linked data and share cards", async () => {
  const urls = Array.from(read("sitemap.xml").matchAll(/<loc>(.*?)<\/loc>/g), (match) => match[1])
  const root = read("robots.txt").match(/Sitemap: (.*)sitemap.xml/)[1]
  assert.ok(urls.includes(root))
  for (const url of urls) {
    assert.ok(url.startsWith(root))
    const slug = url.slice(root.length) + (url.endsWith("/") ? "index" : "")
    const html = read(slug + ".html")
    assert.ok(html.includes('rel="canonical" href="' + url + '"'), url)
    assert.ok(html.includes('property="og:url" content="' + url + '"'))
    const graph = JSON.parse(
      html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1],
    )["@graph"]
    const page = graph.find((item) => item.headline)
    assert.equal(page.url, url)
    assert.ok(page.description.trim())
    assert.ok(
      graph.some((item) => item["@id"] === page.author["@id"] && item["@type"] === "Person"),
    )
    if (slug.startsWith("posts/") && slug !== "posts/index") {
      assert.equal(page["@type"], "BlogPosting")
      assert.ok(Number.isFinite(Date.parse(page.datePublished)))
    }
    assert.equal(page.image, root + "social/" + slug + ".png")
    assert.ok(html.includes('property="og:image" content="' + page.image + '"'))
    const meta = await sharp("public/social/" + slug + ".png").metadata()
    assert.deepEqual([meta.width, meta.height], [1200, 630])
  }
  assert.match(read("404.html"), /name="robots" content="noindex"/)
})
