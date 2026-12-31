import React from 'react';
import styles from './ui.module.css';

const EmptyState = ({ message, action }) => {
  return (
    <div className={styles.emptyState}>
      <p style={{ fontSize: '18px', color: 'var(--text-secondary)', maxWidth: '420px' }}>
        {message}
      </p>
      {action}
    </div>
  );
};

export default EmptyState;
