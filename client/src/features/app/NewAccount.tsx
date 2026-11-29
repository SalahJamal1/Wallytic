import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { open_account } from "../../api/apiAccount";
import type { ApiError, IAccount } from "../../hooks/useAccount";
import { FiAlertCircle, FiArrowRight } from "react-icons/fi";

export type NewAccountForm = {
  username: string;
  pin: string;
  confirm_pin: string;
};

export default function NewAccount() {
  const queryClient = useQueryClient();
  const [showPin, setShowPin] = useState(false);

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<NewAccountForm>({
    defaultValues: { username: "", pin: "", confirm_pin: "" },
  });

  const { mutate, error, isPending } = useMutation<
    IAccount,
    ApiError,
    NewAccountForm
  >({
    mutationKey: ["new-account"],
    mutationFn: open_account,
    onSuccess: (account) => {
      // Put the new account in the cache so the dashboard renders immediately.
      queryClient.setQueryData(["account"], account);
    },
    onError: (err) => {
      // Account already exists (e.g. created in another tab) — just reload it.
      if (
        err.status === 409 &&
        err.message.includes("already has an account")
      ) {
        queryClient.invalidateQueries({ queryKey: ["account"] });
      }
    },
  });

  return (
    <section className="auth">
      <div className="auth__card auth__card--single">
        <div className="auth__panel">
          <header className="auth__head">
            <h1 className="auth__title">Open your wallet account</h1>
            <p className="auth__subtitle">
              You don't have an account yet. Choose a username and a 4-digit PIN
              to get started.
            </p>
          </header>

          {error?.message && (
            <div className="auth__alert" role="alert">
              <FiAlertCircle aria-hidden="true" />
              {error.message}
            </div>
          )}

          <form
            className="auth__form"
            noValidate
            onSubmit={handleSubmit((data) => mutate(data))}
          >
            <label className="field">
              <span className="field__label">Username</span>
              <span
                className={`field__control${errors.username ? " field__control--error" : ""}`}
              >
                <input
                  type="text"
                  placeholder="janedoe"
                  autoComplete="off"
                  {...register("username", {
                    required: "Username is required",
                    minLength: { value: 2, message: "At least 2 characters" },
                    maxLength: { value: 50, message: "At most 50 characters" },
                  })}
                />
              </span>
              {errors.username && (
                <span className="field__error">{errors.username.message}</span>
              )}
            </label>

            <div className="field-row">
              <label className="field">
                <span className="field__label">PIN</span>
                <span
                  className={`field__control${errors.pin ? " field__control--error" : ""}`}
                >
                  <input
                    type={showPin ? "text" : "password"}
                    inputMode="numeric"
                    maxLength={4}
                    placeholder="••••"
                    autoComplete="new-password"
                    {...register("pin", {
                      required: "PIN is required",
                      pattern: {
                        value: /^[1-9]\d{3}$/,
                        message: "4 digits, not starting with 0",
                      },
                    })}
                  />
                  <button
                    type="button"
                    className="field__toggle"
                    onClick={() => setShowPin((s) => !s)}
                    aria-label={showPin ? "Hide PIN" : "Show PIN"}
                  >
                    {showPin ? "Hide" : "Show"}
                  </button>
                </span>
                {errors.pin && (
                  <span className="field__error">{errors.pin.message}</span>
                )}
              </label>

              <label className="field">
                <span className="field__label">Confirm PIN</span>
                <span
                  className={`field__control${errors.confirm_pin ? " field__control--error" : ""}`}
                >
                  <input
                    type={showPin ? "text" : "password"}
                    inputMode="numeric"
                    maxLength={4}
                    placeholder="••••"
                    autoComplete="new-password"
                    {...register("confirm_pin", {
                      required: "Please confirm your PIN",
                      validate: (v) =>
                        v === getValues("pin") || "PINS do not match",
                    })}
                  />
                </span>
                {errors.confirm_pin && (
                  <span className="field__error">
                    {errors.confirm_pin.message}
                  </span>
                )}
              </label>
            </div>

            <button type="submit" className="auth__submit" disabled={isPending}>
              {isPending ? (
                <>
                  <span className="btn-spinner" aria-hidden="true" /> Opening
                  account…
                </>
              ) : (
                <>
                  Open account <FiArrowRight aria-hidden="true" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
