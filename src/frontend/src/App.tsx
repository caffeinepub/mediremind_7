import { Toaster } from "@/components/ui/sonner";
import { useState } from "react";
import BottomNav from "./components/BottomNav";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import AddMedicine from "./pages/AddMedicine";
import Dashboard from "./pages/Dashboard";
import History from "./pages/History";
import LoginPage from "./pages/LoginPage";
import Settings from "./pages/Settings";

type Tab = "dashboard" | "add" | "history" | "settings";

export default function App() {
  const { identity, isInitializing } = useInternetIdentity();
  const [activeTab, setActiveTab] = useState<Tab>("dashboard");

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
          <p className="text-muted-foreground text-lg">Loading MediRemind...</p>
        </div>
      </div>
    );
  }

  if (!identity || identity.getPrincipal().isAnonymous()) {
    return (
      <>
        <LoginPage />
        <Toaster richColors position="top-center" />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-background max-w-lg mx-auto relative">
      <div className="animate-fade-in">
        {activeTab === "dashboard" && <Dashboard />}
        {activeTab === "add" && (
          <AddMedicine onSuccess={() => setActiveTab("dashboard")} />
        )}
        {activeTab === "history" && <History />}
        {activeTab === "settings" && <Settings />}
      </div>
      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
      <Toaster richColors position="top-center" />
    </div>
  );
}
