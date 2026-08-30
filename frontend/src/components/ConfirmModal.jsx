import React from "react";
import {
  motion,
  AnimatePresence
} from "motion/react";

import {
  AlertTriangle,
  X
} from "lucide-react";

export default function ConfirmModal({
  open,
  title,
  description,
  confirmText = "Confirm",
  cancelText = "Cancel",
  danger = false,
  loading = false,
  icon: Icon = AlertTriangle,
  onConfirm,
  onCancel,
  children
}) {
  return (
    <AnimatePresence>

      {open && (
        <motion.div
          className="confirm-modal-backdrop"
          initial={{
            opacity: 0
          }}
          animate={{
            opacity: 1
          }}
          exit={{
            opacity: 0
          }}
          onMouseDown={
            loading
              ? undefined
              : onCancel
          }
        >

          <motion.div
            className="confirm-modal"
            initial={{
              opacity: 0,
              y: 20,
              scale: 0.96
            }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1
            }}
            exit={{
              opacity: 0,
              y: 12,
              scale: 0.96
            }}
            transition={{
              duration: 0.18
            }}
            onMouseDown={e =>
              e.stopPropagation()
            }
          >

            <button
              type="button"
              className="confirm-modal-close"
              onClick={onCancel}
              disabled={loading}
            >
              <X size={17} />
            </button>

            <div
              className={
                danger
                  ? "confirm-modal-icon danger"
                  : "confirm-modal-icon"
              }
            >
              <Icon size={22} />
            </div>

            <h2>
              {title}
            </h2>

            <p>
              {description}
            </p>

            {children && (
              <div className="confirm-modal-content">
                {children}
              </div>
            )}

            <div className="confirm-modal-actions">

              <button
                type="button"
                className="secondary"
                onClick={onCancel}
                disabled={loading}
              >
                {cancelText}
              </button>

              <motion.button
                type="button"
                className={
                  danger
                    ? "button-danger"
                    : "primary-button"
                }
                onClick={onConfirm}
                disabled={loading}
                whileTap={{
                  scale: 0.97
                }}
              >
                {loading
                  ? "Please wait..."
                  : confirmText
                }
              </motion.button>

            </div>

          </motion.div>

        </motion.div>
      )}

    </AnimatePresence>
  );
}