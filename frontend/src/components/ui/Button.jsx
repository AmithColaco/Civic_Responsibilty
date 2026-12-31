import React from 'react';
import styles from './ui.module.css';

const Button = ({
  children,
  variant = 'primary',
  size = 'default',
  fullWidth = false,
  type = 'button',
  className = '',
  ...props
}) => {
  const variantClass =
    variant === 'secondary'
      ? styles.btnSecondary
      : variant === 'danger'
      ? styles.btnDanger
      : styles.btnPrimary;

  const sizeClass = size === 'small' ? styles.btnSmall : '';
  const widthClass = fullWidth ? styles.btnFull : '';

  return (
    <button
      type={type}
      className={`${styles.btn} ${variantClass} ${sizeClass} ${widthClass} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
