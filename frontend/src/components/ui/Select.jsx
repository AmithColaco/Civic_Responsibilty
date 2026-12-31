import React from 'react';
import styles from './ui.module.css';

const Select = ({ label, id, error, children, className = '', ...props }) => {
  const selectId = id || props.name;
  return (
    <div className={styles.fieldGroup}>
      {label && (
        <label htmlFor={selectId} className={styles.fieldLabel}>
          {label}
          {props.required && <span aria-hidden="true"> *</span>}
        </label>
      )}
      <select
        id={selectId}
        className={`${styles.selectControl} ${error ? styles.inputControlError : ''} ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && (
        <span role="alert" className={styles.fieldError}>
          {error}
        </span>
      )}
    </div>
  );
};

export default Select;
