import profile from "./profile.json"
import { Works } from "./quartz/plugins/transformers/works"
import { mauve, mauveDark, plum, plumDark } from "@radix-ui/colors"
import { QuartzConfig } from "./quartz/cfg"
import * as Plugin from "./quartz/plugins"

/**
 * Quartz 4 Configuration
 *
 * See https://quartz.jzhao.xyz/configuration for more information.
 */
const config: QuartzConfig = {
  configuration: {
    pageTitle: profile.name,
    pageTitleSuffix: "",
    enableSPA: true,
    enablePopovers: true,
    analytics: null,
    locale: "zh-CN",
    baseUrl: process.env.BLOG_BASE_URL?.replace(/^https?:\/\/|\/+$/g, "") || "blog.taozeyu.com",
    ignorePatterns: [".state.json", ".gitkeep", ".obsidian"],
    defaultDateType: "published",
    theme: {
      fontOrigin: "googleFonts",
      cdnCaching: true,
      typography: {
        header: "Schibsted Grotesk",
        body: "Source Sans Pro",
        code: "IBM Plex Mono",
      },
      colors: {
        lightMode: {
          light: mauve.mauve1,
          lightgray: mauve.mauve6,
          gray: mauve.mauve8,
          darkgray: mauve.mauve11,
          dark: mauve.mauve12,
          secondary: plum.plum11,
          tertiary: plum.plum10,
          highlight: plum.plum3,
          textHighlight: "#fff23688",
        },
        darkMode: {
          light: mauveDark.mauve1,
          lightgray: mauveDark.mauve6,
          gray: mauveDark.mauve8,
          darkgray: mauveDark.mauve11,
          dark: mauveDark.mauve12,
          secondary: plumDark.plum11,
          tertiary: plumDark.plum10,
          highlight: plumDark.plum3,
          textHighlight: "#b3aa0288",
        },
      },
    },
  },
  plugins: {
    transformers: [
      Plugin.FrontMatter(),
      Plugin.CreatedModifiedDate({
        priority: ["frontmatter"],
      }),
      Plugin.SyntaxHighlighting({
        theme: {
          light: "github-light",
          dark: "github-dark",
        },
        keepBackground: false,
      }),
      Works(),
      Plugin.ObsidianFlavoredMarkdown({ enableInHtmlEmbed: false }),
      Plugin.GitHubFlavoredMarkdown(),
      Plugin.TableOfContents(),
      Plugin.CrawlLinks({ markdownLinkResolution: "shortest" }),
      Plugin.Description(),
      Plugin.Latex({ renderEngine: "katex" }),
    ],
    filters: [Plugin.RemoveDrafts()],
    emitters: [
      Plugin.AliasRedirects(),
      Plugin.ComponentResources(),
      Plugin.ContentPage(),
      Plugin.ContentIndex({
        enableSiteMap: true,
        enableRSS: true,
      }),
      Plugin.Assets(),
      Plugin.Static(),
      Plugin.Favicon(),
      Plugin.NotFoundPage(),
    ],
  },
}

export default config
