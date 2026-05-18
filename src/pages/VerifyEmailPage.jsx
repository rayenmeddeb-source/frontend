import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

function VerifyEmailPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [email, setEmail] = useState(searchParams.get("email") || "");
  const [code, setCode] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleVerify = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      if (!email || !code) {
        throw new Error(
          "Veuillez saisir votre email et le code."
        );
      }

      const response = await fetch(
        "http://localhost:3000/auth/verify-email",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            code,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Code invalide."
        );
      }

      setSuccess(
        "Email vérifié avec succès."
      );

      setTimeout(() => {
        navigate("/");
      }, 1500);
    } catch (err) {
      setError(
        err.message || "Erreur de vérification."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Vérification Email</h1>

        <p>
          Entrez le code reçu par email.
        </p>

        <form onSubmit={handleVerify}>
          <div className="form-group">
            <label>Email</label>

            <input
              type="email"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
            />
          </div>

          <div className="form-group">
            <label>Code OTP</label>

            <input
              type="text"
              placeholder="123456"
              value={code}
              maxLength={6}
              onChange={(e) =>
                setCode(
                  e.target.value.replace(/\D/g, "")
                )
              }
            />
          </div>

          {error && (
            <p className="error-message">
              {error}
            </p>
          )}

          {success && (
            <p className="success-message">
              {success}
            </p>
          )}

          <button disabled={loading}>
            {loading
              ? "Vérification..."
              : "Vérifier"}
          </button>
        </form>

        <p className="auth-link-text">
          Retour connexion ?{" "}
          <Link to="/">Se connecter</Link>
        </p>
      </div>
    </div>
  );
}

export default VerifyEmailPage;