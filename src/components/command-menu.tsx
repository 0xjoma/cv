import { useEffect, useState } from "react"
import { useNavigate } from "@tanstack/react-router"
import {
  ArrowUpRight,
  Bookmark,
  Check,
  Copy,
  FileText,
  FolderGit2,
  GitPullRequest,
  Moon,
  Printer,
  Sun,
} from "lucide-react"

import { SocialIcon } from "@/components/cv-sections"
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command"
import { RESUME } from "@/data/resume"
import { toggleTheme, useTheme } from "@/lib/theme"

export type CommandMenuProps = {
  readonly open: boolean
  readonly onOpenChange: (open: boolean) => void
}

function openExternal(url: string): void {
  window.open(url, "_blank", "noopener,noreferrer")
}

async function copyText(text: string): Promise<boolean> {
  if (typeof navigator === "undefined" || !("clipboard" in navigator)) {
    return false
  }
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

export function CommandMenu({ open, onOpenChange }: CommandMenuProps) {
  const navigate = useNavigate()
  const theme = useTheme()
  const [copiedNotice, setCopiedNotice] = useState(false)

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      const key = event.key.toLowerCase()
      if ((event.metaKey || event.ctrlKey) && (key === "k" || key === "j")) {
        event.preventDefault()
        onOpenChange(!open)
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [open, onOpenChange])

  useEffect(() => {
    if (!copiedNotice) {
      return
    }
    const timer = window.setTimeout(() => {
      setCopiedNotice(false)
    }, 2200)
    return () => {
      window.clearTimeout(timer)
    }
  }, [copiedNotice])

  const closeAndRun = (action: () => void): void => {
    onOpenChange(false)
    action()
  }

  return (
    <>
      <CommandDialog
        open={open}
        onOpenChange={onOpenChange}
        title="Command Menu"
        description="Jump to sections, links, repositories, or actions."
        className="glass-panel sm:max-w-[520px]"
      >
        <CommandInput placeholder="Search pages, links, repositories..." />
        <CommandList className="max-h-[360px]">
          <CommandEmpty>No matching commands.</CommandEmpty>

          <CommandGroup heading="Navigate">
            <CommandItem
              onSelect={() => {
                closeAndRun(() => {
                  void navigate({ to: "/" })
                })
              }}
            >
              <FileText />
              <span>Go to CV</span>
              <CommandShortcut>/</CommandShortcut>
            </CommandItem>

            <CommandItem
              onSelect={() => {
                closeAndRun(() => {
                  void navigate({ to: "/feed", search: { kind: "all" } })
                })
              }}
            >
              <Bookmark />
              <span>Go to Reading &amp; X Feed</span>
              <CommandShortcut>/feed</CommandShortcut>
            </CommandItem>
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Actions">
            <CommandItem
              onSelect={() => {
                closeAndRun(() => {
                  window.setTimeout(() => {
                    window.print()
                  }, 120)
                })
              }}
            >
              <Printer />
              <span>Print / Save PDF</span>
              <CommandShortcut>⌘P</CommandShortcut>
            </CommandItem>

            <CommandItem
              onSelect={() => {
                closeAndRun(() => {
                  void copyText(RESUME.email).then((ok) => {
                    if (ok) {
                      setCopiedNotice(true)
                    }
                  })
                })
              }}
            >
              <Copy />
              <span>Copy email address</span>
              <CommandShortcut className="tracking-normal">
                {RESUME.email}
              </CommandShortcut>
            </CommandItem>

            <CommandItem
              onSelect={() => {
                closeAndRun(() => {
                  toggleTheme()
                })
              }}
            >
              {theme === "dark" ? <Sun /> : <Moon />}
              <span>
                {theme === "dark"
                  ? "Switch to light theme"
                  : "Switch to dark theme"}
              </span>
              <CommandShortcut>Theme</CommandShortcut>
            </CommandItem>
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Links">
            {RESUME.socials.map((social) => (
              <CommandItem
                key={social.platform}
                value={`${social.label} ${social.handle} ${social.url}`}
                onSelect={() => {
                  closeAndRun(() => {
                    openExternal(social.url)
                  })
                }}
              >
                <SocialIcon platform={social.platform} className="size-4" />
                <span>{social.label}</span>
                <span className="ml-auto inline-flex items-center gap-1 font-mono text-xs text-muted-foreground">
                  {social.handle}
                  <ArrowUpRight className="size-3" aria-hidden="true" />
                </span>
              </CommandItem>
            ))}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Featured Repositories">
            {RESUME.fallbackRepos.map((repo) => (
              <CommandItem
                key={repo.slug}
                value={`${repo.slug} ${repo.description}`}
                onSelect={() => {
                  closeAndRun(() => {
                    openExternal(repo.url)
                  })
                }}
              >
                <FolderGit2 />
                <span className="truncate font-mono text-xs">{repo.slug}</span>
                <ArrowUpRight
                  className="ml-auto size-3.5 text-muted-foreground"
                  aria-hidden="true"
                />
              </CommandItem>
            ))}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Open Source Contributions">
            {RESUME.fallbackContributions.map((contribution) => (
              <CommandItem
                key={contribution.id}
                value={`${contribution.repo} #${contribution.number} ${contribution.title}`}
                onSelect={() => {
                  closeAndRun(() => {
                    openExternal(contribution.url)
                  })
                }}
              >
                <GitPullRequest />
                <span className="truncate">
                  <span className="font-mono text-xs text-muted-foreground">
                    {contribution.repo} #{contribution.number}
                  </span>{" "}
                  <span>{contribution.title}</span>
                </span>
                <ArrowUpRight
                  className="ml-auto size-3.5 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>

      {copiedNotice ? (
        <div
          role="status"
          aria-live="polite"
          data-print-hidden="true"
          className="glass-dock fixed bottom-20 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 px-3.5 py-2 text-xs font-medium text-foreground print:hidden"
        >
          <Check
            className="size-3.5 text-emerald-600 dark:text-emerald-400"
            aria-hidden="true"
          />
          <span>Copied {RESUME.email}</span>
        </div>
      ) : null}
    </>
  )
}
