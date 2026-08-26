import { Controller } from "@hotwired/stimulus"

const MODAL_ID = "bke-file-preview-modal"
const TEXT_PREVIEW_LIMIT = 200_000

const IMAGE_EXTS = new Set(["png", "jpg", "jpeg", "gif", "webp", "svg", "bmp", "ico"])
const VIDEO_EXTS = new Set(["mp4", "webm", "ogg", "mov", "m4v"])
const AUDIO_EXTS = new Set(["mp3", "wav", "m4a", "aac", "flac", "oga"])
const TEXT_EXTS = new Set(["txt", "md", "csv", "json", "xml", "log", "yml", "yaml", "html", "htm"])
const SHEET_EXTS = new Set(["xlsx", "xls"])
const DOCX_EXTS = new Set(["docx"])

let officeLoader = null
let previewToken = 0

export default class extends Controller {
  static values = {
    viewLabel: { type: String, default: "查看" },
    downloadLabel: { type: String, default: "下载" },
    closeLabel: { type: String, default: "关闭" },
    loadingLabel: { type: String, default: "正在加载预览…" },
    unsupportedLabel: { type: String, default: "此格式无法在浏览器中预览" },
    unsupportedHint: { type: String, default: "请下载后使用对应软件打开。" },
    officeHint: { type: String, default: "在线预览仅供快速浏览，复杂排版、图表与宏可能无法完整显示。" },
    loadError: { type: String, default: "预览加载失败，请下载后查看。" },
    truncatedLabel: { type: String, default: "内容过长，仅显示前部分。" },
    officeScriptUrl: { type: String, default: "" }
  }

  connect() {
    this.element.querySelectorAll("div[data-type='file'].bke-file").forEach((card) => {
      this.enhanceCard(card)
    })
  }

  preview(event) {
    event.preventDefault()
    const href = event.params.href
    const name = event.params.name || ""
    const type = event.params.type || ""
    if (!this.isAllowedAssetUrl(href)) return

    const kind = this.resolveKind(type, name)
    const downloadHref = href
    const inlineHref = this.toInlineUrl(href)
    const dialog = this.ensureModal()
    previewToken += 1
    const token = previewToken
    this.setModalChrome(dialog, name, downloadHref)
    this.renderPreview(dialog, { kind, name, inlineHref, downloadHref, token })
    dialog.showModal()
  }

  enhanceCard(card) {
    if (card.dataset.bkeFileEnhanced === "true") return

    const nameWrap = card.querySelector("[bke-file-name]")
    const link = nameWrap?.querySelector("a[href]")
    if (!link) {
      card.dataset.bkeFileEnhanced = "true"
      return
    }

    const href = link.getAttribute("href") || ""
    const name = (link.textContent || "").trim()
    const damType = card.getAttribute("bke-dam-type") || ""

    const filename = document.createElement("span")
    filename.className = "break-all font-medium"
    filename.textContent = name
    link.replaceWith(filename)

    const actions = document.createElement("div")
    actions.className = "bke-file-actions flex shrink-0 flex-wrap items-center gap-2"

    const allowed = this.isAllowedAssetUrl(href)

    const viewBtn = document.createElement("button")
    viewBtn.type = "button"
    viewBtn.className = "btn btn-sm"
    viewBtn.textContent = this.viewLabelValue
    viewBtn.dataset.action = "click->bke-file-actions#preview"
    viewBtn.dataset.bkeFileActionsHrefParam = href
    viewBtn.dataset.bkeFileActionsNameParam = name
    viewBtn.dataset.bkeFileActionsTypeParam = damType
    if (!allowed) viewBtn.disabled = true

    const downloadA = document.createElement("a")
    downloadA.className = "btn btn-outline btn-sm"
    downloadA.href = href
    downloadA.setAttribute("download", name || "true")
    downloadA.dataset.turbo = "false"
    downloadA.textContent = this.downloadLabelValue

    actions.append(viewBtn, downloadA)

    const layout = card.querySelector("[bke-file-layout]")
    const content = card.querySelector("[bke-file-content]")
    if (layout && content) {
      layout.classList.add("flex", "w-full", "items-center", "gap-3")
      content.classList.add("min-w-0", "flex-1")
      content.after(actions)
    } else {
      card.append(actions)
    }

    card.dataset.bkeFileEnhanced = "true"
  }

