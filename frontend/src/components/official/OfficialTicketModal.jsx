import React, { useEffect, useState } from 'react';
import { Camera, Send, CheckCircle2 } from 'lucide-react';
import { API_BASE_URL } from '../../config';
import { compressImageFile } from '../../utils/imageCompress';
import { useToast } from '../../context/ToastContext';
import { formatDateSimple, getPlainStatus, parseMediaUrls } from '../../utils/ticketHelpers';
import Modal from '../ui/Modal';
import StatusChip from '../ui/StatusChip';
import Select from '../ui/Select';
import Input from '../ui/Input';
import Button from '../ui/Button';

const OfficialTicketModal = ({
  ticket,
  onClose,
  user,
  contractors = [],
  onTicketUpdated,
}) => {
  const { showToast } = useToast();
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [postingComment, setPostingComment] = useState(false);
  const [resolving, setResolving] = useState(false);
  const [markingDone, setMarkingDone] = useState(false);

  useEffect(() => {
    if (!ticket) {
      setComments([]);
      return;
    }
    fetch(`${API_BASE_URL}/api/grievances/${ticket.complaint_no}/comments`)
      .then((r) => r.json())
      .then((d) => d.comments && setComments(d.comments))
      .catch(() => {});
  }, [ticket]);

  if (!ticket) return null;

  const isContractor = Boolean(user?.role && user.role.toLowerCase().includes('contractor'));
  const plainStatus = getPlainStatus(ticket.status);
  const beforePhotos = parseMediaUrls(ticket.media_attachments);
  const afterPhotos = parseMediaUrls(ticket.after_media_attachments);

  const handleAssignContractor = async (contractorEmail) => {
    if (!contractorEmail) return;
    try {
      const res = await fetch(
        `${API_BASE_URL}/api/grievances/${ticket.complaint_no}/assign-contractor`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
          body: JSON.stringify({ contractor_email: contractorEmail }),
        }
      );
      const data = await res.json();
      if (res.ok) {
        showToast('Contractor assigned.', 'success');
        onTicketUpdated?.(ticket.complaint_no, { assigned_contractor: contractorEmail });
      } else {
        showToast(data.error || 'Could not assign contractor.', 'error');
      }
    } catch {
      showToast('Network error assigning contractor.', 'error');
    }
  };

  const handlePostComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setPostingComment(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/grievances/${ticket.complaint_no}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({ comment_text: newComment.trim() }),
      });
      if (res.ok) {
        const ref = await fetch(`${API_BASE_URL}/api/grievances/${ticket.complaint_no}/comments`);
        const d = await ref.json();
        if (d.comments) setComments(d.comments);
        setNewComment('');
        showToast('Comment added.', 'success');
      } else {
        showToast('Could not post comment.', 'error');
      }
    } catch {
      showToast('Network error posting comment.', 'error');
    } finally {
      setPostingComment(false);
    }
  };

  const handleContractorComplete = async () => {
    setMarkingDone(true);
    try {
      const res = await fetch(
        `${API_BASE_URL}/api/grievances/${ticket.complaint_no}/contractor-complete`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        }
      );
      if (res.ok) {
        showToast('Marked as work done. Sent for official check.', 'success');
        onTicketUpdated?.(ticket.complaint_no, { status: 'Pending Verification' });
        onClose();
      } else {
        showToast('Could not update status.', 'error');
      }
    } catch {
      showToast('Network error.', 'error');
    } finally {
      setMarkingDone(false);
    }
  };

  const handleMarkAsFixed = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setResolving(true);
    try {
      const compressed = await compressImageFile(file);
      const fd = new FormData();
      fd.append('afterMedia', compressed);

      const res = await fetch(
        `${API_BASE_URL}/api/grievances/${ticket.complaint_no}/resolve-status`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
          body: fd,
        }
      );
      const data = await res.json();
      if (res.ok) {
        showToast('Ticket marked as Fixed with after-photo.', 'success');
        onTicketUpdated?.(ticket.complaint_no, {
          status: 'Resolved',
          after_media_attachments: data.afterPhoto,
        });
        onClose();
      } else {
        showToast(data.error || 'Could not mark as fixed.', 'error');
      }
    } catch {
      showToast('Network error uploading after-photo.', 'error');
    } finally {
      setResolving(false);
    }
  };

  return (
    <Modal open={Boolean(ticket)} onClose={onClose} title={`Ticket #${ticket.complaint_no}`}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <StatusChip status={ticket.status} />
          <span style={{ fontSize: '15px', color: 'var(--text-muted)' }}>
            Filed {formatDateSimple(ticket.created_at)}
          </span>
        </div>

        <div style={{ display: 'grid', gap: '6px' }}>
          <p style={{ fontWeight: 700 }}>{ticket.department} · {ticket.ward_number}</p>
          <p style={{ color: 'var(--text-muted)', fontSize: '16px' }}>
            Location: {ticket.landmark || 'Not provided'}
          </p>
          <p style={{ color: 'var(--text-secondary)', fontSize: '17px' }}>{ticket.description}</p>
        </div>

        {(beforePhotos.length > 0 || afterPhotos.length > 0) && (
          <div style={{ display: 'grid', gridTemplateColumns: afterPhotos.length > 0 ? '1fr 1fr' : '1fr', gap: '12px' }}>
            {beforePhotos.length > 0 && (
              <div>
                <p style={{ fontSize: '15px', fontWeight: 600, marginBottom: '6px' }}>Before photo(s)</p>
                <div style={{ display: 'grid', gap: '8px' }}>
                  {beforePhotos.map((url, i) => (
                    <a key={i} href={url} target="_blank" rel="noopener noreferrer">
                      <img
                        src={url}
                        alt={`Before fix ${i + 1}`}
                        style={{ width: '100%', height: '160px', objectFit: 'cover', borderRadius: '10px', border: '1px solid var(--border-color)' }}
                      />
                    </a>
                  ))}
                </div>
              </div>
            )}
            {afterPhotos.length > 0 && (
              <div>
                <p style={{ fontSize: '15px', fontWeight: 600, marginBottom: '6px' }}>After photo(s)</p>
                <div style={{ display: 'grid', gap: '8px' }}>
                  {afterPhotos.map((url, i) => (
                    <a key={i} href={url} target="_blank" rel="noopener noreferrer">
                      <img
                        src={url}
                        alt={`After fix ${i + 1}`}
                        style={{ width: '100%', height: '160px', objectFit: 'cover', borderRadius: '10px', border: '2px solid var(--fixed-border)' }}
                      />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {!isContractor && (
          <Select
            label="Assign contractor"
            name="assignContractor"
            value={ticket.assigned_contractor || ''}
            onChange={(e) => handleAssignContractor(e.target.value)}
          >
            <option value="">Choose a contractor…</option>
            {contractors.map((c) => (
              <option key={c.id || c.email} value={c.email}>
                {c.email} ({c.department || 'General'})
              </option>
            ))}
          </Select>
        )}

        {/* Action buttons */}
        {plainStatus !== 'Fixed' && (
          <div style={{ display: 'grid', gap: '10px' }}>
            {isContractor && ticket.status !== 'Pending Verification' && (
              <Button fullWidth disabled={markingDone} onClick={handleContractorComplete}>
                <CheckCircle2 size={18} aria-hidden="true" />
                <span>{markingDone ? 'Saving…' : 'Mark work as done'}</span>
              </Button>
            )}

            {!isContractor && (
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '10px',
                  minHeight: '52px',
                  borderRadius: '12px',
                  backgroundColor: '#065f46',
                  color: '#ffffff',
                  fontWeight: 600,
                  fontSize: '18px',
                  cursor: 'pointer',
                  padding: '12px 20px',
                }}
              >
                <Camera size={20} aria-hidden="true" />
                <span>{resolving ? 'Uploading after-photo…' : 'Mark as fixed (upload after-photo)'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  disabled={resolving}
                  onChange={handleMarkAsFixed}
                />
              </label>
            )}
          </div>
        )}

        {/* Comments */}
        <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '14px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <h3>Comments ({comments.length})</h3>
          {comments.length > 0 && (
            <div style={{ display: 'grid', gap: '8px', maxHeight: '180px', overflowY: 'auto' }}>
              {comments.map((c, idx) => (
                <div
                  key={c.id || idx}
                  style={{
                    padding: '10px 12px',
                    borderRadius: '10px',
                    backgroundColor: 'var(--bg-subtle)',
                    fontSize: '16px',
                  }}
                >
                  <strong>{c.author_name || c.author_email || 'Official'}: </strong>
                  <span>{c.comment_text}</span>
                </div>
              ))}
            </div>
          )}

          <form onSubmit={handlePostComment} style={{ display: 'flex', gap: '10px', alignItems: 'flex-end' }}>
            <div style={{ flex: 1 }}>
              <Input
                label="Add a comment"
                name="comment"
                placeholder="Write an update…"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
              />
            </div>
            <Button type="submit" disabled={postingComment || !newComment.trim()}>
              <Send size={18} aria-hidden="true" />
              <span>Send</span>
            </Button>
          </form>
        </div>
      </div>
    </Modal>
  );
};

export default OfficialTicketModal;
