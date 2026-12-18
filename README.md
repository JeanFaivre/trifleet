# TriFleet — Carnet de suivi de flotte (triporteurs)

Application web **mobile-first**, **installable** (PWA) et **hors-ligne**, pour suivre l'état de santé, l'entretien et les réparations d'une flotte de triporteurs cargo (projet Yokler).

Aucun serveur, aucun compte : toutes les données sont stockées **localement dans le navigateur** de l'appareil (et exportables en JSON pour la sauvegarde ou le transfert).

---

## À qui s'adresse cette app ?

- **Utilisateurs terrain** (livreurs, techniciens, gérants d'atelier) : signaler une panne et enregistrer une intervention en quelques secondes, d'une seule main, sur téléphone.
- **Responsables de flotte** : savoir d'un coup d'œil quels véhicules sont opérationnels, à surveiller ou immobilisés, et analyser la flotte depuis un PC.
- **Futurs utilisateurs / développeurs** : comprendre les fonctionnalités, lancer le projet en local et le déployer.

---

## Deux usages, une seule app

- **PC** : disposition analytique. **Barre latérale** de navigation, KPIs larges, graphiques de santé de flotte et **tableau triable** pour piloter une flotte de 30+ véhicules.
- **Mobile** : disposition opérationnelle. **Barre de navigation basse**, cartes compactes groupées par statut, boutons tactiles ≥ 44 px et filtres défilant horizontalement au doigt.

---

## Fonctionnalités

### 1. Tableau de bord de flotte
- **4 indicateurs clés (KPI)** : taille de la flotte (avec nombre d'immobilisés), taux d'opérationnels (%), signalements ouverts, coût des pièces engagé sur le mois.
- **Graphiques** : répartition par statut (tous écrans) et usure par poste (PC).
- **Filtres** : rapides (`Tous` · `Immobilisés` · `Entretien à prévoir`), **par site**, **par étiquette**, **filtres enregistrés**, plus un bouton `Filtre` pour composer un filtre sur mesure.
- **Recherche** par ID, modèle, site, n° de série ou étiquette.
- **Vue mobile** : cartes compactes groupées par statut (le plus critique d'abord). **Vue PC** : tableau triable.

### 2. Fiche véhicule (`/vehicle/:id`)
- **Statut modifiable en 1 clic** : Opérationnel · À surveiller · Immobilisé.
- **Kilométrage éditable** directement (mise à jour ponctuelle du compteur).
- **Bouton « Infos du vélo »** : marque/modèle, n° de série, motorisation, batterie, site d'affectation et personne affectée, dans un panneau dédié.
- **Alertes préventives** par catégorie : barres de progression calculées à partir des intervalles kilométriques (voir § Entretien préventif).
- **Chronologie unifiée** (interventions + signalements), filtrable par catégorie et **paginée par 5 entrées** pour rester lisible.
- **Étiquettes libres** éditables depuis la fiche.
- Véhicules **réformés** : bandeau de rappel, actions d'intervention masquées.

### 3. Enregistrer une intervention
Formulaire pensé pour aller vite, structuré en deux niveaux :
- **Champs globaux** en haut : date, durée (min), intervenant, diagnostic (dépliable).
- **« Ce qui a été fait »** en dessous : une ou plusieurs **actions**, chacune composée d'un **type** (Préventif · Curatif · Casse/Accident · Contrôle), d'une **catégorie**, d'un **détail** et d'une liste de **pièces** (désignation, quantité, coût unitaire).
- Réglages complémentaires : statut du triporteur après intervention, clôture d'un signalement lié, prochaine échéance (km / date, avec suggestion automatique).
- **Un seul enregistrement par session**, contenant toutes les actions (pas de logs redondants). Objectif : **3 clics maximum**.

### 4. Signaler un défaut
- **Sévérité en 1 tap** (`Basse` · `Moyenne` · `Critique`), date, déclarant et note.
- Les signalements ouverts apparaissent dans la chronologie et peuvent être **clôturés** lors d'une intervention.

### 5. Multi-site
- Chaque véhicule peut être rattaché à un **site d'affectation** (lieu géographique), affiché via une pastille dédiée et proposé comme **filtre** sur le tableau de bord.
- Les sites se **gèrent centralement** dans les Paramètres (ajout, renommage — propagé à tous les véhicules —, suppression).

### 6. Gestion du parc — admin (`/admin`, accessible depuis Paramètres)
- **Ajouter un triporteur** : fiche complète (identifiant, immatriculation, marque/modèle, n° de série, motorisation, batterie, km, statut, site, affectation).
- **Modifier** les informations d'un véhicule existant.
- **Réformer** (archiver) un véhicule : il quitte le parc actif (dashboard et KPI), son historique est conservé, et il reste **réactivable**.
- **Supprimer définitivement** : efface le véhicule et tout son historique (action irréversible, avec confirmation).

### 7. Paramètres (`/settings`)
- **Apparence** : bascule thème clair / sombre.
- **Parc de triporteurs** : accès à la gestion du parc.
- **Sites d'affectation** et **étiquettes** : création, renommage, suppression.
- **Export** : CSV (interventions, parc, signalements — compatibles Excel FR).
- **Sauvegarde locale** : export / import du **JSON complet** (transfert vers un autre appareil).
- **Jeu de démonstration** : 3 triporteurs pré-remplis avec un historique réaliste (réinitialisable à tout moment).

---

## Installation de l'application (PWA)

Le bouton d'installation est accessible **directement dans l'app** :
- **PC** : dans la barre latérale (section basse).
- **Mobile** : dans l'en-tête du tableau de bord.

Il s'affiche **dès que le navigateur autorise l'installation** (événement `beforeinstallprompt`), puis déclenche le prompt natif. Une fois installée, l'app s'ouvre en plein écran et fonctionne hors-ligne.

- **Android / Chrome** : clique sur le bouton, puis confirme *Installer*.
- **iOS / Safari** : pas de prompt programmatique → utilise *Partager* → *Sur l'écran d'accueil*.
- Si le bouton n'apparaît pas, l'installation reste possible via le menu du navigateur (*Installer l'application* / *Ajouter à l'écran d'accueil*).

---

## Utilisation sur le terrain

- **Thème sombre** disponible, typographie monospace pour les identifiants, kilomètres, dates et coûts (lisibilité immédiate).
- **Boutons tactiles ≥ 44 px**, pas de défilement inutile, navigation par barre basse sur mobile.
- **Fonctionne hors-ligne** : après la première visite, l'app se charge sans réseau (service worker). Les polices de marque sont également mises en cache.

---

## Entretien préventif (intervalles par défaut)

Chaque catégorie possède un intervalle kilométrique. L'app compare le kilométrage parcouru depuis la dernière intervention de la catégorie et affiche une alerte à **80 %** (bientôt) et **100 %** (dû).

| Catégorie            | Intervalle |
| -------------------- | ---------- |
| Direction / Pivots   | 500 km     |
| Freinage             | 500 km     |
| Transmission         | 1 000 km   |
| Roues / Pneus        | 1 000 km   |
| Élec / Batterie      | 2 000 km   |
| Châssis / Caisse     | 5 000 km   |

Les intervalles et les libellés sont centralisés dans [`src/lib/constants.js`](src/lib/constants.js).

---

## Statuts & référentiels

- **Statuts véhicule** : `Opérationnel` (vert) · `À surveiller` (ambre) · `Immobilisé` (rouge).
- **Types d'intervention** : `Préventif` · `Curatif` · `Casse / Accident` · `Contrôle`.
- **Sévérités de signalement** : `Basse` · `Moyenne` · `Critique`.

---

## Démarrage en local

Prérequis : **Node.js 18+** (et npm).

```bash
npm install     # installer les dépendances
npm run dev     # serveur de développement (http://localhost:5173)
npm run build   # build de production dans dist/
npm run preview # prévisualiser le build local
npm run icons   # (re)générer les icônes PWA dans public/icons/
```

---

## Déploiement (GitHub Pages)

Le déploiement est **automatique** via GitHub Actions :

- Le workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) se déclenche à chaque `push` sur `main`.
- Il calcule seul le chemin de base (`/` pour une page utilisateur, `/<dépôt>/` pour une page de projet), construit l'app et la publie sur GitHub Pages.

**Activation (une seule fois)** : dans le dépôt, *Settings → Pages → Source* = **GitHub Actions**.

Après activation, l'app est disponible à l'adresse :
`https://<utilisateur>.github.io/trifleet/`

Les mises à jour se déploient automatiquement à chaque `git push` sur `main`.

> Détail technique : l'app étant une SPA, les liens profonds (ex. `/vehicle/TRI-01`) sont gérés hors-ligne par `public/404.html` + un script de restauration dans `index.html`, et le routeur suit le chemin de base via `import.meta.env.BASE_URL`.

---

## Stack technique

- **Vite** + **React 18** + **React Router**
- **Tailwind CSS** (thèmes clair/sombre pilotés par tokens sémantiques)
- **vite-plugin-pwa** (manifest, service worker, mode hors-ligne)
- **lucide-react** (icônes)
- **localStorage** pour la persistance (aucun backend)

---

## Structure du projet

```
src/
  lib/          # logique métier : constantes, formatage, sélecteurs, stockage, seed, transfert (CSV/JSON)
  context/      # état global : flotte (FleetContext) et thème (ThemeContext)
  components/   # composants réutilisables (navigation, formulaires, timeline, cartes, dataviz…)
  pages/        # Dashboard, VehicleDetail, Admin, Settings
  hooks/        # useInstallPrompt (installation PWA)
public/         # assets statiques, logo, icônes, favicon, 404.html, .nojekyll
scripts/        # gen-icons.mjs (génération des icônes PWA)
```

- [`src/lib/storage.js`](src/lib/storage.js) — clé de stockage `trifleet.state.v1`, chargement/sauvegarde.
- [`src/lib/seed.js`](src/lib/seed.js) — jeu de démonstration (3 triporteurs + historique).
- [`src/lib/selectors.js`](src/lib/selectors.js) — calculs (KPI, alertes préventives, chronologie unifiée, sites, étiquettes).
- [`src/lib/transfer.js`](src/lib/transfer.js) — export/import CSV & JSON.

---

## Données & confidentialité

- **Aucune donnée n'est envoyée sur un serveur.** Tout reste sur l'appareil.
- Pensez à **exporter régulièrement en JSON** (Paramètres) pour sauvegarder ou transférer les données vers un autre appareil.
- Le stockage étant propre au navigateur, vider les données du site efface les enregistrements : la sauvegarde JSON est le filet de sécurité.
