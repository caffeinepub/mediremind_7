import { History, Home, PlusCircle, User } from "lucide-react";

type Tab = "dashboard" | "add" | "history" | "settings";

interface BottomNavProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
}

export default function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  const tabs: {
    id: Tab;
    label: string;
    Icon: React.FC<{ className?: string }>;
  }[] = [
    { id: "dashboard", label: "Home", Icon: Home },
    { id: "add", label: "Add", Icon: PlusCircle },
    { id: "history", label: "History", Icon: History },
    { id: "settings", label: "Profile", Icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-md border-t border-border bottom-nav">
      <div className="flex items-stretch max-w-lg mx-auto">
        {tabs.map(({ id, label, Icon }) => (
          <button
            type="button"
            key={id}
            data-ocid={`nav.${id}.link`}
            onClick={() => onTabChange(id)}
            className={`flex-1 flex flex-col items-center justify-center py-3 min-h-[64px] gap-1 transition-all active:scale-95 ${
              activeTab === id
                ? "text-primary"
                : "text-muted-foreground hover:text-foreground"
            }`}
            aria-label={label}
          >
            <div className="relative">
              <Icon
                className={`w-6 h-6 transition-transform ${activeTab === id ? "scale-110" : ""}`}
              />
              {activeTab === id && (
                <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-primary" />
              )}
            </div>
            <span
              className={`text-xs font-semibold ${activeTab === id ? "text-primary" : ""}`}
            >
              {label}
            </span>
          </button>
        ))}
      </div>
    </nav>
  );
}
