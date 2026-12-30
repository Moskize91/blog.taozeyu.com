import type { Element, ElementContent, Root } from "hast"
import { visit } from "unist-util-visit"
import type { QuartzTransformerPlugin } from "../types"
// @ts-ignore bundled by Quartz
import reading from "../../components/scripts/reading.inline"

const element = (
  tagName: string,
  children: ElementContent[],
  properties: Element["properties"] = {},
): Element => ({ type: "element", tagName, properties, children })

export function prepareReading(tree: Root) {
  visit(tree, "element", (node) => {
    const props = node.properties
    if (node.tagName === "p") {
      const [img, ...refs] = node.children
      if (
        img?.type !== "element" ||
        img.tagName !== "img" ||
        !refs.every((r) => r.type === "element" && r.tagName === "sup")
      )
        return
      const { alt, width } = img.properties
      node.tagName = "figure"
      props.className = ["reading-figure"]
      if (/^\d+$/.test(String(width))) props.style = "width:" + width + "px"
      node.children = [
        element("button", [img], {
          type: "button",
          className: ["enlarge"],
          ariaLabel: "放大图片" + (alt ? "：" + alt : ""),
        }),
      ]
      if (alt || refs.length)
        node.children.push(
          element("figcaption", [{ type: "text", value: String(alt || "") }, ...refs]),
        )
    }
    if (node.tagName === "h2" && props.id === "footnote-label") {
      props.className = ["note-heading"]
      node.children = [{ type: "text", value: "注释" }]
    }
    if (node.tagName !== "a") return
    const back = props.dataFootnoteBackref != null
    if (back || props.dataFootnoteRef != null) {
      props.dataNoPopover = "true"
      props.dataRouterIgnore = "true"
    }
    if (back) {
      props.ariaLabel = "返回原文"
      props.title = "返回原文"
      node.children = [
        element("svg", [element("path", [], { d: "M9 5 3 11l6 6M4 11h10a6 6 0 0 1 6 6v2" })], {
          ariaHidden: "true",
          width: 17,
          height: 17,
          viewBox: "0 0 24 24",
          fill: "none",
          stroke: "currentColor",
          strokeWidth: 1.8,
          strokeLinecap: "round",
          strokeLinejoin: "round",
        }),
      ]
    }
  })
}

export const Reading: QuartzTransformerPlugin = () => ({
  name: "Reading",
  htmlPlugins: () => [() => prepareReading],
  externalResources: () => ({
    js: [{ script: reading, loadTime: "afterDOMReady", contentType: "inline" }],
  }),
})
