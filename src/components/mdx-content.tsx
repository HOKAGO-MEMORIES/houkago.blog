import "server-only";

import React from "react";
import type { MDXComponents } from "mdx/types";
import type { MDXRemoteSerializeResult } from "next-mdx-remote";
import MarkdownRenderer from "@/components/markdown-renderer";

interface MDXProps {
  id?: string;
  mdxSource: MDXRemoteSerializeResult;
  components?: MDXComponents;
}

export const MDXContent = ({ id, mdxSource, components }: MDXProps) => {
  return (
    <div id={id} className="post-body">
      <MarkdownRenderer mdxSource={mdxSource} components={components} />
    </div>
  );
};
