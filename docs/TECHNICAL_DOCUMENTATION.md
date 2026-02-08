# TaskMaster - Documentation Technique

## 📐 Architecture du Système

### Vue d'ensemble
```
┌──────────────────────────────────────────────────────────────┐
│                    TASKMASTER APPLICATION                     │
├──────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌─────────────┐         ┌──────────────┐                   │
│  │   CLIENT    │◄────────┤   SERVEUR    │◄────────┐         │
│  │  (React)    │  HTTP   │  (Express)   │  Mongoose│         │
│  │             │  REST   │              │          │         │
│  │  - Vite     │         │  - Routes    │      ┌───▼─────┐  │
│  │  - Tailwind │         │  - Middleware│      │ MongoDB │  │
│  │  - Zustand  │         │  - Models    │      │ Atlas   │  │
│  │  - Axios    │         │  - Auth      │      └─────────┘  │
│  └─────────────┘         └──────────────┘                   │
│                                                               │
└──────────────────────────────────────────────────────────────┘
```

### Architecture en Couches

```
┌─────────────────────────────────────────────────────────┐
│                    PRESENTATION LAYER                    │
│  React Components, Pages, Routing, State Management    │
└────────────────────┬────────────────────────────────────┘
                     │
                     │ HTTP/REST API
                     │
┌────────────────────▼────────────────────────────────────┐
│                    APPLICATION LAYER                     │
│  Routes, Controllers, Middleware, Validation            │
└────────────────────┬────────────────────────────────────┘
                     │
                     │ Business Logic
                     │
┌────────────────────▼────────────────────────────────────┐
│                     DATA LAYER                          │
│  Mongoose Models, MongoDB Queries, Data Access          │
└────────────────────┬────────────────────────────────────┘
                     │
                     │ Database Operations
                     │
┌────────────────────▼────────────────────────────────────┐
│                   DATABASE LAYER                         │
│  MongoDB Collections, Indexes, Relationships            │
└─────────────────────────────────────────────────────────┘
```

## 📊 Schéma de Base de Données

### Diagramme Entité-Relation

```
┌─────────────────┐               ┌─────────────────┐
│     USER        │               │      TASK       │
├─────────────────┤               ├─────────────────┤
│ _id (PK)        │1            ∞ │ _id (PK)        │
│ name            │───────────────│ assignedTo (FK) │
│ email (unique)  │   assigned    │ createdBy (FK)  │
│ password (hash) │               │ title           │
│ role            │               │ description     │
│ avatar          │1            ∞ │ status          │
│ isActive        │───────────────│ priority        │
│ lastLogin       │   created     │ category        │
│ createdAt       │               │ dueDate         │
│ updatedAt       │               │ tags[]          │
└─────────────────┘               │ attachments[]   │
                                  │ completedAt     │
                                  │ createdAt       │
                                  │ updatedAt       │
                                  └─────────────────┘
```

### Collections MongoDB

#### Collection `users`
```json
{
  "_id": "ObjectId",
  "name": "John Doe",
  "email": "john@example.com",
  "password": "$2a$10$hashedPassword...",
  "role": "user",
  "avatar": "https://example.com/avatar.jpg",
  "isActive": true,
  "lastLogin": "2024-01-15T10:30:00Z",
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-01-15T10:30:00Z"
}
```

#### Collection `tasks`
```json
{
  "_id": "ObjectId",
  "title": "Complete project documentation",
  "description": "Write comprehensive API docs and user guide",
  "status": "in-progress",
  "priority": "high",
  "category": "work",
  "dueDate": "2024-12-31T23:59:59Z",
  "tags": ["documentation", "urgent", "client"],
  "attachments": [
    {
      "filename": "requirements.pdf",
      "url": "/uploads/file-123456.pdf",
      "uploadedAt": "2024-01-10T14:20:00Z"
    }
  ],
  "assignedTo": "ObjectId(userId)",
  "createdBy": "ObjectId(userId)",
  "completedAt": null,
  "createdAt": "2024-01-10T09:00:00Z",
  "updatedAt": "2024-01-15T11:00:00Z"
}
```

### Index de Performance

