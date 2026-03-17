import { Button } from "@/components/ui/button";
import { AlertCircle, Bell, CheckCircle, Mic, Stethoscope } from "lucide-react";
import { motion } from "motion/react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

const FEATURES = [
  { icon: Bell, text: "Timely reminders at scheduled times" },
  { icon: CheckCircle, text: "Track which medicines you've taken" },
  { icon: Mic, text: "AI Voice Alerts for Premium users" },
];

export default function LoginPage() {
  const { login, loginStatus, loginError } = useInternetIdentity();
  const isLoggingIn = loginStatus === "logging-in";
  const isError = loginStatus === "loginError";

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, type: "spring" }}
          className="w-28 h-28 rounded-3xl bg-primary/10 flex items-center justify-center mb-8 shadow-card"
        >
          <Stethoscope className="w-16 h-16 text-primary" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-center mb-10"
        >
          <h1 className="font-display text-4xl text-foreground mb-3">
            MediRemind
          </h1>
          <p className="text-xl text-muted-foreground max-w-xs mx-auto">
            Never miss a dose. Your personal medicine reminder.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="w-full max-w-sm space-y-3 mb-10"
        >
          {FEATURES.map(({ icon: Icon, text }) => (
            <div
              key={text}
              className="flex items-center gap-4 bg-card rounded-2xl px-5 py-4 shadow-xs border border-border"
            >
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Icon className="w-5 h-5 text-primary" />
              </div>
              <p className="text-foreground font-medium">{text}</p>
            </div>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="w-full max-w-sm"
        >
          {isError && loginError && (
            <div
              data-ocid="login.error_state"
              className="flex items-start gap-3 bg-destructive/10 border border-destructive/20 rounded-xl px-4 py-3 mb-4"
            >
              <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
              <p className="text-sm text-destructive">
                {loginError.message === "UserInterrupt"
                  ? "Login was cancelled. Please try again."
                  : loginError.message || "Login failed. Please try again."}
              </p>
            </div>
          )}

          {isLoggingIn ? (
            <div className="text-center">
              <div className="flex items-center justify-center gap-3 h-14 mb-3">
                <span className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                <span className="text-lg font-semibold text-foreground">
                  Opening login window...
                </span>
              </div>
              <p className="text-sm text-muted-foreground">
                A login popup should have opened. If nothing happened,{" "}
                <button
                  type="button"
                  data-ocid="login.secondary_button"
                  onClick={login}
                  className="underline text-primary hover:text-primary/80 transition-colors"
                >
                  click here to try again
                </button>
                .
              </p>
            </div>
          ) : (
            <Button
              data-ocid="login.primary_button"
              size="lg"
              onClick={login}
              className="w-full h-14 rounded-xl text-lg font-semibold bg-primary text-primary-foreground hover:bg-primary/90 shadow-md active:scale-[0.98] transition-all"
            >
              {isError ? "Try Again" : "Get Started — Log In"}
            </Button>
          )}

          <p className="text-center text-sm text-muted-foreground mt-4">
            Secure login via Internet Identity
          </p>
        </motion.div>
      </div>

      <p className="text-center text-sm text-muted-foreground py-4 px-6">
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
    </div>
  );
}
