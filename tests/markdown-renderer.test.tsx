import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { MDXContent } from "@/components/mdx-content";
import { blogMDXComponents } from "@/components/mdx/blog-components";
import { getSerializedMDX } from "@/lib/mdx";

describe("server MDX renderer", () => {
  it("renders blog components and interactive code without serializing component functions", async () => {
    const mdxSource = await getSerializedMDX(
      [
        "## OCI 복구 확인",
        "",
        '<Callout title="운영 전제" tone="warning">',
        "OCI Console 권한을 가진 자신의 인스턴스에서만 진행한다.",
        "</Callout>",
        "",
        "| 계층 | 확인 |",
        "|---|---|",
        "| OCI Security List | ingress |",
        "| host firewall | INPUT chain |",
        "",
        "```bash",
        "sudo iptables -L INPUT -n --line-numbers",
        "```",
      ].join("\n"),
    );

    expect(mdxSource.compiledSource).not.toContain("useMDXComponents");

    const markup = renderToStaticMarkup(
      <MDXContent
        id="oci-regression"
        mdxSource={mdxSource}
        components={blogMDXComponents}
      />,
    );

    expect(markup).toContain('id="oci-regression"');
    expect(markup).toContain('class="post-callout"');
    expect(markup).toContain("OCI Console 권한을 가진 자신의 인스턴스");
    expect(markup).toContain('class="post-table-scroll"');
    expect(markup).toContain('data-language="bash"');
    expect(markup).toContain("iptables");
    expect(markup).toContain('aria-label="복사"');
  });
});
