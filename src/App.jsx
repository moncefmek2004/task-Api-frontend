// ─────────────────────────────────────────────────────────────
//  App.jsx — Application principale Task Manager
//  React 18 + Fetch API — connecté à Laravel 12 / Sanctum
// ─────────────────────────────────────────────────────────────

// ══════════════════════════════════════════
//  CONFIGURATION GLOBALE
// ══════════════════════════════════════════

// URL de base de votre API Laravel
// Toutes les requêtes HTTP utilisent cette constante
const API_URL = "http://127.0.0.1:8000/api";

// ══════════════════════════════════════════
//  HELPER : requête HTTP vers l'API
// ══════════════════════════════════════════

/**
 * apiFetch(endpoint, options, token)
 *
 * Wrapper autour de fetch() qui :
 *  - Préfixe automatiquement l'URL avec API_URL
 *  - Ajoute les headers Content-Type et Accept
 *  - Ajoute le header Authorization si un token est fourni
 *  - Parse la réponse JSON et la retourne
 *
 * @param {string} endpoint  - ex: "/register", "/tasks"
 * @param {object} options   - options fetch : method, body, etc.
 * @param {string|null} token - Bearer token Sanctum (null si non connecté)
 */
async function apiFetch(endpoint, options = {}, token = null) {
  // Construction des headers communs à toutes les requêtes
  const headers = {
    "Content-Type": "application/json", // On envoie du JSON
    "Accept": "application/json",       // On veut recevoir du JSON
  };

  // Si un token existe, on l'ajoute en Authorization
  // Laravel Sanctum lit ce header pour identifier l'utilisateur
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  // Appel fetch avec l'URL complète et les options fusionnées
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,          // Spread des options passées (method, body…)
    headers,             // On remplace/ajoute nos headers
  });

  // Si la réponse est 204 No Content (cas DELETE), on retourne null
  // car il n'y a pas de body JSON à parser
  if (response.status === 204) return null;

  // Pour toutes les autres réponses, on parse le JSON
  const data = await response.json();

  // Si la requête a échoué (4xx, 5xx), on lève une erreur
  // avec le message renvoyé par Laravel
  if (!response.ok) {
    throw new Error(data.message || "Erreur serveur");
  }

  return data; // Retourne les données JSON parsées
}

// ══════════════════════════════════════════
//  COMPOSANT : AuthForm
//  Gère à la fois Login et Register
// ══════════════════════════════════════════

