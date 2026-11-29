import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import Login from "./Login";
import Signup from "./Signup";

export default function Auth() {
  const { auth } = useAuth();
  const [mode, setMode] = useState<"login" | "signup">("login");

  if (auth) return null;

  return mode === "login" ? (
    <Login onSwitch={() => setMode("signup")} />
  ) : (
    <Signup onSwitch={() => setMode("login")} />
  );
}
