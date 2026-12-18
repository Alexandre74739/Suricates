# CLAUDE.md — Le Domaine des Suricates

Application web de gestion d'un zoo fictif, **Le Domaine des Suricates** (parc animalier en Chartreuse), centré sur les suricates et leur environnement (Kalahari). Projet d'école en binôme (B3 développement web).

**Livrables :** MCD/MPD, export de la base de données, code de l'application.
**Contrainte à venir :** migration de la base vers Supabase (traitée plus tard — garder un schéma simple et des relations propres).

---

## Stack

| Couche | Choix |
| --- | --- |
| Framework | Nuxt (Vue 3) + TypeScript |
| Style | Tailwind CSS |
| Polices | `@nuxt/fonts` (Rubik Dirt, Lexend) |
| Base de données | PostgreSQL sur Neon |
| ORM | Prisma |
| Authentification | Neon Auth (email/mot de passe uniquement, comptes réservés aux 18 ans et plus) |
| Paiement | **Simulé** (aucun prestataire, aucune donnée bancaire) |

---

## Le produit en bref

- Le zoo est **payant**. Billet daté valable uniquement à la date choisie, réservable jusqu'à **12 mois** à l'avance.
- **Deux tarifs** : plein tarif (20 €, à partir de 13 ans) et réduit (12 €, de 3 à 12 ans et personnes en situation de handicap). Les prix sont **modifiables par l'admin**, seulement ces deux-là. Ils sont lus dans la table `Tarif` (`/api/tarifs`).
- **Moins de 3 ans : gratuit**, mais ils sont déclarés dans la commande et **comptent dans la jauge**. Ce n'est pas un troisième tarif.
- **Jauge journalière** fixée par l'admin. Les ventes en ligne et au guichet comptent dans la même jauge.
- **Aucun remboursement** (billet de loisir daté, exclu du droit de rétractation — art. L221-28 du Code de la consommation). À afficher dans les CGV et sur le billet.
- **Billet unique par commande** (ex. « 2 plein tarif + 1 réduit »), pas de billet nominatif, pas de nombre maximum.
- **Horaires** : 10 h – 17 h d'octobre à mars, 9 h 30 – 18 h 30 d'avril à juin et en septembre, 9 h 30 – 19 h 30 en juillet-août. Dernière entrée 1 h avant la fermeture.
- **Fermetures** : fermeture annuelle du 5 janvier au 6 février (repos des animaux), et les 1er janvier, 1er mai et 25 décembre. Les autres jours fériés sont ouverts.
- Horaires, fermeture annuelle et jours fériés fermés **codés en dur** dans `shared/parc.ts`, pas en base, avec les règles de dates de la billetterie (`estFerme`, `estReservable`).
- **Animations** : gratuites, en accès libre, **sans réservation**. Deux types : à horaire fixe quotidien (nourrissages) ou ponctuelles (show des suricates). Publiées directement par les employés du pôle animations ; l'admin peut tout modifier, retirer ou créer.
- **Animaux suivis par enclos** (espèce + effectif), jamais individuellement.

### Parcours d'achat

1. **En ligne** — compte obligatoire. Le client choisit date + quantités → page de paiement simulé (acceptation des CGV) → `POST /api/commandes` vérifie la jauge et crée la commande, payée d'office → page de confirmation avec le billet (qui vaut facture), imprimable ou enregistrable en PDF via le navigateur. Aucun envoi d'email.
2. **Au guichet** (caisse vente) — **sans compte**, aucune saisie de données client. L'agent choisit les quantités pour le jour même, encaisse (le moyen de paiement n'est pas enregistré), remet un bracelet. L'entrée est validée automatiquement.

### Entrée au parc

- **Caisse contrôle** pour les achats en ligne : l'agent scanne le QR code du billet (il ne contient que le numéro de commande) ou cherche par numéro ou nom, vérifie la date (et le justificatif du tarif réduit en cas de doute), remet le bracelet, clique « Valider l'entrée ».
- **Caisse vente** pour les achats sur place : entrée validée à l'achat.

---

## Rôles et droits

