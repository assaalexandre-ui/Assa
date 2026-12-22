'use client';
import { useState } from 'react';
import { textePdf as c } from '@/lib/rapport';

/** Reçu PDF (A5) d'un encaissement validé : numéro, donateur, fonds, moyen de paiement, montant. */
export function RecuDon({ don }: { don: { id: string; date: string; donateur: string; fonds: string; canal: string; reference: string | null; montant: string } }) {
  const [enCours, setEnCours] = useState(false);
  async function telecharger() {
    setEnCours(true);
    try {
      const { jsPDF } = await import('jspdf');
      const doc = new jsPDF({ unit: 'mm', format: 'a5', orientation: 'landscape' });
      const W = doc.internal.pageSize.getWidth(), num = `R-${don.date.slice(0, 4)}-${don.id.slice(0, 8).toUpperCase()}`;
      doc.setFillColor(14, 27, 61); doc.rect(0, 0, W, 22, 'F'); doc.setFillColor(201, 162, 39); doc.rect(0, 22, W, 1, 'F');
      doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(15); doc.text('EMCV', 12, 11);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.text(c('Église Missionnaire Christ Vivant · Abidjan'), 12, 17);
      doc.setFontSize(12); doc.setFont('helvetica', 'bold'); doc.text(c('REÇU'), W - 12, 11, { align: 'right' });
      doc.setFontSize(8.5); doc.setFont('helvetica', 'normal'); doc.text(c(`N° ${num}`), W - 12, 17, { align: 'right' });
      doc.setTextColor(20, 32, 61);
      const lignes: [string, string][] = [['Date', new Date(don.date).toLocaleDateString('fr-FR')], ['Reçu de', don.donateur], ['Fonds', don.fonds], ['Moyen de paiement', don.canal + (don.reference ? ` (réf. ${don.reference})` : '')]];
      let y = 38;
      for (const [k, v] of lignes) { doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.text(c(k), 12, y); doc.setFont('helvetica', 'bold'); doc.text(c(v), 60, y); y += 9; }
      doc.setFillColor(231, 236, 245); doc.roundedRect(12, y, W - 24, 16, 3, 3, 'F');
      doc.setFontSize(11); doc.setFont('helvetica', 'normal'); doc.text('Montant', 18, y + 10);
      doc.setFontSize(15); doc.setFont('helvetica', 'bold'); doc.text(c(don.montant), W - 18, y + 10.5, { align: 'right' });
      doc.setFontSize(8.5); doc.setFont('helvetica', 'normal'); doc.setTextColor(85, 98, 130);
      doc.text(c("Que Dieu vous bénisse pour votre fidélité. Reçu établi à partir de l'encaissement validé par la trésorerie."), 12, y + 28);
      doc.save(`recu-${num}.pdf`);
    } finally { setEnCours(false); }
  }
  return <button type="button" className="btn sm" onClick={telecharger} disabled={enCours}>{enCours ? '…' : 'Reçu'}</button>;
}
