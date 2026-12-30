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
  const home = fileData.slug === "index"
  const base = pathToRoot(fileData.slug!)
  return (
    <section class={home ? "creator full" : "creator compact"}>
      <a class="identity" href={base}>
        {profile.avatar ? (
          <img alt="" src={base + "/" + profile.avatar} />
        ) : (
          <span class="initial" aria-hidden="true">
            C
          </span>
        )}
        {home ? <h1>{profile.name}</h1> : <strong>{profile.name}</strong>}
      </a>
      {home && profile.bio && <p>{profile.bio}</p>}
      <nav class="socials" aria-label="社交平台">
        {profile.socials.map((url) => {
          const name = platform(url)?.name ?? new URL(url).hostname
          return (
            <a href={url} aria-label={name} title={name} target="_blank" rel="noopener noreferrer">
              <Logo url={url} />
              {home && <span>{name}</span>}
            </a>
          )
        })}
      </nav>
    </section>
  )
}

export const RelatedWorks: QuartzComponent = ({ fileData }) => {
  if (!fileData.works?.length) return null
  return (
    <section class="related-works">
      <h2>相关作品</h2>
      <div>
        {fileData.works.map(({ url, title }) => {
          const site = platform(url)
          const name = site?.name ?? new URL(url).hostname
          return (
            <a href={url} target="_blank" rel="noopener noreferrer">
              <span class="work-logo" data-platform={name}>
                <Logo url={url} />
              </span>
              <span>
                {title || "在" + name + (site?.video ? "观看" : "查看")}
                {title && <small>{name}</small>}
              </span>
              <span aria-hidden="true">↗</span>
            </a>
          )
        })}
      </div>
    </section>
  )
}
