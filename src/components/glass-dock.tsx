import { Link } from "@tanstack/react-router"
import { Bookmark, FileText, Moon, Printer, Sun } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { toggleTheme, useTheme } from "@/lib/theme"

export type GlassDockProps = {
  readonly onOpenCommandMenu: () => void
}

const ROUTE_PILL_BASE =
  "inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors"

export function GlassDock({ onOpenCommandMenu }: GlassDockProps) {
  const theme = useTheme()
  const themeActionLabel =
    theme === "dark" ? "Switch to light mode" : "Switch to dark mode"

  return (
    <div
      data-print-hidden="true"
      className="pointer-events-none fixed inset-x-0 bottom-5 z-40 flex justify-center px-4 print:hidden"
    >
      <nav
        aria-label="Primary navigation"
        className="glass-dock pointer-events-auto flex items-center gap-1 px-2 py-1.5"
      >
        <Link
          to="/"
          activeOptions={{ exact: true }}
          className={ROUTE_PILL_BASE}
          activeProps={{
            className: "glass-pill text-foreground",
            "aria-current": "page",
          }}
          inactiveProps={{
            className:
              "border border-transparent text-muted-foreground hover:bg-foreground/5 hover:text-foreground",
          }}
        >
          <FileText className="size-3.5" aria-hidden="true" />
          <span>CV</span>
        </Link>

        <Link
          to="/feed"
          search={{ kind: "all" }}
          className={ROUTE_PILL_BASE}
          activeProps={{
            className: "glass-pill text-foreground",
            "aria-current": "page",
          }}
          inactiveProps={{
            className:
              "border border-transparent text-muted-foreground hover:bg-foreground/5 hover:text-foreground",
          }}
        >
          <Bookmark className="size-3.5" aria-hidden="true" />
          <span>Feed</span>
        </Link>

        <Separator
          orientation="vertical"
          className="mx-1 h-4 bg-foreground/12"
        />

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onOpenCommandMenu}
          aria-label="Open command menu"
          title="Command menu (Cmd+K)"
          className="h-8 rounded-full px-2.5 font-mono text-xs text-muted-foreground hover:bg-foreground/6 hover:text-foreground"
        >
          ⌘K
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={() => window.print()}
          aria-label="Print resume"
          title="Print or save PDF"
          className="size-8 rounded-full text-muted-foreground hover:bg-foreground/6 hover:text-foreground"
        >
          <Printer className="size-4" aria-hidden="true" />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={() => {
            toggleTheme()
          }}
          aria-label={themeActionLabel}
          title={themeActionLabel}
          className="size-8 rounded-full text-muted-foreground hover:bg-foreground/6 hover:text-foreground"
        >
          <Sun className="hidden size-4 dark:block" aria-hidden="true" />
          <Moon className="block size-4 dark:hidden" aria-hidden="true" />
        </Button>
      </nav>
    </div>
  )
}
