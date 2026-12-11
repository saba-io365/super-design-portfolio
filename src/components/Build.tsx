import { useId, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type CSSProperties, type ReactNode } from 'react';
import { useBuildTarget } from '../hooks/useBuildTarget';
import { cx } from '../utils/dom';

type TextTag = 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'span' | 'div' | 'li' | 'figcaption' | 'dt' | 'dd' | 'pre' | 'strong' | 'code';

interface TextProps {
  id: string;
  lines: readonly string[];
  as?: TextTag;
  className?: string;
  priority?: number;
  label?: string;
  roleHint?: string;
  style?: CSSProperties;
  scrollCaret?: boolean;
  durationMs?: number;
  enterFromEdge?: boolean;
}

function TextLayers({ lines, linked = false }: { lines: readonly string[]; linked?: boolean }) {
  return (
    <>
      {!linked && <span className="sr-only">{lines.join(' ')}</span>}
      <span className="build-reserve" aria-hidden="true">
        {lines.map((line, index) => <span className="build-line" key={index}>{line}</span>)}
      </span>
      <span className="build-content" aria-hidden="true">
        {lines.map((_, index) => <span className="tw-line build-line" key={index} />)}
      </span>
    </>
  );
}

export function BuiltText({ id, lines, as: Tag = 'p', className, priority = 5, label, roleHint, style, scrollCaret, durationMs, enterFromEdge }: TextProps) {
  const ref = useBuildTarget();
  return (
    <Tag ref={ref} className={cx('build-text', className)} data-build="text" data-id={id}
      data-lines={JSON.stringify(lines)} data-priority={priority} data-role={roleHint} data-follow-caret={scrollCaret || undefined}
      data-duration={durationMs} data-enter-from-edge={enterFromEdge || undefined} data-label={label ?? id} style={style}>
      <TextLayers lines={lines} />
    </Tag>
  );
}

export function BuiltLink({ id, lines, href, className, priority = 5 }: {
  id: string;
  lines: readonly string[];
  href: string;
  className?: string;
  priority?: number;
}) {
  return (
    <a className={cx('build-text', className)} href={href} data-build="nav" data-id={id} data-lines={JSON.stringify(lines)}
      data-priority={priority} data-label={lines.join(' ')} aria-label={lines.join(' ')}>
      <TextLayers lines={lines} linked />
    </a>
  );
}

export function BuiltIcon({ id, children, className, priority = 6 }: { id?: string; children?: ReactNode; className?: string; priority?: number }) {
  const generatedId = useId();
  const ref = useBuildTarget();
  return (
    <span ref={ref} className={cx('build-icon', className)} data-build="icon" data-id={id ?? generatedId} data-priority={priority} data-role="designer" aria-hidden="true">
      <span className="icon-reveal">{children}</span>
    </span>
  );
}

function WordTarget({ children, className }: { children: string; className?: string }) {
  const id = useId();
  return <BuiltText id={id} as="span" className={cx('build-words', className)} lines={[children]} priority={7} label={children} />;
}

export function TypeWords({ children, className }: { children: string; className?: string }) {
  return <WordTarget key={children} className={className}>{children}</WordTarget>;
}

interface ActionContent {
  label?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  priority?: number;
}

type ActionProps = ActionContent & (
  | ({ href: string } & AnchorHTMLAttributes<HTMLAnchorElement>)
  | ({ href?: never } & ButtonHTMLAttributes<HTMLButtonElement>)
);

export function BuildAction(props: ActionProps) {
  const { label, leading, trailing, priority = 8, className, children, ...attributes } = props;
  const ref = useBuildTarget();
  const id = useId();
  const build = {
    ref,
    className: cx('build-action', className),
    'data-build': label ? 'control' : 'button',
    'data-id': id,
    'data-lines': label ? JSON.stringify([label]) : undefined,
    'data-priority': priority,
    'data-label': label ?? attributes['aria-label'],
    'aria-label': attributes['aria-label'] ?? label,
  };

  const content = (
    <>
      {leading && <span className="action-icon" aria-hidden="true">{leading}</span>}
      {label && <span className="build-text build-words action-label"><TextLayers lines={[label]} linked /></span>}
      {children}
      {trailing && <span className="action-icon" aria-hidden="true">{trailing}</span>}
    </>
  );

  if (props.href !== undefined) {
    return <a {...attributes as AnchorHTMLAttributes<HTMLAnchorElement>} {...build}>{content}</a>;
  }
  return <button type="button" {...attributes as ButtonHTMLAttributes<HTMLButtonElement>} {...build}>{content}</button>;
}
