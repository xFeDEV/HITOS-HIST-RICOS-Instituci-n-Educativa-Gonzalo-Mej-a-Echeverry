import { useLayoutEffect, useRef } from 'react';

// La pila nativa de diálogos restringe el foco y Escape al visor superior.
export function useModalDialog(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!open || !dialog) return;

    const root = document.documentElement;
    const overflow = root.style.overflowY;
    root.style.overflowY = 'hidden';
    dialog.showModal();

    return () => {
      dialog.close();
      root.style.overflowY = overflow;
    };
  }, [open]);

  return {
    ref,
    onCancel: (event: React.SyntheticEvent<HTMLDialogElement>) => {
      event.preventDefault();
      onClose();
    },
    onClick: (event: React.MouseEvent<HTMLDialogElement>) => {
      if (event.target === event.currentTarget) onClose();
    },
  };
}
