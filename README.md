# TaskMaster - Application Full Stack de Gestion de Tâches

## 📋 Table des matières
- [Aperçu du projet](#aperçu-du-projet)
- [Fonctionnalités](#fonctionnalités)
- [Pile technologique](#pile-technologique)
- [Architecture](#architecture)
- [Guide d'installation](#guide-dinstallation)
- [Documentation API](#documentation-api)
- [Déploiement](#déploiement)
- [Captures d'écran](#captures-décran)
- [Structure du projet](#structure-du-projet)
- [Schéma de la base de données](#schéma-de-la-base-de-données)
- [Décisions de conception](#décisions-de-conception)
- [Tests](#tests)
- [Licence](#licence)
- [Auteurs](#auteurs)
- [Remerciements](#remerciements)
- [Support](#support)

## 🎯 Aperçu du projet

TaskMaster est une application moderne et complète de gestion de tâches développée avec React et Node.js. Elle offre un suivi complet des tâches avec authentification utilisateur, contrôle d'accès basé sur les rôles et statistiques en temps réel.

## ✨ Fonctionnalités

### Authentification & Sécurité
- ✅ Inscription et connexion utilisateur avec authentification JWT
- ✅ Hachage des mots de passe avec bcrypt
- ✅ Routes protégées et autorisation basée sur les rôles (Utilisateur/Admin)
- ✅ Stockage sécurisé des tokens et rafraîchissement automatique

### Gestion des tâches (CRUD)
- ✅ Création, Lecture, Mise à jour, Suppression de tâches
- ✅ Propriétés détaillées des tâches (titre, description, statut, priorité, catégorie, date d'échéance, étiquettes)
- ✅ Support des pièces jointes
- ✅ Attribution des tâches (l'administrateur peut attribuer à d'autres utilisateurs)

### Recherche, Filtrage & Tri
- ✅ Recherche en texte intégral dans le titre et la description
- ✅ Filtrage par statut, priorité, catégorie, étiquettes, plage de dates
- ✅ Options de tri multiples (date, priorité, titre)
- ✅ Filtrage des tâches en retard

### Pagination
- ✅ Pagination côté serveur pour des performances optimales
- ✅ Taille de page configurable (10 éléments par défaut)
- ✅ Contrôles de navigation entre les pages

### Interface utilisateur
- ✅ Design moderne et réactif avec Tailwind CSS
- ✅ Tableau de bord avec statistiques et graphiques
- ✅ Vue liste des tâches avec filtres
- ✅ Vue détaillée des tâches
- ✅ Gestion du profil utilisateur
- ✅ Panneau d'administration des utilisateurs

### Validation
- ✅ Validation des formulaires côté client
- ✅ Validation côté serveur avec express-validator
- ✅ Messages d'erreur clairs
- ✅ Nettoyage des entrées

### Téléchargement de fichiers
- ✅ Téléchargement de pièces jointes (images, documents)
- ✅ Validation du type de fichier
- ✅ Limites de taille de fichier (5MB)
- ✅ Stockage sécurisé des fichiers

### Tableau de bord & Statistiques
- ✅ Répartition des tâches par statut, priorité, catégorie
- ✅ Nombre de tâches en retard
- ✅ Suivi du taux d'achèvement
- ✅ Graphique des tâches dans le temps
- ✅ Métriques de productivité

## 🛠 Pile technologique

### Frontend
- **Framework :** React 18 avec Vite
- **Stylage :** Tailwind CSS
- **Routage :** React Router v6
- **Gestion d'état :** Zustand
- **Client HTTP :** Axios
- **Graphiques :** Chart.js avec React-ChartJS-2
- **Notifications :** React-Toastify
- **Gestion des dates :** date-fns
- **Icônes :** React Icons

### Backend
- **Environnement d'exécution :** Node.js
- **Framework :** Express.js
- **Base de données :** MongoDB avec Mongoose ODM
- **Authentification :** JWT (jsonwebtoken)
- **Hachage des mots de passe :** bcryptjs
- **Validation :** express-validator
- **Upload de fichiers :** Multer
- **Sécurité :** Helmet
- **CORS :** middleware cors
- **Journalisation :** Morgan

### DevOps & Déploiement
- **Hébergement Frontend :** Vercel
- **Hébergement Backend :** Render
- **Base de données :** MongoDB Atlas
- **Contrôle de version :** Git & GitHub

## 🏗 Architecture
┌─────────────┐ HTTPS/REST ┌─────────────┐ ┌──────────────┐
│ Client │ ◄──────────────────► │ Serveur │ ◄───►│ Base de │
│ React │ JSON/JWT │ Express │ │ Données │
└─────────────┘ └─────────────┘ │ MongoDB │
│ │ └──────────────┘
│ Serveur de développement Vite │ ODM Mongoose
│ Tailwind CSS │ Auth JWT
│ Zustand Store │ Express Validator
│ │ Multer
└──────────────────────────────────────┘