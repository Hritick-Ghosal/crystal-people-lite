export const DIMENSIONS = [
  { key: 'output_quality', label: 'Output quality' },
  { key: 'attendance', label: 'Attendance' },
  { key: 'teamwork', label: 'Teamwork' },
];

export const monthKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

export const monthLabel = (key) => {
  const [y, m] = key.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleString('en', { month: 'long', year: 'numeric' });
};

export const average = (r) => Math.round(((r.output_quality + r.attendance + r.teamwork) / 3) * 10) / 10;

export async function askAI(task, payload) {
  const res = await fetch('/api/ai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ task, payload }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'AI request failed');
  return data;
}
