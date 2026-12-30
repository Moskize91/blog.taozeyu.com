import { Reading } from "./quartz/plugins/transformers/reading"
import profile from "./profile.json"
import { Works } from "./quartz/plugins/transformers/works"
import { sand, sandDark, tomato, tomatoDark } from "@radix-ui/colors"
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
          light: sand.sand1,
          lightgray: sand.sand6,
          gray: sand.sand8,
          darkgray: sand.sand11,
          dark: sand.sand12,
          secondary: tomato.tomato11,
          tertiary: tomato.tomato10,
          highlight: tomato.tomato3,
          textHighlight: "#fff23688",
        },
        darkMode: {
          light: sandDark.sand1,
          lightgray: sandDark.sand6,
          gray: sandDark.sand8,
          darkgray: sandDark.sand11,
          dark: sandDark.sand12,
          secondary: tomatoDark.tomato11,
          tertiary: tomatoDark.tomato10,
          highlight: tomatoDark.tomato3,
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
      Plugin.CrawlLinks({ markdownLinkResolution: "shortest", openLinksInNewTab: true }),
      Reading(),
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
