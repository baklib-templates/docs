import { Controller } from "@hotwired/stimulus";
import { buildUrl } from "../utils/index.js";

/**
 * 顶栏搜索。搜索范围的唯一信源是 modal 自身的 data-scope-path：
 * modal 渲染在 #main-content-frame 内，Turbo 切页时随正文一起重渲染，
 * 因此不需要任何跨页同步逻辑。首页渲染出的 data-scope-path 为空 = 全站搜索。
 */
export default class extends Controller {
  static targets = [
    "input",
    "metaKeyEl",
    "modal",
    "modalInput",
    "resultsScroll",
    "previewFrame",
    "hotSection",
    "aiSection",
    "aiLink",
    "searchIcon",
    "searchAll",
    "scopeBadge",
  ];
  static values = {
    searchUrl: String,
    previewUrl: String,
    askAiMessageTemplate: String,
    debounceMs: { type: Number, default: 220 },
  };

  connect() {
    this._onDocKeydown = (event) => this.#onDocKeydown(event);
    document.addEventListener("keydown", this._onDocKeydown);

    this.debounceTimer = null;
    this.selectedIndex = null;
    this.#syncMetaKeyLabel();
  }

  disconnect() {
    document.removeEventListener("keydown", this._onDocKeydown);
    this.#clearDebounce();
  }

  modalTargetConnected(el) {
    this._onDialogClose = () => {
      setTimeout(() => this.#resetModalState(), 200);
    };
    el.addEventListener("close", this._onDialogClose);
  }

  modalTargetDisconnected(el) {
    if (this._onDialogClose) el.removeEventListener("close", this._onDialogClose);
  }

  previewFrameTargetConnected(el) {
    this._onPreviewFrameLoad = (event) => {
      if (event.target === el) this.#afterPreviewFrameLoad();
    };
    el.addEventListener("turbo:frame-load", this._onPreviewFrameLoad);
    this._onPreviewMouseOver = (event) => this.#onPreviewMouseOver(event);
    el.addEventListener("mouseover", this._onPreviewMouseOver);
  }

  previewFrameTargetDisconnected(el) {
    if (this._onPreviewFrameLoad) el.removeEventListener("turbo:frame-load", this._onPreviewFrameLoad);
    if (this._onPreviewMouseOver) el.removeEventListener("mouseover", this._onPreviewMouseOver);
  }

  /** 搜索范围：仅取自当前 modal 的 data-scope-path，空串表示全站 */
  #scopePath() {
    if (!this.hasModalTarget) return "";
    return (this.modalTarget.dataset.scopePath || "").trim();
  }

  openModal(event) {
    event?.preventDefault();
    if (!this.hasModalTarget) return;
    this.#clearDebounce();
    this.#clearPreviewFrame();
    this.selectedIndex = null;
    if (this.hasResultsScrollTarget) this.resultsScrollTarget.scrollTop = 0;
    this.modalTarget.showModal();
    this.#syncSearchPanelsVisibility();
    this.#updateAiLink();
    this.#syncSearchAllHref();
    requestAnimationFrame(() => this.modalInputTarget?.focus());
  }

