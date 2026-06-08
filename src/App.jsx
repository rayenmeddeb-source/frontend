import { Routes, Route, Navigate } from "react-router-dom";

import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import VerifyEmailPage from "./pages/VerifyEmailPage";
import ClientDashboard from "./pages/clientdash";
import AdministrateurDashboard from "./pages/administrateurdash";
import PrestataireDashboard from "./pages/prestatairedash";
import ChatbotPage from "./pages/ChatbotPage";
import EvaluationsPage from "./pages/EvaluationsPage";

function ProtectedRoute({ children, role }) {
  const user = JSON.parse(localStorage.getItem("user"));

  if (!user) {
    return <Navigate to="/" replace />;
  }

  const userRole = user.role || user.type;

  if (role && userRole !== role) {
    return <Navigate to="/" replace />;
  }

  return children;
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/verify-email" element={<VerifyEmailPage />} />

      <Route
        path="/user"
        element={
          <ProtectedRoute role="client">
            <ClientDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/prestataire"
        element={
          <ProtectedRoute role="prestataire">
            <PrestataireDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/administrateur"
        element={
          <ProtectedRoute role="administrateur">
            <AdministrateurDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/chatbot"
        element={
          <ProtectedRoute role="client">
            <ChatbotPage />
          </ProtectedRoute>
        }
      />

      <Route path="/evaluations" element={<EvaluationsPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
  
}

export default App;