'use client';
import { useEffect, useState } from 'react';
import { maCarte, type Carte } from './actions';

/** Le QR change toutes les 30 secondes : une capture d'écran ne sert plus au bout d'une minute. */
export function CarteQR({ initiale }: { initiale: Carte }) {
  const [carte, setCarte] = useState(initiale);
  const [image, setImage] = useState('');
  useEffect(() => {
    const t = setInterval(async () => { const c = await maCarte(); if (c) setCarte(c); }, 10_000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    import('qrcode').then(QR => QR.toDataURL(carte.qr, { margin: 1, width: 520, errorCorrectionLevel: 'M' })).then(setImage);
  }, [carte.qr]);
  return (
    <section className="panel" style={{ maxWidth: 420, margin: '0 auto' }}><div className="body" style={{ textAlign: 'center', display: 'grid', gap: 10 }}>
      <b style={{ fontSize: 20 }}>{carte.nom}</b>
      <span className="mono">{carte.matricule}</span>
      {image ? <img src={image} alt={`QR code de la carte de ${carte.nom}`} style={{ width: '100%', maxWidth: 300, margin: '0 auto', background: '#fff', borderRadius: 12 }} /> : <div style={{ aspectRatio: '1', maxWidth: 300 }} />}
      <p className="muted" style={{ margin: 0, fontSize: 13 }}>Le code se renouvelle tout seul. Gardez cette page ouverte et montrez-la à l&apos;accueil.</p>
    </div></section>
  );
}