```javascript
// Users Collection Indexes
users.createIndex({ email: 1 }, { unique: true })

// Tasks Collection Indexes
tasks.createIndex({ assignedTo: 1, status: 1 })
tasks.createIndex({ createdBy: 1 })
tasks.createIndex({ dueDate: 1 })
tasks.createIndex({ title: 'text', description: 'text' })
```

## 🔄 Diagramme de Séquence

### 1. Authentification Utilisateur

```
┌──────┐          ┌──────────┐          ┌────────┐          ┌──────────┐
│Client│          │  React   │          │Express │          │ MongoDB  │
└──┬───┘          └────┬─────┘          └───┬────┘          └────┬─────┘
   │                   │                    │                     │
   │  Enter credentials│                    │                     │
   ├──────────────────►│                    │                     │
   │                   │  POST /auth/login  │                     │
   │                   ├───────────────────►│                     │
   │                   │                    │  Find user by email │
   │                   │                    ├────────────────────►│
   │                   │                    │◄────────────────────┤
   │                   │                    │    User document    │
   │                   │                    │                     │
   │                   │                    │  Compare password   │
   │                   │                    │  (bcrypt.compare)   │
   │                   │                    │                     │
   │                   │                    │  Generate JWT       │
   │                   │                    │  (jwt.sign)         │
   │                   │                    │                     │
   │                   │◄───────────────────┤                     │
   │                   │  { token, user }   │                     │
   │◄──────────────────┤                    │                     │
   │  Store token      │                    │                     │
   │  Navigate to /dashboard                │                     │
   │                   │                    │                     │
```

### 2. Création de Tâche

```
┌──────┐          ┌──────────┐          ┌────────┐          ┌──────────┐
│Client│          │  React   │          │Express │          │ MongoDB  │
└──┬───┘          └────┬─────┘          └───┬────┘          └────┬─────┘
   │                   │                    │                     │
   │  Fill form        │                    │                     │
   ├──────────────────►│                    │                     │
   │                   │  POST /tasks       │                     │
   │                   │  + JWT token       │                     │
   │                   ├───────────────────►│                     │
   │                   │                    │  Verify JWT         │
   │                   │                    │                     │
   │                   │                    │  Validate input     │
   │                   │                    │  (express-validator)│
   │                   │                    │                     │
   │                   │                    │  Create task doc    │
   │                   │                    ├────────────────────►│
   │                   │                    │◄────────────────────┤
   │                   │                    │  Saved task         │
   │                   │                    │                     │
   │                   │                    │  Populate refs      │
   │                   │                    │  (assignedTo,       │
   │                   │                    │   createdBy)        │
   │                   │                    ├────────────────────►│
   │                   │                    │◄────────────────────┤
   │                   │◄───────────────────┤                     │
   │                   │  { task }          │                     │
   │◄──────────────────┤                    │                     │
   │  Update UI        │                    │                     │
   │  Show toast       │                    │                     │
```

### 3. Recherche et Filtrage

```
┌──────┐          ┌──────────┐          ┌────────┐          ┌──────────┐
│Client│          │  React   │          │Express │          │ MongoDB  │
└──┬───┘          └────┬─────┘          └───┬────┘          └────┬─────┘
   │                   │                    │                     │
   │  Type search      │                    │                     │
   │  Select filters   │                    │                     │
   ├──────────────────►│                    │                     │
   │                   │  GET /tasks?       │                     │
   │                   │  search=project&   │                     │
   │                   │  status=todo&      │                     │
   │                   │  priority=high&    │                     │
   │                   │  page=1&limit=10   │                     │
   │                   ├───────────────────►│                     │
   │                   │                    │  Build query filter │
   │                   │                    │  {                  │
   │                   │                    │    assignedTo: id,  │
   │                   │                    │    $text: search,   │
   │                   │                    │    status: 'todo',  │
   │                   │                    │    priority: 'high' │
   │                   │                    │  }                  │
   │                   │                    │                     │
   │                   │                    │  Execute query      │
   │                   │                    │  .find(filter)      │
   │                   │                    │  .populate()        │
   │                   │                    │  .sort()            │
   │                   │                    │  .limit(10)         │
   │                   │                    │  .skip(0)           │
   │                   │                    ├────────────────────►│
   │                   │                    │◄────────────────────┤
   │                   │                    │  Task documents     │
   │                   │                    │                     │
   │                   │                    │  Count total        │
   │                   │                    ├────────────────────►│
   │                   │                    │◄────────────────────┤
   │                   │◄───────────────────┤                     │
   │                   │  { tasks, total,   │                     │
   │                   │    page, pages }   │                     │
   │◄──────────────────┤                    │                     │
   │  Render task list │                    │                     │
   │  Update pagination│                    │                     │
```

