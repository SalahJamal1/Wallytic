import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";

import { transfer, transfer_to_beneficiary } from "../api/apiAccount";

import type { ApiError } from "./useAccount";
import {
  METHODS,
  type TransferFormValues,
  type TransferMethod,
  type TransferVars,
} from "../features/app/MenuWithAdd";

export function useTransfer() {
  "use no memo";
  const queryClient = useQueryClient();
  const [method, setMethod] = useState<TransferMethod>("username");
  const [sent, setSent] = useState<string | null>(null);
  const [adding, setAdding] = useState<string | null>(null);
  const current = METHODS[method];
  const isBeneficiary = method === "beneficiary";

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    clearErrors,
    control,
    formState: { errors },
  } = useForm<TransferFormValues>({
    defaultValues: { recipient: "", beneficiary: null, amount: "", pin: "" },
  });

  const {
    mutate,
    isPending,
    error,
    reset: resetMutation,
  } = useMutation<unknown, ApiError, TransferVars>({
    mutationKey: ["transfer"],
    mutationFn: ({ beneficiary, ...payload }) =>
      beneficiary
        ? transfer_to_beneficiary({
            beneficiary_id: beneficiary.id,
            amount: payload.amount,
            pin: payload.pin,
          })
        : transfer(payload),
    onSuccess: (_data, vars) => {
      const to = vars.beneficiary
        ? vars.beneficiary.account_name
        : vars.username
          ? `@${vars.username}`
          : `#${vars.account_number}`;
      setSent(`Sent ${vars.amount.toFixed(2)} € to ${to}`);
      reset();
      queryClient.invalidateQueries({ queryKey: ["account"] });
      queryClient.invalidateQueries({
        queryKey: ["transaction"],
      });
    },
  });

  function changeMethod(next: TransferMethod) {
    if (next === method) return;
    setMethod(next);
    setValue("recipient", "");
    setValue("beneficiary", null);
    setAdding(null);
    clearErrors();
  }

  const onSubmit = (values: TransferFormValues) => {
    setSent(null);
    const recipient = values.recipient.trim();
    mutate({
      amount: Number(values.amount),
      pin: Number(values.pin),
      username: method === "username" ? recipient : null,
      account_number: method === "account_number" ? recipient : null,
      beneficiary: isBeneficiary ? values.beneficiary : null,
    });
  };

  const recipientField = register("recipient", {
    validate: (v) =>
      isBeneficiary || v.trim() !== "" || `${current.label} is required`,
  });

  const firstError =
    errors.recipient?.message ||
    errors.beneficiary?.message ||
    errors.amount?.message ||
    errors.pin?.message ||
    error?.message;
  return {
    method,
    changeMethod,
    onSubmit: handleSubmit(onSubmit),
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
  };
}
