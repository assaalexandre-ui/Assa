'use server';
import { redirect } from 'next/navigation';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import { emailFidele } from '../actions';

export type EtatInvitation = { erreur?: string };

/** Invitation encore valable : le fidèle qu'elle concerne, sinon null. */
export async function lireInvitation(jeton: string) {
  if (!/^[0-9a-f]{36}$/.test(jeton)) return null;
  const { data } = await createAdminClient().from('invitation_fidele')
    .select('eglise_id, fidele_id, expire_le, utilise_le, fidele:fidele_id (nom, prenoms, matricule)')
    .eq('jeton', jeton).maybeSingle();
  if (!data || data.utilise_le || new Date(data.expire_le) < new Date()) return null;
  const f = data.fidele as unknown as { nom: string; prenoms: string | null; matricule: string };
  return { eglise_id: data.eglise_id as string, fidele_id: data.fidele_id as string, nom: `${f.nom} ${f.prenoms ?? ''}`.trim(), matricule: f.matricule };
}

/** Le fidèle choisit son mot de passe : création du compte (rôle Fidèle) relié à sa fiche, puis connexion. */
export async function accepterInvitation(jeton: string, _: EtatInvitation, form: FormData): Promise<EtatInvitation> {
  const mdp = String(form.get('mdp') ?? ''), conf = String(form.get('confirmation') ?? '');
  if (mdp.length < 8) return { erreur: 'Le mot de passe doit faire au moins 8 caractères.' };
  if (mdp !== conf) return { erreur: 'Les deux mots de passe ne sont pas identiques.' };
  const inv = await lireInvitation(jeton);
  if (!inv) return { erreur: "Ce lien n'est plus valable. Demandez-en un nouveau à l'église." };
  const admin = createAdminClient();
  // Marquer d'abord l'invitation : un second envoi du formulaire ne crée pas un deuxième compte.
  const { data: pris } = await admin.from('invitation_fidele').update({ utilise_le: new Date().toISOString() }).eq('jeton', jeton).is('utilise_le', null).select('jeton');
  if (!pris?.length) return { erreur: 'Ce lien a déjà été utilisé.' };
  const email = await emailFidele(inv.matricule);
  const { data: cree, error } = await admin.auth.admin.createUser({ email, password: mdp, email_confirm: true });
  if (error || !cree.user) {
    await admin.from('invitation_fidele').update({ utilise_le: null }).eq('jeton', jeton);
    return { erreur: error?.message.includes('already') ? 'Ce fidèle a déjà un compte : connectez-vous avec votre matricule.' : "Le compte n'a pas pu être créé. Réessayez plus tard." };
  }
  const { error: e2 } = await admin.from('profil').insert({ id: cree.user.id, eglise_id: inv.eglise_id, nom: inv.nom, role_code: 'membre', fidele_id: inv.fidele_id });
  if (e2) {
    await admin.auth.admin.deleteUser(cree.user.id);
    await admin.from('invitation_fidele').update({ utilise_le: null }).eq('jeton', jeton);
    return { erreur: "Le compte n'a pas pu être créé. Réessayez plus tard." };
  }
  const supabase = await createClient();
  await supabase.auth.signInWithPassword({ email, password: mdp });
  redirect('/ma-carte');
}
