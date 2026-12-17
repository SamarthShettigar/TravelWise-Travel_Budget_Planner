import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

/**
 * Portal-backed modal that renders above the fixed navbar and stays scrollable on short viewports.
 */
export default function Modal({
  isOpen,
  onClose,
  children,
  maxWidth = 'max-w-lg',
  showCloseButton = true,
  className = '',
}) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[60] overflow-y-auto bg-black/70 backdrop-blur-sm p-4 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className="flex min-h-full items-center justify-center">
        <div className={`bento-card w-full ${maxWidth} relative max-h-[90vh] overflow-y-auto ${className}`}>
          {showCloseButton && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="absolute top-5 right-5 text-slate-300 hover:text-white cursor-pointer"
            >
              <X />
            </button>
          )}
          {children}
        </div>
      </div>
    </div>,
    document.body
  );
}
