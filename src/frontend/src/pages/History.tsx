import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ClipboardList, Clock, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { useMissedHistory } from "../hooks/useMissedHistory";
import { formatTimeTo12h } from "../utils/timeUtils";

function formatDate(dateStr: string): string {
  const [year, month, day] = dateStr.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export default function History() {
  const { history, clearHistory } = useMissedHistory();
  const [clearDialogOpen, setClearDialogOpen] = useState(false);

  const handleClear = () => {
    clearHistory();
    setClearDialogOpen(false);
  };

  return (
    <div data-ocid="history.page" className="flex flex-col min-h-full">
      <header className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm border-b border-border px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-amber-100 flex items-center justify-center">
            <ClipboardList className="w-6 h-6 text-amber-600" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-normal text-foreground">
              History
            </h1>
            <p className="text-sm text-muted-foreground">Missed doses log</p>
          </div>
        </div>
      </header>

      <main className="flex-1 px-4 py-5 page-content">
        {history.length === 0 ? (
          <motion.div
            data-ocid="history.empty_state"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-20 text-center"
          >
            <div className="w-24 h-24 rounded-full bg-green-100 flex items-center justify-center mb-6">
              <ClipboardList className="w-12 h-12 text-green-500" />
            </div>
            <h2 className="font-display text-2xl text-foreground mb-2">
              No missed doses yet!
            </h2>
            <p className="text-muted-foreground text-lg max-w-xs">
              Keep it up 🎉 All your medicines are being taken on time.
            </p>
          </motion.div>
        ) : (
          <div className="space-y-4">
            <p className="text-muted-foreground text-base font-medium">
              {history.length} missed dose{history.length !== 1 ? "s" : ""}{" "}
              recorded
            </p>

            <div data-ocid="history.list" className="space-y-3">
              <AnimatePresence mode="popLayout">
                {history.map((dose, index) => (
                  <motion.div
                    key={dose.id}
                    data-ocid={`history.item.${index + 1}`}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ delay: index * 0.04 }}
                    className="bg-card rounded-2xl shadow-card p-5 border border-border"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-xl text-foreground leading-tight mb-2 truncate">
                          {dose.medicineName}
                        </h3>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-muted text-muted-foreground">
                            <Clock className="w-3.5 h-3.5" />
                            {formatTimeTo12h(dose.reminderTime)}
                          </span>
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-sm font-medium text-muted-foreground">
                            📅 {formatDate(dose.date)}
                          </span>
                        </div>
                      </div>
                      <Badge
                        variant="outline"
                        className="flex-shrink-0 bg-amber-50 text-amber-700 border-amber-200 font-semibold px-3 py-1 text-sm"
                      >
                        Missed
                      </Badge>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            <div className="pt-2 pb-6">
              <Dialog open={clearDialogOpen} onOpenChange={setClearDialogOpen}>
                <DialogTrigger asChild>
                  <Button
                    data-ocid="history.clear_button"
                    variant="outline"
                    size="lg"
                    className="w-full h-12 rounded-xl font-semibold border-destructive/30 text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="w-5 h-5 mr-2" />
                    Clear History
                  </Button>
                </DialogTrigger>
                <DialogContent
                  data-ocid="history.clear_dialog"
                  className="rounded-2xl mx-4 max-w-sm"
                >
                  <DialogHeader>
                    <DialogTitle className="font-display text-2xl">
                      Clear History?
                    </DialogTitle>
                    <DialogDescription className="text-base">
                      This will permanently delete all missed dose records. This
                      cannot be undone.
                    </DialogDescription>
                  </DialogHeader>
                  <DialogFooter className="flex-col gap-2 mt-2">
                    <Button
                      data-ocid="history.confirm_button"
                      size="lg"
                      variant="destructive"
                      onClick={handleClear}
                      className="w-full h-12 rounded-xl font-semibold"
                    >
                      Yes, Clear All
                    </Button>
                    <Button
                      data-ocid="history.cancel_button"
                      size="lg"
                      variant="outline"
                      onClick={() => setClearDialogOpen(false)}
                      className="w-full h-12 rounded-xl font-semibold"
                    >
                      Cancel
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
