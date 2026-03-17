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
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import {
  Crown,
  LogOut,
  RotateCcw,
  Shield,
  Star,
  User,
  Volume2,
  VolumeX,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useMissedHistory } from "../hooks/useMissedHistory";
import {
  useMedicines,
  useResetAll,
  useToggleVoice,
  useUpgradeToPremium,
  useUserProfile,
} from "../hooks/useQueries";

export default function Settings() {
  const { identity, clear } = useInternetIdentity();
  const { data: profile, isLoading } = useUserProfile();
  const { data: medicines } = useMedicines();
  const upgradeToPremium = useUpgradeToPremium();
  const toggleVoice = useToggleVoice();
  const resetAll = useResetAll();
  const { recordMissed } = useMissedHistory();
  const [premiumDialogOpen, setPremiumDialogOpen] = useState(false);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);

  const handleUpgrade = async () => {
    try {
      await upgradeToPremium.mutateAsync();
      setPremiumDialogOpen(false);
      toast.success("🌟 Welcome to Premium! AI Voice Alerts unlocked.");
    } catch {
      toast.error("Upgrade failed. Please try again.");
    }
  };

  const handleToggleVoice = async () => {
    try {
      await toggleVoice.mutateAsync();
      toast.success(
        profile?.voiceEnabled
          ? "Voice alerts turned off."
          : "Voice alerts turned on!",
      );
    } catch {
      toast.error("Failed to update voice setting.");
    }
  };

  const handleResetAll = async () => {
    try {
      recordMissed(medicines ?? []);
      await resetAll.mutateAsync();
      setResetDialogOpen(false);
      toast.success("Daily status reset for all medicines.");
    } catch {
      toast.error("Reset failed. Please try again.");
    }
  };

  const principal = identity?.getPrincipal().toString() ?? "";
  const principalShort = principal
    ? `${principal.slice(0, 6)}...${principal.slice(-4)}`
    : "";

  return (
    <div data-ocid="settings.page" className="flex flex-col min-h-full">
      <header className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm border-b border-border px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center">
            <User className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-normal text-foreground">
              Profile
            </h1>
            <p className="text-sm text-muted-foreground">
              Settings &amp; subscription
            </p>
          </div>
        </div>
      </header>

      <main className="flex-1 px-4 py-5 page-content space-y-4">
        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-24 rounded-2xl" />
            <Skeleton className="h-32 rounded-2xl" />
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div className="bg-card rounded-2xl shadow-card border border-border p-5">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-primary/15 flex items-center justify-center flex-shrink-0">
                  <User className="w-8 h-8 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-base text-muted-foreground mb-1">
                    Logged in as
                  </p>
                  <p className="font-semibold text-foreground text-lg truncate">
                    {principalShort}
                  </p>
                  <div className="mt-2">
                    {profile?.isPremium ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-bold premium-badge">
                        <Crown className="w-3.5 h-3.5" />
                        Premium ⭐
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold bg-muted text-muted-foreground">
                        <Shield className="w-3.5 h-3.5" />
                        Free Plan
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {!profile?.isPremium ? (
              <div className="bg-gradient-to-br from-primary/10 via-accent/30 to-primary/5 rounded-2xl border border-primary/20 p-5">
                <div className="flex items-start gap-3 mb-4">
                  <Star className="w-7 h-7 text-primary flex-shrink-0 mt-0.5" />
                  <div>
                    <h2 className="font-semibold text-xl text-foreground">
                      Go Premium
                    </h2>
                    <p className="text-muted-foreground mt-1">
                      Unlock AI Voice Alerts that speak your medicine name aloud
                      at reminder time.
                    </p>
                  </div>
                </div>
                <Dialog
                  open={premiumDialogOpen}
                  onOpenChange={setPremiumDialogOpen}
                >
                  <DialogTrigger asChild>
                    <Button
                      data-ocid="settings.premium_button"
                      size="lg"
                      className="w-full h-14 rounded-xl text-lg font-semibold bg-primary text-primary-foreground hover:bg-primary/90 shadow-md"
                    >
                      <Crown className="w-5 h-5 mr-2" />
                      Upgrade for ₹10/month
                    </Button>
                  </DialogTrigger>
                  <DialogContent
                    data-ocid="premium.dialog"
                    className="rounded-2xl mx-4 max-w-sm"
                  >
                    <DialogHeader>
                      <DialogTitle className="font-display text-2xl">
                        Unlock Premium
                      </DialogTitle>
                      <DialogDescription asChild>
                        <div className="text-base mt-2 space-y-3">
                          <p>
                            Get access to <strong>AI Voice Alerts</strong> —
                            your phone will speak:
                          </p>
                          <blockquote className="border-l-4 border-primary pl-4 italic text-foreground/80">
                            “It is time to take your [Medicine Name]. Please do
                            not forget.”
                          </blockquote>
                          <ul className="space-y-1.5">
                            <li>✅ AI Voice reminders</li>
                            <li>✅ Voice on/off toggle</li>
                            <li>✅ Priority support</li>
                          </ul>
                          <p className="font-semibold text-foreground text-lg">
                            ₹10 / month
                          </p>
                        </div>
                      </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="flex-col gap-2 mt-2">
                      <Button
                        data-ocid="premium.confirm_button"
                        size="lg"
                        onClick={handleUpgrade}
                        disabled={upgradeToPremium.isPending}
                        className="w-full h-12 rounded-xl font-semibold bg-primary text-primary-foreground"
                      >
                        {upgradeToPremium.isPending
                          ? "Activating..."
                          : "Activate Premium 🌟"}
                      </Button>
                      <Button
                        data-ocid="premium.cancel_button"
                        size="lg"
                        variant="outline"
                        onClick={() => setPremiumDialogOpen(false)}
                        className="w-full h-12 rounded-xl font-semibold"
                      >
                        Cancel
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            ) : (
              <div className="bg-card rounded-2xl shadow-card border border-border p-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 flex-1">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                      {profile?.voiceEnabled ? (
                        <Volume2 className="w-6 h-6 text-primary" />
                      ) : (
                        <VolumeX className="w-6 h-6 text-muted-foreground" />
                      )}
                    </div>
                    <div>
                      <Label
                        htmlFor="voice-toggle"
                        className="text-lg font-semibold text-foreground cursor-pointer"
                      >
                        AI Voice Alerts
                      </Label>
                      <p className="text-muted-foreground text-sm">
                        {profile?.voiceEnabled
                          ? "Speaking reminders aloud"
                          : "Voice alerts disabled"}
                      </p>
                    </div>
                  </div>
                  <Switch
                    id="voice-toggle"
                    data-ocid="settings.voice_toggle"
                    checked={profile?.voiceEnabled ?? false}
                    onCheckedChange={handleToggleVoice}
                    disabled={toggleVoice.isPending}
                    className="scale-125"
                  />
                </div>
              </div>
            )}

            <div className="bg-card rounded-2xl shadow-card border border-border p-5">
              <h2 className="font-semibold text-lg text-foreground mb-1">
                Daily Reset
              </h2>
              <p className="text-muted-foreground mb-4">
                Mark all medicines as not taken for today.
              </p>
              <Dialog open={resetDialogOpen} onOpenChange={setResetDialogOpen}>
                <DialogTrigger asChild>
                  <Button
                    data-ocid="settings.reset_button"
                    variant="outline"
                    size="lg"
                    className="w-full h-12 rounded-xl font-semibold border-border text-foreground"
                  >
                    <RotateCcw className="w-5 h-5 mr-2" />
                    Reset All Taken
                  </Button>
                </DialogTrigger>
                <DialogContent className="rounded-2xl mx-4 max-w-sm">
                  <DialogHeader>
                    <DialogTitle className="font-display text-2xl">
                      Reset Daily Status?
                    </DialogTitle>
                    <DialogDescription className="text-base">
                      This will mark all medicines as not taken for today. This
                      cannot be undone.
                    </DialogDescription>
                  </DialogHeader>
                  <DialogFooter className="flex-col gap-2 mt-2">
                    <Button
                      size="lg"
                      onClick={handleResetAll}
                      disabled={resetAll.isPending}
                      className="w-full h-12 rounded-xl font-semibold"
                    >
                      {resetAll.isPending ? "Resetting..." : "Yes, Reset All"}
                    </Button>
                    <Button
                      size="lg"
                      variant="outline"
                      onClick={() => setResetDialogOpen(false)}
                      className="w-full h-12 rounded-xl font-semibold"
                    >
                      Cancel
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            <div className="bg-card rounded-2xl shadow-card border border-border p-5">
              <Button
                data-ocid="settings.logout_button"
                variant="ghost"
                size="lg"
                onClick={clear}
                className="w-full h-12 rounded-xl font-semibold text-destructive hover:bg-destructive/10 hover:text-destructive"
              >
                <LogOut className="w-5 h-5 mr-2" />
                Log Out
              </Button>
            </div>

            <p className="text-center text-sm text-muted-foreground py-2">
              © {new Date().getFullYear()}. Built with ❤️ using{" "}
              <a
                href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-foreground transition-colors"
              >
                caffeine.ai
              </a>
            </p>
          </motion.div>
        )}
      </main>
    </div>
  );
}
