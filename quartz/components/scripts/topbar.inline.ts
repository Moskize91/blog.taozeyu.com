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
