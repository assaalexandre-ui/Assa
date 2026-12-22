'use client';
import { useEffect, useRef, useState, useTransition } from 'react';
import { listePresents, pointer, type Present } from '@/app/(app)/culte/actions';

type Detecteur = { detect: (v: HTMLVideoElement) => Promise<{ rawValue: string }[]> };

/** Pointage des présences au culte : la caméra lit le QR de la carte de membre, ou l'on tape le matricule. */
export function PointageQR({ cultes, dateInit, presentsInit, ecrit }: { cultes: string[]; dateInit: string; presentsInit: Present[]; ecrit: boolean }) {
  const [date, setDate] = useState(dateInit);
  const [culte, setCulte] = useState(cultes[0]);
  const [presents, setPresents] = useState(presentsInit);
  const [msg, setMsg] = useState<{ ok?: string; erreur?: string }>({});
  const [camera, setCamera] = useState(false);
  const [saisie, setSaisie] = useState('');
  const [, start] = useTransition();
  const video = useRef<HTMLVideoElement>(null);
  const dernier = useRef({ v: '', t: 0 });
  const contexte = useRef({ date, culte });
  contexte.current = { date, culte };
  const [lecteurDispo, setLecteurDispo] = useState(false);
  useEffect(() => setLecteurDispo('BarcodeDetector' in window), []);

  const envoyer = (m: string) => {
    const v = m.trim().toUpperCase();
    if (!v) return;
    // La caméra relit le même QR plusieurs fois par seconde : on ignore les relectures de moins de 4 s.
    if (dernier.current.v === v && Date.now() - dernier.current.t < 4000) return;
    dernier.current = { v, t: Date.now() };
    start(async () => {
      const r = await pointer(v, contexte.current.date, contexte.current.culte);
      setPresents(r.presents); setMsg({ ok: r.ok, erreur: r.erreur });
    });
  };

  useEffect(() => { start(async () => setPresents(await listePresents(date, culte))); }, [date, culte]);

  useEffect(() => {
    if (!camera) return;
    let flux: MediaStream | null = null, minuterie = 0, fini = false;
    (async () => {
      try {
        flux = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        if (fini || !video.current) return;
        video.current.srcObject = flux; await video.current.play();
        const det = new (window as unknown as { BarcodeDetector: new (o: object) => Detecteur }).BarcodeDetector({ formats: ['qr_code'] });
        const boucle = async () => {
          if (fini || !video.current) return;
          try { const r = await det.detect(video.current); if (r[0]) envoyer(r[0].rawValue); } catch { /* image pas encore prête */ }
          minuterie = window.setTimeout(boucle, 300);
        };
        boucle();
      } catch { setMsg({ erreur: "Caméra indisponible : autorisez l'accès ou tapez le matricule." }); setCamera(false); }
    })();
    return () => { fini = true; clearTimeout(minuterie); flux?.getTracks().forEach(t => t.stop()); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [camera]);

  return (
    <div style={{ display: 'grid', gap: 14, padding: 14 }}>
      <div className="actions" style={{ gap: 10, flexWrap: 'wrap' }}>
        <label>Date <input type="date" value={date} onChange={e => setDate(e.target.value)} /></label>
        <label>Culte <select value={culte} onChange={e => setCulte(e.target.value)}>{cultes.map(c => <option key={c}>{c}</option>)}</select></label>
      </div>
      {ecrit && (
        <>
          <form className="actions" style={{ gap: 8 }} onSubmit={e => { e.preventDefault(); dernier.current = { v: '', t: 0 }; envoyer(saisie); setSaisie(''); }}>
            <label><span className="sr-only">Matricule</span><input value={saisie} onChange={e => setSaisie(e.target.value)} placeholder="Matricule, ex. EMCV-00012" autoComplete="off" /></label>
            <button className="btn primary" type="submit">Pointer</button>
            {lecteurDispo && <button className="btn" type="button" onClick={() => setCamera(!camera)}>{camera ? 'Arrêter la caméra' : 'Scanner avec la caméra'}</button>}
          </form>
          {!lecteurDispo && <p className="muted" style={{ margin: 0, fontSize: 13 }}>Ce navigateur ne lit pas les QR codes : utilisez Chrome sur Android, une douchette, ou tapez le matricule.</p>}
          {camera && <video ref={video} muted playsInline style={{ width: '100%', maxWidth: 360, borderRadius: 16 }} />}
        </>
      )}
      <div aria-live="polite">
        {msg.ok && <p role="status" style={{ margin: 0 }}>{msg.ok}</p>}
        {msg.erreur && <p className="err" role="alert" style={{ margin: 0 }}>{msg.erreur}</p>}
      </div>
      <p style={{ margin: 0 }}><b>{presents.length}</b> présent(s) pointé(s) pour ce culte.</p>
      {presents.length > 0 && (
        <div className="tw"><table>
          <thead><tr><th>Heure</th><th>Nom</th><th>Matricule</th></tr></thead>
          <tbody>{presents.map(p => <tr key={p.id}><td className="mono">{new Date(p.quand).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</td><td>{p.nom}</td><td className="mono">{p.matricule}</td></tr>)}</tbody>
        </table></div>
      )}
    </div>
  );
}
