// src/features/comparison/comparisonPdfExport.ts
import type { ComparisonItem } from './useComparison';

/**
 * Exports comparison data as CSV
 * (PDF would require an external library)
 */
export function exportComparisonAsCSV(medicines: ComparisonItem[], name: string): void {
  if (!medicines.length) return;

  // Prepare headers
  const attributes = ['name', 'dosage', 'category', 'segment', 'manufacturer', 'uses', 'sideEffects'];
  const headers = attributes.join(',');

  // Prepare rows
  const rows = medicines.map((medicine) =>
    attributes
      .map((attr) => {
        const value = medicine[attr as keyof ComparisonItem];
        // Escape quotes and wrap in quotes if contains comma or newline
        if (value && typeof value === 'string') {
          return `"${value.replace(/"/g, '""')}"`;
        }
        return '';
      })
      .join(',')
  );

  // Combine and create blob
  const csv = [headers, ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.setAttribute('href', url);
  link.setAttribute('download', `${name || 'comparison'}-${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Exports comparison as HTML (can be printed to PDF)
 */
export function exportComparisonAsHTML(medicines: ComparisonItem[], name: string): void {
  if (!medicines.length) return;

  // Create HTML table
  const attributes = [
    { key: 'name', label: 'Medicine' },
    { key: 'dosage', label: 'Dosage' },
    { key: 'category', label: 'Category' },
    { key: 'segment', label: 'Segment' },
    { key: 'manufacturer', label: 'Manufacturer' },
    { key: 'uses', label: 'Uses' },
    { key: 'sideEffects', label: 'Side Effects' },
  ];

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>${name || 'Medicine Comparison'}</title>
  <style>
    * { margin: 0; padding: 0; }
    body { font-family: Arial, sans-serif; margin: 20px; background: #fff; }
    h1 { margin-bottom: 20px; font-size: 24px; color: #333; }
    .meta { font-size: 12px; color: #666; margin-bottom: 20px; }
    table { width: 100%; border-collapse: collapse; margin-top: 20px; }
    th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
    th { background: #f5f5f5; font-weight: bold; color: #333; }
    tr:nth-child(even) { background: #f9f9f9; }
    .medicine-name { font-weight: bold; color: #1976d2; }
    @media print {
      body { margin: 0; padding: 10px; }
      h1 { font-size: 20px; }
      table { font-size: 11px; }
      th, td { padding: 8px; }
    }
  </style>
</head>
<body>
  <h1>${name || 'Medicine Comparison'}</h1>
  <div class="meta">
    <p>Generated on: ${new Date().toLocaleString()}</p>
    <p>Medicines compared: ${medicines.length}</p>
  </div>
  <table>
    <thead>
      <tr>
        ${attributes.map((attr) => `<th>${attr.label}</th>`).join('\n')}
      </tr>
    </thead>
    <tbody>
      ${medicines
        .map(
          (medicine) => `
      <tr>
        ${attributes
          .map((attr) => {
            const value = medicine[attr.key as keyof ComparisonItem];
            const cellClass = attr.key === 'name' ? 'class="medicine-name"' : '';
            return `<td ${cellClass}>${value || '-'}</td>`;
          })
          .join('\n')}
      </tr>
    `
        )
        .join('\n')}
    </tbody>
  </table>
  <script>
    window.addEventListener('load', () => {
      // Auto-trigger print dialog
      window.print();
    });
  </script>
</body>
</html>
  `;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.setAttribute('href', url);
  link.setAttribute('download', `${name || 'comparison'}-${new Date().toISOString().split('T')[0]}.html`);
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Generates a shareable comparison URL with encoded medicine IDs
 */
export function generateShareableURL(medicineIds: number[]): string {
  const encoded = btoa(JSON.stringify(medicineIds));
  const baseURL = window.location.origin;
  return `${baseURL}/comparisons?ids=${encoded}`;
}

/**
 * Decodes medicine IDs from shareable URL
 */
export function decodeShareableURL(encoded: string): number[] {
  try {
    return JSON.parse(atob(encoded));
  } catch {
    return [];
  }
}

/**
 * Copies text to clipboard
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for older browsers
    const input = document.createElement('textarea');
    input.value = text;
    document.body.appendChild(input);
    input.select();
    const success = document.execCommand('copy');
    document.body.removeChild(input);
    return success;
  }
}
