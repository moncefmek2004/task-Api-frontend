# Task Manager — Frontend React

Interface utilisateur pour l'application de gestion de tâches.
Construite avec **React 18** (via CDN), **HTML5** et **CSS3**.
Aucune installation requise — s'ouvre directement dans le navigateur.

---

## Technologies

- React 18 (CDN — pas de npm)
- Babel Standalone (compile JSX dans le navigateur)
- CSS3 avec variables custom
- Fetch API (requêtes HTTP vers le backend)
- localStorage (persistance de la session)

---

## Installation

```bash
# 1. Cloner le projet
git clone https://github.com/VOTRE_USERNAME/task-api-frontend.git
cd task-api-frontend

# 2. Aucune installation nécessaire !
```

---

## Lancement

### Prérequis
Le backend Laravel doit tourner sur `http://127.0.0.1:8000`.
Voir : [task-api-backend](https://github.com/VOTRE_USERNAME/task-api-backend)

### Méthode recommandée — VS Code Live Server

1. Ouvrez le dossier dans VS Code
2. Installez l'extension **Live Server**
3. Clic droit sur `index.html` → **Open with Live Server**
4. Le navigateur s'ouvre sur `http://127.0.0.1:5500`

---

## Structure du projet

```
task-frontend/
├── index.html          ← Point d'entrée HTML
└── src/
    ├── App.jsx         ← Composants React + logique API
    └── styles.css      ← Tous les styles CSS
```

---

## Composants React

| Composant  |                       Rôle                         |
|------------|----------------------------------------------------|
| `App`      | Racine — gère la session (connecté / non connecté) |
| `AuthForm` | Formulaire Login et Register                       |
| `Dashboard`| Vue principale après connexion                     |
| `TaskForm` | Créer ou modifier une tâche                        |
| `TaskCard` | Afficher une tâche individuelle                    |

---

## Connexion avec le backend

La constante en haut de `App.jsx` pointe vers l'API :

```javascript
const API_URL = "http://127.0.0.1:8000/api";
```

Modifiez cette ligne si votre backend tourne sur un autre port ou domaine.

---

## Fonctionnalités

- Inscription et connexion
- Session persistée (rechargement de page = toujours connecté)
- Créer, modifier, supprimer des tâches
- Marquer une tâche comme terminée
- Déconnexion (révoque le token côté serveur)

---

## Auteur

Projet réalisé avec React 18 — 2026
