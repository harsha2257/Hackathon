import { useState, useEffect } from "react";
import { Header } from "./components/Header.jsx";
import { AdminDashboard } from "./components/AdminDashboard.jsx";
import { ParticipantDashboard } from "./components/ParticipantDashboard.jsx";
import { ConferenceManagement } from "./components/ConferenceManagement.jsx";
import { SubmissionManagement } from "./components/SubmissionManagement.jsx";
import { PaperSubmission } from "./components/PaperSubmission.jsx";
import { ConferenceBrowser } from "./components/ConferenceBrowser.jsx";
import { initializeSampleData } from "./lib/localStorage.js";
import { useAuth } from "./context/AuthContext.jsx";
import { LoginPage } from "./components/Login.jsx";

export default function App() {
  const { user } = useAuth();
  const [currentView, setCurrentView] = useState("dashboard");

  useEffect(() => {
    initializeSampleData();
  }, []);

  // ✨ If user is not logged in → show login
  if (!user) {
    return <LoginPage onLoginSuccess={() => {}} />;
  }

  const renderCurrentView = () => {
    if (user.role === "admin") {
      switch (currentView) {
        case "dashboard": return <AdminDashboard />;
        case "conferences": return <ConferenceManagement />;
        case "submissions":
        case "reviews": return <SubmissionManagement />;
        default: return <AdminDashboard />;
      }
    }

    switch (currentView) {
      case "dashboard": return <ParticipantDashboard />;
      case "browse": return <ConferenceBrowser />;
      case "submit": return <PaperSubmission />;
      case "my-submissions": return <ParticipantDashboard />;
      default: return <ParticipantDashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header
        currentView={currentView}
        onViewChange={setCurrentView}
        userRole={user.role}
      />
      <main className="container mx-auto px-4 py-8">
        {renderCurrentView()}
      </main>
    </div>
  );
}
