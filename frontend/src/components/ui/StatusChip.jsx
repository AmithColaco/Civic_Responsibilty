import React from 'react';
import { Clock, Wrench, Check } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { getPlainStatus } from '../../utils/ticketHelpers';
import styles from './ui.module.css';

const StatusChip = ({ status }) => {
  const { t } = useLanguage();
  const plain = getPlainStatus(status);

  if (plain === 'Fixed') {
    return (
      <span className={`${styles.statusChip} ${styles.statusFixed}`}>
        <Check size={16} aria-hidden="true" />
        <span>{t.fixed || 'Fixed'}</span>
      </span>
    );
  }

  if (plain === 'Being fixed') {
    return (
      <span className={`${styles.statusChip} ${styles.statusFixing}`}>
        <Wrench size={16} aria-hidden="true" />
        <span>{t.beingFixed || 'Being fixed'}</span>
      </span>
    );
  }

  return (
    <span className={`${styles.statusChip} ${styles.statusWaiting}`}>
      <Clock size={16} aria-hidden="true" />
      <span>{t.waiting || 'Waiting'}</span>
    </span>
  );
};

export default StatusChip;
