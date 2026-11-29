import type { ReactNode } from "react";

import { useAuth } from "../../context/AuthContext";
import { useRefreshToken } from "../../hooks/useRefreshToken";
import Loading from "./Loading";

type Props = {
  children: ReactNode;
};

export default function ProtectPage({ children }: Props) {
  const { auth } = useAuth();
  const { isRestoring } = useRefreshToken();

  if (isRestoring) return <Loading />;

  return auth ? children : null;
}
