import type { ReactNode } from 'react';
import { Button, Tag as AriaTag, type TagProps as AriaTagProps } from 'react-aria-components';
import { textStyles } from '@updown/tokens';
import type { PropValue } from '@updown/contracts';
import { Icon, renderIconSlot, type IconSlot } from '@updown/icons';
import contract from './Tag.contract.json';
import { useTagGroupContext } from '../tag-group/TagGroup.tsx';
import styles from './Tag.module.css';

export type TagSize = PropValue<typeof contract, 'size'>;
export type TagVariant = PropValue<typeof contract, 'variant'>;

export interface TagProps extends Omit<AriaTagProps, 'className' | 'style' | 'children'> {
  variant?: TagVariant;
  /** Icon before the label: a name from icons.json, or a React element. Decorative. */
  icon?: IconSlot;
  /** The text; also the tag’s accessible name (set textValue when it isn’t plain text). */
  children?: ReactNode;
  className?: string;
}

const LABEL_STYLE: Record<TagSize, string> = {
  small: textStyles['Label/Small'],
  medium: textStyles['Label/Medium'],
  large: textStyles['Label/Large'],
};

// A Tag lives in a Tag Group, which gives it its size and makes it selectable (selectionMode)
// and removable (onRemove). React Aria reflects these as data-selected and
// data-allows-removing (a disabled tag shows no remove button, as it can't be removed), plus data-hovered, data-pressed, data-focus-visible and data-disabled.
export function Tag({ variant = contract.props.variant.default, icon, children, className, textValue, ...rest }: TagProps) {
  const group = useTagGroupContext();
  const size = group?.size ?? contract.props.size.default;
  const text = textValue ?? (typeof children === 'string' ? children : undefined);
  return (
    <AriaTag
      data-part="container"
      {...group?.itemProps}
      {...rest}
      textValue={text}
      className={[styles.tag, LABEL_STYLE[size], className].filter(Boolean).join(' ')}
      data-size={size}
      data-variant={variant}
    >
      {({ allowsRemoving, isDisabled }) => (
        <>
          <span className={styles.overlay} data-part="state-overlay" aria-hidden="true" />
          {icon != null && (
            <span className={styles.icon} data-part="icon" aria-hidden="true">
              {renderIconSlot(icon)}
            </span>
          )}
          <span className={styles.label} data-part="label">
            {children}
          </span>
          {allowsRemoving && !isDisabled && (
            <Button slot="remove" className={styles.remove} aria-label={`${group?.removeLabel ?? 'Remove'}${text ? ` ${text}` : ''}`} data-part="remove">
              <Icon name="close" />
            </Button>
          )}
          <span className={styles.focusRing} data-part="focus-ring" aria-hidden="true" />
        </>
      )}
    </AriaTag>
  );
}
