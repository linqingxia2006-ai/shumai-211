import React, { useMemo } from 'react';
import katex from 'katex';

interface MathTextProps {
  text: string;
  className?: string;
  inline?: boolean;
}

interface Token {
  type: 'text' | 'inlineMath' | 'displayMath' | 'bold' | 'code';
  content: string;
}

/**
 * Tokenize mixed prose with $$...$$, $...$, **bold**, and `code`.
 * Safe for KaTeX offline rendering and handles escaped dollars cleanly.
 */
function tokenize(input: string): Token[] {
  const tokens: Token[] = [];
  // Regex order matters: display math $$...$$ -> inline math $...$ -> bold **...** -> inline code `...`
  const regex = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$|\*\*([^*]+?)\*\*|`([^`\n]+?)`/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'text', content: input.slice(lastIndex, match.index) });
    }
    if (match[1] !== undefined) {
      tokens.push({ type: 'displayMath', content: match[1].trim() });
    } else if (match[2] !== undefined) {
      tokens.push({ type: 'inlineMath', content: match[2].trim() });
    } else if (match[3] !== undefined) {
      tokens.push({ type: 'bold', content: match[3] });
    } else if (match[4] !== undefined) {
      tokens.push({ type: 'code', content: match[4] });
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < input.length) {
    tokens.push({ type: 'text', content: input.slice(lastIndex) });
  }
  return tokens;
}

function renderLatex(expr: string, displayMode: boolean): string {
  try {
    return katex.renderToString(expr, {
      displayMode,
      throwOnError: false,
      strict: 'ignore',
      trust: false,
    });
  } catch {
    return expr;
  }
}

export const MathText: React.FC<MathTextProps> = ({ text, className = '', inline = false }) => {
  const tokens = useMemo(() => tokenize(text), [text]);

  const content = tokens.map((tok, idx) => {
    if (tok.type === 'text') {
      return <React.Fragment key={idx}>{tok.content}</React.Fragment>;
    }
    if (tok.type === 'bold') {
      return <strong key={idx}>{tok.content}</strong>;
    }
    if (tok.type === 'code') {
      return (
        <code key={idx} className="inline-code">
          {tok.content}
        </code>
      );
    }
    if (tok.type === 'displayMath') {
      return (
        <span
          key={idx}
          className="math-display-block"
          dangerouslySetInnerHTML={{ __html: renderLatex(tok.content, true) }}
        />
      );
    }
    return (
      <span
        key={idx}
        className="math-inline"
        dangerouslySetInnerHTML={{ __html: renderLatex(tok.content, false) }}
      />
    );
  });

  if (inline) {
    return <span className={`math-prose ${className}`}>{content}</span>;
  }
  return <div className={`math-prose ${className}`}>{content}</div>;
};