## 🎨 Diagramme de Classes

```
┌─────────────────────────────────────────┐
│              User                        │
├─────────────────────────────────────────┤
│ - _id: ObjectId                          │
│ - name: String                           │
│ - email: String                          │
│ - password: String (private)             │
│ - role: Enum ['user', 'admin']          │
│ - avatar: String                         │
│ - isActive: Boolean                      │
│ - lastLogin: Date                        │
│ - createdAt: Date                        │
│ - updatedAt: Date                        │
├─────────────────────────────────────────┤
│ + comparePassword(password): Boolean     │
│ + getPublicProfile(): Object             │
└─────────────────────────────────────────┘
                    △
                    │
                    │ inherits
                    │
        ┌───────────┴───────────┐
        │                       │
┌───────▼─────────┐   ┌────────▼────────┐
│  RegularUser    │   │     Admin       │
├─────────────────┤   ├─────────────────┤
│ - role: 'user'  │   │ - role: 'admin' │
└─────────────────┘   └─────────────────┘


┌─────────────────────────────────────────┐
│              Task                        │
├─────────────────────────────────────────┤
│ - _id: ObjectId                          │
│ - title: String                          │
│ - description: String                    │
│ - status: Enum                           │
│ - priority: Enum                         │
│ - category: Enum                         │
│ - dueDate: Date                          │
│ - tags: String[]                         │
│ - attachments: Attachment[]              │
│ - assignedTo: User (ref)                 │
│ - createdBy: User (ref)                  │
│ - completedAt: Date                      │
│ - createdAt: Date                        │
│ - updatedAt: Date                        │
├─────────────────────────────────────────┤
│ + isOverdue: Boolean (virtual)           │
└─────────────────────────────────────────┘
```

## 🔐 Flux d'Authentification

```
┌────────────────────────────────────────────────────────┐
│                  AUTHENTICATION FLOW                    │
└────────────────────────────────────────────────────────┘

1. REGISTRATION
   ┌─────────┐
   │ Client  │
   └────┬────┘
        │ POST /auth/register
        │ { name, email, password }
        ▼
   ┌────────────┐
   │  Backend   │ → Validate input
   └────┬───────┘ → Hash password (bcrypt)
        │         → Create user document
        │         → Generate JWT token
        ▼
   ┌────────────┐
   │  Database  │ → Store user
   └────┬───────┘
        │
        ▼
   Return { token, user }

2. LOGIN
   ┌─────────┐
   │ Client  │
   └────┬────┘
        │ POST /auth/login
        │ { email, password }
        ▼
   ┌────────────┐
   │  Backend   │ → Find user by email
   └────┬───────┘ → Compare passwords
        │         → Verify account active
        │         → Generate JWT token
        │         → Update lastLogin
        ▼
   Return { token, user }

3. PROTECTED REQUEST
   ┌─────────┐
   │ Client  │ → Include token in header
   └────┬────┘   Authorization: Bearer <token>
        │
        ▼
   ┌────────────┐
   │ Middleware │ → Verify JWT token
   └────┬───────┘ → Decode user ID
        │         → Fetch user from DB
        │         → Check if active
        ▼
   ┌────────────┐
   │  Handler   │ → Process request
   └────┬───────┘ → Access req.user
        │
        ▼
   Return response
```

## 📡 API Endpoints Détaillés

### Authentication

| Méthode | Endpoint | Auth | Description |
|---------|----------|------|-------------|
| POST | `/api/auth/register` | Public | Inscription |
| POST | `/api/auth/login` | Public | Connexion |
| GET | `/api/auth/me` | Private | Utilisateur actuel |
| PUT | `/api/auth/update-profile` | Private | Mise à jour profil |
| PUT | `/api/auth/change-password` | Private | Changer mot de passe |

### Tasks

