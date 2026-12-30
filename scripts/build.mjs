import profile from "../profile.json" with { type: "json" }
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { spawnSync } from "node:child_process"
import { tmpdir } from "node:os"
import { join } from "node:path"

const directory = mkdtempSync(join(tmpdir(), "taozeyu-blog-"))
try {
  cpSync(process.env.BLOG_CONTENT_DIR ?? "content", directory, { recursive: true })
  for (const [path, title] of [
    ["index.md", profile.name],
    ["posts/index.md", "文章"],
    ["series/index.md", "系列"],
  ]) {
    const target = join(directory, path)
    mkdirSync(join(target, ".."), { recursive: true })
    writeFileSync(target, `---\ntitle: ${title}\n---\n`)
  }
  const result = spawnSync(
    process.execPath,
    ["quartz/bootstrap-cli.mjs", "build", "-d", directory],
    { stdio: "inherit" },
  )
  if (result.error) throw result.error
  process.exitCode = result.status ?? 1
  if (result.status === 0) {
    const { generateSocial } = await import("./social.mjs")
    await generateSocial()
    await import("./verify-seo.mjs")
    await import("./verify-reading.mjs")
  }
} finally {
  rmSync(directory, { recursive: true, force: true })
}
