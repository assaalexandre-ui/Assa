# Offre d'agence : clients cibles, outils et exploitation

Document de travail, mis à jour le 20 décembre 2026. Marché visé : Côte d'Ivoire. Budget d'outils de départ : 50 à 200 € par mois.

## Résumé exécutif

- **Quatre offres**, du plus simple au plus récurrent : landing page, site dynamique avec base de données, plateforme SaaS, hébergement d'applications tierces. Chacune a 10 profils de clients cibles (section 2).
- **Principe de choix : ne dépendre d'aucun fournisseur.** Le code reste chez vous (Git), la base est du Postgres standard, l'hébergement se remplace. On paie cher seulement ce qui est critique : l'IA principale et les sauvegardes.
- **IA de codage** : deux candidats de même prix, Claude Code (Claude Pro, 20 $) et Antigravity avec Google AI Pro (19,99 $). Essai d'un mois sur les deux premiers clients, puis choix (section 3.1). Si une limite bloque, ajoutez le second abonnement à 20 $ plutôt que de passer à 100 $. Pas plus de deux outils.
- **Hébergement** : Cloudflare gratuit pour les landing pages. Deux à trois serveurs privés virtuels (VPS) pour le reste, chez Hetzner ou OVHcloud. Pour les clients sensibles (santé), un hébergeur ivoirien à demander sur devis.
- **Coût mensuel pour 40 clients sur vos serveurs** : environ 130 $ avec Claude Pro, 200 à 215 $ avec Claude Max (soit environ 78 000 à 125 000 FCFA, à 1 $ ≈ 600 FCFA, taux supposé).
- **Automatisation** : déploiement à chaque envoi de code, sauvegardes et surveillance, facturation et relances, rapport mensuel. Presque tout peut tourner seul, sauf la mise en production chez les clients sensibles.
- **Le vrai coût est votre temps** : environ 20 heures par mois pour mettre à jour 40 clients à la main, 10 à 12 avec des modèles et des scripts.
- **Point de vigilance** : toute donnée de santé ou de religion demande l'autorisation préalable de l'ARTCI (loi n° 2013-450).

## 1. Les quatre offres

| Offre | Ce que le client reçoit | Prix de mise en place (hypothèse) | Récurrent mensuel (hypothèse) |
|---|---|---|---|
| Landing page | 1 page de présentation, formulaire, WhatsApp, domaine | 150 000 à 400 000 FCFA | 15 000 à 30 000 FCFA (hébergement, petites mises à jour) |
| Site dynamique + base | Site avec comptes, catalogue, réservations ou paiements | 600 000 à 2 500 000 FCFA | 30 000 à 80 000 FCFA |
| Plateforme SaaS | Application multi-clients, droits par rôle, tableaux de bord | 1 500 000 à 6 000 000 FCFA | 25 000 à 150 000 FCFA par organisation |
| Hébergement d'apps tierces | Installation, sauvegardes, mises à jour d'un logiciel libre | 100 000 à 500 000 FCFA | 20 000 à 100 000 FCFA |

Ces montants viennent de ma propre estimation, pas d'une étude de marché. Testez-les sur trois devis réels avant de les afficher.

## 2. Dix clients cibles par offre

### 2.1 Plateforme SaaS

| # | Profil | Besoin | Piste à vérifier |
|---|---|---|---|
| 1 | Cliniques et polycliniques privées | Dossier patient, rendez-vous, facturation | Polyclinique Farah, PISAM, Polyclinique des Deux Plateaux, Polyclinique Avicenne, Clinique Les Arcades |
| 2 | Écoles privées | Scolarité, notes, paiement des frais | Liste officielle à demander à la direction des établissements privés |
| 3 | Agences immobilières et gestionnaires | Baux, loyers, quittances, relances | AICI Abidjan, IK Immobilier, Corail Immobilier |
| 4 | Transporteurs et logisticiens | Flotte, missions, suivi des colis | Proline Logistics, Petro-Sea Logistics, Kayel Logistique CI |
| 5 | Églises et associations | Fidèles, cellules, dîmes, rapports | Votre base EMCV est le produit de départ |
| 6 | Tontines, coopératives, petites microfinances | Cotisations, prêts, relevés | À identifier par réseau |
| 7 | Syndics de copropriété | Charges, assemblées, travaux | À identifier |
| 8 | Pharmacies et grossistes | Stock, péremptions, commandes | À identifier |
| 9 | Cabinets comptables et PME de service | Facturation, relances, suivi client | À identifier |
| 10 | Loueurs de véhicules, garages, auto-écoles | Réservations, entretien, contrats | Lien direct avec Carmixt Mobility |

