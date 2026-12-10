import type { MerchantStatus } from "@/lib/types";

const styles: Record<MerchantStatus, string> = {
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  active: "bg-emerald-50 text-emerald-800 border-emerald-200",
  suspended: "bg-rose-50 text-rose-800 border-rose-200",
};

export function MerchantStatusBadge({
  status,
  label,
}: {
  status: MerchantStatus;
  label: string;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${styles[status]}`}
    >
      {label}
    </span>
  );
}
