import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Home, FileText, MapPin, HelpCircle, Globe, LogOut } from 'lucide-react';
import { INDIAN_LANGUAGES } from '../../i18n/translations';
import { useLanguage } from '../../context/LanguageContext';
import HelpModal from './HelpModal';
import styles from './AppNav.module.css';

const AppNav = ({
  showCitizenTabs = false,
  activeTab,
  onTabChange,
  onLogout,
  userEmail,
}) => {
  const { lang, setLang, t } = useLanguage();
  const [helpOpen, setHelpOpen] = useState(false);

  const tabs = [
    { id: 'home', label: t.navHome, icon: Home },
    { id: 'reports', label: t.navMyReports, icon: FileText },
    { id: 'map', label: t.navNearbyMap, icon: MapPin },
  ];

  return (
    <>
      <header className={styles.topHeader}>
        <div className={styles.topHeaderInner}>
          <Link to="/" className={styles.brandLink}>
            <span>{t.brand}</span>
          </Link>

          {showCitizenTabs && (
            <nav aria-label="Main navigation" className={styles.desktopNav}>
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onTabChange?.(tab.id)}
                    className={`${styles.navTabBtn} ${isActive ? styles.navTabActive : ''}`}
                  >
                    <Icon size={18} aria-hidden="true" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          )}

          <div className={styles.headerActions}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <Globe size={18} aria-hidden="true" color="var(--text-muted)" />
              <label htmlFor="indian-lang-select" className="sr-only">
                {t.languageLabel}
              </label>
              <select
                id="indian-lang-select"
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                className={styles.langSelect}
              >
                {INDIAN_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.native} ({l.name})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              className={styles.utilityBtn}
            >
              <HelpCircle size={18} aria-hidden="true" />
              <span>{t.help}</span>
            </button>

            {userEmail && onLogout && (
              <button type="button" onClick={onLogout} className={styles.utilityBtn}>
                <LogOut size={18} aria-hidden="true" />
                <span>{t.logout}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {showCitizenTabs && (
        <nav aria-label="Mobile navigation" className={styles.bottomNav}>
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange?.(tab.id)}
                className={`${styles.bottomNavBtn} ${isActive ? styles.bottomNavActive : ''}`}
              >
                <Icon size={22} aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      )}

      <HelpModal open={helpOpen} onClose={() => setHelpOpen(false)} />
    </>
  );
};

export default AppNav;