### 2.2 Site dynamique avec base de données

| # | Profil | Besoin |
|---|---|---|
| 1 | Hôtels et résidences meublées | Réservation en ligne, calendrier, acompte Mobile Money |
| 2 | Restaurants et traiteurs | Menu, commande, livraison |
| 3 | Boutiques en ligne locales | Catalogue, panier, paiement Mobile Money |
| 4 | Écoles et universités privées | Inscription en ligne, dossiers, paiement |
| 5 | Agences immobilières | Annonces filtrables, fiches, contact |
| 6 | Cabinets de recrutement | Offres, candidatures, espace candidat |
| 7 | ONG et fondations | Projets, dons, rapports |
| 8 | Organisateurs d'événements | Billetterie, contrôle d'entrée |
| 9 | Concessionnaires et vendeurs de véhicules | Catalogue, demandes d'essai |
| 10 | Centres de formation | Catalogue, inscriptions, certificats |

### 2.3 Landing page de présentation

| # | Profil | Argument de vente |
|---|---|---|
| 1 | Cabinets d'avocats et de conseil | Crédibilité, prise de rendez-vous |
| 2 | Architectes et entreprises de BTP | Réalisations, demande de devis |
| 3 | Start-up en lancement | Présentation d'investisseur, liste d'attente |
| 4 | Dentistes et cabinets médicaux | Horaires, itinéraire, rendez-vous WhatsApp |
| 5 | Salons de beauté et coiffure | Tarifs, galerie, réservation |
| 6 | Consultants et formateurs indépendants | Offre claire, preuve sociale |
| 7 | Restaurants et maquis | Carte, photos, commande WhatsApp |
| 8 | Artisans et prestataires de services | Visibilité sur Google, appel direct |
| 9 | Associations et paroisses | Présentation, soutien, contact |
| 10 | Importateurs et exportateurs | Catalogue, demande de cotation |

### 2.4 Applications tierces à héberger

| # | Logiciel | Pour qui | Usage |
|---|---|---|---|
| 1 | Odoo (communauté) | PME de négoce | Ventes, stock, facturation |
| 2 | Nextcloud | Cabinets, ONG | Fichiers partagés, agenda |
| 3 | WordPress / WooCommerce | Boutiques existantes | Site et vente en ligne |
| 4 | GLPI | Entreprises avec parc informatique | Tickets, inventaire |
| 5 | Cal.com | Consultants, cabinets | Prise de rendez-vous |
| 6 | n8n | Toute PME | Automatisations (WhatsApp, e-mails, tableaux) |
| 7 | Metabase | PME avec données | Tableaux de bord |
| 8 | Uptime Kuma | Vos propres clients | Surveillance de disponibilité |
| 9 | Chatwoot | Services clients | Messagerie centralisée |
| 10 | Applications sur mesure que vous livrez | Tous | Hébergement et maintenance après livraison |

**Sur les noms cités.** Ils viennent d'annuaires publics (liste des cliniques d'Allianz CI, annuaires GoAfricaOnline et Walazouo, sites des entreprises). Je n'ai vérifié ni leur situation actuelle ni leurs besoins. Ce sont des pistes de prospection, pas des clients acquis. Pour les écoles, je n'ai trouvé aucune source fiable : mieux vaut partir de la liste officielle.

## 3. Outils recommandés, sans parti pris

Choix fait sur le rapport qualité-prix, indépendamment de ce que vous utilisez déjà. Les prix viennent de pages publiques et de comparateurs relevés le 20 décembre 2026 ; ils changent souvent, vérifiez avant de payer.

