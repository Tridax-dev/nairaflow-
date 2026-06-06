import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { api, type SignupInput } from "./api";
import type { User } from "./types";

interface AuthCtx {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  signup: (input: SignupInput) => Promise<User>;
  logout: () => void;
  refresh: () => void;
}

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.ensureSeeded();
    setUser(api.currentUser());
    setLoading(false);
  }, []);

  const value: AuthCtx = {
    user,
    loading,
    async login(email, password) {
      const u = api.login(email, password);
      setUser(u);
      return u;
    },
    async signup(input) {
      const u = api.signup(input);
      setUser(u);
      return u;
    },
    logout() {
      api.logout();
      setUser(null);
    },
    refresh() {
      setUser(api.currentUser());
    },
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth must be used within AuthProvider");
  return c;
}
