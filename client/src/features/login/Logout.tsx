import { useAuth } from "../../context/AuthContext";
import { useCachedAccount } from "../../hooks/useAccount";
import { FiLogOut } from "react-icons/fi";

/** Top bar shown while logged in, with the log-out action. */
export default function Logout() {
  const { auth, handleLogout } = useAuth();

  const account = useCachedAccount();
  if (!auth) return null;

  const today = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <nav className="nav">
      <div className="brand">
        <img src="/logo.png" alt="logo" className="logo" />
        <span className="brand__name">Wallet</span>
      </div>

      <div className="welcome">
        <span className="welcome__title">
          Welcome back{account ? `, ${account.account_name}` : ""} 👋
        </span>
        <span className="welcome__date">{today}</span>
      </div>

      <button type="button" className="logout-btn" onClick={handleLogout}>
        <FiLogOut aria-hidden="true" />
        <span>Log out</span>
      </button>
    </nav>
  );
}
