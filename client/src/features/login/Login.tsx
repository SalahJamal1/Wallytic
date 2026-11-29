import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { login, setAccessToken } from "../../api/auth";
import { useAuth } from "../../context/AuthContext";
import AuthHero from "./AuthHero";
import { FiAlertCircle, FiArrowRight, FiLock, FiMail } from "react-icons/fi";

export type LoginFormValues = {
  email: string;
  password: string;
};

type Props = { onSwitch?: () => void };

export default function Login({ onSwitch }: Props) {
  const { auth, setAuth } = useAuth();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    defaultValues: { email: "", password: "" },
  });

  const { mutate, error, isPending } = useMutation({
    mutationKey: ["login"],
    mutationFn: login,
    onSuccess: (data: any) => {
      const token = data?.access_token;
      if (token) setAccessToken(token);
      setAuth(!!token);
    },
  });

  const onSubmit = (data: LoginFormValues) => mutate(data);

  if (auth) return null;

  return (
    <section className="auth">
      <div className="auth__card">
        <AuthHero />

        {/* RIGHT: form */}
        <div className="auth__panel">
          <header className="auth__head">
            <h1 className="auth__title">Welcome back</h1>
            <p className="auth__subtitle">
              Log in to your account to continue.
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
            onSubmit={handleSubmit(onSubmit)}
            noValidate
          >
            <label className="field">
              <span className="field__label">Email</span>
              <span
                className={`field__control${errors.email ? " field__control--error" : ""}`}
              >
                <FiMail aria-hidden="true" />
                <input
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="username"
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
                  placeholder="••••••••"
                  autoComplete="current-password"
                  {...register("password", {
                    required: "Password is required",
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

            <button type="submit" className="auth__submit" disabled={isPending}>
              {isPending ? (
                <>
                  <span className="btn-spinner" aria-hidden="true" /> Logging
                  in…
                </>
              ) : (
                <>
                  Log in <FiArrowRight aria-hidden="true" />
                </>
              )}
            </button>
          </form>

          {onSwitch && (
            <p className="auth__switch">
              New user?{" "}
              <button type="button" className="auth__link" onClick={onSwitch}>
                Register
              </button>
            </p>
          )}

          <p className="auth__foot">
            For your security, you'll be logged out after 5 minutes of
            inactivity.
          </p>
        </div>
      </div>
    </section>
  );
}
