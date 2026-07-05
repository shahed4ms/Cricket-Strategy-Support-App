import { useState, useEffect, useRef } from "react";
import { useNavigate, useSearchParams, Navigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAuth, User } from "@/contexts/AuthContext";
import logoImage from "@/assets/Screenshot_2026-03-14_101851-removebg-preview.png";
import cricketBatsman from "@/assets/cricket-batsman-new.avif";

const Auth = () => {
  const [searchParams] = useSearchParams();
  const [isSignup, setIsSignup] = useState(
    searchParams.get("signup") === "true",
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { session, loading } = useAuth();
  const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3001";
  const googleClientRef = useRef<any>(null);

  useEffect(() => {
    const initGoogleClient = () => {
      if ((window as any).google) {
        googleClientRef.current = (
          window as any
        ).google.accounts.oauth2.initTokenClient({
          client_id:
            "704322719555-958aa5sa3m5005k9uv7u2g92vhn4vv4q.apps.googleusercontent.com",
          scope: "email profile openid",
          callback: async (tokenResponse: any) => {
            if (tokenResponse?.error) {
              console.error("Google token client error:", tokenResponse);
              toast({
                title: "Google login error",
                description:
                  tokenResponse.error_description || tokenResponse.error,
                variant: "destructive",
              });
              return;
            }

            if (!tokenResponse?.access_token) {
              console.error("Missing Google access token:", tokenResponse);
              toast({
                title: "Google login error",
                description: "No access token received from Google.",
                variant: "destructive",
              });
              return;
            }

            try {
              const res = await fetch(`${API_BASE}/api/verify`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  access_token: tokenResponse.access_token,
                }),
              });

              const backendData = await res.json();

              if (!res.ok || !backendData.success) {
                console.error("Google verification failed:", backendData);
                toast({
                  title: "Verification failed",
                  description:
                    backendData.error || "Unable to verify Google login.",
                  variant: "destructive",
                });
                return;
              }

              const dbUser = backendData.user;
              const user: User = {
                id: dbUser.id,
                email: dbUser.email,
                user_metadata: {
                  player_name: dbUser.name,
                  avatar_url: dbUser.avatar_url,
                },
              };

              localStorage.setItem("crickskill_user", JSON.stringify(user));
              window.dispatchEvent(new Event("local-auth-change"));
              toast({
                title: "Success",
                description: "Logged in with Google successfully.",
              });
              navigate("/dashboard");
            } catch (err: any) {
              console.error("Error sending token to backend:", err);
              toast({
                title: "Error",
                description: err?.message || "Failed to verify Google login.",
                variant: "destructive",
              });
            }
          },
        });
      }
    };

    if ((window as any).google) {
      initGoogleClient();
    } else {
      const scriptInterval = setInterval(() => {
        if ((window as any).google) {
          clearInterval(scriptInterval);
          initGoogleClient();
        }
      }, 500);
      return () => clearInterval(scriptInterval);
    }
  }, [navigate, toast]);

  if (!loading && session) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleGoogleLogin = async () => {
    if (googleClientRef.current) {
      googleClientRef.current.requestAccessToken();
    } else {
      toast({
        title: "Error",
        description: "Google login is still loading, please try again.",
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSignup && password !== confirmPassword) {
      toast({
        title: "Error",
        description: "Passwords do not match",
        variant: "destructive",
      });
      return;
    }
    setSubmitting(true);

    try {
      if (isSignup) {
        // Send to backend? Or just mock. Let's still use mock for email/pass
        const newUser: User = {
          id: crypto.randomUUID(),
          email,
          user_metadata: { player_name: name },
        };
        localStorage.setItem("crickskill_user", JSON.stringify(newUser));
        window.dispatchEvent(new Event("local-auth-change"));
        toast({
          title: "Welcome!",
          description: "Account created successfully.",
        });
        navigate("/dashboard");
      } else {
        const existingData = localStorage.getItem("crickskill_user");
        if (!existingData) {
          const mockUser: User = {
            id: crypto.randomUUID(),
            email,
            user_metadata: { player_name: email.split("@")[0] },
          };
          localStorage.setItem("crickskill_user", JSON.stringify(mockUser));
        } else {
          const user: User = JSON.parse(existingData);
          user.email = email;
          localStorage.setItem("crickskill_user", JSON.stringify(user));
        }
        window.dispatchEvent(new Event("local-auth-change"));
        toast({ title: "Success", description: "Logged in successfully." });
        navigate("/dashboard");
      }
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.message || "An error occurred",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="h-screen w-screen overflow-hidden bg-[hsl(220,30%,8%)] flex">
      {/* Left panel — Form */}
      <div className="flex-1 flex flex-col justify-center px-8 md:px-16 lg:px-24 py-10 relative z-10">
        {/* Brand */}
        <motion.div
          className="flex items-center gap-3 mb-12"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <img
            src={logoImage}
            alt="CrickSkill Pro Logo"
            className="w-12 h-12 object-contain"
          />
          <span className="font-display text-2xl text-foreground tracking-wider">
            CRICK<span className="text-secondary">SKILL</span> PRO
          </span>
        </motion.div>

        {/* Heading */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h1 className="font-display text-4xl md:text-5xl text-foreground tracking-wide leading-tight">
            {isSignup ? "CREATE\nACCOUNT" : "WELCOME\nBACK"}
          </h1>
          <p className="text-muted-foreground text-sm mt-3 max-w-xs">
            {isSignup
              ? "Join the community and elevate your cricket game."
              : "Sign in to continue your cricket journey."}
          </p>
        </motion.div>

        {/* Social login */}
        <motion.div
          className="flex gap-3 mb-5 max-w-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <Button
            type="button"
            variant="outline"
            className="w-full h-11 gap-2 bg-[hsl(220,25%,13%)] border-border/40 hover:bg-[hsl(220,25%,18%)] text-foreground"
            onClick={handleGoogleLogin}
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
            </svg>
            Continue with Google
          </Button>
        </motion.div>

        {/* Divider */}
        <div className="max-w-sm flex items-center gap-3 mb-5">
          <div className="flex-1 h-px bg-border/40" />
          <span className="text-xs text-muted-foreground tracking-widest">
            OR
          </span>
          <div className="flex-1 h-px bg-border/40" />
        </div>

        {/* Form */}
        <AnimatePresence mode="wait">
          <motion.form
            key={isSignup ? "signup" : "login"}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.2 }}
            onSubmit={handleSubmit}
            className="max-w-sm"
          >
            <div className="space-y-4">
              {isSignup && (
                <div className="space-y-1.5">
                  <Label
                    htmlFor="name"
                    className="text-xs font-display tracking-widest text-muted-foreground"
                  >
                    NAME
                  </Label>
                  <Input
                    id="name"
                    type="text"
                    placeholder="Enter your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="bg-[hsl(220,25%,13%)] border-border/40 h-11 text-foreground placeholder:text-muted-foreground/40"
                    required
                    maxLength={100}
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <Label
                  htmlFor="email"
                  className="text-xs font-display tracking-widest text-muted-foreground"
                >
                  EMAIL
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-[hsl(220,25%,13%)] border-border/40 h-11 text-foreground placeholder:text-muted-foreground/40"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="password"
                  className="text-xs font-display tracking-widest text-muted-foreground"
                >
                  {isSignup ? "CREATE PASSWORD" : "PASSWORD"}
                </Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-[hsl(220,25%,13%)] border-border/40 h-11 text-foreground placeholder:text-muted-foreground/40"
                  required
                  minLength={6}
                />
              </div>

              {isSignup && (
                <div className="space-y-1.5">
                  <Label
                    htmlFor="confirmPassword"
                    className="text-xs font-display tracking-widest text-muted-foreground"
                  >
                    CONFIRM PASSWORD
                  </Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="bg-[hsl(220,25%,13%)] border-border/40 h-11 text-foreground placeholder:text-muted-foreground/40"
                    required
                    minLength={6}
                  />
                </div>
              )}

              <Button
                type="submit"
                className="w-full font-display tracking-[0.2em] text-sm h-12 mt-2 bg-primary hover:bg-primary/90 text-primary-foreground"
                disabled={submitting}
              >
                {submitting ? "..." : isSignup ? "REGISTER" : "LOGIN"}
              </Button>

              <p className="text-center text-sm text-muted-foreground pt-1">
                {isSignup ? "Have an account?" : "Don't have an account?"}{" "}
                <button
                  type="button"
                  onClick={() => setIsSignup(!isSignup)}
                  className="text-primary font-semibold hover:underline"
                >
                  {isSignup ? "Login" : "Sign Up"}
                </button>
              </p>
            </div>
          </motion.form>
        </AnimatePresence>
      </div>

      {/* Right panel — Hero image */}
      <div className="hidden md:block w-[50%] lg:w-[55%] relative">
        <img
          src={cricketBatsman}
          alt="Cricket batsman in action"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        {/* Subtle left-edge gradient for seamless blend */}
      </div>
    </div>
  );
};

export default Auth;
