import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  add_beneficiary,
  ADD_METHODS,
  get_beneficiaries,
  type AddFormValues,
  type AddMethod,
  type IBeneficiary,
} from "../api/apiBeneficiary";
import type { ApiError } from "./useAccount";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";

export function useBeneficiaries(enabled = true) {
  const { data, isLoading, error } = useQuery<IBeneficiary[], ApiError>({
    queryKey: ["beneficiaries"],
    queryFn: get_beneficiaries,
    enabled,
    staleTime: 60_000,
  });

  return { beneficiaries: data ?? [], isLoading, error };
}

export function useAddBeneficiaries(
  initial: string = "",
  onAdded: (b: IBeneficiary) => void,
) {
  "use no memo";
  const dialogRef = useRef<HTMLDialogElement>(null);
  const queryClient = useQueryClient();
  const typed = initial?.trim();
  const looksLikeNumber = /^\d+$/.test(typed);
  const looksLikeUsername = typed.startsWith("@");
  // Guess the method from what was typed in the search box.
  const [method, setMethod] = useState<AddMethod>(
    looksLikeUsername ? "username" : "account_number",
  );
  const current = ADD_METHODS[method];

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);

  const {
    register,
    handleSubmit,
    setValue,
    clearErrors,
    setFocus,
    formState: { errors },
  } = useForm<AddFormValues>({
    defaultValues: {
      account_name: looksLikeNumber || looksLikeUsername ? "" : typed,
      identifier: looksLikeNumber
        ? typed
        : looksLikeUsername
          ? typed.slice(1)
          : "",
    },
  });

  const {
    mutate,
    isPending,
    error,
    reset: resetMutation,
  } = useMutation<
    IBeneficiary,
    ApiError,
    Parameters<typeof add_beneficiary>[0]
  >({
    mutationFn: add_beneficiary,
    onSuccess: (created) => {
      queryClient.setQueryData<IBeneficiary[]>(["beneficiaries"], (old) => [
        ...(old ?? []),
        created,
      ]);
      queryClient.invalidateQueries({ queryKey: ["beneficiaries"] });
      onAdded(created);
    },
  });

  function changeMethod(next: AddMethod) {
    if (next === method) return;
    setMethod(next);
    setValue("identifier", "");
    clearErrors("identifier");
    resetMutation();
    setFocus("identifier");
  }

  const onSubmit = handleSubmit((values) => {
    const id = values.identifier.trim().replace(/^@/, "");
    mutate({
      account_name: values.account_name.trim(),
      account_number: method === "account_number" ? id : null,
      username: method === "username" ? id : null,
    });
  });

  return {
    dialogRef,
    errors,
    error,
    register,
    changeMethod,
    onSubmit,
    isPending,
    method,
    looksLikeUsername,
    current,
    looksLikeNumber,
  };
}
