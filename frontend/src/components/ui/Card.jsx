import React from 'react';
import styles from './ui.module.css';

const Card = ({ children, onClick, className = '', ...props }) => {
  return (
    <div
      onClick={onClick}
      className={`${styles.card} ${onClick ? styles.cardClickable : ''} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;
