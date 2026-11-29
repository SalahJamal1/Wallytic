import { useQuery } from "@tanstack/react-query";
import { transaction } from "../api/apiAccount";

export interface IAccountInfo {
  username: string;
  account_number: string;
}

export interface ITransaction {
  id: number;
  type: "deposit" | "withdrawal" | "transfer";
  sender: IAccountInfo | null;
  receiver: IAccountInfo | null;
  amount: number;
  created_at: string;
}

export interface ApiError {
  message: string;
  status?: number;
  data?: unknown;
}

export function useTransactions() {
  const {
    data: transactions,
    error,
    isLoading,
  } = useQuery<ITransaction[], ApiError>({
    queryKey: ["transaction"],
    queryFn: transaction,
    // 404 means "user has no account yet" — retrying won't change that.
    retry: (count, err) => err?.status !== 404 && count < 3,
    // Fetch once, then every component reads the cached copy.
    // Call queryClient.invalidateQueries({ queryKey: ["transaction"] }) after a
    // transfer/loan to refresh it.
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  });

  return { transactions: transactions ?? [], error, isLoading };
}
