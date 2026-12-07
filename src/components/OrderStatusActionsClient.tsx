"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  getAvailableTransitions,
  type OrderStatus,
  type StatusTransitionRule,
} from "@/lib/order-status";
import { transitionOrderStatusAction } from "@/lib/actions/order.actions";
import type { UserRole } from "@/models/User";

interface OrderStatusActionsProps {
  orderId: string;
  currentStatus: OrderStatus;
  deliveredAt?: string;
  viewerRole: UserRole;
}

export function OrderStatusActionsClient({
  orderId,
  currentStatus,
  deliveredAt,
  viewerRole,
}: OrderStatusActionsProps) {
  const router = useRouter();
  const availableRules = getAvailableTransitions(
    currentStatus,
    viewerRole,
    deliveredAt
  );

  const [selectedRule, setSelectedRule] = useState<StatusTransitionRule | null>(
    null
  );
  const [reason, setReason] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (availableRules.length === 0) {
    return null;
  }

  async function submitTransition(rule: StatusTransitionRule, reasonText: string) {
    if (pending) return;
    setError(null);
    setPending(true);

    const res = await transitionOrderStatusAction({
      orderId,
      status: rule.to,
      reason: reasonText,
    });

    setPending(false);

    if (!res.success) {
      setError(res.message);
      return;
    }

    setSelectedRule(null);
    setReason("");
    router.refresh();
  }

  function handleRuleClick(rule: StatusTransitionRule) {
    setError(null);
    if (rule.requiresReason || viewerRole === "USER") {
      // Users always confirm with a reason; admin transitions requiring reason also open confirm panel
      setSelectedRule(rule);
      setReason("");
      return;
    }
    void submitTransition(rule, "");
  }

  const buttonColorMap: Record<StatusTransitionRule["buttonStyle"], string> = {
    primary: "bg-slate-900 text-white hover:bg-slate-800",
    danger: "border border-rose-300 bg-rose-50 text-rose-700 hover:bg-rose-100",
    warning:
      "border border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100",
    neutral:
      "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50",
  };

  return (
    <div className="space-y-4">
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {error}
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        {availableRules.map((rule) => (
          <button
            key={rule.to}
            type="button"
            disabled={pending}
            onClick={() => handleRuleClick(rule)}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition disabled:opacity-60 ${buttonColorMap[rule.buttonStyle]}`}
          >
            {rule.label}
          </button>
        ))}
      </div>

      {selectedRule && (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm font-semibold text-slate-900">
            Confirm: {selectedRule.label}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Please provide a short reason for this update.
          </p>
          <label htmlFor="transition-reason" className="sr-only">
            Reason
          </label>
          <textarea
            id="transition-reason"
            rows={2}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Enter reason (minimum 3 characters)..."
            className="mt-3 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          />
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              disabled={pending}
              onClick={() => void submitTransition(selectedRule, reason)}
              className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
            >
              {pending ? "Updating..." : `Confirm ${selectedRule.label}`}
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() => {
                setSelectedRule(null);
                setError(null);
              }}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
