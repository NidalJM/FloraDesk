# 🌿 FloraDesk — Application de Gestion de Pépinière

**FloraDesk** est une application web moderne conçue pour simplifier la gestion quotidienne de l'inventaire d'une pépinière : suivi des stocks, valorisation du catalogue, opérations CRUD complètes avec validation par expressions régulières (Regex), et suivi météorologique en temps réel pour l'aide à la décision.

🔗 **Démo en ligne :** [Vercel](https://floradesk-three.vercel.app/)
🔗 **Planification Jira :** [Jira](https://nidalbary.atlassian.net/jira/software/projects/FLOR/boards/37?filter=&groupBy=none&atlOrigin=eyJpIjoiZGFkNWY4NWFiZDdlNGNmMGJhMzZjZjI4MDYwMmJlMTQiLCJwIjoiaiJ9)

## Aperçu de l'application

### Tableau de bord & Catalogue
![Tableau de bord FloraDesk](./assets/img1.png)

### Formulaire & Validation
![Modale d'ajout et de modification](./assets/img3.png)

### Version Mobile
![Vue responsive mobile](./assets/img2.png)
---

## ✨ Fonctionnalités principales

* **Tableau de bord & KPIs dynamiques :**
  * Nombre total de variétés enregistrées en catalogue.
  * Stock total d'unités disponibles.
  * Valorisation globale de l'inventaire en dirhams.
  * Recalcul automatique à chaque ajout, modification ou suppression.
* **Widget Météo Pépinière (API Open-Meteo) :**
  * Recherche météo par ville (Safi par défaut) avec géocodage dynamique.
  * Affichage de la température, de la vitesse du vent et de la probabilité de pluie.
  * Conseils de jardinage automatisés (alerte gel, forte chaleur, vent fort, réduction d'arrosage).
* **Gestion complète de l'inventaire (CRUD) :**
  * **Ajout & Modification** via des modales dédiées avec validation **Regex** (nom, nom scientifique, quantité entière, prix strictement positif, URL d'image optionnelle).
  * **Suppression** sécurisée avec fenêtre de confirmation.
  * Badge visuel automatique **« Stock critique »** dès qu'une référence descend à 5 unités ou moins.
* **Recherche, Filtrage, Tri & Pagination :**
  * Recherche instantanée par nom commun ou nom scientifique.
  * Filtrage par catégorie (*Aromatique*, *Plante d'intérieur*, *Arbre fruitier*, *Succulente*, *Plante ornementale*).
  * Tri multicritère (Nom A–Z / Z–A, Prix croissant / décroissant, Stock croissant / décroissant).
  * Navigation paginée (8 plantes par page).

---

## 🛠️ Stack Technique

* **Structure & Style :** HTML5 sémantique, Tailwind CSS (`./css/output.css`)
* **Logique Front-End :** JavaScript Vanilla (ES6 Modules)
* **APIs & Données :**
  * Catalogue initial chargé depuis `./data/plants.json`
  * [Open-Meteo Geocoding & Forecast API](https://open-meteo.com/)

---

## 📂 Structure du projet

```text
FloraDesk/
├── css/
│   ├── input.css        # Source Tailwind CSS
│   └── output.css       # Feuille de style compilée
├── data/
│   └── plants.json      # Base de données initiale des plantes
├── js/
│   ├── api.js           # Appels fetch (plants.json & Open-Meteo)
│   └── main.js          # Logique applicative, CRUD, Regex, filtres et KPIs
├── index.html           # Interface principale et modales
├── package.json
└── README.md
```
---

## 🚀 Installation et lancement en local

1. **Cloner le dépôt :**
   ```bash
   git clone https://github.com/NidalJM/FloraDesk.git
   cd FloraDesk
   ```

2. **Installer les dépendances (pour compiler Tailwind CSS si besoin) :**
   ```bash
   npm install
   ```

3. **Lancer le projet :**
   Ouvrez `index.html` via un serveur local (ex. extension **Live Server** sur VS Code) afin de permettre le chargement des modules ES6 et du fichier `plants.json`.

---

* **Nidal Benbari** — [@NidalJM](https://github.com/NidalJM)
