import type { IBeneficiary } from "../../api/apiBeneficiary";

export default function BeneficiaryOption({ b }: { b: IBeneficiary }) {
  return (
    <span style={{ display: "flex", flexDirection: "column", lineHeight: 1.3 }}>
      <span>{b.account_name}</span>
      <small style={{ color: "var(--text-3)" }}>
        @{b.username} · #{b.account_number}
      </small>
    </span>
  );
}
