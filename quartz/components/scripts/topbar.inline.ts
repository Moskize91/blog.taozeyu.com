document.addEventListener("nav", () => {
  const bar = document.querySelector<HTMLElement>(".site-bar")
  if (!bar) return
  let anchor = Math.max(0, window.scrollY)
  const track = () => {
    const y = Math.max(0, window.scrollY)
    if (y < 90 || bar.querySelector(".search-container.active")) {
      bar.classList.remove("retracted")
    } else {
      if (Math.abs(y - anchor) < 10) return
      bar.classList.toggle("retracted", y > anchor)
    }
    anchor = y
  }
  window.addEventListener("scroll", track, { passive: true })
  window.addCleanup(() => window.removeEventListener("scroll", track))
})

document.addEventListener("nav", () => {
  const inline = document.querySelector<HTMLElement>(".page-header .watch")
  const menu = document.querySelector<HTMLElement>(".watch-menu")
  if (!menu || !inline) return
  const close = () => menu.removeAttribute("open")
  const track = () => {
    const past = inline.getBoundingClientRect().bottom < 0
    menu.classList.toggle("available", past)
    if (!past || window.innerWidth >= 1100) close()
  }
  const outside = (e: Event) => {
    if (!menu.contains(e.target as Node)) close()
  }
  const escape = (e: KeyboardEvent) => {
    if (e.key === "Escape" && menu.hasAttribute("open")) {
      close()
      menu.querySelector("summary")?.focus()
    }
  }
  document.addEventListener("click", outside)
  document.addEventListener("focusin", outside)
  document.addEventListener("keydown", escape)
  window.addEventListener("scroll", track, { passive: true })
  window.addEventListener("resize", track)
  track()
  window.addCleanup(() => {
    document.removeEventListener("click", outside)
    document.removeEventListener("focusin", outside)
    document.removeEventListener("keydown", escape)
    window.removeEventListener("scroll", track)
    window.removeEventListener("resize", track)
  })
})
