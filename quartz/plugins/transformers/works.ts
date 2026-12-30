import type { Root } from "mdast"
import { visit } from "unist-util-visit"
import { toString } from "mdast-util-to-string"
import { QuartzTransformerPlugin } from "../types"

type Work = { url: string; title: string }

declare module "vfile" {
  interface DataMap {
    works?: Work[]
  }
}

// GFM parses bare URLs and authored Markdown links into the same link nodes.
export function extractWorks(tree: Root) {
  const works: Work[] = []
  tree.children = tree.children.filter((block) => {
    if (block.type !== "blockquote" || !/^\[!works\](?:\s|$)/i.test(toString(block.children[0])))
      return true
    const start = works.length
    visit(block, "link", (link) => {
      if (!URL.canParse(link.url) || !/^https?:\/\//i.test(link.url)) return
      const label = toString(link).trim()
      works.push({ url: link.url, title: label === link.url ? "" : label })
    })
    return works.length === start
  })
  return works
}

export const Works: QuartzTransformerPlugin = () => ({
  name: "Works",
  markdownPlugins() {
    return [
      () => (tree: Root, file) => {
        file.data.works = extractWorks(tree)
      },
    ]
  },
})
