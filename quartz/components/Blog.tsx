import { FullSlug, resolveRelative, simplifySlug } from "../util/path"
import { QuartzPluginData } from "../plugins/vfile"
import { byDateAndAlphabetical, PageList } from "./PageList"
import { QuartzComponent } from "./types"

const isEntry = (page: QuartzPluginData, folder: string) =>
  Boolean(page.slug?.startsWith(folder + "/") && page.slug !== folder + "/index")

export const BlogNavigation: QuartzComponent = ({ fileData }) => (
  <nav class="blog-nav" aria-label="网站导航">
    {(
      [
        ["posts/index", "文章"],
        ["series/index", "系列"],
      ] as const
    ).map(([slug, title]) => (
      <a class="internal" href={resolveRelative(fileData.slug!, slug as FullSlug)}>
        {title}
      </a>
    ))}
  </nav>
)

function readingLists(files: QuartzPluginData[]) {
  const posts = new Map(
    files.filter((f) => isEntry(f, "posts")).map((f) => [simplifySlug(f.slug!), f]),
  )
  return files
    .filter((f) => isEntry(f, "series"))
    .map((series) => {
      const members = (series.links ?? []).flatMap((slug) => {
        const post = posts.get(slug)
        return post ? [post] : []
      })
      const updated = Math.max(0, ...members.map((p) => p.dates?.published.getTime() ?? 0))
      return { series, members, updated }
    })
    .sort((a, b) => b.updated - a.updated)
}

export const BlogIndex: QuartzComponent = (props) => {
  const { cfg, fileData, allFiles } = props
  const home = fileData.slug === "index"
  const posts = home || fileData.slug === "posts/index"
  const series = home || fileData.slug === "series/index"
  if (!posts && !series) return null
  const lists = readingLists(allFiles)
  return (
    <div class="blog-index">
      {posts && (
        <section>
          {home && <h2>最新文章</h2>}
          {allFiles.some((page) => isEntry(page, "posts")) ? (
            <PageList
              {...props}
              allFiles={allFiles.filter((page) => isEntry(page, "posts"))}
              sort={byDateAndAlphabetical(cfg)}
              limit={home ? 8 : undefined}
            />
          ) : (
            <p>暂无文章。</p>
          )}
          {home && (
            <a class="internal" href={resolveRelative(fileData.slug!, "posts/index" as FullSlug)}>
              全部文章 →
            </a>
          )}
        </section>
      )}
      {series && (
        <section>
          {home && <h2>系列</h2>}
          {lists.length ? (
            lists.map(({ series, members }) => (
              <a class="series-card internal" href={resolveRelative(fileData.slug!, series.slug!)}>
                <strong>{series.frontmatter?.title}</strong>
                <span>{series.frontmatter?.description ?? series.description}</span>
                <small>{members.length} 篇文章　→</small>
              </a>
            ))
          ) : (
            <p>暂无系列。</p>
          )}
        </section>
      )}
    </div>
  )
}

export const SeriesSidebar: QuartzComponent = ({ allFiles, fileData }) => {
  const current = fileData.slug!
  return (
    <>
      {readingLists(allFiles).map(({ series, members }) => {
        if (series.slug !== current && !members.some((f) => f.slug === current)) return null
        return (
          <nav class="reading-list" aria-label="系列目录">
            <a class="internal" href={resolveRelative(current, series.slug!)}>
              {series.frontmatter?.title}
            </a>
            <ol>
              {members.map((f) => (
                <li>
                  <a
                    class="internal"
                    aria-current={f.slug === current ? "page" : undefined}
                    href={resolveRelative(current, f.slug!)}
                  >
                    {f.frontmatter?.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )
      })}
    </>
  )
}

export const SeriesNavigation: QuartzComponent = ({ allFiles, fileData }) => {
  if (!isEntry(fileData, "posts")) return null
  const current = fileData.slug!
  const link = (f: QuartzPluginData, prefix = "", suffix = "") => (
    <a class="internal" href={resolveRelative(current, f.slug!)}>
      {prefix}
      {f.frontmatter?.title}
      {suffix}
    </a>
  )
  return (
    <div class="series-navigation">
      {readingLists(allFiles).map(({ series, members }) => {
        const index = members.findIndex((f) => f.slug === current)
        if (index < 0) return null
        return (
          <section>
            <h2>
              {link(series)}{" "}
              <small>
                {index + 1} / {members.length}
              </small>
            </h2>
            <nav class="blog-nav" aria-label="系列文章">
              {index > 0 && link(members[index - 1], "← ")}
              {index + 1 < members.length && link(members[index + 1], "", " →")}
            </nav>
          </section>
        )
      })}
    </div>
  )
}
