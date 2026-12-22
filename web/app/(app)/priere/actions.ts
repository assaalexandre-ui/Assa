'use server';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { messageErreur } from '@/lib/erreurs';

/** Publication d'un témoignage (équipe de prière seulement : la base refuse aux autres). */
export async function validerTemoignage(id: string, valide: boolean) {
  const supabase = await createClient();
  const { error } = await supabase.from('priere').update({ temoignage_valide: valide }).eq('id', id);
  if (error) return { erreur: messageErreur(error) };
  revalidatePath('/priere/temoignages');
}
