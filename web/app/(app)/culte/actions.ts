'use server';
import { createClient } from '@/lib/supabase/server';
import { messageErreur } from '@/lib/erreurs';

export type Present = { id: string; nom: string; matricule: string; quand: string };

/** Pointe un fidèle par son matricule et renvoie la liste à jour des présents de ce culte. */
export async function pointer(matricule: string, date: string, culte: string): Promise<{ ok?: string; erreur?: string; presents: Present[] }> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('pointer_presence', { p_matricule: matricule, p_date: date, p_culte: culte });
  const presents = await listePresents(date, culte);
  return error ? { erreur: messageErreur(error), presents } : { ok: `${data} : présence enregistrée.`, presents };
}

export async function listePresents(date: string, culte: string): Promise<Present[]> {
  const supabase = await createClient();
  const { data } = await supabase.rpc('presents_culte', { p_date: date, p_culte: culte });
  return (data ?? []) as Present[];
}
