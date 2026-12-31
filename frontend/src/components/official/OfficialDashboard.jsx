import React, { useMemo, useState } from 'react';
import { Shield } from 'lucide-react';
import {
  MANGALORE_WARD_ALIASES,
  extractWardNumber,
  normalizeDepartment,
} from '../../constants/civicData';
import { formatDateSimple, getPlainStatus, parseMediaUrls } from '../../utils/ticketHelpers';
import Card from '../ui/Card';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Button from '../ui/Button';
import StatusChip from '../ui/StatusChip';
import Spinner from '../ui/Spinner';
import EmptyState from '../ui/EmptyState';
import OfficialTicketModal from './OfficialTicketModal';
import SuperAdminPanel from './SuperAdminPanel';

const OfficialDashboard = ({
  user,
  allGrievances = [],
  contractors = [],
  loading = false,
  onTicketUpdated,
}) => {
  const isSuperAdmin = user?.role === 'super_admin';
  const isContractor = Boolean(user?.role && user.role.toLowerCase().includes('contractor'));

  const [section, setSection] = useState('tickets'); // 'tickets' | 'admin'
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedTicket, setSelectedTicket] = useState(null);

  const scopedTickets = useMemo(() => {
    return allGrievances.filter((ticket) => {
      if (isSuperAdmin) return true;
      if (isContractor) {
        return (
          ticket.assigned_contractor &&
          user.email &&
          ticket.assigned_contractor.toLowerCase().trim() === user.email.toLowerCase().trim()
        );
      }
      if (
        ticket.assigned_contractor &&
        user.email &&
        ticket.assigned_contractor.toLowerCase().trim() === user.email.toLowerCase().trim()
      ) {
        return true;
      }

      const ticketWardNum = extractWardNumber(ticket.ward_number);
      const userWardNum = extractWardNumber(user.wardAssignment);
      const userWardLower = (user.wardAssignment || '').trim().toLowerCase();

      let wardOk =
        userWardLower === 'all wards' ||
        (ticketWardNum !== null && userWardNum !== null && ticketWardNum === userWardNum) ||
        (ticket.ward_number || '').trim().toLowerCase() === userWardLower;

      if (!wardOk && userWardNum !== null) {
        const aliases = MANGALORE_WARD_ALIASES[userWardNum] || [];
        const text = `${ticket.landmark || ''} ${ticket.description || ''} ${ticket.ward_number || ''}`.toLowerCase();
        if (aliases.some((a) => text.includes(a))) wardOk = true;
      }

      if (!wardOk) return false;
      if (user.role === 'Corporator') return true;
      return normalizeDepartment(ticket.department) === normalizeDepartment(user.department);
    });
  }, [allGrievances, user, isSuperAdmin, isContractor]);

  // 4 plain number cards: New, Being fixed, Fixed this week, Overdue
  const counts = useMemo(() => {
    const now = Date.now();
    const weekAgo = now - 7 * 24 * 60 * 60 * 1000;
    const tenDaysAgo = now - 10 * 24 * 60 * 60 * 1000;

    let waiting = 0;
    let fixing = 0;
    let fixedWeek = 0;
    let overdue = 0;

    scopedTickets.forEach((t) => {
      const plain = getPlainStatus(t.status);
      const created = new Date(t.created_at).getTime();
      if (plain === 'Waiting') waiting += 1;
      else if (plain === 'Being fixed') fixing += 1;
      else if (plain === 'Fixed' && created >= weekAgo) fixedWeek += 1;

      if (plain !== 'Fixed' && !Number.isNaN(created) && created < tenDaysAgo) {
        overdue += 1;
      }
    });

    return { waiting, fixing, fixedWeek, overdue };
  }, [scopedTickets]);

  const filteredRows = useMemo(() => {
    return scopedTickets.filter((t) => {
      if (statusFilter !== 'All' && getPlainStatus(t.status) !== statusFilter) return false;
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        String(t.complaint_no || '').includes(q) ||
        (t.landmark || '').toLowerCase().includes(q) ||
        (t.ward_number || '').toLowerCase().includes(q) ||
        (t.description || '').toLowerCase().includes(q)
      );
    });
  }, [scopedTickets, statusFilter, search]);

  return (
    <div className="page-container fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1>{isSuperAdmin ? 'Admin & City Tickets' : `${user.department || 'Official'} Dashboard`}</h1>
          <p style={{ color: 'var(--text-muted)' }}>
            {user.role} {user.wardAssignment ? `· ${user.wardAssignment}` : ''}
          </p>
        </div>

        {isSuperAdmin && (
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <Button
              variant={section === 'tickets' ? 'primary' : 'secondary'}
              size="small"
              onClick={() => setSection('tickets')}
            >
              Tickets
            </Button>
            <Button
              variant={section === 'admin' ? 'primary' : 'secondary'}
              size="small"
              onClick={() => setSection('admin')}
            >
              <Shield size={18} aria-hidden="true" />
              <span>Officials &amp; Wards</span>
            </Button>
          </div>
        )}
      </div>

      {section === 'admin' && isSuperAdmin ? (
        <SuperAdminPanel allGrievances={allGrievances} />
      ) : (
        <>
          {/* 4 Plain Number Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px' }}>
            <Card>
              <span style={{ fontSize: '15px', color: 'var(--text-muted)', fontWeight: 600 }}>New</span>
              <p style={{ fontSize: '30px', fontWeight: 700, marginTop: '4px' }}>{counts.waiting}</p>
            </Card>
            <Card>
              <span style={{ fontSize: '15px', color: 'var(--text-muted)', fontWeight: 600 }}>Being fixed</span>
              <p style={{ fontSize: '30px', fontWeight: 700, marginTop: '4px' }}>{counts.fixing}</p>
            </Card>
            <Card>
              <span style={{ fontSize: '15px', color: 'var(--text-muted)', fontWeight: 600 }}>Fixed this week</span>
              <p style={{ fontSize: '30px', fontWeight: 700, marginTop: '4px', color: 'var(--fixed-text)' }}>
                {counts.fixedWeek}
              </p>
            </Card>
            <Card>
              <span style={{ fontSize: '15px', color: 'var(--text-muted)', fontWeight: 600 }}>Overdue</span>
              <p style={{ fontSize: '30px', fontWeight: 700, marginTop: '4px', color: 'var(--danger)' }}>
                {counts.overdue}
              </p>
            </Card>
          </div>

          {/* Search & One Filter Dropdown */}
          <Card style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
            <Input
              label="Search tickets"
              name="searchTickets"
              placeholder="Ticket #, ward, or landmark"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Select
              label="Filter by status"
              name="statusFilter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All</option>
              <option value="Waiting">Waiting</option>
              <option value="Being fixed">Being fixed</option>
              <option value="Fixed">Fixed</option>
            </Select>
          </Card>

          {/* Clean Table */}
          {loading ? (
            <Spinner text="Loading tickets…" />
          ) : filteredRows.length === 0 ? (
            <EmptyState message="No tickets match your filter right now." />
          ) : (
            <Card style={{ padding: 0, overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '16px' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid var(--border-color)', backgroundColor: 'var(--bg-subtle)' }}>
                    <th style={{ padding: '14px 16px' }}>Photo</th>
                    <th style={{ padding: '14px 16px' }}>Report #</th>
                    <th style={{ padding: '14px 16px' }}>Problem</th>
                    <th style={{ padding: '14px 16px' }}>Ward / Area</th>
                    <th style={{ padding: '14px 16px' }}>Date</th>
                    <th style={{ padding: '14px 16px' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRows.map((ticket) => {
                    const thumb = parseMediaUrls(ticket.media_attachments)[0];
                    return (
                      <tr
                        key={ticket.complaint_no}
                        onClick={() => setSelectedTicket(ticket)}
                        tabIndex={0}
                        onKeyDown={(e) => e.key === 'Enter' && setSelectedTicket(ticket)}
                        style={{ borderBottom: '1px solid var(--border-color)', cursor: 'pointer' }}
                      >
                        <td style={{ padding: '10px 16px' }}>
                          {thumb ? (
                            <img
                              src={thumb}
                              alt={`Report ${ticket.complaint_no}`}
                              loading="lazy"
                              style={{
                                width: '64px',
                                height: '48px',
                                objectFit: 'cover',
                                borderRadius: '8px',
                                border: '1px solid var(--border-color)',
                                display: 'block',
                              }}
                            />
                          ) : (
                            <span style={{ fontSize: '14px', color: 'var(--text-muted)' }}>—</span>
                          )}
                        </td>
                        <td style={{ padding: '14px 16px', fontWeight: 700 }}>#{ticket.complaint_no}</td>
                        <td style={{ padding: '14px 16px' }}>{ticket.category || ticket.department}</td>
                        <td style={{ padding: '14px 16px' }}>{ticket.landmark || ticket.ward_number || 'Mangaluru'}</td>
                        <td style={{ padding: '14px 16px' }}>{formatDateSimple(ticket.created_at)}</td>
                        <td style={{ padding: '14px 16px' }}>
                          <StatusChip status={ticket.status} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </Card>
          )}
        </>
      )}

      <OfficialTicketModal
        ticket={selectedTicket}
        onClose={() => setSelectedTicket(null)}
        user={user}
        contractors={contractors}
        onTicketUpdated={(no, patch) => {
          onTicketUpdated?.(no, patch);
          setSelectedTicket((prev) => (prev?.complaint_no === no ? { ...prev, ...patch } : prev));
        }}
      />
    </div>
  );
};

export default OfficialDashboard;
