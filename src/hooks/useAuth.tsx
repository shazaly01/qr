import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { api } from "@/integrations/api";

type UserRole = "admin" | "data_entry" | "viewer" | null;

interface User {
  id: string;
  email: string;
  role: UserRole;
}

interface Session {
  access_token: string;
  user: User;
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  role: UserRole;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUp: (email: string, password: string, displayName: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [role, setRole] = useState<UserRole>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const token = localStorage.getItem("access_token");
        if (!token) {
          setLoading(false);
          return;
        }

        const { data } = await api.get("/auth/me");
        if (data?.data?.user) {
          const authUser = data.data.user;
          setUser(authUser);
          setRole(authUser.role);
          setSession({ access_token: token, user: authUser });
        }
      } catch (error) {
        console.error("Auth error:", error);
        localStorage.removeItem("access_token");
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      const { data } = await api.post("/auth/login", { email, password });

      const sess = data?.data?.session;
      if (sess) {
        localStorage.setItem("access_token", sess.access_token);
        setSession(sess);
        setUser(sess.user);
        setRole(sess.user.role);
        return { error: null };
      }
      return { error: new Error("Invalid response format") };
    } catch (error: any) {
      return { error: error.response?.data?.error || new Error(error.message) };
    }
  };

  const signUp = async (email: string, password: string, displayName: string) => {
    try {
      // NOTE: You can implement signup backend route if needed
      // Currently, we don't allow public signup in this internal app structure
      return { error: new Error("Signup is disabled for public users") };
    } catch (error: any) {
      return { error: error.response?.data?.error || new Error(error.message) };
    }
  };

  const signOut = async () => {
    localStorage.removeItem("access_token");
    setUser(null);
    setSession(null);
    setRole(null);
  };

  return (
    <AuthContext.Provider value={{ user, session, role, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}