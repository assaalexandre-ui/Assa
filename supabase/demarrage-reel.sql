-- Démarrage réel : efface les données fictives de la version de test.
-- À coller UNE SEULE FOIS dans l'éditeur SQL de Supabase (base en ligne).
-- Garde : l'église, les rôles et droits, les classes, les 12 GC, les départements,
-- les fonds « Dîmes » et « Offrandes », et les comptes administrateurs réels
-- (tous les comptes …@exemple.com sont supprimés).
-- Tout le reste (fidèles, bergers, dons, rapports, comptes de démonstration…) est effacé.

begin;

do $$
begin
  if not exists (select 1 from profil where role_code = 'admin' and coalesce(email, '') not ilike '%@exemple.com') then
    raise exception 'Aucun compte administrateur réel trouvé : rien n''a été effacé.';
  end if;
end $$;

-- Données saisies pendant le test
truncate
  fidele, nouveau, appel, releve_absence, absence, cellule, rapport_cellule,
  gc_presence, gc_absence, gc_passage, assemblee, evenement, comptage, poste_accueil,
  session_formation, inscription_formation, planning_service, rapport_departement,
  reunion, tache, responsable, priere, enfant, pointage_enfant, rdv, inscription_evenement,
  objectif, projet, projet_action, projet_journal, don, ligne_budget, depense,
  annonce, article, entretien, sortie, contact_transmis, ceremonie;

update profil set berger_id = null, gc_id = null, departement_id = null;
delete from berger;

-- Comptes : seuls les administrateurs réels restent
delete from auth.users
where id not in (select id from profil where role_code = 'admin' and coalesce(email, '') not ilike '%@exemple.com');

-- Listes de base : on garde les noms, on vide ce qui était inventé
update gc set tribu = '', responsables = array['', '', '', '', ''];
update departement set responsable = null, contact = null, jour = null, membres = '{}', besoins = null;
delete from fonds where nom not in ('Dîmes', 'Offrandes');
update fonds set description = null, objectif = null, fin = null;
update eglise set pasteur = null, telephone = null, adresse = null, email = null, horaires = null;

commit;

-- Vérification : doit afficher 0 fidèle, 0 berger, 0 don et vos comptes administrateurs.
select (select count(*) from fidele) as fideles, (select count(*) from berger) as bergers,
       (select count(*) from don) as dons, (select string_agg(email, ', ') from profil) as comptes_restants;
