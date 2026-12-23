export interface ParsedDataset {
  headers: string[];
  rows: Array<Record<string, string>>;
  numericColumns: string[];
  summary: Array<{
    column: string;
    nonEmpty: number;
    missing: number;
    mean?: number;
    min?: number;
    max?: number;
    sum?: number;
  }>;
}

export function parseCsvText(raw: string): ParsedDataset {
  const lines: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    const next = raw[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(field.trim());
        field = '';
      } else if (ch === '\n' || ch === '\r') {
        if (ch === '\r' && next === '\n') i++;
        row.push(field.trim());
        if (row.some((c) => c.length > 0)) lines.push(row);
        row = [];
        field = '';
      } else {
        field += ch;
      }
    }
  }
  row.push(field.trim());
  if (row.some((c) => c.length > 0)) lines.push(row);

  if (lines.length === 0) {
    return { headers: [], rows: [], numericColumns: [], summary: [] };
  }

  const headers = lines[0].map((h, i) => h || `Column ${i + 1}`);
  const rows = lines.slice(1, 501).map((cols) => {
    const rec: Record<string, string> = {};
    headers.forEach((h, idx) => {
      rec[h] = cols[idx] ?? '';
    });
    return rec;
  });

  const numericColumns: string[] = [];
  const summary = headers.map((col) => {
    const values = rows.map((r) => r[col]);
    const nonEmptyVals = values.filter((v) => v !== '' && v !== null && v !== undefined);
    const nums = nonEmptyVals
      .map((v) => Number(v.replace(/[$,%\s,]/g, '')))
      .filter((n) => Number.isFinite(n));

    if (nonEmptyVals.length > 0 && nums.length / nonEmptyVals.length >= 0.75) {
      numericColumns.push(col);
      const sum = nums.reduce((acc, n) => acc + n, 0);
      return {
        column: col,
        nonEmpty: nonEmptyVals.length,
        missing: rows.length - nonEmptyVals.length,
        mean: sum / nums.length,
        min: Math.min(...nums),
        max: Math.max(...nums),
        sum,
      };
    }

    return {
      column: col,
      nonEmpty: nonEmptyVals.length,
      missing: rows.length - nonEmptyVals.length,
    };
  });

  return { headers, rows, numericColumns, summary };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function toNumericValue(val: string | undefined): number {
  if (!val) return 0;
  const n = Number(val.replace(/[$,%\s,]/g, ''));
  return Number.isFinite(n) ? n : 0;
}
