import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../utils/api";
import "./clientdash.css";
import logo from "../asset/logo.png";


function PrestataireDashboard() {
  const [evalStats, setEvalStats] = useState({
    moyenne: 0,
    total: 0,
    repartition: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
  });
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));
  const prestataireId = user?.id;

  const [services, setServices] = useState([]);
  const [rendezVous, setRendezVous] = useState([]);
  const [reclamations, setReclamations] = useState([]);
  const [clients, setClients] = useState([]);

  const [activeSection, setActiveSection] = useState("dashboard");
  const [loadingServices, setLoadingServices] = useState(false);
  const [loadingRdv, setLoadingRdv] = useState(false);
  const [loadingReclamations, setLoadingReclamations] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [editingServiceId, setEditingServiceId] = useState(null);
  const [editingReclamationId, setEditingReclamationId] = useState(null);

  const [rdvSearch, setRdvSearch] = useState("");
  const [rdvStatusFilter, setRdvStatusFilter] = useState("Tous");
  const [rdvSort, setRdvSort] = useState("dateAsc");
  const [evaluations, setEvaluations] = useState([]);
  const [moyenne, setMoyenne] = useState(0);
  const [formData, setFormData] = useState({
    titre: "",
    description: "",
    categorie: "",
    prix_min: "",
    prix_max: "",
  });

  const [reclamationForm, setReclamationForm] = useState({
    sujet: "",
    client_id: "",
    description: "",
  });
  const fetchEvalStats = async () => {
    try {
      const res = await axios.get(
       `http://localhost:3000/evaluations/stats/${prestataireId}`
      );
      setEvalStats(res.data);
    } catch (err) {
      console.error("Erreur stats évaluations :", err);
    }
  };
  const fetchEvaluations = async () => {
  try {
    const response = await apiFetch(
      `http://localhost:3000/evaluations/prestataire/${user.id}`
    );

    const data = await response.json();

    if (response.ok) {
      setEvaluations(data);
    }
  } catch (err) {
    console.error(err);
  }
};

  const fetchMoyenne = async () => {
    try {
      const response = await apiFetch(
        `http://localhost:3000/evaluations/prestataire/${user.id}/moyenne`
      );

      const data = await response.json();

      if (response.ok) {
        setMoyenne(data.moyenne);
      }
    } catch (err) {
      console.error(err);
    }
  };
  const getClientLabel = (clientId) => {
    const client = clients.find(
     (c) => String(c.id) === String(clientId)
    );

    if (!client) return null;

    return `${client.nom} ${client.prenom || ""}`;
  };

  const normalize = (value) =>
    String(value || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

  const fetchClients = async () => {
    try {
      const res = await apiFetch("http://localhost:3000/admins/clients");
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Erreur chargement clients.");
      }

      setClients(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Erreur chargement clients.");
    }
  };

  const fetchServices = async () => {
    if (!user?.id) return;

    try {
      setLoadingServices(true);
      setError("");

      const res = await apiFetch(
        `http://localhost:3000/services/prestataire/${user.id}`
      );
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Erreur de chargement des services.");
      }

      setServices(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Erreur de chargement des services.");
    } finally {
      setLoadingServices(false);
    }
  };

  const fetchRdv = async () => {
    if (!user?.id) return;

    try {
      setLoadingRdv(true);
      setError("");

      const res = await apiFetch(
        `http://localhost:3000/rendez-vous/prestataire/${user.id}`
      );
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Erreur de chargement des rendez-vous.");
      }

      setRendezVous(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Erreur de chargement des rendez-vous.");
    } finally {
      setLoadingRdv(false);
    }
  };

  const fetchReclamations = async () => {
    try {
      setLoadingReclamations(true);
      setError("");

      const res = await apiFetch("http://localhost:3000/reclamations/me");
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Erreur de chargement des réclamations.");
      }

      setReclamations(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Erreur de chargement des réclamations.");
    } finally {
      setLoadingReclamations(false);
    }
  };

  useEffect(() => {
    if (!user) {
      navigate("/");
      return;
    }

    fetchServices();
    fetchRdv();
    fetchReclamations();
    fetchClients();
    fetchEvaluations();
    fetchMoyenne();
    fetchEvalStats();
  }, []);

  if (!user) {
    return <div className="loading-page">Chargement...</div>;
  }

  const isHistorique = (rdv) => {
    const statut = normalize(rdv.statut);

    return (
      statut === "accepte" ||
      statut === "termine" ||
      statut === "annule" ||
      statut === "refuse"
    );
  };

  const sortedRdv = [...rendezVous].sort((a, b) => {
    const da = new Date(a.date_rdv);
    const db = new Date(b.date_rdv);
    return rdvSort === "dateDesc" ? db - da : da - db;
  });

  const rdvActifs = sortedRdv.filter((rdv) => {
    const statut = normalize(rdv.statut);
    return statut === "en attente" || statut === "en cours";
  });

  const rdvHistorique = sortedRdv.filter((rdv) => isHistorique(rdv));

  const clientsAvecRdv = clients.filter((client) =>
    rendezVous.some(
      (rdv) => String(rdv.client_id || rdv.client?.id) === String(client.id)
    )
  );

  const reclamationRequiresClient =
    reclamationForm.sujet === "Comportement client" ||
    reclamationForm.sujet === "Retard client" ||
    reclamationForm.sujet === "Annulation abusive" ||
    reclamationForm.sujet === "Problème paiement";

  const filterRdv = (list) => {
    return list.filter((rdv) => {
      const query = normalize(rdvSearch);
      const matchesSearch =
        !query ||
        normalize(rdv.statut).includes(query) ||
        normalize(rdv.motif).includes(query) ||
        normalize(rdv.immatriculation).includes(query) ||
        normalize(rdv.vehicule?.immatriculation).includes(query) ||
        normalize(rdv.vehicule_id).includes(query) ||
        normalize(rdv.id).includes(query);

      const matchesStatus =
        rdvStatusFilter === "Tous" || rdv.statut === rdvStatusFilter;

      return matchesSearch && matchesStatus;
    });
  };

  const filteredRdvActifs = filterRdv(rdvActifs);
  const filteredRdvHistorique = filterRdv(rdvHistorique);

  const tauxAcceptation = rendezVous.length
    ? Math.round(
        (rendezVous.filter((r) =>
          [
            "Accepté",
            "Accepte",
            "Confirmé",
            "Confirme",
            "En cours",
            "Terminé",
            "Termine",
          ].includes(r.statut)
        ).length /
          rendezVous.length) *
          100
      )
    : 0;

  const calendarDays = useMemo(() => {
    const days = [];
    const today = new Date();

    for (let i = -3; i <= 10; i++) {
      const d = new Date();
      d.setDate(today.getDate() + i);

      const key = d.toISOString().slice(0, 10);
      const count = rendezVous.filter((rdv) => {
        if (!rdv.date_rdv) return false;
        return new Date(rdv.date_rdv).toISOString().slice(0, 10) === key;
      }).length;

      let level = "green";
      let label = "Disponible";

      if (d < new Date(today.toISOString().slice(0, 10))) {
        level = "red";
        label = "Date passée";
      } else if (count >= 5) {
        level = "red";
        label = "Très chargé";
      } else if (count >= 2) {
        level = "orange";
        label = "Moyennement chargé";
      }

      days.push({
        key,
        day: d.toLocaleDateString("fr-FR", { weekday: "short" }),
        date: d.toLocaleDateString("fr-FR", {
          day: "2-digit",
          month: "2-digit",
        }),
        count,
        level,
        label,
      });
    }

    return days;
  }, [rendezVous]);

  const resetServiceForm = () => {
    setFormData({
      titre: "",
      description: "",
      categorie: "",
      prix_min: "",
      prix_max: "",
    });
  };

  const resetReclamationForm = () => {
    setReclamationForm({
      sujet: "",
      client_id: "",
      description: "",
    });
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("accessToken");
    navigate("/");
  };

  const handleServiceChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleReclamationChange = (e) => {
    setReclamationForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleAddService = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      const res = await apiFetch("http://localhost:3000/services", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prestataire_id: user.id,
          titre: formData.titre,
          description: formData.description,
          categorie: formData.categorie,
          prix_min: formData.prix_min ? Number(formData.prix_min) : undefined,
          prix_max: formData.prix_max ? Number(formData.prix_max) : undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Erreur lors de l'ajout du service.");
      }

      setSuccess("Service ajouté avec succès.");
      resetServiceForm();
      fetchServices();
    } catch (err) {
      setError(err.message || "Erreur lors de l'ajout du service.");
    }
  };

  const handleStartEditService = (service) => {
    setEditingServiceId(service.id);
    setFormData({
      titre: service.titre || "",
      description: service.description || "",
      categorie: service.categorie || "",
      prix_min: service.prix_min || "",
      prix_max: service.prix_max || "",
    });
    setActiveSection("services");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleUpdateService = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!editingServiceId) return;

    try {
      const res = await apiFetch(
        `http://localhost:3000/services/${editingServiceId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            titre: formData.titre,
            description: formData.description,
            categorie: formData.categorie,
            prix_min: formData.prix_min ? Number(formData.prix_min) : undefined,
            prix_max: formData.prix_max ? Number(formData.prix_max) : undefined,
          }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Erreur lors de la modification.");
      }

      setSuccess("Service modifié avec succès.");
      setEditingServiceId(null);
      resetServiceForm();
      fetchServices();
    } catch (err) {
      setError(err.message || "Erreur lors de la modification du service.");
    }
  };

  const handleCancelEditService = () => {
    setEditingServiceId(null);
    resetServiceForm();
  };

  const handleDeleteService = async (id) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer ce service ?")) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      const res = await apiFetch(`http://localhost:3000/services/${id}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Suppression impossible.");
      }

      setSuccess("Service supprimé avec succès.");
      fetchServices();
    } catch (err) {
      setError(err.message || "Suppression impossible.");
    }
  };

  const updateStatus = async (id, statut) => {
    setError("");
    setSuccess("");

    if (!window.confirm(`Confirmer le changement du statut vers "${statut}" ?`)) {
      return;
    }

    try {
      const response = await apiFetch(`http://localhost:3000/rendez-vous/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ statut }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erreur de mise à jour du statut.");
      }

      setSuccess("Statut du rendez-vous mis à jour.");
      fetchRdv();
    } catch (err) {
      setError(err.message || "Erreur de mise à jour du statut.");
    }
  };

  const handleAddReclamation = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (reclamationRequiresClient && !reclamationForm.client_id) {
      setError("Veuillez sélectionner le client concerné.");
      return;
    }

    try {
      const response = await apiFetch("http://localhost:3000/reclamations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(reclamationForm),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          Array.isArray(data.message)
            ? data.message.join(" ")
            : data.message || "Erreur lors de l'envoi de la réclamation."
        );
      }

      setSuccess("Réclamation envoyée avec succès.");
      resetReclamationForm();
      fetchReclamations();
    } catch (err) {
      setError(err.message || "Erreur lors de l'envoi de la réclamation.");
    }
  };

  const handleStartEditReclamation = (rec) => {
    setEditingReclamationId(rec.id);
    setReclamationForm({
      sujet: rec.sujet || "",
      client_id: rec.client_id || "",
      description: rec.description || "",
    });
    setActiveSection("reclamations");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleUpdateReclamation = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!editingReclamationId) return;

    try {
      const response = await apiFetch(
        `http://localhost:3000/reclamations/${editingReclamationId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(reclamationForm),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erreur modification réclamation.");
      }

      setSuccess("Réclamation modifiée avec succès.");
      setEditingReclamationId(null);
      resetReclamationForm();
      fetchReclamations();
    } catch (err) {
      setError(err.message || "Erreur modification réclamation.");
    }
  };

  const handleCancelEditReclamation = () => {
    setEditingReclamationId(null);
    resetReclamationForm();
  };

  const handleDeleteReclamation = async (id) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer cette réclamation ?")) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      const response = await apiFetch(`http://localhost:3000/reclamations/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erreur suppression réclamation.");
      }

      setSuccess("Réclamation supprimée avec succès.");
      fetchReclamations();
    } catch (err) {
      setError(err.message || "Erreur suppression réclamation.");
    }
  };

  const renderRdvCard = (rdv, showActions = true) => (
    <div className="mini-card rdv-card" key={rdv.id}>
      <div className="rdv-card-header">
        <h3>Rendez-vous #{rdv.id}</h3>
        <span
          className={`badge status-${String(rdv.statut)
            .toLowerCase()
            .replaceAll(" ", "-")}`}
        >
          {rdv.statut}
        </span>
      </div>

      <p>
        <strong>Date :</strong>{" "}
        {rdv.date_rdv ? new Date(rdv.date_rdv).toLocaleString() : "Non définie"}
      </p>

      <p>
        <strong>Client :</strong> {rdv.client?.nom || rdv.client_id || "-"}
      </p>

      <p>
        <strong>Véhicule :</strong>{" "}
        {rdv.vehicule?.immatriculation ||
          rdv.immatriculation ||
          rdv.vehicule_id ||
          "-"}
      </p>

      {rdv.motif && (
        <p>
          <strong>Motif :</strong> {rdv.motif}
        </p>
      )}

      {showActions && (
        <div className="action-row">
          <button className="accept-btn" onClick={() => updateStatus(rdv.id, "Accepté")}>
            Accepter
          </button>

          <button className="encours-btn" onClick={() => updateStatus(rdv.id, "En cours")}>
            En cours
          </button>

          <button className="success-btn" onClick={() => updateStatus(rdv.id, "Terminé")}>
            Terminer
          </button>

          <button className="delete-btn" onClick={() => updateStatus(rdv.id, "Refusé")}>
            Refuser
          </button>
        </div>
      )}
    </div>
  );

  const RvdTools = () => (
    <div className="rdv-tools">
      <input
        value={rdvSearch}
        onChange={(e) => setRdvSearch(e.target.value)}
        placeholder="Rechercher : statut, motif, immatriculation..."
      />

      <select
        value={rdvStatusFilter}
        onChange={(e) => setRdvStatusFilter(e.target.value)}
      >
        <option value="Tous">Tous les statuts</option>
        <option value="En attente">En attente</option>
        <option value="Accepté">Accepté</option>
        <option value="En cours">En cours</option>
        <option value="Terminé">Terminé</option>
        <option value="Annulé">Annulé</option>
        <option value="Refusé">Refusé</option>
      </select>

      <select value={rdvSort} onChange={(e) => setRdvSort(e.target.value)}>
        <option value="dateAsc">Date la plus proche</option>
        <option value="dateDesc">Date la plus récente</option>
      </select>
    </div>
  );
  const getBadge = (moyenne) => {
    if (moyenne >= 4.5) return "🏆 Excellent Prestataire";
    if (moyenne >= 4) return "🥇 Très Bon Prestataire";
    if (moyenne >= 3) return "👍 Bon Prestataire";
    if (moyenne >= 2) return "🙂 Prestataire Correct";
    return "⚠️ Nouveau Prestataire";
  };

  return (
    <div className="client-page">
      <aside className="client-sidebar">
        <div className="sidebar-logo">
            <img src={logo} alt="Logo" className="site-logo" />
            <p>{user?.specialite || "Espace prestataire"}</p>
        </div>
        
        <nav className="sidebar-nav">
          <button className={activeSection === "dashboard" ? "active" : ""} onClick={() => setActiveSection("dashboard")}>🏠 Dashboard</button>
          <button className={activeSection === "services" ? "active" : ""} onClick={() => setActiveSection("services")}>🛠 Mes services</button>
          <button className={activeSection === "rendezvous" ? "active" : ""} onClick={() => setActiveSection("rendezvous")}>📅 RDV actifs</button>
          <button className={activeSection === "historique" ? "active" : ""} onClick={() => setActiveSection("historique")}>🕘 Historique</button>
          <button className={activeSection === "calendrier" ? "active" : ""} onClick={() => setActiveSection("calendrier")}>🗓 Calendrier</button>
          <button className={activeSection === "reclamations" ? "active" : ""} onClick={() => setActiveSection("reclamations")}>⚠️ Réclamations</button>
        </nav>

        <button onClick={handleLogout} className="logout-btn">
          Se déconnecter
        </button>
      </aside>

      <main className="client-main">
        <header className="client-header">
          <div>
            <h1>Bienvenue {user?.nom || "Prestataire"} 👋</h1>
            <p>
              Spécialité : <strong>{user?.specialite || "Non définie"}</strong>
            </p>
            <p>Gérez vos services, rendez-vous et réclamations.</p>
          </div>

          <button className="primary-action" onClick={() => setActiveSection("rendezvous")}>
            Voir mes rendez-vous
          </button>
        </header>

        {(error || success) && (
          <div className="alert-zone">
            {error && <div className="alert error">{error}</div>}
            {success && <div className="alert success">{success}</div>}
          </div>
        )}

        {activeSection === "dashboard" && (
          <>
            <section className="stats-grid">
              <div className="stat-card clickable-card" onClick={() => setActiveSection("services")}>
                <span>🛠</span>
                <h3>Services</h3>
                <p>{services.length}</p>
              </div>
              <div className="stat-card clickable-card">
                <span>⭐</span>
                 <h3>Avis clients</h3>
                 <p>{evalStats.moyenne}/5</p>
                  <small>{evalStats.total} avis</small>
                  <small>{getBadge(evalStats.moyenne)}</small>
              </div>

              <div className="stat-card clickable-card" onClick={() => setActiveSection("rendezvous")}>
                <span>📅</span>
                <h3>RDV actifs</h3>
                <p>{rdvActifs.length}</p>
              </div>

              <div className="stat-card clickable-card" onClick={() => setActiveSection("historique")}>
                <span>🕘</span>
                <h3>Historique</h3>
                <p>{rdvHistorique.length}</p>
              </div>

              <div className="stat-card clickable-card" onClick={() => setActiveSection("calendrier")}>
                <span>✅</span>
                <h3>Taux acceptation</h3>
                <p>{tauxAcceptation}%</p>
              </div>
            </section>

            <section className="dashboard-grid">
              <div className="card">
                <h2>📅 Rendez-vous à traiter</h2>

                {loadingRdv ? (
                  <p>Chargement...</p>
                ) : rdvActifs.length === 0 ? (
                  <p className="empty-text">Aucun rendez-vous actif.</p>
                ) : (
                  <div className="list">
                    {rdvActifs.slice(0, 4).map((rdv) => renderRdvCard(rdv))}
                  </div>
                )}
              </div>

              <div className="card">
                <h2>🗓 Charge des prochains jours</h2>
                <div className="calendar-mini">
                  {calendarDays.slice(3, 10).map((day) => (
                    <div className={`calendar-day ${day.level}`} key={day.key}>
                      <strong>{day.day}</strong>
                      <span>{day.date}</span>
                      <small>{day.count} RDV</small>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}

        {activeSection === "services" && (
          <section className="dashboard-grid two-cols">
            <div className="card service-form-card">
              <h2>{editingServiceId ? "Modifier le service" : "Ajouter un service"}</h2>
              <p className="service-hint">
                Décrivez clairement vos prestations afin d’aider les clients à choisir le bon professionnel.
              </p>

              <form onSubmit={editingServiceId ? handleUpdateService : handleAddService}>
                <div className="form-grid">
                  <div className="input-group">
                    <label>Titre du service</label>
                    <input name="titre" value={formData.titre} onChange={handleServiceChange} />
                  </div>

                  <div className="input-group">
                    <label>Catégorie</label>
                    <input name="categorie" value={formData.categorie} onChange={handleServiceChange} />
                  </div>

                  <div className="input-group">
                    <label>Prix minimum</label>
                    <input name="prix_min" type="number" value={formData.prix_min} onChange={handleServiceChange} />
                  </div>

                  <div className="input-group">
                    <label>Prix maximum</label>
                    <input name="prix_max" type="number" value={formData.prix_max} onChange={handleServiceChange} />
                  </div>
                </div>

                <div className="input-group">
                  <label>Description</label>
                  <textarea name="description" value={formData.description} onChange={handleServiceChange} rows="5" />
                </div>

                <button type="submit" className="submit-btn">
                  {editingServiceId ? "Enregistrer les modifications" : "Ajouter le service"}
                </button>

                {editingServiceId && (
                  <button type="button" className="cancel-btn" onClick={handleCancelEditService}>
                    Annuler la modification
                  </button>
                )}
              </form>
            </div>

            <div className="card service-list-card">
              <h2>Mes services</h2>
              <p className="service-hint">
                Retrouvez ici les prestations que vous proposez aux clients.
              </p>

              {loadingServices ? (
                <p>Chargement...</p>
              ) : services.length === 0 ? (
                <div className="empty-service">
                  <strong>Aucun service ajouté</strong>
                  <span>Ajoutez vos prestations pour apparaître comme prestataire disponible.</span>
                </div>
              ) : (
                <div className="list">
                  {services.map((service) => (
                    <div key={service.id} className="service-card">
                      <div className="service-top">
                        <div className="service-icon-title">
                          <div className="service-icon">🛠</div>
                          <div>
                            <h3>{service.titre}</h3>
                            <span className="service-category">
                              {service.categorie || user?.specialite || "Service automobile"}
                            </span>
                          </div>
                        </div>

                        <div className="service-price">
                          {service.prix_min || 0} - {service.prix_max || 0} TND
                        </div>
                      </div>

                      <p className="service-description">
                        {service.description || "Aucune description disponible."}
                      </p>

                      <div className="action-row">
                        <button className="edit-btn" onClick={() => handleStartEditService(service)}>
                          Modifier
                        </button>

                        <button className="delete-btn" onClick={() => handleDeleteService(service.id)}>
                          Supprimer
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {activeSection === "rendezvous" && (
          <section className="dashboard-grid">
            <div className="card">
              <h2>📅 Rendez-vous actifs</h2>
              <RvdTools />

              {loadingRdv ? (
                <p>Chargement...</p>
              ) : filteredRdvActifs.length === 0 ? (
                <p className="empty-text">Aucun rendez-vous actif.</p>
              ) : (
                <div className="list">
                  {filteredRdvActifs.map((rdv) => renderRdvCard(rdv))}
                </div>
              )}
            </div>
          </section>
        )}

        {activeSection === "historique" && (
          <section className="dashboard-grid">
            <div className="card">
            <h2>🕘 Historique des rendez-vous</h2>

             <div className="rdv-tools">
             <input
                value={rdvSearch}
                onChange={(e) => setRdvSearch(e.target.value)}
               placeholder="Rechercher : statut, motif, immatriculation..."
              />

              <select
                value={rdvStatusFilter}
                onChange={(e) => setRdvStatusFilter(e.target.value)}
              >
                <option value="Tous">Tous les statuts</option>
                <option value="Accepté">Accepté</option>
                <option value="Terminé">Terminé</option>
                <option value="Annulé">Annulé</option>
                <option value="Refusé">Refusé</option>
              </select>

        <select value={rdvSort} onChange={(e) => setRdvSort(e.target.value)}>
          <option value="dateAsc">Date la plus proche</option>
          <option value="dateDesc">Date la plus récente</option>
        </select>
      </div>

      {loadingRdv ? (
        <p>Chargement...</p>
      ) : filteredRdvHistorique.length === 0 ? (
        <p className="empty-text">Aucun rendez-vous dans l’historique.</p>
      ) : (
        <div className="list">
          {filteredRdvHistorique.map((rdv) => renderRdvCard(rdv, false))}
        </div>
      )}
    </div>
  </section>
)}

        {activeSection === "calendrier" && (
          <section className="dashboard-grid">
            <div className="card">
              <h2>🗓 Calendrier de charge</h2>
              <p className="card-subtitle">
                Rouge : date passée ou journée très chargée — Orange : charge moyenne — Vert : disponible.
              </p>

              <div className="calendar-grid">
                {calendarDays.map((day) => (
                  <div className={`calendar-day ${day.level}`} key={day.key}>
                    <strong>{day.day}</strong>
                    <span>{day.date}</span>
                    <small>{day.count} RDV</small>
                    <em>{day.label}</em>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {activeSection === "reclamations" && (
          <section className="dashboard-grid two-cols">
            <div className="card">
              <h2>{editingReclamationId ? "Modifier la réclamation" : "Envoyer une réclamation"}</h2>

              <form onSubmit={editingReclamationId ? handleUpdateReclamation : handleAddReclamation}>
                <div className="input-group">
                  <label>Motif</label>
                  <select name="sujet" value={reclamationForm.sujet} onChange={handleReclamationChange}>
                    <option value="">Sélectionner un motif</option>
                    <option value="Comportement client">Comportement client</option>
                    <option value="Retard client">Retard client</option>
                    <option value="Annulation abusive">Annulation abusive</option>
                    <option value="Problème paiement">Problème paiement</option>
                    <option value="Bug plateforme">Bug plateforme</option>
                    <option value="Lenteur plateforme">Lenteur plateforme</option>
                    <option value="Autre">Autre</option>
                  </select>
                </div>

                {reclamationRequiresClient && (
                  <div className="input-group">
                    <label>Client concerné</label>
                    <select name="client_id" value={reclamationForm.client_id} onChange={handleReclamationChange}>
                      <option value="">Sélectionner un client</option>
                      {clientsAvecRdv.map((client) => (
                        <option key={client.id} value={client.id}>
                          {client.nom} {client.prenom || ""}
                        </option>
                      ))}
                    </select>

                    {clientsAvecRdv.length === 0 && (
                      <small className="form-help-text">
                        Aucun client disponible : vous devez avoir au moins un rendez-vous avec un client pour envoyer ce type de réclamation.
                      </small>
                    )}
                  </div>
                )}

                <div className="input-group">
                  <label>Description</label>
                  <textarea name="description" value={reclamationForm.description} onChange={handleReclamationChange} rows="5" />
                </div>

                <button type="submit" className="submit-btn">
                  {editingReclamationId ? "Enregistrer les modifications" : "Envoyer"}
                </button>

                {editingReclamationId && (
                  <button type="button" className="cancel-btn" onClick={handleCancelEditReclamation}>
                    Annuler la modification
                  </button>
                )}
              </form>
            </div>

            <div className="card">
              <h2>Mes réclamations</h2>

              {loadingReclamations ? (
                <p>Chargement...</p>
              ) : reclamations.length === 0 ? (
                <p className="empty-text">Aucune réclamation.</p>
              ) : (
                <div className="list">
                  {reclamations.map((rec) => (
                    <div key={rec.id} className="mini-card">
                      <h3>{rec.sujet}</h3>
                      <p>{rec.description}</p>
                      {rec.client_id && (
                        <p>
                          <strong>Client :</strong>{" "}
                          {getClientLabel(rec.client_id) || `#${rec.client_id}`}
                        </p>
                      )}
                      <p><strong>Statut :</strong> <span className="badge">{rec.statut}</span></p>

                      {rec.reponse_admin && <p><strong>Réponse admin :</strong> {rec.reponse_admin}</p>}

                      <div className="action-row">
                        <button className="edit-btn" onClick={() => handleStartEditReclamation(rec)}>Modifier</button>
                        <button className="delete-btn" onClick={() => handleDeleteReclamation(rec.id)}>Supprimer</button>
                      </div>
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

export default PrestataireDashboard;
