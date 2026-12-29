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
        ["series/index", "专题"],
        ["tags/index", "标签"],
      ] as const
    ).map(([slug, title]) => (
      <a class="internal" href={resolveRelative(fileData.slug!, slug as FullSlug)}>
        {title}
      </a>
    ))}
  </nav>
)

export const BlogIndex: QuartzComponent = (props) => {
  const { cfg, fileData, allFiles } = props
  const home = fileData.slug === "index"
  const posts = home || fileData.slug === "posts/index"
  const series = home || fileData.slug === "series/index"
  if (!posts && !series) return null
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
          {home && <h2>专题</h2>}
          {allFiles.some((page) => isEntry(page, "series")) ? (
            <PageList {...props} allFiles={allFiles.filter((page) => isEntry(page, "series"))} />
          ) : (
            <p>暂无专题。</p>
          )}
        </section>
      )}
    </div>
  )
}

export const SeriesNavigation: QuartzComponent = ({ allFiles, fileData }) => {
  if (!isEntry(fileData, "posts")) return null
  const current = simplifySlug(fileData.slug!)
  const titles = new Map(
    allFiles.map((page) => [simplifySlug(page.slug!), page.frontmatter?.title]),
  )
  const link = (slug: FullSlug, label?: string) => (
    <a class="internal" href={resolveRelative(fileData.slug!, slug)}>
      {label ?? titles.get(simplifySlug(slug))}
    </a>
  )
  return (
    <div class="series-navigation">
      {allFiles
        .filter((page) => isEntry(page, "series"))
        .map((series) => {
          const posts = (series.links ?? []).filter(
            (slug) => slug.startsWith("posts/") && titles.has(slug),
          )
          const index = posts.indexOf(current)
          if (index < 0) return null
          return (
            <section>
              <h2>{link(series.slug!)}</h2>
              <nav class="blog-nav" aria-label="专题文章">
                {index > 0 &&
                  link(
                    posts[index - 1] as unknown as FullSlug,
                    "← " + titles.get(posts[index - 1]),
                  )}
                {index + 1 < posts.length &&
                  link(
                    posts[index + 1] as unknown as FullSlug,
                    titles.get(posts[index + 1]) + " →",
                  )}
              </nav>
            </section>
          )
        })}
    </div>
  )
}
