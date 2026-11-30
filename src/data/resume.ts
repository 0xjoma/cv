import type {
  ContributedRepoConfig,
  FeaturedRepoConfig,
  OpenSourceContribution,
  PublicRepo,
  RepoSlug,
} from "../lib/github/types.ts"

export type SocialPlatform = "github" | "x" | "website"

export type SocialLink = {
  readonly platform: SocialPlatform
  readonly label: string
  readonly handle: string
  readonly url: string
}

export type WorkEntry = {
  readonly company: string
  readonly url: string
  readonly title: string
  readonly start: string
  readonly end: string
  readonly badges: readonly string[]
  readonly description: string
}

export type EducationEntry = {
  readonly school: string
  readonly degree: string
  readonly start: string
  readonly end: string
}

export type OpenSourceRepo = {
  readonly slug: RepoSlug
  readonly title: string
  readonly url: string
  readonly publishedAt: string
  readonly license: string
  readonly summary: string
}

export type ResumeConfig = {
  readonly name: string
  readonly handle: string
  readonly headline: string
  readonly location: string
  readonly locationUrl: string
  readonly avatarUrl: string
  readonly email: string
  readonly summary: string
  readonly socials: readonly SocialLink[]
  readonly work: readonly WorkEntry[]
  readonly education: readonly EducationEntry[]
  readonly githubUsername: string
  readonly openSourceRepos: readonly OpenSourceRepo[]
  readonly featuredRepos: readonly FeaturedRepoConfig[]
  readonly contributedRepos: readonly ContributedRepoConfig[]
  readonly fallbackRepos: readonly PublicRepo[]
  readonly fallbackContributions: readonly OpenSourceContribution[]
}

export const RESUME = {
  name: "Jomael Ortiz Perez",
  handle: "0xjoma",
  headline:
    "Founder at SaabFi LLC · Active-duty U.S. Army Warrant Officer · Cybersecurity M.S.",
  location: "Oʻahu, Hawaiʻi",
  locationUrl: "https://maps.google.com/?q=Oahu,Hawaii",
  avatarUrl: "/avatar.jpg",
  email: "jomael.ortizperez.cv@proton.me",
  summary:
    "Husband, father of three, and active-duty U.S. Army Warrant Officer. Pursuing an M.S. in Cybersecurity focused on Security Architecture and contributing to open-source systems software.",
  socials: [
    {
      platform: "github",
      label: "GitHub",
      handle: "@0xjoma",
      url: "https://github.com/0xjoma",
    },
    {
      platform: "x",
      label: "X",
      handle: "@0xjoma",
      url: "https://x.com/0xjoma",
    },
    {
      platform: "website",
      label: "SaabFi",
      handle: "saabfi.com",
      url: "https://saabfi.com/",
    },
  ],
  work: [
    {
      company: "SaabFi LLC",
      url: "https://saabfi.com/",
      title: "Founder",
      start: "2026",
      end: "Present",
      badges: ["Onchain"],
      description:
        "Building simple, predictable onchain lending software on Base.",
    },
    {
      company: "U.S. Army",
      url: "https://www.goarmy.com/",
      title: "Property Accounting Technician",
      start: "2012",
      end: "Present",
      badges: ["Active Duty", "Warrant Officer"],
      description:
        "Subject Matter Expert in logistics operations across multiple countries. Oversee accountability for more than $1 billion in military assets and have supervised hundreds of Soldiers throughout an active-duty career. Build data-driven logistics and asset accountability programs using Python and Foundry to improve audit readiness and resource allocation.",
    },
  ],
  education: [
    {
      school: "University of Wisconsin-La Crosse",
      degree: "M.S. in Cybersecurity (Security Architecture)",
      start: "2024",
      end: "Present",
    },
    {
      school: "Columbia Southern University",
      degree: "B.S. in Information Systems and Cybersecurity",
      start: "2019",
      end: "2024",
    },
  ],
  githubUsername: "0xjoma",
  openSourceRepos: [
    {
      slug: "SaabFi/saabfi-btc4stable-small-v2",
      title: "BTC4Stable Small V2",
      url: "https://github.com/SaabFi/saabfi-btc4stable-small-v2",
      publishedAt: "2026-11-29T01:38:49Z",
      license: "GPL-3.0",
      summary:
        "Solidity contracts for BTC4Stable V2, a protocol for 60-day USDC loans backed by cbBTC on Base.",
    },
  ],
  featuredRepos: [
    {
      slug: "0xjoma/omarchy-mark-that",
      note: "QML tooling built for the Omarchy Linux desktop environment.",
    },
    {
      slug: "0xjoma/cv",
      note: "Minimalist TanStack Start and shadcn/ui CV fed by public GitHub data.",
    },
  ],
  contributedRepos: [
    {
      slug: "Valen-Team/Roller",
      summaries: {
        200: "Added a synthetic OpenCode SQLite session generator and local import cookbook walkthrough.",
      },
    },
    {
      slug: "omacom/try-omarchy",
      summaries: {
        456: "Moved slow TCP socket closes off QEMU's main loop to keep the Linux guest responsive.",
      },
    },
    {
      slug: "crytic/medusa",
      summaries: {
        831: "Fixed a Go startup panic when seeding values from malformed Slither constants.",
      },
    },
  ],
  fallbackRepos: [
    {
      slug: "0xjoma/omarchy-mark-that",
      name: "omarchy-mark-that",
      owner: "0xjoma",
      description:
        "QML tooling built for the Omarchy Linux desktop environment.",
      url: "https://github.com/0xjoma/omarchy-mark-that",
      homepageUrl: null,
      language: "QML",
      stars: 0,
      pushedAt: null,
      topics: ["qml", "omarchy", "linux"],
      note: "QML tooling built for the Omarchy Linux desktop environment.",
    },
    {
      slug: "0xjoma/cv",
      name: "cv",
      owner: "0xjoma",
      description:
        "Minimalist TanStack Start and shadcn/ui CV fed by public GitHub data.",
      url: "https://github.com/0xjoma/cv",
      homepageUrl: null,
      language: "TypeScript",
      stars: 0,
      pushedAt: null,
      topics: ["tanstack-start", "typescript", "shadcn-ui"],
      note: "Minimalist TanStack Start and shadcn/ui CV fed by public GitHub data.",
    },
  ],
  fallbackContributions: [
    {
      id: "Valen-Team/Roller#200",
      repo: "Valen-Team/Roller",
      number: 200,
      title: "docs(examples): add an OpenCode local import walkthrough",
      url: "https://github.com/Valen-Team/Roller/pull/200",
      mergedAt: "2026-11-29T23:09:32Z",
      summary:
        "Added a synthetic OpenCode SQLite session generator and local import cookbook walkthrough.",
    },
    {
      id: "omacom/try-omarchy#456",
      repo: "omacom/try-omarchy",
      number: 456,
      title: "Keep the VM responsive when TCP socket closes stall",
      url: "https://github.com/omacom/try-omarchy/pull/456",
      mergedAt: "2026-11-19T14:07:19Z",
      summary:
        "Moved slow TCP socket closes off QEMU's main loop to keep the Linux guest responsive.",
    },
    {
      id: "crytic/medusa#831",
      repo: "crytic/medusa",
      number: 831,
      title: "Skip invalid Slither constants during value seeding",
      url: "https://github.com/crytic/medusa/pull/831",
      mergedAt: "2026-05-14T17:52:54Z",
      summary:
        "Fixed a Go startup panic when seeding values from malformed Slither constants.",
    },
  ],
} as const satisfies ResumeConfig
