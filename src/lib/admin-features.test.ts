import assert from "node:assert/strict";
import test from "node:test";
import type { D1Database } from "@cloudflare/workers-types";
import { buildCsv, csvCell, isFutureDate, publishDueContent } from "@/lib/admin-features";
import { parseRevisionSnapshot } from "@/lib/revisions";
import {
  accountPasswordSchema,
  caseStudyInputSchema,
  leadSchema,
  leadStatusSchema,
  mediaUpdateSchema,
  packageInputSchema,
  postInputSchema,
  serviceInputSchema,
  teamUserCreateSchema,
  teamUserUpdateSchema,
} from "@/lib/validation";

const validPost = {
  slug: "launch-notes",
  title: "Launch notes",
  excerpt: "A sufficiently descriptive excerpt for the launch notes.",
  body: "A sufficiently long body for a post which explains what has changed and why it matters to readers.",
  categoryId: "category-1",
  seoTitle: "Launch notes for readers",
  seoDescription: "A sufficiently descriptive search result description for these launch notes.",
  status: "draft" as const,
  featured: false,
  sortOrder: 0,
};

const validCaseStudy = {
  slug: "sample-campaign",
  client: "Sample Client",
  title: "Sample campaign",
  serviceCategory: "Brand strategy",
  challenge: "A sufficiently detailed challenge description that explains the situation faced by the client.",
  strategy: "A sufficiently detailed strategy description that explains the selected approach for the work.",
  execution: "A sufficiently detailed execution description that explains how the campaign was delivered.",
  results: "A sufficiently detailed results description that explains the measurable outcome of the campaign.",
  status: "draft" as const,
};

test("content schemas accept drafts and reject invalid scheduled publishing states", () => {
  assert.equal(postInputSchema.safeParse(validPost).success, true);
  assert.equal(caseStudyInputSchema.safeParse(validCaseStudy).success, true);
  assert.equal(postInputSchema.safeParse({
    ...validPost,
    status: "published",
    scheduledAt: "2099-01-01T00:00:00.000Z",
  }).success, false);
  assert.equal(caseStudyInputSchema.safeParse({
    ...validCaseStudy,
    scheduledAt: "2099-01-01T00:00:00.000Z",
  }).success, true);
});

test("lead and media schemas bound user-entered operational metadata", () => {
  assert.equal(leadSchema.safeParse({
    name: "Jane Doe",
    email: "jane@example.com",
    company: "Example Co",
    service: "Strategy",
    message: "We would like to discuss a new digital strategy for our team.",
  }).success, true);
  assert.equal(leadStatusSchema.safeParse({
    status: "contacted",
    internalNote: "Followed up by email.",
    assigneeUserId: null,
    followUpAt: null,
  }).success, true);
  assert.equal(leadStatusSchema.safeParse({ status: "new", internalNote: "x".repeat(5001) }).success, false);
  assert.equal(mediaUpdateSchema.safeParse({ altText: "A warm-toned product photograph." }).success, true);
  assert.equal(mediaUpdateSchema.safeParse({ altText: "x".repeat(301) }).success, false);
});

test("catalog schemas validate package and service editor inputs", () => {
  assert.equal(packageInputSchema.safeParse({
    slug: "starter-plan",
    name: "Starter",
    priceMmk: 250000,
    priceLabel: "MMK 250,000",
    items: ["Monthly content plan"],
    featured: false,
    sortOrder: 1,
    isActive: true,
  }).success, true);
  assert.equal(packageInputSchema.safeParse({
    slug: "invalid",
    name: "Starter",
    priceMmk: -1,
    priceLabel: "MMK 250,000",
    items: [],
  }).success, false);
  assert.equal(serviceInputSchema.safeParse({
    slug: "brand-strategy",
    name: "Brand strategy",
    tagline: "Build a more memorable brand.",
    description: "Positioning, identity, and strategic direction for ambitious teams.",
    icon: "spark",
    accent: "#c88e55",
    sortOrder: 0,
    isActive: true,
  }).success, true);
});

test("team schemas normalize identity and require password confirmation", () => {
  const parsed = teamUserCreateSchema.safeParse({
    email: "  EDITOR@EXAMPLE.COM ",
    displayName: "Content Editor",
    role: "editor",
    temporaryPassword: "temporary-pass-123",
    currentPassword: "current-password",
  });
  assert.equal(parsed.success, true);
  if (parsed.success) assert.equal(parsed.data.email, "editor@example.com");
  assert.equal(teamUserCreateSchema.safeParse({
    email: "editor@example.com",
    displayName: "Editor",
    role: "editor",
    temporaryPassword: "short",
    currentPassword: "current-password",
  }).success, false);
  assert.equal(teamUserUpdateSchema.safeParse({ currentPassword: "current-password" }).success, false);
  assert.equal(teamUserUpdateSchema.safeParse({ role: "admin", currentPassword: "current-password" }).success, true);
});

test("password schema limits bcrypt input by UTF-8 bytes", () => {
  assert.equal(accountPasswordSchema.safeParse({ currentPassword: "old-password", newPassword: "valid-password" }).success, true);
  assert.equal(accountPasswordSchema.safeParse({ currentPassword: "old-password", newPassword: "é".repeat(37) }).success, false);
});

test("CSV output escapes delimiters and spreadsheet formulas", () => {
  assert.equal(csvCell('A "quote", value'), '"A ""quote"", value"');
  assert.equal(csvCell("=HYPERLINK(\"https://example.com\")"), '"\'=HYPERLINK(""https://example.com"")"');
  assert.equal(buildCsv(["Name", "Message"], [["Jane", "line 1\nline 2"]]), '"Name","Message"\r\n"Jane","line 1\nline 2"');
});

test("schedule checks require a valid future timestamp", () => {
  const now = new Date("2026-01-01T00:00:00.000Z");
  assert.equal(isFutureDate("2026-01-01T00:00:01.000Z", now), true);
  assert.equal(isFutureDate("2025-12-31T23:59:59.000Z", now), false);
  assert.equal(isFutureDate("not-a-date", now), false);
});

test("revision snapshots safely parse valid and malformed persisted data", () => {
  assert.deepEqual(parseRevisionSnapshot('{"title":"Version"}'), { title: "Version" });
  assert.equal(parseRevisionSnapshot("{broken"), null);
  assert.equal(parseRevisionSnapshot(null), null);
});

test("scheduled publishing updates due posts and case studies only", async () => {
  const batches: unknown[][] = [];
  const queries: string[] = [];
  const db = {
    prepare(sql: string) {
      queries.push(sql);
      return {
        bind() {
          return {
            async all() {
              if (sql.includes("FROM posts")) return { results: [{ id: "post-1", actor_user_id: "author-1" }] };
              return { results: [{ id: "case-1", actor_user_id: null }] };
            },
          };
        },
      };
    },
    async batch(statements: unknown[]) {
      batches.push(statements);
      return [];
    },
  } as unknown as D1Database;

  const result = await publishDueContent(db, new Date("2026-01-01T00:00:00.000Z"));
  assert.deepEqual(result, { posts: 1, caseStudies: 1 });
  assert.equal(batches.length, 2);
  assert.equal(batches.flat().length, 4);
  assert.equal(queries.some((sql) => sql.includes("NULL AS actor_user_id")), true);
});
