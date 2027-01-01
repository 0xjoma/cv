import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import { resolve } from "node:path"
import { describe, it } from "bun:test"

import {
  PAPERS,
  collectPaperTags,
  filterPapers,
  isValidPaperPdfPath,
  sortPapersByDate,
} from "../src/data/papers.ts"
import type { Paper } from "../src/data/papers.ts"
import { RESUME, partitionShowcaseRepos } from "../src/data/resume.ts"
import type { WorkEntry } from "../src/data/resume.ts"
import { parseRepoSlug } from "../src/lib/github/parse.ts"
import type { PublicRepo, RepoSlug } from "../src/lib/github/types.ts"

const SAMPLE_PAPERS: readonly Paper[] = [
  {
    id: "zero-trust-enclaves",
    title: "Zero-Trust Segmentation for Expeditionary Networks",
    authors: ["Jomael Ortiz Perez"],
    venue: "M.S. Cybersecurity · UW-La Crosse",
    date: "2025-11-15",
    abstract:
      "Architectural analysis of policy enforcement points and microsegmentation across constrained tactical links.",
    pdfPath: "/papers/zero-trust-enclaves.pdf",
    tags: ["security", "architecture"],
  },
  {
    id: "smart-contract-invariants",
    title: "Invariant Fuzzing for Fixed-Term Onchain Lending",
    authors: ["Jomael Ortiz Perez"],
    venue: "M.S. Cybersecurity · UW-La Crosse",
    date: "2026-04-20",
    abstract:
      "Formalizing accounting and custody invariants in Solidity protocols with stateful property testing.",
    pdfPath: "/papers/smart-contract-invariants.pdf",
    tags: ["Security", "onchain"],
  },
]

describe("papers filtering and sorting", () => {
  it("sorts papers newest first without mutating input", () => {
    const sorted = sortPapersByDate(SAMPLE_PAPERS)
    assert.deepEqual(
      sorted.map((paper) => paper.id),
      ["smart-contract-invariants", "zero-trust-enclaves"]
    )
    assert.equal(SAMPLE_PAPERS[0]?.id, "zero-trust-enclaves")
  })

  it("returns all sorted papers when tag is omitted or blank", () => {
    assert.deepEqual(
      filterPapers(SAMPLE_PAPERS).map((paper) => paper.id),
      ["smart-contract-invariants", "zero-trust-enclaves"]
    )
    assert.deepEqual(
      filterPapers(SAMPLE_PAPERS, { tag: null }).map((paper) => paper.id),
      ["smart-contract-invariants", "zero-trust-enclaves"]
    )
    assert.deepEqual(
      filterPapers(SAMPLE_PAPERS, { tag: "   " }).map((paper) => paper.id),
      ["smart-contract-invariants", "zero-trust-enclaves"]
    )
  })

  it("filters by tag case-insensitively", () => {
    const security = filterPapers(SAMPLE_PAPERS, { tag: "SECURITY" })
    assert.deepEqual(
      security.map((paper) => paper.id),
      ["smart-contract-invariants", "zero-trust-enclaves"]
    )

    const onchain = filterPapers(SAMPLE_PAPERS, { tag: "onchain" })
    assert.deepEqual(
      onchain.map((paper) => paper.id),
      ["smart-contract-invariants"]
    )

    assert.deepEqual(
      filterPapers(SAMPLE_PAPERS, { tag: "nonexistent-tag" }),
      []
    )
  })

  it("collects sorted unique lowercase tags", () => {
    assert.deepEqual(collectPaperTags(SAMPLE_PAPERS), [
      "architecture",
      "onchain",
      "security",
    ])
    assert.deepEqual(collectPaperTags([]), [])
  })

  it("validates local pdf paths and rejects traversal or non-pdf paths", () => {
    assert.equal(isValidPaperPdfPath("/papers/thesis-2026.pdf"), true)
    assert.equal(isValidPaperPdfPath("/papers/a_b.v1.pdf"), true)
    assert.equal(isValidPaperPdfPath("/papers/../secret.pdf"), false)
    assert.equal(isValidPaperPdfPath("/papers/sub/file.pdf"), false)
    assert.equal(isValidPaperPdfPath("/papers/Uppercase.pdf"), false)
    assert.equal(isValidPaperPdfPath("/papers/file.txt"), false)
    assert.equal(
      isValidPaperPdfPath("https://example.com/papers/file.pdf"),
      false
    )
  })
})

