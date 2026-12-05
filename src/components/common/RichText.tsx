import React from 'react';

interface RichTextProps {
  text: string;
  className?: string;
}

/**
 * Renders lightweight inline formatting (**bold** and `code`) without raw syntax artifacts.
 */
export const RichText: React.FC<RichTextProps> = ({ text, className = '' }) => {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return (
    <span className={className}>
      {tokens.map((token, idx) => {
        if (token.startsWith('**') && token.endsWith('**')) {
          return (
            <strong key={idx} className="font-semibold text-ink dark:text-ink-dark">
              {token.slice(2, -2)}
            </strong>
          );
        }
        if (token.startsWith('`') && token.endsWith('`')) {
          return (
            <code
              key={idx}
              className="rounded bg-paper-subtle px-1.5 py-0.5 font-mono text-[0.875em] font-medium text-brand-800 dark:bg-surface-dark-subtle dark:text-brand-300"
            >
              {token.slice(1, -1)}
            </code>
          );
        }
        return <React.Fragment key={idx}>{token}</React.Fragment>;
      })}
    </span>
  );
};