  resolveKind(damType, filename) {
    const ext = this.extensionOf(filename)
    const token = String(damType || "").toLowerCase().replace(/^\./, "")
    const key = token && token !== "file" ? token : ext

    if (key === "pdf" || ext === "pdf") return "pdf"
    if (IMAGE_EXTS.has(key) || IMAGE_EXTS.has(ext)) return "image"
    if (key === "video" || VIDEO_EXTS.has(key) || VIDEO_EXTS.has(ext)) return "video"
    if (key === "audio" || AUDIO_EXTS.has(key) || AUDIO_EXTS.has(ext)) return "audio"
    if (TEXT_EXTS.has(key) || TEXT_EXTS.has(ext)) return "text"
    if (SHEET_EXTS.has(key) || SHEET_EXTS.has(ext) || key === "excel") return "spreadsheet"
    if (DOCX_EXTS.has(key) || DOCX_EXTS.has(ext) || (key === "word" && ext === "docx")) return "docx"
    return "unsupported"
  }

  extensionOf(filename) {
    const match = String(filename || "").match(/\.([a-z0-9]+)$/i)
    return match ? match[1].toLowerCase() : ""
  }

  isAllowedAssetUrl(href) {
    if (!href) return false
    try {
      const url = new URL(href, window.location.origin)
      if (url.origin !== window.location.origin) return false
      return url.pathname.includes("/-/dam/assets/")
    } catch {
      return false
    }
  }

  toInlineUrl(href) {
    const url = new URL(href, window.location.origin)
    if (url.searchParams.get("disposition") === "attachment") {
      url.searchParams.set("disposition", "inline")
    } else if (!url.searchParams.has("disposition")) {
      url.searchParams.set("disposition", "inline")
    }
    return `${url.pathname}${url.search}`
  }

  ensureModal() {
    let dialog = document.getElementById(MODAL_ID)
    if (dialog) return dialog

    dialog = document.createElement("dialog")
    dialog.id = MODAL_ID
    dialog.className = "modal"
    dialog.innerHTML = `
      <div class="modal-box flex h-[80vh] w-11/12 max-w-6xl flex-col p-0">
        <div class="flex items-center justify-between gap-3 border-b border-base-300 px-4 py-3">
          <h3 class="min-w-0 flex-1 truncate text-base font-semibold" data-bke-preview="title"></h3>
          <div class="flex shrink-0 items-center gap-2">
            <a class="btn btn-sm" data-bke-preview="download" data-turbo="false">${this.escapeHtml(this.downloadLabelValue)}</a>
            <form method="dialog">
              <button type="submit" class="btn btn-circle btn-ghost btn-sm" aria-label="${this.escapeHtml(this.closeLabelValue)}">
                <i class="ri-close-line text-lg" aria-hidden="true"></i>
              </button>
            </form>
          </div>
        </div>
        <div class="min-h-0 flex-1 overflow-auto p-4" data-bke-preview="body"></div>
      </div>
      <form method="dialog" class="modal-backdrop">
        <button type="submit">${this.escapeHtml(this.closeLabelValue)}</button>
      </form>
    `
    dialog.addEventListener("close", () => {
      previewToken += 1
      this.cleanupModal(dialog)
    })
    document.body.append(dialog)
    return dialog
  }

  setModalChrome(dialog, name, downloadHref) {
    const title = dialog.querySelector("[data-bke-preview='title']")
    const download = dialog.querySelector("[data-bke-preview='download']")
    if (title) title.textContent = name
    if (download) {
      download.href = downloadHref
      download.hidden = !downloadHref
      if (name) download.setAttribute("download", name)
      else download.setAttribute("download", "")
    }
  }

  cleanupModal(dialog) {
    const body = dialog.querySelector("[data-bke-preview='body']")
    if (!body) return
    body.querySelectorAll("video, audio").forEach((el) => {
      el.pause()
      el.removeAttribute("src")
      el.load()
    })
    body.replaceChildren()
  }

