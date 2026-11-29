import { Link } from "@tanstack/react-router"
import { Moon, Sun } from "lucide-react"

import { Button } from "@/components/ui/button"
import { RESUME } from "@/data/resume"
import { toggleTheme, useTheme } from "@/lib/theme"

export function SiteHeader() {
  const theme = useTheme()
  const themeActionLabel =
    theme === "dark" ? "Switch to light mode" : "Switch to dark mode"

  return (
    <header
      data-print-hidden="true"
      className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-xs print:hidden"
    >
      <div className="mx-auto flex h-15 max-w-[720px] items-center justify-between px-5 sm:px-0">
        <Link
          to="/"
          className="font-mono text-[13px] font-medium text-foreground transition-colors hover:text-foreground/80"
        >
          @{RESUME.handle}
        </Link>

        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-4 sm:gap-5"
        >
          <Link
            to="/"
            activeOptions={{ exact: true }}
            className="text-sm transition-colors"
            activeProps={{
              className: "font-medium text-foreground",
              "aria-current": "page",
            }}
            inactiveProps={{
              className:
                "font-normal text-subtle-foreground hover:text-foreground",
            }}
          >
            CV
          </Link>

          <Link
            to="/feed"
            search={{ kind: "all" }}
            className="text-sm transition-colors"
            activeProps={{
              className: "font-medium text-foreground",
              "aria-current": "page",
            }}
            inactiveProps={{
              className:
                "font-normal text-subtle-foreground hover:text-foreground",
            }}
          >
            Feed
          </Link>

          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() => {
              toggleTheme()
            }}
            aria-label={themeActionLabel}
            title={themeActionLabel}
            className="size-8 rounded-lg text-subtle-foreground hover:bg-secondary/70 hover:text-foreground"
          >
            <Sun className="hidden size-4 dark:block" aria-hidden="true" />
            <Moon className="block size-4 dark:hidden" aria-hidden="true" />
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => window.print()}
            className="hidden h-8 rounded-lg px-2.5 text-sm font-medium text-link hover:bg-secondary/70 hover:text-link sm:inline-flex"
          >
            Print
          </Button>
        </nav>
      </div>
    </header>
  )
}
