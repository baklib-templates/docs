import { Controller } from "@hotwired/stimulus";

// Docs wiki 主题只跟随系统 prefers-color-scheme，不提供手动切换、不持久化用户偏好。
// 首屏由 layout 中的内联脚本同步写入 data-theme 以避免闪白；此处保证 Turbo 导航
// 与系统偏好变化时 html 上的 data-theme / .dark 始终与当前模式一致。
export default class extends Controller {
  connect() {
    this.systemThemeMediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    this.handleSystemThemeChange = this.#updateTheme.bind(this);
    this.systemThemeMediaQuery.addEventListener("change", this.handleSystemThemeChange);
    document.addEventListener("turbo:load", this.handleSystemThemeChange);
    this.#updateTheme();
  }

  disconnect() {
    this.systemThemeMediaQuery.removeEventListener("change", this.handleSystemThemeChange);
    document.removeEventListener("turbo:load", this.handleSystemThemeChange);
  }

  #updateTheme() {
    const isDark = this.systemThemeMediaQuery.matches;
    this.element.dataset.theme = isDark ? "dark" : "light";
    this.element.classList.toggle("dark", isDark);
    this.element.style.colorScheme = isDark ? "dark" : "light";
  }
}
