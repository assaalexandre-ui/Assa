/** Tableau → CSV lisible par Excel en français (séparateur point-virgule, BOM UTF-8 pour les accents). */
export function enCsv(entetes: string[], lignes: (string | number | null)[][]): string {
  const cel = (v: string | number | null) => { const s = String(v ?? ''); return /[;"\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  return '\uFEFF' + [entetes, ...lignes].map(l => l.map(cel).join(';')).join('\r\n');
}
