import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import {
  deposit,
  type DepositPayload,
  type DepositResponse,
} from "../api/apiAccount";
import type { ApiError } from "./useAccount";

type DepositFormValues = {
  amount: string;
  pin: string;
};

export const MIN_DEPOSIT = 0.5;
export const MAX_DEPOSIT = 10_000;
export const QUICK_AMOUNTS = [10, 50, 100, 250];

export const eur = new Intl.NumberFormat(undefined, {
  style: "currency",
  currency: "EUR",
});

export function useLoan() {
  // react-hook-form + React Compiler: see note in Transfers.tsx.
  "use no memo";
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<DepositFormValues>({
    defaultValues: { amount: "", pin: "" },
  });

  const {
    mutate,
    isPending,
    isSuccess,
    error,
    reset: resetMutation,
  } = useMutation<DepositResponse, ApiError, DepositPayload>({
    mutationKey: ["deposit"],
    mutationFn: deposit,
    // Payment happens on Stripe's hosted page; the webhook credits the account.
    onSuccess: ({ checkout_url }) => {
      window.location.assign(checkout_url);
    },
  });

  const onSubmit = (values: DepositFormValues) => {
    mutate({
      amount: Math.round(Number(values.amount) * 100) / 100,
      pin: Number(values.pin),
    });
  };

  const amount = Number(watch("amount"));
  const hasAmount =
    !errors.amount && amount >= MIN_DEPOSIT && amount <= MAX_DEPOSIT;
  const firstError =
    errors.amount?.message || errors.pin?.message || error?.message;
  const busy = isPending || isSuccess; // stay disabled while redirecting

  function pick(value: number) {
    if (error) resetMutation();
    setValue("amount", String(value), {
      shouldValidate: true,
      shouldDirty: true,
    });
  }
  return {
    onSubmit: handleSubmit(onSubmit),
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
  };
}
