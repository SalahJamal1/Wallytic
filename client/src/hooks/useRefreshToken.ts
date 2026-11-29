import { useEffect, useState } from "react";
import { getValidToken, refreshAccessToken } from "../api/auth";
import { useAuth } from "../context/AuthContext";

export function useRefreshToken() {
  const { setAuth } = useAuth();
  const [isRestoring, setIsRestoring] = useState(true);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const token =
        getValidToken() ?? (await refreshAccessToken().catch(() => null));

      if (cancelled) return;
      setAuth(!!token);
      setIsRestoring(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [setAuth]);

  return { isRestoring };
}
