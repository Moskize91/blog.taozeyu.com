import test from "node:test"
import assert from "node:assert/strict"
import { unified } from "unified"
import parse from "remark-parse"
import gfm from "remark-gfm"
import { extractWorks } from "./works"

test("works: preserve source order across callouts without changing prose or code", () => {
  const tree = unified()
    .use(parse)
    .use(gfm)
    .parse(
      [
        "> [!works]",
        "> - https://www.bilibili.com/video/BVexample/",
        "> - [视频](https://www.douyin.com/video/123)",
        "",
        "> [!note] hello",
        "> https://example.org/",
        "",
        "> [!works] 相关作品",
        "> https://x.com/example",
        "",
        "    > [!works] https://example.com",
      ].join("\n"),
    )
  assert.deepEqual(extractWorks(tree), [
    { url: "https://www.bilibili.com/video/BVexample/", title: "" },
    { url: "https://www.douyin.com/video/123", title: "视频" },
    { url: "https://x.com/example", title: "" },
  ])
  assert.deepEqual(
    tree.children.map((b) => b.type),
    ["blockquote", "code"],
  )
})
