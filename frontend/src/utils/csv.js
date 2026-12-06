import { getStatus } from './stock';

// Wraps a value in quotes and escapes inner quotes. Text starting with = + - @
// gets a leading apostrophe so Excel never runs it as a formula.
const escapeCell = (value) => {
  let text = value === null || value === undefined ? '' : String(value);
  if (typeof value === 'string' && /^[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
};

// columns: [{ label, value: (row) => any }], rows: array of objects
export function downloadCsv(filename, columns, rows) {
  const header = columns.map((c) => escapeCell(c.label)).join(',');
  const lines = rows.map((row) => columns.map((c) => escapeCell(c.value(row))).join(','));
  // The BOM (\uFEFF) makes Excel read the file as UTF-8.
  const blob = new Blob(['\uFEFF' + [header, ...lines].join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export const PRODUCT_COLUMNS = [
  { label: 'SKU', value: (p) => p.sku },
  { label: 'Name', value: (p) => p.name },
  { label: 'Category', value: (p) => p.category },
  { label: 'Price', value: (p) => p.price },
  { label: 'Quantity', value: (p) => p.quantity },
  { label: 'Unit', value: (p) => p.unit },
  { label: 'Reorder level', value: (p) => p.reorderLevel },
  { label: 'Status', value: (p) => getStatus(p) },
];

export const todayStamp = () => new Date().toISOString().slice(0, 10);
