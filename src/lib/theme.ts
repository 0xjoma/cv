import { useSyncExternalStore } from "react"

export type Theme = "light" | "dark"

export const THEME_STORAGE_KEY = "0xjoma-theme"

const THEME_CHANGE_EVENT = "0xjoma-theme-change"

export function isTheme(value: unknown): value is Theme {
  return value === "light" || value === "dark"
}

export function parseTheme(value: unknown): Theme | null {
  return isTheme(value) ? value : null
}

export function readStoredTheme(): Theme | null {
  if (typeof window === "undefined") {
    return null
  }
  try {
    return parseTheme(window.localStorage.getItem(THEME_STORAGE_KEY))
  } catch {
    return null
  }
}

export function getSystemTheme(): Theme {
  if (
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return "light"
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light"
}

export function resolveTheme(): Theme {
  if (typeof document !== "undefined") {
    return document.documentElement.classList.contains("dark")
      ? "dark"
      : "light"
  }
  return "light"
}

export function applyTheme(
  theme: Theme,
  options: { readonly persist?: boolean } = {}
): void {
  const persist = options.persist ?? true

  if (typeof document !== "undefined") {
    document.documentElement.classList.toggle("dark", theme === "dark")
    document.documentElement.style.colorScheme = theme
  }

  if (persist && typeof window !== "undefined") {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme)
    } catch (error) {
      void error
    }
  }

  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(THEME_CHANGE_EVENT))
  }
}

export function toggleTheme(): Theme {
  const next: Theme = resolveTheme() === "dark" ? "light" : "dark"
  applyTheme(next, { persist: true })
  return next
}

function subscribeTheme(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {}
  }

  const handleStorage = (event: StorageEvent): void => {
    if (event.key === THEME_STORAGE_KEY) {
      const next = parseTheme(event.newValue) ?? getSystemTheme()
      applyTheme(next, { persist: false })
    }
  }

  const mediaQuery =
    typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-color-scheme: dark)")
      : null

  const handleMediaChange = (): void => {
    if (readStoredTheme() === null) {
      applyTheme(getSystemTheme(), { persist: false })
    }
  }

  window.addEventListener(THEME_CHANGE_EVENT, onStoreChange)
  window.addEventListener("storage", handleStorage)
  mediaQuery?.addEventListener("change", handleMediaChange)

  return () => {
    window.removeEventListener(THEME_CHANGE_EVENT, onStoreChange)
    window.removeEventListener("storage", handleStorage)
    mediaQuery?.removeEventListener("change", handleMediaChange)
  }
}

export function useTheme(): Theme {
  return useSyncExternalStore(subscribeTheme, resolveTheme, () => "light")
}

export const THEME_BOOTSTRAP_SCRIPT = `(() => {
  try {
    const stored = window.localStorage.getItem("${THEME_STORAGE_KEY}");
    const prefersDark =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;
    const isDark = stored === "dark" || (stored !== "light" && prefersDark);
    document.documentElement.classList.toggle("dark", isDark);
    document.documentElement.style.colorScheme = isDark ? "dark" : "light";
  } catch {}
})();`
