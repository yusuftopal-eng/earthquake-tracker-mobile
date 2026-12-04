const timeFmt = new Intl.DateTimeFormat('tr-TR', {
  day: 'numeric',
  month: 'long',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Europe/Istanbul',
});
const fullFmt = new Intl.DateTimeFormat('tr-TR', {
  dateStyle: 'full',
  timeStyle: 'medium',
  timeZone: 'Europe/Istanbul',
});

/** "az önce", "12 dk önce", "3 sa önce", "2 gün önce" */
export function relativeTime(time: number, now: number = Date.now()): string {
  const s = Math.max(0, Math.round((now - time) / 1000));
  if (s < 60) return 'az önce';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} dk önce`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} sa önce`;
  return `${Math.floor(h / 24)} gün önce`;
}

/** Turkey time, regardless of the device's time zone (AFAD and the news report TRT). */
export function formatTime(time: number): string {
  return timeFmt.format(time);
}

export function formatFullTime(time: number): string {
  return `${fullFmt.format(time)} (TSİ)`;
}

export function formatMagnitude(m: number): string {
  return m.toFixed(1).replace('.', ',');
}

export function formatKm(km: number): string {
  return km < 10 ? `${km.toFixed(1).replace('.', ',')} km` : `${Math.round(km).toLocaleString('tr-TR')} km`;
}
