import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { motion } from "framer-motion";
import { Suspense } from "react";
import CricketScene3D from "@/components/CricketScene3D";
import BottomNav from "@/components/BottomNav";

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { session, loading } = useAuth();

  if (loading) {
    return (
      <div className="h-screen w-screen overflow-hidden relative bg-background">
        {/* 3D Scene */}
        <Suspense fallback={<div className="absolute inset-0 bg-background" />}>
          <CricketScene3D />
        </Suspense>

        {/* Overlay gradient */}
        <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-background via-transparent to-background/30" />

        {/* Top-right title badge */}
        <motion.div
          className="absolute top-8 right-8 z-10"
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          <div className="bg-primary/90 backdrop-blur-sm px-5 py-2 skew-x-[-6deg] border-l-4 border-secondary">
            <span className="font-display text-2xl md:text-3xl font-bold tracking-wider text-primary-foreground skew-x-[6deg] block">
              CRICK<span className="text-secondary">SKILL</span> PRO
            </span>
          </div>
        </motion.div>

        {/* Bottom info bar */}
        <motion.div
          className="absolute bottom-0 left-0 right-0 z-10"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.5 }}
        >
          <div className="bg-gradient-to-t from-background via-background/90 to-transparent pt-16 pb-8 px-8">
            <div className="max-w-2xl mx-auto text-center space-y-3">
              <div className="flex items-center justify-center gap-2">
                <span className="text-3xl">🏏</span>
                <h2 className="font-display text-xl font-bold tracking-widest text-foreground">
                  LOADING YOUR SESSION
                </h2>
              </div>
              <p className="text-muted-foreground text-sm leading-relaxed max-w-md mx-auto">
                Train smarter. Play harder. Your cricket journey continues...
              </p>
              {/* Progress bar */}
              <div className="w-48 h-1 bg-muted rounded-full mx-auto overflow-hidden mt-4">
                <motion.div
                  className="h-full bg-primary rounded-full"
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 2, ease: "easeInOut" }}
                />
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/auth" replace />;
  }

  return (
    <>
      <div className="pb-20">{children}</div>
      <BottomNav />
    </>
  );
};

export default ProtectedRoute;
