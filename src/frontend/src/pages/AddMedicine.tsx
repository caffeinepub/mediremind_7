import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Clock, Pill, PlusCircle } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useAddMedicine } from "../hooks/useQueries";

interface AddMedicineProps {
  onSuccess: () => void;
}

export default function AddMedicine({ onSuccess }: AddMedicineProps) {
  const [name, setName] = useState("");
  const [time, setTime] = useState("");
  const addMedicine = useAddMedicine();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !time) {
      toast.error("Please fill in all fields.");
      return;
    }
    try {
      await addMedicine.mutateAsync({ name: name.trim(), reminderTime: time });
      toast.success(`${name.trim()} reminder added! 💊`);
      setName("");
      setTime("");
      onSuccess();
    } catch {
      toast.error("Failed to add medicine. Please try again.");
    }
  };

  return (
    <div data-ocid="add_medicine.page" className="flex flex-col min-h-full">
      <header className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm border-b border-border px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center">
            <PlusCircle className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-normal text-foreground">
              Add Medicine
            </h1>
            <p className="text-sm text-muted-foreground">
              Set up a new reminder
            </p>
          </div>
        </div>
      </header>

      <main className="flex-1 px-4 py-6 page-content">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="bg-primary/5 rounded-2xl p-6 flex items-center gap-4 border border-primary/10">
            <div className="w-16 h-16 rounded-2xl bg-primary/15 flex items-center justify-center flex-shrink-0">
              <Pill className="w-9 h-9 text-primary" />
            </div>
            <div>
              <p className="font-semibold text-foreground text-lg">
                New Reminder
              </p>
              <p className="text-muted-foreground">
                We’ll alert you at your chosen time every day.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label
                htmlFor="medicine-name"
                className="text-lg font-semibold text-foreground"
              >
                Medicine Name
              </Label>
              <Input
                id="medicine-name"
                data-ocid="add_medicine.input"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Metformin 500mg"
                className="h-14 text-lg rounded-xl border-border px-4"
                autoComplete="off"
                required
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="reminder-time"
                className="text-lg font-semibold text-foreground flex items-center gap-2"
              >
                <Clock className="w-5 h-5 text-primary" />
                Reminder Time
              </Label>
              <input
                id="reminder-time"
                data-ocid="add_medicine.time_picker"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full h-14 text-lg rounded-xl border border-input bg-background px-4 text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1"
                required
              />
            </div>

            <Button
              data-ocid="add_medicine.submit_button"
              type="submit"
              size="lg"
              disabled={addMedicine.isPending}
              className="w-full h-14 rounded-xl text-lg font-semibold bg-primary text-primary-foreground hover:bg-primary/90 active:scale-[0.98] transition-all shadow-md"
            >
              {addMedicine.isPending ? (
                <span className="flex items-center gap-2">
                  <span className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                  Adding...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <PlusCircle className="w-5 h-5" />
                  Add Medicine
                </span>
              )}
            </Button>
          </form>

          <div className="rounded-xl bg-accent/40 border border-accent p-4">
            <p className="text-base text-accent-foreground">
              💡 <strong>Tip:</strong> Allow notifications when prompted so we
              can remind you on time.
            </p>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