| Méthode | Endpoint | Auth | Description |
|---------|----------|------|-------------|
| GET | `/api/tasks` | Private | Liste des tâches |
| GET | `/api/tasks/:id` | Private | Détail tâche |
| POST | `/api/tasks` | Private | Créer tâche |
| PUT | `/api/tasks/:id` | Private | Modifier tâche |
| DELETE | `/api/tasks/:id` | Private | Supprimer tâche |
| POST | `/api/tasks/:id/attachments` | Private | Ajouter fichier |

### Users (Admin only)

| Méthode | Endpoint | Auth | Description |
|---------|----------|------|-------------|
| GET | `/api/users` | Admin | Liste utilisateurs |
| GET | `/api/users/:id` | Admin | Détail utilisateur |
| PUT | `/api/users/:id` | Admin | Modifier utilisateur |
| DELETE | `/api/users/:id` | Admin | Supprimer utilisateur |

### Statistics

| Méthode | Endpoint | Auth | Description |
|---------|----------|------|-------------|
| GET | `/api/stats/dashboard` | Private | Statistiques dashboard |
| GET | `/api/stats/tasks-over-time` | Private | Évolution tâches |
| GET | `/api/stats/productivity` | Private | Métriques productivité |

## 🛡️ Sécurité

### Mesures de Sécurité Implémentées

1. **Authentification**
   - JWT tokens avec expiration
   - Mots de passe hachés (bcrypt, 10 rounds)
   - Protection contre brute force (à implémenter: rate limiting)

2. **Autorisation**
   - Middleware de vérification de token
   - Contrôle d'accès basé sur les rôles (RBAC)
   - Validation des permissions par ressource

3. **Validation des Données**
   - express-validator côté serveur
   - Sanitization des entrées utilisateur
   - Types et contraintes MongoDB

4. **Protection CORS**
   - Whitelist des origines autorisées
   - Credentials supportés
   - Headers personnalisés autorisés

5. **Headers de Sécurité (Helmet)**
   - Content Security Policy
   - X-Frame-Options
   - X-Content-Type-Options
   - Strict-Transport-Security

6. **Upload de Fichiers**
   - Validation du type MIME
   - Limite de taille (5MB)
   - Stockage sécurisé
   - Noms de fichiers uniques

## 📈 Performance

### Optimisations Implémentées

1. **Base de Données**
   - Index sur les champs fréquemment requêtés
   - Pagination pour limiter les résultats
   - Projection pour sélectionner les champs nécessaires
   - Population sélective des références

2. **Backend**
   - Compression des réponses (à implémenter)
   - Mise en cache (à implémenter)
   - Connection pooling MongoDB
   - Requêtes agrégées pour statistiques

3. **Frontend**
   - Code splitting avec React lazy
   - Debouncing pour la recherche
   - Memoization avec useMemo/useCallback
   - Optimisation des re-renders

4. **Réseau**
   - HTTP/2 (selon l'hébergeur)
   - CDN pour assets statiques (à implémenter)
   - Compression Gzip/Brotli

## 🔄 Workflow de Développement

```
┌──────────────┐
│  Local Dev   │
│  Environment │
└──────┬───────┘
       │
       │ git push
       ▼
┌──────────────┐
│   GitHub     │
│  Repository  │
└──────┬───────┘
       │
       │ webhook
       ▼
┌──────────────┐
│   CI/CD      │
│  (GitHub     │
│   Actions)   │
└──────┬───────┘
       │
       ├────────────┬────────────┐
       │            │            │
       ▼            ▼            ▼
┌──────────┐ ┌──────────┐ ┌──────────┐
│  Build   │ │   Test   │ │  Deploy  │
└──────────┘ └──────────┘ └────┬─────┘
                                │
                    ┌───────────┼───────────┐
                    │                       │
                    ▼                       ▼
              ┌──────────┐          ┌──────────┐
              │  Render  │          │  Vercel  │
              │ (Backend)│          │(Frontend)│
              └──────────┘          └──────────┘
```

## 📊 Métriques de Qualité

- **Code Coverage**: Objectif 80%+
- **Response Time**: < 200ms pour 95% des requêtes
- **Uptime**: 99.9% disponibilité
- **Security**: 0 vulnérabilités critiques
- **Performance**: Lighthouse score 90+

---

**Auteur**: Jalal RAHAL
**Version**: 1.0.0  
**Date**: Février 2026
