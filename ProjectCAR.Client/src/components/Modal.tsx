import { useEffect } from "react";
import type { ReactNode } from "react";
import { X } from "lucide-react";

interface ModalProps {
  title: string;
  description?: string;
  children: ReactNode;
  onClose: () => void;
  busy?: boolean;
}

export default function Modal({
  title,
  description,
  children,
  onClose,
  busy = false,
}: ModalProps) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !busy) {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose, busy]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center
                 justify-center bg-black/70 p-4
                 backdrop-blur-sm"
      onClick={() => !busy && onClose()}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(event) => event.stopPropagation()}
        className="max-h-[90vh] w-full max-w-2xl
                   overflow-y-auto rounded-2xl border
                   border-border bg-surface shadow-2xl"
      >
        <header className="flex items-start justify-between
                           border-b border-border p-6">
          <div>
            <h2 className="text-2xl font-bold">{title}</h2>

            {description && (
              <p className="mt-2 text-sm text-text-secondary">
                {description}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Bezárás"
            className="rounded-lg p-2 text-text-secondary
                       hover:bg-background hover:text-white
                       disabled:opacity-50"
          >
            <X size={22} />
          </button>
        </header>

        <div className="p-6">{children}</div>
      </section>
    </div>
  );
}