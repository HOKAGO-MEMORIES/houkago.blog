import "server-only";

import React, { type ComponentPropsWithoutRef, type ComponentType } from "react";
import * as jsxDevRuntime from "react/jsx-dev-runtime";
import * as jsxRuntime from "react/jsx-runtime";
import type { MDXComponents } from "mdx/types";
import type { MDXRemoteSerializeResult } from "next-mdx-remote";
import PostCodeBlock from "@/components/mdx/post-code-block";

interface MarkdownRendererProps {
  mdxSource: MDXRemoteSerializeResult;
  components?: MDXComponents;
}

const MarkdownImage = ({ alt, className, decoding, loading, ...props }: ComponentPropsWithoutRef<"img">) => {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      {...props}
      alt={alt ?? ""}
      className={["post-image", className]
        .filter(Boolean)
        .join(" ")}
      loading={loading ?? "lazy"}
      decoding={decoding ?? "async"}
    />
  );
};

function MarkdownHeading({
  as: Heading,
  id,
  children,
  ...props
}: ComponentPropsWithoutRef<"h2"> & { readonly as: "h2" | "h3" }) {
  if (!id) {
    return <Heading {...props}>{children}</Heading>;
  }

  return (
    <Heading {...props} id={id}>
      <a className="post-heading-anchor" href={`#${id}`}>
        {children}
        <span aria-hidden="true">#</span>
      </a>
    </Heading>
  );
}

function MarkdownPre({ children, ...props }: ComponentPropsWithoutRef<"pre">) {
  const language = (props as Record<string, unknown>)["data-language"];
  return (
    <PostCodeBlock
      {...props}
      language={typeof language === "string" ? language : undefined}
    >
      {children}
    </PostCodeBlock>
  );
}

function MarkdownTable({ children, ...props }: ComponentPropsWithoutRef<"table">) {
  return (
    <div
      className="post-table-scroll"
      role="region"
      aria-label="표"
      tabIndex={0}
    >
      <table {...props}>{children}</table>
    </div>
  );
}

const defaultComponents: MDXComponents = {
  img: MarkdownImage,
  h2: (props) => <MarkdownHeading {...props} as="h2" />,
  h3: (props) => <MarkdownHeading {...props} as="h3" />,
  pre: MarkdownPre,
  table: MarkdownTable,
};

const MarkdownRenderer = ({ mdxSource, components }: MarkdownRendererProps) => {
  const fullScope = {
    opts: process.env.NODE_ENV === "production" ? jsxRuntime : jsxDevRuntime,
    frontmatter: mdxSource.frontmatter,
    ...mdxSource.scope,
  };
  const keys = Object.keys(fullScope);
  const values = Object.values(fullScope);
  // The source is compiled with next-mdx-remote's RSC mode and evaluated only in this server module.
  const evaluate = Reflect.construct(
    Function,
    keys.concat(mdxSource.compiledSource),
  );
  const Content = (evaluate.apply(evaluate, values) as {
    default: ComponentType<{ components?: MDXComponents }>;
  }).default;

  return <Content components={{ ...defaultComponents, ...components }} />;
};

export default MarkdownRenderer;
