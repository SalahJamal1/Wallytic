import { useMemo, useState } from "react";
import { useAccount } from "../../hooks/useAccount";
import { useTransactions, type ITransaction } from "../../hooks/useTransaction";
import { formatAmount, formatDate, getDirection } from "../../utils/helper";
import { FiArrowDown, FiArrowDownLeft, FiArrowUpRight } from "react-icons/fi";

interface IMOVEMENTS extends ITransaction {
  direction: "deposit" | "withdrawal" | "transfer";
}
function get_type(t: IMOVEMENTS) {
  return t.type === "deposit"
    ? `${t.type} from card number ****`
    : t.type === "transfer" && t.direction === "withdrawal"
      ? `transfer to @${t.receiver?.username} · #${t.receiver?.account_number}`
      : `Received from @${t.sender?.username} · #${t.sender?.account_number}`;
}

export default function Movements() {
  const { transactions, isLoading, error } = useTransactions();
  const { account } = useAccount();
  const [sorted, setSorted] = useState(false);

  const movements = useMemo(() => {
    const rows = transactions.map((t) => {
      const direction = getDirection(t.sender, account?.account_number);
      return { ...t, direction };
    });

    // Default: newest first. Sorted: largest amount first.
    return [...rows].sort((a, b) =>
      sorted
        ? b.amount - a.amount
        : new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    );
  }, [transactions, account?.account_number, sorted]);

  return (
    <section className="movements">
      <header className="movements__header">
        <h2>Transactions</h2>
        <button
          type="button"
          className="btn--sort"
          onClick={() => setSorted((s) => !s)}
          aria-pressed={sorted}
          disabled={movements.length < 2}
        >
          <FiArrowDown aria-hidden="true" />
          {sorted ? "By amount" : "By date"}
        </button>
      </header>
      <div className="movements__list">
        {isLoading || !account ? (
          <p className="movements__row">Loading transactions…</p>
        ) : error && error.status !== 404 ? (
          <p className="movements__row">Couldn't load transactions.</p>
        ) : movements.length === 0 ? (
          <p className="movements__row">No transactions yet.</p>
        ) : (
          movements.map((t) => (
            <div className="movements__row" key={t.id}>
              <span
                className={`movements__icon movements__icon--${t.direction}`}
                aria-hidden="true"
              >
                {t.direction === "deposit" ? (
                  <FiArrowDownLeft />
                ) : (
                  <FiArrowUpRight />
                )}
              </span>
              <div className="movements__info">
                <div
                  className={`movements__type movements__type--${t.direction}`}
                >
                  {get_type(t)}
                </div>
                <div className="movements__date">
                  {formatDate(t.created_at)}
                </div>
              </div>
              <div
                className={`movements__value movements__value--${t.direction}`}
              >
                {formatAmount(t.amount)} €
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
