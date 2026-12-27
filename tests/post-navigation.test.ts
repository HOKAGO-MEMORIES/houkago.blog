import { describe, expect, it } from "vitest";

import {
  getPostRoute,
  getTagRoute,
  parsePostSlugRouteParam,
  parseTagRouteParam,
} from "@/lib/post-navigation";

describe("post navigation", () => {
  it.each(["정렬-1.0_소개", "a\u0301", "𐐀".repeat(200)])("round trips %s", (slug) => {
    const path = getPostRoute({ slug });
    expect(path).toBe(`/blog/${encodeURIComponent(slug)}`);
    expect(parsePostSlugRouteParam(path.slice("/blog/".length))).toBe(slug.normalize("NFC"));
  });

  it.each(["", ".", "..", "CS", "Blog", "project", "algorithm", "DEVELOPMENT", "a b", "a/b",
    "a%252Fb", "a%23b", "a?b", "x".repeat(201)])("rejects a non-post segment %s", (slug) => {
    expect(parsePostSlugRouteParam(slug)).toBeNull();
  });
});

describe("tag navigation", () => {
  it.each([
    ["graph", "/blog/tag/graph"],
    ["graph-theory", "/blog/tag/graph-theory"],
    ["그래프 탐색", "/blog/tag/%EA%B7%B8%EB%9E%98%ED%94%84%20%ED%83%90%EC%83%89"],
  ])("encodes %s as a tag route", (tag, route) => {
    expect(getTagRoute(tag)).toBe(route);
  });

  it("decodes an encoded Unicode tag exactly once", () => {
    expect(parseTagRouteParam("%EA%B7%B8%EB%9E%98%ED%94%84%20%ED%83%90%EC%83%89"))
      .toBe("그래프 탐색");
    expect(parseTagRouteParam("%2520")).toBe("%20");
  });

  it.each(["", "%20%20", "%E0%A4%A"])("rejects invalid tag segment %s", (value) => {
    expect(parseTagRouteParam(value)).toBeNull();
  });
});
