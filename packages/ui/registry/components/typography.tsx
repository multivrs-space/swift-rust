import type * as React from "react";
import { cn } from "@/lib/utils";

export type HeadingLevel = 1 | 2 | 3 | 4;

const HEADINGS: Record<HeadingLevel, string> = {
  1: "text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl",
  2: "text-2xl font-semibold leading-tight tracking-tight sm:text-3xl",
  3: "text-xl font-semibold leading-snug tracking-tight",
  4: "text-base font-semibold leading-snug",
};

export interface HeadingProps extends React.HTMLAttributes<HTMLHeadingElement> {
  /** The heading's place in the page outline. */
  level?: HeadingLevel;
  /** Its size, when that should differ from its level. */
  size?: HeadingLevel;
}

export function Heading({ level = 2, size = level, className, ...props }: HeadingProps) {
  const Tag = `h${level}` as const;
  return (
    <Tag className={cn("text-balance text-foreground", HEADINGS[size], className)} {...props} />
  );
}

export type TextVariant = "body" | "lead" | "small" | "muted";

const TEXT: Record<TextVariant, string> = {
  body: "text-base leading-7 text-foreground",
  lead: "text-lg leading-8 text-muted-foreground sm:text-xl",
  small: "text-sm leading-6 text-foreground",
  muted: "text-sm leading-6 text-muted-foreground",
};

export interface TextProps extends React.HTMLAttributes<HTMLParagraphElement> {
  variant?: TextVariant;
}

export function Text({ variant = "body", className, ...props }: TextProps) {
  return <p className={cn("text-pretty", TEXT[variant], className)} {...props} />;
}

export function Quote({ className, ...props }: React.BlockquoteHTMLAttributes<HTMLQuoteElement>) {
  return (
    <blockquote
      className={cn(
        "border-l-2 border-foreground pl-5 text-lg leading-8 text-foreground [&_cite]:mt-2 [&_cite]:block [&_cite]:text-sm [&_cite]:not-italic [&_cite]:text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

export function InlineCode({ className, ...props }: React.HTMLAttributes<HTMLElement>) {
  return (
    <code
      className={cn("rounded-md bg-muted px-1.5 py-0.5 font-mono text-[0.875em]", className)}
      {...props}
    />
  );
}

/** Styles plain HTML inside it, such as rendered Markdown. */
export function Prose({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "max-w-[68ch] text-base leading-7 text-foreground",
        "[&>*+*]:mt-5 [&>h2]:mt-12 [&>h3]:mt-8 [&>:is(h1,h2,h3,h4)+*]:mt-3",
        "[&_h1]:text-4xl [&_h1]:font-semibold [&_h1]:tracking-tight",
        "[&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:tracking-tight",
        "[&_h3]:text-xl [&_h3]:font-semibold [&_h4]:font-semibold",
        "[&_a]:font-medium [&_a]:underline [&_a]:decoration-from-font [&_a]:underline-offset-4",
        "[&_li+li]:mt-2 [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6 [&_li]:marker:text-muted-foreground",
        "[&_blockquote]:border-l-2 [&_blockquote]:border-foreground [&_blockquote]:pl-5",
        "[&_:not(pre)>code]:rounded-md [&_:not(pre)>code]:bg-muted [&_:not(pre)>code]:px-1.5 [&_:not(pre)>code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.875em]",
        "[&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:border [&_pre]:border-border [&_pre]:bg-muted [&_pre]:p-4 [&_pre]:leading-6",
        "[&_table]:w-full [&_table]:text-sm [&_td]:border-t [&_td]:border-border [&_td]:py-2.5 [&_td]:pr-4 [&_th]:py-2.5 [&_th]:pr-4 [&_th]:text-left [&_th]:font-semibold",
        "[&_hr]:border-border [&_img]:rounded-xl",
        className,
      )}
      {...props}
    />
  );
}
