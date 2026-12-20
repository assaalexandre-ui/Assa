# Offre d'agence : clients cibles, outils et exploitation

Document de travail du 20 décembre 2026. Marché visé : Côte d'Ivoire. Budget d'outils : 50 à 200 € par mois.

## Résumé exécutif

- **Quatre offres**, du plus simple au plus récurrent : landing page, site dynamique avec base de données, plateforme SaaS, hébergement d'applications tierces. Chacune a 10 profils de clients cibles ci-dessous.
- **Un seul pilote IA au départ : Claude (Claude Code)**. Antigravity vient en complément gratuit (tests dans le navigateur, agents en parallèle). Payer les deux dès le premier jour n'apporte rien.
- **Socle technique** : GitHub pour le code, Vercel pour les sites, Supabase pour les bases de données, un petit serveur (VPS) pour les logiciels libres. C'est ce que vous utilisez déjà pour EMCV, donc rien à réapprendre.
- **Coût mensuel réaliste** : environ 75 $ pour démarrer (Claude Pro), environ 155 $ en régime de croisière (Claude Max). Les deux restent dans votre enveloppe.
- **Mise à jour** : chaque client a son dépôt Git ; un envoi sur `main` redéploie. Les changements de base passent par des migrations testées sur un projet de test avant la production.
- **Revenu récurrent** : c'est la maintenance et l'abonnement qui font tenir l'agence, pas les livraisons ponctuelles. Les prix proposés plus bas sont des hypothèses à confronter à vos premiers devis.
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

**Sur les noms cités.** Ils viennent d'annuaires publics (liste des cliniques d'Allianz CI, annuaires GoAfricaOnline et Walazouo, sites des entreprises). Je n'ai pas vérifié leur situation actuelle ni leurs besoins. Ce sont des pistes de prospection, pas des clients acquis. Pour les écoles, je n'ai trouvé aucune source fiable : mieux vaut partir de la liste officielle.

## 3. Outils et rapport qualité-prix

Les prix ci-dessous ont été relevés aujourd'hui sur des pages publiques ou des comparateurs. Ils changent souvent : vérifiez avant de payer.

### 3.1 Pilotage par l'IA

| Outil | Prix relevé | Rôle conseillé |
|---|---|---|
| Claude Pro | 20 $ par mois (17 $ en annuel), Claude Code inclus | Démarrage, un seul poste |
| Claude Max | 100 $ par mois | Régime de croisière, usage quotidien intensif |
| Claude Ultra (ex Max 20x) | 200 $ par mois | Seulement si vous butez sur les limites |
| Claude Team | environ 20 à 25 $ par poste | Quand vous embauchez |
| Antigravity (Google) | Gratuit pour un individu ; offres Google AI Pro et Ultra pour plus de limites | Complément : tests visuels, agents en parallèle |

Remarque : les sources divergent sur le prix exact de l'offre Ultra d'Antigravity. Je ne la recommande pas au départ.

**Mon avis.** Prenez **Claude Pro** pendant les deux premiers mois. Passez à **Max** quand vous atteignez les limites trois jours de suite. Gardez Antigravity en gratuit pour comparer sur un vrai projet. Un seul outil bien maîtrisé vaut mieux que deux utilisés à moitié.

### 3.2 Hébergement et base de données

| Service | Prix relevé | Usage |
|---|---|---|
| Vercel Pro | environ 20 $ par mois et par membre, crédit de 20 $ inclus | Sites et applications Next.js. Le plan gratuit est réservé à un usage non commercial : ne l'utilisez pas pour des clients. |
| Supabase Pro | 25 $ par mois, premier projet inclus ; projets suivants à partir de 10 $ | Base PostgreSQL, comptes, stockage, sauvegardes 7 jours |
| Supabase Free | 0 $ | Tests seulement : mise en pause après une semaine d'inactivité, pas de sauvegarde |
| VPS Hetzner (CX22 / CX32) | environ 4,35 $ / 7,59 $ par mois | Logiciels libres des clients, avec plusieurs applications par serveur |
| Cloudflare (domaines, pages statiques) | offre gratuite généreuse | Landing pages, DNS, protection |

Point d'attention : les serveurs Hetzner sont en Europe, donc un peu plus lents depuis Abidjan. Pour de la gestion interne, c'est acceptable.

### 3.3 Connecteurs utiles dans votre environnement