| Besoin | Choix recommandé | Alternative | Prix relevé ou estimé |
|---|---|---|---|
| IA de codage principale | Claude Code ou Antigravity avec Google AI Pro (voir 3.1) | Cursor, Windsurf | Claude Pro 20 $ (17 $ en annuel), Max 100 $, Ultra 200 $. Google AI Pro 19,99 $, Ultra à partir de 99,99 $. Cursor et Windsurf : 20 $ |
| IA d'appoint | GitHub Copilot Pro | Antigravity gratuit (quota hebdomadaire, modèles Gemini Helium et Hydrogen) | Copilot Pro 10 $, complétions de code gratuites |
| Landing pages | Cloudflare, offre gratuite | Netlify, GitHub Pages | 0 $ |
| Sites dynamiques et SaaS | 2 VPS chez Hetzner ou OVHcloud | Contabo pour les applications gourmandes en mémoire | Hetzner : environ 6 € pour 4 Go. OVHcloud inclut une sauvegarde quotidienne. Contabo : environ 14 € pour 24 Go selon son propre blog |
| Clients sensibles (santé) | Hébergeur en Côte d'Ivoire, sur devis | AfriCloud (région de Lagos) | Non vérifié |
| Déploiement | Dokploy ou Coolify | Aucun pour les landing pages | Gratuits (libres) |
| Base de données | Postgres, avec Supabase si vous voulez comptes et droits clés en main | PocketBase pour les petits sites | Supabase Pro : 25 $ pour le premier projet, puis environ 10 $ par projet |
| Sauvegardes | restic ou pgBackRest vers un stockage externe | Backblaze B2, Cloudflare R2, Hetzner Storage Box | Environ 10 $ par mois (estimation) |
| Surveillance | Uptime Kuma | Better Stack (offre gratuite) | 0 $ |
| Automatisation | n8n sur votre serveur | Make | 0 $ en auto-hébergé |
| Facturation | Odoo ou Invoice Ninja | Zoho Books, QuickBooks | Gratuit en libre. Odoo propose un plan comptable OHADA, à vérifier |
| Qualité | Playwright, Sentry, Dependabot | | Offres gratuites suffisantes au départ |
| Maquettes | Figma ou Penpot (libre) | Canva | Offres gratuites |

Notes de choix :

- **Dokploy ou Coolify.** Les deux déploient depuis Git avec certificat SSL et plusieurs serveurs. Dokploy est plus léger et accepte plus de modèles de construction. Coolify a plus de modèles prêts et une communauté plus large. Sur un petit serveur, je prendrais Dokploy. Dans les deux cas, vous ajoutez un outil de plus à entretenir : ne l'installez pas pour de simples landing pages.
- **Hébergeurs ivoiriens.** Hodi.host annonce un datacenter Tier III à Grand-Bassam ; Oxahost et Nindohost proposent aussi des VPS (celui de Nindohost vu en exemple est hébergé en Allemagne). Je n'ai vu que leurs pages commerciales : demandez un devis et testez la latence avant de décider.
- **Mots de prudence sur Hetzner.** Ses prix ont augmenté en juin 2026 ; beaucoup d'articles affichent encore les anciens tarifs.
- **Générateurs d'interface** (Lovable, v0) : utiles pour des maquettes rapides, pas pour la production.

### 3.1 Claude Code ou Antigravity (formule payante)

Source : page officielle de tarifs d'Antigravity, lue le 20 décembre 2026.

| | Claude Pro | Google AI Pro (Antigravity) |
|---|---|---|
| Prix | 20 $ par mois | 19,99 $ par mois |
| Quota | Fenêtres de 5 heures et plafond hebdomadaire | Renouvelé toutes les 5 heures, limites hebdomadaires plus hautes. Aucun chiffre publié |
| Modèles | Famille Claude | Gemini Neon, Carbon, Helium, Hydrogen, plus Claude Sonnet 5.5 et Opus 5.5 (non disponibles pendant un essai gratuit) |
| Formes d'usage | Terminal, extensions, application | Application, ligne de commande, extensions d'éditeur, kit Python |
| Automatisation | Agent en ligne de commande, scripts | Agents en arrière-plan, sous-agents, navigation web, tâches planifiées |
| Palier supérieur | Max 100 $ | Ultra à partir de 99,99 $ |

