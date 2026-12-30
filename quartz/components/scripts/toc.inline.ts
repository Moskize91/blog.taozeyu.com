document.addEventListener("nav", () => {
  const toc = document.querySelector<HTMLElement>(".sidebar .toc")
  const button = toc?.querySelector<HTMLButtonElement>(".toc-header")
  const list = toc?.querySelector<HTMLElement>(".toc-content")
  if (!list || !button) return
  const entries = Array.from(list.querySelectorAll<HTMLAnchorElement>("a[data-for]")).flatMap(
    (link) => {
      const heading = document.getElementById(link.dataset.for!)
      return heading ? [{ link, heading }] : []
    },
  )
  if (!entries.length) return
  let current: HTMLAnchorElement | undefined
  const update = () => {
    const threshold = 110
    let active = entries[0].link
    for (const { heading, link } of entries) {
      if (heading.getBoundingClientRect().top > threshold) break
      active = link
    }
    if (
      window.scrollY > 0 &&
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
    )
      active = entries[entries.length - 1].link
    if (active === current) return
    current?.removeAttribute("aria-current")
    current = active
    active.setAttribute("aria-current", "location")
    const box = list.getBoundingClientRect()
    const rect = active.getBoundingClientRect()
    if (rect.top < box.top || rect.bottom > box.bottom)
      list.scrollTop += rect.top - box.top - box.height / 2
  }
  const refresh = () => {
    current = undefined
    update()
  }
  const toggle = () => {
    const collapsed = button.classList.toggle("collapsed")
    button.setAttribute("aria-expanded", String(!collapsed))
    list.hidden = collapsed
    list.classList.toggle("collapsed", collapsed)
    current = undefined
    update()
  }
  list.hidden = button.classList.contains("collapsed")
  button.addEventListener("click", toggle)
  window.addEventListener("scroll", update, { passive: true })
  window.addEventListener("resize", refresh)
  update()
  window.addCleanup(() => {
    button.removeEventListener("click", toggle)
    window.removeEventListener("scroll", update)
    window.removeEventListener("resize", refresh)
  })
})