Déjà branchés dans cette session : **GitHub, Vercel, Supabase, Cloudflare, Gmail, Google Calendar, Google Drive, Canva, Figma, Framer, Lovable, Firecrawl** (recherche et enrichissement de prospects). **Hostinger** est configuré mais demande une autorisation de votre part.

À mettre en place, dans l'ordre :

1. GitHub (un dépôt par client, un modèle de départ).
2. Vercel et Supabase (déjà pratiqués pour EMCV).
3. Gmail et Calendar (devis, relances, rendez-vous).
4. Canva ou Figma (maquettes et visuels des landing pages).
5. Un outil de facturation et de suivi des paiements (à choisir selon votre comptabilité).

### 3.4 Budget mensuel type

| Poste | Démarrage | Croisière |
|---|---|---|
| Claude | 20 $ (Pro) | 100 $ (Max) |
| Vercel Pro | 20 $ | 20 $ |
| Supabase Pro | 25 $ | 25 $ à 45 $ (un projet de plus) |
| VPS | 8 $ | 8 $ |
| Total | environ 73 $ | environ 153 $ à 173 $ |

Les deux colonnes tiennent dans votre fourchette de 50 à 200 €. À ajouter : les noms de domaine (environ 10 à 15 € par an chacun) et les frais Mobile Money, que le client supporte.

## 4. Déploiement et mises à jour

### 4.1 Un modèle unique pour chaque client

1. **Un dépôt Git par client**, créé depuis un modèle (landing, site dynamique, SaaS).
2. **Un fichier `CLAUDE.md` par dépôt** : contexte du client, conventions, droits, points ouverts. C'est ce qui permet à Claude de reprendre le travail sans tout réexpliquer.
3. **Trois environnements** : local, test, production.
4. **Un envoi sur `main` redéploie** automatiquement sur Vercel. Chaque branche a son aperçu, que le client valide avant la mise en ligne.

### 4.2 Mise à jour sans casse

- **Code** : branche, aperçu Vercel, validation du client, fusion. En cas de problème, retour à la version précédente en un clic dans Vercel.
- **Base de données** : toute évolution est une migration SQL, essayée d'abord sur un projet Supabase de test. Pour les clients en production, ne jamais coller de données d'exemple (la règle que vous appliquez déjà à EMCV).
- **Logiciels libres sur VPS** : sauvegarde avant chaque mise à jour, mise à jour mensuelle planifiée, test sur une copie quand le logiciel est critique.
- **Calendrier** : un créneau fixe par mois pour les mises à jour de tous les clients. C'est ce qui justifie la ligne « maintenance » de votre devis.

### 4.3 Sauvegardes et surveillance

- Supabase Pro : sauvegardes quotidiennes sur 7 jours. Pour un client sensible (santé, finance), prévoir en plus une copie exportée chaque semaine.
- Uptime Kuma (gratuit, sur votre VPS) pour être alerté si un site tombe avant le client.
- Un registre simple des clients : domaine, date de renouvellement, version, dernier test de restauration.

## 5. Techniques pour être plus performant

- **Un modèle de dépôt par offre** : vous ne repartez jamais de zéro. C'est le gain de temps le plus important.
- **Des tests automatiques** sur les droits et les parcours (comme déjà fait pour EMCV), lancés avant chaque fusion.
- **Des compétences (skills) Claude par métier** : devis, recette, déploiement, audit de sécurité. Écrivez-les une fois, réutilisez-les partout.
- **Un devis en deux niveaux** : mise en place, puis abonnement. Ne vendez jamais un site sans ligne de maintenance.
- **Prospection par WhatsApp**, avec une démonstration prête en 48 heures : c'est le canal le plus efficace sur ce marché d'après mon expérience générale, à confirmer par vos propres essais.
- **Un seul tableau de pilotage** pour les prospects, devis, échéances de renouvellement et incidents.

## 6. Risques et points à décider

- **Données personnelles** : santé et religion sont sensibles. Autorisation de l'ARTCI avant tout traitement réel, et vérification du lieu d'hébergement.
- **Paiements Mobile Money** : choix d'un agrégateur (CinetPay, PayDunya ou Moneroo) encore ouvert.
- **Dépendance aux limites des abonnements IA** : prévoir un plan B (Antigravity gratuit) quand une limite est atteinte.
- **Prix et tarifs** : toutes les valeurs en FCFA de ce document sont des hypothèses.
- **Support** : promettre un délai de réponse réaliste, sinon la maintenance devient un risque plutôt qu'un revenu.
