import { useState } from "react";
import { Trash2, LoaderCircle } from "lucide-react";

import Modal from "./Modal";
import { getErrorMessage } from "../utils/getErrorMassage";

interface ConfirmDialogProps {
  title: string;
  message: string;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}

export default function ConfirmDialog({
  title,
  message,
  onClose,
  onConfirm,
}: ConfirmDialogProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleConfirm() {
    setLoading(true);
    setError("");

    try {
      await onConfirm();
      onClose();
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal title={title} onClose={onClose} busy={loading}>

      <div className="mb-5 flex h-14 w-14 items-center
                      justify-center rounded-full
                      bg-danger/10 text-danger">
        <Trash2 size={26} />
      </div>

      <p className="leading-relaxed text-text-secondary">
        {message}
      </p>

      {error && (
        <p className="mt-4 text-sm text-danger">{error}</p>
      )}

      <div className="mt-6 flex justify-end gap-3">

        <button
          className="btn-secondary"
          onClick={onClose}
          disabled={loading}
        >
          Mégse
        </button>

        <button
          className="flex items-center gap-2 rounded-xl
                     bg-danger px-5 py-3 font-semibold
                     text-white hover:bg-danger/80
                     disabled:opacity-50"
          onClick={() => void handleConfirm()}
          disabled={loading}
        >
          {loading
            ? <LoaderCircle size={18} className="animate-spin" />
            : <Trash2 size={18} />}

          Törlés
        </button>

      </div>
    </Modal>
  );
}