  renderPreview(dialog, { kind, name, inlineHref, downloadHref, token }) {
    const body = dialog.querySelector("[data-bke-preview='body']")
    if (!body) return
    this.cleanupModal(dialog)

    switch (kind) {
      case "pdf":
        this.renderIframe(body, inlineHref, name)
        break
      case "image":
        this.renderImage(body, inlineHref, name)
        break
      case "video":
        this.renderMedia(body, "video", inlineHref)
        break
      case "audio":
        this.renderMedia(body, "audio", inlineHref)
        break
      case "text":
        this.renderText(body, inlineHref, token)
        break
      case "spreadsheet":
        this.renderSpreadsheet(body, inlineHref, downloadHref, token)
        break
      case "docx":
        this.renderDocx(body, inlineHref, downloadHref, token)
        break
      default:
        this.renderUnsupported(body, downloadHref)
    }
  }

  renderIframe(body, src, title) {
    const frame = document.createElement("iframe")
    frame.className = "h-full min-h-[60vh] w-full rounded-box border border-base-300 bg-base-100"
    frame.src = src
    frame.title = title || ""
    body.replaceChildren(frame)
  }

  renderImage(body, src, alt) {
    const img = document.createElement("img")
    img.src = src
    img.alt = alt || ""
    img.className = "mx-auto max-h-full max-w-full object-contain"
    body.replaceChildren(img)
  }

  renderMedia(body, tag, src) {
    const el = document.createElement(tag)
    el.src = src
    el.controls = true
    el.className = tag === "video"
      ? "mx-auto max-h-full w-full max-w-full"
      : "w-full"
    el.setAttribute("controlslist", "nodownload")
    body.replaceChildren(el)
  }

  async renderText(body, src, token) {
    this.showLoading(body)
    try {
      const response = await fetch(src, { credentials: "same-origin" })
      if (!response.ok) throw new Error("text fetch failed")
      let text = await response.text()
      if (token !== previewToken) return
      let truncated = false
      if (text.length > TEXT_PREVIEW_LIMIT) {
        text = text.slice(0, TEXT_PREVIEW_LIMIT)
        truncated = true
      }
      const pre = document.createElement("pre")
      pre.className = "whitespace-pre-wrap break-words rounded-box bg-base-200 p-4 text-sm"
      pre.textContent = text
      body.replaceChildren(pre)
      if (truncated) {
        const note = document.createElement("p")
        note.className = "mt-3 text-sm text-base-content/60"
        note.textContent = this.truncatedLabelValue
        body.append(note)
      }
    } catch {
      if (token !== previewToken) return
      this.renderIframe(body, src, "")
    }
  }

  async renderSpreadsheet(body, src, downloadHref, token) {
    this.showLoading(body)
    try {
      const api = await this.loadOfficePreview()
      const buffer = await this.fetchBuffer(src)
      if (token !== previewToken) return
      const workbook = api.XLSX.read(buffer, { type: "array" })
      const names = workbook.SheetNames || []
      if (!names.length) throw new Error("empty workbook")

      const wrap = document.createElement("div")
      wrap.className = "flex h-full min-h-0 flex-col gap-3"

      wrap.append(this.officeHintAlert())

      const area = document.createElement("div")
      area.className = "min-h-0 flex-1 overflow-auto"

      const paint = (sheetName) => {
        area.replaceChildren()
        const html = api.XLSX.utils.sheet_to_html(workbook.Sheets[sheetName] || {}, { id: "bke-sheet-preview" })
        area.innerHTML = html
        const table = area.querySelector("table")
        if (table) table.className = "table table-zebra table-sm"
      }

      if (names.length > 1) {
        const select = document.createElement("select")
        select.className = "select select-sm w-full max-w-xs"
        names.forEach((sheetName) => {
          const option = document.createElement("option")
          option.value = sheetName
          option.textContent = sheetName
          select.append(option)
        })
        select.addEventListener("change", () => paint(select.value))
        wrap.append(select)
      }

      wrap.append(area)
      if (token !== previewToken) return
      body.replaceChildren(wrap)
      paint(names[0])
    } catch {
      if (token !== previewToken) return
      this.renderLoadError(body, downloadHref)
    }
  }

