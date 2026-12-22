'use client';
import { enCsv } from '@/lib/csv';

/** Télécharge le tableau affiché en fichier CSV qui s'ouvre directement dans Excel. */
export function BoutonExport({ fichier, entetes, lignes }: { fichier: string; entetes: string[]; lignes: (string | number | null)[][] }) {
  const telecharger = () => {
    const url = URL.createObjectURL(new Blob([enCsv(entetes, lignes)], { type: 'text/csv;charset=utf-8' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: fichier });
    a.click(); URL.revokeObjectURL(url);
  };
  return <button type="button" className="btn" onClick={telecharger} disabled={!lignes.length}>Exporter (Excel)</button>;
}
