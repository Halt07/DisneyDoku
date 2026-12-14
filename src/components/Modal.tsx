import React from 'react';
import * as Dialog from '@radix-ui/react-dialog';

// The shell every modal shares: a dimmed backdrop and a white card, built on Radix Dialog for
// keyboard and screen reader support. Escape or a click on the backdrop closes it, Tab stays
// inside it while it's open, and focus goes back to whatever opened it when it closes.
// Each modal must put its heading in a <ModalTitle>, which names the dialog for screen readers.

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  // Sizing and layout for the card, e.g. 'max-w-md overflow-hidden'
  className?: string;
  children: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, className = '', children }) => {
  // Radix only returns focus to a Dialog.Trigger, and our modals are opened by ordinary buttons
  // (or by finishing the puzzle), so remember what had focus and go back to it ourselves.
  const returnFocusTo = React.useRef<HTMLElement | null>(null);

  return (
    <Dialog.Root open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <Dialog.Content
            aria-describedby={undefined}
            onOpenAutoFocus={() => { returnFocusTo.current = document.activeElement as HTMLElement | null; }}
            onCloseAutoFocus={(e) => {
              e.preventDefault();
              if (returnFocusTo.current?.isConnected) returnFocusTo.current.focus();
            }}
            className={`relative bg-white rounded-2xl shadow-2xl w-full focus:outline-none ${className}`}
          >
            {children}
          </Dialog.Content>
        </Dialog.Overlay>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export const ModalTitle = Dialog.Title;
