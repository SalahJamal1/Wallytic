import { useEffect, useState } from "react";
import { FiCheck, FiCopy } from "react-icons/fi";

export default function CopyId({
  symbol,
  value,
  label,
}: {
  symbol: string;
  value?: string;
  label: string;
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(t);
  }, [copied]);

  if (!value) return null;

  async function copy() {
    try {
      await navigator.clipboard.writeText(value!);
      setCopied(true);
    } catch {}
  }

  return (
    <button
      type="button"
      className={`balance__id${copied ? " balance__id--copied" : ""}`}
      onClick={copy}
      title={`Copy ${label}`}
      aria-label={copied ? `${label} copied` : `Copy ${label}: ${value}`}
    >
      <span className="balance__id-symbol" aria-hidden="true">
        {symbol}
      </span>
      <span className="balance__id-value">{value}</span>
      {copied ? (
        <FiCheck className="balance__id-icon" aria-hidden="true" />
      ) : (
        <FiCopy className="balance__id-icon" aria-hidden="true" />
      )}
    </button>
  );
}
