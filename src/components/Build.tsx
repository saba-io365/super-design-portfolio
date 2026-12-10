import type { CSSProperties, ReactNode } from 'react';
import { cx } from '../utils/dom';

type TextTag = 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'span' | 'div' | 'li' | 'figcaption' | 'dt' | 'dd';

interface TextProps {
  id: string;
  lines: readonly string[];
  as?: TextTag;
  className?: string;
  priority?: number;
  label?: string;
  style?: CSSProperties;
}

/**
 * A text component that only exists after an agent types it.
 * Line spans are pre-created and the final height is reserved by the
 * registry, so construction never moves the layout.
 */
export function BuiltText({
  id,
  lines,
  as: Tag = 'p',
  className,
  priority = 5,
  label,
  style,
}: TextProps) {
  return (
    <Tag
      className={cx('build-text', className)}
      data-build="text"
      data-id={id}
      data-lines={JSON.stringify(lines)}
      data-priority={priority}
      data-label={label ?? id}
      style={style}
    >
      <span className="sr-only">{lines.join(' ')}</span>
      {lines.map((_, index) => (
        <span className="tw-line" aria-hidden="true" key={`${id}-line-${index}`} />
      ))}
    </Tag>
  );
}

interface BuiltLinkProps {
  id: string;
  lines: readonly string[];
  href: string;
  className?: string;
  priority?: number;
}

export function BuiltLink({ id, lines, href, className, priority = 6 }: BuiltLinkProps) {
  return (
    <a
      className={cx('build-text', className)}
      href={href}
      data-build="text"
      data-id={id}
      data-lines={JSON.stringify(lines)}
      data-priority={priority}
      data-label={id}
      aria-label={lines.join(' ')}
    >
      {lines.map((_, index) => (
        <span className="tw-line" aria-hidden="true" key={`${id}-line-${index}`} />
      ))}
    </a>
  );
}

interface IconProps {
  id: string;
  children: ReactNode;
  className?: string;
  priority?: number;
}

export function BuiltIcon({ id, children, className, priority = 3 }: IconProps) {
  return (
    <span
      className={cx('build-icon', className)}
      data-build="icon"
      data-id={id}
      data-priority={priority}
      data-label={id}
      aria-hidden="true"
    >
      {children}
    </span>
  );
}

export function BuiltDivider({
  id,
  className,
}: {
  id: string;
  className?: string;
}) {
  return (
    <span
      className={cx('build-divider', className)}
      data-build="divider"
      data-id={id}
      data-priority={2}
      data-label={id}
      aria-hidden="true"
    />
  );
}
