import { FiArrowRight, FiLock, FiPlus } from "react-icons/fi";

import {
  eur,
  MAX_DEPOSIT,
  MIN_DEPOSIT,
  QUICK_AMOUNTS,
  useLoan,
} from "../../hooks/useLoan";

export default function Loan() {
  const {
    onSubmit,
    resetMutation,
    error,
    register,
    errors,
    amount,
    firstError,
    hasAmount,
    isSuccess,
    busy,
    pick,
  } = useLoan();

  return (
    <div className="operation operation--loan">
      <div className="operation__head">
        <span className="operation__icon" aria-hidden="true">
          <FiPlus />
        </span>
        <h2 className="operation__head_heading">Add money</h2>
        <span className="deposit__badge">
          <FiLock aria-hidden="true" /> Stripe
        </span>
      </div>
      <form
        className="deposit"
        noValidate
        onSubmit={onSubmit}
        onChange={() => {
          if (error) resetMutation();
        }}
      >
        <label className="form__field">
          <span className="form__label">Amount</span>
          <span
            className={`affix-input deposit__amount${
              errors.amount ? " affix-input--error" : ""
            }`}
          >
            <span className="affix-input__affix" aria-hidden="true">
              €
            </span>
            <input
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0"
              placeholder="0.00"
              aria-invalid={!!errors.amount}
              {...register("amount", {
                required: "Enter an amount",
                validate: {
                  number: (v) =>
                    !Number.isNaN(Number(v)) || "Enter a valid number",
                  minimum: (v) =>
                    Number(v) >= MIN_DEPOSIT ||
                    `Minimum deposit is ${eur.format(MIN_DEPOSIT)}`,
                  maximum: (v) =>
                    Number(v) <= MAX_DEPOSIT ||
                    `Maximum deposit is ${eur.format(MAX_DEPOSIT)}`,
                  decimals: (v) =>
                    /^\d+(\.\d{1,2})?$/.test(v.trim()) ||
                    "Use at most 2 decimal places",
                },
              })}
            />
          </span>
        </label>

        <div className="deposit__chips" role="group" aria-label="Quick amounts">
          {QUICK_AMOUNTS.map((value) => (
            <button
              key={value}
              type="button"
              className={`deposit__chip${
                amount === value ? " deposit__chip--active" : ""
              }`}
              aria-pressed={amount === value}
              onClick={() => pick(value)}
            >
              +{value} €
            </button>
          ))}
        </div>

        <div className="deposit__row">
          <label className="form__field deposit__pin">
            <span className="form__label">PIN</span>
            <input
              type="password"
              inputMode="numeric"
              autoComplete="off"
              maxLength={4}
              placeholder="••••"
              aria-invalid={!!errors.pin}
              className={`form__input${
                errors.pin ? " form__input--error" : ""
              }`}
              {...register("pin", {
                required: "Enter your PIN",
                pattern: { value: /^\d{4}$/, message: "PIN must be 4 digits" },
              })}
            />
          </label>

          <button className="deposit__submit" type="submit" disabled={busy}>
            {busy ? (
              <>
                <span className="btn-spinner" aria-hidden="true" />
                {isSuccess ? "Redirecting…" : "Processing…"}
              </>
            ) : (
              <>
                {hasAmount ? `Deposit ${eur.format(amount)}` : "Deposit"}
                <FiArrowRight aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </form>

      {firstError ? (
        <p className="operation__msg operation__msg--error" role="alert">
          {firstError}
        </p>
      ) : (
        <p className="operation__hint">
          You'll finish payment on Stripe's secure page. Funds appear once it's
          confirmed.
        </p>
      )}
    </div>
  );
}
