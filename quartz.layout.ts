import { PageLayout, SharedLayout } from "./quartz/cfg"
import * as Component from "./quartz/components"
import { BlogIndex, BlogNavigation, SeriesNavigation } from "./quartz/components/Blog"

export const sharedPageComponents: SharedLayout = {
  head: Component.Head(),
  header: [],
  afterBody: [BlogIndex, SeriesNavigation],
  footer: Component.Footer({ links: {} }),
}

const left = [
  Component.PageTitle(),
  BlogNavigation,
  Component.Flex({
    components: [
      { Component: Component.Search(), grow: true },
      { Component: Component.Darkmode() },
    ],
  }),
]

export const defaultContentPageLayout: PageLayout = {
  beforeBody: [
    Component.ArticleTitle(),
    Component.ConditionalRender({
      component: Component.ContentMeta({ showReadingTime: false }),
      condition: ({ fileData }) =>
        Boolean(fileData.slug?.startsWith("posts/") && fileData.slug !== "posts/index"),
    }),
    Component.TagList(),
  ],
  left,
  right: [Component.DesktopOnly(Component.TableOfContents()), Component.Backlinks()],
}

export const defaultListPageLayout: PageLayout = {
  beforeBody: [Component.ArticleTitle()],
  left,
  right: [],
}
