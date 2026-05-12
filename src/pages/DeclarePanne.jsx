import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../utils/api";

function DeclarePanne() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const [formData, setFormData] = useState({
    marque: "",
    modele: "",
    annee: "",
    immatriculation: "",
    description: "",
    urgence: "",
  });

  const [resultat, setResultat] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingChatbot, setLoadingChatbot] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setResultat(null);
    setLoading(true);

    try {
      const { marque, modele, annee, immatriculation, description, urgence } =
        formData;

      if (
        !marque ||
        !modele ||
        !annee ||
        !immatriculation ||
        !description ||
        !urgence
      ) {
        throw new Error("Veuillez remplir tous les champs.");
      }

      const response = await apiFetch("http://localhost:3000/pannes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id: user.id,
          marque,
          modele,
          annee: Number(annee),
          immatriculation,
          description,
          urgence,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erreur lors de l’envoi de la panne.");
      }

      setResultat(data);

      setFormData({
        marque: "",
        modele: "",
        annee: "",
        immatriculation: "",
        description: "",
        urgence: "",
      });
    } catch (err) {
      setError(err.message || "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  };

  const handleChatbotPreview = async () => {
    setError("");

    if (!formData.description || formData.description.trim().length < 3) {
      setError("Décrivez la panne avec au moins quelques mots.");
      return;
    }

    try {
      setLoadingChatbot(true);

      const response = await apiFetch("http://localhost:3000/pannes/analyser", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          description: formData.description,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Erreur lors de l'analyse chatbot.");
      }

      setResultat((prev) => ({
        ...(prev || {}),
        diagnostic: data.diagnostic,
        gravite: data.gravite,
        besoin_mecanicien: data.besoin_mecanicien,
        regle_utilisee: data.regle_utilisee,
        marque: prev?.marque || formData.marque,
        modele: prev?.modele || formData.modele,
        urgence: prev?.urgence || formData.urgence,
        statut: prev?.statut || "Pré-analyse",
      }));
    } catch (err) {
      setError(err.message || "Erreur lors de l'analyse chatbot.");
    } finally {
      setLoadingChatbot(false);
    }
  };

  return (
    <div className="dashboard-layout">
      <header className="dashboard-header">
        <div>
          <h1>Déclarer une panne</h1>
          <p>
            Décrivez la panne de votre véhicule pour obtenir un diagnostic
            automatique.
          </p>
        </div>

        <button className="secondary-btn" onClick={() => navigate("/user")}>
          Retour au dashboard
        </button>
      </header>

      <div className="panne-grid">
        <div className="content-card">
          <h2>Formulaire de déclaration</h2>

          <form onSubmit={handleSubmit} className="panne-form">
            <div className="form-row">
              <div className="form-group">
                <label>Marque</label>
                <input
                  type="text"
                  name="marque"
                  value={formData.marque}
                  onChange={handleChange}
                  placeholder="Ex : Peugeot"
                />
              </div>

              <div className="form-group">
                <label>Modèle</label>
                <input
                  type="text"
                  name="modele"
                  value={formData.modele}
                  onChange={handleChange}
                  placeholder="Ex : 208"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Année</label>
                <input
                  type="number"
                  name="annee"
                  value={formData.annee}
                  onChange={handleChange}
                  placeholder="Ex : 2020"
                />
              </div>

              <div className="form-group">
                <label>Immatriculation</label>
                <input
                  type="text"
                  name="immatriculation"
                  value={formData.immatriculation}
                  onChange={handleChange}
                  placeholder="Ex : 123 TUN 456"
                />
              </div>
            </div>

            <div className="form-group">
              <label>Description de la panne</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Ex : La voiture ne démarre pas, j’entends un clic et la batterie semble faible..."
                rows="5"
              />
              <div className="action-row">
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={handleChatbotPreview}
                  disabled={loadingChatbot}
                >
                  {loadingChatbot ? "Analyse chatbot..." : "Tester avec le chatbot"}
                </button>
              </div>
            </div>

            <div className="form-group">
              <label>Niveau d’urgence</label>
              <select
                name="urgence"
                value={formData.urgence}
                onChange={handleChange}
              >
                <option value="">Choisir</option>
                <option value="Faible">Faible</option>
                <option value="Moyenne">Moyenne</option>
                <option value="Élevée">Élevée</option>
              </select>
            </div>

            {error && <p className="error-message">{error}</p>}

            <button type="submit" disabled={loading}>
              {loading ? "Analyse en cours..." : "Envoyer la panne"}
            </button>
          </form>
        </div>

        <div className="content-card">
          <h2>Diagnostic automatique</h2>

          {!resultat && !error && (
            <p className="empty-text">
              Après l’envoi, le système affichera ici le diagnostic proposé.
            </p>
          )}

          {resultat && (
            <div className="diagnostic-box">
              <p>
                <strong>Véhicule :</strong> {resultat.marque} {resultat.modele}
              </p>
              <p>
                <strong>Statut :</strong> {resultat.statut}
              </p>
              <p>
                <strong>Diagnostic :</strong> {resultat.diagnostic}
              </p>
              {resultat.regle_utilisee && (
                <p>
                  <strong>Règle détectée :</strong> {resultat.regle_utilisee}
                </p>
              )}
              <p>
                <strong>Gravité :</strong> {resultat.gravite}
              </p>
              <p>
                <strong>Besoin d’un mécanicien :</strong>{" "}
                {resultat.besoin_mecanicien ? "Oui" : "Non"}
              </p>
              <p>
                <strong>Urgence déclarée :</strong> {resultat.urgence}
              </p>

              <button
                className="primary-btn small-btn"
                onClick={() => navigate("/user")}
              >
                Retour à mes pannes
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default DeclarePanne;