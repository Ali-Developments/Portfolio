"use client";

import React from "react";
import Link from "next/link";
import { isSafeMarkdownHref } from "@/lib/ask-ali/contract";

function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  // Parse **bold**, `code`, and [label](href) safely without HTML injection
  const tokenRegex =
    /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, index) => {
    const key = `${keyPrefix}-${index}`;
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={key} className="ask-md-strong">
          {part.slice(2, -2)}
        </strong>
      );
    }

    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code key={key} className="ask-md-code">
          {part.slice(1, -1)}
        </code>
      );
    }

    const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (linkMatch) {
      const [, label, href] = linkMatch;
      if (!isSafeMarkdownHref(href)) {
        return <span key={key}>{label}</span>;
      }
      if (href.startsWith("/")) {
        return (
          <Link key={key} href={href} className="ask-md-link">
            {label}
          </Link>
        );
      }
      return (
        <a
          key={key}
          href={href}
          target={href.startsWith("mailto:") ? undefined : "_blank"}
          rel={href.startsWith("mailto:") ? undefined : "noopener noreferrer"}
          className="ask-md-link"
        >
          {label}
        </a>
      );
    }

    return <React.Fragment key={key}>{part}</React.Fragment>;
  });
}

interface SafeMarkdownProps {
  content: string;
}

export function SafeMarkdown({ content }: SafeMarkdownProps) {
  const blocks = content
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  return (
    <div className="ask-md-root">
      {blocks.map((block, blockIdx) => {
        const lines = block.split("\n").map((line) => line.trim());
        const isBulletList = lines.every((line) => /^[-*•]\s+/.test(line));

        if (isBulletList) {
          return (
            <ul key={`b-${blockIdx}`} className="ask-md-list">
              {lines.map((line, lineIdx) => (
                <li key={`li-${blockIdx}-${lineIdx}`}>
                  {renderInline(
                    line.replace(/^[-*•]\s+/, ""),
                    `li-${blockIdx}-${lineIdx}`,
                  )}
                </li>
              ))}
            </ul>
          );
        }

        return (
          <p key={`p-${blockIdx}`} className="ask-md-p">
            {lines.map((line, lineIdx) => (
              <React.Fragment key={`ln-${blockIdx}-${lineIdx}`}>
                {lineIdx > 0 && <br />}
                {renderInline(line, `p-${blockIdx}-${lineIdx}`)}
              </React.Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}
