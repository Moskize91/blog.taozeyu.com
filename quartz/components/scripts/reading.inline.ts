import { computePosition, offset, flip, shift, autoUpdate } from "@floating-ui/dom"

document.addEventListener("nav", () => {
  const article = document.querySelector<HTMLElement>("article.prose")
  if (!article) return
  const controller = new AbortController()
  const { signal } = controller
  const compact = matchMedia("(max-width: 760px), (hover: none)")
  const reduced = matchMedia("(prefers-reduced-motion: reduce)")
  const dialog = document.createElement("dialog")
  const preview = document.createElement("aside")
  preview.className = "note-preview"
  preview.hidden = true
  document.body.append(dialog, preview)
  let stop: (() => void) | undefined
  let hideTimer = 0
  function hide() {
    clearTimeout(hideTimer)
    stop?.()
    stop = undefined
    preview.hidden = true
    preview.replaceChildren()
  }
  function scheduleHide() {
    clearTimeout(hideTimer)
    hideTimer = window.setTimeout(hide, 220)
  }
  preview.onmouseenter = () => clearTimeout(hideTimer)
  preview.onmouseleave = scheduleHide
  preview.addEventListener("focusin", () => clearTimeout(hideTimer))
  preview.addEventListener("focusout", scheduleHide)
  document.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape") {
        hide()
        if (dialog.open) dialog.close()
      }
    },
    { signal },
  )

  function showModal(kind: string, label: string, content: HTMLElement) {
    hide()
    dialog.className = "reading-modal " + kind
    dialog.setAttribute("aria-label", label)
    const close = document.createElement("button")
    close.className = "reading-close"
    close.setAttribute("aria-label", "关闭")
    close.onclick = () => dialog.close()
    dialog.replaceChildren(close, content)
    dialog.showModal()
  }
  dialog.onclick = (e) => {
    if (e.target === dialog) dialog.close()
  }
  dialog.onclose = () => dialog.replaceChildren()
  function noteCopy(note: HTMLElement, ref: HTMLElement) {
    const copy = document.createElement("div")
    const title = document.createElement("strong")
    title.textContent = "注释 " + ref.textContent
    copy.append(title, ...Array.from(note.childNodes, (n) => n.cloneNode(true)))
    copy.querySelectorAll("[data-footnote-backref]").forEach((el) => el.remove())
    copy.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"))
    return copy
  }
  for (const button of article.querySelectorAll<HTMLButtonElement>(".enlarge")) {
    button.addEventListener(
      "click",
      () => {
        const image = button.querySelector("img")!.cloneNode() as HTMLImageElement
        image.removeAttribute("width")
        image.removeAttribute("height")
        image.loading = "eager"
        image.onclick = () => dialog.close()
        showModal("image-view", "查看大图", image)
      },
      { signal },
    )
  }
  for (const link of article.querySelectorAll<HTMLAnchorElement>(
    "[data-footnote-ref],[data-footnote-backref]",
  )) {
    const target = document.getElementById(decodeURIComponent(link.hash.slice(1)))
    if (!target) continue
    const back = link.hasAttribute("data-footnote-backref")
    if (!back) {
      const show = () => {
        if (compact.matches || dialog.open) return
        hide()
        preview.append(noteCopy(target, link))
        preview.hidden = false
        stop = autoUpdate(link, preview, async () => {
          const { x, y } = await computePosition(link, preview, {
            strategy: "fixed",
            placement: "top",
            middleware: [offset(8), flip(), shift({ padding: 12 })],
          })
          Object.assign(preview.style, { left: x + "px", top: y + "px" })
        })
      }
      link.addEventListener("mouseenter", show, { signal })
      link.addEventListener(
        "focus",
        () => {
          if (link.matches(":focus-visible")) show()
        },
        { signal },
      )
      link.addEventListener("mouseleave", scheduleHide, { signal })
      link.addEventListener("blur", scheduleHide, { signal })
    }
    link.addEventListener(
      "click",
      (e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
        e.preventDefault()
        hide()
        if (!back && compact.matches) {
          showModal("note-sheet", "注释 " + link.textContent, noteCopy(target, link))
          return
        }
        history.pushState(null, "", link.hash)
        if (!back) target.tabIndex = -1
        target.focus({ preventScroll: true })
        hide()
        target.scrollIntoView({ block: "center", behavior: reduced.matches ? "instant" : "smooth" })
        target.animate(
          [{ backgroundColor: "var(--highlight)" }, { backgroundColor: "transparent" }],
          { delay: reduced.matches ? 0 : 400, duration: 1600, fill: "backwards" },
        )
      },
      { signal },
    )
  }
  window.addCleanup(() => {
    controller.abort()
    hide()
    dialog.close()
    dialog.remove()
    preview.remove()
  })
})
