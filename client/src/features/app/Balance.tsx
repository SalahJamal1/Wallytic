import { useState } from "react";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { useAccount } from "../../hooks/useAccount";
import { formatAmount, formatDate } from "../../utils/helper";
import CopyId from "./CopyId";

export default function Balance() {
  const { account } = useAccount();
  const [show, setShow] = useState<boolean>(false);

  return (
    <section className="balance">
      <div className="balance__top">
        <p className="balance__label">Current balance</p>
        <span className="balance__chip">EUR</span>
      </div>
      <div className="balance__row">
        <p className="balance__value" aria-live="polite">
          {show ? `${formatAmount(account?.balance ?? 0)} €` : "****** €"}
        </p>
        <button
          type="button"
          className="balance__toggle"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? "Hide balance" : "Show balance"}
          aria-pressed={show}
          title={show ? "Hide balance" : "Show balance"}
        >
          {show ? <FiEyeOff size={20} /> : <FiEye size={20} />}
        </button>
      </div>
      <div className="balance__bottom">
        <div className="balance__ids">
          <CopyId symbol="@" value={account?.username} label="username" />
          <CopyId
            symbol="#"
            value={account?.account_number}
            label="account number"
          />
        </div>
        <p className="balance__date">
          Since <span className="date">{formatDate(account?.created_at)}</span>
        </p>
      </div>
    </section>
  );
}