**Conclusion.** Les deux sont comparables au prix de départ. Antigravity donne plus de choix de modèles et couvre l'automatisation, mais je n'ai comparé ni la taille réelle des quotas ni la qualité sur votre code.

**Plan d'essai d'un mois.**

1. Prenez Google AI Pro et faites deux clients : une landing page et un site dynamique.
2. Notez chaque semaine : heures passées, limites atteintes, anomalies livrées.
3. Si une limite bloque, ajoutez Claude Pro à 20 $. Deux abonnements à 20 $ coûtent moins qu'un palier à 100 $, et vous gardez un plan B.
4. À la fin du mois, gardez l'outil qui vous a fait perdre le moins de temps, et supprimez l'autre.

**Un point à tester en premier :** ce qu'Antigravity reprend de vos fichiers d'instructions par projet (`CLAUDE.md` et compétences, conçus pour Claude Code).

## 4. Budget mensuel : 40 clients sur vos serveurs

Hypothèses : 40 clients en même temps (10 par offre), 2 à 3 serveurs, taux de 1 $ ≈ 600 FCFA.

| Poste | Détail | Par mois |
|---|---|---|
| Serveurs | 2 serveurs de 16 Go et 1 petit de 4 Go. Le prix des 16 Go n'est pas vérifié : estimation de 30 à 50 $ pour les deux | 50 à 60 $ |
| Sauvegardes hors serveur | Stockage externe, copie quotidienne | ~10 $ |
| Pages statiques et DNS | Cloudflare, offre gratuite | 0 $ |
| Noms de domaine | ~30 domaines à environ 12 € par an (refacturables aux clients) | ~33 $ |
| E-mails d'envoi | Confirmations, relances (estimation) | ~10 $ |
| Surveillance et automatisation | Uptime Kuma, n8n sur vos serveurs | 0 $ |
| IA de codage | Claude Pro ou Google AI Pro (20 $) au départ, Max ou Ultra (100 $) en croisière | 20 à 100 $ |
| **Total** | | **~130 $ (Pro) à ~215 $ (Max), soit 78 000 à 129 000 FCFA** |

**Comparaison en services managés** (Vercel + Supabase pour tout) : environ 340 $ par mois, car Supabase facture environ 10 $ par projet supplémentaire. Je le réserverais aux clients les plus sensibles, qui ont besoin de sauvegardes professionnelles.

**Le temps.** La mise à jour mensuelle de 40 clients représente environ 20 heures à la main, 10 à 12 avec des modèles et des scripts. Ce temps vaut plus que l'infrastructure.

**Ordre de grandeur des revenus.** Avec les abonnements de la section 1, pris au milieu de la fourchette, 40 clients rapporteraient environ 2,2 millions de FCFA par mois. L'infrastructure en représenterait environ 6 %. Ce calcul repose sur mes prix hypothétiques et suppose que les 40 clients paient.

## 5. Déploiement et mises à jour

### 5.1 Un modèle unique pour chaque client

1. **Un dépôt Git par client**, créé depuis un modèle (landing, site dynamique, SaaS).
2. **Un fichier `CLAUDE.md` par dépôt** : contexte du client, conventions, droits, points ouverts. Il permet à l'IA de reprendre le travail sans tout réexpliquer.
3. **Trois environnements** : local, test, production.
4. **Un envoi sur `main` redéploie** automatiquement. Chaque branche a son aperçu, que le client valide avant la mise en ligne.

### 5.2 Mise à jour sans casse

- **Code** : branche, aperçu, validation du client, fusion. En cas de problème, retour à la version précédente.
- **Base de données** : toute évolution est une migration SQL, essayée d'abord sur un projet de test. Jamais de données d'exemple chez un client en production.
- **Logiciels libres sur VPS** : sauvegarde avant chaque mise à jour, mise à jour mensuelle planifiée, test sur une copie quand le logiciel est critique.
- **Calendrier** : un créneau fixe par mois pour tous les clients. C'est ce qui justifie la ligne « maintenance » du devis.

