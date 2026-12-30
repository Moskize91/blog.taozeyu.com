import {
  siGithub,
  siX,
  siTiktok,
  siXiaohongshu,
  siBilibili,
  siYoutube,
  siWechat,
} from "simple-icons"
import profile from "../../profile.json"
import { pathToRoot } from "../util/path"
import { QuartzComponent } from "./types"

const platforms = [
  { domains: ["github.com"], name: "GitHub", icon: siGithub },
  { domains: ["x.com", "twitter.com"], name: "X", icon: siX },
  { domains: ["bilibili.com", "b23.tv"], name: "哔哩哔哩", icon: siBilibili, video: true },
  { domains: ["xiaohongshu.com", "xhslink.com"], name: "小红书", icon: siXiaohongshu },
  { domains: ["douyin.com", "iesdouyin.com"], name: "抖音", icon: siTiktok, video: true },
  { domains: ["youtube.com", "youtu.be"], name: "YouTube", icon: siYoutube, video: true },
  { domains: ["mp.weixin.qq.com"], name: "微信公众号", icon: siWechat },
]

function platform(url: string) {
  const host = new URL(url).hostname
  return platforms.find((p) =>
    p.domains.some((domain) => host === domain || host.endsWith("." + domain)),
  )
}
function Logo({ url }: { url: string }) {
  const item = platform(url)
  return item ? (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
      <path d={item.icon.path} />
    </svg>
  ) : (
    <span aria-hidden="true">↗</span>
  )
}

export const Profile: QuartzComponent = ({ fileData }) => {
  const base = pathToRoot(fileData.slug!)
  return (
    <section class="creator">
      <div class="identity">
        <img alt="" src={base + "/" + profile.avatar} width="94" height="94" />
        <div>
          <h1>{profile.name}</h1>
          <div class="byline">
            {profile.role}
            <span>{profile.location}</span>
          </div>
        </div>
      </div>
      <p>{profile.bio}</p>
      <nav class="socials" aria-label="社交平台">
        {profile.socials.map((url) => {
          const name = platform(url)?.name ?? new URL(url).hostname
          return (
            <a href={url} aria-label={name} title={name} target="_blank" rel="noopener noreferrer">
              <Logo url={url} />
              <span>{name}</span>
            </a>
          )
        })}
      </nav>
    </section>
  )
}

type Works = NonNullable<import("../plugins/vfile").QuartzPluginData["works"]>

function Play() {
  return (
    <svg class="play" width="17" height="17" viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="9" fill="currentColor" />
      <path fill="var(--light)" d="M8 5.8v8.4l6-4.2z" />
    </svg>
  )
}

export function WatchLinks({ works, icons = false }: { works?: Works; icons?: boolean }) {
  if (!works?.length) return null
  return (
    <span class={icons ? "watch-links icons" : "watch-links"}>
      {works.map(({ url, title }) => {
        const site = platform(url)
        const name = site?.name ?? new URL(url).hostname
        const label =
          (site?.video ? "在" + name + "观看" : "前往" + name) + (title ? " · " + title : "")
        return (
          <a
            href={url}
            data-platform={name}
            title={label}
            aria-label={label}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Logo url={url} />
            {!icons && <span>{name === "哔哩哔哩" ? "B站" : name}</span>}
          </a>
        )
      })}
    </span>
  )
}

const watchLabel = (works: Works) =>
  works.every((w) => platform(w.url)?.video) ? "视频版" : "其他平台"
export const Watch: QuartzComponent = ({ fileData }) => {
  const works = fileData.works
  if (!works?.length || !fileData.slug?.startsWith("posts/")) return null
  return (
    <div class="watch">
      <strong>
        <Play />
        {watchLabel(works)}
      </strong>
      <WatchLinks works={works} />
    </div>
  )
}

export const WatchMenu: QuartzComponent = ({ fileData }) => {
  const works = fileData.works
  if (!works?.length || !fileData.slug?.startsWith("posts/")) return null
  const label = (
    <>
      <Play />
      {watchLabel(works)}
    </>
  )
  if (works.length === 1)
    return (
      <a class="watch-menu" href={works[0].url} target="_blank" rel="noopener noreferrer">
        {label}
      </a>
    )
  return (
    <details class="watch-menu">
      <summary>
        {label}
        <span aria-hidden="true">⌄</span>
      </summary>
      <WatchLinks works={works} />
    </details>
  )
}
