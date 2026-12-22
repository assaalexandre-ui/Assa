-- Améliorations ponctuelles (22 déc. 2026).

-- Consentement du nouveau venu (loi n° 2013-450) : date à laquelle la personne a accepté l'enregistrement de ses données.
alter table nouveau add column consentement_le timestamptz;

-- Témoignages : un témoignage n'est lu hors de l'équipe de prière qu'après validation par cette équipe.
alter table priere add column temoignage_valide boolean not null default false;

create function priere_temoignage() returns trigger language plpgsql as $$
begin
  if new.temoignage is distinct from old.temoignage and not equipe_priere() then
    new.temoignage_valide := false; -- texte modifié par l'auteur : à revalider
  elsif new.temoignage_valide is distinct from old.temoignage_valide and not equipe_priere() then
    raise exception 'Seule l''équipe de prière valide les témoignages.';
  end if;
  return new;
end $$;
create trigger priere_temoignage before update on priere for each row execute function priere_temoignage();

create function priere_temoignage_ins() returns trigger language plpgsql as $$
begin
  if not equipe_priere() then new.temoignage_valide := false; end if;
  return new;
end $$;
create trigger priere_temoignage_ins before insert on priere for each row execute function priere_temoignage_ins();

-- Une requête exaucée dont le témoignage n'est pas validé reste visible de l'équipe et de son auteur seulement.
drop policy lecture on priere;
create policy lecture on priere for select to authenticated
  using (eglise_id = mon_eglise() and peut('priere', 'r')
         and (equipe_priere() or auteur_id = auth.uid()
              or (visibilite = 'Publique' and (temoignage is null or temoignage_valide))));
