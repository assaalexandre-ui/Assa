'use client';
import { useState } from 'react';
import { textePdf as c } from '@/lib/rapport';

/** Carte de membre au format carte bancaire (PDF) : nom, matricule, statut, GC et QR code du matricule (scanné à l'accueil du culte). */
export function CarteMembre({ nom, matricule, statut, gc }: { nom: string; matricule: string; statut: string; gc: string }) {
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState('');
  async function telecharger() {
    setEnCours(true); setErreur('');
    try {
      const [{ jsPDF }, QR] = await Promise.all([import('jspdf'), import('qrcode')]);
      const qr = await QR.toDataURL(matricule, { margin: 0, width: 300, errorCorrectionLevel: 'M' });
      const doc = new jsPDF({ unit: 'mm', format: [85.6, 54], orientation: 'landscape' });
      doc.setFillColor(14, 27, 61); doc.rect(0, 0, 85.6, 14, 'F');
      doc.setFillColor(201, 162, 39); doc.rect(0, 14, 85.6, 0.8, 'F');
      doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.text('EMCV', 5, 7);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(6.5); doc.text(c('Église Missionnaire Christ Vivant · Carte de membre'), 5, 11);
      doc.addImage(qr, 'PNG', 57, 19, 25, 25);
      doc.setTextColor(20, 32, 61); doc.setFont('helvetica', 'bold'); doc.setFontSize(10);
      doc.text(doc.splitTextToSize(c(nom), 48), 5, 23);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5);
      doc.text(c(`Statut : ${statut}`), 5, 36); if (gc) doc.text(c(`GC : ${gc}`), 5, 40);
      doc.setFont('courier', 'bold'); doc.setFontSize(9); doc.text(matricule, 5, 48);
      doc.save(`carte-${matricule}.pdf`);
    } catch { setErreur('Génération impossible : vérifiez la connexion et réessayez.'); }
    setEnCours(false);
  }
  return (
    <>
      <button type="button" className="btn" onClick={telecharger} disabled={enCours}>{enCours ? 'Préparation…' : 'Carte de membre (PDF)'}</button>
      {erreur && <span className="err" role="alert">{erreur}</span>}
    </>
  );
}