  async renderDocx(body, src, downloadHref, token) {
    this.showLoading(body)
    try {
      const api = await this.loadOfficePreview()
      const buffer = await this.fetchBuffer(src)
      if (token !== previewToken) return
      const result = await api.mammoth.convertToHtml({ arrayBuffer: buffer })
      if (token !== previewToken) return
      const wrap = document.createElement("div")
      wrap.className = "flex h-full min-h-0 flex-col gap-3"
      wrap.append(this.officeHintAlert())
      const article = document.createElement("div")
      article.className = "bke-file-preview-doc min-h-0 flex-1 overflow-auto text-sm leading-relaxed [&_img]:max-w-full [&_p]:mb-3 [&_table]:table [&_table]:table-sm"
      article.innerHTML = result.value || ""
      wrap.append(article)
      body.replaceChildren(wrap)
    } catch {
      if (token !== previewToken) return
      this.renderLoadError(body, downloadHref)
    }
  }

  renderUnsupported(body, downloadHref) {
    body.replaceChildren(this.fallbackAlert(this.unsupportedLabelValue, this.unsupportedHintValue, downloadHref))
  }

  renderLoadError(body, downloadHref) {
    body.replaceChildren(this.fallbackAlert(this.loadErrorValue, this.unsupportedHintValue, downloadHref))
  }

  officeHintAlert() {
    const el = document.createElement("div")
    el.role = "alert"
    el.className = "alert alert-info alert-soft text-sm"
    el.textContent = this.officeHintValue
    return el
  }

  fallbackAlert(title, hint, downloadHref) {
    const wrap = document.createElement("div")
    wrap.className = "flex h-full flex-col items-center justify-center gap-4 py-10 text-center"

    const alert = document.createElement("div")
    alert.role = "alert"
    alert.className = "alert alert-warning max-w-lg text-left"
    const inner = document.createElement("div")
    const heading = document.createElement("h4")
    heading.className = "font-semibold"
    heading.textContent = title
    const p = document.createElement("p")
    p.className = "text-sm opacity-80"
    p.textContent = hint
    inner.append(heading, p)
    alert.append(inner)

    wrap.append(alert)
    if (downloadHref) {
      const a = document.createElement("a")
      a.className = "btn"
      a.href = downloadHref
      a.setAttribute("download", "")
      a.dataset.turbo = "false"
      a.textContent = this.downloadLabelValue
      wrap.append(a)
    }
    return wrap
  }

  showLoading(body) {
    const wrap = document.createElement("div")
    wrap.className = "flex h-full min-h-[40vh] flex-col items-center justify-center gap-3"
    const spinner = document.createElement("span")
    spinner.className = "loading loading-spinner loading-lg text-primary"
    const label = document.createElement("p")
    label.className = "text-sm text-base-content/70"
    label.textContent = this.loadingLabelValue
    wrap.append(spinner, label)
    body.replaceChildren(wrap)
  }

  async fetchBuffer(src) {
    const response = await fetch(src, { credentials: "same-origin" })
    if (!response.ok) throw new Error("asset fetch failed")
    return response.arrayBuffer()
  }

  loadOfficePreview() {
    if (window.BkeOfficePreview?.XLSX && window.BkeOfficePreview?.mammoth?.convertToHtml) {
      return Promise.resolve(window.BkeOfficePreview)
    }
    if (officeLoader) return officeLoader

    const src = this.officeScriptUrlValue
    if (!src) return Promise.reject(new Error("missing office script"))

    officeLoader = new Promise((resolve, reject) => {
      const script = document.createElement("script")
      script.src = src
      script.async = true
      script.onload = () => {
        if (window.BkeOfficePreview?.XLSX && window.BkeOfficePreview?.mammoth?.convertToHtml) {
          resolve(window.BkeOfficePreview)
        } else {
          officeLoader = null
          reject(new Error("office preview global missing"))
        }
      }
      script.onerror = () => {
        officeLoader = null
        reject(new Error("office script failed"))
      }
      document.head.append(script)
    })
    return officeLoader
  }

  escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
  }
}
