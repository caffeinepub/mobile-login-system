import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowRight, Loader2, Lock, Phone, User, UserPlus } from "lucide-react";
import { motion } from "motion/react";
import { type FormEvent, useState } from "react";
import { toast } from "sonner";
import { useActor } from "../hooks/useActor";
import { useAuth } from "../hooks/useAuth";
import { hashPassword } from "../utils/crypto";

interface RegisterPageProps {
  onNavigateToLogin: () => void;
  onRegisterSuccess: () => void;
}

export default function RegisterPage({
  onNavigateToLogin,
  onRegisterSuccess,
}: RegisterPageProps) {
  const { actor } = useActor();
  const { setSession } = useAuth();
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function validate(): string | null {
    if (!name.trim()) return "Please enter your name.";
    if (!mobile.trim()) return "Please enter your mobile number.";
    if (password.length < 6) return "Password must be at least 6 characters.";
    if (password !== confirmPassword) return "Passwords do not match.";
    return null;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!actor) return;

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      const hash = await hashPassword(password);
      await actor.register(name.trim(), mobile, hash);
      // Auto-login after successful registration
      const token = await actor.login(mobile, hash);
      const profile = await actor.getProfile(token);
      setSession(token, profile);
      toast.success(`Account created! Welcome, ${profile.name}!`);
      onRegisterSuccess();
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message.includes("already")
            ? "This mobile number is already registered."
            : err.message
          : "Registration failed. Please try again.";
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  }

  const passwordsMatch =
    confirmPassword.length > 0 && password === confirmPassword;
  const passwordsMismatch =
    confirmPassword.length > 0 && password !== confirmPassword;

  return (
    <div className="auth-bg min-h-screen flex items-center justify-center p-4 py-8">
      <div className="noise-overlay" />

      <motion.div
        className="relative z-10 w-full max-w-md"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
      >
        {/* Logo / Brand */}
        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.4 }}
        >
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary/15 border border-primary/30 mb-4 shadow-lg shadow-primary/10">
            <UserPlus className="w-7 h-7 text-primary" />
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-foreground">
            Create account
          </h1>
          <p className="text-muted-foreground text-sm mt-1.5">
            Join with your mobile number
          </p>
        </motion.div>

        {/* Card */}
        <motion.div
          className="glass-card rounded-2xl p-8"
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.15, duration: 0.4 }}
        >
          <form onSubmit={handleSubmit} noValidate>
            <div className="space-y-5">
              {/* Name */}
              <div className="space-y-2">
                <Label
                  htmlFor="register-name"
                  className="text-sm font-medium text-foreground/80"
                >
                  Full Name
                </Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="register-name"
                    type="text"
                    placeholder="Alex Johnson"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="pl-10 bg-muted/60 border-border/60 focus-visible:ring-primary/50 focus-visible:border-primary/60 text-foreground placeholder:text-muted-foreground/60 h-11"
                    autoComplete="name"
                    required
                    disabled={isLoading}
                    data-ocid="register.input"
                  />
                </div>
              </div>

              {/* Mobile Number */}
              <div className="space-y-2">
                <Label
                  htmlFor="register-mobile"
                  className="text-sm font-medium text-foreground/80"
                >
                  Mobile Number
                </Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="register-mobile"
                    type="tel"
                    placeholder="+1 (555) 000-0000"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    className="pl-10 bg-muted/60 border-border/60 focus-visible:ring-primary/50 focus-visible:border-primary/60 text-foreground placeholder:text-muted-foreground/60 h-11"
                    autoComplete="tel"
                    required
                    disabled={isLoading}
                    data-ocid="register.input"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-2">
                <Label
                  htmlFor="register-password"
                  className="text-sm font-medium text-foreground/80"
                >
                  Password
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="register-password"
                    type="password"
                    placeholder="Min. 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 bg-muted/60 border-border/60 focus-visible:ring-primary/50 focus-visible:border-primary/60 text-foreground placeholder:text-muted-foreground/60 h-11"
                    autoComplete="new-password"
                    required
                    disabled={isLoading}
                    data-ocid="register.input"
                  />
                </div>
              </div>

              {/* Confirm Password */}
              <div className="space-y-2">
                <Label
                  htmlFor="register-confirm"
                  className="text-sm font-medium text-foreground/80"
                >
                  Confirm Password
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="register-confirm"
                    type="password"
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={`pl-10 bg-muted/60 border-border/60 focus-visible:ring-primary/50 h-11 text-foreground placeholder:text-muted-foreground/60 transition-colors ${
                      passwordsMismatch
                        ? "border-destructive/60 focus-visible:ring-destructive/40"
                        : passwordsMatch
                          ? "border-green-500/40 focus-visible:ring-green-500/30"
                          : ""
                    }`}
                    autoComplete="new-password"
                    required
                    disabled={isLoading}
                    data-ocid="register.input"
                  />
                </div>
                {passwordsMismatch && (
                  <p
                    className="text-destructive text-xs mt-1"
                    data-ocid="register.error_state"
                  >
                    Passwords do not match
                  </p>
                )}
                {passwordsMatch && (
                  <p className="text-green-400 text-xs mt-1">
                    Passwords match ✓
                  </p>
                )}
              </div>

              {/* Error State */}
              {error && (
                <motion.div
                  data-ocid="register.error_state"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="rounded-lg bg-destructive/10 border border-destructive/30 px-4 py-3"
                >
                  <p className="text-destructive text-sm font-medium">
                    {error}
                  </p>
                </motion.div>
              )}

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={
                  isLoading || !name || !mobile || !password || !confirmPassword
                }
                className="w-full h-11 font-semibold bg-primary text-primary-foreground hover:bg-primary/90 transition-all duration-200 shadow-lg shadow-primary/20 group"
                data-ocid="register.submit_button"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating account…
                  </>
                ) : (
                  <>
                    Create Account
                    <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </>
                )}
              </Button>

              {isLoading && (
                <div
                  data-ocid="register.loading_state"
                  className="sr-only"
                  aria-live="polite"
                >
                  Creating your account, please wait…
                </div>
              )}
            </div>
          </form>

          {/* Separator */}
          <div className="flex items-center gap-3 my-6">
            <div className="h-px flex-1 bg-border/60" />
            <span className="text-xs text-muted-foreground">
              Already registered?
            </span>
            <div className="h-px flex-1 bg-border/60" />
          </div>

          {/* Login Link */}
          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <button
              type="button"
              onClick={onNavigateToLogin}
              className="text-primary font-semibold hover:text-primary/80 transition-colors underline-offset-4 hover:underline"
              data-ocid="register.link"
            >
              Sign in
            </button>
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
}