### 5.3 Sauvegardes et surveillance

- Sauvegarde quotidienne hors serveur, avec un test de restauration chaque mois.
- Pour un client sensible, une copie exportée supplémentaire chaque semaine.
- Uptime Kuma pour être alerté avant le client.
- Un registre simple des clients : domaine, date de renouvellement, version, dernier test de restauration.

## 6. Plan d'automatisation

| Bloc | Ce qui tourne tout seul | Outils |
|---|---|---|
| Déploiement et mises à jour | Un envoi de code lance les tests, puis le déploiement. Les mises à jour de dépendances arrivent sous forme de propositions à valider. | Git et son moteur de tâches, Dependabot, Dokploy ou Coolify, Cloudflare |
| Sauvegardes et surveillance | Sauvegarde quotidienne, test de restauration mensuel, alerte si un site tombe ou si un disque se remplit | restic, Uptime Kuma, alertes par e-mail ou WhatsApp |
| Facturation et suivi clients | Facture récurrente, relance d'impayé, rappel avant l'expiration d'un domaine, registre à jour | n8n, Odoo ou Invoice Ninja |
| Rapport mensuel | Un état par client (disponibilité, version, dernière sauvegarde), envoyé sans intervention | n8n, e-mail |

**Ce qui reste manuel :** la mise en production chez les clients sensibles (cliniques, finance), la restauration après incident et le paiement d'un client.

**Ordre conseillé.** Semaine 1 : modèle de dépôt et premier serveur, essayés sur un client pilote. Semaine 2 : sauvegardes et surveillance. Semaine 3 : facturation et registre des clients. Semaine 4 : rapport mensuel.

## 7. Techniques pour être plus performant

- **Un modèle de dépôt par offre** : vous ne repartez jamais de zéro. C'est le gain de temps le plus important.
- **Des tests automatiques** sur les droits et les parcours, lancés avant chaque fusion.
- **Des compétences réutilisables pour l'IA** par métier : devis, recette, déploiement, audit de sécurité.
- **Un devis en deux niveaux** : mise en place, puis abonnement. Ne vendez jamais un site sans ligne de maintenance.
- **Prospection par WhatsApp**, avec une démonstration prête en 48 heures. C'est mon avis général, à confirmer par vos propres essais.
- **Un seul tableau de pilotage** pour les prospects, devis, échéances de renouvellement et incidents.

## 8. Risques et points à décider

- **Données personnelles** : santé et religion sont sensibles. Autorisation de l'ARTCI avant tout traitement réel, et vérification du lieu d'hébergement (point à valider avant de choisir l'hébergeur des clients de santé).
- **Panne d'un serveur** : plusieurs clients tombent en même temps. D'où 2 à 3 serveurs et des sauvegardes hors serveur.
- **Latence** : les serveurs européens sont plus lents depuis Abidjan. Acceptable pour de la gestion interne, moins pour un site grand public.
- **Paiements Mobile Money** : choix d'un agrégateur (CinetPay, PayDunya ou Moneroo) encore ouvert.
- **Dépendance aux limites des abonnements IA** : prévoir un plan B (Antigravity gratuit) quand une limite est atteinte.
- **Prix** : toutes les valeurs en FCFA de ce document sont des hypothèses, et les prix des outils sont à revérifier avant achat.
- **Support** : promettez un délai de réponse réaliste, sinon la maintenance devient un risque plutôt qu'un revenu.

## 9. Ce qui n'a pas été vérifié

- Prix des hébergeurs ivoiriens et des serveurs de 16 Go chez Hetzner.
- Documentation officielle de Dokploy et de Coolify (comparatifs lus seulement).
- Plan comptable OHADA dans Odoo.
- Taille réelle des quotas de Google AI Pro et de Claude Pro, et qualité comparée sur votre code.
- Ce qu'Antigravity reprend de `CLAUDE.md` et des compétences Claude.
- Exigences exactes de l'ARTCI sur le lieu d'hébergement.