| Rôle | Pôle | Droits |
| --- | --- | --- |
| Visiteur non connecté | — | Site public, inscription, connexion |
| `CLIENT` | — | + paiement, Mes billets, Mon compte |
| `AGENT` | `ACCUEIL`, `SOINS` ou `ANIMATIONS` | Espace employé commun + pages de son pôle |
| `ADJOINT` | un pôle | Droits des agents de son pôle + pilotage du pôle (postes, tâches, suivi) |
| `ADMIN` | — | Accès à tout + administration |

- Tous les employés voient **l'équipe du jour** : qui est à quel poste et son état (disponible, occupé, en pause), tous pôles confondus.
- Le **rôle** et le **pôle** sont deux champs distincts. Le pôle est nul pour `CLIENT` et `ADMIN`.
- Les droits sont vérifiés **deux fois** : middleware de route Nuxt côté pages **et** contrôle dans chaque route API serveur. Ne jamais se fier au seul front.

---

## Arborescence des pages

```
pages/
├── index.vue                     Accueil                      tous
├── parc/index.vue               Le parc (zones)              tous
├── parc/[zone]/index.vue        Fiche zone                   tous
├── parc/[zone]/[enclos].vue     Fiche enclos                 tous
├── animations/index.vue, [slug].vue  Programme, fiche animation  tous
├── billetterie/
│   ├── index.vue                 Tarifs, calendrier, quantités (paiement : client)
│   └── confirmation.vue          Confirmation de commande     client
├── infos-pratiques/index.vue                                  tous
├── connexion/index.vue, inscription/index.vue                 visiteur non connecté
├── legal/ (mentions-legales, cgv, confidentialite)            tous
├── compte/index.vue, billetterie/index.vue (Mes billets), parametres/index.vue   client
├── employe/
│   ├── index.vue                 Mon tableau de bord          tous les employés
│   ├── equipe.vue                Équipe du jour               tous les employés (affectations : adjoint, admin)
│   ├── accueil/ caisse, controle, frequentation               pôle accueil
│   ├── soins/ index, [id]                                     pôle soins
│   ├── animations/index.vue      Planning (tous) + création (pôle animations)
│   └── pole.vue                  Pilotage du pôle             adjoint, admin
└── admin/ index (dashboard), employes, billetterie, parc, animations, clients   admin
```

Middlewares : `auth` (connecté), `client`, `employe`, `pole` (vérifie le pôle selon le sous-dossier), `admin`.

---

## Base de données (Prisma)

Modèles et champs **en français** (cohérence avec le MCD). Code technique (fonctions, variables) en anglais.

| Modèle | Rôle |
| --- | --- |
| `Utilisateur` | `authId` (Neon Auth, unique), email, nom, prénom, `role`, `pole?`, `actif`, `langue` préférée (`FR`, `EN`) |
| `Tarif` | `code` (`PLEIN`, `REDUIT`), `prixCentimes` — 2 lignes seulement |
| `Parametre` | `jaugeJournaliere` — ligne unique |
| `Commande` | `numero` (unique, ex. `SUR-2026-K7QX4M`, tiré au hasard : impossible à deviner), `utilisateurId?`, `canal` (`EN_LIGNE`, `GUICHET`), `dateVisite`, `nbPlein`, `nbReduit`, `nbGratuit` (moins de 3 ans), prix unitaires **copiés au moment de l'achat**, `totalCentimes`, `venduParId?`, `entreeValideeLe?`, `entreeValideeParId?`. Pas de statut : une commande existe = elle est payée |
| `Zone`, `Espece`, `Enclos` | Enclos = une espèce + effectif + état (`OUVERT`, `FERME`, `TRAVAUX`) |
| `Animation` | `type` (`FIXE`, `PONCTUELLE`), `heure` (si fixe), `dateHeure` (si ponctuelle), durée, `enclosId?`, `creeParId`, `active` |
| `Tache` | type (`SOIN`, `NOURRISSAGE`, `NETTOYAGE`, `ACCUEIL`, `ANIMATION`), `enclosId?`, `assigneeId`, `creeParId`, date prévue, statut, compte rendu |
| `AffectationPoste` | date, employé, pôle, poste, état (`DISPONIBLE`, `OCCUPE`, `PAUSE`) |
| `JournalAcces` | qui a consulté ou modifié quelle donnée sensible, et quand |

### Règles de données

