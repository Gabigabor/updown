import type { ReactNode } from 'react';
import {
  Text,
  UNSTABLE_Toast as AriaToast,
  UNSTABLE_ToastContent as AriaToastContent,
  UNSTABLE_ToastQueue as AriaToastQueue,
  UNSTABLE_ToastRegion as AriaToastRegion,
  type QueuedToast,
} from 'react-aria-components';
import { textStyles } from '@updown/tokens';
import type { PropValue } from '@updown/contracts';
import { Icon } from '@updown/icons';
import contract from './Toast.contract.json';
import { Button } from '../button/Button.tsx';
import { IconButton } from '../icon-button/IconButton.tsx';
import styles from './Toast.module.css';

export type ToastVariant = PropValue<typeof contract, 'variant'>;

/** The status icon of each variant (Neutral uses the info icon), as in Alert. */
const ICON: Record<ToastVariant, 'info' | 'success' | 'warning' | 'error'> = {
  neutral: 'info',
  info: 'info',
  success: 'success',
  warning: 'warning',
  error: 'error',
};

/** What a toast shows. */
export interface ToastContent {
  variant?: ToastVariant;
  /** What happened, in a few words. */
  title: ReactNode;
  /** Optional detail. */
  description?: ReactNode;
  /** One action, e.g. { label: 'Undo', onAction }. The toast closes after it. */
  action?: { label: string; onAction?: () => void };
}

/** The app’s toast queue. Show a toast with showToast(); render one ToastRegion near the root. */
export const toastQueue = new AriaToastQueue<ToastContent>({ maxVisibleToasts: 3 });

/**
 * Shows a toast. It closes after 5 seconds, or stays until closed when it has an action
 * (so the action can be reached). Returns its key, for toastQueue.close(key).
 */
export function showToast(content: ToastContent, options: { timeout?: number } = {}) {
  return toastQueue.add(content, { timeout: options.timeout ?? (content.action ? undefined : 5000) });
}

interface PartsProps extends ToastContent {
  closeLabel: string;
  onClose?: () => void;
  live: boolean;
}

// A toast is an Alert turned inside out (the alert's content colour is its background) and is
// locked to Light mode (data-theme="light"), so it stays dark and the inverse text Button and
// Icon Button read on every variant.
// The parts inside a toast; inside a real toast, title and description name and describe it.
function ToastParts({ variant = contract.props.variant.default, title, description, action, closeLabel, onClose, live }: PartsProps) {
  const TitleTag = live ? Text : 'div';
  return (
    <>
      <span className={styles.icon} data-part="icon" aria-hidden="true">
        <Icon name={ICON[variant]} />
      </span>
      <div className={styles.text}>
        <TitleTag {...(live ? { slot: 'title' } : {})} className={[styles.title, textStyles['Title/Small']].join(' ')} data-part="title">
          {title}
        </TitleTag>
        {description != null && (
          <TitleTag {...(live ? { slot: 'description' } : {})} className={[styles.description, textStyles['Body/Medium']].join(' ')} data-part="description">
            {description}
          </TitleTag>
        )}
      </div>
      {action != null && (
        <Button
          // Inside a live toast, React Aria reserves Button slots for close; slot={null} opts out.
          slot={null}
          appearance="text"
          variant="inverse"
          size="small"
          onPress={() => {
            action.onAction?.();
            onClose?.();
          }}
          data-part="action"
        >
          {action.label}
        </Button>
      )}
      <IconButton
        appearance="text"
        variant="inverse"
        size="small"
        icon="close"
        aria-label={closeLabel}
        onPress={onClose}
        {...(live ? { slot: 'close' } : {})}
        data-part="close"
      />
    </>
  );
}

export interface ToastPanelProps extends ToastContent {
  closeLabel?: string;
  onClose?: () => void;
  className?: string;
}

/** One toast drawn in place, without the queue: for previews and documentation. */
export function ToastPanel({ variant = contract.props.variant.default, closeLabel = 'Close', className, ...content }: ToastPanelProps) {
  return (
    <div className={[styles.toast, className].filter(Boolean).join(' ')} data-variant={variant} data-theme="light" data-part="container">
      <ToastParts {...content} variant={variant} closeLabel={closeLabel} live={false} />
    </div>
  );
}

export interface ToastRegionProps {
  /** Defaults to the shared toastQueue. */
  queue?: AriaToastQueue<ToastContent>;
  /** Accessible name of each toast’s close button. */
  closeLabel?: string;
  className?: string;
}

/** Where toasts appear: the bottom end of the screen, newest on top. Render one per app. */
export function ToastRegion({ queue = toastQueue, closeLabel = 'Close', className }: ToastRegionProps) {
  return (
    <AriaToastRegion queue={queue} className={[styles.region, className].filter(Boolean).join(' ')} data-part="region">
      {({ toast }: { toast: QueuedToast<ToastContent> }) => {
        const variant = toast.content.variant ?? contract.props.variant.default;
        return (
          <AriaToast toast={toast} className={styles.toast} data-variant={variant} data-theme="light" data-part="container">
            <AriaToastContent className={styles.content}>
              <ToastParts {...toast.content} variant={variant} closeLabel={closeLabel} onClose={() => queue.close(toast.key)} live />
            </AriaToastContent>
          </AriaToast>
        );
      }}
    </AriaToastRegion>
  );
}
