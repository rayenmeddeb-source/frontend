import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../utils/api";
import "./chatbot.css";

function ChatbotPage() {
  const navigate = useNavigate();
  const messagesEndRef = useRef(null);

  const user = JSON.parse(localStorage.getItem("user"));

  const [messages, setMessages] = useState(() => {
    const saved = localStorage.getItem("chatbot_history");

    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        localStorage.removeItem("chatbot_history");
      }
    }

    return [
      {
        role: "bot",
        text: "Bonjour 👋 Je suis votre assistant automobile intelligent. Décrivez votre panne : bruit, voyant, fumée, démarrage, freinage...",
      },
    ];
  });

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  const saveMessages = (updatedMessages) => {
    localStorage.setItem(
      "chatbot_history",
      JSON.stringify(updatedMessages)
    );
    return updatedMessages;
  };

  const clearHistory = () => {
    const initialMessages = [
      {
        role: "bot",
        text: "Bonjour 👋 Je suis votre assistant automobile intelligent. Décrivez votre panne : bruit, voyant, fumée, démarrage, freinage...",
      },
    ];

    localStorage.setItem(
      "chatbot_history",
      JSON.stringify(initialMessages)
    );

    setMessages(initialMessages);
  };

  const sendMessage = async (e) => {
    e.preventDefault();

    if (loading) return;

    const cleanInput = input.trim();

    if (!cleanInput) return;

    const userMessage = {
      role: "user",
      text: cleanInput,
    };

    setMessages((prev) =>
      saveMessages([...prev, userMessage])
    );

    setInput("");
    setLoading(true);

    try {
      const response = await apiFetch(
        "http://localhost:3000/chatbot-rules/analyze",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            client_id: user?.id,
            message: userMessage.text,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Erreur chatbot."
        );
      }

      const botMessage = {
        role: "bot",
        text: data.conseil || data.message,
        diagnostic: data,
      };

      setMessages((prev) =>
        saveMessages([...prev, botMessage])
      );
    } catch (err) {
      const errorMessage = {
        role: "bot",
        text:
          err.message ||
          "Une erreur est survenue.",
        error: true,
      };

      setMessages((prev) =>
        saveMessages([...prev, errorMessage])
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chatbot-page">
      <div className="chatbot-shell">
        <header className="chatbot-topbar">
          <div>
            <h1>🤖 Assistant Automobile IA</h1>
            <p>
              Diagnostic intelligent basé sur NLP local
            </p>
          </div>

          <div className="chatbot-topbar-actions">
            <button
              type="button"
              onClick={clearHistory}
            >
              Nouvelle conversation
            </button>

            <button
              type="button"
              onClick={() => navigate("/user")}
            >
              Retour dashboard
            </button>
          </div>
        </header>

        <div className="chatbot-window">
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`chat-row ${
                msg.role === "user"
                  ? "user"
                  : "bot"
              }`}
            >
              <div className="chat-avatar">
                {msg.role === "user"
                  ? "👤"
                  : "🤖"}
              </div>

              <div
                className={`chat-bubble ${
                  msg.error ? "error" : ""
                }`}
              >
                <p>{msg.text}</p>

                {msg.diagnostic && (
                  <div className="diagnostic-card">
                    <div className="diagnostic-head">
                      <h3>
                        Diagnostic probable
                      </h3>

                      <span
                        className={
                          msg.diagnostic
                            .gravite === "Élevée"
                            ? "danger-score"
                            : msg.diagnostic
                                .gravite ===
                              "Moyenne"
                            ? "warning-score"
                            : "safe-score"
                        }
                      >
                        {
                          msg.diagnostic
                            .confidence
                        }
                        %
                      </span>
                    </div>

                    <p>
                      <strong>
                        🔍 Diagnostic :
                      </strong>{" "}
                      {
                        msg.diagnostic
                          .diagnostic
                      }
                    </p>

                    <p>
                      <strong>
                        ⚠️ Gravité :
                      </strong>{" "}
                      {
                        msg.diagnostic
                          .gravite
                      }
                    </p>

                    <p>
                      <strong>
                        🛠 Catégorie :
                      </strong>{" "}
                      {
                        msg.diagnostic
                          .categorie
                      }
                    </p>

                    <p>
                      <strong>
                        💡 Conseil :
                      </strong>{" "}
                      {
                        msg.diagnostic
                          .conseil
                      }
                    </p>

                    {msg.diagnostic
                      .cout_estime && (
                      <p>
                        <strong>
                          💰 Coût estimé :
                        </strong>{" "}
                        {msg.diagnostic
                          .cout_estime
                          .min || 0}{" "}
                        DT -{" "}
                        {msg.diagnostic
                          .cout_estime
                          .max || 0}{" "}
                        DT
                      </p>
                    )}

                    {msg.diagnostic
                      .symptoms?.length >
                      0 && (
                      <div className="symptoms-tags">
                        {msg.diagnostic.symptoms.map(
                          (
                            symptom,
                            i
                          ) => (
                            <span key={i}>
                              {symptom}
                            </span>
                          )
                        )}
                      </div>
                    )}

                    {msg.diagnostic
                      .alternatives
                      ?.length > 0 && (
                      <div className="alternatives-box">
                        <h4>
                          Alternatives possibles
                        </h4>

                        {msg.diagnostic.alternatives.map(
                          (alt, i) => (
                            <div
                              className="alternative-line"
                              key={i}
                            >
                              <span>
                                {
                                  alt.diagnostic
                                }
                              </span>

                              <strong>
                                {
                                  alt.confidence
                                }
                                %
                              </strong>
                            </div>
                          )
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="chat-row bot">
              <div className="chat-avatar">
                🤖
              </div>

              <div className="chat-bubble typing">
                Analyse en cours
                <span>.</span>
                <span>.</span>
                <span>.</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef}></div>
        </div>

        <form
          className="chatbot-input-zone"
          onSubmit={sendMessage}
        >
          <input
            type="text"
            placeholder="Ex : Ma voiture ne démarre pas et le voyant batterie est allumé..."
            value={input}
            onChange={(e) =>
              setInput(e.target.value)
            }
          />

          <button
            type="submit"
            disabled={loading}
          >
            {loading ? "..." : "Envoyer"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default ChatbotPage;