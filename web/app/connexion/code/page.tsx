import { Logo } from '@/components/Logo';
import { FormCode } from './FormCode';
import { seDeconnecter } from '../actions';

export default function Code() {
  return (
    <main style={{ padding: '0 16px' }}>
      <div className="gate">
        <div className="brand-login"><Logo couleur="var(--ink)" /></div>
        <h1>Code de vérification</h1>
        <p className="muted" style={{ margin: 0 }}>Ouvrez votre application d&apos;authentification et saisissez le code à 6 chiffres affiché pour EMCV.</p>
        <FormCode />
        <form action={seDeconnecter}><button className="btn" type="submit">Changer de compte</button></form>
        <p className="muted" style={{ margin: 0, fontSize: 12.5 }}>Téléphone perdu ? L&apos;administration de l&apos;église peut retirer la double authentification de votre compte.</p>
      </div>
    </main>
  );
}