describe("resume and uploaded papers integrity", () => {
  it("verifies every listed paper points to a real PDF under public/papers", () => {
    const seenIds = new Set<string>()
    const publicDir = resolve(import.meta.dir, "../public")

    for (const paper of PAPERS) {
      assert.equal(seenIds.has(paper.id), false)
      seenIds.add(paper.id)
      assert.ok(paper.title.trim().length > 0)
      assert.ok(paper.venue.trim().length > 0)
      assert.ok(paper.abstract.trim().length > 0)
      assert.match(paper.date, /^\d{4}-\d{2}-\d{2}$/)
      assert.equal(isValidPaperPdfPath(paper.pdfPath), true)

      const filePath = resolve(publicDir, paper.pdfPath.slice(1))
      assert.equal(
        existsSync(filePath),
        true,
        `Missing PDF asset for paper "${paper.id}" at ${filePath}`
      )
      const header = readFileSync(filePath).subarray(0, 5).toString("ascii")
      assert.equal(
        header,
        "%PDF-",
        `File at ${filePath} is not a valid PDF document`
      )
    }
  })

  it("keeps resume allowlists and fallbacks aligned", () => {
    assert.equal(RESUME.name, "Jomael Ortiz Perez")
    assert.equal(RESUME.handle, "0xjoma")
    assert.equal(RESUME.location, "Oʻahu, Hawaiʻi")
    assert.equal("skills" in RESUME, false)
    assert.equal(RESUME.fallbackRepos.length, RESUME.featuredRepos.length)
    assert.equal(
      RESUME.fallbackContributions.length,
      RESUME.contributedRepos.length
    )
    assert.deepEqual(
      RESUME.featuredRepos.map((repo) => repo.slug),
      ["SaabFi/small-loans-v2", "SaabFi/token"]
    )

    for (const [index, repo] of RESUME.featuredRepos.entries()) {
      const fallback = RESUME.fallbackRepos[index]
      assert.ok(fallback)
      assert.equal(fallback.slug, repo.slug)
      assert.equal(fallback.note, repo.note)
    }

    const featuredSlugs = new Set<string>(
      RESUME.featuredRepos.map((repo) => repo.slug)
    )
    const claimedWorkSlugs = new Set<string>()
    const workEntries: readonly WorkEntry[] = RESUME.work
    for (const entry of workEntries) {
      for (const slug of entry.repoSlugs ?? []) {
        assert.equal(
          featuredSlugs.has(slug),
          true,
          `Work entry "${entry.company}" references unknown repoSlug "${slug}"`
        )
        assert.equal(
          claimedWorkSlugs.has(slug),
          false,
          `Duplicate work repoSlug "${slug}"`
        )
        claimedWorkSlugs.add(slug)
      }
    }

    for (const social of RESUME.socials) {
      const parsedUrl = new URL(social.url)
      assert.equal(parsedUrl.protocol, "https:")
    }
    for (const repo of RESUME.featuredRepos) {
      assert.notEqual(parseRepoSlug(repo.slug), null)
    }
    for (const repo of RESUME.fallbackRepos) {
      assert.notEqual(parseRepoSlug(repo.slug), null)
      const parsedUrl = new URL(repo.url)
      assert.equal(parsedUrl.protocol, "https:")
      assert.ok(repo.description.length > 0)
    }
  })
})

describe("partitionShowcaseRepos", () => {
  const sampleWork: readonly WorkEntry[] = [
    {
      company: "SaabFi LLC",
      url: "https://saabfi.com/",
      title: "Founder",
      start: "2026",
      end: "Present",
      badges: ["Onchain"],
      description: "Onchain lending software.",
      repoSlugs: ["saabfi/token", "SaabFi/small-loans-v2", "SaabFi/missing"],
    },
    {
      company: "Other Org",
      url: "https://example.com/",
      title: "Engineer",
      start: "2024",
      end: "2026",
      badges: [],
      description: "Systems work.",
      repoSlugs: ["SaabFi/token"],
    },
  ]

  const makeRepo = (slug: RepoSlug): PublicRepo => {
    const [owner, name] = slug.split("/")
    return {
      slug,
      name,
      owner,
      description: `${slug} description`,
      url: `https://github.com/${slug}`,
      homepageUrl: null,
      language: "Solidity",
      stars: 0,
      pushedAt: null,
      topics: [],
    }
  }

  it("attaches matched repos in declared order case-insensitively and leaves unclaimed repos standalone", () => {
    const smallLoans = makeRepo("SaabFi/small-loans-v2")
    const token = makeRepo("SaabFi/token")
    const cv = makeRepo("0xjoma/cv")
    const omarchy = makeRepo("0xjoma/omarchy-mark-that")

    const result = partitionShowcaseRepos(sampleWork, [
      smallLoans,
      cv,
      token,
      omarchy,
    ])

    assert.deepEqual(
      result.workEntries[0]?.repos.map((repo) => repo.slug),
      ["SaabFi/token", "SaabFi/small-loans-v2"]
    )
    assert.deepEqual(result.workEntries[1]?.repos, [])
    assert.deepEqual(
      result.standaloneRepos.map((repo) => repo.slug),
      ["0xjoma/cv", "0xjoma/omarchy-mark-that"]
    )
  })

  it("claims all current RESUME fallbackRepos under RESUME.work so standaloneRepos is empty", () => {
    const result = partitionShowcaseRepos(RESUME.work, RESUME.fallbackRepos)

    assert.deepEqual(
      result.workEntries[0]?.repos.map((repo) => repo.slug),
      ["SaabFi/small-loans-v2", "SaabFi/token"]
    )
    assert.deepEqual(result.workEntries[1]?.repos, [])
    assert.deepEqual(result.standaloneRepos, [])
  })
})
