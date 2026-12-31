import React from 'react';
import { Link } from 'react-router-dom';
import { Camera, MapPin, CheckCircle2, ArrowRight, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import AppNav from '../components/common/AppNav';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';

const Welcome = () => {
  const { isAuthenticated } = useAuth();
  const { t } = useLanguage();

  const steps = [
    { icon: Camera, title: t.step1Title, desc: t.step1Desc },
    { icon: MapPin, title: t.step2Title, desc: t.step2Desc },
    { icon: CheckCircle2, title: t.step3Title, desc: t.step3Desc },
  ];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <AppNav />

      <main className="page-container fade-in" style={{ flex: 1, display: 'flex', alignItems: 'center' }}>
        <div className="laptop-hero-grid" style={{ width: '100%' }}>
          {/* Left column: Headline + CTA */}
          <section style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <p style={{ fontSize: '16px', fontWeight: 700, color: 'var(--accent)' }}>
              {t.cityTag}
            </p>
            <h1>{t.welcomeHeadline}</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '18px', maxWidth: '560px' }}>
              {t.welcomeSub}
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '8px' }}>
              <Link to={isAuthenticated ? '/dashboard' : '/register'} style={{ textDecoration: 'none', flex: '1 1 220px' }}>
                <Button fullWidth>
                  <span>{t.reportBtn}</span>
                  <ArrowRight size={20} aria-hidden="true" />
                </Button>
              </Link>

              {!isAuthenticated && (
                <Link to="/login" style={{ textDecoration: 'none', flex: '1 1 180px' }}>
                  <Button variant="secondary" fullWidth>
                    <LogIn size={20} aria-hidden="true" />
                    <span>{t.loginBtn}</span>
                  </Button>
                </Link>
              )}
            </div>
          </section>

          {/* Right column: 3-step guide */}
          <section aria-label="How it works" style={{ display: 'grid', gap: '14px' }}>
            {steps.map((s) => {
              const Icon = s.icon;
              return (
                <Card key={s.title} style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
                  <div
                    style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: '10px',
                      backgroundColor: 'var(--accent-light)',
                      color: 'var(--accent)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Icon size={22} aria-hidden="true" />
                  </div>
                  <div>
                    <h2 style={{ fontSize: '19px' }}>{s.title}</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '16px', marginTop: '4px' }}>
                      {s.desc}
                    </p>
                  </div>
                </Card>
              );
            })}
          </section>
        </div>
      </main>
    </div>
  );
};

export default Welcome;
