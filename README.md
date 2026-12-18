# TriFleet — Carnet de suivi de flotte (triporteurs)

Application web **mobile-first**, **installable** (PWA) et **hors-ligne**, pour suivre l'état de santé, l'entretien et les réparations d'une flotte de triporteurs cargo.

Aucun serveur, aucun compte : toutes les données sont stockées **localement dans le navigateur** de l'appareil (et exportables en JSON pour la sauvegarde ou le transfert).

---

## À qui s'adresse cette app ?

- **Utilisateurs terrain** (livreurs, techniciens, gérants d'atelier) : signaler une panne et loguer une intervention en quelques secondes, d'une seule main, sur téléphone.
- **Responsables de flotte** : savoir d'un coup d'œil quels véhicules sont opérationnels, à surveiller ou immobilisés.
- **Futurs utilisateurs / développeurs** : comprendre les fonctionnalités, lancer le projet en local et le déployer.

---

## Fonctionnalités

### 1. Tableau de bord de flotte
- **4 indicateurs clés (KPI)** : nombre de véhicules, opérationnels, à surveiller, immobilisés.
- **Filtres rapides** : `Tous` · `Immobilisés` · `Entretien à prévoir`.
- **Recherche** par nom ou identifiant de véhicule.
- **Cartes véhicule** avec statut coloré, kilométrage et alerte d'entretien éventuelle.

### 2. Fiche véhicule (`/vehicle/:id`)
- **Statut modifiable en 1 clic** : Opérationnel · À surveiller · Immobilisé.
- **Kilométrage éditable** directement (mise à jour ponctuelle du compteur).
- **Alertes préventives** par catégorie : barres de progression calculées à partir des intervalles kilométriques (voir § Entretien préventif).
- **Historique unifié** (interventions + signalements) filtrable par catégorie, trié du plus récent au plus ancien.

### 3. Formulaire d'intervention rapide
- Bouton central `+` toujours accessible depuis la barre de navigation.
- **Sélection par boutons-types (pas de listes déroulantes)** pour aller vite au doigt.
- Saisie : catégorie, type d'intervention, kilométrage, coût main-d'œuvre, date, technicien, **pièces utilisées** (avec coût), mise à jour du statut du véhicule, et possibilité de **clôturer un signalement** en même temps.
- Objectif : **3 clics maximum** pour loguer une intervention.

### 4. Signalement d'incident
- Sévérité (`Basse` · `Moyenne` · `Critique`), note libre et nom du déclarant.
- Les signalements ouverts apparaissent dans l'historique et peuvent être **résolus** lors d'une intervention.

### 5. Paramètres (`/settings`)
- **Guide d'installation** intégré (Android et iOS).
- **Exports** : CSV (véhicules, interventions, signalements — compatibles Excel FR) et **JSON complet**.
- **Import JSON** : restaurer une sauvegarde complète.
- **Jeu de démonstration** : 3 triporteurs pré-remplis avec un historique réaliste (réinitialisable à tout moment).

### 6. Gestion du parc — admin (`/admin`, accessible depuis Paramètres)
- **Ajouter un triporteur** : fiche complète (identifiant, immatriculation, marque/modèle, n° de série, motorisation, batterie, km, statut, affectation).
- **Modifier** les informations d'un véhicule existant.
- **Réformer** (archiver) un véhicule : il quitte le parc actif (dashboard et KPI), son historique est conservé, et il reste **réactivable**.
- **Supprimer définitivement** : efface le véhicule et tout son historique (action irréversible, avec confirmation).

---

## Utilisation sur le terrain

L'app est pensée pour un usage **à une main, en extérieur** :

- **Thème sombre industriel**, typographie monospace pour les identifiants, kilomètres, dates et coûts (lisibilité immédiate).
- **Boutons tactiles ≥ 44 px**, pas de défilement inutile, navigation par barre basse.
- **Installable** sur l'écran d'accueil (comme une application native) :
  - **Android / Chrome** : une bannière « Installer » s'affiche automatiquement, ou menu → *Installer l'application*.
  - **iOS / Safari** : *Partager* → *Sur l'écran d'accueil* (une astuce le rappelle dans les Paramètres).
- **Fonctionne hors-ligne** : après la première visite, l'app se charge sans réseau (service worker).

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
- **Tailwind CSS** (thème sombre industriel)
- **vite-plugin-pwa** (manifest, service worker, mode hors-ligne)
- **lucide-react** (icônes)
- **localStorage** pour la persistance (aucun backend)

---

## Structure du projet

```
src/
  lib/          # logique métier : constantes, formatage, sélecteurs, stockage, seed, transfert (CSV/JSON)
  context/      # état global de la flotte (Context + reducer, auto-sauvegarde)
  components/   # composants réutilisables (formulaires, timeline, cartes, navigation…)
  pages/        # Dashboard, VehicleDetail, Settings
  hooks/        # useInstallPrompt (installation PWA)
public/         # assets statiques, icônes, favicon, 404.html, .nojekyll
scripts/        # gen-icons.mjs (génération des icônes PWA)
```

- [`src/lib/storage.js`](src/lib/storage.js) — clé de stockage `trifleet.state.v1`, chargement/sauvegarde.
- [`src/lib/seed.js`](src/lib/seed.js) — jeu de démonstration (3 triporteurs + historique).
- [`src/lib/selectors.js`](src/lib/selectors.js) — calculs (KPI, alertes préventives, historique unifié).
- [`src/lib/transfer.js`](src/lib/transfer.js) — export/import CSV & JSON.

---

## Données & confidentialité

- **Aucune donnée n'est envoyée sur un serveur.** Tout reste sur l'appareil.
- Pensez à **exporter régulièrement en JSON** (Paramètres) pour sauvegarder ou transférer les données vers un autre appareil.
- Le stockage étant propre au navigateur, vider les données du site efface les enregistrements : la sauvegarde JSON est le filet de sécurité.
