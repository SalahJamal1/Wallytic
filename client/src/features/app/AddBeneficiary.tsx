import { createPortal } from "react-dom";

import { FiUserPlus, FiX } from "react-icons/fi";
import {
  ADD_METHODS,
  type IBeneficiary,
  type AddMethod,
} from "../../api/apiBeneficiary";
import { useAddBeneficiaries } from "../../hooks/useBeneficiaries";

interface Props {
  initial?: string;
  onAdded: (b: IBeneficiary) => void;
  onCancel: () => void;
}

export default function AddBeneficiary({
  initial = "",
  onAdded,
  onCancel,
}: Props) {
  const {
    errors,
    dialogRef,
    error,
    register,
    onSubmit,
    isPending,
    changeMethod,
    method,
    current,
    looksLikeUsername,
    looksLikeNumber,
  } = useAddBeneficiaries(initial, onAdded);

  const message =
    errors.account_name?.message ||
    errors.identifier?.message ||
    error?.message;

  return createPortal(
    <dialog
      ref={dialogRef}
      className="modal"
      aria-labelledby="add-beneficiary-title"
      // Escape key → native "cancel" event
      onCancel={(e) => {
        e.preventDefault();
        onCancel();
      }}
      // Click on the backdrop (the dialog element itself, not its content)
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <form
        className="modal__body"
        noValidate
        onSubmit={(e) => {
          e.stopPropagation();
          onSubmit(e);
        }}
        onChange={(e) => e.stopPropagation()}
      >
        <div className="modal__head">
          <span className="operation__icon" aria-hidden="true">
            <FiUserPlus />
          </span>
          <h2 id="add-beneficiary-title" className="modal__title">
            New beneficiary
          </h2>
          <button
            type="button"
            className="modal__close"
            aria-label="Close"
            onClick={onCancel}
          >
            <FiX aria-hidden="true" />
          </button>
        </div>

        <div
          className="segmented modal__segmented"
          role="radiogroup"
          aria-label="Add by"
        >
          {(Object.keys(ADD_METHODS) as AddMethod[]).map((key) => (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={method === key}
              className={`segmented__option${
                method === key ? " segmented__option--active" : ""
              }`}
              onClick={() => changeMethod(key)}
            >
              {ADD_METHODS[key].short}
            </button>
          ))}
        </div>

        <label className="form__field">
          <span className="form__label">Name</span>
          <input
            className={`form__input${errors.account_name ? " form__input--error" : ""}`}
            placeholder="e.g. Sarah Ahmed"
            autoComplete="off"
            autoFocus={!looksLikeNumber && !looksLikeUsername}
            {...register("account_name", { required: "Enter a name" })}
          />
        </label>

        <label className="form__field">
          <span className="form__label">{current.label}</span>
          <span
            className={`affix-input${
              errors.identifier ? " affix-input--error" : ""
            }`}
          >
            <span className="affix-input__affix" aria-hidden="true">
              {current.symbol}
            </span>
            <input
              placeholder={current.placeholder}
              inputMode={current.inputMode}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              autoFocus={looksLikeNumber || looksLikeUsername}
              {...register("identifier", {
                required: `Enter a ${current.label.toLowerCase()}`,
                pattern: {
                  value: current.rules.pattern,
                  message: current.rules.message,
                },
              })}
            />
          </span>
        </label>

        {message ? (
          <p className="operation__msg operation__msg--error" role="alert">
            {message}
          </p>
        ) : (
          <p className="operation__hint">
            We'll look up the account and save it to your list.
          </p>
        )}

        <div className="modal__actions">
          <button type="button" className="modal__btn" onClick={onCancel}>
            Cancel
          </button>
          <button
            type="submit"
            className="modal__btn modal__btn--primary"
            disabled={isPending}
          >
            {isPending ? (
              <span className="btn-spinner" aria-hidden="true" />
            ) : (
              "Save beneficiary"
            )}
          </button>
        </div>
      </form>
    </dialog>,
    document.body,
  );
}
