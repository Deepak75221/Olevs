import type { CSSProperties } from 'react';

interface Props {
  lines: string[];
  as?: 'h1' | 'h2';
  id?: string;
  className?: string;
  /** Optional per-line indent in em, for staggered editorial setting. */
  indents?: number[];
}

/**
 * A multi-line serif headline. Each line sits in its own clipping mask so it
 * can rise into view; spaces between lines keep the accessible name readable.
 */
export function EditorialHeading({ lines, as: Tag = 'h2', id, className = 't-title', indents }: Props) {
  return (
    <Tag id={id} className={className} tabIndex={-1}>
      {lines.map((line, i) => (
        <span key={line} className="line-mask" data-line-mask>
          {i > 0 && ' '}
          <span
            className="line"
            data-line
            style={indents?.[i] ? ({ paddingLeft: `${indents[i]}em` } as CSSProperties) : undefined}
          >
            {line}
          </span>
        </span>
      ))}
    </Tag>
  );
}
