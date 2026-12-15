import assert from "node:assert/strict";
import test from "node:test";
import { mapCaseStudy, mapLead, mapPost, mapUser } from "@/lib/queries";

test("database mappers preserve account state and content schedules", () => {
  const user = mapUser({
    id: "user-1",
    email: "editor@example.com",
    display_name: "Editor",
    role: "editor",
    is_active: 1,
    must_change_password: 1,
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
  });
  assert.equal(user.isActive, true);
  assert.equal(user.mustChangePassword, true);

  const post = mapPost({
    id: "post-1",
    slug: "scheduled-post",
    title: "Scheduled Post",
    excerpt: "An excerpt for a scheduled post.",
    body: "Body",
    category_id: "category-1",
    author_id: "user-1",
    status: "draft",
    scheduled_at: "2026-01-02T00:00:00.000Z",
    published_at: null,
    featured: 0,
    sort_order: 0,
    seo_title: "Scheduled post title",
    seo_description: "A search description for this scheduled post.",
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
  });
  assert.equal(post.scheduledAt, "2026-01-02T00:00:00.000Z");
  assert.equal(post.publishedAt, undefined);
});

test("lead and case-study mappers expose operational metadata consistently", () => {
  const lead = mapLead({
    id: "lead-1",
    name: "Jane",
    email: "jane@example.com",
    company: "Example",
    service: "Strategy",
    message: "We would like to discuss a business challenge.",
    status: "contacted",
    internal_note: "Call tomorrow.",
    assignee_user_id: "user-1",
    assignee_name: "Editor",
    follow_up_at: "2026-01-03T00:00:00.000Z",
    follow_up_overdue: 1,
    created_at: "2026-01-01T00:00:00.000Z",
  });
  assert.equal(lead.internalNote, "Call tomorrow.");
  assert.equal(lead.assigneeName, "Editor");
  assert.equal(lead.followUpAt, "2026-01-03T00:00:00.000Z");
  assert.equal(lead.followUpOverdue, true);

  const study = mapCaseStudy({
    id: "case-1",
    slug: "sample-case",
    client: "Sample",
    title: "Sample case",
    service_category: "Strategy",
    challenge: "Challenge",
    strategy: "Strategy",
    execution: "Execution",
    results: "Results",
    testimonial: "",
    status: "draft",
    scheduled_at: "2026-01-04T00:00:00.000Z",
    featured: 0,
    sort_order: 0,
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
  }, { metrics: [] });
  assert.equal(study.scheduledAt, "2026-01-04T00:00:00.000Z");
});
