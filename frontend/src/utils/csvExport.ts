export interface CsvSection {
  title: string;
  headers: string[];
  rows: (string | number | null | undefined)[][];
}

function escapeCsvCell(value: unknown): string {
  const s = value == null ? '' : String(value);
  if (/[;"\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function rowsToCsv(rows: (string | number | null | undefined)[][]): string {
  return rows.map((row) => row.map(escapeCsvCell).join(';')).join('\r\n');
}

export function sectionsToCsv(sections: CsvSection[]): string {
  const lines: (string | number | null | undefined)[][] = [];
  sections.forEach((section, index) => {
    if (index > 0) lines.push([]);
    lines.push([section.title]);
    lines.push(section.headers);
    lines.push(...section.rows);
  });
  return rowsToCsv(lines);
}

export function downloadCsv(filename: string, content: string): void {
  const bom = '\uFEFF';
  const blob = new Blob([bom + content], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export function downloadCsvSections(filename: string, sections: CsvSection[]): void {
  downloadCsv(filename, sectionsToCsv(sections));
}

export function slugifyFilename(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}
