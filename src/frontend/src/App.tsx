import { Toaster } from "@/components/ui/sonner";
import { AnimatePresence } from "motion/react";
import { useEffect, useState } from "react";
import { AuthProvider, useAuth } from "./hooks/useAuth";
import DashboardPage from "./pages/DashboardPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import VideoCallPage from "./pages/VideoCallPage";

type Route = "/" | "/login" | "/register" | "/videocall";

function AppRouter() {
  const { isAuthenticated, isLoading, user } = useAuth();
  const [route, setRoute] = useState<Route>(() => {
    const path = window.location.pathname as Route;
    if (path === "/register") return "/register";
    return "/";
  });

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated && (route === "/" || route === "/videocall")) {
      setRoute("/login");
    } else if (
      isAuthenticated &&
      (route === "/login" || route === "/register")
    ) {
      setRoute("/");
    }
  }, [isAuthenticated, isLoading, route]);

  useEffect(() => {
    if (window.location.pathname !== route) {
      window.history.pushState(null, "", route);
    }
  }, [route]);

  if (isLoading) {
    return (
      <div className="auth-bg min-h-screen flex items-center justify-center">
        <div className="noise-overlay" />
        <div
          className="relative z-10 flex flex-col items-center gap-4"
          data-ocid="app.loading_state"
        >
          <div className="w-12 h-12 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center animate-pulse">
            <div className="w-5 h-5 rounded-full bg-primary/60" />
          </div>
          <p className="text-muted-foreground text-sm">Loading…</p>
        </div>
      </div>
    );
  }

  return (
    <AnimatePresence mode="wait">
      {route === "/login" && (
        <LoginPage
          key="login"
          onNavigateToRegister={() => setRoute("/register")}
          onLoginSuccess={() => setRoute("/")}
        />
      )}
      {route === "/register" && (
        <RegisterPage
          key="register"
          onNavigateToLogin={() => setRoute("/login")}
          onRegisterSuccess={() => setRoute("/")}
        />
      )}
      {route === "/" && isAuthenticated && (
        <DashboardPage
          key="dashboard"
          onLogout={() => setRoute("/login")}
          onStartVideoCall={() => setRoute("/videocall")}
        />
      )}
      {route === "/videocall" && isAuthenticated && (
        <VideoCallPage
          key="videocall"
          userName={user?.name ?? "You"}
          onEndCall={() => setRoute("/")}
        />
      )}
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Toaster
        position="top-center"
        toastOptions={{
          classNames: {
            toast: "glass-card !border-border/60 !text-foreground font-body",
            title: "!text-foreground",
            description: "!text-muted-foreground",
            success: "!border-primary/30",
            error: "!border-destructive/30",
          },
        }}
      />
      <AppRouter />
    </AuthProvider>
  );
}
