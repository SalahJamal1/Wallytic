import { api } from "./auth";

export type AddMethod = "account_number" | "username";

export type AddFormValues = {
  account_name: string;
  identifier: string;
};

export const ADD_METHODS: Record<
  AddMethod,
  {
    short: string;
    label: string;
    symbol: string;
    placeholder: string;
    inputMode: "text" | "numeric";
    rules: { pattern: RegExp; message: string };
  }
> = {
  account_number: {
    short: "# Account",
    label: "Account number",
    symbol: "#",
    placeholder: "S2A34567890",
    inputMode: "text",
    rules: {
      pattern: /^@?\S+$/,
      message: "Account number can't contain spaces",
    },
  },
  username: {
    short: "@ Username",
    label: "Username",
    symbol: "@",
    placeholder: "username",
    inputMode: "text",
    rules: { pattern: /^@?\S+$/, message: "Usernames can't contain spaces" },
  },
};

export interface IBeneficiary {
  id: number;
  account_name: string;
  account_number: string;
  username: string;
}

export async function get_beneficiaries(): Promise<IBeneficiary[]> {
  const res = await api.get("/beneficiary/");
  return res.data;
}

/** Send one identifier; the server fills in the other. */
export interface BeneficiaryCreate {
  account_name: string;
  account_number?: string | null;
  username?: string | null;
}

export async function add_beneficiary(
  data: BeneficiaryCreate,
): Promise<IBeneficiary> {
  const res = await api.post("/beneficiary/", data);
  return res.data;
}
