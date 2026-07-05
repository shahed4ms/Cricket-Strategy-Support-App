import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HashRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import BattingStrategy from "./pages/BattingStrategy";
import BowlingStrategy from "./pages/BowlingStrategy";
import FieldLearning from "./pages/FieldLearning";
import Profile from "./pages/Profile";

import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <HashRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Navigate to="/batting" replace />} />
            <Route path="/auth" element={<Auth />} />
            <Route
              path="/dashboard"
              element={<Navigate to="/batting" replace />}
            />
            <Route
              path="/batting"
              element={
                <ProtectedRoute>
                  <BattingStrategy />
                </ProtectedRoute>
              }
            />
            <Route
              path="/bowling"
              element={
                <ProtectedRoute>
                  <BowlingStrategy />
                </ProtectedRoute>
              }
            />
            <Route
              path="/field"
              element={
                <ProtectedRoute>
                  <FieldLearning />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </HashRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
