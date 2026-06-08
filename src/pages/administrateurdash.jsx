import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../utils/api";
import "./admindash.css";
import logo from "../asset/logo.png";

function AdministrateurDashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const [rules, setRules] = useState([]);
  const [reclamations, setReclamations] = useState([]);
  const [clients, setClients] = useState([]);
  const [pendingClients, setPendingClients] = useState([]);
  const [prestataires, setPrestataires] = useState([]);
  const [rendezVous, setRendezVous] = useState([]);

  const [activeSection, setActiveSection] = useState("dashboard");
  const [loadingRules, setLoadingRules] = useState(false);
  const [loadingReclamations, setLoadingReclamations] = useState(false);
  const [loadingClients, setLoadingClients] = useState(false);
  const [loadingPendingClients, setLoadingPendingClients] = useState(false);
  const [loadingPrestataires, setLoadingPrestataires] = useState(false);
  const [loadingRdv, setLoadingRdv] = useState(false);
  const [chatbotHistory, setChatbotHistory] = useState([]);
  const [loadingChatbotHistory, setLoadingChatbotHistory] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [reponsesAdmin, setReponsesAdmin] = useState({});

  const [searchClient, setSearchClient] = useState("");
  const [searchPrestataire, setSearchPrestataire] = useState("");
  const [searchRdv, setSearchRdv] = useState("");
  const [rdvStatusFilter, setRdvStatusFilter] = useState("Tous");
  const [rdvSort, setRdvSort] = useState("dateDesc");
  const [searchReclamation, setSearchReclamation] = useState("");
  const [reclamationStatusFilter, setReclamationStatusFilter] = useState("Tous");
  const [evaluations, setEvaluations] = useState([]);
  const [loadingEvaluations, setLoadingEvaluations] = useState(false);


  
  const [ruleFormData, setRuleFormData] = useState({
    mot_cle: "",
    diagnostic: "",
    gravite: "",
    cout_min: "",
    cout_max: "",
    besoin_prestataire: true,
    categorie: "",
    actif: true,
  });

  const [clientForm, setClientForm] = useState({
    nom: "",
    prenom: "",
    email: "",
    password: "",
  });

  const [prestataireForm, setPrestataireForm] = useState({
    nom: "",
    email: "",
    password: "",
    specialite: "",
  });

  const specialiteOptions = [
    "Mécanicien",
    "Électricien auto",
    "Tôlier",
    "Dépanneur",
    "Climatisation",
    "Pneumatique",
    "Freinage",
    "Diagnostic électronique",
  ];

  const normalize = (value) =>
    String(value || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

  const resetMessages = () => {
    setError("");
    setSuccess("");
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("accessToken");
    navigate("/");
  };

  const fetchRules = async () => {
    try {
      setLoadingRules(true);
      const response = await apiFetch("http://localhost:3000/chatbot-rules");
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Erreur lors du chargement des règles.");
      setRules(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Erreur lors du chargement des règles.");
    } finally {
      setLoadingRules(false);
    }
  };

  const fetchReclamations = async () => {
    try {
      setLoadingReclamations(true);
      const response = await apiFetch("http://localhost:3000/reclamations");
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Erreur lors du chargement des réclamations.");
      setReclamations(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Erreur lors du chargement des réclamations.");
    } finally {
      setLoadingReclamations(false);
    }
  };

  const fetchClients = async () => {
    try {
      setLoadingClients(true);
      const response = await apiFetch("http://localhost:3000/admins/clients");
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Erreur lors du chargement des clients.");
      setClients(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Erreur lors du chargement des clients.");
    } finally {
      setLoadingClients(false);
    }
  };

  const fetchPendingClients = async () => {
    try {
      setLoadingPendingClients(true);
      const response = await apiFetch("http://localhost:3000/admins/clients/pending");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erreur lors du chargement des demandes.");
      }

      setPendingClients(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Erreur lors du chargement des demandes.");
    } finally {
      setLoadingPendingClients(false);
    }
  };

  const fetchPrestataires = async () => {
    try {
      setLoadingPrestataires(true);
      const response = await apiFetch("http://localhost:3000/admins/prestataires");
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Erreur lors du chargement des prestataires.");
      setPrestataires(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Erreur lors du chargement des prestataires.");
    } finally {
      setLoadingPrestataires(false);
    }
  };

  const fetchRendezVous = async () => {
    try {
      setLoadingRdv(true);
      const response = await apiFetch("http://localhost:3000/rendez-vous");
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Erreur lors du chargement des rendez-vous.");
      setRendezVous(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Erreur lors du chargement des rendez-vous.");
    } finally {
      setLoadingRdv(false);
    }
  };
  const fetchChatbotHistory = async () => {
  try {
    setLoadingChatbotHistory(true);

    const response = await apiFetch(
      "http://localhost:3000/chatbot-history"
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Erreur historique chatbot."
      );
    }

    setChatbotHistory(Array.isArray(data) ? data : []);
  } catch (err) {
    setError(
      err.message || "Erreur historique chatbot."
    );
  } finally {
    setLoadingChatbotHistory(false);
  }
};
  const fetchEvaluations = async () => {
  try {
    setLoadingEvaluations(true);

    const response = await apiFetch(
      "http://localhost:3000/evaluations"
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Erreur lors du chargement des avis."
      );
    }

    setEvaluations(Array.isArray(data) ? data : []);
  } catch (err) {
    setError(
      err.message || "Erreur lors du chargement des avis."
    );
  } finally {
    setLoadingEvaluations(false);
  }
  };
  useEffect(() => {
    if (!user) {
      navigate("/");
      return;
    }

    fetchRules();
    fetchReclamations();
    fetchClients();
    fetchPendingClients();
    fetchPrestataires();
    fetchRendezVous();
    fetchChatbotHistory();
    fetchEvaluations();
  }, []);

  const handleRuleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setRuleFormData((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  const handleClientChange = (e) => {
    const { name, value } = e.target;
    setClientForm((prev) => ({ ...prev, [name]: value }));
  };

  const handlePrestataireChange = (e) => {
    const { name, value } = e.target;
    setPrestataireForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddRule = async (e) => {
    e.preventDefault();
    resetMessages();

    try {
      const response = await apiFetch("http://localhost:3000/chatbot-rules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mot_cle: ruleFormData.mot_cle,
          diagnostic: ruleFormData.diagnostic,
          gravite: ruleFormData.gravite,
          cout_min: ruleFormData.cout_min ? Number(ruleFormData.cout_min) : null,
          cout_max: ruleFormData.cout_max ? Number(ruleFormData.cout_max) : null,
          besoin_prestataire: ruleFormData.besoin_prestataire,
          categorie: ruleFormData.categorie,
          actif: ruleFormData.actif,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Erreur lors de l'ajout de la règle.");

      setSuccess("Règle ajoutée avec succès.");
      setRuleFormData({
        mot_cle: "",
        diagnostic: "",
        gravite: "",
        cout_min: "",
        cout_max: "",
        besoin_prestataire: true,
        categorie: "",
        actif: true,
      });
      fetchRules();
    } catch (err) {
      setError(err.message || "Erreur lors de l'ajout de la règle.");
    }
  };

  const handleDeleteRule = async (id) => {
    if (!window.confirm("Voulez-vous vraiment supprimer cette règle ?")) return;
    resetMessages();

    try {
      const response = await apiFetch(`http://localhost:3000/chatbot-rules/${id}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Erreur lors de la suppression.");
      setSuccess("Règle supprimée avec succès.");
      fetchRules();
    } catch (err) {
      setError(err.message || "Erreur lors de la suppression.");
    }
  };

  const handleImportPresets = async () => {
    resetMessages();

    try {
      const response = await apiFetch("http://localhost:3000/chatbot-rules/import-presets", { method: "POST" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Erreur lors de l'import des pannes.");
      setSuccess(data.message || "Pannes importées avec succès.");
      fetchRules();
    } catch (err) {
      setError(err.message || "Erreur lors de l'import des pannes.");
    }
  };

  const handleUpdateReclamationStatus = async (id, statut) => {
    resetMessages();

    try {
      const reponseAdmin = (reponsesAdmin[id] || "").trim();
      const response = await apiFetch(`http://localhost:3000/reclamations/${id}/statut`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ statut, reponse_admin: reponseAdmin || undefined }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          Array.isArray(data.message)
            ? data.message.join(", ")
            : data.message || "Erreur lors de la mise à jour de la réclamation."
        );
      }

      setSuccess("Réclamation mise à jour.");
      setReponsesAdmin((prev) => ({ ...prev, [id]: "" }));
      fetchReclamations();
    } catch (err) {
      setError(err.message || "Erreur lors de la mise à jour de la réclamation.");
    }
  };

  const handleAddClient = async (e) => {
    e.preventDefault();
    resetMessages();

    try {
      const response = await apiFetch("http://localhost:3000/admins/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(clientForm),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          Array.isArray(data.message)
            ? data.message.join(", ")
            : data.message || "Erreur lors de l'ajout du client."
        );
      }

      setSuccess("Client ajouté avec succès.");
      setClientForm({ nom: "", prenom: "", email: "", password: "" });
      fetchClients();
      fetchPendingClients();
    } catch (err) {
      setError(err.message || "Erreur lors de l'ajout du client.");
    }
  };

  const handleDeleteClient = async (id) => {
    if (!window.confirm("Voulez-vous vraiment supprimer ce client ?")) return;
    resetMessages();

    try {
      const response = await apiFetch(`http://localhost:3000/admins/clients/${id}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Erreur lors de la suppression du client.");
      setSuccess("Client supprimé avec succès.");
      fetchClients();
      fetchPendingClients();
    } catch (err) {
      setError(err.message || "Erreur lors de la suppression du client.");
    }
  };

  const handleAcceptClient = async (id) => {
    resetMessages();

    try {
      const response = await apiFetch(`http://localhost:3000/admins/clients/${id}/accept`, {
        method: "POST",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erreur lors de l'acceptation du client.");
      }

      setSuccess("Compte accepté avec succès.");
      fetchClients();
      fetchPendingClients();
    } catch (err) {
      setError(err.message || "Erreur lors de l'acceptation.");
    }
  };

  const handleRefuseClient = async (id) => {
    resetMessages();

    try {
      const response = await apiFetch(`http://localhost:3000/admins/clients/${id}/refuse`, {
        method: "POST",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erreur lors du refus du client.");
      }

      setSuccess("Compte refusé.");
      fetchClients();
      fetchPendingClients();
    } catch (err) {
      setError(err.message || "Erreur lors du refus.");
    }
  };

  const handleAddPrestataire = async (e) => {
    e.preventDefault();
    resetMessages();

    try {
      const response = await apiFetch("http://localhost:3000/admins/prestataires", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(prestataireForm),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          Array.isArray(data.message)
            ? data.message.join(", ")
            : data.message || "Erreur lors de l'ajout du prestataire."
        );
      }

      setSuccess("Prestataire ajouté avec succès.");
      setPrestataireForm({ nom: "", email: "", password: "", specialite: "" });
      fetchPrestataires();
    } catch (err) {
      setError(err.message || "Erreur lors de l'ajout du prestataire.");
    }
  };

  const handleDeletePrestataire = async (id) => {
    if (!window.confirm("Voulez-vous vraiment supprimer ce prestataire ?")) return;
    resetMessages();

    try {
      const response = await apiFetch(`http://localhost:3000/admins/prestataires/${id}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Erreur lors de la suppression du prestataire.");
      setSuccess("Prestataire supprimé avec succès.");
      fetchPrestataires();
    } catch (err) {
      setError(err.message || "Erreur lors de la suppression du prestataire.");
    }
  };

  const handleUpdateRdvStatus = async (id, statut) => {
    if (!window.confirm(`Confirmer le statut "${statut}" pour ce rendez-vous ?`)) return;
    resetMessages();

    try {
      const response = await apiFetch(`http://localhost:3000/rendez-vous/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ statut }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Erreur lors de la mise à jour du rendez-vous.");
      setSuccess("Rendez-vous mis à jour avec succès.");
      fetchRendezVous();
    } catch (err) {
      setError(err.message || "Erreur lors de la mise à jour du rendez-vous.");
    }
  };

  const filteredClients = clients.filter((client) =>
    normalize(`${client.nom || ""} ${client.prenom || ""} ${client.email || ""}`).includes(normalize(searchClient))
  );

  const filteredPrestataires = prestataires.filter((prestataire) =>
    normalize(`${prestataire.nom || ""} ${prestataire.email || ""} ${prestataire.specialite || ""}`).includes(
      normalize(searchPrestataire)
    )
  );

  const sortedRendezVous = [...rendezVous].sort((a, b) => {
    const da = new Date(a.date_rdv);
    const db = new Date(b.date_rdv);
    return rdvSort === "dateAsc" ? da - db : db - da;
  });

  const filteredRendezVous = sortedRendezVous.filter((rdv) => {
    const query = normalize(searchRdv);
    const matchesSearch =
      !query ||
      normalize(rdv.id).includes(query) ||
      normalize(rdv.statut).includes(query) ||
      normalize(rdv.motif).includes(query) ||
      normalize(rdv.client?.nom).includes(query) ||
      normalize(rdv.client_id).includes(query) ||
      normalize(rdv.prestataire?.nom).includes(query) ||
      normalize(rdv.prestataire_id).includes(query) ||
      normalize(rdv.vehicule?.immatriculation).includes(query) ||
      normalize(rdv.vehicule_id).includes(query);

    const matchesStatus = rdvStatusFilter === "Tous" || rdv.statut === rdvStatusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredReclamations = reclamations.filter((rec) => {
    const query = normalize(searchReclamation);
    const matchesSearch =
      !query ||
      normalize(rec.sujet).includes(query) ||
      normalize(rec.description).includes(query) ||
      normalize(rec.auteur_type).includes(query) ||
      normalize(rec.auteur_id).includes(query) ||
      normalize(rec.statut).includes(query);

    const matchesStatus = reclamationStatusFilter === "Tous" || rec.statut === reclamationStatusFilter;
    return matchesSearch && matchesStatus;
  });

  const isHistoriqueRdv = (rdv) => {
    const statut = normalize(rdv.statut);
    return statut === "termine" || statut === "annule" || statut === "refuse";
  };

  const rdvActifs = rendezVous.filter((rdv) => !isHistoriqueRdv(rdv));
  const rdvHistorique = rendezVous.filter((rdv) => isHistoriqueRdv(rdv));

  const topSpecialite = useMemo(() => {
    const counts = {};

    rendezVous.forEach((rdv) => {
      const prestataireId = rdv.prestataire_id || rdv.prestataire?.id;
      const prestataire = prestataires.find((p) => String(p.id) === String(prestataireId));
      const specialite = prestataire?.specialite || rdv.prestataire?.specialite;

      if (specialite) counts[specialite] = (counts[specialite] || 0) + 1;
    });

    const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    return entries[0] ? { name: entries[0][0], count: entries[0][1] } : null;
  }, [rendezVous, prestataires]);

  const dashboardStats = useMemo(() => {
    const acceptedStatuses = ["Accepté", "Confirmé", "Terminé", "En cours"];
    const pendingStatuses = ["En attente"];
    const refusedStatuses = ["Refusé", "Annulé", "Rejeté"];

    const acceptedCount = rendezVous.filter((r) => acceptedStatuses.includes(r.statut)).length;
    const pendingCount = rendezVous.filter((r) => pendingStatuses.includes(r.statut)).length;
    const refusedCount = rendezVous.filter((r) => refusedStatuses.includes(r.statut)).length;
    const acceptanceRate = rendezVous.length ? Math.round((acceptedCount / rendezVous.length) * 100) : 0;

    return {
      totalRules: rules.length,
      activeRules: rules.filter((r) => r.actif).length,
      totalReclamations: reclamations.length,
      totalClients: clients.length,
      pendingClients: pendingClients.length,
      totalPrestataires: prestataires.length,
      totalRendezVous: rendezVous.length,
      activeRendezVous: rdvActifs.length,
      historyRendezVous: rdvHistorique.length,
      acceptedRendezVous: acceptedCount,
      pendingRendezVous: pendingCount,
      refusedRendezVous: refusedCount,
      acceptanceRate,
    };
  }, [rules, reclamations, clients, pendingClients, prestataires, rendezVous, rdvActifs.length, rdvHistorique.length]);

  const getStatusClass = (statut) => {
    const normalized = normalize(statut);
    if (normalized === "en attente" || normalized === "en_attente") return "status-pending";
    if (normalized === "en cours") return "status-progress";
    if (["resolue", "termine", "accepte", "confirme"].includes(normalized)) return "status-done";
    if (["rejetee", "refuse", "annule"].includes(normalized)) return "status-refused";
    return "status-progress";
  };

  const renderRdvCard = (rdv) => (
    <div className="admin-card-item" key={rdv.id}>
      <div className="item-topline">
        <h3>Rendez-vous #{rdv.id}</h3>
        <span className={`status-badge ${getStatusClass(rdv.statut)}`}>{rdv.statut || "En attente"}</span>
      </div>

      <p><strong>Date :</strong> {rdv.date_rdv ? new Date(rdv.date_rdv).toLocaleString() : "Non définie"}</p>
      <p><strong>Client :</strong> {rdv.client?.nom || rdv.client_id || "-"}</p>
      <p><strong>Prestataire :</strong> {rdv.prestataire?.nom || rdv.prestataire_id || "-"}</p>
      <p><strong>Véhicule :</strong> {rdv.vehicule?.immatriculation || rdv.vehicule_id || "-"}</p>
      {rdv.motif && <p><strong>Motif :</strong> {rdv.motif}</p>}

      <div className="action-row">
        <button className="accept-btn" onClick={() => handleUpdateRdvStatus(rdv.id, "Accepté")}>Accepter</button>
        <button className="encours-btn" onClick={() => handleUpdateRdvStatus(rdv.id, "En cours")}>En cours</button>
        <button className="success-btn" onClick={() => handleUpdateRdvStatus(rdv.id, "Terminé")}>Terminer</button>
        <button className="delete-btn" onClick={() => handleUpdateRdvStatus(rdv.id, "Annulé")}>Annuler</button>
      </div>
    </div>
  );
  const handleDeleteEvaluation = async (id) => {
    if (!window.confirm("Voulez-vous vraiment supprimer cet avis ?")) return;

    setError("");
    setSuccess("");

    try {
      const response = await apiFetch(`http://localhost:3000/evaluations/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erreur lors de la suppression de l'avis.");
    }

      setSuccess("Avis supprimé avec succès.");
      fetchEvaluations();
    }  catch (err) {
      setError(err.message || "Erreur lors de la suppression de l'avis.");
    }
};

  const renderRdvTools = () => (
    <div className="admin-tools">
      <input
        type="text"
        placeholder="Rechercher RDV, client, prestataire, véhicule..."
        value={searchRdv}
        onChange={(e) => setSearchRdv(e.target.value)}
      />
      <select value={rdvStatusFilter} onChange={(e) => setRdvStatusFilter(e.target.value)}>
        <option value="Tous">Tous les statuts</option>
        <option value="En attente">En attente</option>
        <option value="Accepté">Accepté</option>
        <option value="En cours">En cours</option>
        <option value="Terminé">Terminé</option>
        <option value="Annulé">Annulé</option>
        <option value="Refusé">Refusé</option>
      </select>
      <select value={rdvSort} onChange={(e) => setRdvSort(e.target.value)}>
        <option value="dateDesc">Date récente</option>
        <option value="dateAsc">Date proche</option>
      </select>
    </div>
  );

  return (
    <div className="admin-page">
      <aside className="admin-sidebar">
        <div className="admin-logo">
          <img src={logo} alt="AutoAssist" className="admin-site-logo" />
          <p>Back Office</p>
          </div>
          

        <nav className="admin-nav">
          <button className={activeSection === "dashboard" ? "active" : ""} onClick={() => setActiveSection("dashboard")}>🏠 Dashboard</button>
          <button className={activeSection === "clients" ? "active" : ""} onClick={() => setActiveSection("clients")}>👥 Clients</button>
          <button className={activeSection === "prestataires" ? "active" : ""} onClick={() => setActiveSection("prestataires")}>🔧 Prestataires</button>
          <button className={activeSection === "rendezvous" ? "active" : ""} onClick={() => setActiveSection("rendezvous")}>📅 Rendez-vous</button>
          <button className={activeSection === "chatbot" ? "active" : ""} onClick={() => setActiveSection("chatbot")}>🤖 Chatbot</button>
          <button className={activeSection === "evaluations" ? "active" : ""} onClick={() => setActiveSection("evaluations")}>⭐ Avis</button>
          <button className={activeSection === "reclamations" ? "active" : ""} onClick={() => setActiveSection("reclamations")}>⚠️ Réclamations</button>
        </nav>

        <button onClick={handleLogout} className="admin-logout">Se déconnecter</button>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <div>
            <h1>Back Office Administrateur</h1>
            <p>Bienvenue {user?.nom || "Administrateur"}, gérez les comptes, rendez-vous, réclamations et règles du chatbot.</p>
          </div>
          <button className="admin-header-action" onClick={() => setActiveSection("clients")}>Voir les demandes</button>
        </header>

        {(error || success) && (
          <div className="admin-alert-zone">
            {error && <div className="admin-alert error">{error}</div>}
            {success && <div className="admin-alert success">{success}</div>}
          </div>
        )}

        {activeSection === "dashboard" && (
          <>
            <section className="admin-stats-grid">
  <div
    className="admin-stat-card clickable"
    onClick={() => setActiveSection("clients")}
  >
    <span>👥</span>
    <h3>Clients</h3>
    <p>{dashboardStats.totalClients}</p>
  </div>

  <div
    className="admin-stat-card clickable"
    onClick={() => setActiveSection("clients")}
  >
    <span>🕒</span>
    <h3>Demandes</h3>
    <p>{loadingPendingClients ? "..." : dashboardStats.pendingClients}</p>
  </div>

  <div
    className="admin-stat-card clickable"
    onClick={() => setActiveSection("prestataires")}
  >
    <span>🔧</span>
    <h3>Prestataires</h3>
    <p>{dashboardStats.totalPrestataires}</p>
  </div>

  <div
    className="admin-stat-card clickable"
    onClick={() => setActiveSection("rendezvous")}
  >
    <span>📅</span>
    <h3>Rendez-vous</h3>
    <p>{loadingRdv ? "..." : dashboardStats.totalRendezVous}</p>
  </div>

  <div
    className="admin-stat-card clickable"
    onClick={() => setActiveSection("reclamations")}
  >
    <span>⚠️</span>
    <h3>Réclamations</h3>
    <p>{dashboardStats.totalReclamations}</p>
  </div>

  <div className="admin-stat-card">
    <span>✅</span>
    <h3>Taux acceptation</h3>
    <p>{loadingRdv ? "..." : `${dashboardStats.acceptanceRate}%`}</p>
  </div>
</section>

            <section className="admin-grid">
              <div className="admin-card">
                <h2>📊 Résumé plateforme</h2>
                <div className="admin-list">
                  <div className="mini-metric"><span>RDV actifs</span><strong>{dashboardStats.activeRendezVous}</strong></div>
                  <div className="mini-metric"><span>Historique RDV</span><strong>{dashboardStats.historyRendezVous}</strong></div>
                  <div className="mini-metric"><span>RDV en attente</span><strong>{dashboardStats.pendingRendezVous}</strong></div>
                  <div className="mini-metric"><span>Comptes en attente</span><strong>{dashboardStats.pendingClients}</strong></div>
                </div>
              </div>

              <div className="admin-card">
                <h2>🏆 Spécialité la plus demandée</h2>
                {topSpecialite ? (
                  <div className="highlight-box"><strong>{topSpecialite.name}</strong><span>{topSpecialite.count} rendez-vous</span></div>
                ) : (
                  <p className="empty-text">Aucune donnée suffisante.</p>
                )}
              </div>

              <div className="admin-card">
                <h2>📅 Derniers rendez-vous</h2>
                {loadingRdv ? <p>Chargement...</p> : rendezVous.length === 0 ? <p className="empty-text">Aucun rendez-vous.</p> : (
                  <div className="admin-list">
                    {sortedRendezVous.slice(0, 4).map((rdv) => (
                      <div className="compact-row" key={rdv.id}>
                        <div><strong>RDV #{rdv.id}</strong><span>{rdv.date_rdv ? new Date(rdv.date_rdv).toLocaleString() : "-"}</span></div>
                        <span className={`status-badge ${getStatusClass(rdv.statut)}`}>{rdv.statut || "En attente"}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </>
        )}

        {activeSection === "clients" && (
          <section className="admin-grid two-cols">
            <div className="admin-card">
              <h2>Demandes d'inscription en attente</h2>

              {loadingPendingClients ? (
                <p>Chargement...</p>
              ) : pendingClients.length === 0 ? (
                <p className="empty-text">Aucune demande en attente.</p>
              ) : (
                <div className="admin-list">
                  {pendingClients.map((client) => (
                    <div className="admin-card-item" key={client.id}>
                      <div className="item-topline">
                        <h3>{client.nom} {client.prenom || ""}</h3>
                        <span className="status-badge status-pending">EN_ATTENTE</span>
                      </div>

                      <p><strong>ID :</strong> {client.id}</p>
                      <p><strong>Email :</strong> {client.email}</p>

                      <div className="action-row">
                        <button className="success-btn" onClick={() => handleAcceptClient(client.id)}>
                          Accepter
                        </button>
                        <button className="delete-btn" onClick={() => handleRefuseClient(client.id)}>
                          Refuser
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="admin-card">
              <h2>Ajouter un client</h2>
              <form onSubmit={handleAddClient}>
                <div className="admin-form-grid">
                  <input type="text" name="nom" value={clientForm.nom} onChange={handleClientChange} placeholder="Nom du client" required />
                  <input type="text" name="prenom" value={clientForm.prenom} onChange={handleClientChange} placeholder="Prénom du client" required />
                  <input type="email" name="email" value={clientForm.email} onChange={handleClientChange} placeholder="client@email.com" required />
                </div>
                <input type="password" name="password" value={clientForm.password} onChange={handleClientChange} placeholder="Mot de passe" required />
                <button type="submit" className="primary-btn full">Ajouter le client</button>
              </form>
            </div>

            <div className="admin-card">
              <h2>Liste des clients</h2>
              <input type="text" placeholder="Rechercher un client..." value={searchClient} onChange={(e) => setSearchClient(e.target.value)} />
              {loadingClients ? <p>Chargement...</p> : filteredClients.length === 0 ? <p className="empty-text">Aucun client trouvé.</p> : (
                <div className="admin-list">
                  {filteredClients.map((client) => (
                    <div className="admin-card-item" key={client.id}>
                      <div className="item-topline">
                        <h3>{client.nom} {client.prenom || ""}</h3>
                        <span className={`status-badge ${getStatusClass(client.status)}`}>
                          {client.status || "Client"}
                        </span>
                      </div>
                      <p><strong>ID :</strong> {client.id}</p>
                      <p><strong>Email :</strong> {client.email}</p>
                      <button className="delete-btn" onClick={() => handleDeleteClient(client.id)}>Supprimer</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {activeSection === "prestataires" && (
          <section className="admin-grid two-cols">
            <div className="admin-card">
              <h2>Ajouter un prestataire</h2>
              <form onSubmit={handleAddPrestataire}>
                <div className="admin-form-grid">
                  <input type="text" name="nom" value={prestataireForm.nom} onChange={handlePrestataireChange} placeholder="Nom du prestataire" required />
                  <input type="email" name="email" value={prestataireForm.email} onChange={handlePrestataireChange} placeholder="prestataire@email.com" required />
                  <select name="specialite" value={prestataireForm.specialite} onChange={handlePrestataireChange} required>
                    <option value="">Choisir une spécialité</option>
                    {specialiteOptions.map((specialite) => <option key={specialite} value={specialite}>{specialite}</option>)}
                  </select>
                  <input type="password" name="password" value={prestataireForm.password} onChange={handlePrestataireChange} placeholder="Mot de passe" required />
                </div>
                <button type="submit" className="primary-btn full">Ajouter le prestataire</button>
              </form>
            </div>

            <div className="admin-card">
              <h2>Liste des prestataires</h2>
              <input type="text" placeholder="Rechercher nom, email, spécialité..." value={searchPrestataire} onChange={(e) => setSearchPrestataire(e.target.value)} />
              {loadingPrestataires ? <p>Chargement...</p> : filteredPrestataires.length === 0 ? <p className="empty-text">Aucun prestataire trouvé.</p> : (
                <div className="admin-list">
                  {filteredPrestataires.map((prestataire) => (
                    <div className="admin-card-item" key={prestataire.id}>
                      <h3>{prestataire.nom}</h3>
                      <p><strong>ID :</strong> {prestataire.id}</p>
                      <p><strong>Email :</strong> {prestataire.email}</p>
                      <p><strong>Spécialité :</strong> <span className="status-badge status-done">{prestataire.specialite || "Non définie"}</span></p>
                      <button className="delete-btn" onClick={() => handleDeletePrestataire(prestataire.id)}>Supprimer</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {activeSection === "rendezvous" && (
          <section className="admin-grid">
            <div className="admin-card">
              <div className="section-title-row"><div><h2>Gestion des rendez-vous</h2><p>Suivi global des rendez-vous actifs et historiques.</p></div></div>
              {renderRdvTools()}
              {loadingRdv ? <p>Chargement...</p> : filteredRendezVous.length === 0 ? <p className="empty-text">Aucun rendez-vous trouvé.</p> : (
                <div className="admin-list rdv-list">{filteredRendezVous.map((rdv) => renderRdvCard(rdv))}</div>
              )}
            </div>
          </section>
        )}

        {activeSection === "chatbot" && (
          <section className="admin-grid">
            <div className="admin-card">
              <div className="section-title-row">
                <div>
                  <h2>🤖 Historique des conversations IA</h2>
                  <p>
                    Conversations entre les clients et l’assistant automobile intelligent.
                  </p>
                </div>
              </div>

              {loadingChatbotHistory ? (
                <p>Chargement...</p>
              ) : chatbotHistory.length === 0 ? (
                <p className="empty-text">
                  Aucun historique chatbot disponible.
                </p>
              ) : (
                <div className="admin-list">
                  {chatbotHistory.map((chat) => (
                    <div className="admin-card-item" key={chat.id}>
                      <div className="item-topline">
                        <h3>
                          👤 Client #{chat.client_id}
                        </h3>

                        <span className="status-badge status-done">
                          {chat.confidence || 0}%
                        </span>
                      </div>

                      <p>
                        <strong>🗨️ Message :</strong>{" "}
                        {chat.message_client}
                      </p>

                      <p>
                        <strong>🤖 Réponse IA :</strong>{" "}
                        {chat.reponse_bot}
                      </p>

                      <p>
                        <strong>🔍 Diagnostic :</strong>{" "}
                        {chat.diagnostic || "-"}
                      </p>

                      <p>
                        <strong>📅 Date :</strong>{" "}
                        {chat.created_at
                          ? new Date(chat.created_at).toLocaleString()
                          : "-"}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {activeSection === "reclamations" && (
          <section className="admin-grid">
            <div className="admin-card">
              <div className="section-title-row"><div><h2>Gestion des réclamations</h2><p>Traitez les réclamations des clients et prestataires.</p></div></div>
              <div className="admin-tools">
                <input type="text" placeholder="Rechercher réclamation, auteur, sujet..." value={searchReclamation} onChange={(e) => setSearchReclamation(e.target.value)} />
                <select value={reclamationStatusFilter} onChange={(e) => setReclamationStatusFilter(e.target.value)}>
                  <option value="Tous">Tous les statuts</option>
                  <option value="En attente">En attente</option>
                  <option value="En cours">En cours</option>
                  <option value="Résolue">Résolue</option>
                  <option value="Rejetée">Rejetée</option>
                </select>
              </div>
              {loadingReclamations ? <p>Chargement...</p> : filteredReclamations.length === 0 ? <p className="empty-text">Aucune réclamation.</p> : (
                <div className="admin-list">
                  {filteredReclamations.map((rec) => (
                    <div className="admin-card-item" key={rec.id}>
                      <div className="item-topline"><h3>{rec.sujet}</h3><span className={`status-badge ${getStatusClass(rec.statut)}`}>{rec.statut}</span></div>
                      <p>
  <strong>Auteur :</strong>{" "}
  {rec.auteur_type === "client"
    ? `Client : ${
        clients.find((c) => String(c.id) === String(rec.auteur_id))?.nom ||
        `#${rec.auteur_id}`
      }`
    : `Prestataire : ${
        prestataires.find((p) => String(p.id) === String(rec.auteur_id))?.nom ||
        `#${rec.auteur_id}`
      }`}
</p>

{rec.prestataire_id && (
  <p>
    <strong>Prestataire concerné :</strong>{" "}
    {prestataires.find((p) => String(p.id) === String(rec.prestataire_id))?.nom ||
      `#${rec.prestataire_id}`}
  </p>
)}

{rec.client_id && (
  <p>
    <strong>Client concerné :</strong>{" "}
    {clients.find((c) => String(c.id) === String(rec.client_id))?.nom ||
      `#${rec.client_id}`}
  </p>
)}
                      <p>{rec.description}</p>
                      <textarea rows="3" placeholder="Ajouter une réponse administrateur" value={reponsesAdmin[rec.id] || ""} onChange={(e) => setReponsesAdmin((prev) => ({ ...prev, [rec.id]: e.target.value }))} />
                      <div className="action-row">
                        <button className="secondary-btn" onClick={() => handleUpdateReclamationStatus(rec.id, "En cours")}>En cours</button>
                        <button className="success-btn" onClick={() => handleUpdateReclamationStatus(rec.id, "Résolue")}>Résolue</button>
                        <button className="delete-btn" onClick={() => handleUpdateReclamationStatus(rec.id, "Rejetée")}>Rejetée</button>
                      </div>
                      {rec.reponse_admin && <p><strong>Réponse admin :</strong> {rec.reponse_admin}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}
        {activeSection === "evaluations" && (
  <section className="admin-grid">
    <div className="admin-card">
      <h2>⭐ Gestion des avis</h2>

      {loadingEvaluations ? (
        <p>Chargement...</p>
      ) : evaluations.length === 0 ? (
        <p className="empty-text">Aucun avis disponible.</p>
      ) : (
        <div className="admin-list">
          {evaluations.map((ev) => (
            <div className="admin-card-item" key={ev.id}>
              <div className="item-topline">
                <h3>Client #{ev.client_id}</h3>

                <span className="status-badge status-done">
                  {ev.note}/5 ⭐
                </span>
              </div>

              <p>
                <strong>Prestataire :</strong>{" "}
                {prestataires.find(
                  (p) => String(p.id) === String(ev.prestataire_id)
                )?.nom || `#${ev.prestataire_id}`}
              </p>

              <p>
                <strong>Commentaire :</strong>{" "}
                {ev.commentaire || "Aucun commentaire"}
              </p>

              <button
                className="delete-btn"
                onClick={() => handleDeleteEvaluation(ev.id)}
              >
                Supprimer l'avis
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  </section>
)}
      </main>
    </div>
  );
}

export default AdministrateurDashboard;