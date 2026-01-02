// src/context/AuthContext.tsx
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import { navigate } from "wouter/use-hash-location";
import api, { setAuthToken } from "../../api/index";

interface LoginData {
  token?: string;
  user?: object;
}
interface AuthContextType {
  token: string | null;
  loading: boolean;
  userDetails: string | null;
  login: (data: LoginData) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  token: null,
  loading: true,
  userDetails: null,
  login: () => {},
  logout: () => {},
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [token, setToken] = useState<string | null>(
    localStorage.getItem("auth_token")
  );

    const [userDetails, setUserDetails] = useState<string | null>(
    localStorage.getItem("auth_user")
  );
  const [loading, setLoading] = useState(true);

  const logout = async () => {
    const user = JSON.parse(localStorage.getItem("auth_user") || "{}");
    // const res = await api.post("/auth/logout", { user });
    localStorage.removeItem("auth_token");
    localStorage.removeItem("auth_user");
    setToken(null);
    setUserDetails(null);
    navigate("#/login");
  };

  const login = async (data: LoginData) => {
    if (data?.token) localStorage.setItem("auth_token", data.token);
    if (data?.user)
      localStorage.setItem("auth_user", JSON.stringify(data.user));
    setToken(data.token || null);
    setUserDetails(data.user ? JSON.stringify(data.user) : null);
    setAuthToken(data.token || null);
  };

  // 🔍 Validate token at startup
  const validateToken = useCallback(async (token: string) => {
    try {
      const res = await api.get(`auth/check-token/${token}`);
      if (!res.data?.success) throw new Error("Invalid token");
      setToken(token);
      setAuthToken(token);
      return true; // token is valid
    } catch {
      logout();
      return false;
    }
  }, [logout]);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    validateToken(token).finally(() => setLoading(false));
  }, [token, validateToken]);

  return (
    <AuthContext.Provider value={{ token, loading, logout, login, userDetails }}>
      {children}
    </AuthContext.Provider>
  );
};
// disable eslint(react-refresh/only-export-components)
export const useAuth = () => useContext(AuthContext);
