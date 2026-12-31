export const formatDateSimple = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

/**
 * Maps raw backend status strings to plain-language citizen statuses:
 * "Waiting" | "Being fixed" | "Fixed"
 */
export const getPlainStatus = (rawStatus) => {
  const s = String(rawStatus || 'Pending').toLowerCase();
  if (s === 'resolved') return 'Fixed';
  if (s === 'in progress' || s === 'pending verification') return 'Being fixed';
  return 'Waiting';
};

export const parseMediaUrls = (mediaStr) => {
  if (!mediaStr || typeof mediaStr !== 'string') return [];
  return mediaStr
    .split(',')
    .map((u) => u.trim())
    .filter(Boolean);
};

export const isVideoUrl = (url) => {
  if (!url) return false;
  return /\.(mp4|mov|webm)$/i.test(url) || url.includes('/video/upload/');
};
