import React, { useEffect } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import styles from './ui.module.css';

const Toast = ({ message, type = 'info', onClose }) => {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => onClose?.(), 4500);
    return () => clearTimeout(timer);
  }, [message, onClose]);

  if (!message) return null;

  const boxClass =
    type === 'success'
      ? styles.toastSuccess
      : type === 'error'
      ? styles.toastError
      : '';

  const Icon = type === 'success' ? CheckCircle2 : type === 'error' ? AlertCircle : Info;

  return (
    <div role="status" aria-live="polite" className={`${styles.toastBox} ${boxClass}`}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1 }}>
        <Icon size={22} aria-hidden="true" style={{ flexShrink: 0 }} />
        <span style={{ fontSize: '16px', fontWeight: 600 }}>{message}</span>
      </div>
      <button type="button" onClick={onClose} className={styles.toastClose}>
        <X size={16} aria-hidden="true" />
        <span>Close</span>
      </button>
    </div>
  );
};

export default Toast;
