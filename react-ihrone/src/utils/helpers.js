export function getInitials(name) {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'UV';
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function formatDateVN(isoDate) {
  if (!isoDate) return 'Không giới hạn';
  const p = isoDate.split('-');
  return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : isoDate;
}

export function getDayLabelFromDate(isoDate) {
  if (!isoDate) return 'Trong tuần';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return 'Trong tuần';
  const dt = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  const days = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
  return Number.isNaN(dt.getTime()) ? 'Trong tuần' : days[dt.getDay()];
}

export function toIsoLocal(d) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function stripHtml(html) {
  if (!html) return '';
  const div = document.createElement('div');
  div.innerHTML = html;
  return (div.textContent || div.innerText || '').trim();
}

export function extractListItems(html) {
  if (!html) return [];
  const div = document.createElement('div');
  div.innerHTML = html;
  const items = Array.from(div.querySelectorAll('li'))
    .map((li) => li.textContent.trim())
    .filter(Boolean);
  if (items.length > 0) return items;
  const txt = stripHtml(html);
  return txt ? [txt] : [];
}

export function getAverageScore(scores) {
  if (!scores) return '4.0';
  return ((scores.tech + scores.attitude + scores.culture + scores.language) / 4).toFixed(1);
}

export function downloadCSV(filename, headers, rows) {
  const csvContent =
    '\uFEFF' +
    [headers, ...rows]
      .map((row) => row.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.setAttribute('download', filename);
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function copyToClipboard(text) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fallback below
  }
  const temp = document.createElement('textarea');
  temp.value = text;
  document.body.appendChild(temp);
  temp.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  document.body.removeChild(temp);
  return ok;
}
