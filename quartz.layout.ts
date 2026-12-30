import { Profile, Watch, WatchMenu } from "./quartz/components/Creator"
import { PageLayout, SharedLayout } from "./quartz/cfg"
import * as Component from "./quartz/components"
import {
  BlogIndex,
  SiteFooter,
  BlogNavigation,
  SeriesNavigation,
  SeriesSidebar,
} from "./quartz/components/Blog"

export const sharedPageComponents: SharedLayout = {
  head: Component.Head(),
  header: [BlogNavigation, WatchMenu, Component.Search(), Component.Darkmode()],
  afterBody: [BlogIndex, SeriesNavigation],
  footer: SiteFooter,
}

export const defaultContentPageLayout: PageLayout = {
  beforeBody: [
    Component.ConditionalRender({
      component: Profile,
      condition: ({ fileData }) => fileData.slug === "index",
    }),
    Component.ConditionalRender({
      component: Component.ArticleTitle(),
      condition: ({ fileData }) => fileData.slug !== "index",
    }),
    Component.ConditionalRender({
      component: Component.ContentMeta({ showReadingTime: true, showComma: false }),
      condition: ({ fileData }) =>
        Boolean(fileData.slug?.startsWith("posts/") && fileData.slug !== "posts/index"),
    }),
    Watch,
  ],
  left: [],
  right: [
    Watch,
    Component.DesktopOnly(Component.TableOfContents()),
    SeriesSidebar,
    Component.Backlinks(),
  ],
}

export const defaultListPageLayout: PageLayout = {
  beforeBody: [Component.ArticleTitle()],
  left: [],
  right: [],
}
