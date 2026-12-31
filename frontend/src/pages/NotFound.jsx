import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import AppNav from '../components/common/AppNav';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';

const NotFound = () => {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <AppNav />
      <main className="citizen-container fade-in" style={{ maxWidth: '520px', paddingTop: '48px' }}>
        <Card style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '16px', padding: '32px 20px' }}>
          <h1>Page not found</h1>
          <p style={{ color: 'var(--text-muted)' }}>
            We could not find that page. Tap below to go back home.
          </p>
          <Link to="/" style={{ textDecoration: 'none' }}>
            <Button fullWidth>
              <ArrowLeft size={20} aria-hidden="true" />
              <span>Go to Home</span>
            </Button>
          </Link>
        </Card>
      </main>
    </div>
  );
};

export default NotFound;
