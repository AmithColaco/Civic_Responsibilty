import './leaflet-globals';
import React, { useMemo, useState } from 'react';
import { MapContainer, TileLayer, CircleMarker } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { ThumbsUp, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import Button from '../ui/Button';
import Card from '../ui/Card';
import StatusChip from '../ui/StatusChip';
import { formatDateSimple, getPlainStatus, parseMediaUrls } from '../../utils/ticketHelpers';

const PIN_COLORS = {
  Waiting: '#d97706',
  'Being fixed': '#1d4ed8',
  Fixed: '#059669',
};

const NearbyMap = ({ points = [], backedIds = [], onMeToo }) => {
  const { t } = useLanguage();
  const [filter, setFilter] = useState('All');
  const [selected, setSelected] = useState(null);

  const filtered = useMemo(() => {
    if (filter === 'All') return points;
    return points.filter((p) => getPlainStatus(p.status) === filter);
  }, [points, filter]);

  const thumb = selected ? parseMediaUrls(selected.media_attachments)[0] : null;
  const alreadyBacked = selected ? backedIds.includes(selected.complaint_no) : false;

  const filterLabels = {
    All: 'All',
    Waiting: t.waiting || 'Waiting',
    'Being fixed': t.beingFixed || 'Being fixed',
    Fixed: t.fixed || 'Fixed',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Short filter row */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
        {['All', 'Waiting', 'Being fixed', 'Fixed'].map((item) => {
          const active = filter === item;
          return (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              style={{
                minHeight: '48px',
                padding: '8px 16px',
                borderRadius: '999px',
                border: active ? '2px solid var(--accent)' : '1px solid var(--border-color)',
                backgroundColor: active ? 'var(--accent-light)' : 'var(--bg-surface)',
                color: active ? 'var(--accent)' : 'var(--text-main)',
                fontSize: '16px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {filterLabels[item]}
            </button>
          );
        })}
      </div>

      {/* Laptop: side-by-side map + detail/list; Phone: stacked */}
      <div className="laptop-map-split">
        <div
          style={{
            position: 'relative',
            height: '460px',
            width: '100%',
            borderRadius: '12px',
            overflow: 'hidden',
            border: '1px solid var(--border-color)',
          }}
        >
          <MapContainer
            center={[12.9141, 74.856]}
            zoom={13}
            scrollWheelZoom={true}
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              attribution="&copy; OpenStreetMap"
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {filtered.map((p) => {
              const lat = parseFloat(p.latitude);
              const lon = parseFloat(p.longitude);
              if (Number.isNaN(lat) || Number.isNaN(lon)) return null;
              const st = getPlainStatus(p.status);
              return (
                <CircleMarker
                  key={p.complaint_no || p.id}
                  center={[lat, lon]}
                  radius={9}
                  fillColor={PIN_COLORS[st] || '#d97706'}
                  color="#ffffff"
                  weight={2}
                  fillOpacity={0.95}
                  eventHandlers={{
                    click: () => setSelected(p),
                  }}
                />
              );
            })}
          </MapContainer>
        </div>

        {/* Right column on laptop / below map on phone */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {selected ? (
            <Card className="fade-in">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                <StatusChip status={selected.status} />
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  style={{
                    minHeight: '44px',
                    padding: '6px 12px',
                    borderRadius: '8px',
                    border: '1px solid var(--border-color)',
                    background: 'var(--bg-subtle)',
                    fontSize: '15px',
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    cursor: 'pointer',
                  }}
                >
                  <X size={16} aria-hidden="true" />
                  <span>Close</span>
                </button>
              </div>

              <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                {thumb && (
                  <img
                    src={thumb}
                    alt="Problem photo"
                    style={{
                      width: '88px',
                      height: '88px',
                      objectFit: 'cover',
                      borderRadius: '10px',
                      border: '1px solid var(--border-color)',
                    }}
                  />
                )}
                <div style={{ flex: 1, minWidth: '180px' }}>
                  <p style={{ fontWeight: 700, fontSize: '18px' }}>
                    {selected.category || selected.department}
                  </p>
                  <p style={{ fontSize: '16px', color: 'var(--text-muted)', marginTop: '4px' }}>
                    {selected.landmark || selected.ward_number || 'Mangaluru'} · {formatDateSimple(selected.created_at)}
                  </p>
                  <p style={{ fontSize: '16px', color: 'var(--text-secondary)', marginTop: '6px' }}>
                    {selected.description}
                  </p>
                </div>
              </div>

              <div style={{ marginTop: '14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '16px', color: 'var(--text-muted)' }}>
                  {selected.vote_score || 0} people also reported this
                </span>
                <Button
                  variant={alreadyBacked ? 'secondary' : 'primary'}
                  size="small"
                  disabled={alreadyBacked}
                  onClick={() => onMeToo?.(selected.complaint_no)}
                >
                  <ThumbsUp size={18} aria-hidden="true" />
                  <span>{alreadyBacked ? 'Supported' : t.meToo || 'Me too'}</span>
                </Button>
              </div>
            </Card>
          ) : (
            <Card>
              <p style={{ fontWeight: 600, marginBottom: '6px' }}>
                Tap any pin on the map
              </p>
              <p style={{ fontSize: '16px', color: 'var(--text-muted)' }}>
                Showing {filtered.length} nearby reports. Tap a pin to see details or add your &ldquo;{t.meToo || 'Me too'}&rdquo; support.
              </p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default NearbyMap;
