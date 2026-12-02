import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
export default function Modal({
  title,
  children,
  onClose,
  wide = false,
  dismissible = true,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  wide?: boolean;
  dismissible?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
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
      aria-label={title}
      className={`modal ${wide ? 'modal-wide' : ''}`}
      onCancel={(e) => {
        e.preventDefault();
        if (dismissible) onClose();
      }}
      onClick={(e) => {
        if (!dismissible || e.target !== e.currentTarget) return;
        const bounds = e.currentTarget.getBoundingClientRect();
        if (
          e.clientX < bounds.left ||
          e.clientX > bounds.right ||
          e.clientY < bounds.top ||
          e.clientY > bounds.bottom
        )
          onClose();
      }}
    >
      <header>
        <h2>{title}</h2>
        {dismissible && (
          <button className="icon-button" onClick={onClose} aria-label="বন্ধ করুন / Close">
            <X size={21} />
          </button>
        )}
      </header>
      {children}
    </dialog>
  );
}
