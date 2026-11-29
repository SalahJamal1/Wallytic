import Auth from "./features/login/Auth";
import Logout from "./features/login/Logout";
import ThemeToggle from "./features/theme/ThemeToggle";
import ThemeContext from "./context/ThemeContext";
import ProtectPage from "./features/ui/ProtectPage";
import AuthContext from "./context/AuthContext";
import AccountGate from "./features/app/AccountGate";

function App() {
  return (
    <ThemeContext>
      <AuthContext>
        <ThemeToggle />

        <Auth />
        <Logout />

        <ProtectPage>
          <AccountGate />
        </ProtectPage>
      </AuthContext>
    </ThemeContext>
  );
}

export default App;
