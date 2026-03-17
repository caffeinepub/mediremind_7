import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle2, Clock, Pill, Stethoscope, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import { useAlarmSystem } from "../hooks/useAlarmSystem";
import { useMissedHistory } from "../hooks/useMissedHistory";
import {
  useDeleteMedicine,
  useMarkTaken,
  useMedicines,
  useUserProfile,
} from "../hooks/useQueries";
import { formatTimeTo12h } from "../utils/timeUtils";

export default function Dashboard() {
  const { data: medicines, isLoading } = useMedicines();
  const { data: userProfile } = useUserProfile();
  const markTaken = useMarkTaken();
  const deleteMedicine = useDeleteMedicine();
  const { recordMissed } = useMissedHistory();

  useAlarmSystem({
    medicines: medicines ?? [],
    userProfile: userProfile ?? null,
    onMidnight: recordMissed,
  });

  const handleMarkTaken = async (id: bigint, name: string) => {
    try {
      await markTaken.mutateAsync(id);
      toast.success(`${name} marked as taken ✓`);
    } catch {
      toast.error("Failed to update. Please try again.");
    }
  };

  const handleDelete = async (id: bigint, name: string) => {
    try {
      await deleteMedicine.mutateAsync(id);
      toast.success(`${name} removed.`);
    } catch {
      toast.error("Failed to delete. Please try again.");
    }
  };

  const takenCount = (medicines ?? []).filter((m) => m.takenToday).length;

  return (
    <div data-ocid="dashboard.page" className="flex flex-col min-h-full">
      <header className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm border-b border-border px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center">
            <Stethoscope className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-normal leading-tight text-foreground">
              MediRemind
            </h1>
            <p className="text-sm text-muted-foreground">
              Your daily medicine schedule
            </p>
          </div>
        </div>
      </header>

      <main className="flex-1 px-4 py-5 page-content">
        {isLoading ? (
          <div className="space-y-4" data-ocid="dashboard.loading_state">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-28 w-full rounded-2xl" />
            ))}
          </div>
        ) : !medicines || medicines.length === 0 ? (
          <motion.div
            data-ocid="dashboard.empty_state"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-20 text-center"
          >
            <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center mb-6">
              <Pill className="w-12 h-12 text-primary/60" />
            </div>
            <h2 className="font-display text-2xl text-foreground mb-2">
              No medicines yet
            </h2>
            <p className="text-muted-foreground text-lg max-w-xs">
              No medicines added yet. Tap + to add one.
            </p>
          </motion.div>
        ) : (
          <div className="space-y-4">
            <p className="text-muted-foreground text-base font-medium">
              {takenCount} of {medicines.length} taken today
            </p>
            <AnimatePresence mode="popLayout">
              {medicines.map((medicine, index) => (
                <motion.div
                  key={medicine.id.toString()}
                  data-ocid={`medicine.item.${index + 1}`}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20, scale: 0.96 }}
                  transition={{ delay: index * 0.05 }}
                  className={`bg-card rounded-2xl shadow-card p-5 border border-border transition-all ${
                    medicine.takenToday ? "medicine-taken" : ""
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-xl text-foreground leading-tight mb-2 truncate">
                        {medicine.name}
                      </h3>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="time-badge">
                          <Clock className="w-3.5 h-3.5" />
                          {formatTimeTo12h(medicine.reminderTime)}
                        </span>
                        {medicine.takenToday && (
                          <span
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-semibold"
                            style={{
                              background: "oklch(0.88 0.1 145 / 0.2)",
                              color: "oklch(0.38 0.14 145)",
                            }}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Taken ✓
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 items-end">
                      <Button
                        data-ocid={`medicine.checkbox.${index + 1}`}
                        size="lg"
                        disabled={medicine.takenToday || markTaken.isPending}
                        onClick={() =>
                          handleMarkTaken(medicine.id, medicine.name)
                        }
                        variant="ghost"
                        className={`min-h-[48px] min-w-[48px] rounded-xl font-semibold text-base px-4 transition-all ${
                          medicine.takenToday
                            ? "bg-muted text-muted-foreground cursor-not-allowed"
                            : "hover:bg-green-50"
                        }`}
                        style={
                          medicine.takenToday
                            ? {}
                            : { color: "oklch(0.38 0.14 145)" }
                        }
                      >
                        <CheckCircle2 className="w-6 h-6" />
                      </Button>

                      <Button
                        data-ocid={`medicine.delete_button.${index + 1}`}
                        size="icon"
                        variant="ghost"
                        disabled={deleteMedicine.isPending}
                        onClick={() => handleDelete(medicine.id, medicine.name)}
                        className="min-h-[44px] min-w-[44px] rounded-xl text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="w-5 h-5" />
                      </Button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </main>
    </div>
  );
}
