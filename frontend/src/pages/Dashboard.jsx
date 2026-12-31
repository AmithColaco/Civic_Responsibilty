import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, FileText } from 'lucide-react';
import { API_BASE_URL } from '../config';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { formatDateSimple, parseMediaUrls } from '../utils/ticketHelpers';
import AppNav from '../components/common/AppNav';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import StatusChip from '../components/ui/StatusChip';
import EmptyState from '../components/ui/EmptyState';
import Spinner from '../components/ui/Spinner';
import ReportFlow from '../components/citizen/ReportFlow';
import ReportDetailModal from '../components/citizen/ReportDetailModal';
import OfficialDashboard from '../components/official/OfficialDashboard';

const NearbyMap = lazy(() => import('../components/map/NearbyMap'));

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();
  const { t } = useLanguage();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('home');
  const [reporting, setReporting] = useState(false);

  const [myReports, setMyReports] = useState([]);
  const [allReports, setAllReports] = useState([]);
  const [backedIds, setBackedIds] = useState([]);
  const [contractors, setContractors] = useState([]);
  const [loadingMy, setLoadingMy] = useState(false);
  const [loadingAll, setLoadingAll] = useState(false);

  const [selectedReport, setSelectedReport] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  const isCitizen = user?.role === 'citizen';

  const loadAllReports = useCallback(async () => {
    setLoadingAll(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/grievances/public-feed`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      const data = await res.json();
      if (res.ok) {
        setAllReports(data.grievances || []);
        setBackedIds(data.userBacked || []);
      }
    } catch {
      showToast('Could not load reports. Please check your connection.', 'error');
    } finally {
      setLoadingAll(false);
    }
  }, [showToast]);

  const loadMyReports = useCallback(async () => {
    setLoadingMy(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/grievances/my-logs`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      const data = await res.json();
      if (res.ok) setMyReports(data.grievances || []);
    } catch {
      showToast('Could not load your reports.', 'error');
    } finally {
      setLoadingMy(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (!isAuthenticated) return;
    loadAllReports();
    if (isCitizen) {
      loadMyReports();
    } else {
      fetch(`${API_BASE_URL}/api/grievances/whitelisted-contractors`)
        .then((r) => r.json())
        .then((d) => d.contractors && setContractors(d.contractors))
        .catch(() => {});
    }
  }, [isAuthenticated, isCitizen, loadAllReports, loadMyReports]);

  const handleMeToo = async (complaintNo) => {
    if (!complaintNo || backedIds.includes(complaintNo)) return;
    setBackedIds((prev) => [...prev, complaintNo]);
    setAllReports((prev) =>
      prev.map((r) =>
        r.complaint_no === complaintNo ? { ...r, vote_score: (r.vote_score || 0) + 1 } : r
      )
    );

    try {
      const res = await fetch(`${API_BASE_URL}/api/grievances/${complaintNo}/upvote`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      const data = await res.json();
      if (res.ok) {
        setAllReports((prev) =>
          prev.map((r) =>
            r.complaint_no === complaintNo ? { ...r, vote_score: data.newScore } : r
          )
        );
        showToast('Added your support!', 'success');
      } else {
        showToast(data.error || 'Could not add support.', 'error');
      }
    } catch {
      showToast('No connection. Please try again.', 'error');
    }
  };

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!isCitizen) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <AppNav userEmail={user.email} onLogout={handleLogout} />
        <OfficialDashboard
          user={user}
          allGrievances={allReports}
          contractors={contractors}
          loading={loadingAll}
          onTicketUpdated={(no, patch) =>
            setAllReports((prev) =>
              prev.map((t) => (t.complaint_no === no ? { ...t, ...patch } : t))
            )
          }
        />
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <AppNav
        showCitizenTabs
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab);
          setReporting(false);
        }}
        userEmail={user.email}
        onLogout={handleLogout}
      />

      <main className="page-container fade-in" style={{ flex: 1, paddingBottom: '96px' }}>
        {/* TAB 1: HOME */}
        {activeTab === 'home' && !reporting && (
          <div className="laptop-home-grid">
            <Card style={{ display: 'flex', flexDirection: 'column', gap: '18px', padding: '28px 24px' }}>
              <h1>Hello, {user.name}</h1>
              <p style={{ color: 'var(--text-secondary)' }}>
                {t.welcomeSub}
              </p>
              <Button fullWidth onClick={() => setReporting(true)}>
                <Camera size={22} aria-hidden="true" />
                <span>{t.reportBtn}</span>
              </Button>
            </Card>

            <Card style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ fontSize: '20px' }}>{t.myReportsTitle}</h2>
                <Button variant="secondary" size="small" onClick={() => setActiveTab('reports')}>
                  <FileText size={16} aria-hidden="true" />
                  <span>View all ({myReports.length})</span>
                </Button>
              </div>
              {myReports.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '16px' }}>
                  You haven&apos;t reported anything yet.
                </p>
              ) : (
                <div style={{ display: 'grid', gap: '10px' }}>
                  {myReports.slice(0, 3).map((r) => (
                    <div
                      key={r.complaint_no}
                      onClick={() => setSelectedReport(r)}
                      style={{
                        padding: '12px',
                        borderRadius: '10px',
                        border: '1px solid var(--border-color)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '10px',
                        cursor: 'pointer',
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <p style={{ fontWeight: 600, fontSize: '16px' }}>{r.category || r.department}</p>
                        <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
                          #{r.complaint_no} · {formatDateSimple(r.created_at)}
                        </p>
                      </div>
                      <StatusChip status={r.status} />
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        )}

        {activeTab === 'home' && reporting && (
          <ReportFlow
            onCancel={() => setReporting(false)}
            onSuccess={() => {
              loadMyReports();
              loadAllReports();
            }}
            onDuplicateBacked={() => loadAllReports()}
            onTrackReport={() => {
              setReporting(false);
              setActiveTab('reports');
            }}
          />
        )}

        {/* TAB 2: MY REPORTS (2-column grid on laptop, 1-column on phone) */}
        {activeTab === 'reports' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <h1>{t.myReportsTitle}</h1>

            {loadingMy ? (
              <Spinner text="Loading your reports…" />
            ) : myReports.length === 0 ? (
              <EmptyState
                message="You haven't reported anything yet. Tap the button below to start."
                action={
                  <Button
                    onClick={() => {
                      setActiveTab('home');
                      setReporting(true);
                    }}
                  >
                    <Camera size={20} aria-hidden="true" />
                    <span>{t.reportBtn}</span>
                  </Button>
                }
              />
            ) : (
              <div className="laptop-cards-grid">
                {myReports.map((report) => {
                  const thumb = parseMediaUrls(report.media_attachments)[0];
                  return (
                    <Card
                      key={report.complaint_no}
                      onClick={() => setSelectedReport(report)}
                      tabIndex={0}
                      onKeyDown={(e) => e.key === 'Enter' && setSelectedReport(report)}
                      style={{ display: 'flex', gap: '14px', alignItems: 'center' }}
                    >
                      {thumb && (
                        <img
                          src={thumb}
                          alt="Report thumbnail"
                          style={{
                            width: '80px',
                            height: '80px',
                            objectFit: 'cover',
                            borderRadius: '10px',
                            flexShrink: 0,
                            border: '1px solid var(--border-color)',
                          }}
                        />
                      )}
                      <div style={{ flex: 1, minWidth: 0, display: 'grid', gap: '6px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                          <span style={{ fontWeight: 700, fontSize: '18px' }}>
                            {report.category || report.department}
                          </span>
                          <StatusChip status={report.status} />
                        </div>
                        <span style={{ fontSize: '15px', color: 'var(--text-muted)' }}>
                          Report #{report.complaint_no} · {formatDateSimple(report.created_at)}
                        </span>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: NEARBY MAP */}
        {activeTab === 'map' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h1>{t.nearbyTitle}</h1>
            {loadingAll ? (
              <Spinner text="Loading nearby problems…" />
            ) : (
              <Suspense fallback={<Spinner text="Loading map…" />}>
                <NearbyMap
                  points={allReports}
                  backedIds={backedIds}
                  onMeToo={handleMeToo}
                />
              </Suspense>
            )}
          </div>
        )}
      </main>

      <ReportDetailModal report={selectedReport} onClose={() => setSelectedReport(null)} />
    </div>
  );
};

export default Dashboard;
