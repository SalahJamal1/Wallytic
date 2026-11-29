export const formatDate = (date: string | undefined): string => {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "";

  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(parsedDate);
};

export const formatAmount = (amount: number) =>
  amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export type Direction = "deposit" | "withdrawal";

/** Money leaving `accountNumber` is a withdrawal, money arriving is a deposit. */
export const getDirection = (
  sender: { account_number: string } | null,
  accountNumber: string | undefined,
): Direction =>
  sender?.account_number === accountNumber ? "withdrawal" : "deposit";
