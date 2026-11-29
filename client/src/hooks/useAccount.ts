import { useQuery } from "@tanstack/react-query";
import { my_account } from "../api/apiAccount";

export interface IAccount {
  username: string;
  account_number: string;
  account_name: string;
  balance: number;
  created_at: string;
}

export interface ApiError {
  message: string;
  status?: number;
  data?: unknown;
}

export function useAccount() {
  const {
    data: account,
    error,
    isLoading,
  } = useQuery<IAccount, ApiError>({
    queryKey: ["account"],
    queryFn: my_account,
    // 404 means "user has no account yet" — retrying won't change that.
    retry: (count, err) => err?.status !== 404 && count < 3,
    // Fetch once, then every component reads the cached copy.
    // Call queryClient.invalidateQueries({ queryKey: ["account"] }) after a
    // transfer/loan to refresh it.
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  });

  const hasNoAccount = error?.status === 404;

  return { account, error, isLoading, hasNoAccount };
}

/**
 * Read the account from the cache only — never triggers a request.
 * Re-renders automatically once useAccount() has loaded it.
 */
export function useCachedAccount() {
  const { data: account } = useQuery<IAccount, ApiError>({
    queryKey: ["account"],
    queryFn: my_account,
    enabled: false,
  });

  return account;
}
