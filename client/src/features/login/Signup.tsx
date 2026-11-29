import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { signup } from "../../api/auth";
import AuthHero from "./AuthHero";
import {
  FiAlertCircle,
  FiArrowRight,
  FiLock,
  FiMail,
  FiUser,
} from "react-icons/fi";

export type SignupFormValues = {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  confirm_password: string;
};

type Props = { onSwitch: () => void };

export default function Signup({ onSwitch }: Props) {
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<SignupFormValues>({
    defaultValues: {
      first_name: "",
      last_name: "",
      email: "",
      password: "",
      confirm_password: "",
    },
  });

  const { isPending, error, mutate } = useMutation({
    mutationKey: ["signup"],
    mutationFn: signup,
    onSuccess: () => {
      onSwitch();
    },
  });

  const onSubmit = (data: SignupFormValues) => {
    mutate(data);
  };

  return (
    <section className="auth">
      <div className="auth__card">
        <AuthHero />

        <div className="auth__panel">
          <header className="auth__head">
            <h1 className="auth__title">Create your account</h1>
            <p className="auth__subtitle">
              It only takes a minute to get started.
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
            onSubmit={handleSubmit(onSubmit)}
          >
            <div className="field-row">
              <label className="field">
                <span className="field__label">First name</span>
                <span
                  className={`field__control${errors.first_name ? " field__control--error" : ""}`}
                >
                  <FiUser aria-hidden="true" />
                  <input
                    type="text"
                    placeholder="Jane"
                    autoComplete="given-name"
                    {...register("first_name", {
                      required: "First name is required",
                    })}
                  />
                </span>
                {errors.first_name && (
                  <span className="field__error">
                    {errors.first_name.message}
                  </span>
                )}
              </label>

              <label className="field">
                <span className="field__label">Last name</span>
                <span
                  className={`field__control${errors.last_name ? " field__control--error" : ""}`}
                >
                  <FiUser aria-hidden="true" />
                  <input
                    type="text"
                    placeholder="Doe"
                    autoComplete="family-name"
                    {...register("last_name", {
                      required: "Last name is required",
                    })}
                  />
                </span>
                {errors.last_name && (
                  <span className="field__error">
                    {errors.last_name.message}
                  </span>
                )}
              </label>
            </div>

            <label className="field">
              <span className="field__label">Email</span>
              <span
                className={`field__control${errors.email ? " field__control--error" : ""}`}
              >
                <FiMail aria-hidden="true" />
                <input
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  {...register("email", {
                    required: "Email is required",
                    pattern: {
                      value: /\S+@\S+\.\S+/,
                      message: "Enter a valid email",
                    },
                  })}
                />
              </span>
              {errors.email && (
                <span className="field__error">{errors.email.message}</span>
              )}
            </label>

            <label className="field">
              <span className="field__label">Password</span>
              <span
                className={`field__control${errors.password ? " field__control--error" : ""}`}
              >
                <FiLock aria-hidden="true" />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="At least 8 characters"
                  autoComplete="new-password"
                  {...register("password", {
                    required: "Password is required",
                    minLength: {
                      value: 8,
                      message: "Use at least 8 characters",
                    },
                  })}
                />
                <button
                  type="button"
                  className="field__toggle"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </span>
              {errors.password && (
                <span className="field__error">{errors.password.message}</span>
              )}
            </label>

            <label className="field">
              <span className="field__label">Confirm password</span>
              <span
                className={`field__control${errors.confirm_password ? " field__control--error" : ""}`}
              >
                <FiLock aria-hidden="true" />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  autoComplete="new-password"
                  {...register("confirm_password", {
                    required: "Please confirm your password",
                    validate: (v) =>
                      v === getValues("password") || "Passwords do not match",
                  })}
                />
              </span>
              {errors.confirm_password && (
                <span className="field__error">
                  {errors.confirm_password.message}
                </span>
              )}
            </label>

            <button type="submit" className="auth__submit" disabled={isPending}>
              {isPending ? (
                <>
                  <span className="btn-spinner" aria-hidden="true" /> Creating
                  account…
                </>
              ) : (
                <>
                  Sign up <FiArrowRight aria-hidden="true" />
                </>
              )}
            </button>
          </form>

          <p className="auth__switch">
            Already have an account?{" "}
            <button type="button" className="auth__link" onClick={onSwitch}>
              Log in
            </button>
          </p>
        </div>
      </div>
    </section>
  );
}
