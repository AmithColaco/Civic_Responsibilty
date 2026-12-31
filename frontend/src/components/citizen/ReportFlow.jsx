import React, { Suspense, lazy, useState } from 'react';
import { Camera, Image as ImageIcon, MapPin, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { API_BASE_URL } from '../../config';
import { CATEGORY_TO_DEPARTMENT, ISSUE_CATEGORIES } from '../../constants/civicData';
import { compressImageFile } from '../../utils/imageCompress';
import { useToast } from '../../context/ToastContext';
import Button from '../ui/Button';
import Card from '../ui/Card';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Stepper from '../ui/Stepper';
import Spinner from '../ui/Spinner';

const LocationPickerMap = lazy(() => import('../map/LocationPickerMap'));

const ReportFlow = ({ onCancel, onSuccess, onTrackReport, onDuplicateBacked }) => {
  const { showToast } = useToast();
  const [step, setStep] = useState(1);

  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [preparingPhoto, setPreparingPhoto] = useState(false);

  const [coords, setCoords] = useState(null);
  const [locLoading, setLocLoading] = useState(false);
  const [locError, setLocError] = useState('');
  const [editingLocation, setEditingLocation] = useState(false);
  const [problemType, setProblemType] = useState('');
  const [department, setDepartment] = useState('');
  const [addressNote, setAddressNote] = useState('');
  const [shortNote, setShortNote] = useState('');

  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedNumber, setSubmittedNumber] = useState(null);
  const [duplicateBackedNo, setDuplicateBackedNo] = useState(null);

  const detectLocation = () => {
    if (!navigator.geolocation) {
      setLocError("We couldn't find your location. Tap below to choose it on the map.");
      setEditingLocation(true);
      return;
    }
    setLocLoading(true);
    setLocError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
        setLocLoading(false);
      },
      () => {
        setLocError("We couldn't find your location. Tap here to choose it on the map.");
        setEditingLocation(true);
        setLocLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handlePhotoChosen = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setErrorMsg('');
    setPreparingPhoto(true);
    try {
      const compressed = await compressImageFile(file);
      setPhotoFile(compressed);
      setPhotoPreview(URL.createObjectURL(compressed));
      setStep(2);
      if (!coords) detectLocation();

      const fd = new FormData();
      fd.append('image', compressed);
      fd.append('description', '');
      fetch(`${API_BASE_URL}/api/grievances/analyze-image`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        body: fd,
      })
        .then((r) => r.json())
        .then((data) => {
          if (data?.success && data?.aiResult) {
            if (data.aiResult.issue_detected && !problemType) {
              setProblemType(data.aiResult.issue_detected);
              setDepartment(
                data.aiResult.department ||
                  CATEGORY_TO_DEPARTMENT[data.aiResult.issue_detected] ||
                  'MCC'
              );
            }
            if (data.aiResult.description && !shortNote) {
              setShortNote(data.aiResult.description);
            }
          }
        })
        .catch(() => {});
    } catch {
      setErrorMsg('We could not open that photo. Please try another one.');
    } finally {
      setPreparingPhoto(false);
    }
  };

  const handleSend = async () => {
    setErrorMsg('');
    setSending(true);

    const fd = new FormData();
    fd.append('media', photoFile);
    fd.append('category', problemType || 'Potholes and Road Damage');
    fd.append('department', department || CATEGORY_TO_DEPARTMENT[problemType] || 'MCC');
    fd.append('landmark', addressNote);
    fd.append('description', shortNote || problemType || 'Reported civic problem');
    if (coords) {
      fd.append('latitude', coords.latitude);
      fd.append('longitude', coords.longitude);
    }

    try {
      const res = await fetch(`${API_BASE_URL}/api/grievances/submit`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        body: fd,
      });
      const data = await res.json();

      if (res.ok && data.success === false && data.duplicateDetected && data.duplicates?.length > 0) {
        const nearbyNo = data.duplicates[0].complaint_no;
        await fetch(`${API_BASE_URL}/api/grievances/${nearbyNo}/upvote`, {
          method: 'PATCH',
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });
        setDuplicateBackedNo(nearbyNo);
        onDuplicateBacked?.(nearbyNo);
        showToast('Someone already reported this nearby. We added your support to it.', 'success');
        return;
      }

      if (res.ok) {
        const num = data.complaintNumber || 1042;
        setSubmittedNumber(num);
        onSuccess?.(num);
        showToast(`Report #${num} sent!`, 'success');
      } else {
        setErrorMsg(data.message || 'We could not send your report right now. Please try again.');
      }
    } catch {
      setErrorMsg('No internet connection. Please check your connection and try again.');
    } finally {
      setSending(false);
    }
  };

  if (duplicateBackedNo) {
    return (
      <Card className="fade-in" style={{ maxWidth: '640px', margin: '0 auto', textAlign: 'center', padding: '32px 24px' }}>
        <CheckCircle2 size={48} color="var(--accent)" style={{ margin: '0 auto 16px' }} aria-hidden="true" />
        <h2>Someone already reported this nearby</h2>
        <p style={{ color: 'var(--text-secondary)', marginTop: '10px', marginBottom: '24px' }}>
          We added your support to report #{duplicateBackedNo} so it gets fixed faster.
        </p>
        <Button fullWidth onClick={onTrackReport}>
          Track my report
        </Button>
      </Card>
    );
  }

  if (submittedNumber) {
    return (
      <Card className="fade-in" style={{ maxWidth: '640px', margin: '0 auto', textAlign: 'center', padding: '32px 24px' }}>
        <CheckCircle2 size={52} color="#065f46" style={{ margin: '0 auto 16px' }} aria-hidden="true" />
        <h1>Thank you! Your report number is #{submittedNumber}</h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '10px', marginBottom: '24px' }}>
          We have sent it to the right city team. You can check updates anytime.
        </p>
        <Button fullWidth onClick={onTrackReport}>
          Track my report
        </Button>
      </Card>
    );
  }

  return (
    <div className="fade-in" style={{ maxWidth: '860px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
        <Button
          variant="secondary"
          size="small"
          onClick={() => (step > 1 ? setStep(step - 1) : onCancel?.())}
        >
          <ArrowLeft size={18} aria-hidden="true" />
          <span>Back</span>
        </Button>
        <span style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-muted)' }}>
          Report a problem
        </span>
      </div>

      <Stepper
        currentStep={step}
        totalSteps={3}
        label={step === 1 ? 'Add a photo' : step === 2 ? 'Check the details' : 'Review and send'}
      />

      {errorMsg && (
        <div
          role="alert"
          style={{
            padding: '14px 16px',
            borderRadius: '12px',
            backgroundColor: 'var(--danger-light)',
            color: 'var(--danger)',
            border: '1px solid #fca5a5',
            fontWeight: 600,
          }}
        >
          {errorMsg}
        </div>
      )}

      {/* STEP 1 */}
      {step === 1 && (
        <Card style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h2>Add a photo</h2>
          <p style={{ color: 'var(--text-secondary)' }}>
            Take a clear photo of the problem, or pick one from your gallery.
          </p>

          {preparingPhoto ? (
            <Spinner text="Preparing your photo…" />
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '10px',
                  minHeight: '56px',
                  borderRadius: '12px',
                  backgroundColor: 'var(--accent)',
                  color: '#ffffff',
                  fontWeight: 600,
                  cursor: 'pointer',
                  padding: '12px 20px',
                }}
              >
                <Camera size={22} aria-hidden="true" />
                <span>Take a photo with Camera</span>
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="sr-only"
                  onChange={handlePhotoChosen}
                />
              </label>

              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '10px',
                  minHeight: '56px',
                  borderRadius: '12px',
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-main)',
                  border: '2px solid var(--border-strong)',
                  fontWeight: 600,
                  cursor: 'pointer',
                  padding: '12px 20px',
                }}
              >
                <ImageIcon size={22} aria-hidden="true" />
                <span>Choose from Gallery</span>
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={handlePhotoChosen}
                />
              </label>
            </div>
          )}

          {photoPreview && (
            <div style={{ marginTop: '8px' }}>
              <img
                src={photoPreview}
                alt="Selected problem"
                style={{
                  width: '100%',
                  maxHeight: '240px',
                  objectFit: 'cover',
                  borderRadius: '12px',
                  border: '1px solid var(--border-color)',
                }}
              />
              <div style={{ marginTop: '12px' }}>
                <Button fullWidth onClick={() => setStep(2)}>
                  Continue
                </Button>
              </div>
            </div>
          )}
        </Card>
      )}

      {/* STEP 2: 2-column on laptop, 1-column on phone */}
      {step === 2 && (
        <Card style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <h2>Check the details</h2>

          <div className="laptop-step2-grid">
            {/* Left: Map + Location */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {locLoading ? (
                <Spinner text="Finding your location…" />
              ) : (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                    <span style={{ fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '16px' }}>
                      <MapPin size={18} aria-hidden="true" />
                      <span>
                        {coords
                          ? `Location found (${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)})`
                          : 'Location not found yet'}
                      </span>
                    </span>
                    <Button
                      variant="secondary"
                      size="small"
                      onClick={() => setEditingLocation((v) => !v)}
                    >
                      {editingLocation ? 'Done' : 'Change location'}
                    </Button>
                  </div>

                  {locError && (
                    <button
                      type="button"
                      onClick={() => setEditingLocation(true)}
                      style={{
                        textAlign: 'left',
                        padding: '12px',
                        borderRadius: '10px',
                        backgroundColor: 'var(--waiting-bg)',
                        color: 'var(--waiting-text)',
                        border: '1px solid var(--waiting-border)',
                        fontSize: '16px',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      {locError}
                    </button>
                  )}

                  {editingLocation && (
                    <p style={{ fontSize: '15px', color: 'var(--accent)', fontWeight: 600 }}>
                      Tap anywhere on the map to move the pin:
                    </p>
                  )}

                  <Suspense fallback={<Spinner text="Loading map…" />}>
                    <LocationPickerMap
                      coords={coords}
                      interactive={editingLocation}
                      onPick={(newCoords) => {
                        setCoords(newCoords);
                        setLocError('');
                      }}
                    />
                  </Suspense>
                </>
              )}
            </div>

            {/* Right: Problem details */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <Input
                label="Area or nearby landmark (optional)"
                name="addressNote"
                placeholder="Example: Near Bejai Church"
                value={addressNote}
                onChange={(e) => setAddressNote(e.target.value)}
              />

              <Select
                label="What is the problem?"
                name="problemType"
                required
                value={problemType}
                onChange={(e) => {
                  setProblemType(e.target.value);
                  setDepartment(CATEGORY_TO_DEPARTMENT[e.target.value] || 'MCC');
                }}
              >
                <option value="">Choose one…</option>
                {ISSUE_CATEGORIES.map((item) => (
                  <option key={item.label} value={item.label}>
                    {item.label}
                  </option>
                ))}
              </Select>

              <Input
                label="Short note (optional)"
                name="shortNote"
                placeholder="Add one line about the problem"
                value={shortNote}
                onChange={(e) => setShortNote(e.target.value)}
              />
            </div>
          </div>

          <Button
            fullWidth
            onClick={() => {
              if (!problemType) {
                setErrorMsg('Please choose what the problem is before continuing.');
                return;
              }
              setErrorMsg('');
              setStep(3);
            }}
          >
            Review and send
          </Button>
        </Card>
      )}

      {/* STEP 3 */}
      {step === 3 && (
        <Card style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <h2>Review and send</h2>

          <div className="laptop-step2-grid">
            {photoPreview && (
              <img
                src={photoPreview}
                alt="Problem preview"
                style={{
                  width: '100%',
                  maxHeight: '240px',
                  objectFit: 'cover',
                  borderRadius: '12px',
                  border: '1px solid var(--border-color)',
                }}
              />
            )}

            <div style={{ display: 'grid', gap: '10px', fontSize: '17px', alignContent: 'start' }}>
              <div><strong>Problem:</strong> {problemType}</div>
              <div><strong>Sent to:</strong> {department || 'City Team'}</div>
              {addressNote && <div><strong>Landmark:</strong> {addressNote}</div>}
              {shortNote && <div><strong>Note:</strong> {shortNote}</div>}
            </div>
          </div>

          <Button fullWidth disabled={sending} onClick={handleSend}>
            {sending ? 'Sending report…' : 'Send report'}
          </Button>
        </Card>
      )}
    </div>
  );
};

export default ReportFlow;
