import { visit } from "unist-util-visit"
import type { Element, Root } from "hast"
import type { Components } from "hast-util-to-jsx-runtime"
import { WatchLinks } from "../Creator"
import { ComponentChildren } from "preact"
import { htmlToJsx } from "../../util/jsx"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "../types"

// A series may also cite posts inline. Enhance only standalone reading entries.
function seriesLinks({
  fileData,
  tree,
  allFiles,
}: QuartzComponentProps): Components["a"] | undefined {
  if (!fileData.slug?.startsWith("series/")) return
  const posts = new Map(
    allFiles
      .filter((f) => f.slug?.startsWith("posts/") && f.slug !== "posts/index")
      .map((f) => [String(f.slug), f]),
  )
  const order = new Map(
    Array.from(new Set(fileData.links ?? []))
      .filter((slug) => posts.has(slug))
      .map((slug, i) => [String(slug), i + 1]),
  )
  const rows = new WeakSet<Element>()
  visit(tree as Root, "element", (node, i, parent) => {
    if (
      node.tagName !== "a" ||
      i === undefined ||
      parent?.type !== "element" ||
      !["p", "li"].includes(parent.tagName)
    )
      return
    const before = parent.children[i - 1],
      after = parent.children[i + 1]
    const starts =
      !before ||
      (before.type === "element" && before.tagName === "br") ||
      (before.type === "text" && /(?:^|\n)[ \t]*$/.test(before.value))
    const ends =
      !after ||
      (after.type === "element" && after.tagName === "br") ||
      (after.type === "text" && /^[ \t]*(?:\n|$)/.test(after.value))
    if (starts && ends) rows.add(node)
  })
  return ({ node, ...props }) => {
    const slug = String(node?.properties["data-slug"])
    const post = posts.get(slug)
    if (!node || !post || !rows.has(node)) return <a {...props} />
    const position = order.get(slug)
    return (
      <span class="series-row">
        {position && <span class="series-no">{String(position).padStart(2, "0")}</span>}
        <a {...props} />
        <WatchLinks works={post.works} icons />
      </span>
    )
  }
}

const Content: QuartzComponent = (props) => {
  const { fileData, tree } = props
  const content = htmlToJsx(fileData.filePath!, tree, seriesLinks(props)) as ComponentChildren
  const classes: string[] = fileData.frontmatter?.cssclasses ?? []
  const classString = ["popover-hint", "prose", ...classes].join(" ")
  return <article class={classString}>{content}</article>
}

export default (() => Content) satisfies QuartzComponentConstructor
