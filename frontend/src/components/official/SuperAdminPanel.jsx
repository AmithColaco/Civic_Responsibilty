import React, { useEffect, useMemo, useState } from 'react';
import { UserPlus, Trash2, BarChart2 } from 'lucide-react';
import { API_BASE_URL } from '../../config';
import { DEPARTMENT_ROLES, MANGALORE_60_WARDS_LIST } from '../../constants/civicData';
import { useToast } from '../../context/ToastContext';
import Card from '../ui/Card';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Button from '../ui/Button';
import Spinner from '../ui/Spinner';

const SuperAdminPanel = ({ allGrievances = [] }) => {
  const { showToast } = useToast();
  const [view, setView] = useState('officials'); // 'officials' | 'wards'
  const [officials, setOfficials] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    email: '',
    department: 'MCC',
    role: 'Commissioner',
    wardAssignment: 'All Wards',
  });

  const loadOfficials = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/officials`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      const data = await res.json();
      if (res.ok) setOfficials(data.officials || []);
    } catch {
      showToast('Could not load officials list.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOfficials();
  }, []);

  const handleAddOfficial = async (e) => {
    e.preventDefault();
    if (!form.email.trim()) return;
    setSaving(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/invite-official`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok) {
        showToast(data.message || 'Official added.', 'success');
        setForm({ email: '', department: 'MCC', role: 'Commissioner', wardAssignment: 'All Wards' });
        loadOfficials();
      } else {
        showToast(data.message || 'Could not add official.', 'error');
      }
    } catch {
      showToast('Network error adding official.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async (email) => {
    if (!window.confirm(`Remove access for ${email}?`)) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/officials/${encodeURIComponent(email)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      if (res.ok) {
        setOfficials((prev) => prev.filter((o) => o.email !== email));
        showToast('Official removed.', 'info');
      } else {
        showToast('Could not remove official.', 'error');
      }
    } catch {
      showToast('Network error.', 'error');
    }
  };

  const wardCounts = useMemo(() => {
    const counts = {};
    allGrievances.forEach((g) => {
      const w = g.ward_number || 'Other / Unassigned';
      counts[w] = (counts[w] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([ward, count]) => ({ ward, count }))
      .sort((a, b) => b.count - a.count);
  }, [allGrievances]);

  const maxCount = wardCounts[0]?.count || 1;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        <Button
          variant={view === 'officials' ? 'primary' : 'secondary'}
          size="small"
          onClick={() => setView('officials')}
        >
          <UserPlus size={18} aria-hidden="true" />
          <span>Manage Officials</span>
        </Button>
        <Button
          variant={view === 'wards' ? 'primary' : 'secondary'}
          size="small"
          onClick={() => setView('wards')}
        >
          <BarChart2 size={18} aria-hidden="true" />
          <span>Ward Counts</span>
        </Button>
      </div>

      {view === 'officials' ? (
        <>
          <Card>
            <h2 style={{ marginBottom: '16px' }}>Add Official</h2>
            <form
              onSubmit={handleAddOfficial}
              style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px', alignItems: 'end' }}
            >
              <Input
                label="Email"
                type="email"
                name="email"
                required
                placeholder="name@mangaluru.gov.in"
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              />

              <Select
                label="Department"
                name="department"
                value={form.department}
                onChange={(e) => {
                  const dept = e.target.value;
                  const roles = DEPARTMENT_ROLES[dept] || [];
                  setForm((p) => ({ ...p, department: dept, role: roles[0] || '' }));
                }}
              >
                {Object.keys(DEPARTMENT_ROLES).map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </Select>

              <Select
                label="Role"
                name="role"
                value={form.role}
                onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
              >
                {(DEPARTMENT_ROLES[form.department] || []).map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </Select>

              <Select
                label="Ward"
                name="ward"
                value={form.wardAssignment}
                onChange={(e) => setForm((p) => ({ ...p, wardAssignment: e.target.value }))}
              >
                <option value="All Wards">All Wards</option>
                {MANGALORE_60_WARDS_LIST.map((w) => (
                  <option key={w} value={w}>{w}</option>
                ))}
              </Select>

              <Button type="submit" disabled={saving}>
                <UserPlus size={18} aria-hidden="true" />
                <span>{saving ? 'Adding…' : 'Add Official'}</span>
              </Button>
            </form>
          </Card>

          <Card>
            <h2 style={{ marginBottom: '16px' }}>Approved Officials ({officials.length})</h2>
            {loading ? (
              <Spinner text="Loading officials…" />
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '16px' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid var(--border-color)' }}>
                      <th style={{ padding: '12px 8px' }}>Email</th>
                      <th style={{ padding: '12px 8px' }}>Department</th>
                      <th style={{ padding: '12px 8px' }}>Role</th>
                      <th style={{ padding: '12px 8px' }}>Ward</th>
                      <th style={{ padding: '12px 8px' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {officials.map((o) => (
                      <tr key={o.id || o.email} style={{ borderBottom: '1px solid var(--border-color)' }}>
                        <td style={{ padding: '12px 8px', fontWeight: 600 }}>{o.email}</td>
                        <td style={{ padding: '12px 8px' }}>{o.department}</td>
                        <td style={{ padding: '12px 8px' }}>{o.role}</td>
                        <td style={{ padding: '12px 8px' }}>{o.ward_assignment || 'All Wards'}</td>
                        <td style={{ padding: '12px 8px' }}>
                          <Button variant="danger" size="small" onClick={() => handleRemove(o.email)}>
                            <Trash2 size={16} aria-hidden="true" />
                            <span>Remove</span>
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </>
      ) : (
        <Card>
          <h2 style={{ marginBottom: '16px' }}>Reports by Ward</h2>
          {wardCounts.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No reports found yet.</p>
          ) : (
            <div style={{ display: 'grid', gap: '12px' }}>
              {wardCounts.map((item) => (
                <div key={item.ward} style={{ display: 'grid', gap: '6px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '16px', fontWeight: 600 }}>
                    <span>{item.ward}</span>
                    <span>{item.count}</span>
                  </div>
                  <div style={{ height: '12px', backgroundColor: 'var(--bg-subtle)', borderRadius: '999px', overflow: 'hidden' }}>
                    <div
                      style={{
                        height: '100%',
                        width: `${Math.round((item.count / maxCount) * 100)}%`,
                        backgroundColor: 'var(--accent)',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
    </div>
  );
};

export default SuperAdminPanel;
