import Balance from "./Balance";
import Loan from "./Loan";
import Movements from "./Movements";
import Summary from "./Summary";
import Transfers from "./Transfers";
import { useAccount } from "../../hooks/useAccount";
import NewAccount from "./NewAccount";
import Loading from "../ui/Loading";
import Timer from "./Timer";
import Chatbot from "./Chatbot";

export default function AccountGate() {
  const { account, error, isLoading, hasNoAccount } = useAccount();

  if (isLoading) return <Loading label="Loading your account" />;
  if (hasNoAccount) return <NewAccount />;

  if (error || !account)
    return (
      <div className="auth__alert" role="alert">
        {error?.message ?? "Could not load your account"}
      </div>
    );

  return (
    <>
      <main className="app">
        <div className="app__main">
          {/* BALANCE */}
          <Balance />
          {/* SUMMARY */}
          <Summary />
          {/* MOVEMENTS */}
          <Movements />
        </div>

        <aside className="app__side">
          <h2 className="side__title">Quick actions</h2>
          {/* OPERATION: TRANSFERS */}
          <Transfers />
          {/* OPERATION: LOAN */}
          <Loan />
          {/* OPERATION: CLOSE */}
          {/* <Close /> */}
          {/* LOGOUT TIMER */}
          <Timer />
        </aside>
      </main>
      <Chatbot />
    </>
  );
}
