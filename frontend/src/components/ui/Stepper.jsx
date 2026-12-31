import React from 'react';
import styles from './ui.module.css';

const Stepper = ({ currentStep, totalSteps = 3, label }) => {
  const pct = Math.round((currentStep / totalSteps) * 100);
  return (
    <div className={styles.stepperBar} aria-label={`Step ${currentStep} of ${totalSteps}`}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
        <span className={styles.stepperText}>
          Step {currentStep} of {totalSteps}
        </span>
        {label && <span style={{ fontSize: '16px', color: 'var(--text-muted)' }}>{label}</span>}
      </div>
      <div className={styles.stepperTrack}>
        <div className={styles.stepperFill} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
};

export default Stepper;
