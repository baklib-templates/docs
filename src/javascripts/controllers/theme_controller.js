import { Controller } from "@hotwired/stimulus";

const STORAGE_KEY = "docs-theme";

export default class extends Controller {
  connect() {
    this.systemThemeMediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    this.handleSystemChange = () => {
      if (!this.#storedTheme()) this.#applyTheme(this.#resolvedTheme());
    };
    this.handleSync = () => this.#applyTheme(this.#resolvedTheme());
    this.systemThemeMediaQuery.addEventListener("change", this.handleSystemChange);
    document.addEventListener("turbo:load", this.handleSync);
    document.addEventListener("turbo:frame-load", this.handleSync);
    document.addEventListener("turbo:render", this.handleSync);
    window.addEventListener("storage", this.handleSync);
    this.#applyTheme(this.#resolvedTheme());
  }

  disconnect() {
    this.systemThemeMediaQuery.removeEventListener("change", this.handleSystemChange);
    document.removeEventListener("turbo:load", this.handleSync);
    document.removeEventListener("turbo:frame-load", this.handleSync);
    document.removeEventListener("turbo:render", this.handleSync);
    window.removeEventListener("storage", this.handleSync);
  }

  toggle(event) {
    event?.preventDefault?.();
    const current = this.element.dataset.theme === "dark" ? "dark" : "light";
    const next = current === "dark" ? "light" : "dark";
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch (_) {}
    this.#applyTheme(next);
  }

  #storedTheme() {
    try {
      const val = localStorage.getItem(STORAGE_KEY);
      return val === "dark" || val === "light" ? val : null;
    } catch (_) {
      return null;
    }
  }

  #resolvedTheme() {
    const stored = this.#storedTheme();
    if (stored) return stored;
    return this.systemThemeMediaQuery.matches ? "dark" : "light";
  }

  #applyTheme(theme) {
    const isDark = theme === "dark";
    this.element.dataset.theme = isDark ? "dark" : "light";
    this.element.classList.toggle("dark", isDark);
    this.element.style.colorScheme = isDark ? "dark" : "light";
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.setAttribute("aria-pressed", isDark ? "true" : "false");
    });
  }
}
