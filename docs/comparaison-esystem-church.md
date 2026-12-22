# Feuille de route : comparaison avec e-System Church

Source : document de Rev. Messi N'Dri, 20 déc. 2026 (PDF transmis par Alexandre). Méthode : une itération par ligne, résumé exécutif et validation avant chaque rendu.

## À garder (ne rien enlever)
Bergers, GC, ADNH, Cellules, Formations, Réunions, Objectifs/Projets/Recommandations, Supervision, Organigramme, Évangélisation, Sacrements et cérémonies, Événements, Patrimoine, Jour de culte, Guide.

## Ordre des itérations
| # | Itération | État |
|---|---|---|
| 1 | Import des fidèles (CSV ou copier-coller depuis Excel, aperçu des erreurs et doublons) | fait le 22 déc. |
| 2 | Fiche fidèle complète (matricule, départements en pastilles, filtres, historique) + carte de membre avec QR | fait le 22 déc. (photo : plus tard, stockage) |
| 3 | Présence par QR au culte : l'accueil scanne la carte de membre (doublon refusé), total à côté du comptage, dernières présences sur la fiche (visibles du berger) | fait le 22 déc. (QR renouvelé toutes les 30 s : avec l'espace fidèle) |
| 4 | Sécurité : double authentification, sauvegarde chiffrée, périmètres par responsable | double authentification faite le 22 déc. ; sauvegarde : plus tard |
| 5 | Finances : reçus, pièces justificatives, exports PDF/Excel, rapport mensuel (modèle SYCEBNL) | reçus, exports Excel et rapport mensuel faits le 22 déc. ; pièces justificatives (stockage) et plan comptable SYCEBNL : plus tard |
| 6 | Espace fidèle : application téléphone, notifications, rendez-vous demandés par le fidèle | première version le 23 déc. : compte par lien d'invitation (WhatsApp), connexion par matricule, carte avec QR renouvelé toutes les 30 s, application installable ; notifications, fiche, dons et demandes : plus tard |
| 7 | Enseignements et médias, puis personnel et paie | à faire |
| 8 | Plus tard : projection hors ligne, paiements en ligne, transferts entre églises | plus tard |

Améliorations ponctuelles relevées : consentement avant enregistrement d'un nouveau venu, bilan ADNH du lundi, validation des témoignages avant publication, conflits d'horaires en Programmation (les quatre faits le 22 déc.), lien de réinitialisation d'une heure (sans objet : l'administration génère un nouveau mot de passe).

Ne pas copier : paliers de prix, stockage, abonnements.

## Réponses aux questions du document
1. Jour de culte › Comptage : **un total** (hommes, femmes, enfants, nouveaux), pas la liste des personnes.
2. Import de fidèles : **n'existe pas** encore.
3. Utilisateurs : l'administrateur **crée directement** le compte (mot de passe provisoire affiché).
4. Programmation › Églises : liste des lieux (temples) où se tiennent les activités ; les fiches (fidèles, finances) ne sont pas encore séparées par temple.

## Budget (tarifs vérifiés le 20 déc. 2026, 1 $ ≈ 600 FCFA)
| Poste | Tarif | Par mois |
|---|---|---|
| Supabase Pro (sauvegarde quotidienne 7 jours, 8 Go) | 25 $ | 15 000 F |
| Vercel Pro (Hobby réservé au non commercial) | 20 $ par développeur | 12 000 F |
| Nom de domaine | ~25 000 F par an | 2 000 F |
| Sauvegarde hebdo chiffrée sur Google Drive (GitHub Actions) | gratuit (15 Go Drive) | 0 F |
| Claude (développement, maintenance) | Pro ou Max | 12 000 à 60 000 F |
| **Socle** | | **≈ 41 000 à 89 000 F** |
| WhatsApp API (Meta, « reste de l'Afrique ») | utilitaire 0,004 $ ≈ 2,4 F ; marketing 0,0225 $ ≈ 13,5 F | selon volume |
| SMS en masse (+225) | ~15 à 30 F par SMS, sans abonnement | selon volume |
| CinetPay (Mobile Money) | ~3 % par transaction, sans abonnement | selon dons |
Exemple : 500 fidèles, 4 rappels WhatsApp par mois ≈ 4 800 F ; les mêmes en SMS ≈ 30 000 à 60 000 F.
