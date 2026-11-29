import { useAccount } from "../../hooks/useAccount";
import { useTransactions } from "../../hooks/useTransaction";
import Loading from "../ui/Loading";
import { formatAmount, getDirection } from "../../utils/helper";
import { FiArrowDownLeft, FiArrowUpRight } from "react-icons/fi";

export default function Summary() {
  const { transactions, isLoading, error } = useTransactions();
  const { account } = useAccount();

  if (isLoading) return <Loading label="Loading summary" fullscreen={false} />;
  // 404 just means "no transactions yet" — show zero totals instead of an error.
  if (error && error.status !== 404)
    return <p className="summary__error">Couldn't load transactions.</p>;

  let income = 0;
  let outcome = 0;
  for (const t of transactions) {
    if (getDirection(t.sender, account?.account_number) === "deposit")
      income += t.amount;
    else outcome += t.amount;
  }

  return (
    <section className="summary">
      <div className="summary__tile">
        <span className="summary__icon summary__icon--in" aria-hidden="true">
          <FiArrowDownLeft />
        </span>
        <p className="summary__label">In</p>
        <p className="summary__value summary__value--in">
          {formatAmount(income)} €
        </p>
      </div>
      <div className="summary__tile">
        <span className="summary__icon summary__icon--out" aria-hidden="true">
          <FiArrowUpRight />
        </span>
        <p className="summary__label">Out</p>
        <p className="summary__value summary__value--out">
          {formatAmount(outcome)} €
        </p>
      </div>
    </section>
  );
}
