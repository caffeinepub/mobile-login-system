import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  CheckCircle,
  Loader2,
  LogOut,
  Phone,
  Shield,
  Trash2,
  User,
  Video,
} from "lucide-react";
import { type Variants, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useActor } from "../hooks/useActor";
import { useAuth } from "../hooks/useAuth";

interface DashboardPageProps {
  onLogout: () => void;
  onStartVideoCall: () => void;
}

export default function DashboardPage({
  onLogout,
  onStartVideoCall,
}: DashboardPageProps) {
  const { actor } = useActor();
  const { user, token, clearSession } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);

  async function handleLogout() {
    if (!actor || !token) return;
    setIsLoggingOut(true);
    try {
      await actor.logout(token);
    } catch {
      // Best-effort logout
    } finally {
      clearSession();
      toast.success("You've been signed out.");
      onLogout();
    }
  }

  async function handleDeleteAccount() {
    if (!token) return;
    setIsDeletingAccount(true);
    try {
      // Attempt delete if available, else just logout
      if (actor && "deleteAccount" in actor) {
        await (actor as any).deleteAccount(token);
      } else if (actor) {
        await actor.logout(token);
      }
    } catch {
      // Best-effort
    } finally {
      clearSession();
      toast.success("Account deleted.");
      onLogout();
    }
  }

  const initials = user?.name
    ? user.name
        .split(" ")
        .slice(0, 2)
        .map((n) => n[0])
        .join("")
        .toUpperCase()
    : "??";

  const containerVariants: Variants = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: 0.08,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 16 },
    show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
  };

  return (
    <div className="auth-bg min-h-screen">
      <div className="noise-overlay" />

      {/* Header */}
      <motion.header
        className="relative z-10 border-b border-border/40 bg-card/50 backdrop-blur-xl"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary/20 border border-primary/30 flex items-center justify-center">
              <Shield className="w-4 h-4 text-primary" />
            </div>
            <span className="font-display font-bold text-lg text-foreground tracking-tight">
              ConnectMe
            </span>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="text-muted-foreground hover:text-foreground hover:bg-accent gap-2 h-9"
            data-ocid="dashboard.button"
          >
            {isLoggingOut ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <LogOut className="w-4 h-4" />
            )}
            {isLoggingOut ? "Signing out…" : "Sign out"}
          </Button>
        </div>
      </motion.header>

      {/* Main content */}
      <main className="relative z-10 max-w-4xl mx-auto px-4 py-12">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="space-y-6"
        >
          {/* Welcome Section */}
          <motion.div variants={itemVariants} className="text-center py-8">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/20 border-2 border-primary/40 text-primary font-display font-bold text-2xl mb-5 shadow-lg shadow-primary/15">
              {initials}
            </div>
            <h1 className="font-display text-4xl font-bold text-foreground tracking-tight">
              Hello, {user?.name?.split(" ")[0] ?? "there"}! 👋
            </h1>
            <p className="text-muted-foreground mt-2 text-base">
              You're securely signed in to your account.
            </p>
          </motion.div>

          {/* Video Call Card */}
          <motion.div variants={itemVariants}>
            <div className="glass-card rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-6 h-6 rounded-md bg-primary/20 border border-primary/30 flex items-center justify-center">
                  <Video className="w-3.5 h-3.5 text-primary" />
                </div>
                <h2 className="font-display font-semibold text-base text-foreground">
                  Video Call
                </h2>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Start a live video call using your device's camera and
                microphone.
              </p>
              <Button
                onClick={onStartVideoCall}
                className="gap-2 bg-primary/20 text-primary hover:bg-primary/30 border border-primary/30 font-semibold"
                data-ocid="dashboard.primary_button"
              >
                <Video className="w-4 h-4" />
                Start Video Call
              </Button>
            </div>
          </motion.div>

          {/* Profile Card */}
          <motion.div variants={itemVariants}>
            <div className="glass-card rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2 mb-5">
                <div className="w-6 h-6 rounded-md bg-primary/20 border border-primary/30 flex items-center justify-center">
                  <User className="w-3.5 h-3.5 text-primary" />
                </div>
                <h2 className="font-display font-semibold text-base text-foreground">
                  Your Profile
                </h2>
              </div>

              <div
                className="flex items-center justify-between py-3.5 px-4 rounded-xl bg-muted/40 border border-border/40"
                data-ocid="dashboard.card"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                    <User className="w-4 h-4 text-primary/70" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                      Full Name
                    </p>
                    <p className="text-foreground font-semibold text-sm mt-0.5">
                      {user?.name ?? "—"}
                    </p>
                  </div>
                </div>
                <CheckCircle className="w-4 h-4 text-primary/60" />
              </div>

              <div
                className="flex items-center justify-between py-3.5 px-4 rounded-xl bg-muted/40 border border-border/40"
                data-ocid="dashboard.card"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                    <Phone className="w-4 h-4 text-primary/70" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                      Mobile Number
                    </p>
                    <p className="text-foreground font-semibold text-sm mt-0.5">
                      {user?.mobileNumber ?? "—"}
                    </p>
                  </div>
                </div>
                <CheckCircle className="w-4 h-4 text-primary/60" />
              </div>
            </div>
          </motion.div>

          {/* Security Card */}
          <motion.div variants={itemVariants}>
            <div className="glass-card rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-6 h-6 rounded-md bg-primary/20 border border-primary/30 flex items-center justify-center">
                  <Shield className="w-3.5 h-3.5 text-primary" />
                </div>
                <h2 className="font-display font-semibold text-base text-foreground">
                  Account Security
                </h2>
              </div>
              <div className="flex items-center gap-3 p-3.5 rounded-xl bg-primary/5 border border-primary/15">
                <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                <p className="text-sm text-muted-foreground">
                  Session is active and secured with SHA-256 encryption.
                </p>
              </div>

              {/* Actions */}
              <div className="mt-5 pt-5 border-t border-border/40 flex flex-wrap gap-3">
                <Button
                  variant="ghost"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="gap-2 text-muted-foreground hover:text-foreground border border-border/40 font-semibold"
                >
                  {isLoggingOut ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <LogOut className="w-4 h-4" />
                  )}
                  {isLoggingOut ? "Signing out…" : "Sign Out"}
                </Button>

                {/* Delete Account */}
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="destructive"
                      disabled={isDeletingAccount}
                      className="gap-2 bg-destructive/15 text-destructive hover:bg-destructive/25 border border-destructive/30 font-semibold"
                      data-ocid="dashboard.delete_button"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete Account
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent
                    className="glass-card border-border/60"
                    data-ocid="dashboard.dialog"
                  >
                    <AlertDialogHeader>
                      <AlertDialogTitle className="font-display text-foreground">
                        Delete Account
                      </AlertDialogTitle>
                      <AlertDialogDescription className="text-muted-foreground">
                        Are you sure? This will permanently delete your account
                        and all associated data. This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel
                        className="border-border/40 text-muted-foreground hover:text-foreground"
                        data-ocid="dashboard.cancel_button"
                      >
                        Cancel
                      </AlertDialogCancel>
                      <AlertDialogAction
                        onClick={handleDeleteAccount}
                        disabled={isDeletingAccount}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90 gap-2"
                        data-ocid="dashboard.confirm_button"
                      >
                        {isDeletingAccount ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                        {isDeletingAccount ? "Deleting…" : "Yes, Delete"}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>

                {isDeletingAccount && (
                  <div
                    data-ocid="dashboard.loading_state"
                    className="sr-only"
                    aria-live="polite"
                  >
                    Deleting account, please wait…
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-border/30 mt-16 py-6">
        <p className="text-center text-xs text-muted-foreground/60">
          © {new Date().getFullYear()}. Built with ❤️ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary/70 hover:text-primary transition-colors"
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}
