import type { Transfer } from "../features/app/MenuWithAdd";
import type { NewAccountForm } from "../features/app/NewAccount";
import { api } from "./auth";
export interface DepositPayload {
  amount: number;
  pin: number;
}

export interface DepositResponse {
  checkout_url: string;
  session_id: string;
}

export async function my_account() {
  const res = await api.get("/account/my-account");

  return res.data;
}

export async function open_account(data: NewAccountForm) {
  const res = await api.post("/account/new-account", data);

  return res.data;
}
export async function transfer(data: Transfer) {
  const res = await api.post("/account/transfer", data);
  return res.data;
}

export async function transaction() {
  const res = await api.get("/transaction");
  return res.data;
}

export async function deposit(data: DepositPayload): Promise<DepositResponse> {
  const res = await api.post("/transaction/deposit", data);
  return res.data;
}

export async function transfer_to_beneficiary(data: {
  beneficiary_id: number;
  amount: number;
  pin: number;
}) {
  // Backend reads amount & pin as query params on this route.
  const res = await api.post(`/account/transfer/${data.beneficiary_id}`, null, {
    params: { amount: data.amount, pin: data.pin },
  });
  return res.data;
}
