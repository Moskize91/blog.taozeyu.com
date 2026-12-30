import profile from "../../profile.json"
import { i18n } from "../i18n"
import { FullSlug, simplifySlug, joinSegments, pathToRoot } from "../util/path"
import { CSSResourceToStyleElement, JSResourceToScriptElement } from "../util/resources"
import { googleFontHref, googleFontSubsetHref } from "../util/theme"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { unescapeHTML } from "../util/escape"

export default (() => {
  const Head: QuartzComponent = ({ cfg, fileData, externalResources }: QuartzComponentProps) => {
    const slug = fileData.slug!
    const home = slug === "index"
    const missing = slug === "404"
    const post = slug.startsWith("posts/") && slug !== "posts/index"
    const headline = String(fileData.frontmatter?.title ?? i18n(cfg.locale).propertyDefaults.title)
    const title = home ? profile.name : headline + " · " + profile.name
    const summaries: Record<string, string> = {
      index: profile.bio,
      "posts/index":
        "按时间浏览 Cookcoco 的文章，阅读关于开源、AI、创业、历史和科学的分享，或直接观看视频版。",
      "series/index":
        "按主题浏览 Cookcoco 的写作系列，从系列导读开始，按推荐顺序阅读文章或观看视频。",
    }
    const description =
      summaries[slug] ||
      fileData.frontmatter?.socialDescription ||
      fileData.frontmatter?.description ||
      unescapeHTML(fileData.description?.trim() || headline)

    const { css, js, additionalHead } = externalResources

    const url = new URL(`https://${cfg.baseUrl ?? "example.com"}`)
    const path = url.pathname as FullSlug
    const baseDir = fileData.slug === "404" ? path : pathToRoot(fileData.slug!)
    const iconPath = joinSegments(baseDir, profile.avatar)

    const root = url.href.replace(/\/?$/, "/")
    const socialUrl = home || missing ? root : root + simplifySlug(slug)
    const image = root + "social/" + (missing ? "index" : slug) + ".png"
    const date = fileData.frontmatter?.published
    const published = post
      ? typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date)
        ? date + "T00:00:00+08:00"
        : fileData.dates?.published?.toISOString()
      : undefined
    const author = {
      "@type": "Person",
      "@id": root + "#author",
      name: profile.name,
      alternateName: "Moskize91",
      url: root,
      image: root + profile.avatar,
      sameAs: profile.socials,
      description: profile.bio,
    }
    const website = {
      "@type": "WebSite",
      "@id": root + "#website",
      name: profile.name,
      url: root,
      inLanguage: cfg.locale,
      publisher: { "@id": author["@id"] },
    }
    const page = {
      "@type": post ? "BlogPosting" : slug.endsWith("/index") ? "CollectionPage" : "WebPage",
      name: headline,
      headline,
      url: socialUrl,
      description,
      image,
      datePublished: published,
      author: { "@id": author["@id"] },
      isPartOf: { "@id": website["@id"] },
      inLanguage: cfg.locale,
    }
    const schema = JSON.stringify({
      "@context": "https://schema.org",
      "@graph": [author, website, page],
    }).replace(/</g, "\\u003c")

    return (
      <head>
        <title>{title}</title>
        <meta charSet="utf-8" />
        {cfg.theme.cdnCaching && cfg.theme.fontOrigin === "googleFonts" && (
          <>
            <link rel="preconnect" href="https://fonts.googleapis.com" />
            <link rel="preconnect" href="https://fonts.gstatic.com" />
            <link rel="stylesheet" href={googleFontHref(cfg.theme)} />
            {cfg.theme.typography.title && (
              <link rel="stylesheet" href={googleFontSubsetHref(cfg.theme, cfg.pageTitle)} />
            )}
          </>
        )}
        <link rel="preconnect" href="https://cdnjs.cloudflare.com" crossOrigin="anonymous" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />

        {missing ? (
          <meta name="robots" content="noindex" />
        ) : (
          <>
            <link rel="canonical" href={socialUrl} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schema }} />
          </>
        )}
        <meta property="og:site_name" content={profile.name} />
        <meta property="og:title" content={title} />
        <meta property="og:type" content={post ? "article" : "website"} />
        {published && <meta property="article:published_time" content={published} />}
        <meta property="og:url" content={socialUrl} />
        <meta property="og:description" content={description} />
        <meta property="og:image" content={image} />
        <meta property="og:image:type" content="image/png" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content={title} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content={image} />
        <meta name="twitter:image:alt" content={title} />
        <link rel="icon" href={iconPath} />
        <meta name="description" content={description} />
        <meta name="generator" content="Quartz" />

        {css.map((resource) => CSSResourceToStyleElement(resource, true))}
        {js
          .filter((resource) => resource.loadTime === "beforeDOMReady")
          .map((res) => JSResourceToScriptElement(res, true))}
        {additionalHead.map((resource) => {
          if (typeof resource === "function") {
            return resource(fileData)
          } else {
            return resource
          }
        })}
      </head>
    )
  }

  return Head
}) satisfies QuartzComponentConstructor
