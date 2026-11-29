import { useState } from "react"
import {
  HeadContent,
  Link,
  ScriptOnce,
  Scripts,
  createRootRoute,
} from "@tanstack/react-router"
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools"
import { TanStackDevtools } from "@tanstack/react-devtools"

import { CommandMenu } from "@/components/command-menu"
import { GlassDock } from "@/components/glass-dock"
import { Button } from "@/components/ui/button"
import { RESUME } from "@/data/resume"
import { THEME_BOOTSTRAP_SCRIPT } from "@/lib/theme"
import appCss from "@/styles.css?url"

export const Route = createRootRoute({
  head: () => ({
    meta: [
      {
        charSet: "utf-8",
      },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1",
      },
      {
        title: `${RESUME.name} · CV`,
      },
      {
        name: "description",
        content: RESUME.headline,
      },
      {
        property: "og:title",
        content: `${RESUME.name} · CV`,
      },
      {
        property: "og:description",
        content: RESUME.summary,
      },
      {
        property: "og:type",
        content: "website",
      },
      {
        property: "og:image",
        content: RESUME.avatarUrl,
      },
      {
        name: "twitter:card",
        content: "summary",
      },
      {
        name: "twitter:title",
        content: `${RESUME.name} · CV`,
      },
      {
        name: "twitter:description",
        content: RESUME.headline,
      },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      {
        rel: "icon",
        type: "image/png",
        href: "/favicon.png",
      },
    ],
  }),
  notFoundComponent: NotFoundView,
  shellComponent: RootDocument,
})

function NotFoundView() {
  return (
    <main className="mx-auto flex min-h-[70svh] max-w-[740px] items-center justify-center px-5 py-16">
      <div className="glass-panel w-full max-w-md space-y-3 rounded-2xl p-6 text-center">
        <p className="font-mono text-xs text-muted-foreground">404</p>
        <h1 className="text-lg font-semibold tracking-tight text-foreground">
          Page not found
        </h1>
        <p className="text-sm text-muted-foreground">
          The page you requested does not exist.
        </p>
        <div className="pt-2">
          <Button variant="outline" size="sm" asChild className="rounded-full">
            <Link to="/">Return to CV</Link>
          </Button>
        </div>
      </div>
    </main>
  )
}

function RootDocument({ children }: { readonly children: React.ReactNode }) {
  const [commandOpen, setCommandOpen] = useState(false)

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
        <ScriptOnce>{THEME_BOOTSTRAP_SCRIPT}</ScriptOnce>
      </head>
      <body>
        <div className="ambient-canvas">
          {children}
          <GlassDock onOpenCommandMenu={() => setCommandOpen(true)} />
          <CommandMenu open={commandOpen} onOpenChange={setCommandOpen} />
        </div>
        {import.meta.env.DEV ? (
          <div data-print-hidden="true" className="print:hidden">
            <TanStackDevtools
              config={{
                position: "bottom-right",
              }}
              plugins={[
                {
                  name: "Tanstack Router",
                  render: <TanStackRouterDevtoolsPanel />,
                },
              ]}
            />
          </div>
        ) : null}
        <Scripts />
      </body>
    </html>
  )
}
