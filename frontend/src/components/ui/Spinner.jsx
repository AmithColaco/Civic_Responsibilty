import React from 'react';
import styles from './ui.module.css';

const Spinner = ({ text = 'Loading…' }) => {
  return (
    <div role="status" className={styles.spinnerWrap}>
      <div className={styles.spinnerCircle} aria-hidden="true" />
      <span>{text}</span>
    </div>
  );
};

export default Spinner;
