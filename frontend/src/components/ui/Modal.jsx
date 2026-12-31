import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import styles from './ui.module.css';

const Modal = ({ open, onClose, title, children }) => {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title || 'Dialog'}
      className={styles.modalBackdrop}
      onClick={onClose}
    >
      <div className={styles.modalDialog} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h2 style={{ fontSize: '22px', margin: 0 }}>{title}</h2>
          <button type="button" onClick={onClose} className={styles.modalCloseBtn}>
            <X size={18} aria-hidden="true" />
            <span>Close</span>
          </button>
        </div>
        <div className={styles.modalBody}>{children}</div>
      </div>
    </div>
  );
};

export default Modal;
