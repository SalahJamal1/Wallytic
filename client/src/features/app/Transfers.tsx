import { Controller } from "react-hook-form";
import Select from "react-select";
import AddBeneficiary from "./AddBeneficiary";

import type { IBeneficiary } from "../../api/apiBeneficiary";

import { FiArrowRight, FiRepeat } from "react-icons/fi";
import MenuWithAdd, {
  METHODS,
  selectStyles,
  type TransferMethod,
  AddNewContext,
} from "./MenuWithAdd";
import BeneficiaryOption from "./BeneficiaryOption";
import { useTransfer } from "../../hooks/useTransfer";
import { useBeneficiaries } from "../../hooks/useBeneficiaries";

export default function Transfers() {
  const {
    method,
    changeMethod,
    onSubmit,
    error,
    resetMutation,
    sent,
    setSent,
    isBeneficiary,
    control,
    setAdding,

    current,
    adding,
    setValue,
    errors,
    recipientField,
    firstError,
    isPending,
    register,
  } = useTransfer();
  const { beneficiaries, isLoading: loadingBeneficiaries } =
    useBeneficiaries(isBeneficiary);

  return (
    <div className="operation operation--transfer">
      <div className="operation__head transfer__head">
        <span className="operation__icon" aria-hidden="true">
          <FiRepeat />
        </span>
        <h2 className="operation__head_heading">Transfer money</h2>

        <div className="segmented" role="radiogroup" aria-label="Send to">
          {(Object.keys(METHODS) as TransferMethod[]).map((key) => (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={method === key}
              title={`Send by ${METHODS[key].label.toLowerCase()}`}
              className={`segmented__option${
                method === key ? " segmented__option--active" : ""
              }`}
              onClick={() => changeMethod(key)}
            >
              {METHODS[key].short}
            </button>
          ))}
        </div>
      </div>
      <form
        className="transfer"
        noValidate
        onSubmit={onSubmit}
        onChange={() => {
          if (error) resetMutation();
          if (sent) setSent(null);
        }}
      >
        {isBeneficiary ? (
          <div className="form__field">
            <span className="form__label" id="beneficiary-label">
              To beneficiary
            </span>
            <Controller
              name="beneficiary"
              control={control}
              rules={{
                validate: (v) =>
                  !isBeneficiary || !!v || "Choose a beneficiary",
              }}
              render={({ field }) => (
                <AddNewContext.Provider value={setAdding}>
                  <Select<IBeneficiary, false>
                    inputId="beneficiary-select"
                    aria-labelledby="beneficiary-label"
                    ref={field.ref}
                    value={field.value}
                    onBlur={field.onBlur}
                    onChange={(b) => {
                      field.onChange(b);
                      if (error) resetMutation();
                      if (sent) setSent(null);
                    }}
                    options={beneficiaries}
                    isLoading={loadingBeneficiaries}
                    isClearable
                    isSearchable
                    placeholder={current.placeholder}
                    noOptionsMessage={({ inputValue }) =>
                      inputValue
                        ? `No beneficiary matches "${inputValue}"`
                        : "No saved beneficiaries yet"
                    }
                    getOptionValue={(b) => String(b.id)}
                    getOptionLabel={(b) =>
                      `${b.account_name} ${b.username} ${b.account_number}`
                    }
                    formatOptionLabel={(b, { context }) =>
                      context === "menu" ? (
                        <BeneficiaryOption b={b} />
                      ) : (
                        `${b.account_name} · #${b.account_number}`
                      )
                    }
                    styles={selectStyles}
                    components={{ MenuList: MenuWithAdd }}
                  />
                </AddNewContext.Provider>
              )}
            />
            {adding !== null && (
              <AddBeneficiary
                initial={adding}
                onCancel={() => setAdding(null)}
                onAdded={(b) => {
                  setAdding(null);
                  setValue("beneficiary", b, { shouldValidate: true });
                }}
              />
            )}
          </div>
        ) : (
          <label className="form__field">
            <span className="form__label">
              To {current.label.toLowerCase()}
            </span>
            <span
              className={`affix-input${
                errors.recipient ? " affix-input--error" : ""
              }`}
            >
              <span className="affix-input__affix" aria-hidden="true">
                {current.symbol}
              </span>
              <input
                {...recipientField}
                type="text"
                inputMode={current.inputMode}
                autoComplete="off"
                placeholder={current.placeholder}
                onChange={(e) => recipientField.onChange(e)}
              />
            </span>
          </label>
        )}

        <div className="transfer__row">
          <label className="form__field">
            <span className="form__label">Amount</span>
            <span
              className={`affix-input${
                errors.amount ? " affix-input--error" : ""
              }`}
            >
              <input
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0"
                placeholder="0.00"
                {...register("amount", {
                  required: "Enter an amount",
                  validate: (v) =>
                    Number(v) > 0 || "Amount must be greater than 0",
                })}
              />
              <span className="affix-input__affix" aria-hidden="true">
                €
              </span>
            </span>
          </label>

          <label className="form__field transfer__pin">
            <span className="form__label">PIN</span>
            <input
              type="password"
              inputMode="numeric"
              autoComplete="off"
              maxLength={4}
              minLength={4}
              placeholder="••••"
              className={`form__input${
                errors.pin ? " form__input--error" : ""
              }`}
              {...register("pin", {
                required: "Enter your PIN",
                pattern: { value: /^\d{4}$/, message: "PIN must be 4 digits" },
              })}
            />
          </label>

          <button
            className="form__btn"
            type="submit"
            aria-label="Send money"
            disabled={isPending}
          >
            {isPending ? (
              <span className="btn-spinner" aria-hidden="true" />
            ) : (
              <FiArrowRight aria-hidden="true" />
            )}
          </button>
        </div>
      </form>

      {firstError ? (
        <p className="operation__msg operation__msg--error" role="alert">
          {firstError}
        </p>
      ) : sent ? (
        <p className="operation__msg operation__msg--success" role="status">
          ✓ {sent}
        </p>
      ) : (
        <p className="operation__hint">
          Funds arrive instantly. Your PIN confirms the transfer.
        </p>
      )}
    </div>
  );
}
