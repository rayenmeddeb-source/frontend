import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../utils/api";
import "./clientdash.css";
import logo from "../asset/logo.png";
function ClientDashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const [vehicules, setVehicules] = useState([]);
  const [prestataires, setPrestataires] = useState([]);
  const [rendezVous, setRendezVous] = useState([]); // RDV du client connecté
  const [allRendezVous, setAllRendezVous] = useState([]); // Tous les RDV pour calculer la disponibilité des prestataires
  const [reclamations, setReclamations] = useState([]);

  const [loadingVehicules, setLoadingVehicules] = useState(false);
  const [loadingPrestataires, setLoadingPrestataires] = useState(false);
  const [loadingRdv, setLoadingRdv] = useState(false);
  const [loadingReclamations, setLoadingReclamations] = useState(false);

  const [activeSection, setActiveSection] = useState("dashboard");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [editingVehiculeId, setEditingVehiculeId] = useState(null);
  const [editingReclamationId, setEditingReclamationId] = useState(null);

  const [formData, setFormData] = useState({
    marque: "",
    modele: "",
    annee: "",
    immatriculation: "",
    carburant: "",
  });

  const [rdvForm, setRdvForm] = useState({
    prestataire_id: "",
    vehicule_id: "",
    date_rdv: "",
    motif: "",
    specialite: "",
  });

  const [reclamationForm, setReclamationForm] = useState({
    sujet: "",
    prestataire_id: "",
    description: "",
  });

  const [chatbotPrompt, setChatbotPrompt] = useState("");
  const [chatbotResult, setChatbotResult] = useState(null);
  const [loadingChatbot, setLoadingChatbot] = useState(false);

  const getMinDateTime = () => {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 16);
  };

  const fetchVehicules = async () => {
    if (!user?.id) return;

    try {
      setLoadingVehicules(true);
      setError("");

      const response = await apiFetch(
        `http://localhost:3000/vehicules/client/${user.id}`
      );
      const data = await response.json();

      if (!response.ok) throw new Error(data.message || "Erreur véhicules.");
      setVehicules(data);
    } catch (err) {
      setError(err.message || "Erreur véhicules.");
    } finally {
      setLoadingVehicules(false);
    }
  };

  const fetchPrestataires = async () => {
    try {
      setLoadingPrestataires(true);

      const response = await apiFetch("http://localhost:3000/admins/prestataires");
      const data = await response.json();

      if (!response.ok) throw new Error(data.message || "Erreur prestataires.");
      setPrestataires(data);
    } catch (err) {
      setError(err.message || "Erreur prestataires.");
    } finally {
      setLoadingPrestataires(false);
    }
  };

  const fetchRdv = async () => {
    if (!user?.id) return;

    try {
      setLoadingRdv(true);

      const response = await apiFetch(
        `http://localhost:3000/rendez-vous/client/${user.id}`
      );
      const data = await response.json();

      if (!response.ok) throw new Error(data.message || "Erreur rendez-vous.");
      setRendezVous(data);
    } catch (err) {
      setError(err.message || "Erreur rendez-vous.");
    } finally {
      setLoadingRdv(false);
    }
  };

  const fetchAllRdv = async () => {
    try {
      const response = await apiFetch("http://localhost:3000/rendez-vous");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erreur lors du chargement des disponibilités.");
      }

      setAllRendezVous(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Erreur disponibilité prestataire :", err);
      setAllRendezVous([]);
    }
  };

  const fetchReclamations = async () => {
    try {
      setLoadingReclamations(true);

      const response = await apiFetch("http://localhost:3000/reclamations/me");
      const data = await response.json();

      if (!response.ok) throw new Error(data.message || "Erreur réclamations.");
      setReclamations(data);
    } catch (err) {
      setError(err.message || "Erreur réclamations.");
    } finally {
      setLoadingReclamations(false);
    }
  };

  useEffect(() => {
    if (!user) {
      navigate("/");
      return;
    }

    fetchVehicules();
    fetchPrestataires();
    fetchRdv();
    fetchAllRdv();
    fetchReclamations();
  }, []);

  if (!user) return <div className="loading-page">Chargement...</div>;

  const vehicleHealth = Math.max(
    20,
    100 -
      (reclamations.length * 10 +
        (chatbotResult?.gravite === "élevée" ? 30 : 0) +
        (chatbotResult?.gravite === "moyenne" ? 15 : 0))
  );

  const normalizeStatus = (value) =>
    String(value || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

  const sortedRdv = [...rendezVous].sort(
    (a, b) => new Date(a.date_rdv) - new Date(b.date_rdv)
  );

  const isClientHistorique = (rdv) => {
    const statut = normalizeStatus(rdv.statut);

    return (
      statut === "termine" ||
      statut === "annule" ||
      statut === "refuse"
    );
  };


  const clientRdvActifs = sortedRdv.filter(
    (rdv) => !isClientHistorique(rdv)
  );

  const clientRdvHistorique = sortedRdv.filter((rdv) =>
    isClientHistorique(rdv)
  );

  const upcomingRdv = clientRdvActifs.filter(
    (rdv) => new Date(rdv.date_rdv) >= new Date()
  );

  const specialites = [...new Set(prestataires.map((p) => p.specialite).filter(Boolean))];

  const filteredPrestataires = prestataires.filter(
    (p) => !rdvForm.specialite || p.specialite === rdvForm.specialite
  );

  const selectedPrestataire = prestataires.find(
    (p) => String(p.id) === String(rdvForm.prestataire_id)
  );

  const prestatairesAvecRdv = prestataires.filter((prestataire) =>
    rendezVous.some(
      (rdv) =>
        String(rdv.prestataire_id || rdv.prestataire?.id) ===
        String(prestataire.id)
    )
  );

  const reclamationRequiresPrestataire =
    reclamationForm.sujet === "Mauvaise prestation" ||
    reclamationForm.sujet === "Retard rendez-vous";
  const getPrestataireLabel = (prestataireId) => {
    const prestataire = prestataires.find(
      (p) => String(p.id) === String(prestataireId)
      );

    if (!prestataire) return null;

    return `${prestataire.nom} - ${prestataire.specialite || "Prestataire"}`;
    };

  const selectedDayInfo = useMemo(() => {
    if (!rdvForm.date_rdv) return null;

    const selectedDate = new Date(rdvForm.date_rdv);
    const selectedKey = selectedDate.toISOString().slice(0, 10);
    const todayKey = new Date().toISOString().slice(0, 10);

    const count = allRendezVous.filter((rdv) => {
      if (!rdv.date_rdv) return false;

      const sameDay = new Date(rdv.date_rdv).toISOString().slice(0, 10) === selectedKey;
      const samePrestataire =
        !rdvForm.prestataire_id ||
        String(rdv.prestataire_id || rdv.prestataire?.id) === String(rdvForm.prestataire_id);

      const active =
        rdv.statut !== "Annulé" &&
        rdv.statut !== "Annule" &&
        rdv.statut !== "Terminé" &&
        rdv.statut !== "Termine" &&
        rdv.statut !== "Refusé" &&
        rdv.statut !== "Refuse";

      return sameDay && samePrestataire && active;
    }).length;

    if (selectedKey < todayKey) {
      return {
        level: "red",
        label: "Date passée",
        message: "Cette date est passée. Veuillez choisir une date future.",
        count,
      };
    }

    if (count >= 5) {
      return {
        level: "red",
        label: "Très chargé",
        message: "Ce prestataire semble très chargé ce jour-là.",
        count,
      };
    }

    if (count >= 2) {
      return {
        level: "orange",
        label: "Moyennement chargé",
        message: "Ce jour est moyennement chargé. Choisissez un horaire avec attention.",
        count,
      };
    }

    return {
      level: "green",
      label: "Disponible",
      message: "Cette date semble disponible pour une réservation.",
      count,
    };
  }, [rdvForm.date_rdv, rdvForm.prestataire_id, allRendezVous]);

  const clientCalendarDays = useMemo(() => {
    const days = [];
    const today = new Date();
    const todayKey = today.toISOString().slice(0, 10);

    for (let i = -3; i < 10; i++) {
      const d = new Date();
      d.setDate(today.getDate() + i);

      const key = d.toISOString().slice(0, 10);
      const isPast = key < todayKey;

      const count = allRendezVous.filter((rdv) => {
        if (!rdv.date_rdv) return false;

        const sameDay =
          new Date(rdv.date_rdv).toISOString().slice(0, 10) === key;

        const samePrestataire =
          !rdvForm.prestataire_id ||
          String(rdv.prestataire_id || rdv.prestataire?.id) ===
            String(rdvForm.prestataire_id);

        const active =
          rdv.statut !== "Annulé" &&
          rdv.statut !== "Annule" &&
          rdv.statut !== "Terminé" &&
          rdv.statut !== "Termine" &&
          rdv.statut !== "Refusé" &&
          rdv.statut !== "Refuse";

        return sameDay && samePrestataire && active;
      }).length;

      let level = "green";
      let label = "Disponible";

      if (isPast) {
        level = "disabled";
        label = "Date passée";
      } else if (count >= 5) {
        level = "red";
        label = "Très chargé";
      } else if (count >= 2) {
        level = "orange";
        label = "Moyen";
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
        disabled: isPast,
      });
    }

    return days;
  }, [allRendezVous, rdvForm.prestataire_id]);

  const resetVehiculeForm = () => {
    setFormData({
      marque: "",
      modele: "",
      annee: "",
      immatriculation: "",
      carburant: "",
    });
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("accessToken");
    navigate("/");
  };

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleRdvChange = (e) => {
    setRdvForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
      ...(e.target.name === "specialite" ? { prestataire_id: "" } : {}),
    }));
  };

  const handleReclamationChange = (e) => {
    setReclamationForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleAddVehicule = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      const response = await apiFetch("http://localhost:3000/vehicules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          client_id: user.id,
          marque: formData.marque,
          modele: formData.modele,
          annee: Number(formData.annee),
          immatriculation: formData.immatriculation,
          carburant: formData.carburant,
        }),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message || "Erreur ajout véhicule.");

      setSuccess("Véhicule ajouté avec succès.");
      resetVehiculeForm();
      fetchVehicules();
    } catch (err) {
      setError(err.message || "Erreur ajout véhicule.");
    }
  };

  const handleStartEditVehicule = (v) => {
    setEditingVehiculeId(v.id);
    setFormData({
      marque: v.marque || "",
      modele: v.modele || "",
      annee: v.annee || "",
      immatriculation: v.immatriculation || "",
      carburant: v.carburant || "",
    });
    setActiveSection("vehicules");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleUpdateVehicule = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!editingVehiculeId) return;

    try {
      const response = await apiFetch(
        `http://localhost:3000/vehicules/${editingVehiculeId}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            marque: formData.marque,
            modele: formData.modele,
            annee: Number(formData.annee),
            immatriculation: formData.immatriculation,
            carburant: formData.carburant,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) throw new Error(data.message || "Erreur modification véhicule.");

      setSuccess("Véhicule modifié avec succès.");
      setEditingVehiculeId(null);
      resetVehiculeForm();
      fetchVehicules();
    } catch (err) {
      setError(err.message || "Erreur modification véhicule.");
    }
  };

  const handleCancelEditVehicule = () => {
    setEditingVehiculeId(null);
    resetVehiculeForm();
  };

  const handleDeleteVehicule = async (id) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer ce véhicule ?")) return;

    setError("");
    setSuccess("");

    try {
      const response = await apiFetch(`http://localhost:3000/vehicules/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message || "Erreur suppression.");

      setSuccess("Véhicule supprimé avec succès.");
      fetchVehicules();
    } catch (err) {
      setError(err.message || "Erreur suppression véhicule.");
    }
  };

  const handleAddRdv = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!rdvForm.prestataire_id || !rdvForm.vehicule_id || !rdvForm.date_rdv) {
      setError("Veuillez choisir un prestataire, un véhicule et une date.");
      return;
    }

    if (new Date(rdvForm.date_rdv) < new Date()) {
      setError("Impossible de réserver un rendez-vous dans une date ou une heure passée.");
      return;
    }

    if (selectedDayInfo?.level === "red") {
      setError("Ce jour est indisponible ou très chargé. Veuillez choisir une autre date.");
      return;
    }

    if (!window.confirm("Confirmer la création de ce rendez-vous ?")) return;

    try {
      const response = await apiFetch("http://localhost:3000/rendez-vous", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          client_id: user.id,
          prestataire_id: Number(rdvForm.prestataire_id),
          vehicule_id: Number(rdvForm.vehicule_id),
          date_rdv: rdvForm.date_rdv,
          motif: rdvForm.motif,
        }),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message || "Erreur réservation.");

      setSuccess("Rendez-vous créé avec succès.");
      setRdvForm({
        prestataire_id: "",
        vehicule_id: "",
        date_rdv: "",
        motif: "",
        specialite: "",
      });

      fetchRdv();
      fetchAllRdv();
    } catch (err) {
      setError(err.message || "Erreur réservation.");
    }
  };

  const handleCancelRdv = async (id) => {
    if (!window.confirm("Êtes-vous sûr de vouloir annuler ce rendez-vous ?")) return;

    setError("");
    setSuccess("");

    try {
      const response = await apiFetch(`http://localhost:3000/rendez-vous/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ statut: "Annulé" }),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message || "Erreur annulation.");

      setSuccess("Rendez-vous annulé avec succès.");
      fetchRdv();
      fetchAllRdv();
    } catch (err) {
      setError(err.message || "Erreur annulation rendez-vous.");
    }
  };

  const handleAddReclamation = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (reclamationRequiresPrestataire && !reclamationForm.prestataire_id) {
      setError("Veuillez sélectionner le prestataire concerné.");
      return;
    }

    try {
      const response = await apiFetch("http://localhost:3000/reclamations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reclamationForm),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          Array.isArray(data.message)
            ? data.message.join(" ")
            : data.message || "Erreur envoi réclamation."
        );
      }

      setSuccess("Réclamation envoyée avec succès.");
      setReclamationForm({
        sujet: "",
        prestataire_id: "",
        description: "",
      });
      fetchReclamations();
    } catch (err) {
      setError(err.message || "Erreur envoi réclamation.");
    }
  };

  const handleStartEditReclamation = (rec) => {
    setEditingReclamationId(rec.id);
    setReclamationForm({
      sujet: rec.sujet || "",
      prestataire_id: rec.prestataire_id || "",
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
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(reclamationForm),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erreur modification réclamation.");
      }

      setSuccess("Réclamation modifiée avec succès.");
      setEditingReclamationId(null);
      setReclamationForm({ sujet: "", description: "" });
      fetchReclamations();
    } catch (err) {
      setError(err.message || "Erreur modification réclamation.");
    }
  };

  const handleCancelEditReclamation = () => {
    setEditingReclamationId(null);
    setReclamationForm({
      sujet: "",
      prestataire_id: "",
      description: "",
    });
  };

  const handleDeleteReclamation = async (id) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer cette réclamation ?")) return;

    setError("");
    setSuccess("");

    try {
      const response = await apiFetch(`http://localhost:3000/reclamations/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message || "Erreur suppression.");

      setSuccess("Réclamation supprimée avec succès.");
      fetchReclamations();
    } catch (err) {
      setError(err.message || "Erreur suppression réclamation.");
    }
  };

  const handleChatbotAnalyse = async (e) => {
    e.preventDefault();
    setError("");

    if (!chatbotPrompt || chatbotPrompt.trim().length < 3) {
      setError("Décrivez votre panne en quelques mots.");
      return;
    }

    try {
      setLoadingChatbot(true);

      const response = await apiFetch("http://localhost:3000/pannes/analyser", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: chatbotPrompt }),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message || "Erreur chatbot.");

      setChatbotResult(data);

      if (data.specialite) {
        setRdvForm((prev) => ({
          ...prev,
          specialite: data.specialite,
          prestataire_id: "",
        }));
        setSuccess(`Spécialité recommandée : ${data.specialite}`);
      }
    } catch (err) {
      setError(err.message || "Erreur chatbot.");
    } finally {
      setLoadingChatbot(false);
    }
  };

  return (
    <div className="client-page">
      <aside className="client-sidebar">
        <div className="sidebar-logo">
           <img src={logo} alt="Logo" className="site-logo" />
           <p>Espace client</p>
        </div>

        <nav className="sidebar-nav">
          <button className={activeSection === "dashboard" ? "active" : ""} onClick={() => setActiveSection("dashboard")}>🏠 Dashboard</button>
          <button className={activeSection === "vehicules" ? "active" : ""} onClick={() => setActiveSection("vehicules")}>🚘 Mes véhicules</button>
          <button className={activeSection === "rendezvous" ? "active" : ""} onClick={() => setActiveSection("rendezvous")}>📅 Rendez-vous</button>
          <button className={activeSection === "reclamations" ? "active" : ""} onClick={() => setActiveSection("reclamations")}>⚠️ Réclamations</button>
        </nav>

        <button onClick={handleLogout} className="logout-btn">
          Se déconnecter
        </button>
      </aside>

      <main className="client-main">
        <header className="client-header">
          <div>
            <h1>Bienvenue {user?.nom || "Client"} 👋</h1>
            <p>Gérez vos véhicules, rendez-vous, diagnostics et réclamations.</p>
          </div>

          <button className="primary-action" onClick={() => setActiveSection("rendezvous")}>
            Prendre rendez-vous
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
              <div className="stat-card clickable-card" onClick={() => setActiveSection("vehicules")}> 
                <span>🚘</span>
                <h3>Véhicules</h3>
                <p>{vehicules.length}</p>
              </div>

              <div className="stat-card clickable-card" onClick={() => setActiveSection("rendezvous")}> 
                <span>📅</span>
                <h3>Rendez-vous actifs</h3>
                <p>{upcomingRdv.length}</p>
              </div>

              <div className="stat-card clickable-card" onClick={() => navigate("/chatbot")}> 
                <span>🤖</span>
                <h3>Assistant IA</h3>
                <p>Ouvrir</p>
              </div>

              <div className="stat-card clickable-card" onClick={() => setActiveSection("reclamations")}> 
                <span>⚠️</span>
                <h3>Réclamations</h3>
                <p>{reclamations.length}</p>
              </div>
            </section>

            <section className="technical-grid">
              <div className="card health-card">
                <h2>🧠 Santé technique du véhicule</h2>
                <div className="health-circle"><span>{vehicleHealth}%</span></div>
                <p className="health-status">
                  {vehicleHealth > 70 ? "✅ Bon état général" : vehicleHealth > 40 ? "⚠️ À surveiller" : "❌ Risque élevé"}
                </p>
                <p className="health-note">Score calculé selon les diagnostics, réclamations et gravité détectée.</p>
              </div>
            </section>

            <section className="dashboard-grid">
              <div className="ai-floating-card">
                <button
                  type="button"
                  className="ai-robot-button"
                  onClick={() => navigate("/chatbot")}
                  title="Ouvrir l’assistant IA"
                >
                  🤖
                </button>

                <div>
                  <h2>Assistant IA</h2>
                  <p>Diagnostic automobile intelligent</p>
                </div>
              </div>

              <div className="card">
                <h2>📌 Activité récente</h2>
                <ul className="timeline">
                  {chatbotResult && <li>🤖 Diagnostic effectué</li>}
                  {upcomingRdv.length > 0 && <li>📅 Rendez-vous actif</li>}
                  {reclamations.length > 0 && <li>⚠️ Réclamation envoyée</li>}
                  {vehicules.length > 0 && <li>🚘 Véhicule ajouté</li>}
                  {!chatbotResult && upcomingRdv.length === 0 && reclamations.length === 0 && vehicules.length === 0 && <li>Aucune activité récente.</li>}
                </ul>
              </div>

              <div className="card">
                <h2>📅 Prochains rendez-vous</h2>
                {loadingRdv ? (
                  <p>Chargement...</p>
                ) : upcomingRdv.length === 0 ? (
                  <p className="empty-text">Aucun rendez-vous actif.</p>
                ) : (
                  <div className="list">
                    {upcomingRdv.slice(0, 3).map((rdv) => (
                      <div className="mini-card" key={rdv.id}>
                        <p><strong>Date :</strong> {new Date(rdv.date_rdv).toLocaleString()}</p>
                        <p><strong>Statut :</strong> <span className="badge">{rdv.statut}</span></p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </>
        )}

        {activeSection === "vehicules" && (
          <section className="dashboard-grid two-cols">
            <div className="card">
              <h2>{editingVehiculeId ? "Modifier le véhicule" : "Ajouter un véhicule"}</h2>

              <form onSubmit={editingVehiculeId ? handleUpdateVehicule : handleAddVehicule}>
                <div className="form-grid">
                  <div className="input-group">
                    <label>Marque</label>
                    <input name="marque" value={formData.marque} onChange={handleChange} />
                  </div>

                  <div className="input-group">
                    <label>Modèle</label>
                    <input name="modele" value={formData.modele} onChange={handleChange} />
                  </div>

                  <div className="input-group">
                    <label>Année</label>
                    <input type="number" name="annee" value={formData.annee} onChange={handleChange} />
                  </div>

                  <div className="input-group">
                    <label>Immatriculation</label>
                    <input name="immatriculation" value={formData.immatriculation} onChange={handleChange} />
                  </div>

                  <div className="input-group">
                    <label>Carburant</label>
                    <select name="carburant" value={formData.carburant} onChange={handleChange}>
                      <option value="">Sélectionner</option>
                      <option value="Essence">Essence</option>
                      <option value="Diesel">Diesel</option>
                      <option value="Hybride">Hybride</option>
                      <option value="Électrique">Électrique</option>
                      <option value="GPL">GPL</option>
                    </select>
                  </div>
                </div>

                <button type="submit" className="submit-btn">
                  {editingVehiculeId ? "Enregistrer les modifications" : "Ajouter"}
                </button>

                {editingVehiculeId && (
                  <button type="button" className="cancel-btn" onClick={handleCancelEditVehicule}>
                    Annuler la modification
                  </button>
                )}
              </form>
            </div>

            <div className="card">
              <h2>Mes véhicules</h2>
              {loadingVehicules ? <p>Chargement...</p> : vehicules.length === 0 ? (
                <p className="empty-text">Aucun véhicule.</p>
              ) : (
                <div className="list">
                  {vehicules.map((v) => (
                    <div className="mini-card vehicle" key={v.id}>
                      <h3>{v.marque} {v.modele}</h3>
                      <p><strong>Immatriculation :</strong> {v.immatriculation}</p>
                      <p><strong>Année :</strong> {v.annee}</p>
                      <p><strong>Carburant :</strong> {v.carburant}</p>

                      <div className="action-row">
                        <button className="edit-btn" onClick={() => handleStartEditVehicule(v)}>Modifier</button>
                        <button className="delete-btn" onClick={() => handleDeleteVehicule(v.id)}>Supprimer</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {activeSection === "rendezvous" && (
          <section className="dashboard-grid two-cols">
            <div className="card rdv-form-card">
              <h2>Prendre un rendez-vous</h2>
              <p className="card-subtitle">Choisissez une spécialité, un prestataire, votre véhicule et la date souhaitée.</p>

              {vehicules.length === 0 && (
                <div className="alert error">Vous devez ajouter un véhicule avant de réserver un rendez-vous.</div>
              )}

              <form onSubmit={handleAddRdv}>
                <div className="form-grid">
                  <select name="specialite" value={rdvForm.specialite} onChange={handleRdvChange}>
                    <option value="">Toutes les spécialités</option>
                    {specialites.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>

                  <select name="prestataire_id" value={rdvForm.prestataire_id} onChange={handleRdvChange} disabled={loadingPrestataires}>
                    <option value="">{loadingPrestataires ? "Chargement..." : "Choisir un prestataire"}</option>
                    {filteredPrestataires.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.nom} - {p.specialite || "Spécialité non définie"}
                      </option>
                    ))}
                  </select>

                  <select name="vehicule_id" value={rdvForm.vehicule_id} onChange={handleRdvChange}>
                    <option value="">Choisir un véhicule</option>
                    {vehicules.map((v) => (
                      <option key={v.id} value={v.id}>{v.marque} {v.modele} - {v.immatriculation}</option>
                    ))}
                  </select>

                  <input
                    type="datetime-local"
                    name="date_rdv"
                    value={rdvForm.date_rdv}
                    onChange={handleRdvChange}
                    min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16)}
                    required
                  />
                </div>

                {selectedDayInfo && (
                  <div className={`availability-box ${selectedDayInfo.level}`}>
                    <strong>{selectedDayInfo.label}</strong>
                    <span>{selectedDayInfo.message}</span>
                    <small>{selectedDayInfo.count} rendez-vous déjà planifié(s) ce jour-là.</small>
                  </div>
                )}

                <textarea name="motif" value={rdvForm.motif} onChange={handleRdvChange} rows="4" placeholder="Motif du rendez-vous..." />

                <button type="submit" className="submit-btn" disabled={vehicules.length === 0}>
                  Confirmer le rendez-vous
                </button>
              </form>
            </div>

            <div className="card">
              <h2>🗓 Disponibilité du prestataire</h2>
              <p className="card-subtitle">
                {selectedPrestataire
                  ? `Charge de ${selectedPrestataire.nom} (${selectedPrestataire.specialite || "spécialité non définie"})`
                  : "Choisissez un prestataire pour voir sa disponibilité."}
              </p>

              <div className="calendar-grid">
  {clientCalendarDays.map((day) => (
    <button
      type="button"
      className={`calendar-day ${day.level} ${
        day.disabled ? "disabled" : "clickable"
      }`}
      key={day.key}
      disabled={day.disabled}
      onClick={() => {
        if (day.disabled) return;

        setRdvForm((prev) => ({
          ...prev,
          date_rdv: `${day.key}T09:00`,
        }));
      }}
    >
      <strong>{day.day}</strong>
      <span>{day.date}</span>
      <small>{day.count} RDV</small>
      <em>{day.label}</em>
    </button>
  ))}
</div>

              <div className="calendar-legend">
                <span><i className="legend-green"></i> Disponible</span>
                <span><i className="legend-orange"></i> Moyen</span>
                <span><i className="legend-red"></i> Très chargé</span>
              </div>
            </div>

            <div className="card">
              <h2>Mes rendez-vous</h2>
              <div className="card">
  <h2>⭐ Évaluer un prestataire</h2>

  {clientRdvHistorique.length === 0 ? (
    <p className="empty-text">
      Aucun rendez-vous terminé à évaluer.
    </p>
  ) : (
    <div className="list">
      {clientRdvHistorique.map((rdv) => (
        <div className="mini-card" key={rdv.id}>
          <h3>
            {rdv.prestataire?.nom || "Prestataire"}
          </h3>

          <p>
            <strong>Date :</strong>{" "}
            {new Date(rdv.date_rdv).toLocaleString()}
          </p>

          <button
            className="submit-btn"
            onClick={() => navigate(`/evaluations?prestataire_id=${rdv.prestataire_id || rdv.prestataire?.id}`)
}
          >
            Donner un avis
          </button>
        </div>
      ))}
    </div>
  )}
</div>
              {loadingRdv ? <p>Chargement...</p> : clientRdvActifs.length === 0 ? (
                <p className="empty-text">Aucun rendez-vous.</p>
              ) : (
                <div className="list">
                  {clientRdvActifs.map((rdv) => (
                    <div className="mini-card rdv-card" key={rdv.id}>
                      <div className="rdv-card-header">
                        <h3>Rendez-vous #{rdv.id}</h3>
                        <span className={`badge status-${String(rdv.statut).toLowerCase().replaceAll(" ", "-")}`}>
                          {rdv.statut}
                        </span>
                      </div>

                      <p><strong>Prestataire :</strong> {rdv.prestataire?.nom || rdv.prestataire_id}</p>
                      <p><strong>Véhicule :</strong> {rdv.vehicule?.immatriculation || rdv.vehicule_id}</p>
                      <p><strong>Date :</strong> {new Date(rdv.date_rdv).toLocaleString()}</p>
                      {rdv.motif && <p><strong>Motif :</strong> {rdv.motif}</p>}

                      {rdv.statut !== "Annulé" && rdv.statut !== "Terminé" && (
                        <button className="cancel-btn" onClick={() => handleCancelRdv(rdv.id)}>
                          Annuler le rendez-vous
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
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
                  <select
                    name="sujet"
                    value={reclamationForm.sujet}
                    onChange={handleReclamationChange}
                  >
                    <option value="">Sélectionner un motif</option>
                    <option value="Mauvaise prestation">Mauvaise prestation</option>
                    <option value="Retard rendez-vous">Retard rendez-vous</option>
                    <option value="Problème paiement">Problème paiement</option>
                    <option value="Bug plateforme">Bug plateforme</option>
                    <option value="Lenteur plateforme">Lenteur plateforme</option>
                    <option value="Autre">Autre</option>
                  </select>
                </div>

                {(reclamationForm.sujet === "Mauvaise prestation" ||
                  reclamationForm.sujet === "Retard rendez-vous") && (
                  <div className="input-group">
                    <label>Prestataire concerné</label>
                    <select
                      name="prestataire_id"
                      value={reclamationForm.prestataire_id}
                      onChange={handleReclamationChange}
                    >
                      <option value="">Sélectionner un prestataire</option>
                      {prestatairesAvecRdv.map((prestataire) => (
                        <option key={prestataire.id} value={prestataire.id}>
                          {prestataire.nom} - {prestataire.specialite || "Prestataire"}
                        </option>
                      ))}
                    </select>

                    {prestatairesAvecRdv.length === 0 && (
                      <small className="form-help-text">
                        Aucun prestataire disponible : vous devez avoir au moins un rendez-vous avec un prestataire pour envoyer ce type de réclamation.
                      </small>
                    )}
                  </div>
                )}

                <div className="input-group">
                  <label>Description</label>
                  <textarea
                    name="description"
                    value={reclamationForm.description}
                    onChange={handleReclamationChange}
                    rows="5"
                  />
                </div>

                <button type="submit" className="submit-btn">
                  {editingReclamationId ? "Enregistrer les modifications" : "Envoyer"}
                </button>

                {editingReclamationId && (
                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={handleCancelEditReclamation}
                  >
                    Annuler la modification
                  </button>
                )}
              </form>
            </div>

            <div className="card">
              <h2>Mes réclamations</h2>
              {loadingReclamations ? <p>Chargement...</p> : reclamations.length === 0 ? (
                <p className="empty-text">Aucune réclamation.</p>
              ) : (
                <div className="list">
                  {reclamations.map((rec) => (
                    <div className="mini-card" key={rec.id}>
                      <h3>{rec.sujet}</h3>
                      <p>{rec.description}</p>
                      {rec.prestataire_id && (
                        <p>
                          <strong>qui?</strong>{" "}
                          {getPrestataireLabel(rec.prestataire_id) || `#${rec.prestataire_id}`}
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

export default ClientDashboard;
