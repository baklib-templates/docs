import { Controller } from "@hotwired/stimulus";

/** 激活线位置：视口高度的百分比，Section 顶部越过该线即视为“当前所在” */
const ACTIVE_LINE_RATIO = 0.3;
/** 激活线距顶部的最小像素，避免小视口下贴到顶栏 */
const ACTIVE_LINE_MIN = 140;
/** 少于该数量的 Section 不显示导航 */
const MIN_ITEMS = 2;

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

/**
 * 首页 Section 悬浮导航：读取控制器作用域内标记了
 * `data-home-section-nav-target="section"` 的元素及其 `data-nav-title`，
 * 生成右侧固定导航并随滚动高亮当前 Section。
 */
export default class extends Controller {
  static targets = ["section", "list", "panel"];

  connect() {
    this.items = [];
    this.links = [];
    this.activeIndex = -1;
    this.onScroll = () => this.#scheduleUpdate();
    window.addEventListener("scroll", this.onScroll, { passive: true });
    window.addEventListener("resize", this.onScroll, { passive: true });
    this.#scheduleRender();
  }

  disconnect() {
    window.removeEventListener("scroll", this.onScroll);
    window.removeEventListener("resize", this.onScroll);
    if (this.renderFrame) cancelAnimationFrame(this.renderFrame);
    if (this.updateFrame) cancelAnimationFrame(this.updateFrame);
    this.renderFrame = null;
    this.updateFrame = null;
  }

  sectionTargetConnected() {
    this.#scheduleRender();
  }

  sectionTargetDisconnected() {
    this.#scheduleRender();
  }

  /** 点击导航项：平滑滚动到对应 Section（偏移由 Section 的 scroll-mt 控制） */
  jump(event) {
    event.preventDefault();
    const index = Number(event.currentTarget.dataset.index);
    const item = this.items[index];
    if (!item) return;

    item.el.scrollIntoView({ behavior: "smooth", block: "start" });
    this.#setActive(index);
  }

  #scheduleRender() {
    if (this.renderFrame) return;
    this.renderFrame = requestAnimationFrame(() => {
      this.renderFrame = null;
      this.#render();
    });
  }

  #scheduleUpdate() {
    if (this.updateFrame) return;
    this.updateFrame = requestAnimationFrame(() => {
      this.updateFrame = null;
      this.#update();
    });
  }

  #render() {
    if (!this.hasListTarget || !this.hasPanelTarget) return;

    this.items = this.sectionTargets
      .map((el) => ({ el, title: (el.dataset.navTitle || "").trim() }))
      .filter((item) => item.title !== "");

    this.items.forEach((item, index) => {
      if (!item.el.id) item.el.id = `home-section-${index + 1}`;
    });

    if (this.items.length < MIN_ITEMS) {
      this.listTarget.innerHTML = "";
      this.links = [];
      this.panelTarget.classList.remove("is-ready");
      return;
    }

    this.listTarget.innerHTML = this.items
      .map(
        (item, index) => `
          <li>
            <a
              class="home-section-nav__link"
              href="#${escapeHtml(item.el.id)}"
              title="${escapeHtml(item.title)}"
              data-turbo="false"
              data-index="${index}"
              data-action="click->home-section-nav#jump"
            >
              <span class="home-section-nav__label">${escapeHtml(item.title)}</span>
              <span class="home-section-nav__tick" aria-hidden="true"></span>
            </a>
          </li>`,
      )
      .join("");

    this.links = Array.from(this.listTarget.querySelectorAll(".home-section-nav__link"));
    this.panelTarget.classList.add("is-ready");
    this.activeIndex = -1;
    this.#update();
  }

  #update() {
    if (this.items.length < MIN_ITEMS) return;

    const line = Math.max(ACTIVE_LINE_MIN, window.innerHeight * ACTIVE_LINE_RATIO);
    let index = 0;
    this.items.forEach((item, i) => {
      if (item.el.getBoundingClientRect().top <= line) index = i;
    });

    // 页面已滚到底时，最后一个 Section 可能永远越不过激活线，强制选中
    const scrolledToBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 8;
    if (scrolledToBottom) index = this.items.length - 1;

    this.#setActive(index);
  }

  #setActive(index) {
    if (index === this.activeIndex) return;
    this.activeIndex = index;
    this.links.forEach((link, i) => {
      if (i === index) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
      link.dataset.passed = i < index ? "true" : "false";
    });
  }
}
