import { FiArrowRight, FiX } from "react-icons/fi";

export default function Close() {
  return (
    <div className="operation operation--close">
      <div className="operation__head">
        <span className="operation__icon" aria-hidden="true">
          <FiX />
        </span>
        <h2>Close account</h2>
      </div>
      <form className="form form--close">
        <label className="form__field">
          <span className="form__label">Confirm user</span>
          <input type="text" className="form__input form__input--user" />
        </label>
        <label className="form__field">
          <span className="form__label">Confirm PIN</span>
          <input
            type="password"
            maxLength={6}
            className="form__input form__input--pin"
          />
        </label>
        <button
          className="form__btn form__btn--close"
          aria-label="Close account"
        >
          <FiArrowRight aria-hidden="true" />
        </button>
      </form>
    </div>
  );
}
