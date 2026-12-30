import profile from "../../profile.json"
// @ts-ignore bundled by Quartz
import topbar from "./scripts/topbar.inline"
import { pathToRoot, FullSlug, resolveRelative, simplifySlug } from "../util/path"
import { QuartzPluginData } from "../plugins/vfile"
import { byDateAndAlphabetical, PageList } from "./PageList"
import { QuartzComponent } from "./types"

const isEntry = (page: QuartzPluginData, folder: string) =>
  Boolean(page.slug?.startsWith(folder + "/") && page.slug !== folder + "/index")

export const BlogNavigation: QuartzComponent = ({ fileData }) => {
  const current = fileData.slug!
  const base = pathToRoot(current)
  return (
    <>
      <a class="brand" href={base}>
        <img width="36" height="36" src={base + "/" + profile.avatar} alt="" />
        {profile.name}
      </a>
      <nav class="site-links" aria-label="网站导航">
        {(
          [
            ["index", "首页"],
            ["posts/index", "文章"],
            ["series/index", "系列"],
          ] as const
        ).map(([slug, label]) => {
          const active =
            slug === "index" ? current === "index" : current.startsWith(slug.split("/")[0] + "/")
          return (
            <a
              href={resolveRelative(current, slug as FullSlug)}
              aria-current={active ? "page" : undefined}
            >
              {label}
            </a>
          )
        })}
      </nav>
    </>
  )
}
BlogNavigation.afterDOMLoaded = topbar

export const SiteFooter: QuartzComponent = ({ fileData }) => (
  <footer class="site-footer">
    <span>
      © {new Date().getFullYear()} {profile.name}
    </span>
    <a href={pathToRoot(fileData.slug!) + "/index.xml"} target="_blank" rel="noopener">
      RSS
    </a>
    <a href="https://github.com/Moskize91/blog.taozeyu.com">网站源码 ↗</a>
  </footer>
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
  const lists = readingLists(allFiles).slice(0, home ? 4 : undefined)
  const articles = allFiles.filter((page) => isEntry(page, "posts"))
  const heading = (title: string, folder: string, label: string) =>
    home && (
      <div class="section-heading">
        <h2>{title}</h2>
        <a href={resolveRelative(fileData.slug!, (folder + "/index") as FullSlug)}>全部{label} →</a>
      </div>
    )
  return (
    <div class="blog-index">
      {series && (!home || lists.length > 0) && (
        <section>
          {heading("系列", "series", "系列")}
          <div class="series-grid">
            {lists.length ? (
              lists.map(({ series, members }) => (
                <a class="series-card" href={resolveRelative(fileData.slug!, series.slug!)}>
                  <strong>{series.frontmatter?.title}</strong>
                  <span>{series.frontmatter?.description ?? series.description}</span>
                  <small>
                    {members.length} 篇文章 <span aria-hidden="true">→</span>
                  </small>
                </a>
              ))
            ) : (
              <p>暂无系列。</p>
            )}
          </div>
        </section>
      )}
      {posts && (!home || articles.length > 0) && (
        <section>
          {heading("最新文章", "posts", "文章")}
          {articles.length ? (
            <PageList
              {...props}
              allFiles={articles}
              sort={byDateAndAlphabetical(cfg)}
              limit={home ? 8 : undefined}
            />
          ) : (
            <p>暂无文章。</p>
          )}
        </section>
      )}
    </div>
  )
}

export const SeriesSidebar: QuartzComponent = ({ allFiles, fileData }) => {
  const current = fileData.slug!
  if (!isEntry(fileData, "posts")) return null
  return (
    <>
      {readingLists(allFiles).map(({ series, members }) => {
        const index = members.findIndex((f) => f.slug === current)
        if (index < 0) return null
        const start = Math.max(0, Math.min(index - 2, members.length - 5))
        const href = resolveRelative(current, series.slug!)
        return (
          <nav class="reading-list" aria-label={series.frontmatter?.title}>
            <a class="series-heading" href={href}>
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linejoin="round"
                stroke-linecap="round"
                aria-hidden="true"
              >
                <path d="M12 3 2 8l10 5 10-5zM2 12l10 5 10-5M2 16l10 5 10-5" />
              </svg>
              <strong>{series.frontmatter?.title}</strong>
              <small>
                {index + 1} / {members.length}
              </small>
            </a>
            <ol start={start + 1}>
              {members.slice(start, start + 5).map((f, i) => (
                <li>
                  <a
                    title={f.frontmatter?.title}
                    aria-current={f.slug === current ? "page" : undefined}
                    href={resolveRelative(current, f.slug!)}
                  >
                    <span aria-hidden="true">{String(start + i + 1).padStart(2, "0")}</span>
                    <span>{f.frontmatter?.title}</span>
                  </a>
                </li>
              ))}
            </ol>
            {members.length > 5 && (
              <a class="series-all" href={href}>
                查看全部 {members.length} 篇 →
              </a>
            )}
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
