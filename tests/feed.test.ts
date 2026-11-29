import assert from "node:assert/strict"
import { describe, it } from "bun:test"

import {
  FEED_ITEMS,
  collectFeedTags,
  filterFeedItems,
} from "../src/data/feed.ts"
import { RESUME } from "../src/data/resume.ts"
import { parseRepoSlug } from "../src/lib/github/parse.ts"

describe("filterFeedItems", () => {
  it("returns all items when no filters are supplied or kind is all", () => {
    assert.deepEqual(filterFeedItems(FEED_ITEMS), [...FEED_ITEMS])
    assert.deepEqual(filterFeedItems(FEED_ITEMS, { kind: "all", tag: null }), [
      ...FEED_ITEMS,
    ])
    assert.deepEqual(filterFeedItems(FEED_ITEMS, { tag: "   " }), [
      ...FEED_ITEMS,
    ])
  })

  it("filters by feed item kind", () => {
    const xItems = filterFeedItems(FEED_ITEMS, { kind: "x" })
    assert.ok(xItems.length >= 1)
    assert.ok(xItems.every((item) => item.kind === "x"))

    const articles = filterFeedItems(FEED_ITEMS, { kind: "article" })
    assert.ok(articles.length >= 3)
    assert.ok(articles.every((item) => item.kind === "article"))
  })

  it("filters by tag case-insensitively and combines kind with tag", () => {
    const systemsItems = filterFeedItems(FEED_ITEMS, { tag: "SYSTEMS" })
    assert.ok(systemsItems.length >= 2)
    assert.ok(
      systemsItems.every((item) =>
        item.tags.some((tag) => tag.toLowerCase() === "systems")
      )
    )

    const securityArticles = filterFeedItems(FEED_ITEMS, {
      kind: "article",
      tag: "security",
    })
    assert.deepEqual(
      securityArticles.map((item) => item.id),
      ["article-medusa-831"]
    )

    assert.deepEqual(
      filterFeedItems(FEED_ITEMS, { tag: "nonexistent-tag" }),
      []
    )
  })

  it("collects sorted unique tags", () => {
    const tags = collectFeedTags(FEED_ITEMS)
    assert.deepEqual(tags, [...new Set(tags)].sort())
    assert.ok(tags.includes("systems"))
    assert.ok(tags.includes("security"))
  })
})

describe("resume and feed starter data integrity", () => {
  it("includes only verified https URLs and matching fallback allowlists", () => {
    for (const item of FEED_ITEMS) {
      const parsed = new URL(item.url)
      assert.equal(parsed.protocol, "https:")
      assert.ok(item.title.length > 0)
      assert.ok(item.note.length > 0)
    }

    assert.equal(RESUME.name, "Jomael Ortiz Perez")
    assert.equal(RESUME.handle, "0xjoma")
    assert.equal(RESUME.location, "Oʻahu, Hawaiʻi")
    assert.equal("skills" in RESUME, false)
    assert.equal(RESUME.fallbackRepos.length, RESUME.featuredRepos.length)
    assert.equal(
      RESUME.fallbackContributions.length,
      RESUME.contributedRepos.length
    )
    assert.equal(
      RESUME.openSourceRepos[0].slug,
      "SaabFi/saabfi-btc4stable-small-v2"
    )
    for (const repo of RESUME.openSourceRepos) {
      assert.notEqual(parseRepoSlug(repo.slug), null)
      const parsedUrl = new URL(repo.url)
      assert.equal(parsedUrl.protocol, "https:")
      assert.equal(Number.isNaN(Date.parse(repo.publishedAt)), false)
      assert.ok(repo.title.length > 0)
      assert.ok(repo.license.length > 0)
      assert.ok(repo.summary.length > 0)
    }
  })
})
