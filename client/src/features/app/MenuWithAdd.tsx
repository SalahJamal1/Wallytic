import { createContext, useContext } from "react";

import {
  components,
  type MenuListProps,
  type StylesConfig,
} from "react-select";

import type { IBeneficiary } from "../../api/apiBeneficiary";
import { FiPlus } from "react-icons/fi";

// Hands the "+ Add new" handler to the custom MenuList (react-select
// renders it, so we can't pass props to it directly).
export const AddNewContext = createContext<(typed: string) => void>(() => {});

export type TransferMethod = "username" | "account_number" | "beneficiary";

/** Payload sent to POST /account/transfer (JSON body). */
export interface Transfer {
  amount: number;
  pin: number;
  username?: string | null;
  account_number?: string | null;
}

/** Mutation vars: a beneficiary transfer goes to a different endpoint. */
export type TransferVars = Transfer & { beneficiary?: IBeneficiary | null };

export type TransferFormValues = {
  recipient: string;
  beneficiary: IBeneficiary | null;
  amount: string;
  pin: string;
};

export const METHODS: Record<
  TransferMethod,
  {
    label: string;
    short: string;
    symbol: string;
    placeholder: string;
    inputMode: "text" | "numeric";
  }
> = {
  username: {
    label: "Username",
    short: "@ User",
    symbol: "@",
    placeholder: "username",
    inputMode: "text",
  },
  beneficiary: {
    label: "Beneficiary",
    short: "★ Saved",
    symbol: "★",
    placeholder: "Search by name, username or account…",
    inputMode: "text",
  },
  account_number: {
    label: "Account number",
    short: "# Account",
    symbol: "#",
    placeholder: "1234567890",
    inputMode: "numeric",
  },
};

// react-select styled with the app's design tokens so it follows light/dark.
export const selectStyles: StylesConfig<IBeneficiary, false> = {
  control: (base, state) => ({
    ...base,
    minHeight: 44,
    borderRadius: "var(--radius-sm)",
    borderColor: state.isFocused ? "var(--accent)" : "var(--border)",
    background: state.isFocused ? "var(--surface)" : "var(--surface-2)",
    boxShadow: "none",
    "&:hover": {
      borderColor: state.isFocused ? "var(--accent)" : "var(--border)",
    },
  }),
  valueContainer: (base) => ({ ...base, padding: "0 12px" }),
  singleValue: (base) => ({ ...base, color: "var(--text)" }),
  input: (base) => ({ ...base, color: "var(--text)" }),
  placeholder: (base) => ({ ...base, color: "var(--text-3)" }),
  indicatorSeparator: () => ({ display: "none" }),
  dropdownIndicator: (base) => ({ ...base, color: "var(--text-3)" }),
  clearIndicator: (base) => ({ ...base, color: "var(--text-3)" }),
  menu: (base) => ({
    ...base,
    zIndex: 20,
    overflow: "hidden",
    borderRadius: "var(--radius-sm)",
    border: "1px solid var(--border)",
    background: "var(--surface)",
    boxShadow: "var(--shadow)",
  }),
  option: (base, state) => ({
    ...base,
    cursor: "pointer",
    color: "var(--text)",
    background: state.isSelected
      ? "var(--accent-soft)"
      : state.isFocused
        ? "var(--surface-2)"
        : "transparent",
  }),
  noOptionsMessage: (base) => ({ ...base, color: "var(--text-3)" }),
  loadingMessage: (base) => ({ ...base, color: "var(--text-3)" }),
};

export default function MenuWithAdd(props: MenuListProps<IBeneficiary, false>) {
  const onAddNew = useContext(AddNewContext);
  const { inputValue, onMenuClose } = props.selectProps;
  return (
    <>
      <components.MenuList {...props}>{props.children}</components.MenuList>
      <button
        type="button"
        className="select-add"
        // mousedown so react-select doesn't swallow the click by blurring first
        onMouseDown={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onMenuClose();
          onAddNew(inputValue);
        }}
      >
        <FiPlus aria-hidden="true" /> Add new beneficiary
      </button>
    </>
  );
}
