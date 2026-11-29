import { useQueryClient } from "@tanstack/react-query";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import { logout, SESSION_EXPIRED_EVENT } from "../api/auth";

type Props = {
  children: ReactNode;
};

interface IAUTH {
  auth: boolean;
  setAuth: Dispatch<SetStateAction<boolean>>;
  handleLogout: () => void;
}

const AuthProvider = createContext<null | IAUTH>(null);

export default function AuthContext({ children }: Props) {
  const [auth, setAuth] = useState<boolean>(() => {
    const x = localStorage.getItem("access_token");
    return !!x;
  });

  const queryClient = useQueryClient();

  const handleLogout = useCallback(() => {
    // Revoke the refresh token server-side; log out locally regardless.
    logout().catch(() => {});
    localStorage.removeItem("access_token");
    queryClient.clear();
    setAuth(false);
  }, []);

  // Refresh token expired/revoked mid-session: drop cached data and log out.
  useEffect(() => {
    const onExpired = () => {
      queryClient.clear();
      setAuth(false);
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired);
  }, [queryClient]);

  const value = useMemo(() => ({ auth, setAuth, handleLogout }), [auth]);

  return <AuthProvider value={value}>{children}</AuthProvider>;
}

export const useAuth = (): IAUTH => {
  const context = useContext(AuthProvider);
  if (!context) throw Error("Error to load context");
  return context;
};
