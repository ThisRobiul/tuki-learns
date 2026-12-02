import { useEffect, useId, useRef, type ReactNode } from 'react';

/** Native modal stacking lets a later break/parent dialog own focus and Escape correctly. */
export default function StudioDialog({
  title,
  children,
  className = 'studio-dialog',
  onClose,
  alert = false,
}: {
  title: string;
  children: ReactNode;
  className?: string;
  onClose: () => void;
  alert?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const openedAt = window.location.href;
    dialog.showModal();
    return () => {
      dialog.close();
      // React may remove the dialog before cleanup, losing native return focus.
      queueMicrotask(() => {
        if (
          dialog.open ||
          !opener?.isConnected ||
          window.location.href !== openedAt ||
          opener.closest('[inert]') ||
          opener.matches(':disabled') ||
          opener.getClientRects().length === 0
        )
          return;
        const active = document.activeElement;
        if (
          active &&
          active !== document.body &&
          active !== document.documentElement &&
          active.isConnected &&
          !dialog.contains(active)
        )
          return;
        if (
          [...document.querySelectorAll<HTMLDialogElement>('dialog[open]')].some(
            (remaining) => !remaining.contains(opener),
          )
        )
          return;
        opener.focus({ preventScroll: true });
      });
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className={`${className} studio-native-dialog`}
      aria-labelledby={titleId}
      role={alert ? 'alertdialog' : undefined}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const box = event.currentTarget.getBoundingClientRect();
        if (
          event.clientX < box.left ||
          event.clientX > box.right ||
          event.clientY < box.top ||
          event.clientY > box.bottom
        )
          onClose();
      }}
    >
      <h2 id={titleId} className="studio-dialog-title">
        {title}
      </h2>
      {children}
    </dialog>
  );
}
