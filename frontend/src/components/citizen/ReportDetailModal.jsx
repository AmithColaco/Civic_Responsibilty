import React, { useState } from 'react';
import { Check, HelpCircle } from 'lucide-react';
import { API_BASE_URL } from '../../config';
import Modal from '../ui/Modal';
import StatusChip from '../ui/StatusChip';
import { formatDateSimple, getPlainStatus, parseMediaUrls } from '../../utils/ticketHelpers';

const ReportDetailModal = ({ report, onClose }) => {
  const [howWeKnowOpen, setHowWeKnowOpen] = useState(false);
  const [verifiedNote, setVerifiedNote] = useState('');

  if (!report) return null;

  const plain = getPlainStatus(report.status);
  const beforePhotos = parseMediaUrls(report.media_attachments);
  const afterPhotos = parseMediaUrls(report.after_media_attachments);

  const steps = [
    { label: 'Reported', done: true },
    { label: 'Being fixed', done: plain === 'Being fixed' || plain === 'Fixed' },
    { label: 'Fixed', done: plain === 'Fixed' },
  ];

  const handleHowWeKnow = async () => {
    setHowWeKnowOpen((v) => !v);
    if (verifiedNote) return;
    try {
      const res = await fetch(
        `${API_BASE_URL}/api/grievances/${report.complaint_no}/blockchain-verify`
      );
      const data = await res.json();
      if (data?.success) {
        setVerifiedNote(
          'A real after-photo was uploaded and saved in a tamper-proof record so it cannot be edited or faked.'
        );
      } else {
        setVerifiedNote('This fix was checked with an after-photo from the city team.');
      }
    } catch {
      setVerifiedNote('This fix was checked with an after-photo from the city team.');
    }
  };

  return (
    <Modal open={Boolean(report)} onClose={onClose} title={`Report #${report.complaint_no}`}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
          <StatusChip status={report.status} />
          {plain === 'Fixed' && (
            <button
              type="button"
              onClick={handleHowWeKnow}
              style={{
                minHeight: '44px',
                padding: '6px 12px',
                borderRadius: '999px',
                border: '1px solid var(--fixed-border)',
                backgroundColor: 'var(--fixed-bg)',
                color: 'var(--fixed-text)',
                fontSize: '15px',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                cursor: 'pointer',
              }}
            >
              <Check size={16} aria-hidden="true" />
              <span>Verified</span>
              <HelpCircle size={15} aria-hidden="true" />
              <span>How we know</span>
            </button>
          )}
        </div>

        {howWeKnowOpen && (
          <div
            style={{
              padding: '12px 14px',
              borderRadius: '10px',
              backgroundColor: 'var(--accent-light)',
              border: '1px solid var(--accent-border)',
              fontSize: '16px',
              color: 'var(--text-main)',
            }}
          >
            {verifiedNote || 'Checking verification record…'}
          </div>
        )}

        <div>
          <p style={{ fontWeight: 700, fontSize: '19px' }}>
            {report.category || report.department}
          </p>
          <p style={{ fontSize: '16px', color: 'var(--text-muted)', marginTop: '4px' }}>
            {report.landmark || report.ward_number || 'Mangaluru'} · {formatDateSimple(report.created_at)}
          </p>
          {report.description && (
            <p style={{ fontSize: '17px', color: 'var(--text-secondary)', marginTop: '8px' }}>
              {report.description}
            </p>
          )}
        </div>

        {/* Simple Progress Timeline */}
        <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '14px' }}>
          <h3 style={{ marginBottom: '12px' }}>Progress</h3>
          <div style={{ display: 'grid', gap: '10px' }}>
            {steps.map((s) => (
              <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span
                  aria-hidden="true"
                  style={{
                    width: '26px',
                    height: '26px',
                    borderRadius: '50%',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: s.done ? 'var(--accent)' : 'var(--bg-subtle)',
                    color: s.done ? '#ffffff' : 'var(--text-muted)',
                    border: s.done ? 'none' : '1px solid var(--border-color)',
                    fontSize: '14px',
                    fontWeight: 700,
                  }}
                >
                  {s.done ? '✓' : '•'}
                </span>
                <span style={{ fontWeight: s.done ? 700 : 400 }}>{s.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Before & After Photos */}
        {(beforePhotos.length > 0 || afterPhotos.length > 0) && (
          <div style={{ display: 'grid', gridTemplateColumns: afterPhotos.length > 0 ? '1fr 1fr' : '1fr', gap: '12px' }}>
            {beforePhotos.length > 0 && (
              <div>
                <p style={{ fontSize: '15px', fontWeight: 600, marginBottom: '6px' }}>Before</p>
                <div style={{ display: 'grid', gap: '8px' }}>
                  {beforePhotos.map((url, i) => (
                    <img
                      key={i}
                      src={url}
                      alt={`Before fix ${i + 1}`}
                      style={{ width: '100%', height: '160px', objectFit: 'cover', borderRadius: '10px', border: '1px solid var(--border-color)' }}
                    />
                  ))}
                </div>
              </div>
            )}
            {afterPhotos.length > 0 && (
              <div>
                <p style={{ fontSize: '15px', fontWeight: 600, marginBottom: '6px', color: 'var(--fixed-text)' }}>
                  After (Fixed)
                </p>
                <div style={{ display: 'grid', gap: '8px' }}>
                  {afterPhotos.map((url, i) => (
                    <img
                      key={i}
                      src={url}
                      alt={`After fix ${i + 1}`}
                      style={{ width: '100%', height: '160px', objectFit: 'cover', borderRadius: '10px', border: '2px solid var(--fixed-border)' }}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
};

export default ReportDetailModal;
