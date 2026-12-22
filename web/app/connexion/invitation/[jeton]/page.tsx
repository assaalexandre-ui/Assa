import { Logo } from '@/components/Logo';
import { lireInvitation } from '../actions';
import { FormInvitation } from './FormInvitation';

export default async function Invitation({ params }: { params: Promise<{ jeton: string }> }) {
  const { jeton } = await params;
  const inv = await lireInvitation(jeton);
  return (
    <main style={{ padding: '0 16px' }}>
      <div className="gate">
        <div className="brand-login"><Logo couleur="var(--ink)" /></div>
        <h1>Espace fidèle</h1>
        {inv ? (
          <>
            <p className="muted" style={{ margin: 0 }}>Bienvenue {inv.nom}. Votre identifiant est votre matricule <b className="mono">{inv.matricule}</b>. Choisissez votre mot de passe.</p>
            <FormInvitation jeton={jeton} />
          </>
        ) : (
          <p className="muted" style={{ margin: 0 }}>Ce lien n&apos;est plus valable (déjà utilisé ou plus de 7 jours). Demandez-en un nouveau à l&apos;église, ou <a href="/connexion">connectez-vous</a> avec votre matricule.</p>
        )}
      </div>
    </main>
  );
}
