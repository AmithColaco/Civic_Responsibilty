import React from 'react';
import Modal from '../ui/Modal';

const HelpModal = ({ open, onClose }) => {
  return (
    <Modal open={open} onClose={onClose} title="Help & Frequently Asked Questions">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', fontSize: '17px' }}>
        <div>
          <h3 style={{ marginBottom: '6px' }}>1. How do I report a problem?</h3>
          <p style={{ color: 'var(--text-secondary)' }}>
            Tap <strong>Report a problem</strong>, take or choose a photo, check the location and
            problem type, and tap <strong>Send report</strong>. It takes about 1 minute.
          </p>
        </div>

        <div>
          <h3 style={{ marginBottom: '6px' }}>2. What do the status badges mean?</h3>
          <ul style={{ margin: 0, paddingLeft: '22px', color: 'var(--text-secondary)', display: 'grid', gap: '6px' }}>
            <li><strong>Waiting:</strong> Your report is received and waiting for a team.</li>
            <li><strong>Being fixed:</strong> A city team or worker is handling it.</li>
            <li><strong>Fixed:</strong> The work is done and a photo of the fix has been added.</li>
          </ul>
        </div>

        <div>
          <h3 style={{ marginBottom: '6px' }}>3. What does &ldquo;Verified&rdquo; mean?</h3>
          <p style={{ color: 'var(--text-secondary)' }}>
            When an issue is marked Fixed, the official uploads a real after-photo and our system
            saves a tamper-proof record so the fix cannot be faked or deleted.
          </p>
        </div>

        <div>
          <h3 style={{ marginBottom: '6px' }}>4. What if my location is wrong?</h3>
          <p style={{ color: 'var(--text-secondary)' }}>
            In Step 2, tap <strong>Change location</strong> and tap anywhere on the map to move
            the pin to the exact spot.
          </p>
        </div>
      </div>
    </Modal>
  );
};

export default HelpModal;
