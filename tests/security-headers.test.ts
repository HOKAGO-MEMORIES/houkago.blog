import { describe, expect, it } from "vitest";
import nextConfig from "../next.config.mjs";

describe("production response headers", () => {
  it("protects all routes while allowing static hydration, analytics and embedded videos", async () => {
    const [rule] = await nextConfig.headers();
    expect(rule.source).toBe("/:path*");
    const headers = new Map(rule.headers.map(({ key, value }) => [key, value]));
    expect(nextConfig.poweredByHeader).toBe(false);
    expect(headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(headers.get("X-Frame-Options")).toBe("DENY");
    expect(headers.get("Referrer-Policy")).toBe("strict-origin-when-cross-origin");
    expect(headers.get("Permissions-Policy")).toContain("camera=()");
    expect(headers.get("Strict-Transport-Security")).toBe("max-age=31536000");
    const csp = headers.get("Content-Security-Policy");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("script-src-attr 'none'");
    expect(csp).toContain("https://www.youtube-nocookie.com");
    expect(csp).toContain("https://www.googletagmanager.com");
    expect(csp).not.toContain("'unsafe-eval'");
  });
});