function AuthForm({ onLogin }) {
  // mode = "login" ou "register" — contrôle quel formulaire afficher
  const [mode, setMode] = React.useState("login");

  // Valeurs des champs du formulaire
  const [name, setName]         = React.useState("");
  const [email, setEmail]       = React.useState("");
  const [password, setPassword] = React.useState("");
  const [confirm, setConfirm]   = React.useState(""); // password_confirmation

  // États UI : message d'erreur, chargement en cours
  const [error, setError]   = React.useState("");
  const [loading, setLoading] = React.useState(false);

  // ─── Soumission du formulaire ───
  async function handleSubmit(e) {
    e.preventDefault(); // Empêche le rechargement de la page (comportement HTML par défaut)
    setError("");        // Efface l'erreur précédente
    setLoading(true);    // Active le spinner / désactive le bouton

    try {
      if (mode === "register") {
        // ── POST /api/register ──
        // Body : name, email, password, password_confirmation
        await apiFetch("/register", {
          method: "POST",
          body: JSON.stringify({
            name,
            email,
            password,
            password_confirmation: confirm, // Laravel vérifie que les 2 mots de passe correspondent
          }),
        });
        // Inscription réussie → on bascule automatiquement sur le login
        setMode("login");
        setError(""); // Pas d'erreur, mais on pourrait afficher un message de succès ici
        alert("Compte créé ! Connectez-vous maintenant.");

      } else {
        // ── POST /api/login ──
        // Body : email, password
        const data = await apiFetch("/login", {
          method: "POST",
          body: JSON.stringify({ email, password }),
        });
        // data.access_token = le Bearer token renvoyé par Laravel Sanctum
        // data.user = les infos de l'utilisateur
        // On remonte ces données au composant parent (App) via le callback onLogin
        onLogin(data.access_token, data.user);
      }

    } catch (err) {
      // En cas d'erreur (401, 422, 500…), on affiche le message
      setError(err.message);
    } finally {
      setLoading(false); // Dans tous les cas, on arrête le chargement
    }
  }

  // ─── Rendu JSX ───
  return (
    <div className="app-shell">
      {/* Titre centré */}
      <div style={{ textAlign: "center", marginBottom: "2rem" }}>
        <h1 className="app-title">✦ Task Manager</h1>
        <p style={{ color: "var(--muted)", fontSize: "13px", marginTop: "6px" }}>
          Gérez vos tâches simplement
        </p>
      </div>

      <div className="auth-card">
        {/* Titre du formulaire dynamique selon le mode */}
        <h2>{mode === "login" ? "Connexion" : "Créer un compte"}</h2>

        {/* Affichage conditionnel du message d'erreur */}
        {error && <div className="msg-error">{error}</div>}

        {/* onSubmit déclenche handleSubmit quand on clique "Envoyer" */}
        <form onSubmit={handleSubmit}>

          {/* Champ Nom — visible uniquement en mode register */}
          {mode === "register" && (
            <div className="field-group">
              <label>Nom</label>
              {/*
                value={name} → champ contrôlé par React (valeur liée à l'état)
                onChange     → met à jour l'état à chaque frappe
              */}
              <input
                type="text"
                placeholder="Alice Dupont"
                value={name}
                onChange={e => setName(e.target.value)}
                required
              />
            </div>
          )}

          {/* Champ Email */}
          <div className="field-group">
            <label>Email</label>
            <input
              type="email"
              placeholder="alice@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
          </div>

          {/* Champ Mot de passe */}
          <div className="field-group">
            <label>Mot de passe</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />
          </div>

          {/* Champ Confirmation — visible uniquement en mode register */}
          {mode === "register" && (
            <div className="field-group">
              <label>Confirmer le mot de passe</label>
              <input
                type="password"
                placeholder="••••••••"
                value={confirm}
                onChange={e => setConfirm(e.target.value)}
                required
              />
            </div>
          )}

          {/* Bouton submit — disabled pendant le chargement */}
          <button className="btn-primary" type="submit" disabled={loading}>
            {loading
              ? "Chargement…"
              : mode === "login" ? "Se connecter" : "Créer le compte"
            }
          </button>
        </form>

        {/* Lien pour basculer entre login et register */}
        <div className="auth-toggle">
          {mode === "login" ? (
            <>Pas encore de compte ?{" "}
              <button onClick={() => { setMode("register"); setError(""); }}>
                S'inscrire
              </button>
            </>
          ) : (
            <>Déjà un compte ?{" "}
              <button onClick={() => { setMode("login"); setError(""); }}>
                Se connecter
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════
//  COMPOSANT : TaskCard
//  Affiche une tâche individuelle
// ══════════════════════════════════════════

function TaskCard({ task, onToggle, onEdit, onDelete }) {
  return (
    // La classe CSS "completed" s'ajoute si la tâche est terminée
    <div className={`task-card ${task.completed ? "completed" : ""}`}>

      <div className="task-top">
        {/*
          Checkbox ronde personnalisée
          onClick → appelle onToggle pour changer completed (true/false)
        */}
        <div
          className={`task-check ${task.completed ? "done" : ""}`}
          onClick={() => onToggle(task)}
          title={task.completed ? "Marquer non terminée" : "Marquer terminée"}
        />

        {/* Titre de la tâche */}
        <span className="task-title">{task.title}</span>

        {/* Boutons Éditer et Supprimer */}
        <div className="task-actions">
          {/* Bouton Éditer — passe la tâche entière au parent */}
          <button
            className="btn-icon"
            onClick={() => onEdit(task)}
            title="Modifier"
          >✎</button>

          {/* Bouton Supprimer avec style danger (rouge au hover) */}
          <button
            className="btn-icon danger"
            onClick={() => onDelete(task.id)}
            title="Supprimer"
          >✕</button>
        </div>
      </div>

      {/* Description — visible uniquement si elle existe */}
      {task.description && (
        <p className="task-desc">{task.description}</p>
      )}
    </div>
  );
}

// ══════════════════════════════════════════
//  COMPOSANT : TaskForm
//  Formulaire pour créer OU modifier une tâche
// ══════════════════════════════════════════

function TaskForm({ token, editingTask, onSaved, onCancel }) {
  // Si editingTask existe, on pré-remplit les champs (mode édition)
  // Sinon les champs sont vides (mode création)
  const [title, setTitle]       = React.useState(editingTask?.title || "");
  const [description, setDesc]  = React.useState(editingTask?.description || "");
  const [loading, setLoading]   = React.useState(false);
  const [error, setError]       = React.useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      let savedTask;

      if (editingTask) {
        // ── PUT /api/tasks/{id} ──
        // Modifie une tâche existante
        // editingTask.id est l'identifiant de la tâche à modifier
        savedTask = await apiFetch(`/tasks/${editingTask.id}`, {
          method: "PUT",
          body: JSON.stringify({ title, description }),
        }, token); // token obligatoire (route protégée)

      } else {
        // ── POST /api/tasks ──
        // Crée une nouvelle tâche
        savedTask = await apiFetch("/tasks", {
          method: "POST",
          body: JSON.stringify({ title, description }),
        }, token);
      }

      // On remonte la tâche sauvegardée au composant parent
      // pour qu'il mette à jour la liste
      onSaved(savedTask, !!editingTask);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="task-form">
      {/* Titre dynamique selon le mode */}
      <h3>{editingTask ? "✎ Modifier la tâche" : "+ Nouvelle tâche"}</h3>

      {error && <div className="msg-error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="field-group">
          <label>Titre *</label>
          <input
            type="text"
            placeholder="Ex: Finir le rapport"
            value={title}
            onChange={e => setTitle(e.target.value)}
            required
            autoFocus // Focus automatique à l'ouverture du formulaire
          />
        </div>

        <div className="field-group">
          <label>Description (optionnel)</label>
          <textarea
            rows={3}
            placeholder="Détails supplémentaires…"
            value={description}
            onChange={e => setDesc(e.target.value)}
          />
        </div>

        <div style={{ display: "flex", gap: "8px" }}>
          {/* Bouton submit */}
          <button className="btn-primary" type="submit" disabled={loading}>
            {loading ? "…" : editingTask ? "Enregistrer" : "Créer"}
          </button>

          {/* Bouton Annuler — visible uniquement en mode édition */}
          {editingTask && (
            <button type="button" className="btn-sm" onClick={onCancel}>
              Annuler
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

// ══════════════════════════════════════════
//  COMPOSANT : Dashboard
//  Vue principale après connexion
// ══════════════════════════════════════════

function Dashboard({ token, user, onLogout }) {
  // Liste des tâches récupérées depuis l'API
  const [tasks, setTasks]           = React.useState([]);

  // true pendant le chargement initial des tâches
  const [loadingTasks, setLoadingTasks] = React.useState(true);

  // Tâche en cours d'édition (null = aucune)
  const [editingTask, setEditingTask]   = React.useState(null);

  // ─── Chargement initial des tâches ───
  // useEffect avec [] = s'exécute une seule fois au montage du composant
  React.useEffect(() => {
    loadTasks();
  }, []); // [] = dépendances vides = une seule exécution

  async function loadTasks() {
    try {
      // ── GET /api/tasks ──
      // Récupère toutes les tâches de l'utilisateur connecté
      const data = await apiFetch("/tasks", { method: "GET" }, token);
      setTasks(data); // data est un tableau de tâches
    } catch (err) {
      console.error("Erreur chargement tâches:", err);
    } finally {
      setLoadingTasks(false);
    }
  }

  // ─── Déconnexion ───
  async function handleLogout() {
    try {
      // ── POST /api/logout ──
      // Révoque le token côté serveur (supprimé de la BDD)
      await apiFetch("/logout", { method: "POST" }, token);
    } catch (_) {
      // Même si l'API échoue, on déconnecte côté client
    }
    onLogout(); // Remonte l'événement au composant App
  }

  // ─── Après création ou modification d'une tâche ───
  function handleSaved(savedTask, isEdit) {
    if (isEdit) {
      // Remplace la tâche modifiée dans le tableau
      // map parcourt chaque tâche : si l'id correspond, on la remplace
      setTasks(prev => prev.map(t => t.id === savedTask.id ? savedTask : t));
      setEditingTask(null); // Ferme le formulaire d'édition
    } else {
      // Ajoute la nouvelle tâche au début du tableau
      setTasks(prev => [savedTask, ...prev]);
    }
  }

  // ─── Basculer completed (true ↔ false) ───
  async function handleToggle(task) {
    try {
      // ── PUT /api/tasks/{id} ──
      // On envoie uniquement le champ "completed" inversé
      const updated = await apiFetch(`/tasks/${task.id}`, {
        method: "PUT",
        body: JSON.stringify({ completed: !task.completed }),
      }, token);
      // Met à jour la tâche dans l'état local
      setTasks(prev => prev.map(t => t.id === updated.id ? updated : t));
    } catch (err) {
      console.error("Erreur toggle:", err);
    }
  }

  // ─── Supprimer une tâche ───
  async function handleDelete(id) {
    // Confirmation native du navigateur
    if (!confirm("Supprimer cette tâche ?")) return;

    try {
      // ── DELETE /api/tasks/{id} ──
      // Répond avec 204 No Content (pas de body)
      await apiFetch(`/tasks/${id}`, { method: "DELETE" }, token);
      // Retire la tâche du tableau local (filter exclut celle avec cet id)
      setTasks(prev => prev.filter(t => t.id !== id));
    } catch (err) {
      console.error("Erreur suppression:", err);
    }
  }

  // Calcul du nombre de tâches complétées
  const doneCount = tasks.filter(t => t.completed).length;

  // ─── Rendu JSX ───
  return (
    <div className="app-shell">

      {/* En-tête */}
      <div className="app-header">
        <h1 className="app-title">✦ Tasks</h1>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          {/* Badge nom de l'utilisateur connecté */}
          <span className="user-badge">👤 {user.name}</span>
          {/* Bouton déconnexion */}
          <button className="btn-ghost" onClick={handleLogout}>
            Déconnexion
          </button>
        </div>
      </div>

      {/*
        Formulaire de création OU d'édition
        - Si editingTask n'est pas null → mode édition
        - Sinon → mode création
      */}
      <TaskForm
        token={token}
        editingTask={editingTask}
        onSaved={handleSaved}
        onCancel={() => setEditingTask(null)}
      />

      {/* En-tête de la liste avec compteur */}
      <div className="tasks-header">
        <h2>Mes tâches</h2>
        <span className="count-badge">
          {doneCount}/{tasks.length} terminées
        </span>
      </div>

      {/* Spinner pendant le chargement */}
      {loadingTasks && <div className="spinner" />}

      {/* État vide : aucune tâche */}
      {!loadingTasks && tasks.length === 0 && (
        <div className="empty-state">
          <div className="icon">📋</div>
          <p>Aucune tâche pour l'instant.</p>
          <p style={{ fontSize: "13px", marginTop: "6px" }}>
            Créez votre première tâche ci-dessus !
          </p>
        </div>
      )}

      {/* Liste des tâches */}
      {tasks.map(task => (
        /*
          key={task.id} : requis par React pour identifier chaque élément
          de la liste et optimiser les re-renders
        */
        <TaskCard
          key={task.id}
          task={task}
          onToggle={handleToggle}
          onEdit={setEditingTask}   // Passe la tâche → remplit le formulaire
          onDelete={handleDelete}
        />
      ))}
    </div>
  );
}

// ══════════════════════════════════════════
//  COMPOSANT RACINE : App
//  Gère l'état global : connecté ou non
// ══════════════════════════════════════════

function App() {
  /*
    token : le Bearer token Sanctum (null = non connecté)
    On essaie de le lire depuis localStorage pour persister la session
    même après un rechargement de page
  */
  const [token, setToken] = React.useState(
    () => localStorage.getItem("token") // Initialisation lazy : lu une seule fois
  );

  /*
    user : les infos de l'utilisateur connecté
    Parsé depuis localStorage (JSON.stringify lors de la sauvegarde)
  */
  const [user, setUser] = React.useState(
    () => JSON.parse(localStorage.getItem("user") || "null")
  );

  // ─── Callback appelé par AuthForm après connexion réussie ───
  function handleLogin(newToken, newUser) {
    // Sauvegarde dans localStorage pour persister la session
    localStorage.setItem("token", newToken);
    localStorage.setItem("user", JSON.stringify(newUser));
    // Met à jour l'état React → déclenche un re-render → affiche Dashboard
    setToken(newToken);
    setUser(newUser);
  }

  // ─── Callback appelé par Dashboard lors de la déconnexion ───
  function handleLogout() {
    // Supprime les données de session
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    // Réinitialise l'état → re-render → affiche AuthForm
    setToken(null);
    setUser(null);
  }

  /*
    Rendu conditionnel :
    - Si token existe → utilisateur connecté → affiche Dashboard
    - Sinon → affiche le formulaire de connexion/inscription
  */
  if (token && user) {
    return (
      <Dashboard
        token={token}
        user={user}
        onLogout={handleLogout}
      />
    );
  }

  return <AuthForm onLogin={handleLogin} />;
}

// ══════════════════════════════════════════
//  MONTAGE DE L'APPLICATION
// ══════════════════════════════════════════

// React 18 : on crée une "root" sur le div#root de index.html
// puis on y monte le composant App
const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);