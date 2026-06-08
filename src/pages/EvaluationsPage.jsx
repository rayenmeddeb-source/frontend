import { useEffect, useState } from "react";
import axios from "axios";
import "./EvaluationsPage.css";

const user = JSON.parse(localStorage.getItem("user"));

export default function EvaluationsPage() {
  const [evaluations, setEvaluations] = useState([]);
  const [stats, setStats] = useState(null);
  const [note, setNote] = useState(5);
  const [commentaire, setCommentaire] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");

  const params = new URLSearchParams(window.location.search);
  const prestataireId = Number(params.get("prestataire_id"));
  const clientId = Number(user?.id);

  const getBadge = (moyenne) => {
    if (moyenne >= 4.5) return "Excellent Prestataire";
    if (moyenne >= 4) return "Très Bon Prestataire";
    if (moyenne >= 3) return "Bon Prestataire";
    if (moyenne >= 2) return "Prestataire Correct";
    return "Nouveau Prestataire";
  };

  useEffect(() => {
    fetchEvaluations();
    fetchStats();
  }, []);

  const fetchEvaluations = async () => {
    try {
      const res = await axios.get(
        `http://localhost:3000/evaluations/prestataire/${prestataireId}`
      );
      setEvaluations(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await axios.get(
        `http://localhost:3000/evaluations/stats/${prestataireId}`
      );
      setStats(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const submitEvaluation = async () => {
    try {
      setMessage("");

      if (!commentaire.trim()) {
        setMessage("Veuillez écrire un commentaire.");
        return;
      }

      if (editingId) {
        await axios.put(`http://localhost:3000/evaluations/${editingId}`, {
          client_id: clientId,
          note,
          commentaire,
        });
        setMessage("Évaluation modifiée avec succès.");
      } else {
        await axios.post("http://localhost:3000/evaluations", {
          client_id: clientId,
          prestataire_id: prestataireId,
          note,
          commentaire,
        });
        setMessage("Évaluation ajoutée avec succès.");
      }

      setCommentaire("");
      setNote(5);
      setEditingId(null);
      fetchEvaluations();
      fetchStats();
    } catch (err) {
      setMessage(err.response?.data?.message || "Erreur lors de l'évaluation.");
    }
  };

  const editEvaluation = (evaluation) => {
    setEditingId(evaluation.id);
    setNote(evaluation.note);
    setCommentaire(evaluation.commentaire || "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteEvaluation = async (id) => {
    const confirmed = window.confirm(
      "Voulez-vous vraiment supprimer cette évaluation ?"
    );

    if (!confirmed) return;

    try {
      await axios.delete(
        `http://localhost:3000/evaluations/${id}/client/${clientId}`
      );
      setMessage("Évaluation supprimée avec succès.");
      fetchEvaluations();
      fetchStats();
    } catch (err) {
      setMessage(err.response?.data?.message || "Erreur lors de la suppression.");
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setCommentaire("");
    setNote(5);
    setMessage("");
  };

  const moyenne = stats?.moyenne || 0;
  const total = stats?.total || 0;

  return (
    <div className="eval-page">
      <div className="eval-container">
        <header className="eval-header">
          <div>
            <h1>Évaluations du prestataire</h1>
          </div>

          <div className="header-illustration">
            <div className="bubble bubble-one">★★★</div>
            <div className="bubble bubble-two">★★</div>
            <div className="header-star">★</div>
          </div>
        </header>

        {stats && (
          <section className="hero-rating-card">
            <div className="hero-left">
              <div className="trophy-circle">
                <span>🏆</span>
              </div>

              <div>
                <h2>
                  {getBadge(moyenne)}
                  <span className="verified">✓</span>
                </h2>

                <div className="hero-stars">
                  {"★".repeat(Math.round(moyenne))}
                  {"☆".repeat(5 - Math.round(moyenne))}
                  <strong>{moyenne} / 5</strong>
                </div>

                <p className="hero-total">👥 {total} avis client{total > 1 ? "s" : ""}</p>
              </div>
            </div>

            <div className="hero-right">
              <p>🛡️ Service de qualité</p>
              <p>👍 Clients satisfaits</p>
              <p>🎖️ Confiance garantie</p>
            </div>
          </section>
        )}

        {stats && (
          <section className="stats-section">
            <div className="average-card">
              <h3>Moyenne générale</h3>
              <div className="average-number">{moyenne} <span>/ 5</span></div>
              <div className="average-stars">
                {"★".repeat(Math.round(moyenne))}
                {"☆".repeat(5 - Math.round(moyenne))}
              </div>
              <p>👥 {total} avis au total</p>
            </div>

            <div className="distribution-card">
              <h3>Répartition des notes</h3>

              {[5, 4, 3, 2, 1].map((star) => {
                const count = stats.repartition[star] || 0;
                const percent = total > 0 ? Math.round((count / total) * 100) : 0;

                return (
                  <div className="distribution-row" key={star}>
                    <span>{star} ★</span>
                    <div className="progress">
                      <div
                        className="progress-fill"
                        style={{ width: `${percent}%` }}
                      ></div>
                    </div>
                    <small>
                      {count} ({percent}%)
                    </small>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        <section className="form-card">
          <h2>✍️ {editingId ? "Modifier votre évaluation" : "Ajouter une évaluation"}</h2>

          <div className="form-grid">
            <div>
              <label>Votre note</label>

              <div className="star-picker">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    className={value <= note ? "star active" : "star"}
                    onClick={() => setNote(value)}
                  >
                    ★
                  </button>
                ))}
              </div>

              <small>Cliquez sur une étoile pour noter</small>
            </div>

            <div>
              <label>Votre commentaire</label>
              <textarea
                placeholder="Partagez votre expérience avec ce prestataire..."
                value={commentaire}
                onChange={(e) => setCommentaire(e.target.value)}
              ></textarea>
              <small>Soyez précis et courtois dans votre commentaire.</small>
            </div>
          </div>

          <div className="form-actions">
            <button className="submit-btn" onClick={submitEvaluation}>
              {editingId ? "Modifier l'évaluation" : "Publier l'évaluation"} ➤
            </button>

            <button className="reset-btn" onClick={resetForm}>
              Réinitialiser
            </button>
          </div>

          {message && <p className="message">{message}</p>}
        </section>

        <section className="reviews-section">
          <h2>💬 Avis des clients</h2>

          {evaluations.length === 0 && (
            <div className="empty-review">Aucun avis pour le moment.</div>
          )}

          {evaluations.map((ev) => (
            <div className="review-card" key={ev.id}>
              <div className="client-avatar">👤</div>

              <div className="review-content">
                <div className="review-header">
                  <div>
                    <strong>Client</strong>
                    <span className="verified-review">Avis vérifié ✓</span>
                  </div>

                  <small>
                    {ev.created_at
                      ? new Date(ev.created_at).toLocaleDateString("fr-FR")
                      : ""}
                  </small>
                </div>

                <div className="review-stars">
                  {"★".repeat(ev.note)}
                  {"☆".repeat(5 - ev.note)}
                </div>

                <p>{ev.commentaire || "Aucun commentaire."}</p>

                {Number(ev.client_id) === clientId && (
                  <div className="review-actions">
                    <button onClick={() => editEvaluation(ev)}>Modifier</button>
                    <button
                      className="delete"
                      onClick={() => deleteEvaluation(ev.id)}
                    >
                      Supprimer
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}

          <p className="thanks-text">
            🛡️ Merci à tous les clients de partager leur expérience.
          </p>
        </section>

        <section className="bottom-info">
          <div className="shield">🛡️</div>
          <div>
            <h3>Votre avis compte !</h3>
          </div>
          <div className="bottom-stars">★★★★★</div>
        </section>
      </div>
    </div>
  );
}