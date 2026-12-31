import React from 'react';
import styles from './ui.module.css';

const Input = ({
  label,
  id,
  error,
  hint,
  rightButton,
  className = '',
  ...props
}) => {
  const inputId = id || props.name;
  return (
    <div className={styles.fieldGroup}>
      {label && (
        <label htmlFor={inputId} className={styles.fieldLabel}>
          {label}
          {props.required && <span aria-hidden="true"> *</span>}
        </label>
      )}
      <div className={styles.inputWrap}>
        <input
          id={inputId}
          className={`${styles.inputControl} ${rightButton ? styles.inputControlWithRight : ''} ${
            error ? styles.inputControlError : ''
          } ${className}`}
          {...props}
        />
        {rightButton}
      </div>
      {hint && !error && <span className={styles.fieldHint}>{hint}</span>}
      {error && (
        <span role="alert" className={styles.fieldError}>
          {error}
        </span>
      )}
    </div>
  );
};

export default Input;