- **Montants en centimes** (entiers), jamais en flottants.
- **Prix figés dans la commande** : un changement de tarif ne modifie jamais une commande existante.
- **Dates** stockées en UTC, affichées en `Europe/Paris`.
- **Jauge** : vérifiée côté serveur, dans une transaction sérialisable, à l'achat en ligne et à la vente au guichet (somme `nbPlein + nbReduit + nbGratuit` des commandes de la date, `server/utils/billetterie.ts`). Aucune vente possible un jour de fermeture.
- **Suppression** : un employé supprimé ne supprime pas l'historique (`onDelete: SetNull`). Préférer la désactivation (`actif = false`).
- Toute évolution du schéma passe par `prisma migrate dev` avec une migration nommée.

---

## Paiement

- **Paiement simulé** : pas de Stripe ni d'autre prestataire. La page affiche clairement « Paiement simulé » et ne demande aucune coordonnée bancaire.
- La commande est créée directement à la validation du paiement simulé, après vérification serveur de la date, de la jauge et de l'acceptation des CGV.
- **Billet imprimable** (`components/billetterie/Billet.vue`) : QR code du numéro de commande généré côté serveur (`uqr`), page HTML avec styles d'impression, « Enregistrer en PDF » via la fenêtre d'impression du navigateur. Pas de librairie PDF. Il vaut facture et porte toutes les mentions légales : société fictive (SAS Le Domaine des Suricates, Chartreuse, SIRET et TVA fictifs signalés comme tels), numéro de commande, détail des tarifs, total TTC, absence de droit de rétractation, lien vers les CGV. TVA : à définir plus tard.

---

## Sécurité et RGPD

- Collecter le **minimum** : aucune donnée client au guichet, aucune donnée de paiement (paiement simulé).
- Le dashboard admin affiche des **statistiques agrégées**. L'accès au détail d'un client est tracé dans `JournalAcces`.
- Le client peut **exporter** et **supprimer** ses données depuis Mon compte. À la suppression, les commandes sont conservées (obligation comptable) mais détachées du compte.
- Aucun secret dans le code : tout passe par `.env` et `runtimeConfig`.
- Valider toutes les entrées côté serveur (Zod recommandé).

---

## Design

Palette « Terrier et acacia » :

| Nom | Hex | Usage |
| --- | --- | --- |
| Sable clair | `#F2EBD9` | Fonds |
| Sauge | `#B7BE92` | Fonds secondaires, cartes |
| Vert acacia | `#4F6B3E` | Titres, couleur principale |
| Terracotta | `#C0663F` | Boutons d'action, accents |
| Galerie | `#26221D` | Texte |
| Ocre | `#C9973F` | Accent ponctuel (couleur de zone) |

- **Rubik Dirt** : titres et logo uniquement, jamais en petit.
- **Lexend** : tout le reste.
- Espace employé plus sobre que le site public : dominante sable et galerie, accents limités.
- Couleurs déclarées une seule fois dans la config Tailwind.

---

## Variables d'environnement

```
DATABASE_URL=
NEON_AUTH_BASE_URL=             # écrite par `neon deploy`
NUXT_NEON_AUTH_COOKIE_SECRET=   # 32 caractères minimum
SEED_MOT_DE_PASSE=              # mot de passe des comptes de démo
```

---

## Commandes utiles

```
npm run dev                 # serveur de dev
npx prisma migrate dev      # appliquer / créer une migration
npx prisma studio           # explorer la base
npx prisma db seed          # données de démo
```

Le seed doit créer de quoi faire la démo en classe : un admin, un adjoint et un agent par pôle, des zones, des enclos, des animations fixes et ponctuelles, les deux tarifs et une jauge.

---

## Règles pour Claude

- Respecter ce cadrage. En cas de contradiction entre une demande et ce fichier, **le signaler** avant de coder.
- Toujours vérifier les droits côté serveur dans chaque route API, en plus du middleware de page.
- Ne jamais réintroduire : réservation d'animations, membres de famille, billets nominatifs, pass annuel, remboursements.
- Ne pas réintroduire Stripe ni de librairie PDF sans le demander.
- Interface en français. Textes courts, ton chaleureux.
- Avant d'ajouter une dépendance, vérifier qu'elle est nécessaire.

## Points ouverts

- Taux de TVA applicable.
- Migration vers Supabase.
