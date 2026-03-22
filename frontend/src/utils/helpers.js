export function getStatusColor(status) {
  switch (status) {
    case 'critical': return '#f87171';
    case 'warning':  return '#fbbf24';
    case 'normal':   return '#34d399';
    default:         return '#60a5fa';
  }
}

export function getStatusBadgeClass(status) {
  switch (status) {
    case 'critical': return 'badge-critical';
    case 'warning':  return 'badge-warning';
    case 'normal':   return 'badge-normal';
    default:         return 'badge-info';
  }
}

export function getHealthBarColor(score) {
  if (score >= 75) return '#34d399';
  if (score >= 50) return '#fbbf24';
  return '#f87171';
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
}

export function formatDateTime(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR', maximumFractionDigits: 0,
  }).format(amount);
}

export function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1)  return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24)  return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export function clamp(val, min, max) {
  return Math.min(Math.max(val, min), max);
}