  #previewQueryParams(q) {
    const scope = this.#scopePath();
    return scope ? { q, parent: scope } : { q };
  }

  closeModal() {
    if (!this.hasModalTarget) return;
    if (this.modalTarget.open) this.modalTarget.close();
  }

  #resetModalState() {
    this.#clearDebounce();
    if (this.hasModalInputTarget) this.modalInputTarget.value = "";
    this.selectedIndex = null;
    this.#syncSearchPanelsVisibility();
    this.#updateAiLink();
    this.#syncSearchAllHref();
  }

  #clearPreviewFrame() {
    if (!this.hasPreviewFrameTarget) return;
    this.previewFrameTarget.removeAttribute("src");
    this.previewFrameTarget.innerHTML = "";
  }

  onModalInput() {
    this.#syncSearchPanelsVisibility();
    this.#debouncedLoadPreview();
    this.#updateAiLink();
    this.#syncSearchAllHref();
  }

  searchAll(event) {
    event?.preventDefault();
    const url = this.#searchAllUrl();
    if (!url) return;
    this.#visitUrl(url);
  }

  /** 清除栏目范围 badge → 当前会话内改为全站搜索 */
  clearScope(event) {
    event?.preventDefault();
    event?.stopPropagation();
    if (!this.hasModalTarget) return;

    this.modalTarget.dataset.scopePath = "";
    if (this.hasScopeBadgeTarget) this.scopeBadgeTarget.remove();

    const q = (this.modalInputTarget?.value || "").trim();
    if (q) {
      this.#loadPreview();
    } else {
      this.#clearPreviewFrame();
      this.selectedIndex = null;
      this.#syncSearchPanelsVisibility();
    }
    this.#syncSearchAllHref();
    requestAnimationFrame(() => this.modalInputTarget?.focus());
  }

  onModalKeydown(event) {
    if (event.key === "Enter") {
      const href = this.#selectedHref();
      if (href) {
        event.preventDefault();
        this.#visitUrl(href);
        return;
      }
      const q = (this.modalInputTarget?.value || "").trim();
      if (q) {
        event.preventDefault();
        this.searchAll();
      }
      return;
    }

    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;

    const n = this.previewFrameTarget?.querySelectorAll("[data-search-item]").length ?? 0;
    if (n === 0) return;

    event.preventDefault();

    if (this.selectedIndex == null) {
      this.selectedIndex = event.key === "ArrowDown" ? 0 : n - 1;
    } else if (event.key === "ArrowDown") {
      this.selectedIndex = (this.selectedIndex + 1) % n;
    } else {
      this.selectedIndex = (this.selectedIndex - 1 + n) % n;
    }

    this.#paintSelection();
    this.#scrollSelectedIntoView();
  }

  #onPreviewMouseOver(event) {
    if (!this.hasPreviewFrameTarget) return;
    const row = event.target.closest?.("[data-search-item]");
    if (!row || !this.previewFrameTarget.contains(row)) return;
    const idx = Number(row.dataset.index);
    if (!Number.isFinite(idx)) return;
    this.selectedIndex = idx;
    this.#paintSelection();
  }

  clearListSelection() {
    this.selectedIndex = null;
    this.#paintSelection();
  }

  resultsEnter() {
    const n = this.previewFrameTarget?.querySelectorAll("[data-search-item]").length ?? 0;
    if (this.selectedIndex == null && n > 0) {
      this.selectedIndex = 0;
      this.#paintSelection();
    }
  }

  askAiFromSearch(event) {
    event?.preventDefault();
    const q = (this.modalInputTarget?.value || "").trim();
    if (!q) return;

    const tpl = this.hasAskAiMessageTemplateValue ? this.askAiMessageTemplateValue : "%{query}";
    const message = tpl.includes("%{query}") ? tpl.replace("%{query}", q) : `${tpl} ${q}`.trim();

    this.closeModal();
    window.dispatchEvent(new CustomEvent("ai-send", { detail: { message } }));
  }

  applyHotKeyword(event) {
    event?.preventDefault();
    const kw = (event.currentTarget?.dataset?.kw || "").trim();
    if (!kw || !this.hasModalInputTarget) return;

    const fillKeyword = () => {
      this.modalInputTarget.value = kw;
      this.modalInputTarget.dispatchEvent(new Event("input", { bubbles: true }));
      this.modalInputTarget.focus();
    };

    if (this.hasModalTarget && !this.modalTarget.open) {
      this.openModal(event);
      requestAnimationFrame(fillKeyword);
      return;
    }

    fillKeyword();
  }

  toggleModal() {
    if (!this.hasModalTarget) return;
    if (this.modalTarget.open) this.closeModal();
    else this.openModal();
  }

  focusOrNavigate() {
    if (this.hasInputTarget) {
      const el = this.inputTarget;
      if (el.offsetParent || el.getClientRects().length) {
        el.focus();
        return;
      }
    }
    if (this.hasSearchUrlValue && this.searchUrlValue) {
      window.location.assign(this.searchUrlValue);
    }
  }

  #onDocKeydown(event) {
    if (event.key === "Escape" && !event.isComposing) {
      if (this.hasModalTarget && this.modalTarget.open) {
        event.preventDefault();
        this.closeModal();
      }
      return;
    }

    if (event.key !== "k" && event.key !== "K") return;
    if (!(event.metaKey || event.ctrlKey)) return;
    if (event.altKey || event.shiftKey) return;

    if (this.hasModalTarget) {
      event.preventDefault();
      this.toggleModal();
      return;
    }

    const el = event.target;
    const tag = el && el.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el?.isContentEditable) {
      return;
    }

    event.preventDefault();
    this.focusOrNavigate();
  }

  #syncMetaKeyLabel() {
    if (!this.hasMetaKeyElTarget) return;
    const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
    const platform =
      typeof navigator !== "undefined" && navigator.platform ? navigator.platform : "";
    const isMac = /Mac|iPhone|iPod|iPad/i.test(platform) || /Mac OS/i.test(ua);
    this.metaKeyElTarget.textContent = isMac ? "⌘" : "Ctrl";
  }

  #debouncedLoadPreview() {
    this.#clearDebounce();
    this.debounceTimer = window.setTimeout(() => this.#loadPreview(), this.debounceMsValue);
  }

  #clearDebounce() {
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = null;
    }
  }

  #loadPreview() {
    if (!this.hasPreviewUrlValue || !this.previewUrlValue || !this.hasPreviewFrameTarget) return;
    const q = (this.modalInputTarget?.value || "").trim();
    if (!q) {
      this.#clearPreviewFrame();
      this.selectedIndex = null;
      this.#paintSelection();
      this.#syncSearchPanelsVisibility();
      return;
    }
    this.previewFrameTarget.src = buildUrl(this.previewUrlValue, this.#previewQueryParams(q), true);
  }

  #afterPreviewFrameLoad() {
    const n = this.previewFrameTarget?.querySelectorAll("[data-search-item]").length ?? 0;
    this.selectedIndex = n > 0 ? 0 : null;
    this.#paintSelection();
  }

  #selectedHref() {
    if (this.selectedIndex == null || !this.hasPreviewFrameTarget) return null;
    const rows = this.previewFrameTarget.querySelectorAll("[data-search-item]");
    return rows[this.selectedIndex]?.getAttribute("href") || null;
  }

  #paintSelection() {
    if (!this.hasPreviewFrameTarget) return;
    this.previewFrameTarget.querySelectorAll("[data-search-item]").forEach((el) => {
      const idx = Number(el.dataset.index);
      const on = this.selectedIndex != null && idx === this.selectedIndex;
      el.toggleAttribute("data-search-item-selected", on);
      el.classList.toggle("bg-base-200", on);
      el.classList.toggle("ring-1", on);
      el.classList.toggle("ring-base-300/70", on);
      const chev = el.querySelector(".search-modal__chev");
      if (chev) chev.classList.toggle("opacity-100", on);
    });
  }

  #scrollSelectedIntoView() {
    if (!this.hasPreviewFrameTarget || this.selectedIndex == null) return;
    const rows = this.previewFrameTarget.querySelectorAll("[data-search-item]");
    rows[this.selectedIndex]?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  }

  #visitUrl(url) {
    if (this.hasModalTarget && this.modalTarget.open) this.modalTarget.close();
    this.#resetModalState();
    if (window.Turbo?.visit) {
      window.Turbo.visit(url, { action: "advance" });
    } else {
      window.location.assign(url);
    }
  }

  #syncSearchPanelsVisibility() {
    const q = (this.modalInputTarget?.value || "").trim();
    const hasQuery = !!q;

    if (this.hasResultsScrollTarget) {
      this.resultsScrollTarget.classList.toggle("hidden", !hasQuery);
    }
    if (this.hasAiSectionTarget) {
      this.aiSectionTarget.classList.toggle("hidden", !hasQuery);
    }

    if (this.hasHotSectionTarget) {
      const hasHot = !!this.hotSectionTarget.querySelector("[data-kw]");
      this.hotSectionTarget.classList.toggle("hidden", !hasHot || hasQuery);
    }
  }

  #searchAllUrl() {
    if (!this.hasSearchUrlValue || !this.searchUrlValue) return "";
    const q = (this.modalInputTarget?.value || "").trim();
    return q ? buildUrl(this.searchUrlValue, { q }, true) : this.searchUrlValue;
  }

  #syncSearchAllHref() {
    if (!this.hasSearchAllTarget) return;
    const url = this.#searchAllUrl();
    if (url) this.searchAllTarget.setAttribute("href", url);
  }

  #updateAiLink() {
    if (!this.hasAiLinkTarget) return;
    const q = (this.modalInputTarget?.value || "").trim();
    const strong = this.aiLinkTarget.querySelector(".search-modal-ai-q");
    if (!strong) return;
    const ellipsis = this.aiLinkTarget.dataset.headerSearchAskAiEllipsisValue || "…";
    const displayTpl = this.aiLinkTarget.dataset.headerSearchAskAiQueryDisplayValue || "%{query}";
    strong.textContent = q ? displayTpl.replace("%{query}", q) : ellipsis;
  }
}
