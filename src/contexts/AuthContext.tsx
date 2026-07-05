import { createContext, useContext, useEffect, useState, ReactNode } from "react";

export interface User {
  id: string;
  email?: string;
  user_metadata?: {
    player_name?: string;
  };
}

export interface Session {
  user: User;
}

interface AuthContextType {
  session: Session | null;
  user: User | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  session: null,
  user: null,
  loading: true,
  signOut: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkSession = () => {
      const storedUser = localStorage.getItem('crickskill_user');
      if (storedUser) {
        try {
          const user = JSON.parse(storedUser);
          setSession({ user });
        } catch (e) {
          console.error("Failed to parse stored user", e);
          setSession(null);
        }
      } else {
        setSession(null);
      }
      setLoading(false);
    };

    checkSession();

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'crickskill_user') {
        checkSession();
      }
    };

    // Custom event to trigger re-check when we update localStorage inside the app
    const handleLocalAuthChange = () => {
        checkSession();
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('local-auth-change', handleLocalAuthChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('local-auth-change', handleLocalAuthChange);
    };
  }, []);

  const signOut = async () => {
    localStorage.removeItem('crickskill_user');
    setSession(null);
    window.dispatchEvent(new Event('local-auth-change'));
  };

  return (
    <AuthContext.Provider value={{ session, user: session?.user ?? null, loading, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};
