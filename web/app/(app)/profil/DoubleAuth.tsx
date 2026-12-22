'use client';
import { useState, useTransition } from 'react';
import { confirmerDoubleAuth, demarrerDoubleAuth, desactiverDoubleAuth } from './double-auth';

/** Activer ou retirer la double authentification (application Google Authenticator, Microsoft Authenticator…). */
export function DoubleAuth({ facteurActif }: { facteurActif: string | null }) {
  const [actif, setActif] = useState(facteurActif);
  const [enrol, setEnrol] = useState<{ id: string; qr: string; secret: string } | null>(null);
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState<{ ok?: string; erreur?: string }>({});
  const [enCours, start] = useTransition();

  if (actif) return (
    <div style={{ display: 'grid', gap: 10 }}>
      <p style={{ margin: 0 }}><span className="pill g">Activée</span> Un code à 6 chiffres vous est demandé à chaque connexion.</p>
      {msg.erreur && <p className="err" role="alert">{msg.erreur}</p>}
      <div><button className="btn" disabled={enCours} onClick={() => start(async () => { const r = await desactiverDoubleAuth(actif); if (r.ok) { setActif(null); setMsg({ ok: 'Double authentification retirée.' }); } else setMsg({ erreur: r.erreur }); })}>Retirer la double authentification</button></div>
    </div>
  );
  return (
    <div style={{ display: 'grid', gap: 10 }}>
      <p className="muted" style={{ margin: 0 }}>Protégez votre compte : en plus du mot de passe, un code à 6 chiffres affiché par une application sur votre téléphone sera demandé à chaque connexion. Recommandé pour l&apos;administration, la trésorerie et le pastorat.</p>
      {msg.ok && <p role="status" style={{ margin: 0 }}>{msg.ok}</p>}
      {!enrol ? (
        <div><button className="btn primary" disabled={enCours} onClick={() => start(async () => { const r = await demarrerDoubleAuth(); if (r.id) { setEnrol({ id: r.id, qr: r.qr!, secret: r.secret! }); setMsg({}); } else setMsg({ erreur: r.erreur }); })}>Activer la double authentification</button></div>
      ) : (
        <form style={{ display: 'grid', gap: 10, maxWidth: 360 }} onSubmit={e => { e.preventDefault(); start(async () => { const r = await confirmerDoubleAuth(enrol.id, code); if (r.ok) { setActif(enrol.id); setEnrol(null); setMsg({}); } else setMsg({ erreur: r.erreur }); }); }}>
          <p style={{ margin: 0 }}>1. Dans votre application d&apos;authentification, ajoutez un compte en scannant ce QR code :</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={enrol.qr} alt="QR code à scanner avec l'application d'authentification" width={180} height={180} style={{ background: '#fff', borderRadius: 12, padding: 8 }} />
          <p className="muted" style={{ margin: 0, fontSize: 13 }}>Ou saisissez cette clé : <span className="mono" style={{ wordBreak: 'break-all' }}>{enrol.secret}</span></p>
          <div className="field"><label htmlFor="code-2fa">2. Code à 6 chiffres affiché</label><input id="code-2fa" value={code} onChange={e => setCode(e.target.value)} inputMode="numeric" autoComplete="one-time-code" maxLength={6} /></div>
          <div><button className="btn primary" type="submit" disabled={enCours}>{enCours ? 'Vérification…' : 'Confirmer'}</button></div>
        </form>
      )}
      {msg.erreur && <p className="err" role="alert">{msg.erreur}</p>}
    </div>
  );
}
