import { createServerFn } from "@tanstack/react-start"
import { setResponseHeader } from "@tanstack/react-start/server"

import { getGitHubShowcaseData } from "../lib/github/client.ts"

const LIVE_CACHE_CONTROL =
  "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400"
const FALLBACK_CACHE_CONTROL =
  "public, max-age=60, s-maxage=60, stale-while-revalidate=300"

export const getGitHubShowcase = createServerFn({ method: "GET" }).handler(
  async () => {
    const result = await getGitHubShowcaseData()
    setResponseHeader(
      "Cache-Control",
      result.kind === "live" ? LIVE_CACHE_CONTROL : FALLBACK_CACHE_CONTROL
    )
    return result
  }
)
